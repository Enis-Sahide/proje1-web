import { createHash } from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';
import { NextResponse } from 'next/server';
import { MsEdgeTTS, OUTPUT_FORMAT } from 'msedge-tts';
import { CORS_HEADERS, errorJson, json, preflight } from '@/lib/http/cors';
import { resolveChatUserId } from '@/lib/chat/chatService';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const CACHE_DIR = path.join(process.cwd(), '.tts-cache');
const MAX_TEXT_CHARS = 24000;
const CHUNK_LIMIT = 1500;

const VOICE_MAP: Record<string, string> = {
  female: 'tr-TR-EmelNeural',
  male: 'tr-TR-AhmetNeural',
};

const inFlightJobs = new Map<string, Promise<string>>();
const userSynthHits = new Map<string, number[]>();

function checkRateLimit(userId: string): boolean {
  const now = Date.now();
  const windowMs = 60 * 1000;
  const list = (userSynthHits.get(userId) || []).filter((t) => now - t < windowMs);
  if (list.length >= 25) {
    userSynthHits.set(userId, list);
    return false;
  }
  list.push(now);
  userSynthHits.set(userId, list);
  return true;
}

export function cleanTextForSpeech(raw: string): string {
  return raw
    .replace(/!\[.*?\]\(.*?\)/g, ' ')
    .replace(/<img[^>]*>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    .replace(/>\s*\[!(NOTE|TIP|IMPORTANT|WARNING|CAUTION)\]/gi, '')
    .replace(/(^|\n)\s*>\s*/g, '$1')
    .replace(/(^|\n)\s*#{1,6}\s*/g, '$1')
    .replace(/(^|\n)\s*[-*•✦]\s+/g, '$1')
    .replace(/\*\*(.*?)\*\*/g, '$1')
    .replace(/\*(.*?)\*/g, '$1')
    .replace(/`([^`]+)`/g, '$1')
    .replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/gu, '')
    .replace(/[&<>]/g, ' ')
    .replace(/\r\n/g, '\n')
    .replace(/\n{2,}/g, '. ')
    .replace(/\n/g, '. ')
    .replace(/\s*\.\s*\.\s*/g, '. ')
    .replace(/\s{2,}/g, ' ')
    .trim();
}

function splitTextIntoChunks(text: string, maxLen = CHUNK_LIMIT): string[] {
  if (text.length <= maxLen) return [text];
  const chunks: string[] = [];
  let remaining = text;

  while (remaining.length > maxLen) {
    const slice = remaining.slice(0, maxLen);
    let cut = Math.max(slice.lastIndexOf('. '), slice.lastIndexOf('! '), slice.lastIndexOf('? '));
    if (cut < maxLen * 0.45) {
      cut = Math.max(slice.lastIndexOf('; '), slice.lastIndexOf(', '), slice.lastIndexOf(' '));
    }
    if (cut <= 0) cut = maxLen;
    else cut += 1;

    const part = remaining.slice(0, cut).trim();
    if (part) chunks.push(part);
    remaining = remaining.slice(cut).trim();
  }
  if (remaining) chunks.push(remaining);
  return chunks;
}

async function synthesizeChunk(text: string, voiceName: string): Promise<Buffer> {
  const tts = new MsEdgeTTS({ connectionTimeoutMs: 12000, synthesisTimeoutMs: 45000 });
  try {
    await tts.setMetadata(voiceName, OUTPUT_FORMAT.AUDIO_24KHZ_48KBITRATE_MONO_MP3);
    const { audioStream } = tts.toStream(text);
    const buffers: Buffer[] = [];
    await new Promise<void>((resolve, reject) => {
      audioStream.on('data', (chunk: Buffer) => buffers.push(Buffer.from(chunk)));
      audioStream.on('end', () => resolve());
      audioStream.on('error', (err: Error) => reject(err));
    });
    return Buffer.concat(buffers);
  } finally {
    try {
      tts.close();
    } catch {
      // ignore close errors
    }
  }
}

async function generateAndCacheAudio(hash: string, cleanText: string, voiceName: string): Promise<string> {
  await fs.mkdir(CACHE_DIR, { recursive: true });
  const targetPath = path.join(CACHE_DIR, `${hash}.mp3`);
  const tmpPath = path.join(CACHE_DIR, `${hash}.${Date.now()}.tmp`);

  const chunks = splitTextIntoChunks(cleanText);
  const mp3Parts: Buffer[] = [];
  for (const chunk of chunks) {
    const partBuf = await synthesizeChunk(chunk, voiceName);
    if (partBuf.length > 0) mp3Parts.push(partBuf);
  }

  const finalBuf = Buffer.concat(mp3Parts);
  if (finalBuf.length < 100) {
    throw new Error('Ses verisi oluşturulamadı.');
  }

  await fs.writeFile(tmpPath, finalBuf);
  await fs.rename(tmpPath, targetPath);
  return targetPath;
}

export async function POST(request: Request) {
  try {
    const userId = await resolveChatUserId(request);
    if (!userId) {
      return errorJson('Sesli dinleme için üye girişi gereklidir.', 401);
    }

    const body = await request.json().catch(() => ({}));
    const rawText = typeof body?.text === 'string' ? body.text : '';
    const voiceKey = body?.voice === 'male' ? 'male' : 'female';
    const voiceName = VOICE_MAP[voiceKey];

    const cleaned = cleanTextForSpeech(rawText);
    if (!cleaned || cleaned.length < 2) {
      return errorJson('Seslendirilecek metin bulunamadı.', 400);
    }

    const clipped = cleaned.slice(0, MAX_TEXT_CHARS);
    const hash = createHash('sha256').update(`v1|${voiceName}|${clipped}`).digest('hex');
    const filePath = path.join(CACHE_DIR, `${hash}.mp3`);

    let cached = false;
    try {
      const stat = await fs.stat(filePath);
      if (stat.size > 100) cached = true;
    } catch {
      cached = false;
    }

    if (!cached) {
      if (!checkRateLimit(userId)) {
        return errorJson('Çok fazla seslendirme isteği gönderildi. Lütfen 1 dakika bekleyin.', 429);
      }

      let job = inFlightJobs.get(hash);
      if (!job) {
        job = generateAndCacheAudio(hash, clipped, voiceName).finally(() => {
          inFlightJobs.delete(hash);
        });
        inFlightJobs.set(hash, job);
      }
      await job;
    }

    return json({
      success: true,
      hash,
      voice: voiceKey,
      cached,
      audioUrl: `/api/content/tts?id=${hash}`,
    });
  } catch (err: any) {
    console.error('[POST /api/content/tts] Error:', err);
    return errorJson('Sesli anlatım şu an hazırlanamadı.', 503);
  }
}

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id') || '';
    if (!/^[a-f0-9]{64}$/.test(id)) {
      return errorJson('Geçersiz ses kimliği.', 400);
    }

    const filePath = path.join(CACHE_DIR, `${id}.mp3`);
    let stat;
    try {
      stat = await fs.stat(filePath);
    } catch {
      return errorJson('Ses kaydı bulunamadı.', 404);
    }

    const fileSize = stat.size;
    const rangeHeader = request.headers.get('range');

    const baseHeaders: Record<string, string> = {
      ...CORS_HEADERS,
      'Content-Type': 'audio/mpeg',
      'Accept-Ranges': 'bytes',
      'Cache-Control': 'public, max-age=31536000, immutable',
    };

    if (rangeHeader) {
      const match = rangeHeader.match(/bytes=(\d*)-(\d*)/);
      if (match) {
        const start = match[1] ? parseInt(match[1], 10) : 0;
        const end = match[2] ? Math.min(parseInt(match[2], 10), fileSize - 1) : fileSize - 1;
        if (start >= fileSize || start > end) {
          return new NextResponse(null, {
            status: 416,
            headers: { ...baseHeaders, 'Content-Range': `bytes */${fileSize}` },
          });
        }
        const fh = await fs.open(filePath, 'r');
        try {
          const length = end - start + 1;
          const buf = Buffer.alloc(length);
          await fh.read(buf, 0, length, start);
          return new NextResponse(buf, {
            status: 206,
            headers: {
              ...baseHeaders,
              'Content-Range': `bytes ${start}-${end}/${fileSize}`,
              'Content-Length': String(length),
            },
          });
        } finally {
          await fh.close();
        }
      }
    }

    const data = await fs.readFile(filePath);
    return new NextResponse(data, {
      status: 200,
      headers: {
        ...baseHeaders,
        'Content-Length': String(fileSize),
      },
    });
  } catch (err: any) {
    console.error('[GET /api/content/tts] Error:', err);
    return errorJson('Ses kaydı okunamadı.', 500);
  }
}

export const OPTIONS = preflight;

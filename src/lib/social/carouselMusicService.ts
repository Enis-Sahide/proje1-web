import fs from 'node:fs';
import fsp from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import type { InstagramConceptType } from '@/features/astrology/server/instagramConceptCardService';

const execFileAsync = promisify(execFile);

export type CarouselMusicPreset =
  | 'auto_chakra'
  | 'cosmic_432'
  | 'heart_528'
  | 'intuition_852'
  | 'custom_mp3';

export const CAROUSEL_MUSIC_PRESETS: Array<{
  id: CarouselMusicPreset;
  label: string;
  subtitle: string;
}> = [
  {
    id: 'auto_chakra',
    label: '🌌 Otomatik Kozmik & Çakra Uyumu (7Layers Özel)',
    subtitle: 'Paylaşımın konseptine ve günün çakra frekansına göre değişen yumuşak pad + kristal arp',
  },
  {
    id: 'cosmic_432',
    label: '✨ 432 Hz Derin Uzay & Kristal Arp',
    subtitle: 'Evrensel 432 Hz akordunda dingin kozmik akorlar ve hafif yıldız tınıları',
  },
  {
    id: 'heart_528',
    label: '💚 528 Hz Kalp Frekansı & Tibet Çanağı',
    subtitle: 'Şifa ve uyum odaklı sıcak harmonik pad ve yumuşak çanak rezonansı',
  },
  {
    id: 'intuition_852',
    label: '🔮 852 Hz Üçüncü Göz & Mistik Tapınak',
    subtitle: 'Sezgi, tarot, rune ve dolunay paylaşımlarına uygun derin mistik ambiyans',
  },
  {
    id: 'custom_mp3',
    label: '🎵 Kendi Yüklediğim Özel MP3 Müziğim',
    subtitle: 'Yönetim panelinden yüklediğiniz özel MP3 müziği tüm slaytlara gömer',
  },
];

export const SLIDE_VIDEO_DURATION_SEC = 12;

export function resolveFfmpegBinary(): string {
  try {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const staticPath = require('ffmpeg-static') as string | null;
    if (staticPath && fs.existsSync(staticPath)) {
      return staticPath;
    }
  } catch {
    // fallback to PATH
  }
  return 'ffmpeg';
}

export function normalizeMusicPreset(raw?: string | null): CarouselMusicPreset {
  if (
    raw === 'auto_chakra' ||
    raw === 'cosmic_432' ||
    raw === 'heart_528' ||
    raw === 'intuition_852' ||
    raw === 'custom_mp3'
  ) {
    return raw;
  }
  return 'auto_chakra';
}

interface MusicPalette {
  solfeggioHz: number;
  // 4 akorluk progresyon (her akor ~12 sn sürer, slayt geçişleriyle doğal evrilir)
  chords: number[][];
  // Üst oktav kristal arp / çan pentatonik notaları (Hz)
  arpNotes: number[];
  shimmerRatio: number;
}

function selectMusicPalette(
  preset: CarouselMusicPreset,
  concept: InstagramConceptType,
  dateStr: string,
  chakraHzHint?: number
): MusicPalette {
  const daySeed = Number((dateStr || '2026-01-01').replace(/\D/g, '')) || 20261213;

  if (preset === 'heart_528') {
    return {
      solfeggioHz: 528,
      // Cmaj9 -> Am9 -> Fmaj7#11 -> G6sus4 (528 Hz C5 referanslı)
      chords: [
        [132.0, 198.0, 247.5, 297.0],
        [110.0, 165.0, 198.0, 247.5],
        [176.0, 220.0, 264.0, 330.0],
        [148.5, 198.0, 247.5, 297.0],
      ],
      arpNotes: [528.0, 594.0, 660.0, 792.0, 660.0, 594.0, 495.0, 528.0],
      shimmerRatio: 2.756,
    };
  }

  if (preset === 'intuition_852') {
    return {
      solfeggioHz: 852,
      // F#m9 -> Dmaj9 -> Bm7 -> C#7sus4 (mistik tapınak modu)
      chords: [
        [91.5, 137.25, 163.0, 205.8],
        [145.3, 183.0, 218.0, 274.5],
        [122.2, 145.3, 183.0, 218.0],
        [137.25, 183.0, 205.8, 244.4],
      ],
      arpNotes: [366.0, 436.0, 549.0, 652.0, 549.0, 488.8, 436.0, 426.0],
      shimmerRatio: 2.0,
    };
  }

  if (preset === 'cosmic_432') {
    return {
      solfeggioHz: 432,
      // Dm9 -> Bbmaj7 -> Gm9 -> Asus2 (432 Hz A4 akordu)
      chords: [
        [144.16, 216.0, 256.87, 323.63],
        [114.42, 171.63, 216.0, 256.87],
        [96.22, 144.16, 171.63, 216.0],
        [108.0, 161.82, 216.0, 242.45],
      ],
      arpNotes: [432.0, 484.9, 576.65, 648.0, 576.65, 513.74, 432.0, 384.87],
      shimmerRatio: 2.0,
    };
  }

  // auto_chakra: Konsepte ve günün çakrasına göre palet seçimi
  if (concept === 'LUNATION_SPECIAL' || concept === 'WEEKLY_TAROT' || concept === 'WEEKLY_RUNE') {
    const hz = concept === 'LUNATION_SPECIAL' ? 963 : concept === 'WEEKLY_TAROT' ? 852 : 741;
    return {
      solfeggioHz: hz,
      chords: [
        [108.0, 161.82, 192.43, 242.45],
        [85.81, 128.43, 161.82, 216.0],
        [128.43, 161.82, 192.43, 256.87],
        [96.22, 144.16, 192.43, 216.0],
      ],
      arpNotes: [432.0, 513.74, 576.65, 648.0, 769.74, 648.0, 513.74, 484.9],
      shimmerRatio: 2.5,
    };
  }

  if (concept === 'WEEKLY_HD' || chakraHzHint === 528 || chakraHzHint === 639) {
    const base = selectMusicPalette('heart_528', concept, dateStr, chakraHzHint);
    return chakraHzHint ? { ...base, solfeggioHz: chakraHzHint } : base;
  }

  if (chakraHzHint && chakraHzHint >= 741) {
    const base = selectMusicPalette('intuition_852', concept, dateStr, chakraHzHint);
    return { ...base, solfeggioHz: chakraHzHint };
  }

  if (chakraHzHint && (chakraHzHint === 396 || chakraHzHint === 417)) {
    const base = selectMusicPalette('cosmic_432', concept, dateStr, chakraHzHint);
    return { ...base, solfeggioHz: chakraHzHint };
  }

  // DAILY_SKY ve WEEKLY_CALENDAR için gün tohumuna göre 432 Hz veya 528 Hz kozmik varyasyon
  return daySeed % 2 === 0
    ? selectMusicPalette('cosmic_432', concept, dateStr, chakraHzHint)
    : selectMusicPalette('heart_528', concept, dateStr, chakraHzHint);
}

/**
 * Saf TypeScript DSP ile 44.1kHz 16-bit Stereo WAV üretir:
 * - Stereo detuned analog warm pad (yavaş LFO nefeslenmeli akor geçişleri)
 * - Kristal arp / Tibet çanağı harmonik arpej dokunuşları + ping-pong stereo yankı (delay/reverb)
 * - Çok hafif Solfeggio alt rezonansı
 */
export function synthesize7LayersCosmicWavBuffer(params: {
  durationSec: number;
  preset: CarouselMusicPreset;
  concept: InstagramConceptType;
  dateStr: string;
  chakraHzHint?: number;
}): Buffer {
  const sampleRate = 44100;
  const durationSec = Math.max(4, Math.min(96, params.durationSec));
  const totalSamples = Math.floor(sampleRate * durationSec);
  const palette = selectMusicPalette(
    params.preset,
    params.concept,
    params.dateStr,
    params.chakraHzHint
  );

  const left = new Float32Array(totalSamples);
  const right = new Float32Array(totalSamples);

  const chordLenSec = SLIDE_VIDEO_DURATION_SEC; // Her slayt (12 sn) kendi akor hareketine sahip
  const twoPi = Math.PI * 2;

  // 1) Çok katmanlı sıcak Stereo Pad + Sub-Bass + Solfeggio nefes katmanı
  for (let i = 0; i < totalSamples; i++) {
    const t = i / sampleRate;
    const chordFloat = t / chordLenSec;
    const chordIdxA = Math.floor(chordFloat) % palette.chords.length;
    const chordIdxB = (chordIdxA + 1) % palette.chords.length;
    const posInChord = t - Math.floor(chordFloat) * chordLenSec;

    // Son 2.4 saniyede bir sonraki akora yumuşak kosinüs geçişi (crossfade)
    const crossfadeWindow = 2.4;
    let mixB = 0;
    if (posInChord > chordLenSec - crossfadeWindow) {
      const u = (posInChord - (chordLenSec - crossfadeWindow)) / crossfadeWindow;
      mixB = 0.5 - 0.5 * Math.cos(Math.PI * Math.min(1, Math.max(0, u)));
    }
    const mixA = 1 - mixB;

    const chordA = palette.chords[chordIdxA];
    const chordB = palette.chords[chordIdxB];

    // Yavaş nefeslenen LFO modülasyonu (dinamik sıcaklık)
    const breathL = 0.82 + 0.18 * Math.sin(twoPi * 0.11 * t);
    const breathR = 0.82 + 0.18 * Math.sin(twoPi * 0.11 * t + 1.1);

    let padL = 0;
    let padR = 0;

    for (let n = 0; n < 4; n++) {
      const fA = chordA[n];
      const fB = chordB[n];

      // Hafif stereo detune (±0.28%) ile geniş, kadifemsi analog pad dokusu
      const voiceA_L =
        Math.sin(twoPi * fA * 0.9982 * t + n * 0.7) +
        0.38 * Math.sin(twoPi * fA * 2.001 * t + n * 1.3) +
        0.12 * Math.sin(twoPi * fA * 3.0 * t);
      const voiceA_R =
        Math.sin(twoPi * fA * 1.0018 * t + n * 1.1) +
        0.38 * Math.sin(twoPi * fA * 1.999 * t + n * 0.5) +
        0.12 * Math.sin(twoPi * fA * 3.0 * t + 0.4);

      padL += voiceA_L * mixA;
      padR += voiceA_R * mixA;

      if (mixB > 0.001) {
        const voiceB_L =
          Math.sin(twoPi * fB * 0.9982 * t + n * 0.7) +
          0.38 * Math.sin(twoPi * fB * 2.001 * t + n * 1.3) +
          0.12 * Math.sin(twoPi * fB * 3.0 * t);
        const voiceB_R =
          Math.sin(twoPi * fB * 1.0018 * t + n * 1.1) +
          0.38 * Math.sin(twoPi * fB * 1.999 * t + n * 0.5) +
          0.12 * Math.sin(twoPi * fB * 3.0 * t + 0.4);

        padL += voiceB_L * mixB;
        padR += voiceB_R * mixB;
      }
    }

    // Derin kök bas (1 oktav aşağıda yumuşak temel)
    const subBass =
      0.24 * Math.sin(twoPi * (chordA[0] * 0.5) * t) * mixA +
      0.24 * Math.sin(twoPi * (chordB[0] * 0.5) * t) * mixB;

    // Hafif Solfeggio kristal rezonansı
    const solfeggio =
      0.032 *
      (0.65 + 0.35 * Math.sin(twoPi * 0.08 * t)) *
      Math.sin(twoPi * palette.solfeggioHz * t);

    left[i] = padL * 0.055 * breathL + subBass * 0.18 + solfeggio;
    right[i] = padR * 0.055 * breathR + subBass * 0.18 + solfeggio;
  }

  // 2) Kristal Arp & Tibet Çanağı Notaları (her 1.5 saniyede bir nazik arpej dokunuşu)
  const stepSec = 1.5;
  const noteSteps = Math.floor((durationSec - 1.2) / stepSec);
  for (let step = 0; step < noteSteps; step++) {
    const startSec = 0.55 + step * stepSec;
    const startSample = Math.floor(startSec * sampleRate);
    const freq = palette.arpNotes[step % palette.arpNotes.length];
    const noteDurSec = 2.9;
    const noteSamples = Math.min(totalSamples - startSample, Math.floor(noteDurSec * sampleRate));
    const panLeft = step % 2 === 0 ? 0.78 : 0.42;
    const panRight = step % 2 === 0 ? 0.42 : 0.78;

    for (let k = 0; k < noteSamples; k++) {
      const nt = k / sampleRate;
      // Yumuşak 18ms atak + doğal üstel arp/çan sönümlenmesi
      const attack = nt < 0.018 ? nt / 0.018 : 1.0;
      const decay = Math.exp(-nt * 2.15);
      const shimmerDecay = Math.exp(-nt * 4.4);

      const sampleVal =
        attack *
        (0.72 * decay * Math.sin(twoPi * freq * nt) +
          0.22 * decay * Math.sin(twoPi * freq * 2.0 * nt + 0.3) +
          0.11 * shimmerDecay * Math.sin(twoPi * freq * palette.shimmerRatio * nt));

      const idx = startSample + k;
      left[idx] += sampleVal * 0.125 * panLeft;
      right[idx] += sampleVal * 0.125 * panRight;
    }
  }

  // 3) Katedral Stereo Eko / Reverb (Ping-Pong Delay ağı ile uzay derinliği)
  const delaySamplesL = Math.floor(0.375 * sampleRate); // 375 ms
  const delaySamplesR = Math.floor(0.525 * sampleRate); // 525 ms
  for (let i = delaySamplesR; i < totalSamples; i++) {
    const echoFromR = right[i - delaySamplesL] * 0.28;
    const echoFromL = left[i - delaySamplesR] * 0.26;
    left[i] += echoFromR;
    right[i] += echoFromL;
  }

  // 4) Yumuşak Başlangıç/Bitiş Zarfı ve Limiter + 16-bit WAV Paketleme
  const fadeInSamples = Math.floor(0.55 * sampleRate);
  const fadeOutSamples = Math.floor(0.85 * sampleRate);

  const dataByteLen = totalSamples * 4; // 2 kanal * 2 byte (16-bit PCM)
  const wavBuf = Buffer.alloc(44 + dataByteLen);

  // RIFF WAVE Header
  wavBuf.write('RIFF', 0);
  wavBuf.writeUInt32LE(36 + dataByteLen, 4);
  wavBuf.write('WAVE', 8);
  wavBuf.write('fmt ', 12);
  wavBuf.writeUInt32LE(16, 16); // PCM chunk size
  wavBuf.writeUInt16LE(1, 20); // AudioFormat = 1 (PCM)
  wavBuf.writeUInt16LE(2, 22); // NumChannels = 2 (Stereo)
  wavBuf.writeUInt32LE(sampleRate, 24);
  wavBuf.writeUInt32LE(sampleRate * 4, 28); // ByteRate
  wavBuf.writeUInt16LE(4, 32); // BlockAlign
  wavBuf.writeUInt16LE(16, 34); // BitsPerSample
  wavBuf.write('data', 36);
  wavBuf.writeUInt32LE(dataByteLen, 40);

  let offset = 44;
  for (let i = 0; i < totalSamples; i++) {
    let env = 1.0;
    if (i < fadeInSamples) {
      env = i / fadeInSamples;
    } else if (i > totalSamples - fadeOutSamples) {
      env = Math.max(0, (totalSamples - i) / fadeOutSamples);
    }

    // Yumuşak satürasyon (soft-clip tanh) ile %0 distorsiyon
    const outL = Math.tanh(left[i] * env * 1.35) * 0.88;
    const outR = Math.tanh(right[i] * env * 1.35) * 0.88;

    wavBuf.writeInt16LE(Math.round(outL * 32767), offset);
    wavBuf.writeInt16LE(Math.round(outR * 32767), offset + 2);
    offset += 4;
  }

  return wavBuf;
}

/**
 * Yönetim paneli önizlemesi veya indirme için MP3 ses önizlemesi üretir.
 */
export async function renderCarouselMusicPreviewMp3(params: {
  preset: CarouselMusicPreset;
  concept: InstagramConceptType;
  dateStr: string;
  durationSec?: number;
  customMusicUrl?: string | null;
}): Promise<Buffer> {
  const durationSec = Math.max(8, Math.min(36, params.durationSec || 16));
  const ffmpegBin = resolveFfmpegBinary();
  const workDir = await fsp.mkdtemp(path.join(os.tmpdir(), '7layers-music-prev-'));

  try {
    if (params.preset === 'custom_mp3' && params.customMusicUrl) {
      const res = await fetch(params.customMusicUrl, { cache: 'no-store' });
      if (res.ok) {
        return Buffer.from(await res.arrayBuffer());
      }
    }

    const wavBuf = synthesize7LayersCosmicWavBuffer({
      durationSec,
      preset: params.preset === 'custom_mp3' ? 'auto_chakra' : params.preset,
      concept: params.concept,
      dateStr: params.dateStr,
    });

    const wavPath = path.join(workDir, 'preview.wav');
    const mp3Path = path.join(workDir, 'preview.mp3');
    await fsp.writeFile(wavPath, wavBuf);

    await execFileAsync(
      ffmpegBin,
      ['-y', '-i', wavPath, '-c:a', 'libmp3lame', '-b:a', '192k', mp3Path],
      { timeout: 30000 }
    );

    return await fsp.readFile(mp3Path);
  } finally {
    await fsp.rm(workDir, { recursive: true, force: true }).catch(() => {});
  }
}

/**
 * Bir kaydırmalı gönderinin tüm slayt görsellerini (1080x1350 JPEG[]),
 * içine kesintisiz 7Layers özel müziği (veya kullanıcının yüklediği özel MP3) gömülmüş
 * 1080x1350 (4:5) H.264 + AAC MP4 video slaytlarına dönüştürür.
 * Slayt 1 müziğin 0..12. saniyesini, Slayt 2 12..24. saniyesini çalar; her slayt kendi içinde de yumuşak döngüye sahiptir.
 */
export async function renderCarouselSlidesWithMusicMp4(params: {
  slideJpegBuffers: Buffer[];
  preset: CarouselMusicPreset;
  customMusicUrl?: string | null;
  concept: InstagramConceptType;
  dateStr: string;
  chakraHzHint?: number;
  slideDurationSec?: number;
}): Promise<Buffer[]> {
  const slideCount = params.slideJpegBuffers.length;
  if (slideCount === 0) return [];

  const slideDur = params.slideDurationSec || SLIDE_VIDEO_DURATION_SEC;
  const totalDur = slideCount * slideDur;
  const ffmpegBin = resolveFfmpegBinary();
  const workDir = await fsp.mkdtemp(path.join(os.tmpdir(), '7layers-ig-music-'));

  try {
    let masterAudioPath = path.join(workDir, 'master_audio.wav');
    let usingCustomAudio = false;

    if (params.preset === 'custom_mp3' && params.customMusicUrl?.trim()) {
      try {
        const res = await fetch(params.customMusicUrl.trim(), { cache: 'no-store' });
        if (res.ok) {
          const customBuf = Buffer.from(await res.arrayBuffer());
          if (customBuf.length > 1024) {
            const rawCustomPath = path.join(workDir, 'custom_input.mp3');
            const loopedWavPath = path.join(workDir, 'custom_master.wav');
            await fsp.writeFile(rawCustomPath, customBuf);
            // Özel MP3 kısa bile olsa tüm slaytlar boyunca yetecek şekilde kesintisiz döngüyle WAV'a aç
            await execFileAsync(
              ffmpegBin,
              [
                '-y',
                '-stream_loop',
                '-1',
                '-i',
                rawCustomPath,
                '-t',
                String(totalDur + 2),
                '-ar',
                '44100',
                '-ac',
                '2',
                loopedWavPath,
              ],
              { timeout: 45000 }
            );
            masterAudioPath = loopedWavPath;
            usingCustomAudio = true;
          }
        }
      } catch (err) {
        console.warn('[carousel-music] Custom MP3 fetch/decode failed, falling back to 7Layers synth:', err);
      }
    }

    if (!usingCustomAudio) {
      const synthWav = synthesize7LayersCosmicWavBuffer({
        durationSec: totalDur + 2,
        preset: params.preset === 'custom_mp3' ? 'auto_chakra' : params.preset,
        concept: params.concept,
        dateStr: params.dateStr,
        chakraHzHint: params.chakraHzHint,
      });
      await fsp.writeFile(masterAudioPath, synthWav);
    }

    const mp4Buffers: Buffer[] = [];

    for (let idx = 0; idx < slideCount; idx++) {
      const slideNum = idx + 1;
      const startSec = idx * slideDur;
      const imgPath = path.join(workDir, `slide_${slideNum}.jpg`);
      const outMp4Path = path.join(workDir, `slide_${slideNum}.mp4`);

      await fsp.writeFile(imgPath, params.slideJpegBuffers[idx]);

      const fadeOutStart = Math.max(0.5, slideDur - 0.65).toFixed(2);
      const audioFilter = `afade=t=in:st=0:d=0.45,afade=t=out:st=${fadeOutStart}:d=0.65`;

      await execFileAsync(
        ffmpegBin,
        [
          '-y',
          '-loop',
          '1',
          '-t',
          String(slideDur),
          '-i',
          imgPath,
          '-ss',
          String(startSec),
          '-t',
          String(slideDur),
          '-i',
          masterAudioPath,
          '-filter:a',
          audioFilter,
          '-c:v',
          'libx264',
          '-preset',
          'veryfast',
          '-tune',
          'stillimage',
          '-profile:v',
          'high',
          '-level',
          '4.1',
          '-pix_fmt',
          'yuv420p',
          '-r',
          '24',
          '-g',
          '48',
          '-c:a',
          'aac',
          '-b:a',
          '192k',
          '-ar',
          '44100',
          '-ac',
          '2',
          '-shortest',
          '-movflags',
          '+faststart',
          outMp4Path,
        ],
        { timeout: 60000 }
      );

      mp4Buffers.push(await fsp.readFile(outMp4Path));
    }

    return mp4Buffers;
  } finally {
    await fsp.rm(workDir, { recursive: true, force: true }).catch(() => {});
  }
}

import { NextRequest } from 'next/server';
import { requireAdmin } from '@/lib/auth/requireAdmin';
import { json, errorJson, preflight } from '@/lib/http/cors';
import { parseConceptType } from '@/lib/social/instagramPublisher';
import {
  buildYoutubeStudioPreview,
  getRecentYoutubeLogs,
  publishConceptShortToYoutube,
} from '@/lib/social/youtubePublisher';
import {
  generateYoutubeShortsMp4,
  ShortsVoiceGender,
} from '@/features/astrology/server/youtubeShortsService';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function OPTIONS() {
  return preflight();
}

/**
 * GET /api/social/youtube-short
 * - ?mode=meta&concept=...&date=YYYY-MM-DD -> Başlık, açıklama, seslendirme metinleri ve kanal durumu JSON
 * - ?concept=...&date=YYYY-MM-DD&voice=male|female -> Sesli 1080x1920 MP4 YouTube Shorts videosu üretip döndürür
 */
export async function GET(request: NextRequest) {
  try {
    if (!(await requireAdmin(request))) {
      return errorJson('Bu işlem için yönetici yetkisi gerekiyor.', 403);
    }

    const { searchParams } = new URL(request.url);
    const concept = parseConceptType(searchParams.get('concept'));
    const dateParam = searchParams.get('date') || undefined;
    const timeParam = searchParams.get('time') || undefined;
    const mode = searchParams.get('mode');
    const download = searchParams.get('download') === '1';

    if (mode === 'meta') {
      const [preview, logs] = await Promise.all([
        buildYoutubeStudioPreview({ concept, dateStr: dateParam, timeStr: timeParam }),
        getRecentYoutubeLogs(25),
      ]);
      return json({
        success: true,
        data: {
          ...preview,
          logs,
        },
      });
    }

    const voiceParam = searchParams.get('voice');
    const voiceGender: ShortsVoiceGender = voiceParam === 'female' ? 'female' : 'male';

    const generated = await generateYoutubeShortsMp4({
      concept,
      dateStr: dateParam,
      timeStr: timeParam,
      voiceGender,
    });

    return new Response(new Uint8Array(generated.mp4Buffer), {
      status: 200,
      headers: {
        'Content-Type': 'video/mp4',
        'Content-Length': String(generated.mp4Buffer.length),
        'Cache-Control': 'no-store, no-cache, must-revalidate',
        'Content-Disposition': `${
          download ? 'attachment' : 'inline'
        }; filename="7layers-shorts-${concept.toLowerCase()}-${generated.dateStr}.mp4"`,
      },
    });
  } catch (err: any) {
    console.error('[youtube-short] GET error:', err);
    return errorJson(err?.message || 'YouTube Shorts videosu oluşturulamadı.', 500);
  }
}

// POST /api/social/youtube-short — Admin Tek Tuşla YouTube Shorts Yayınla
export async function POST(request: NextRequest) {
  try {
    if (!(await requireAdmin(request))) {
      return errorJson('Bu işlem için yönetici yetkisi gerekiyor.', 403);
    }

    const body = await request.json().catch(() => ({}));
    const concept = parseConceptType(body.concept);

    const result = await publishConceptShortToYoutube({
      concept,
      dateStr: typeof body.dateStr === 'string' ? body.dateStr : undefined,
      timeStr: typeof body.timeStr === 'string' ? body.timeStr : undefined,
      customTitle: typeof body.title === 'string' ? body.title : undefined,
      customDescription: typeof body.description === 'string' ? body.description : undefined,
      voiceGender: body.voiceGender === 'female' ? 'female' : 'male',
      privacyStatus:
        body.privacyStatus === 'unlisted' || body.privacyStatus === 'private'
          ? body.privacyStatus
          : 'public',
      triggerType: 'manual',
    });

    if (!result.ok) {
      return errorJson(result.error || 'YouTube Shorts paylaşımı başarısız oldu.', 400, {
        success: false,
        concept: result.concept,
        dateStr: result.dateStr,
      });
    }

    return json({
      success: true,
      data: result,
    });
  } catch (err: any) {
    console.error('[youtube-short] POST error:', err);
    return errorJson(err?.message || 'YouTube Shorts yayınlama hatası.', 500);
  }
}

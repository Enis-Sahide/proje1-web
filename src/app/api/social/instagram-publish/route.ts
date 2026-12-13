import { NextRequest } from 'next/server';
import { requireAdmin } from '@/lib/auth/requireAdmin';
import { json, errorJson, preflight } from '@/lib/http/cors';
import { sanitizeApiErrorMessage } from '@/db/client';
import {
  getInstagramSettings,
  getRecentInstagramLogs,
  maskInstagramSettings,
  parseConceptType,
  buildPreviewForConcept,
  publishConceptCarouselToInstagram,
  publishConceptStoryToInstagram,
} from '@/lib/social/instagramPublisher';
import { normalizeMusicPreset } from '@/lib/social/carouselMusicService';

export const dynamic = 'force-dynamic';

export async function OPTIONS() {
  return preflight();
}

// GET /api/social/instagram-publish?concept=...&date=YYYY-MM-DD&time=HH:mm
export async function GET(request: NextRequest) {
  try {
    if (!(await requireAdmin(request))) {
      return errorJson('Bu işlem için yönetici yetkisi gerekiyor.', 403);
    }

    const { searchParams } = new URL(request.url);
    const concept = parseConceptType(searchParams.get('concept'));
    const dateParam = searchParams.get('date') || undefined;
    const timeParam = searchParams.get('time') || undefined;

    const [settingsRow, logs] = await Promise.all([
      getInstagramSettings(),
      getRecentInstagramLogs(25),
    ]);

    const preview = await buildPreviewForConcept({
      concept,
      dateStr: dateParam,
      timeStr: timeParam,
      customHashtags: settingsRow?.defaultHashtags,
    });

    return json({
      success: true,
      data: {
        concept: preview.concept,
        dateStr: preview.dateStr,
        timeStr: preview.timeStr,
        headline: preview.headline,
        subHeadline: preview.subHeadline,
        defaultCaption: preview.defaultCaption,
        slideCount: preview.slideCount,
        slideTitles: preview.slideTitles,
        isConfigured: Boolean(settingsRow?.igUserId && settingsRow?.accessToken),
        settings: maskInstagramSettings(settingsRow),
        logs,
      },
    });
  } catch (err: any) {
    console.warn('[instagram-publish] GET error:', err?.message || err);
    return errorJson(
      sanitizeApiErrorMessage(err, 'Instagram önizleme verisi alınamadı.'),
      500
    );
  }
}

// POST /api/social/instagram-publish — Admin Tek Tuşla Seçilen Konsepti Yayınla
export async function POST(request: NextRequest) {
  try {
    if (!(await requireAdmin(request))) {
      return errorJson('Bu işlem için yönetici yetkisi gerekiyor.', 403);
    }

    const body = await request.json().catch(() => ({}));
    const concept = parseConceptType(body.concept);

    if (body.mode === 'story') {
      const storyResult = await publishConceptStoryToInstagram({
        concept,
        dateStr: typeof body.dateStr === 'string' ? body.dateStr : undefined,
        timeStr: typeof body.timeStr === 'string' ? body.timeStr : undefined,
        slideNum: Number(body.slideNum) || 1,
        triggerType: 'manual',
      });
      if (!storyResult.ok) {
        return errorJson(storyResult.error || 'Instagram Hikaye paylaşımı başarısız oldu.', 400, {
          success: false,
          concept: storyResult.concept,
          dateStr: storyResult.dateStr,
        });
      }
      return json({
        success: true,
        data: storyResult,
      });
    }

    const result = await publishConceptCarouselToInstagram({
      concept,
      dateStr: typeof body.dateStr === 'string' ? body.dateStr : undefined,
      timeStr: typeof body.timeStr === 'string' ? body.timeStr : undefined,
      customCaption: typeof body.caption === 'string' ? body.caption : undefined,
      withMusic: typeof body.withMusic === 'boolean' ? body.withMusic : undefined,
      musicPreset:
        typeof body.musicPreset === 'string' ? normalizeMusicPreset(body.musicPreset) : undefined,
      triggerType: 'manual',
    });

    if (!result.ok) {
      return errorJson(result.error || 'Instagram paylaşımı başarısız oldu.', 400, {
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
    console.warn('[instagram-publish] POST error:', err?.message || err);
    return errorJson(
      sanitizeApiErrorMessage(err, 'Instagram paylaşımı sırasında hata oluştu.'),
      500
    );
  }
}

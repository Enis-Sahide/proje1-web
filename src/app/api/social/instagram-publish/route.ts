import { NextRequest } from 'next/server';
import { requireAdmin } from '@/lib/auth/requireAdmin';
import { json, errorJson, preflight } from '@/lib/http/cors';
import {
  getInstagramSettings,
  getRecentInstagramLogs,
  maskInstagramSettings,
  publishDailySkyCarouselToInstagram,
} from '@/lib/social/instagramPublisher';
import {
  computeDailySkyOverviewForDate,
  buildInstagramCaptionForSkyOverview,
} from '@/features/astrology/server/instagramSkyCardService';

export const dynamic = 'force-dynamic';

export async function OPTIONS() {
  return preflight();
}

// GET /api/social/instagram-publish?date=YYYY-MM-DD&time=HH:mm
// Hem Web (cookie) hem Mobil (Bearer token) üzerinden Admin önizlemesi ve durum bilgisi döndürür.
export async function GET(request: NextRequest) {
  try {
    if (!(await requireAdmin(request))) {
      return errorJson('Bu işlem için yönetici yetkisi gerekiyor.', 403);
    }

    const { searchParams } = new URL(request.url);
    const dateParam = searchParams.get('date') || undefined;
    const timeParam = searchParams.get('time') || undefined;

    const [settingsRow, logs, computed] = await Promise.all([
      getInstagramSettings(),
      getRecentInstagramLogs(15),
      computeDailySkyOverviewForDate(dateParam, timeParam),
    ]);

    const masked = maskInstagramSettings(settingsRow);
    const defaultCaption = buildInstagramCaptionForSkyOverview(
      computed.dateStr,
      computed.overview,
      settingsRow?.defaultHashtags
    );

    return json({
      success: true,
      data: {
        dateStr: computed.dateStr,
        timeStr: computed.timeStr,
        headline: computed.overview.headline,
        subHeadline: computed.overview.subHeadline,
        defaultCaption,
        isConfigured: Boolean(settingsRow?.igUserId && settingsRow?.accessToken),
        settings: masked,
        logs,
      },
    });
  } catch (err: any) {
    console.error('[instagram-publish] GET error:', err);
    return errorJson(err?.message || 'Instagram önizleme verisi alınamadı.', 500);
  }
}

// POST /api/social/instagram-publish — Admin Tek Tuşla Instagram'da Gönderi Yayınla
export async function POST(request: NextRequest) {
  try {
    if (!(await requireAdmin(request))) {
      return errorJson('Bu işlem için yönetici yetkisi gerekiyor.', 403);
    }

    const body = await request.json().catch(() => ({}));
    const result = await publishDailySkyCarouselToInstagram({
      dateStr: typeof body.dateStr === 'string' ? body.dateStr : undefined,
      timeStr: typeof body.timeStr === 'string' ? body.timeStr : undefined,
      customCaption: typeof body.caption === 'string' ? body.caption : undefined,
      triggerType: 'manual',
    });

    if (!result.ok) {
      return errorJson(result.error || 'Instagram paylaşımı başarısız oldu.', 400, {
        success: false,
        dateStr: result.dateStr,
      });
    }

    return json({
      success: true,
      data: result,
    });
  } catch (err: any) {
    console.error('[instagram-publish] POST error:', err);
    return errorJson(err?.message || 'Instagram paylaşımı sırasında hata oluştu.', 500);
  }
}

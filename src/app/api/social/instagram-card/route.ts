import { NextRequest } from 'next/server';
import {
  computeDailySkyOverviewForDate,
  renderInstagramSkySlide,
  buildInstagramCaptionForSkyOverview,
} from '@/features/astrology/server/instagramSkyCardService';
import { json, errorJson, preflight } from '@/lib/http/cors';

export const dynamic = 'force-dynamic';

export async function OPTIONS() {
  return preflight();
}

/**
 * GET /api/social/instagram-card
 * - ?date=YYYY-MM-DD&time=HH:mm&slide=1..4 -> 1080x1350 JPEG görsel döndürür (Meta Graph API ve Önizleme için)
 * - ?date=YYYY-MM-DD&time=HH:mm&mode=meta -> Başlık ve hazır açıklama metnini JSON döndürür
 */
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const dateParam = searchParams.get('date') || undefined;
    const timeParam = searchParams.get('time') || undefined;
    const mode = searchParams.get('mode');
    const download = searchParams.get('download') === '1';

    const { dateStr, timeStr, overview } = await computeDailySkyOverviewForDate(
      dateParam,
      timeParam
    );

    if (mode === 'meta') {
      return json({
        success: true,
        data: {
          dateStr,
          timeStr,
          headline: overview.headline,
          subHeadline: overview.subHeadline,
          caption: buildInstagramCaptionForSkyOverview(dateStr, overview),
        },
      });
    }

    const rawSlide = Number(searchParams.get('slide') || '1');
    const slideNumber = ([1, 2, 3, 4].includes(rawSlide) ? rawSlide : 1) as 1 | 2 | 3 | 4;

    const imageBuffer = await renderInstagramSkySlide(overview, dateStr, slideNumber);

    return new Response(new Uint8Array(imageBuffer), {
      status: 200,
      headers: {
        'Content-Type': 'image/jpeg',
        'Cache-Control': 'no-store, no-cache, must-revalidate',
        'Content-Disposition': `${
          download ? 'attachment' : 'inline'
        }; filename="7layers-gokyuzu-${dateStr}-slayt-${slideNumber}.jpg"`,
      },
    });
  } catch (err: any) {
    console.error('[instagram-card] render error:', err);
    return errorJson(err?.message || 'Instagram kartı oluşturulamadı.', 500);
  }
}

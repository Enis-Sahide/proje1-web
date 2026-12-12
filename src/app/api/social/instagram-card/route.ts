import { NextRequest } from 'next/server';
import {
  computeDailySkyOverviewForDate,
  renderInstagramSkySlide,
  frameSlideForSocialStory,
  formatTurkishDateUpper,
} from '@/features/astrology/server/instagramSkyCardService';
import {
  INSTAGRAM_CONCEPT_CATALOG,
  renderConceptSlide,
} from '@/features/astrology/server/instagramConceptCardService';
import {
  parseConceptType,
  buildPreviewForConcept,
} from '@/lib/social/instagramPublisher';
import { json, errorJson, preflight } from '@/lib/http/cors';

export const dynamic = 'force-dynamic';

export async function OPTIONS() {
  return preflight();
}

/**
 * GET /api/social/instagram-card
 * - ?concept=DAILY_SKY|WEEKLY_RUNE|WEEKLY_TAROT|WEEKLY_HD|WEEKLY_CALENDAR|LUNATION_SPECIAL
 * - &date=YYYY-MM-DD&time=HH:mm&slide=1..4 -> 1080x1350 JPEG görsel döndürür
 * - &mode=meta -> Başlık, slayt sayısı ve hazır açıklama metnini JSON döndürür
 */
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const concept = parseConceptType(searchParams.get('concept'));
    const dateParam = searchParams.get('date') || undefined;
    const timeParam = searchParams.get('time') || undefined;
    const mode = searchParams.get('mode');
    const format = searchParams.get('format'); // 'story' => 1080x1920 (9:16 Hikaye & WhatsApp Durum)
    const download = searchParams.get('download') === '1';

    if (mode === 'meta') {
      const preview = await buildPreviewForConcept({
        concept,
        dateStr: dateParam,
        timeStr: timeParam,
      });
      return json({
        success: true,
        data: {
          concept: preview.concept,
          dateStr: preview.dateStr,
          timeStr: preview.timeStr,
          headline: preview.headline,
          subHeadline: preview.subHeadline,
          caption: preview.defaultCaption,
          slideCount: preview.slideCount,
          slideTitles: preview.slideTitles,
        },
      });
    }

    const maxSlides = INSTAGRAM_CONCEPT_CATALOG[concept].slideCount;
    const rawSlide = Number(searchParams.get('slide') || '1');
    const slideNumber =
      Number.isFinite(rawSlide) && rawSlide >= 1 && rawSlide <= maxSlides ? Math.floor(rawSlide) : 1;

    let imageBuffer: Buffer;
    let resolvedDateStr = dateParam || '';
    let dateBadge = '';

    if (concept === 'DAILY_SKY') {
      const { dateStr, timeStr: resolvedTimeStr, overview } = await computeDailySkyOverviewForDate(
        dateParam,
        timeParam
      );
      resolvedDateStr = dateStr;
      dateBadge = formatTurkishDateUpper(dateStr);
      imageBuffer = await renderInstagramSkySlide(
        overview,
        dateStr,
        slideNumber as 1 | 2 | 3 | 4 | 5,
        resolvedTimeStr
      );
    } else {
      const preview = await buildPreviewForConcept({
        concept,
        dateStr: dateParam,
        timeStr: timeParam,
      });
      resolvedDateStr = preview.dateStr;
      dateBadge = preview.subHeadline?.split('•')[0]?.trim() || formatTurkishDateUpper(preview.dateStr);
      imageBuffer = await renderConceptSlide(concept, resolvedDateStr, slideNumber);
    }

    if (format === 'story') {
      const catalogTitle =
        INSTAGRAM_CONCEPT_CATALOG[concept]?.label
          ?.replace(/\s*\(.*?\)\s*/g, '')
          .toLocaleUpperCase('tr-TR') || 'KOZMİK REHBER';
      imageBuffer = await frameSlideForSocialStory(imageBuffer, {
        conceptBadge: `7LAYERS • ${catalogTitle}`,
        dateBadge,
        slideIdx: slideNumber - 1,
        totalSlides: maxSlides,
      });
    }

    const filePrefix = format === 'story' ? 'hikaye-9x16' : 'slayt';

    return new Response(new Uint8Array(imageBuffer), {
      status: 200,
      headers: {
        'Content-Type': 'image/jpeg',
        'Cache-Control': 'no-store, no-cache, must-revalidate',
        'Content-Disposition': `${
          download ? 'attachment' : 'inline'
        }; filename="7layers-${concept.toLowerCase()}-${resolvedDateStr}-${filePrefix}-${slideNumber}.jpg"`,
      },
    });
  } catch (err: any) {
    console.error('[instagram-card] render error:', err);
    return errorJson(err?.message || 'Instagram kartı oluşturulamadı.', 500);
  }
}

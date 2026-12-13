import { NextRequest, NextResponse } from 'next/server';
import { getInstagramSettings, parseConceptType } from '@/lib/social/instagramPublisher';
import { getIstanbulNowStrings } from '@/features/astrology/server/instagramSkyCardService';
import {
  normalizeMusicPreset,
  renderCarouselMusicPreviewMp3,
} from '@/lib/social/carouselMusicService';

export const dynamic = 'force-dynamic';

// GET /api/social/instagram-music?concept=DAILY_SKY&date=2026-12-13&preset=auto_chakra
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const concept = parseConceptType(searchParams.get('concept'));
    const dateParam = searchParams.get('date');
    const dateStr =
      dateParam && /^\d{4}-\d{2}-\d{2}$/.test(dateParam)
        ? dateParam
        : getIstanbulNowStrings().dateStr;

    const settings = await getInstagramSettings();
    const preset = normalizeMusicPreset(
      searchParams.get('preset') || settings?.carouselMusicPreset
    );
    const download = searchParams.get('download') === '1';

    const mp3Buffer = await renderCarouselMusicPreviewMp3({
      preset,
      concept,
      dateStr,
      durationSec: 18,
      customMusicUrl: settings?.customCarouselMusicUrl,
    });

    return new NextResponse(new Uint8Array(mp3Buffer), {
      status: 200,
      headers: {
        'Content-Type': 'audio/mpeg',
        'Content-Length': String(mp3Buffer.length),
        'Cache-Control': 'no-store',
        ...(download
          ? {
              'Content-Disposition': `attachment; filename="7layers-${concept.toLowerCase()}-${dateStr}-music.mp3"`,
            }
          : {}),
      },
    });
  } catch (err: any) {
    console.error('[instagram-music] GET error:', err);
    return NextResponse.json(
      { success: false, error: err?.message || 'Müzik önizlemesi üretilemedi.' },
      { status: 500 }
    );
  }
}

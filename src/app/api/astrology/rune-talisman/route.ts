import { NextRequest, NextResponse } from 'next/server';
import { RuneTalismanEngine, RuneIntentionType } from '@/features/astrology/engine/RuneTalismanEngine';
import { AstroCity, ASTRO_CITIES } from '@/features/astrology/engine/AstrologyConstants';
import { getAuthPayload } from '@/lib/auth/session';
import { verifyAccessToken } from '@/lib/auth/jwt';
import { getAccount } from '@/lib/auth/account';
import { db } from '@/db/client';
import { guestOrders } from '@/db/schema';
import { eq, and, or, gt } from 'drizzle-orm';

const SINGLE_ANALYSIS_WINDOW_MS = 24 * 60 * 60 * 1000;

export async function POST(req: NextRequest) {
  try {
    let payload = await getAuthPayload(req);
    if (!payload) {
      const cookieToken = req.cookies.get('access_token')?.value;
      if (cookieToken) payload = await verifyAccessToken(cookieToken);
    }

    if (!payload?.sub) {
      return NextResponse.json(
        { error: 'Kişisel Rune önizlemesini görüntülemek için lütfen ücretsiz giriş yapın.' },
        { status: 401 }
      );
    }

    const body = await req.json();
    const { fullName, birthDate, birthTime, birthCity, intention } = body;

    if (!fullName || !birthDate) {
      return NextResponse.json(
        { error: 'Ad Soyad ve Doğum Tarihi zorunludur.' },
        { status: 400 }
      );
    }

    const cityData: AstroCity =
      typeof birthCity === 'string'
        ? ASTRO_CITIES.find((c) => c.name.toLowerCase() === birthCity.toLowerCase()) || ASTRO_CITIES[0]
        : birthCity?.lat
        ? birthCity
        : ASTRO_CITIES[0];

    const validIntentions: RuneIntentionType[] = [
      'abundance',
      'protection',
      'love_harmony',
      'wisdom_clarity',
      'healing_vitality',
      'victory_career',
    ];
    const safeIntention: RuneIntentionType = validIntentions.includes(intention) ? intention : 'abundance';

    const fullResult = await RuneTalismanEngine.analyze(
      String(fullName).trim(),
      String(birthDate).trim(),
      String(birthTime || '12:00').trim(),
      cityData,
      safeIntention
    );

    let isMasterOrAdmin = payload.role === 'master' || payload.role === 'admin';
    let userEmail = payload.email || '';

    try {
      const account = await getAccount(payload.sub);
      if (account) {
        if (account.role === 'master' || account.role === 'admin') isMasterOrAdmin = true;
        if (account.email) userEmail = account.email;
      }
    } catch (e) {
      console.error('Account check error in rune-talisman:', e);
    }

    let hasActivePurchase = false;
    if (!isMasterOrAdmin && userEmail) {
      const cutoff24h = new Date(Date.now() - SINGLE_ANALYSIS_WINDOW_MS);
      const [order] = await db
        .select({ id: guestOrders.id })
        .from(guestOrders)
        .where(
          and(
            eq(guestOrders.email, userEmail.toLowerCase()),
            eq(guestOrders.paymentStatus, 'success'),
            gt(guestOrders.createdAt, cutoff24h),
            or(
              eq(guestOrders.analysisType, 'rune-talisman'),
              eq(guestOrders.analysisType, 'rune_talisman')
            )
          )
        )
        .limit(1);
      if (order) hasActivePurchase = true;
    }

    const isUnlocked = Boolean(isMasterOrAdmin || hasActivePurchase);

    if (isUnlocked) {
      return NextResponse.json({ ...fullResult, isUnlocked: true });
    }

    // Ücretsiz üye %15 önizlemesi: Yalnızca Öz Doğum Runesi adı ve özeti açık; Yükselen/Ay Runeleri, 3 Aett ve Kişisel SVG Bindrune sunucuda maskelenir
    return NextResponse.json({
      personalInfo: fullResult.personalInfo,
      birthSolarRune: {
        ...fullResult.birthSolarRune,
        usage: '',
        ritual: '',
      },
      soulLunarRune: null,
      ascendantHourRune: null,
      aettBalance: null,
      bindrune: null,
      allBindrunes: null,
      isUnlocked: false,
    });
  } catch (error: any) {
    console.error('Rune Talisman API error:', error);
    return NextResponse.json(
      { error: error?.message || 'Rune analizi hesaplanırken bir hata oluştu.' },
      { status: 500 }
    );
  }
}

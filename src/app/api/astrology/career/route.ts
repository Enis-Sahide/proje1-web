import { NextRequest, NextResponse } from 'next/server';
import { CareerEngine } from '@/features/astrology/engine/CareerEngine';
import { AstroCity, ASTRO_CITIES } from '@/features/astrology/engine/AstrologyConstants';
import { getAuthPayload } from '@/lib/auth/session';
import { verifyAccessToken } from '@/lib/auth/jwt';
import { getAccount } from '@/lib/auth/account';
import { db } from '@/db/client';
import { guestOrders } from '@/db/schema';
import { eq, and, or, gt } from 'drizzle-orm';

const SINGLE_ANALYSIS_WINDOW_MS = 24 * 60 * 60 * 1000; // 24 saat sınırsız erişim penceresi

export async function POST(req: NextRequest) {
  try {
    // 1. Ziyaretçiye (giriş yapmamış kullanıcıya) tamamen kapalı
    let payload = await getAuthPayload(req);
    if (!payload) {
      const cookieToken = req.cookies.get('access_token')?.value;
      if (cookieToken) {
        payload = await verifyAccessToken(cookieToken);
      }
    }

    if (!payload?.sub) {
      return NextResponse.json(
        { error: 'Mesleki analiz önizlemesini görüntülemek için lütfen ücretsiz giriş yapın veya hesap oluşturun.' },
        { status: 401 }
      );
    }

    const body = await req.json();
    const { fullName, givenName, surname, birthDate, birthTime, birthCity } = body;

    const cleanGiven = givenName ? String(givenName).trim() : '';
    const cleanSurname = surname ? String(surname).trim() : '';
    const cleanFull = fullName ? String(fullName).trim() : '';

    if (givenName !== undefined || surname !== undefined) {
      if (!cleanGiven || !cleanSurname || !birthDate || !birthCity) {
        return NextResponse.json(
          { error: 'Öz Ad (varsa 2. Ad), Soyad, Doğum Tarihi ve Doğum Yeri zorunludur.' },
          { status: 400 }
        );
      }
    } else if (!cleanFull || !birthDate || !birthCity) {
      return NextResponse.json(
        { error: 'Öz Ad, Soyad, Doğum Tarihi ve Doğum Yeri zorunludur.' },
        { status: 400 }
      );
    }

    const cityData: AstroCity =
      typeof birthCity === 'string'
        ? ASTRO_CITIES.find((c) => c.name.toLowerCase() === birthCity.toLowerCase()) || ASTRO_CITIES[0]
        : birthCity;

    const fullResult = await CareerEngine.analyze(
      cleanGiven || cleanFull,
      birthDate,
      birthTime || '12:00',
      cityData,
      cleanSurname || undefined
    );

    let isMasterOrAdmin = payload.role === 'master' || payload.role === 'admin';
    let userEmail = payload.email || '';

    try {
      const account = await getAccount(payload.sub);
      if (account) {
        if (account.role === 'master' || account.role === 'admin') {
          isMasterOrAdmin = true;
        }
        if (account.email) {
          userEmail = account.email;
        }
      }
    } catch (accErr) {
      console.error('Error fetching account for career auth:', accErr);
    }

    // 2. Yalnızca SON 24 SAAT içinde tamamlanmış satın alımlar geçerlidir
    let hasActivePurchase = false;
    if (!isMasterOrAdmin && userEmail) {
      try {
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
                eq(guestOrders.analysisType, 'career'),
                eq(guestOrders.analysisType, 'kariyer')
              )
            )
          )
          .limit(1);
        if (order) hasActivePurchase = true;
      } catch (dbErr) {
        console.error('Error checking user career purchases:', dbErr);
      }
    }

    const isUnlocked = Boolean(isMasterOrAdmin || hasActivePurchase);

    if (isUnlocked) {
      return NextResponse.json({
        ...fullResult,
        isUnlocked: true,
      });
    }

    // 3. Ücretsiz Üye Önizlemesi: Yalnızca 4 kısa mizaç rozeti + 1. Baskın Sektör özeti döner; kalan %85 sunucuda maskelenir
    const firstSector = fullResult.topSectors?.[0];
    const previewResult = {
      personalInfo: fullResult.personalInfo,
      summaryBadges: {
        leadershipStyle: fullResult.summaryBadges.leadershipStyle,
        workDynamic: fullResult.summaryBadges.workDynamic,
        coreAsset: fullResult.summaryBadges.coreAsset,
        decisionMotto: fullResult.summaryBadges.decisionMotto,
        decisionExplanation: '',
      },
      topSectors: firstSector
        ? [
            {
              id: firstSector.id,
              title: firstSector.title,
              shortTitle: firstSector.shortTitle,
              category: firstSector.category,
              fitScore: 0,
              percentage: 0,
              color: firstSector.color,
              recommendedRoles: [],
              description: firstSector.description,
            },
          ]
        : [],
      secondarySectors: [],
      planetaryInsights: [],
      actionableGuidance: [],
      superPower: '',
      shadowPitfalls: '',
      isUnlocked: false,
    };

    return NextResponse.json(previewResult);
  } catch (error: unknown) {
    console.error('Career calculation API error:', error);
    const msg = error instanceof Error ? error.message : 'Mesleki analiz hesaplanırken bir hata oluştu.';
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}

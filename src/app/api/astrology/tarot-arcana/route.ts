import { NextRequest, NextResponse } from 'next/server';
import { TarotArcanaEngine } from '@/features/astrology/engine/TarotArcanaEngine';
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
      if (cookieToken) {
        payload = await verifyAccessToken(cookieToken);
      }
    }

    if (!payload?.sub) {
      return NextResponse.json(
        { error: 'Tarot Doğum & Yaşam Arkanası önizlemesini görmek için lütfen ücretsiz giriş yapın.' },
        { status: 401 }
      );
    }

    const body = await req.json();
    const { fullName, givenName, surname, birthDate } = body;

    const cleanGiven = givenName ? String(givenName).trim() : '';
    const cleanSurname = surname ? String(surname).trim() : '';
    const cleanFull = fullName ? String(fullName).trim() : '';

    if (givenName !== undefined || surname !== undefined) {
      if (!cleanGiven || !cleanSurname || !birthDate) {
        return NextResponse.json(
          { error: 'Öz Ad (varsa 2. Ad), Soyad ve Doğum Tarihi zorunludur.' },
          { status: 400 }
        );
      }
    } else if (!cleanFull || !birthDate) {
      return NextResponse.json(
        { error: 'Öz Ad, Soyad ve Doğum Tarihi zorunludur.' },
        { status: 400 }
      );
    }

    // Always anchor to the real current calendar year (-1 / current / +1 trilogy)
    const centerYear = new Date().getFullYear();
    const fullResult = TarotArcanaEngine.analyze(
      cleanGiven || cleanFull,
      String(birthDate).trim(),
      centerYear,
      cleanSurname || undefined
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
      console.error('Account check error in tarot-arcana:', e);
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
              eq(guestOrders.analysisType, 'tarot-arcana'),
              eq(guestOrders.analysisType, 'tarot_arcana')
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

    // Ücretsiz üye %15 önizlemesi: Yalnızca Kişilik (Doğum) Arkanası başlığı ve özeti açık; Ruh, Gölge, İsim, Yıllık Arkana ve Patika Sentezi sunucuda maskelenir
    return NextResponse.json({
      personalInfo: fullResult.personalInfo,
      personalityArcana: {
        ...fullResult.personalityArcana,
        treeOfLifePath: 'Tam Raporda Açılır',
        shadowTrap: '',
        secondaryBoxText: '',
        spiritualPractice: '',
        practiceText: '',
      },
      soulArcana: null,
      shadowArcana: null,
      nameArcana: null,
      annualArcana: null,
      annualTimeline: null,
      trinitySynthesis: '',
      actionGuidance: [],
      isUnlocked: false,
    });
  } catch (error: any) {
    console.error('Tarot Arcana API error:', error);
    return NextResponse.json(
      { error: error?.message || 'Tarot Arkanası hesaplanırken bir hata oluştu.' },
      { status: 500 }
    );
  }
}

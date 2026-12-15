import { NextRequest, NextResponse } from 'next/server';
import {
  TemperamentPalmistryEngine,
  TemperamentQuestionnaire,
} from '@/features/astrology/engine/TemperamentPalmistryEngine';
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
        { error: 'Beden Mizacı & Kadim El önizlemesini görüntülemek için lütfen ücretsiz giriş yapın.' },
        { status: 401 }
      );
    }

    let isAdmin = payload.role === 'admin';
    try {
      const account = await getAccount(payload.sub);
      if (account?.role === 'admin') isAdmin = true;
    } catch (e) {
      console.error('Account check error in temperament-palmistry:', e);
    }

    if (!isAdmin) {
      return NextResponse.json(
        { error: 'Beden Mizacı & Kadim El Analizi şu an yapım aşamasındadır.' },
        { status: 403 }
      );
    }

    const body = await req.json();
    const { fullName, birthDate, birthTime, birthCity, questionnaire } = body;

    if (!fullName || !questionnaire) {
      return NextResponse.json(
        { error: 'Ad Soyad ve mizaç/el gözlem seçimleri zorunludur.' },
        { status: 400 }
      );
    }

    const safeQ: TemperamentQuestionnaire = {
      bodyFrame: questionnaire.bodyFrame || 'broad_balanced',
      thermalTendency: questionnaire.thermalTendency || 'hot_moist',
      digestionSleep: questionnaire.digestionSleep || 'steady_warm_social',
      palmShape: questionnaire.palmShape || 'air_hand',
      dominantMount: questionnaire.dominantMount || 'jupiter',
      secondaryMount: questionnaire.secondaryMount || 'apollo',
      lifeLineStyle: questionnaire.lifeLineStyle || 'wide_deep',
      headLineStyle: questionnaire.headLineStyle || 'curved_imaginative',
      heartLineStyle: questionnaire.heartLineStyle || 'balanced_loyal',
    };

    const cityData: AstroCity =
      typeof birthCity === 'string'
        ? ASTRO_CITIES.find((c) => c.name.toLowerCase() === birthCity.toLowerCase()) || ASTRO_CITIES[0]
        : birthCity?.lat
        ? birthCity
        : ASTRO_CITIES[0];

    const fullResult = await TemperamentPalmistryEngine.analyze(
      String(fullName).trim(),
      safeQ,
      birthDate ? String(birthDate).trim() : undefined,
      birthTime ? String(birthTime).trim() : '12:00',
      cityData
    );

    return NextResponse.json({ ...fullResult, isUnlocked: true });
  } catch (error: any) {
    console.error('Temperament Palmistry API Error:', error);
    return NextResponse.json(
      { error: error?.message || 'Beden Mizacı ve El Analizi hesaplanırken bir hata oluştu.' },
      { status: 500 }
    );
  }
}

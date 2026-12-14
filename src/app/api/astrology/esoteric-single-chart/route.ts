import { NextRequest, NextResponse } from 'next/server';
import { EsotericSingleChartEngine } from '@/features/astrology/engine/EsotericSingleChartEngine';
import { AstroCity, ASTRO_CITIES } from '@/features/astrology/engine/AstrologyConstants';
import { getAuthPayload } from '@/lib/auth/session';
import { verifyAccessToken } from '@/lib/auth/jwt';
import { getAccount } from '@/lib/auth/account';

export async function POST(req: NextRequest) {
  try {
    let payload = await getAuthPayload(req);
    if (!payload) {
      const cookieToken = req.cookies.get('access_token')?.value;
      if (cookieToken) payload = await verifyAccessToken(cookieToken);
    }

    if (!payload?.sub) {
      return NextResponse.json({ error: 'Yetkisiz erişim.' }, { status: 401 });
    }

    let isAdmin = payload.role === 'admin';
    try {
      const account = await getAccount(payload.sub);
      if (account) isAdmin = account.role === 'admin';
    } catch {
      // keep JWT role fallback
    }

    if (!isAdmin) {
      return NextResponse.json(
        { error: 'Bu ezoterik laboratuvar modülü şu an yalnızca Admin incelemesine açıktır.' },
        { status: 403 }
      );
    }

    const body = await req.json();
    const { fullName, birthDate, birthTime, birthCity } = body;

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

    const result = await EsotericSingleChartEngine.analyze(
      String(fullName).trim(),
      String(birthDate).trim(),
      String(birthTime || '12:00').trim(),
      cityData
    );

    return NextResponse.json(result);
  } catch (error: any) {
    console.error('Esoteric Single Chart Admin Lab Error:', error);
    return NextResponse.json(
      { error: error?.message || 'Tek Harita 4 Katman & 7 Işın analizi hesaplanamadı.' },
      { status: 500 }
    );
  }
}

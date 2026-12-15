import { NextRequest, NextResponse } from 'next/server';
import { SynastryEngine, SynastryContextType } from '@/features/astrology/engine/SynastryEngine';
import { AstroCity, ASTRO_CITIES } from '@/features/astrology/engine/AstrologyConstants';
import { getAuthPayload } from '@/lib/auth/session';
import { verifyAccessToken } from '@/lib/auth/jwt';
import { getAccount } from '@/lib/auth/account';
import { db } from '@/db/client';
import { guestOrders } from '@/db/schema';
import { eq, and, or, gt } from 'drizzle-orm';

const SINGLE_ANALYSIS_WINDOW_MS = 24 * 60 * 60 * 1000;

function resolveCity(raw: unknown): AstroCity {
  if (!raw) return ASTRO_CITIES[0];
  if (typeof raw === 'string') {
    return ASTRO_CITIES.find((c) => c.name.toLowerCase() === raw.toLowerCase()) || ASTRO_CITIES[0];
  }
  const obj = raw as Partial<AstroCity>;
  if (typeof obj.lat === 'number' && typeof obj.lon === 'number') {
    return {
      name: obj.name || 'Konum',
      country: obj.country || 'TR',
      lat: obj.lat,
      lon: obj.lon,
      tz: obj.tz || 'Europe/Istanbul',
    };
  }
  return ASTRO_CITIES[0];
}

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
        { error: 'İlişki & Ruhsal Kontrat analizini kullanmak için lütfen giriş yapın.' },
        { status: 401 }
      );
    }

    let isAdmin = payload.role === 'admin';

    try {
      const account = await getAccount(payload.sub);
      if (account?.role === 'admin') {
        isAdmin = true;
      }
    } catch (e) {
      console.error('Account check error in synastry route:', e);
    }

    if (!isAdmin) {
      return NextResponse.json(
        { error: 'İlişki & Ruhsal Kontrat (Sinastri) analizi şu an yapım aşamasındadır.' },
        { status: 403 }
      );
    }

    const body = await req.json();
    const { personA, personB, contextType } = body;

    const givenA = personA?.givenName ? String(personA.givenName).trim() : '';
    const surnameA = personA?.surname ? String(personA.surname).trim() : '';
    const fullA = [givenA, surnameA].filter(Boolean).join(' ') || (personA?.fullName ? String(personA.fullName).trim() : '');

    const givenB = personB?.givenName ? String(personB.givenName).trim() : '';
    const surnameB = personB?.surname ? String(personB.surname).trim() : '';
    const fullB = [givenB, surnameB].filter(Boolean).join(' ') || (personB?.fullName ? String(personB.fullName).trim() : '');

    const missingSeparateA = (personA?.givenName !== undefined || personA?.surname !== undefined) && (!givenA || !surnameA);
    const missingSeparateB = (personB?.givenName !== undefined || personB?.surname !== undefined) && (!givenB || !surnameB);

    if (missingSeparateA || missingSeparateB || !fullA || !personA?.birthDate || !fullB || !personB?.birthDate) {
      return NextResponse.json(
        { error: 'Her iki kişinin de Öz Ad (varsa 2. Ad), Soyad ve Doğum Tarihi bilgileri ayrı ayrı girilmelidir.' },
        { status: 400 }
      );
    }

    const validContexts: SynastryContextType[] = ['romantic', 'marriage', 'partnership', 'soul_bond'];
    const safeContext: SynastryContextType = validContexts.includes(contextType) ? contextType : 'romantic';

    const result = await SynastryEngine.analyze(
      {
        fullName: fullA,
        givenName: givenA || undefined,
        surname: surnameA || undefined,
        birthDate: String(personA.birthDate).trim(),
        birthTime: String(personA.birthTime || '12:00').trim(),
        birthCity: resolveCity(personA.birthCity),
      },
      {
        fullName: fullB,
        givenName: givenB || undefined,
        surname: surnameB || undefined,
        birthDate: String(personB.birthDate).trim(),
        birthTime: String(personB.birthTime || '12:00').trim(),
        birthCity: resolveCity(personB.birthCity),
      },
      safeContext
    );

    return NextResponse.json({ success: true, data: result });
  } catch (error: any) {
    console.error('Synastry API error:', error);
    return NextResponse.json(
      { error: error?.message || 'İlişki & Ruhsal Kontrat analizi hesaplanırken bir hata oluştu.' },
      { status: 500 }
    );
  }
}

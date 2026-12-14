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
    } catch (e) {
      console.error('Account check error in synastry route:', e);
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
              eq(guestOrders.analysisType, 'synastry'),
              eq(guestOrders.analysisType, 'iliski-sinastri')
            )
          )
        )
        .limit(1);
      if (order) hasActivePurchase = true;
    }

    if (!isMasterOrAdmin && !hasActivePurchase) {
      return NextResponse.json(
        { error: 'Bu özel analize erişmek için 24 saatlik sınırsız erişim paketi gereklidir.' },
        { status: 403 }
      );
    }

    const body = await req.json();
    const { personA, personB, contextType } = body;

    if (!personA?.fullName || !personA?.birthDate || !personB?.fullName || !personB?.birthDate) {
      return NextResponse.json(
        { error: 'Her iki kişinin de Ad Soyad ve Doğum Tarihi bilgileri zorunludur.' },
        { status: 400 }
      );
    }

    const validContexts: SynastryContextType[] = ['romantic', 'marriage', 'partnership', 'soul_bond'];
    const safeContext: SynastryContextType = validContexts.includes(contextType) ? contextType : 'romantic';

    const result = await SynastryEngine.analyze(
      {
        fullName: String(personA.fullName).trim(),
        birthDate: String(personA.birthDate).trim(),
        birthTime: String(personA.birthTime || '12:00').trim(),
        birthCity: resolveCity(personA.birthCity),
      },
      {
        fullName: String(personB.fullName).trim(),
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

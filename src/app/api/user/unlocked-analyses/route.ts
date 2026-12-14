import { NextRequest, NextResponse } from 'next/server';
import { getAuthPayload } from '@/lib/auth/session';
import { verifyAccessToken } from '@/lib/auth/jwt';
import { getAccount } from '@/lib/auth/account';
import { syncUserGooglePlaySubscriptions } from '@/lib/payment/googlePlay';
import { db } from '@/db/client';
import { guestOrders } from '@/db/schema';
import { eq, and } from 'drizzle-orm';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  try {
    let payload = await getAuthPayload(req);
    if (!payload) {
      const cookieToken = req.cookies.get('access_token')?.value;
      if (cookieToken) {
        payload = await verifyAccessToken(cookieToken);
      }
    }

    if (!payload) {
      return NextResponse.json({
        success: true,
        isAllUnlocked: false,
        unlockedTypes: []
      });
    }

    let isMasterOrAdmin = payload.role === 'master' || payload.role === 'admin';
    let userEmail = payload.email || '';

    if (payload.sub) {
      try {
        await syncUserGooglePlaySubscriptions(payload.sub).catch(() => null);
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
        console.error('Account lookup error in unlocked-analyses:', e);
      }
    }

    if (isMasterOrAdmin) {
      return NextResponse.json({
        success: true,
        isAllUnlocked: true,
        unlockedTypes: [
          'career', 'kariyer',
          'kabbalah',
          'human-design', 'human_design',
          'astrology',
          'incarnation', 'karmic',
          'cosmic-matrix', 'cosmic_matrix',
          'daily-guide', 'daily-guide-1m', 'daily-guide-3m', 'daily-guide-12m',
          'numerology', 'symbol-codes', 'symbol_codes', 'sembol-kodlari', 'chakra', 'druid-tree',
          'synastry', 'tarot-arcana', 'tarot_arcana', 'rune-talisman', 'rune_talisman', 'temperament-palmistry', 'temperament_palmistry'
        ],
        dailyGuideExpiresAt: null,
        dailyGuidePlanLabel: payload.role === 'admin' ? 'Yönetici (Sınırsız)' : 'Usta Üyelik (Ücretsiz Dahil)',
      });
    }

    let unlockedTypes: string[] = [];
    const unlockedExpiries: Record<string, string> = {};
    let dailyGuideExpiresAt: string | null = null;
    let dailyGuidePlanLabel: string | null = null;

    if (userEmail) {
      try {
        const orders = await db
          .select({
            analysisType: guestOrders.analysisType,
            createdAt: guestOrders.createdAt,
          })
          .from(guestOrders)
          .where(
            and(
              eq(guestOrders.email, userEmail.toLowerCase()),
              eq(guestOrders.paymentStatus, 'success')
            )
          );

        const typesSet = new Set<string>();
        const expiryMsMap = new Map<string, number>();
        const nowMs = Date.now();
        const SINGLE_ANALYSIS_WINDOW_MS = 24 * 60 * 60 * 1000; // Tekil analizlerde 24 saat sınırsız sorgulama
        let latestDailyGuideExpMs = 0;

        const addUnlockedWithExpiry = (key: string, expMs: number) => {
          typesSet.add(key);
          const prev = expiryMsMap.get(key) || 0;
          if (expMs > prev) {
            expiryMsMap.set(key, expMs);
          }
        };

        orders.forEach(o => {
          if (o.analysisType) {
            const norm = o.analysisType.toLowerCase();
            const createdMs = o.createdAt ? new Date(o.createdAt).getTime() : 0;

            // Süreli Günlük Meditasyon Rehberi paketleri (30 / 90 / 365 gün)
            if (
              norm === 'daily-guide-1m' ||
              norm === 'daily-guide-3m' ||
              norm === 'daily-guide-12m' ||
              norm === 'daily-guide'
            ) {
              const durationDays =
                norm === 'daily-guide-12m'
                  ? 366
                  : norm === 'daily-guide-3m'
                  ? 92
                  : 31;
              const expMs = createdMs + durationDays * 24 * 60 * 60 * 1000;
              if (expMs > nowMs) {
                addUnlockedWithExpiry('daily-guide', expMs);
                addUnlockedWithExpiry(norm, expMs);
                if (expMs > latestDailyGuideExpMs) {
                  latestDailyGuideExpMs = expMs;
                  dailyGuideExpiresAt = new Date(expMs).toISOString();
                  dailyGuidePlanLabel =
                    norm === 'daily-guide-12m'
                      ? 'Yıllık 365 Günlük Kozmik Takvim Paketi'
                      : norm === 'daily-guide-3m'
                      ? '3 Aylık Mevsimlik Paket'
                      : '1 Aylık Lansman Erişimi';
                }
              }
              return;
            }

            // Tekil analiz satın alımları: ödeme anından itibaren 24 saat boyunca sınırsız sorgulama & PDF
            const singleExpMs = createdMs + SINGLE_ANALYSIS_WINDOW_MS;
            if (singleExpMs <= nowMs) {
              return;
            }

            addUnlockedWithExpiry(norm, singleExpMs);
            // Normalizasyon eşleşmeleri
            if (norm === 'career' || norm === 'kariyer') {
              addUnlockedWithExpiry('career', singleExpMs);
              addUnlockedWithExpiry('kariyer', singleExpMs);
            }
            if (norm === 'human-design' || norm === 'human_design') {
              addUnlockedWithExpiry('human-design', singleExpMs);
              addUnlockedWithExpiry('human_design', singleExpMs);
            }
            if (norm === 'cosmic-matrix' || norm === 'cosmic_matrix') {
              addUnlockedWithExpiry('cosmic-matrix', singleExpMs);
              addUnlockedWithExpiry('cosmic_matrix', singleExpMs);
            }
            if (norm === 'incarnation' || norm === 'karmic') {
              addUnlockedWithExpiry('incarnation', singleExpMs);
              addUnlockedWithExpiry('karmic', singleExpMs);
            }
            if (norm === 'symbol-codes' || norm === 'symbol_codes' || norm === 'sembol-kodlari') {
              addUnlockedWithExpiry('symbol-codes', singleExpMs);
              addUnlockedWithExpiry('symbol_codes', singleExpMs);
              addUnlockedWithExpiry('sembol-kodlari', singleExpMs);
            }
            if (norm === 'numerology' || norm === 'numeroloji') {
              addUnlockedWithExpiry('numerology', singleExpMs);
              addUnlockedWithExpiry('numeroloji', singleExpMs);
            }
            if (norm === 'tarot-arcana' || norm === 'tarot_arcana') {
              addUnlockedWithExpiry('tarot-arcana', singleExpMs);
              addUnlockedWithExpiry('tarot_arcana', singleExpMs);
            }
            if (norm === 'rune-talisman' || norm === 'rune_talisman') {
              addUnlockedWithExpiry('rune-talisman', singleExpMs);
              addUnlockedWithExpiry('rune_talisman', singleExpMs);
            }
            if (norm === 'temperament-palmistry' || norm === 'temperament_palmistry') {
              addUnlockedWithExpiry('temperament-palmistry', singleExpMs);
              addUnlockedWithExpiry('temperament_palmistry', singleExpMs);
            }
            if (norm === 'synastry' || norm === 'sinastri') {
              addUnlockedWithExpiry('synastry', singleExpMs);
            }
          }
        });

        unlockedTypes = Array.from(typesSet);
        expiryMsMap.forEach((ms, key) => {
          unlockedExpiries[key] = new Date(ms).toISOString();
        });
      } catch (dbErr) {
        console.error('Error fetching unlocked analyses:', dbErr);
      }
    }

    return NextResponse.json({
      success: true,
      isAllUnlocked: false,
      unlockedTypes,
      unlockedExpiries,
      dailyGuideExpiresAt,
      dailyGuidePlanLabel,
    });
  } catch (error: any) {
    console.error('unlocked-analyses route error:', error);
    return NextResponse.json({
      success: false,
      isAllUnlocked: false,
      unlockedTypes: []
    }, { status: 500 });
  }
}

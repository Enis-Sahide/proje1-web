import { NextRequest, NextResponse } from 'next/server';
import { getAuthPayload } from '@/lib/auth/session';
import { verifyAccessToken } from '@/lib/auth/jwt';
import { getAccount } from '@/lib/auth/account';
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
          'numerology', 'chakra', 'druid-tree'
        ],
        dailyGuideExpiresAt: null,
        dailyGuidePlanLabel: payload.role === 'admin' ? 'Yönetici (Sınırsız)' : 'Usta Üyelik (Ücretsiz Dahil)',
      });
    }

    let unlockedTypes: string[] = [];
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
        const nowMs = Date.now();
        let latestDailyGuideExpMs = 0;

        orders.forEach(o => {
          if (o.analysisType) {
            const norm = o.analysisType.toLowerCase();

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
              const createdMs = o.createdAt ? new Date(o.createdAt).getTime() : 0;
              const expMs = createdMs + durationDays * 24 * 60 * 60 * 1000;
              if (expMs > nowMs) {
                typesSet.add('daily-guide');
                typesSet.add(norm);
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

            typesSet.add(norm);
            // Normalizasyon eşleşmeleri
            if (norm === 'career' || norm === 'kariyer') {
              typesSet.add('career');
              typesSet.add('kariyer');
            }
            if (norm === 'human-design' || norm === 'human_design') {
              typesSet.add('human-design');
              typesSet.add('human_design');
            }
            if (norm === 'cosmic-matrix' || norm === 'cosmic_matrix') {
              typesSet.add('cosmic-matrix');
              typesSet.add('cosmic_matrix');
            }
            if (norm === 'incarnation' || norm === 'karmic') {
              typesSet.add('incarnation');
              typesSet.add('karmic');
            }
          }
        });

        unlockedTypes = Array.from(typesSet);
      } catch (dbErr) {
        console.error('Error fetching unlocked analyses:', dbErr);
      }
    }

    return NextResponse.json({
      success: true,
      isAllUnlocked: false,
      unlockedTypes,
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

import { NextRequest } from 'next/server';
import { json, errorJson, preflight } from '@/lib/http/cors';
import { getAuthPayload } from '@/lib/auth/session';
import { verifyAccessToken } from '@/lib/auth/jwt';
import { getAccount } from '@/lib/auth/account';
import {
  GOOGLE_PLAY_CATALOG,
  checkSubscriptionExamEligibility,
  getCatalogItemBySku,
  syncUserGooglePlaySubscriptions,
  verifyAndGrantGooglePlayPurchase,
} from '@/lib/payment/googlePlay';

export const dynamic = 'force-dynamic';

export async function OPTIONS() {
  return preflight();
}

async function resolveAuth(req: NextRequest) {
  let payload = await getAuthPayload(req);
  if (!payload) {
    const cookieToken = req.cookies.get('access_token')?.value;
    if (cookieToken) {
      payload = await verifyAccessToken(cookieToken);
    }
  }
  return payload;
}

/**
 * GET /api/payment/google-play/verify
 * - Google Play ürün kataloğunu döndürür.
 * - Kullanıcı giriş yapmışsa aktif Google Play abonelik durumunu da senkronize edip döndürür.
 */
export async function GET(req: NextRequest) {
  try {
    const payload = await resolveAuth(req);
    if (!payload?.sub) {
      return json({
        success: true,
        catalog: GOOGLE_PLAY_CATALOG,
        activeSubscription: null,
      });
    }

    const checkSku = new URL(req.url).searchParams.get('checkSku')?.trim();
    if (checkSku) {
      const item = getCatalogItemBySku(checkSku);
      if (!item) {
        return errorJson(`Tanımsız ürün kodu: ${checkSku}`, 400);
      }
      if (item.kind === 'subs' && item.membershipRole) {
        const eligibility = await checkSubscriptionExamEligibility(
          payload.sub,
          item.membershipRole
        );
        return json({
          success: true,
          eligible: eligibility.eligible,
          reason: eligibility.reason || null,
          completedCount: eligibility.completedCount,
          requiredCount: eligibility.requiredCount,
        });
      }
      return json({ success: true, eligible: true });
    }

    const subSync = await syncUserGooglePlaySubscriptions(payload.sub);
    return json({
      success: true,
      catalog: GOOGLE_PLAY_CATALOG,
      role: subSync.role,
      activeSubscription: subSync.activeSubscription,
    });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : 'Google Play bilgileri okunamadı.';
    console.error('[google-play/verify GET]', msg);
    return errorJson(msg, 500);
  }
}

/**
 * POST /api/payment/google-play/verify
 * Gövde: { sku: string, purchaseToken: string, orderId?: string }
 */
export async function POST(req: NextRequest) {
  try {
    const payload = await resolveAuth(req);
    if (!payload?.sub) {
      return errorJson('Satın almayı hesabınıza tanımlamak için lütfen giriş yapın.', 401);
    }

    const account = await getAccount(payload.sub);
    if (!account?.email) {
      return errorJson('Kullanıcı hesabı bulunamadı.', 404);
    }

    const body = await req.json().catch(() => ({}));
    const sku = typeof body?.sku === 'string' ? body.sku.trim() : '';
    const purchaseToken = typeof body?.purchaseToken === 'string' ? body.purchaseToken.trim() : '';
    const orderId = typeof body?.orderId === 'string' ? body.orderId.trim() : null;

    if (!sku || !purchaseToken) {
      return errorJson('sku ve purchaseToken alanları zorunludur.', 400);
    }

    const result = await verifyAndGrantGooglePlayPurchase({
      userId: account.id,
      userEmail: account.email,
      userName: account.fullName,
      sku,
      purchaseToken,
      orderId,
    });

    return json({
      success: true,
      data: result,
    });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : 'Google Play ödeme doğrulaması başarısız.';
    console.error('[google-play/verify POST]', msg);
    return errorJson(msg, 400);
  }
}

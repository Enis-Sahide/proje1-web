import crypto from 'node:crypto';
import { NextRequest } from 'next/server';
import { db } from '@/db/client';
import { guestOrders } from '@/db/schema';
import { json, errorJson, preflight } from '@/lib/http/cors';
import { getAuthPayload } from '@/lib/auth/session';
import { verifyAccessToken } from '@/lib/auth/jwt';
import { getAccount } from '@/lib/auth/account';
import { getReportProduct } from '@/lib/payment/settings';
import { checkSubscriptionExamEligibility } from '@/lib/payment/googlePlay';

export const dynamic = 'force-dynamic';

export async function OPTIONS() {
  return preflight();
}

const VALID_TIERS = new Set(['apprentice', 'journeyman', 'master'] as const);

/**
 * POST /api/payment/membership-order
 * Gövde: { tier: 'apprentice' | 'journeyman' | 'master' }
 *
 * 1. Kullanıcının ilgili seviye için %80 sınav şartını sağlayıp sağlamadığını sunucuda doğrular.
 * 2. `guest_orders` içinde `membership-<tier>` tipinde pending sipariş oluşturur ve `orderId` döner.
 * 3. Ardından istemci `/api/payment/treps/create-hpp` ile gerçek Treps 3D Secure sayfasına yönlenir.
 */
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
      return errorJson('Seviye üyeliği satın almak için giriş yapmalısınız.', 401);
    }

    const account = await getAccount(payload.sub);
    if (!account?.email) {
      return errorJson('Kullanıcı hesabı bulunamadı.', 404);
    }

    const body = await req.json().catch(() => ({}));
    const tierRaw = typeof body?.tier === 'string' ? body.tier.trim().toLowerCase() : '';
    if (!VALID_TIERS.has(tierRaw as 'apprentice' | 'journeyman' | 'master')) {
      return errorJson('Geçersiz üyelik seviyesi.', 400);
    }
    const tier = tierRaw as 'apprentice' | 'journeyman' | 'master';

    const eligibility = await checkSubscriptionExamEligibility(account.id, tier);
    if (!eligibility.eligible) {
      return errorJson(
        eligibility.reason ||
          'Bu seviyeye geçebilmek için gerekli derece sınavlarını en az %80 başarıyla tamamlamalısınız.',
        403
      );
    }

    const productId = `membership-${tier}`;
    const product = await getReportProduct(productId);
    if (!product || !product.isActive) {
      return errorJson('Bu üyelik paketi şu anda satışta değil.', 400);
    }

    const amount = Math.round(Number(product.price));
    if (!Number.isFinite(amount) || amount <= 0) {
      return errorJson('Üyelik fiyatı geçersiz.', 500);
    }

    const orderId = `MEM-${crypto.randomUUID()}`;
    await db.insert(guestOrders).values({
      id: orderId,
      email: account.email.toLowerCase(),
      analysisType: productId,
      birthData: {
        source: 'web_treps_membership',
        userId: account.id,
        targetRole: tier,
        durationDays: 30,
      },
      amount,
      paymentStatus: 'pending',
    });

    return json({
      success: true,
      orderId,
      productId,
      productName: product.name,
      amount,
    });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : 'Üyelik siparişi oluşturulamadı.';
    console.error('[payment/membership-order]', msg);
    return errorJson(msg, 500);
  }
}

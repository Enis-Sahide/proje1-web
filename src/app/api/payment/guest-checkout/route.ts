import { randomBytes } from 'node:crypto';
import { NextRequest } from 'next/server';
import { z } from 'zod';
import { db } from '@/db/client';
import { guestOrders } from '@/db/schema';
import { json, errorJson, preflight } from '@/lib/http/cors';
import { getReportProduct, normalizeProductType } from '@/lib/payment/settings';
import { getAuthPayload } from '@/lib/auth/session';
import { verifyAccessToken } from '@/lib/auth/jwt';
import { getAccount } from '@/lib/auth/account';
import { formatZodError } from '@/lib/validation';

export const dynamic = 'force-dynamic';

const apiAccessCheckoutSchema = z.object({
  email: z.string().trim().toLowerCase().email('Geçerli bir e-posta adresi girin').optional(),
  analysisType: z.string().min(2, 'Analiz türü zorunludur'),
});

export async function OPTIONS() {
  return preflight();
}

/**
 * POST /api/payment/guest-checkout
 *
 * 24 saatlik sınırsız analiz erişimi veya süreli rehber paketi için sipariş kaydı oluşturur.
 * Doğum verisi veya tek seferlik PDF verisi toplamaz; ödeme tamamlandığında erişim doğrudan
 * kullanıcının hesabına tanımlanır.
 */
export async function POST(request: NextRequest) {
  try {
    let payload = await getAuthPayload(request);
    if (!payload) {
      const cookieToken = request.cookies.get('access_token')?.value;
      if (cookieToken) {
        payload = await verifyAccessToken(cookieToken);
      }
    }

    if (!payload?.sub) {
      return errorJson('Analiz erişiminin hesabınıza tanımlanabilmesi için lütfen giriş yapın.', 401);
    }

    const account = await getAccount(payload.sub);
    const rawBody = await request.json().catch(() => ({}));
    const parsed = apiAccessCheckoutSchema.safeParse(rawBody);
    if (!parsed.success) {
      return errorJson(formatZodError(parsed.error), 400);
    }

    const accountEmail = (account?.email || payload.email || parsed.data.email || '').trim().toLowerCase();
    if (!accountEmail) {
      return errorJson('Hesap e-posta adresi doğrulanamadı.', 400);
    }

    const productType = normalizeProductType(parsed.data.analysisType);
    const product = await getReportProduct(productType);
    if (!product || !product.isActive) {
      return errorJson('Bu analiz paketi şu anda satışta değil.', 400);
    }

    const amount = Number(product.price);
    if (!Number.isFinite(amount) || amount <= 0) {
      return errorJson('Ürün fiyatı tanımlı değil.', 500);
    }

    const orderId = `GORD_${randomBytes(8).toString('hex')}`;
    const accessWindow = productType.startsWith('daily-guide')
      ? productType === 'daily-guide-12m'
        ? '365d'
        : productType === 'daily-guide-3m'
        ? '90d'
        : '30d'
      : '24h_unlimited';

    await db.insert(guestOrders).values({
      id: orderId,
      email: accountEmail,
      analysisType: productType,
      birthData: {
        source: 'web_access_unlock',
        userId: account?.id || payload.sub,
        accessWindow,
      },
      amount: Math.round(amount),
      paymentStatus: 'pending',
    });

    return json({
      success: true,
      orderId,
      amount,
      productName: product.name,
    });
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : 'Bilinmeyen hata';
    console.error('Access checkout error:', msg);
    return errorJson('Sipariş oluşturulamadı: ' + msg, 500);
  }
}

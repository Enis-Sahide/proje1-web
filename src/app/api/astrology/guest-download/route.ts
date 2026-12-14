import { db } from '@/db/client';
import { guestOrders } from '@/db/schema';
import { json, errorJson } from '@/lib/http/cors';
import { eq } from 'drizzle-orm';

/**
 * GET /api/astrology/guest-download?token=DLT_...
 *
 * Ödeme sonrası başarı ekranı için sipariş ve erişim aktivasyon doğrulamasını döner.
 * Tek seferlik PDF hesaplamaz; kullanıcı doğrudan açılan analiz modülünde 24 saat boyunca
 * sınırsız sorgulama ve analiz içi PDF indirme yapar.
 */
export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const token = searchParams.get('token');

    if (!token) {
      return errorJson('Aktivasyon belirteci eksik.', 400);
    }

    const [order] = await db
      .select()
      .from(guestOrders)
      .where(eq(guestOrders.downloadToken, token));

    if (!order) {
      return errorJson('Geçersiz veya süresi dolmuş ödeme kaydı.', 404);
    }

    if (order.paymentStatus !== 'success') {
      return errorJson('Bu sipariş için ödeme henüz tamamlanmamış.', 402);
    }

    const createdMs = new Date(order.createdAt).getTime();
    const norm = (order.analysisType || '').toLowerCase();

    let durationMs = 24 * 60 * 60 * 1000; // Tekil analizlerde 24 saat sınırsız erişim
    if (norm === 'daily-guide-12m') {
      durationMs = 366 * 24 * 60 * 60 * 1000;
    } else if (norm === 'daily-guide-3m') {
      durationMs = 92 * 24 * 60 * 60 * 1000;
    } else if (norm.startsWith('daily-guide') || norm.startsWith('membership-')) {
      durationMs = 31 * 24 * 60 * 60 * 1000;
    }

    const expiresAt = new Date(createdMs + durationMs).toISOString();

    return json({
      success: true,
      analysisType: order.analysisType,
      email: order.email,
      createdAt: order.createdAt,
      expiresAt,
    });
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : 'Bilinmeyen hata';
    console.error('Order activation check error:', msg);
    return errorJson('Aktivasyon doğrulanamadı: ' + msg, 500);
  }
}

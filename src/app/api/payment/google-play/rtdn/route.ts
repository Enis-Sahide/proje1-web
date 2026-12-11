import { NextRequest } from 'next/server';
import { json, errorJson, preflight } from '@/lib/http/cors';
import {
  getGooglePlaySettingsRow,
  processGooglePlayRtdnNotification,
} from '@/lib/payment/googlePlay';

export const dynamic = 'force-dynamic';

export async function OPTIONS() {
  return preflight();
}

/**
 * POST /api/payment/google-play/rtdn
 * Google Cloud Pub/Sub Real-Time Developer Notifications (RTDN) webhook uç noktası.
 */
export async function POST(req: NextRequest) {
  try {
    const settings = await getGooglePlaySettingsRow();
    if (settings?.rtdnSharedSecret?.trim()) {
      const urlSecret = new URL(req.url).searchParams.get('secret') || '';
      if (urlSecret !== settings.rtdnSharedSecret.trim()) {
        return errorJson('Yetkisiz RTDN isteği', 403);
      }
    }

    const body: any = await req.json().catch(() => ({}));
    const base64Data = body?.message?.data;
    if (typeof base64Data === 'string' && base64Data.trim()) {
      const rawJson = Buffer.from(base64Data, 'base64').toString('utf8');
      const decoded = JSON.parse(rawJson);
      await processGooglePlayRtdnNotification(decoded);
    }

    return json({ success: true });
  } catch (err: unknown) {
    console.error('[google-play/rtdn]', err);
    // Pub/Sub sonsuz tekrar denemesine girmemesi için loglayıp 200 dönüyoruz
    return json({ success: false });
  }
}

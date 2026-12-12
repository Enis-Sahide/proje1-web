import { eq } from 'drizzle-orm';
import { db } from '@/db/client';
import { googlePlaySettings } from '@/db/schema';
import { json, errorJson, preflight } from '@/lib/http/cors';
import { requireAdmin } from '@/lib/auth/requireAdmin';
import { MASKED } from '@/lib/payment/settings';
import {
  DEFAULT_ANDROID_PACKAGE_NAME,
  GOOGLE_PLAY_CATALOG,
  getGooglePlaySettingsRow,
  syncGooglePlayCatalogToStore,
  testGooglePlayConnection,
} from '@/lib/payment/googlePlay';

export const dynamic = 'force-dynamic';

export async function OPTIONS() {
  return preflight();
}

function maskGooglePlayRow(row: Awaited<ReturnType<typeof getGooglePlaySettingsRow>>) {
  const hasEnvKey = Boolean(process.env.GOOGLE_PLAY_SERVICE_ACCOUNT_JSON?.trim());
  return {
    provider: row.provider,
    isActive: row.isActive,
    packageName: row.packageName || DEFAULT_ANDROID_PACKAGE_NAME,
    serviceAccountEmail: row.serviceAccountEmail || '',
    serviceAccountJson: row.serviceAccountJson ? MASKED : '',
    hasStoredServiceAccount: Boolean(row.serviceAccountJson) || hasEnvKey,
    hasEnvFallback: hasEnvKey,
    rtdnSharedSecret: row.rtdnSharedSecret ? MASKED : '',
    lastTestedAt: row.lastTestedAt,
    lastTestResult: row.lastTestResult,
    updatedAt: row.updatedAt,
  };
}

export async function GET(request: Request) {
  try {
    if (!(await requireAdmin(request))) return errorJson('Yetkisiz', 403);
    const row = await getGooglePlaySettingsRow();
    return json({
      success: true,
      data: maskGooglePlayRow(row),
      catalog: GOOGLE_PLAY_CATALOG,
    });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : 'Google Play ayarları okunamadı';
    return errorJson(msg, 500);
  }
}

export async function PUT(request: Request) {
  try {
    if (!(await requireAdmin(request))) return errorJson('Yetkisiz', 403);
    const existing = await getGooglePlaySettingsRow();
    const body: any = await request.json().catch(() => ({}));

    let nextJson = existing.serviceAccountJson;
    let nextEmail = existing.serviceAccountEmail;

    if (
      typeof body?.serviceAccountJson === 'string' &&
      body.serviceAccountJson.trim() !== '' &&
      body.serviceAccountJson.trim() !== MASKED
    ) {
      const raw = body.serviceAccountJson.trim();
      let parsed: any = null;
      try {
        parsed = JSON.parse(raw);
      } catch {
        return errorJson('Service Account JSON geçerli bir JSON formatında değil.', 400);
      }
      if (!parsed?.client_email || !parsed?.private_key) {
        return errorJson(
          'Service Account JSON içinde client_email ve private_key alanları bulunmalıdır.',
          400
        );
      }
      nextJson = raw;
      nextEmail = String(parsed.client_email);
    }

    let nextSecret = existing.rtdnSharedSecret;
    if (typeof body?.rtdnSharedSecret === 'string' && body.rtdnSharedSecret.trim() !== MASKED) {
      nextSecret = body.rtdnSharedSecret.trim() || null;
    }

    const [updated] = await db
      .update(googlePlaySettings)
      .set({
        isActive: typeof body?.isActive === 'boolean' ? body.isActive : existing.isActive,
        packageName:
          typeof body?.packageName === 'string' && body.packageName.trim()
            ? body.packageName.trim()
            : existing.packageName || DEFAULT_ANDROID_PACKAGE_NAME,
        serviceAccountJson: nextJson,
        serviceAccountEmail: nextEmail,
        rtdnSharedSecret: nextSecret,
        updatedAt: new Date(),
      })
      .where(eq(googlePlaySettings.provider, 'google_play'))
      .returning();

    return json({
      success: true,
      data: maskGooglePlayRow(updated),
    });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : 'Google Play ayarları kaydedilemedi';
    return errorJson(msg, 500);
  }
}

export async function POST(request: Request) {
  try {
    if (!(await requireAdmin(request))) return errorJson('Yetkisiz', 403);
    const result = await testGooglePlayConnection();
    return json({ success: true, data: result });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : 'Google Play bağlantı testi başarısız';
    return errorJson(msg, 400);
  }
}

export async function PATCH(request: Request) {
  try {
    if (!(await requireAdmin(request))) return errorJson('Yetkisiz', 403);
    const result = await syncGooglePlayCatalogToStore();
    return json({ success: true, data: result });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : 'Google Play ürün senkronizasyonu başarısız';
    return errorJson(msg, 400);
  }
}

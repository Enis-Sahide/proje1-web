import { NextRequest } from 'next/server';
import { requireAdmin } from '@/lib/auth/requireAdmin';
import { json, errorJson, preflight } from '@/lib/http/cors';
import {
  checkAndRunDailyInstagramAutoPost,
  getInstagramSettings,
} from '@/lib/social/instagramPublisher';

export const dynamic = 'force-dynamic';

export async function OPTIONS() {
  return preflight();
}

async function handleCron(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const providedSecret =
      searchParams.get('secret') ||
      request.headers.get('x-cron-secret') ||
      request.headers.get('authorization')?.replace(/^Bearer\s+/i, '') ||
      '';

    const settings = await getInstagramSettings();
    const expectedSecret = settings?.cronSecret || process.env.CRON_SECRET || '';

    const isAdmin = await requireAdmin(request);
    const hasValidSecret = Boolean(expectedSecret && providedSecret === expectedSecret);

    if (!isAdmin && !hasValidSecret) {
      return errorJson('Yetkisiz cron isteği.', 401);
    }

    const forceNow = searchParams.get('force') === '1' && Boolean(isAdmin);
    const outcome = await checkAndRunDailyInstagramAutoPost({ forceNow });
    return json({ success: true, ...outcome });
  } catch (err: any) {
    console.error('[instagram-cron] error:', err);
    return errorJson(err?.message || 'Instagram zamanlayıcı hatası.', 500);
  }
}

export async function GET(request: NextRequest) {
  return handleCron(request);
}

export async function POST(request: NextRequest) {
  return handleCron(request);
}

import { createHmac } from 'node:crypto';
import { NextRequest, NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/auth/requireAdmin';
import {
  getYoutubeSettings,
  resolveGoogleClientCredentials,
} from '@/lib/social/youtubePublisher';

export const dynamic = 'force-dynamic';

function signOAuthState(payload: string): string {
  const secret = process.env.JWT_SECRET || '7layers-yt-oauth-secret';
  const sig = createHmac('sha256', secret).update(payload).digest('base64url');
  return `${payload}.${sig}`;
}

export async function GET(request: NextRequest) {
  const admin = await requireAdmin(request);
  if (!admin) {
    return NextResponse.redirect(new URL('/auth/login?next=/admin/youtube', request.url));
  }

  const settings = await getYoutubeSettings();
  const { clientId, clientSecret } = resolveGoogleClientCredentials(settings);

  const host = request.headers.get('x-forwarded-host') || request.headers.get('host') || '';
  const isLocal = host.includes('localhost') || host.includes('127.0.0.1');
  const baseOrigin = isLocal ? `http://${host}` : 'https://7layers.tr';

  if (!clientId || !clientSecret) {
    return NextResponse.redirect(
      `${baseOrigin}/admin/youtube?error=${encodeURIComponent(
        'Önce Google Cloud OAuth Client ID ve Client Secret alanlarını kaydedin.'
      )}`
    );
  }

  const redirectUri = `${baseOrigin}/api/social/youtube-oauth/callback`;
  const payload = Buffer.from(
    JSON.stringify({
      sub: admin.id,
      ts: Date.now(),
      redirectUri,
      baseOrigin,
    })
  ).toString('base64url');

  const authUrl = new URL('https://accounts.google.com/o/oauth2/v2/auth');
  authUrl.searchParams.set('client_id', clientId);
  authUrl.searchParams.set('redirect_uri', redirectUri);
  authUrl.searchParams.set('response_type', 'code');
  authUrl.searchParams.set(
    'scope',
    'https://www.googleapis.com/auth/youtube.upload https://www.googleapis.com/auth/youtube.readonly'
  );
  authUrl.searchParams.set('access_type', 'offline');
  authUrl.searchParams.set('prompt', 'consent select_account');
  authUrl.searchParams.set('state', signOAuthState(payload));

  return NextResponse.redirect(authUrl.toString());
}

import { createHmac } from 'node:crypto';
import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/db/client';
import { youtubeSettings } from '@/db/schema';
import {
  ensureYoutubeTables,
  getYoutubeSettings,
  resolveGoogleClientCredentials,
} from '@/lib/social/youtubePublisher';
import { DEFAULT_YOUTUBE_TAGS } from '@/features/astrology/server/youtubeShortsService';

export const dynamic = 'force-dynamic';

function verifyOAuthState(state: string): {
  sub: string;
  ts: number;
  redirectUri: string;
  baseOrigin: string;
} | null {
  const parts = state.split('.');
  if (parts.length !== 2) return null;
  const [payload, sig] = parts;
  const secret = process.env.JWT_SECRET || '7layers-yt-oauth-secret';
  const expected = createHmac('sha256', secret).update(payload).digest('base64url');
  if (sig !== expected) return null;
  try {
    const parsed = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8'));
    if (Date.now() - Number(parsed.ts) > 15 * 60 * 1000) return null;
    return parsed;
  } catch {
    return null;
  }
}

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const code = searchParams.get('code');
  const state = searchParams.get('state') || '';
  const oauthError = searchParams.get('error');

  const verified = verifyOAuthState(state);
  const host = request.headers.get('x-forwarded-host') || request.headers.get('host') || '';
  const isLocal = host.includes('localhost') || host.includes('127.0.0.1');
  const baseOrigin = verified?.baseOrigin || (isLocal ? `http://${host}` : 'https://7layers.tr');

  if (oauthError) {
    return NextResponse.redirect(
      `${baseOrigin}/admin/youtube?error=${encodeURIComponent(
        `Google yetkilendirmesi iptal edildi (${oauthError}).`
      )}`
    );
  }

  if (!code || !verified) {
    return NextResponse.redirect(
      `${baseOrigin}/admin/youtube?error=${encodeURIComponent(
        'Geçersiz veya süresi dolmuş OAuth oturumu. Lütfen tekrar deneyin.'
      )}`
    );
  }

  try {
    await ensureYoutubeTables();
    const existing = await getYoutubeSettings();
    const { clientId, clientSecret } = resolveGoogleClientCredentials(existing);

    const tokenRes = await fetch('https://oauth2.googleapis.com/token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        code,
        client_id: clientId,
        client_secret: clientSecret,
        redirect_uri: verified.redirectUri,
        grant_type: 'authorization_code',
      }).toString(),
    });
    const tokenData = await tokenRes.json();

    if (!tokenRes.ok || !tokenData?.access_token) {
      throw new Error(
        tokenData?.error_description || tokenData?.error || 'Google token değişimi başarısız oldu.'
      );
    }

    const refreshToken = tokenData.refresh_token || existing?.refreshToken || null;
    if (!refreshToken) {
      throw new Error(
        'Google Refresh Token alınamadı. Lütfen tekrar "YouTube Kanalını Bağla" butonuna basıp izin verin.'
      );
    }

    let channelId: string | null = existing?.channelId ?? null;
    let channelTitle: string | null = existing?.channelTitle ?? null;

    try {
      const chRes = await fetch(
        'https://www.googleapis.com/youtube/v3/channels?part=snippet&mine=true',
        {
          headers: { Authorization: `Bearer ${tokenData.access_token}` },
          cache: 'no-store',
        }
      );
      const chData = await chRes.json();
      const ch = chData?.items?.[0];
      if (ch) {
        channelId = ch.id;
        channelTitle = ch.snippet?.title || ch.id;
      }
    } catch {
      // channel title optional on initial save
    }

    const values = {
      provider: 'google_youtube_v3',
      isEnabled: existing?.isEnabled ?? true,
      scheduleTime: existing?.scheduleTime || '07:17',
      isConceptsEnabled: existing?.isConceptsEnabled ?? true,
      conceptScheduleTime: existing?.conceptScheduleTime || '19:17',
      lunationConflictTime: existing?.lunationConflictTime || '20:17',
      enableWeeklyRune: existing?.enableWeeklyRune ?? true,
      enableWeeklyTarot: existing?.enableWeeklyTarot ?? true,
      enableWeeklyHd: existing?.enableWeeklyHd ?? true,
      enableWeeklyCalendar: existing?.enableWeeklyCalendar ?? true,
      enableLunationSpecial: existing?.enableLunationSpecial ?? true,
      voiceGender: existing?.voiceGender || 'female',
      privacyStatus: existing?.privacyStatus || 'public',
      clientId: existing?.clientId ?? null,
      clientSecret: existing?.clientSecret ?? null,
      refreshToken,
      channelId,
      channelTitle,
      defaultTags: existing?.defaultTags || DEFAULT_YOUTUBE_TAGS,
      lastAutoPostDate: existing?.lastAutoPostDate ?? null,
      updatedAt: new Date(),
    };

    await db
      .insert(youtubeSettings)
      .values(values)
      .onConflictDoUpdate({ target: youtubeSettings.provider, set: values });

    return NextResponse.redirect(`${baseOrigin}/admin/youtube?connected=1`);
  } catch (err: any) {
    return NextResponse.redirect(
      `${baseOrigin}/admin/youtube?error=${encodeURIComponent(
        err?.message || 'YouTube kanal bağlantısı sırasında hata oluştu.'
      )}`
    );
  }
}

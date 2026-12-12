import moment from 'moment-timezone';
import { and, desc, eq, sql } from 'drizzle-orm';
import { db, tryWithPgAdvisoryLock } from '@/db/client';
import { youtubeSettings, youtubePostLogs } from '@/db/schema';
import { getIstanbulNowStrings } from '@/features/astrology/server/instagramSkyCardService';
import {
  InstagramConceptType,
  findLunationHappeningTomorrow,
  findSolarIngressesHappeningTomorrowTr,
} from '@/features/astrology/server/instagramConceptCardService';
import { parseConceptType } from '@/lib/social/instagramPublisher';
import {
  DEFAULT_YOUTUBE_TAGS,
  ShortsVoiceGender,
  buildYoutubeShortsMetadataAndScript,
  generateYoutubeShortsMp4,
} from '@/features/astrology/server/youtubeShortsService';

export const YT_MASKED = '••••••••••••';
const YT_PROVIDER = 'google_youtube_v3';

let ytTablesEnsured = false;

export async function ensureYoutubeTables(): Promise<void> {
  if (ytTablesEnsured) return;
  try {
    await db.execute(sql`
      CREATE TABLE IF NOT EXISTS "youtube_settings" (
        "provider" text PRIMARY KEY NOT NULL,
        "is_enabled" boolean DEFAULT false NOT NULL,
        "schedule_time" text DEFAULT '07:17' NOT NULL,
        "is_concepts_enabled" boolean DEFAULT true NOT NULL,
        "concept_schedule_time" text DEFAULT '19:17' NOT NULL,
        "lunation_conflict_time" text DEFAULT '20:17' NOT NULL,
        "enable_weekly_rune" boolean DEFAULT true NOT NULL,
        "enable_weekly_tarot" boolean DEFAULT true NOT NULL,
        "enable_weekly_hd" boolean DEFAULT true NOT NULL,
        "enable_weekly_calendar" boolean DEFAULT true NOT NULL,
        "enable_lunation_special" boolean DEFAULT true NOT NULL,
        "voice_gender" text DEFAULT 'female' NOT NULL,
        "privacy_status" text DEFAULT 'public' NOT NULL,
        "client_id" text,
        "client_secret" text,
        "refresh_token" text,
        "channel_id" text,
        "channel_title" text,
        "default_tags" text,
        "last_auto_post_date" text,
        "updated_at" timestamp with time zone DEFAULT now() NOT NULL
      )
    `);
    await db.execute(sql`
      CREATE TABLE IF NOT EXISTS "youtube_post_logs" (
        "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
        "date_str" text NOT NULL,
        "concept_type" text DEFAULT 'DAILY_SKY' NOT NULL,
        "trigger_type" text DEFAULT 'manual' NOT NULL,
        "status" text NOT NULL,
        "video_id" text,
        "video_url" text,
        "title" text DEFAULT '' NOT NULL,
        "error_message" text,
        "created_at" timestamp with time zone DEFAULT now() NOT NULL
      )
    `);
    ytTablesEnsured = true;
  } catch (err) {
    console.error('[youtube] ensureYoutubeTables error:', err);
  }
}

export type YoutubeSettingsRow = typeof youtubeSettings.$inferSelect;
export type YoutubePostLogRow = typeof youtubePostLogs.$inferSelect;

export async function getYoutubeSettings(): Promise<YoutubeSettingsRow | null> {
  await ensureYoutubeTables();
  const rows = await db
    .select()
    .from(youtubeSettings)
    .where(eq(youtubeSettings.provider, YT_PROVIDER))
    .limit(1);
  return rows[0] ?? null;
}

export function resolveGoogleClientCredentials(row: YoutubeSettingsRow | null): {
  clientId: string;
  clientSecret: string;
  usingEnvFallback: boolean;
} {
  const customId = row?.clientId?.trim() || '';
  const customSecret = row?.clientSecret?.trim() || '';
  if (customId && customSecret) {
    return { clientId: customId, clientSecret: customSecret, usingEnvFallback: false };
  }
  const envId = process.env.GOOGLE_CLIENT_ID?.trim() || '';
  const envSecret = process.env.GOOGLE_CLIENT_SECRET?.trim() || '';
  return {
    clientId: customId || envId,
    clientSecret: customSecret || envSecret,
    usingEnvFallback: Boolean(!customId && envId && envSecret),
  };
}

export function maskYoutubeSettings(row: YoutubeSettingsRow | null) {
  const creds = resolveGoogleClientCredentials(row);
  if (!row) {
    return {
      provider: YT_PROVIDER,
      isEnabled: false,
      scheduleTime: '07:17',
      isConceptsEnabled: true,
      conceptScheduleTime: '19:17',
      lunationConflictTime: '20:17',
      enableWeeklyRune: true,
      enableWeeklyTarot: true,
      enableWeeklyHd: true,
      enableWeeklyCalendar: true,
      enableLunationSpecial: true,
      voiceGender: 'female' as ShortsVoiceGender,
      privacyStatus: 'public',
      clientId: '',
      clientSecret: '',
      hasClientSecret: false,
      hasRefreshToken: false,
      usingEnvGoogleOAuth: creds.usingEnvFallback,
      hasOAuthCredentials: Boolean(creds.clientId && creds.clientSecret),
      channelId: '',
      channelTitle: '',
      defaultTags: DEFAULT_YOUTUBE_TAGS,
      lastAutoPostDate: null,
      updatedAt: null,
    };
  }
  return {
    provider: row.provider,
    isEnabled: row.isEnabled,
    scheduleTime: row.scheduleTime || '07:17',
    isConceptsEnabled: row.isConceptsEnabled ?? true,
    conceptScheduleTime: row.conceptScheduleTime || '19:17',
    lunationConflictTime: row.lunationConflictTime || '20:17',
    enableWeeklyRune: row.enableWeeklyRune ?? true,
    enableWeeklyTarot: row.enableWeeklyTarot ?? true,
    enableWeeklyHd: row.enableWeeklyHd ?? true,
    enableWeeklyCalendar: row.enableWeeklyCalendar ?? true,
    enableLunationSpecial: row.enableLunationSpecial ?? true,
    voiceGender: (row.voiceGender === 'male' ? 'male' : 'female') as ShortsVoiceGender,
    privacyStatus: row.privacyStatus || 'public',
    clientId: row.clientId || '',
    clientSecret: row.clientSecret ? YT_MASKED : '',
    hasClientSecret: Boolean(row.clientSecret),
    hasRefreshToken: Boolean(row.refreshToken),
    usingEnvGoogleOAuth: creds.usingEnvFallback,
    hasOAuthCredentials: Boolean(creds.clientId && creds.clientSecret),
    channelId: row.channelId || '',
    channelTitle: row.channelTitle || '',
    defaultTags: row.defaultTags || DEFAULT_YOUTUBE_TAGS,
    lastAutoPostDate: row.lastAutoPostDate || null,
    updatedAt: row.updatedAt ? row.updatedAt.toISOString() : null,
  };
}

export async function getRecentYoutubeLogs(limit = 25): Promise<YoutubePostLogRow[]> {
  await ensureYoutubeTables();
  return db
    .select()
    .from(youtubePostLogs)
    .orderBy(desc(youtubePostLogs.createdAt))
    .limit(limit);
}

export async function getFreshYoutubeAccessToken(
  row?: YoutubeSettingsRow | null
): Promise<{ ok: boolean; accessToken?: string; error?: string }> {
  const settings = row ?? (await getYoutubeSettings());
  if (!settings?.refreshToken) {
    return {
      ok: false,
      error:
        'YouTube kanalı henüz bağlanmamış. Yönetim Paneli > YouTube Shorts Otomasyonu sayfasından "YouTube Kanalını Bağla" butonuna tıklayın.',
    };
  }
  const { clientId, clientSecret } = resolveGoogleClientCredentials(settings);
  if (!clientId || !clientSecret) {
    return {
      ok: false,
      error: 'Google OAuth Client ID ve Client Secret bilgisi eksik.',
    };
  }

  try {
    const res = await fetch('https://oauth2.googleapis.com/token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        client_id: clientId,
        client_secret: clientSecret,
        refresh_token: settings.refreshToken,
        grant_type: 'refresh_token',
      }).toString(),
    });
    const data = await res.json();
    if (!res.ok || !data?.access_token) {
      return {
        ok: false,
        error:
          data?.error_description ||
          data?.error ||
          'Google OAuth erişim anahtarı yenilenemedi. Kanalı yeniden bağlayın.',
      };
    }
    return { ok: true, accessToken: data.access_token };
  } catch (err: any) {
    return { ok: false, error: err?.message || 'Google OAuth sunucusuna ulaşılamadı.' };
  }
}

export async function verifyYoutubeChannelConnection(): Promise<{
  ok: boolean;
  channel?: {
    id: string;
    title: string;
    customUrl?: string;
    subscriberCount?: string;
    videoCount?: string;
  };
  error?: string;
}> {
  const tok = await getFreshYoutubeAccessToken();
  if (!tok.ok || !tok.accessToken) {
    return { ok: false, error: tok.error };
  }

  try {
    const res = await fetch(
      'https://www.googleapis.com/youtube/v3/channels?part=snippet,statistics&mine=true',
      {
        headers: { Authorization: `Bearer ${tok.accessToken}` },
        cache: 'no-store',
      }
    );
    const data = await res.json();
    if (!res.ok || data?.error) {
      return {
        ok: false,
        error:
          data?.error?.message ||
          `YouTube Data API v3 hatası (HTTP ${res.status}). Google Cloud projesinde "YouTube Data API v3" servisinin etkinleştirildiğinden emin olun.`,
      };
    }
    const ch = data?.items?.[0];
    if (!ch) {
      return {
        ok: false,
        error: 'Seçilen Google hesabına bağlı bir YouTube kanalı bulunamadı.',
      };
    }

    await db
      .update(youtubeSettings)
      .set({
        channelId: ch.id,
        channelTitle: ch.snippet?.title || '',
        updatedAt: new Date(),
      })
      .where(eq(youtubeSettings.provider, YT_PROVIDER));

    return {
      ok: true,
      channel: {
        id: ch.id,
        title: ch.snippet?.title || ch.id,
        customUrl: ch.snippet?.customUrl,
        subscriberCount: ch.statistics?.subscriberCount,
        videoCount: ch.statistics?.videoCount,
      },
    };
  } catch (err: any) {
    return { ok: false, error: err?.message || 'YouTube API bağlantı hatası.' };
  }
}

export async function publishConceptShortToYoutube(params: {
  concept?: InstagramConceptType;
  dateStr?: string;
  timeStr?: string;
  customTitle?: string;
  customDescription?: string;
  voiceGender?: ShortsVoiceGender;
  privacyStatus?: 'public' | 'unlisted' | 'private';
  triggerType: 'manual' | 'cron';
}): Promise<{
  ok: boolean;
  concept: InstagramConceptType;
  dateStr: string;
  videoId?: string;
  videoUrl?: string;
  error?: string;
}> {
  await ensureYoutubeTables();
  const concept = parseConceptType(params.concept);
  const settings = await getYoutubeSettings();

  const tok = await getFreshYoutubeAccessToken(settings);
  if (!tok.ok || !tok.accessToken) {
    const fallbackDate = params.dateStr || getIstanbulNowStrings().dateStr;
    return {
      ok: false,
      concept,
      dateStr: fallbackDate,
      error: tok.error,
    };
  }

  const voiceGender: ShortsVoiceGender =
    params.voiceGender || (settings?.voiceGender === 'male' ? 'male' : 'female');
  const privacyStatus =
    params.privacyStatus ||
    (settings?.privacyStatus === 'unlisted' || settings?.privacyStatus === 'private'
      ? (settings.privacyStatus as 'unlisted' | 'private')
      : 'public');

  let finalTitle = '';
  let resolvedDate = params.dateStr || getIstanbulNowStrings().dateStr;

  try {
    const generated = await generateYoutubeShortsMp4({
      concept,
      dateStr: params.dateStr,
      timeStr: params.timeStr,
      voiceGender,
      customTags: settings?.defaultTags,
    });

    resolvedDate = generated.dateStr;
    finalTitle = (
      (params.customTitle && params.customTitle.trim()) ||
      generated.title
    )
      .replace(/[<>]/g, '')
      .slice(0, 99);

    const finalDescription = (
      (params.customDescription && params.customDescription.trim()) ||
      generated.description
    )
      .replace(/[<>]/g, '')
      .slice(0, 4900);

    // 1. YouTube Data API v3 Resumable Upload oturumu başlat
    const initRes = await fetch(
      'https://www.googleapis.com/upload/youtube/v3/videos?uploadType=resumable&part=snippet,status',
      {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${tok.accessToken}`,
          'Content-Type': 'application/json; charset=UTF-8',
          'X-Upload-Content-Length': String(generated.mp4Buffer.length),
          'X-Upload-Content-Type': 'video/mp4',
        },
        body: JSON.stringify({
          snippet: {
            title: finalTitle,
            description: finalDescription,
            tags: generated.tags.slice(0, 25),
            categoryId: '22', // People & Blogs
            defaultLanguage: 'tr',
            defaultAudioLanguage: 'tr',
          },
          status: {
            privacyStatus,
            selfDeclaredMadeForKids: false,
          },
        }),
      }
    );

    if (!initRes.ok) {
      const errBody = await initRes.json().catch(() => ({}));
      throw new Error(
        errBody?.error?.message ||
          `YouTube yükleme oturumu başlatılamadı (HTTP ${initRes.status}).`
      );
    }

    const uploadUrl = initRes.headers.get('location');
    if (!uploadUrl) {
      throw new Error('YouTube yükleme adresi (Location header) alınamadı.');
    }

    // 2. MP4 video verisini YouTube sunucusuna yükle
    const putRes = await fetch(uploadUrl, {
      method: 'PUT',
      headers: {
        Authorization: `Bearer ${tok.accessToken}`,
        'Content-Type': 'video/mp4',
        'Content-Length': String(generated.mp4Buffer.length),
      },
      body: new Uint8Array(generated.mp4Buffer),
    });

    const putData = await putRes.json().catch(() => ({}));
    if (!putRes.ok || !putData?.id) {
      throw new Error(
        putData?.error?.message || `YouTube video yükleme hatası (HTTP ${putRes.status}).`
      );
    }

    const videoId: string = putData.id;
    const videoUrl = `https://www.youtube.com/shorts/${videoId}`;

    await db.insert(youtubePostLogs).values({
      dateStr: resolvedDate,
      conceptType: concept,
      triggerType: params.triggerType,
      status: 'published',
      videoId,
      videoUrl,
      title: finalTitle,
    });

    if (params.triggerType === 'cron' && concept === 'DAILY_SKY' && settings) {
      await db
        .update(youtubeSettings)
        .set({ lastAutoPostDate: resolvedDate, updatedAt: new Date() })
        .where(eq(youtubeSettings.provider, YT_PROVIDER));
    }

    return {
      ok: true,
      concept,
      dateStr: resolvedDate,
      videoId,
      videoUrl,
    };
  } catch (err: any) {
    const errorMessage = err?.message || 'YouTube Shorts paylaşımı sırasında hata oluştu.';
    try {
      await db.insert(youtubePostLogs).values({
        dateStr: resolvedDate,
        conceptType: concept,
        triggerType: params.triggerType,
        status: 'failed',
        title: finalTitle || concept,
        errorMessage,
      });
    } catch {
      // ignore
    }
    return {
      ok: false,
      concept,
      dateStr: resolvedDate,
      error: errorMessage,
    };
  }
}

export async function buildYoutubeStudioPreview(params: {
  concept: InstagramConceptType;
  dateStr?: string;
  timeStr?: string;
}) {
  const settings = await getYoutubeSettings();
  const meta = await buildYoutubeShortsMetadataAndScript({
    concept: params.concept,
    dateStr: params.dateStr,
    timeStr: params.timeStr,
    customTags: settings?.defaultTags,
  });
  return {
    ...meta,
    isConnected: Boolean(settings?.refreshToken),
    settings: maskYoutubeSettings(settings),
  };
}

let isYoutubeAutoRunning = false;
const publishedYtCronKeys = new Set<string>();
const YT_MAX_CRON_ATTEMPTS = 3;
const YT_RETRY_COOLDOWN_MS = 10 * 60 * 1000;

export async function deleteYoutubePostLog(logId: string): Promise<{ ok: boolean }> {
  await ensureYoutubeTables();
  const rows = await db
    .select()
    .from(youtubePostLogs)
    .where(eq(youtubePostLogs.id, logId))
    .limit(1);
  const target = rows[0];
  if (!target) {
    return { ok: false };
  }

  await db.delete(youtubePostLogs).where(eq(youtubePostLogs.id, logId));
  publishedYtCronKeys.clear();

  if (target.conceptType === 'DAILY_SKY') {
    const remainingPublished = await db
      .select()
      .from(youtubePostLogs)
      .where(
        and(
          eq(youtubePostLogs.dateStr, target.dateStr),
          eq(youtubePostLogs.conceptType, 'DAILY_SKY'),
          eq(youtubePostLogs.status, 'published')
        )
      )
      .limit(1);

    if (remainingPublished.length === 0) {
      const currentSettings = await getYoutubeSettings();
      if (currentSettings?.lastAutoPostDate === target.dateStr) {
        await db
          .update(youtubeSettings)
          .set({ lastAutoPostDate: null, updatedAt: new Date() })
          .where(eq(youtubeSettings.provider, YT_PROVIDER));
      }
    }
  }

  return { ok: true };
}

function offsetYtHHmmClamped(baseHHmm: string, addMinutes: number): string {
  const [h, m] = baseHHmm.split(':').map(Number);
  if (Number.isNaN(h) || Number.isNaN(m)) return baseHHmm;
  const clamped = Math.min(23 * 60 + 45, Math.max(0, h * 60 + m + addMinutes));
  const outH = String(Math.floor(clamped / 60)).padStart(2, '0');
  const outM = String(clamped % 60).padStart(2, '0');
  return `${outH}:${outM}`;
}

function isWithinWindow(nowHHmm: string, targetHHmm: string, graceMinutes = 180): boolean {
  const [nH, nM] = nowHHmm.split(':').map(Number);
  const [tH, tM] = targetHHmm.split(':').map(Number);
  if ([nH, nM, tH, tM].some((v) => Number.isNaN(v))) return false;
  const nowTotal = nH * 60 + nM;
  const targetTotal = tH * 60 + tM;
  return nowTotal >= targetTotal && nowTotal <= targetTotal + graceMinutes;
}

async function hasYtConceptRunToday(
  dateStr: string,
  concept: InstagramConceptType
): Promise<boolean> {
  const key = `${dateStr}:${concept}`;
  if (publishedYtCronKeys.has(key)) return true;

  const existing = await db
    .select()
    .from(youtubePostLogs)
    .where(
      and(
        eq(youtubePostLogs.dateStr, dateStr),
        eq(youtubePostLogs.conceptType, concept),
        eq(youtubePostLogs.status, 'published')
      )
    )
    .limit(1);

  if (existing.length > 0) {
    publishedYtCronKeys.add(key);
    return true;
  }

  const failedCronAttempts = await db
    .select()
    .from(youtubePostLogs)
    .where(
      and(
        eq(youtubePostLogs.dateStr, dateStr),
        eq(youtubePostLogs.conceptType, concept),
        eq(youtubePostLogs.triggerType, 'cron'),
        eq(youtubePostLogs.status, 'failed')
      )
    )
    .orderBy(desc(youtubePostLogs.createdAt))
    .limit(YT_MAX_CRON_ATTEMPTS);

  if (failedCronAttempts.length >= YT_MAX_CRON_ATTEMPTS) {
    return true;
  }

  if (failedCronAttempts.length > 0) {
    const lastAttemptMs = failedCronAttempts[0].createdAt
      ? new Date(failedCronAttempts[0].createdAt).getTime()
      : 0;
    if (lastAttemptMs > 0 && Date.now() - lastAttemptMs < YT_RETRY_COOLDOWN_MS) {
      return true;
    }
  }

  return false;
}

export async function checkAndRunDailyYoutubeAutoPost(options?: {
  forceNow?: boolean;
}) {
  if (isYoutubeAutoRunning) {
    return { executed: false, skippedReason: 'already_running' };
  }

  const lockWrap = await tryWithPgAdvisoryLock(7071917, async () => {
    try {
      await ensureYoutubeTables();
      const settings = await getYoutubeSettings();
      if (!settings || !settings.refreshToken) {
        return { executed: false, skippedReason: 'not_connected' };
      }

      const nowIst = getIstanbulNowStrings();
      const weekday = moment.tz(nowIst.dateStr, 'YYYY-MM-DD', 'Europe/Istanbul').day();

      const due: Array<{ concept: InstagramConceptType; targetTime: string }> = [];

      if (options?.forceNow || settings.isEnabled) {
        const mTime = (settings.scheduleTime || '07:17').trim();
        const already =
          !options?.forceNow &&
          (settings.lastAutoPostDate === nowIst.dateStr ||
            (await hasYtConceptRunToday(nowIst.dateStr, 'DAILY_SKY')));
        if (!already && (options?.forceNow || isWithinWindow(nowIst.timeStr, mTime, 180))) {
          due.push({ concept: 'DAILY_SKY', targetTime: mTime });
        }
      }

      if (settings.isConceptsEnabled) {
        const eTime = (settings.conceptScheduleTime || '19:17').trim();
        const cTime = (settings.lunationConflictTime || '20:17').trim();

        const eveningCandidates: InstagramConceptType[] = [];

        if (settings.enableLunationSpecial && findLunationHappeningTomorrow(nowIst.dateStr)) {
          eveningCandidates.push('LUNATION_SPECIAL');
        }

        const ingresses = findSolarIngressesHappeningTomorrowTr(nowIst.dateStr);
        if (settings.enableWeeklyHd && ingresses.hdGateTomorrow) {
          eveningCandidates.push('WEEKLY_HD');
        }
        if (settings.enableWeeklyTarot && ingresses.tarotDecanTomorrow) {
          eveningCandidates.push('WEEKLY_TAROT');
        }
        if (settings.enableWeeklyRune && ingresses.solarRuneTomorrow) {
          eveningCandidates.push('WEEKLY_RUNE');
        }
        if (weekday === 0 && settings.enableWeeklyCalendar) {
          eveningCandidates.push('WEEKLY_CALENDAR');
        }

        for (let idx = 0; idx < eveningCandidates.length; idx++) {
          const concept = eveningCandidates[idx];
          const slotTime =
            idx === 0
              ? eTime
              : idx === 1
              ? cTime
              : offsetYtHHmmClamped(cTime, (idx - 1) * 45);

          if (isWithinWindow(nowIst.timeStr, slotTime, 180)) {
            if (!(await hasYtConceptRunToday(nowIst.dateStr, concept))) {
              due.push({ concept, targetTime: slotTime });
            }
          }
        }
      }

      if (due.length === 0) {
        return { executed: false, skippedReason: 'nothing_due_now' };
      }

      isYoutubeAutoRunning = true;
      const results = [];

      for (const item of due) {
        // Çoklu süreç yarışına karşı yayın öncesi veritabanını son kez doğrula
        if (!options?.forceNow && (await hasYtConceptRunToday(nowIst.dateStr, item.concept))) {
          continue;
        }
        const r = await publishConceptShortToYoutube({
          concept: item.concept,
          dateStr: nowIst.dateStr,
          timeStr: item.targetTime,
          triggerType: 'cron',
        });
        if (r.ok) {
          publishedYtCronKeys.add(`${nowIst.dateStr}:${item.concept}`);
          if (item.concept === 'DAILY_SKY') {
            await db
              .update(youtubeSettings)
              .set({ lastAutoPostDate: nowIst.dateStr, updatedAt: new Date() })
              .where(eq(youtubeSettings.provider, YT_PROVIDER));
          }
        }
        results.push(r);
      }

      return { executed: true, results };
    } finally {
      isYoutubeAutoRunning = false;
    }
  });

  if (!lockWrap.acquired || !lockWrap.result) {
    return { executed: false, skippedReason: 'locked_by_other_instance' };
  }
  return lockWrap.result;
}

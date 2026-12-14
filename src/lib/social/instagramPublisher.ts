import moment from 'moment-timezone';
import { desc, eq, and, sql } from 'drizzle-orm';
import { db, tryWithPgAdvisoryLock } from '@/db/client';
import { instagramSettings, instagramPostLogs, youtubeSettings } from '@/db/schema';
import {
  computeDailySkyOverviewForDate,
  buildInstagramCaptionForSkyOverview,
  renderInstagramSkySlide,
  frameSlideForSocialStory,
  formatTurkishDateUpper,
  getIstanbulNowStrings,
  DEFAULT_INSTAGRAM_HASHTAGS,
} from '@/features/astrology/server/instagramSkyCardService';
import {
  InstagramConceptType,
  INSTAGRAM_CONCEPT_CATALOG,
  buildConceptCaption,
  renderConceptSlide,
  findLunationHappeningTomorrow,
  findSolarIngressesHappeningTomorrowTr,
} from '@/features/astrology/server/instagramConceptCardService';
import {
  generateYoutubeShortsMp4,
  ShortsVoiceGender,
} from '@/features/astrology/server/youtubeShortsService';
import {
  CarouselMusicPreset,
  normalizeMusicPreset,
  renderCarouselSlidesWithMusicMp4,
} from '@/lib/social/carouselMusicService';

export const IG_MASKED = '••••••••••••';
const PROVIDER_KEY = 'meta_graph';

const DEFAULT_SUPABASE_URL = 'https://mbqjklupfoqbcfxusigs.supabase.co';
const DEFAULT_SUPABASE_SERVICE_KEY =
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im1icWprbHVwZm9xYmNmeHVzaWdzIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc3ODU2MDA4NSwiZXhwIjoyMDk0MTM2MDg1fQ.HcGzOdrjgf_NwWF-6YALN1rYWIGRBMz0Z6UzKqRjxvc';

async function uploadSlideToSupabaseCdn(
  jpegBuffer: Buffer,
  concept: InstagramConceptType,
  dateStr: string,
  slideNum: number,
  stamp: number
): Promise<string | null> {
  try {
    const supabaseUrl = (process.env.SUPABASE_URL || DEFAULT_SUPABASE_URL).replace(/\/+$/, '');
    const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY || DEFAULT_SUPABASE_SERVICE_KEY;
    const objectPath = `instagram/7layers-${concept.toLowerCase()}-${dateStr}-slide-${slideNum}-${stamp}.jpg`;
    const uploadEndpoint = `${supabaseUrl}/storage/v1/object/app-assets/${objectPath}`;

    const res = await fetch(uploadEndpoint, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${serviceKey}`,
        apikey: serviceKey,
        'Content-Type': 'image/jpeg',
        'x-upsert': 'true',
      },
      body: new Uint8Array(jpegBuffer),
    });

    if (!res.ok) {
      console.warn('[instagram] Supabase upload warning:', await res.text());
      return null;
    }

    return `${supabaseUrl}/storage/v1/object/public/app-assets/${objectPath}`;
  } catch (err) {
    console.warn('[instagram] Supabase upload error:', err);
    return null;
  }
}

async function uploadVideoToSupabaseCdn(
  mp4Buffer: Buffer,
  concept: InstagramConceptType,
  dateStr: string,
  stamp: number
): Promise<string | null> {
  try {
    const supabaseUrl = (process.env.SUPABASE_URL || DEFAULT_SUPABASE_URL).replace(/\/+$/, '');
    const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY || DEFAULT_SUPABASE_SERVICE_KEY;
    const objectPath = `instagram/7layers-${concept.toLowerCase()}-${dateStr}-story-${stamp}.mp4`;
    const uploadEndpoint = `${supabaseUrl}/storage/v1/object/app-assets/${objectPath}`;

    const res = await fetch(uploadEndpoint, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${serviceKey}`,
        apikey: serviceKey,
        'Content-Type': 'video/mp4',
        'x-upsert': 'true',
      },
      body: new Uint8Array(mp4Buffer),
    });

    if (!res.ok) {
      console.warn('[instagram] Supabase video upload warning:', await res.text());
      return null;
    }

    return `${supabaseUrl}/storage/v1/object/public/app-assets/${objectPath}`;
  } catch (err) {
    console.warn('[instagram] Supabase video upload error:', err);
    return null;
  }
}

async function uploadCarouselSlideVideoToSupabaseCdn(
  mp4Buffer: Buffer,
  concept: InstagramConceptType,
  dateStr: string,
  slideNum: number,
  stamp: number
): Promise<string | null> {
  try {
    const supabaseUrl = (process.env.SUPABASE_URL || DEFAULT_SUPABASE_URL).replace(/\/+$/, '');
    const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY || DEFAULT_SUPABASE_SERVICE_KEY;
    const objectPath = `instagram/7layers-${concept.toLowerCase()}-${dateStr}-vslide-${slideNum}-${stamp}.mp4`;
    const uploadEndpoint = `${supabaseUrl}/storage/v1/object/app-assets/${objectPath}`;

    const res = await fetch(uploadEndpoint, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${serviceKey}`,
        apikey: serviceKey,
        'Content-Type': 'video/mp4',
        'x-upsert': 'true',
      },
      body: new Uint8Array(mp4Buffer),
    });

    if (!res.ok) {
      console.warn('[instagram] Supabase carousel slide video upload warning:', await res.text());
      return null;
    }

    return `${supabaseUrl}/storage/v1/object/public/app-assets/${objectPath}`;
  } catch (err) {
    console.warn('[instagram] Supabase carousel slide video upload error:', err);
    return null;
  }
}

export async function uploadCustomMusicMp3ToSupabaseCdn(
  mp3Buffer: Buffer,
  fileNameHint = 'theme.mp3'
): Promise<string | null> {
  try {
    const supabaseUrl = (process.env.SUPABASE_URL || DEFAULT_SUPABASE_URL).replace(/\/+$/, '');
    const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY || DEFAULT_SUPABASE_SERVICE_KEY;
    const safeSlug =
      fileNameHint
        .replace(/\.[^.]+$/, '')
        .toLowerCase()
        .replace(/[^a-z0-9_-]+/g, '-')
        .replace(/^-+|-+$/g, '')
        .slice(0, 36) || '7layers-music';
    const objectPath = `instagram/music/${safeSlug}-${Date.now()}.mp3`;
    const uploadEndpoint = `${supabaseUrl}/storage/v1/object/app-assets/${objectPath}`;

    const res = await fetch(uploadEndpoint, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${serviceKey}`,
        apikey: serviceKey,
        'Content-Type': 'audio/mpeg',
        'x-upsert': 'true',
      },
      body: new Uint8Array(mp3Buffer),
    });

    if (!res.ok) {
      console.warn('[instagram] Supabase custom music upload warning:', await res.text());
      return null;
    }

    return `${supabaseUrl}/storage/v1/object/public/app-assets/${objectPath}`;
  } catch (err) {
    console.warn('[instagram] Supabase custom music upload error:', err);
    return null;
  }
}

let tablesEnsured = false;

export async function ensureInstagramTables(): Promise<void> {
  if (tablesEnsured) return;
  try {
    await db.execute(sql`
      CREATE TABLE IF NOT EXISTS "instagram_settings" (
        "provider" text PRIMARY KEY NOT NULL,
        "is_enabled" boolean DEFAULT false NOT NULL,
        "schedule_time" text DEFAULT '07:07' NOT NULL,
        "is_concepts_enabled" boolean DEFAULT true NOT NULL,
        "concept_schedule_time" text DEFAULT '19:07' NOT NULL,
        "lunation_conflict_time" text DEFAULT '20:07' NOT NULL,
        "enable_weekly_rune" boolean DEFAULT true NOT NULL,
        "enable_weekly_tarot" boolean DEFAULT true NOT NULL,
        "enable_weekly_hd" boolean DEFAULT true NOT NULL,
        "enable_weekly_calendar" boolean DEFAULT true NOT NULL,
        "enable_lunation_special" boolean DEFAULT true NOT NULL,
        "enable_auto_story" boolean DEFAULT true NOT NULL,
        "enable_carousel_music" boolean DEFAULT true NOT NULL,
        "carousel_music_preset" text DEFAULT 'auto_chakra' NOT NULL,
        "custom_carousel_music_url" text,
        "ig_user_id" text,
        "access_token" text,
        "app_id" text,
        "app_secret" text,
        "public_base_url" text DEFAULT 'https://7layers.tr' NOT NULL,
        "default_hashtags" text,
        "cron_secret" text,
        "token_expires_at" timestamp with time zone,
        "last_auto_post_date" text,
        "updated_at" timestamp with time zone DEFAULT now() NOT NULL
      )
    `);
    await db.execute(sql`
      ALTER TABLE "instagram_settings"
        ADD COLUMN IF NOT EXISTS "is_concepts_enabled" boolean DEFAULT true NOT NULL,
        ADD COLUMN IF NOT EXISTS "concept_schedule_time" text DEFAULT '19:07' NOT NULL,
        ADD COLUMN IF NOT EXISTS "lunation_conflict_time" text DEFAULT '20:07' NOT NULL,
        ADD COLUMN IF NOT EXISTS "enable_weekly_rune" boolean DEFAULT true NOT NULL,
        ADD COLUMN IF NOT EXISTS "enable_weekly_tarot" boolean DEFAULT true NOT NULL,
        ADD COLUMN IF NOT EXISTS "enable_weekly_hd" boolean DEFAULT true NOT NULL,
        ADD COLUMN IF NOT EXISTS "enable_weekly_calendar" boolean DEFAULT true NOT NULL,
        ADD COLUMN IF NOT EXISTS "enable_lunation_special" boolean DEFAULT true NOT NULL,
        ADD COLUMN IF NOT EXISTS "enable_auto_story" boolean DEFAULT true NOT NULL,
        ADD COLUMN IF NOT EXISTS "enable_carousel_music" boolean DEFAULT true NOT NULL,
        ADD COLUMN IF NOT EXISTS "carousel_music_preset" text DEFAULT 'auto_chakra' NOT NULL,
        ADD COLUMN IF NOT EXISTS "custom_carousel_music_url" text
    `);
    await db.execute(sql`
      CREATE TABLE IF NOT EXISTS "instagram_post_logs" (
        "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
        "date_str" text NOT NULL,
        "concept_type" text DEFAULT 'DAILY_SKY' NOT NULL,
        "trigger_type" text DEFAULT 'manual' NOT NULL,
        "status" text NOT NULL,
        "ig_media_id" text,
        "permalink" text,
        "caption" text DEFAULT '' NOT NULL,
        "error_message" text,
        "created_at" timestamp with time zone DEFAULT now() NOT NULL
      )
    `);
    await db.execute(sql`
      ALTER TABLE "instagram_post_logs"
        ADD COLUMN IF NOT EXISTS "concept_type" text DEFAULT 'DAILY_SKY' NOT NULL
    `);
    tablesEnsured = true;
  } catch (err) {
    console.error('[instagram] ensureInstagramTables error:', err);
  }
}

export type InstagramSettingsRow = typeof instagramSettings.$inferSelect;
export type InstagramPostLogRow = typeof instagramPostLogs.$inferSelect;

export function parseConceptType(raw?: unknown): InstagramConceptType {
  if (typeof raw === 'string' && raw in INSTAGRAM_CONCEPT_CATALOG) {
    return raw as InstagramConceptType;
  }
  return 'DAILY_SKY';
}

export async function getInstagramSettings(): Promise<InstagramSettingsRow | null> {
  await ensureInstagramTables();
  const rows = await db
    .select()
    .from(instagramSettings)
    .where(eq(instagramSettings.provider, PROVIDER_KEY))
    .limit(1);
  return rows[0] ?? null;
}

export function maskInstagramSettings(row: InstagramSettingsRow | null) {
  if (!row) {
    return {
      provider: PROVIDER_KEY,
      isEnabled: false,
      scheduleTime: '07:07',
      isConceptsEnabled: true,
      conceptScheduleTime: '19:07',
      lunationConflictTime: '20:07',
      enableWeeklyRune: true,
      enableWeeklyTarot: true,
      enableWeeklyHd: true,
      enableWeeklyCalendar: true,
      enableLunationSpecial: true,
      enableAutoStory: true,
      enableCarouselMusic: true,
      carouselMusicPreset: 'auto_chakra' as CarouselMusicPreset,
      customCarouselMusicUrl: '',
      igUserId: '',
      accessToken: '',
      hasAccessToken: false,
      appId: '',
      appSecret: '',
      hasAppSecret: false,
      publicBaseUrl: 'https://7layers.tr',
      defaultHashtags: DEFAULT_INSTAGRAM_HASHTAGS,
      cronSecret: '',
      hasCronSecret: false,
      tokenExpiresAt: null,
      lastAutoPostDate: null,
      updatedAt: null,
    };
  }
  return {
    provider: row.provider,
    isEnabled: row.isEnabled,
    scheduleTime: row.scheduleTime || '07:07',
    isConceptsEnabled: row.isConceptsEnabled ?? true,
    conceptScheduleTime: row.conceptScheduleTime || '19:07',
    lunationConflictTime: row.lunationConflictTime || '20:07',
    enableWeeklyRune: row.enableWeeklyRune ?? true,
    enableWeeklyTarot: row.enableWeeklyTarot ?? true,
    enableWeeklyHd: row.enableWeeklyHd ?? true,
    enableWeeklyCalendar: row.enableWeeklyCalendar ?? true,
    enableLunationSpecial: row.enableLunationSpecial ?? true,
    enableAutoStory: row.enableAutoStory ?? true,
    enableCarouselMusic: row.enableCarouselMusic ?? true,
    carouselMusicPreset: normalizeMusicPreset(row.carouselMusicPreset),
    customCarouselMusicUrl: row.customCarouselMusicUrl || '',
    igUserId: row.igUserId || '',
    accessToken: row.accessToken ? IG_MASKED : '',
    hasAccessToken: Boolean(row.accessToken),
    appId: row.appId || '',
    appSecret: row.appSecret ? IG_MASKED : '',
    hasAppSecret: Boolean(row.appSecret),
    publicBaseUrl: row.publicBaseUrl || 'https://7layers.tr',
    defaultHashtags: row.defaultHashtags || DEFAULT_INSTAGRAM_HASHTAGS,
    cronSecret: row.cronSecret ? IG_MASKED : '',
    hasCronSecret: Boolean(row.cronSecret),
    tokenExpiresAt: row.tokenExpiresAt ? row.tokenExpiresAt.toISOString() : null,
    lastAutoPostDate: row.lastAutoPostDate || null,
    updatedAt: row.updatedAt ? row.updatedAt.toISOString() : null,
  };
}

export async function getRecentInstagramLogs(limit = 25): Promise<InstagramPostLogRow[]> {
  await ensureInstagramTables();
  return db
    .select()
    .from(instagramPostLogs)
    .orderBy(desc(instagramPostLogs.createdAt))
    .limit(limit);
}

function resolveGraphApiBase(accessToken: string): string {
  return accessToken.trim().startsWith('IGA')
    ? 'https://graph.instagram.com/v21.0'
    : 'https://graph.facebook.com/v21.0';
}

export async function verifyInstagramConnection(override?: {
  igUserId?: string;
  accessToken?: string;
}): Promise<{
  ok: boolean;
  account?: {
    id: string;
    username?: string;
    name?: string;
    mediaCount?: number;
    profilePictureUrl?: string;
  };
  error?: string;
}> {
  const saved = await getInstagramSettings();
  const igUserId = (override?.igUserId || saved?.igUserId || '').trim();
  const rawToken =
    override?.accessToken && override.accessToken !== IG_MASKED
      ? override.accessToken
      : saved?.accessToken || '';
  const accessToken = rawToken.trim();

  if (!igUserId || !accessToken) {
    return {
      ok: false,
      error: 'Instagram Business Account ID ve Access Token girilmelidir.',
    };
  }

  const graphBase = resolveGraphApiBase(accessToken);
  const url = `${graphBase}/${encodeURIComponent(
    igUserId
  )}?fields=id,username,name,media_count,profile_picture_url&access_token=${encodeURIComponent(
    accessToken
  )}`;

  try {
    const res = await fetch(url, { cache: 'no-store' });
    const data = await res.json();
    if (!res.ok || data?.error) {
      return {
        ok: false,
        error:
          data?.error?.message ||
          `Meta Graph API bağlantı hatası (HTTP ${res.status}). Token veya Hesap ID'yi kontrol edin.`,
      };
    }
    return {
      ok: true,
      account: {
        id: data.id,
        username: data.username,
        name: data.name,
        mediaCount: data.media_count,
        profilePictureUrl: data.profile_picture_url,
      },
    };
  } catch (err: any) {
    return {
      ok: false,
      error: err?.message || 'Meta Graph API sunucusuna ulaşılamadı.',
    };
  }
}

export async function refreshInstagramLongLivedToken(): Promise<{
  ok: boolean;
  expiresAt?: string;
  error?: string;
}> {
  const saved = await getInstagramSettings();
  if (!saved?.accessToken) {
    return { ok: false, error: 'Kayıtlı bir Access Token bulunamadı.' };
  }

  const token = saved.accessToken.trim();
  try {
    let url = '';
    if (token.startsWith('IGA')) {
      url = `https://graph.instagram.com/refresh_access_token?grant_type=ig_refresh_token&access_token=${encodeURIComponent(
        token
      )}`;
    } else {
      if (!saved.appId || !saved.appSecret) {
        return {
          ok: false,
          error:
            'Facebook Graph (EAA...) sistem tokenları genellikle ömür boyudur (yenileme gerektirmez); 60 günlük kullanıcı tokenı yenilemek için Meta App ID ve App Secret girilmelidir.',
        };
      }
      url = `https://graph.facebook.com/v21.0/oauth/access_token?grant_type=fb_exchange_token&client_id=${encodeURIComponent(
        saved.appId
      )}&client_secret=${encodeURIComponent(
        saved.appSecret
      )}&fb_exchange_token=${encodeURIComponent(token)}`;
    }

    const res = await fetch(url, { cache: 'no-store' });
    const data = await res.json();
    if (!res.ok || !data?.access_token) {
      return {
        ok: false,
        error: data?.error?.message || 'Token yenilenemedi.',
      };
    }

    const expiresInSec = Number(data.expires_in) || 60 * 24 * 3600;
    const expiresAt = new Date(Date.now() + expiresInSec * 1000);

    await db
      .update(instagramSettings)
      .set({
        accessToken: data.access_token,
        tokenExpiresAt: expiresAt,
        updatedAt: new Date(),
      })
      .where(eq(instagramSettings.provider, PROVIDER_KEY));

    return { ok: true, expiresAt: expiresAt.toISOString() };
  } catch (err: any) {
    return { ok: false, error: err?.message || 'Token yenileme sırasında ağ hatası oluştu.' };
  }
}

async function waitForContainerReady(
  graphBase: string,
  containerId: string,
  accessToken: string,
  maxAttempts = 12,
  delayMs = 1500
): Promise<void> {
  for (let attempt = 0; attempt < maxAttempts; attempt++) {
    try {
      const res = await fetch(
        `${graphBase}/${encodeURIComponent(
          containerId
        )}?fields=status_code,status&access_token=${encodeURIComponent(accessToken)}`,
        { cache: 'no-store' }
      );
      const data = await res.json();
      if (!res.ok || !data?.status_code || data.status_code === 'FINISHED' || data.status_code === 'PUBLISHED') {
        return;
      }
      if (data.status_code === 'ERROR' || data.status_code === 'EXPIRED') {
        throw new Error(
          `Instagram medya işleme hatası (${data.status_code}): ${data.status || ''}`
        );
      }
    } catch (e: any) {
      if (String(e?.message || '').includes('Instagram medya işleme hatası')) {
        throw e;
      }
      return;
    }
    await new Promise((r) => setTimeout(r, delayMs));
  }
  throw new Error('Instagram video işleme süresi doldu, lütfen birkaç saniye sonra tekrar deneyin.');
}

export async function buildPreviewForConcept(params: {
  concept: InstagramConceptType;
  dateStr?: string;
  timeStr?: string;
  customHashtags?: string | null;
}) {
  const nowIst = getIstanbulNowStrings();
  const targetDate =
    params.dateStr && /^\d{4}-\d{2}-\d{2}$/.test(params.dateStr)
      ? params.dateStr
      : nowIst.dateStr;
  const targetTime =
    params.timeStr && /^\d{2}:\d{2}$/.test(params.timeStr) ? params.timeStr : '09:00';
  const catalogMeta = INSTAGRAM_CONCEPT_CATALOG[params.concept];

  if (params.concept === 'DAILY_SKY') {
    const computed = await computeDailySkyOverviewForDate(targetDate, targetTime);
    return {
      concept: params.concept,
      dateStr: computed.dateStr,
      timeStr: computed.timeStr,
      headline: computed.overview.headline,
      subHeadline: computed.overview.subHeadline,
      defaultCaption: buildInstagramCaptionForSkyOverview(
        computed.dateStr,
        computed.overview,
        params.customHashtags,
        computed.timeStr
      ),
      slideCount: catalogMeta.slideCount,
      slideTitles: catalogMeta.slideTitles,
    };
  }

  const meta = await buildConceptCaption(params.concept, targetDate, params.customHashtags);
  return {
    concept: params.concept,
    dateStr: targetDate,
    timeStr: targetTime,
    headline: meta.headline,
    subHeadline: meta.subHeadline,
    defaultCaption: meta.caption,
    slideCount: catalogMeta.slideCount,
    slideTitles: meta.slideTitles || catalogMeta.slideTitles,
  };
}

export async function publishConceptCarouselToInstagram(params: {
  concept?: InstagramConceptType;
  dateStr?: string;
  timeStr?: string;
  customCaption?: string;
  withMusic?: boolean;
  musicPreset?: CarouselMusicPreset;
  triggerType: 'manual' | 'cron';
}): Promise<{
  ok: boolean;
  concept: InstagramConceptType;
  dateStr: string;
  igMediaId?: string;
  storyMediaId?: string;
  permalink?: string;
  isMusicCarousel?: boolean;
  error?: string;
}> {
  await ensureInstagramTables();
  const concept = params.concept || 'DAILY_SKY';
  const settings = await getInstagramSettings();
  const preview = await buildPreviewForConcept({
    concept,
    dateStr: params.dateStr,
    timeStr: params.timeStr,
    customHashtags: settings?.defaultHashtags,
  });

  const { dateStr, timeStr, slideCount } = preview;
  const rawCaption =
    (params.customCaption && params.customCaption.trim()) || preview.defaultCaption;
  // Meta Graph API hard limit: 2,200 characters
  const caption =
    rawCaption.length > 2180 ? `${rawCaption.slice(0, 2177).replace(/\s+\S*$/, '').trim()}...` : rawCaption;

  const igUserId = settings?.igUserId?.trim() || process.env.INSTAGRAM_IG_USER_ID?.trim() || '';
  const accessToken =
    settings?.accessToken?.trim() || process.env.INSTAGRAM_ACCESS_TOKEN?.trim() || '';
  const baseUrl = (
    settings?.publicBaseUrl?.trim() ||
    process.env.NEXT_PUBLIC_SITE_URL?.trim() ||
    'https://7layers.tr'
  ).replace(/\/+$/, '');

  if (!igUserId || !accessToken) {
    return {
      ok: false,
      concept,
      dateStr,
      error:
        'Instagram hesap bağlantısı henüz yapılandırılmamış. Yönetim Paneli > Instagram Otomasyonu sayfasından Hesap ID ve Access Token giriniz.',
    };
  }

  const graphBase = resolveGraphApiBase(accessToken);

  try {
    const stamp = Date.now();
    const childContainerIds: string[] = [];
    const dailyOverview =
      concept === 'DAILY_SKY'
        ? (await computeDailySkyOverviewForDate(dateStr, timeStr)).overview
        : null;

    const slideJpegBuffers: Buffer[] = [];
    for (let slideNum = 1; slideNum <= slideCount; slideNum++) {
      const slideBuffer =
        concept === 'DAILY_SKY' && dailyOverview
          ? await renderInstagramSkySlide(
              dailyOverview,
              dateStr,
              slideNum as 1 | 2 | 3 | 4 | 5,
              timeStr
            )
          : await renderConceptSlide(
              concept as Exclude<InstagramConceptType, 'DAILY_SKY'>,
              dateStr,
              slideNum
            );
      slideJpegBuffers.push(slideBuffer);
    }

    const wantMusic =
      params.withMusic !== undefined
        ? Boolean(params.withMusic)
        : (settings?.enableCarouselMusic ?? true);
    const chosenPreset = normalizeMusicPreset(
      params.musicPreset || settings?.carouselMusicPreset
    );
    const chakraHzHint = dailyOverview?.chakraPrescription?.recommendedChakras?.[0]?.hz;

    let slideMp4Buffers: Buffer[] | null = null;
    if (wantMusic) {
      try {
        slideMp4Buffers = await renderCarouselSlidesWithMusicMp4({
          slideJpegBuffers,
          preset: chosenPreset,
          customMusicUrl: settings?.customCarouselMusicUrl,
          concept,
          dateStr,
          chakraHzHint,
        });
      } catch (musicErr) {
        console.warn(
          '[instagram] Musical MP4 slide synthesis failed, falling back to JPEG carousel:',
          musicErr
        );
        slideMp4Buffers = null;
      }
    }

    const publishCarouselFromChildIds = async (
      childrenIds: string[],
      isVideoMode: boolean
    ): Promise<string> => {
      const carouselForm = new URLSearchParams({
        media_type: 'CAROUSEL',
        children: childrenIds.join(','),
        caption,
        access_token: accessToken,
      });
      const carouselRes = await fetch(`${graphBase}/${encodeURIComponent(igUserId)}/media`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: carouselForm.toString(),
      });
      const carouselData = await carouselRes.json();
      if (!carouselRes.ok || !carouselData?.id) {
        throw new Error(
          carouselData?.error?.message ||
            `Kaydırmalı gönderi paketi oluşturulamadı (HTTP ${carouselRes.status}).`
        );
      }

      await waitForContainerReady(
        graphBase,
        carouselData.id,
        accessToken,
        isVideoMode ? 32 : 12,
        isVideoMode ? 2200 : 1500
      );

      const pubForm = new URLSearchParams({
        creation_id: carouselData.id,
        access_token: accessToken,
      });
      const pubRes = await fetch(`${graphBase}/${encodeURIComponent(igUserId)}/media_publish`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: pubForm.toString(),
      });
      const pubData = await pubRes.json();
      if (!pubRes.ok || !pubData?.id) {
        throw new Error(
          pubData?.error?.message || `Gönderi yayınlanamadı (HTTP ${pubRes.status}).`
        );
      }

      return String(pubData.id);
    };

    let publishedWithMusic = false;
    let igMediaId = '';

    if (slideMp4Buffers && slideMp4Buffers.length === slideCount) {
      const uploadedVideoUrls: string[] = [];
      for (let i = 0; i < slideCount; i++) {
        const vUrl = await uploadCarouselSlideVideoToSupabaseCdn(
          slideMp4Buffers[i],
          concept,
          dateStr,
          i + 1,
          stamp
        );
        if (!vUrl) break;
        uploadedVideoUrls.push(vUrl);
      }

      if (uploadedVideoUrls.length === slideCount) {
        try {
          const videoChildIds: string[] = [];
          for (let i = 0; i < slideCount; i++) {
            const slideNum = i + 1;
            const form = new URLSearchParams({
              media_type: 'VIDEO',
              video_url: uploadedVideoUrls[i],
              is_carousel_item: 'true',
              access_token: accessToken,
            });

            const itemRes = await fetch(`${graphBase}/${encodeURIComponent(igUserId)}/media`, {
              method: 'POST',
              headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
              body: form.toString(),
            });
            const itemData = await itemRes.json();
            if (!itemRes.ok || !itemData?.id) {
              throw new Error(
                itemData?.error?.message ||
                  `Müzikli video slayt ${slideNum} Meta sunucusuna yüklenemedi (HTTP ${itemRes.status}).`
              );
            }
            videoChildIds.push(itemData.id);
          }

          // Video slayt konteynerlerinin paralel kodlanmasını bekle (her biri 12sn MP4, ~15-35 sn sürer)
          await Promise.all(
            videoChildIds.map((childId) =>
              waitForContainerReady(graphBase, childId, accessToken, 42, 2500)
            )
          );

          igMediaId = await publishCarouselFromChildIds(videoChildIds, true);
          childContainerIds.push(...videoChildIds);
          publishedWithMusic = true;
        } catch (videoMetaErr) {
          console.warn(
            '[instagram] Meta video carousel pipeline failed, falling back to JPEG carousel:',
            videoMetaErr
          );
          childContainerIds.length = 0;
          publishedWithMusic = false;
          igMediaId = '';
        }
      }
    }

    if (!publishedWithMusic || !igMediaId) {
      childContainerIds.length = 0;
      for (let i = 0; i < slideCount; i++) {
        const slideNum = i + 1;
        const slideBuffer = slideJpegBuffers[i];
        const cdnUrl = await uploadSlideToSupabaseCdn(
          slideBuffer,
          concept,
          dateStr,
          slideNum,
          stamp
        );

        if (!cdnUrl && /^https?:\/\/(localhost|127\.0\.0\.1)/i.test(baseUrl)) {
          throw new Error(
            'Bulut görsel yüklemesi yapılamadı ve yerel adres (localhost) Meta tarafından erişilemez durumda.'
          );
        }

        const imageUrl =
          cdnUrl ||
          `${baseUrl}/api/social/instagram-card?concept=${concept}&date=${encodeURIComponent(
            dateStr
          )}&time=${encodeURIComponent(timeStr)}&slide=${slideNum}&v=${stamp}`;

        const form = new URLSearchParams({
          image_url: imageUrl,
          is_carousel_item: 'true',
          access_token: accessToken,
        });

        const itemRes = await fetch(`${graphBase}/${encodeURIComponent(igUserId)}/media`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
          body: form.toString(),
        });
        const itemData = await itemRes.json();
        if (!itemRes.ok || !itemData?.id) {
          throw new Error(
            itemData?.error?.message ||
              `Slayt ${slideNum} Meta sunucusuna yüklenemedi (HTTP ${itemRes.status}).`
          );
        }
        childContainerIds.push(itemData.id);
      }

      for (const childId of childContainerIds) {
        await waitForContainerReady(graphBase, childId, accessToken);
      }

      igMediaId = await publishCarouselFromChildIds(childContainerIds, false);
    }
    let permalink: string | null = null;
    try {
      const linkRes = await fetch(
        `${graphBase}/${encodeURIComponent(
          igMediaId
        )}?fields=id,permalink&access_token=${encodeURIComponent(accessToken)}`,
        { cache: 'no-store' }
      );
      const linkData = await linkRes.json();
      if (linkRes.ok && linkData?.permalink) {
        permalink = linkData.permalink;
      }
    } catch {
      // optional
    }

    await db.insert(instagramPostLogs).values({
      dateStr,
      conceptType: concept,
      triggerType: params.triggerType,
      status: 'published',
      igMediaId,
      permalink,
      caption,
    });

    if (params.triggerType === 'cron' && concept === 'DAILY_SKY' && settings) {
      await db
        .update(instagramSettings)
        .set({ lastAutoPostDate: dateStr, updatedAt: new Date() })
        .where(eq(instagramSettings.provider, PROVIDER_KEY));
    }

    // Otomatik Hikaye (Story) aktifse kaydırmalı gönderinin ardından 1. kapak slaytını 9:16 Hikaye olarak yayınla
    let storyMediaId: string | undefined;
    if (params.triggerType === 'cron' && (settings?.enableAutoStory ?? true)) {
      try {
        const storyRes = await publishConceptStoryToInstagram({
          concept,
          dateStr,
          timeStr,
          slideNum: 1,
          triggerType: 'cron',
        });
        if (storyRes.ok) {
          storyMediaId = storyRes.igMediaId;
        }
      } catch (storyErr) {
        console.warn('[instagram] Auto-story publish warning:', storyErr);
      }
    }

    return {
      ok: true,
      concept,
      dateStr,
      igMediaId,
      storyMediaId,
      permalink: permalink || undefined,
      isMusicCarousel: publishedWithMusic,
    };
  } catch (err: any) {
    const errorMessage = err?.message || 'Instagram paylaşımı sırasında beklenmeyen hata oluştu.';
    try {
      await db.insert(instagramPostLogs).values({
        dateStr,
        conceptType: concept,
        triggerType: params.triggerType,
        status: 'failed',
        caption,
        errorMessage,
      });
    } catch {
      // ignore
    }
    return {
      ok: false,
      concept,
      dateStr,
      error: errorMessage,
    };
  }
}

export async function publishConceptStoryToInstagram(params: {
  concept?: InstagramConceptType;
  dateStr?: string;
  timeStr?: string;
  slideNum?: number;
  voiceGender?: ShortsVoiceGender;
  triggerType: 'manual' | 'cron';
}): Promise<{
  ok: boolean;
  concept: InstagramConceptType;
  dateStr: string;
  igMediaId?: string;
  isVideo?: boolean;
  error?: string;
}> {
  await ensureInstagramTables();
  const concept = params.concept || 'DAILY_SKY';
  const settings = await getInstagramSettings();
  const preview = await buildPreviewForConcept({
    concept,
    dateStr: params.dateStr,
    timeStr: params.timeStr,
    customHashtags: settings?.defaultHashtags,
  });

  const { dateStr, timeStr, slideCount } = preview;
  const safeSlide = Math.max(1, Math.min(slideCount, params.slideNum || 1));

  const igUserId = settings?.igUserId?.trim() || process.env.INSTAGRAM_IG_USER_ID?.trim() || '';
  const accessToken =
    settings?.accessToken?.trim() || process.env.INSTAGRAM_ACCESS_TOKEN?.trim() || '';
  const baseUrl = (
    settings?.publicBaseUrl?.trim() ||
    process.env.NEXT_PUBLIC_SITE_URL?.trim() ||
    'https://7layers.tr'
  ).replace(/\/+$/, '');

  if (!igUserId || !accessToken) {
    return {
      ok: false,
      concept,
      dateStr,
      error: 'Instagram hesap bağlantısı henüz yapılandırılmamış.',
    };
  }

  // Ses cinsiyetini (varsayılan: kadın) YouTube Shorts ayarından oku
  let resolvedVoice: ShortsVoiceGender = params.voiceGender || 'female';
  if (!params.voiceGender) {
    try {
      const ytRows = await db.select().from(youtubeSettings).limit(1);
      if (ytRows[0]?.voiceGender === 'male') {
        resolvedVoice = 'male';
      }
    } catch {
      // default female
    }
  }

  const graphBase = resolveGraphApiBase(accessToken);
  const storyConceptLogKey = `${concept}_STORY`;

  try {
    const stamp = Date.now();
    let videoCdnUrl: string | null = null;

    // 1) Öncelikli Akış: YouTube Shorts ile aynı kalitede tüm slaytları kapsayan Türkçe seslendirmeli + Solfeggio Hz frekanslı 9:16 MP4 Video Hikaye üret
    try {
      const generatedVideo = await generateYoutubeShortsMp4({
        concept,
        dateStr,
        timeStr,
        voiceGender: resolvedVoice,
        platform: 'instagram_story',
      });
      videoCdnUrl = await uploadVideoToSupabaseCdn(
        generatedVideo.mp4Buffer,
        concept,
        dateStr,
        stamp
      );
    } catch (vidErr) {
      console.warn('[instagram-story] MP4 generation warning, falling back to image story:', vidErr);
    }

    if (videoCdnUrl) {
      const videoStoryForm = new URLSearchParams({
        media_type: 'STORIES',
        video_url: videoCdnUrl,
        access_token: accessToken,
      });

      const createRes = await fetch(`${graphBase}/${encodeURIComponent(igUserId)}/media`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: videoStoryForm.toString(),
      });
      const createData = await createRes.json();
      if (!createRes.ok || !createData?.id) {
        throw new Error(
          createData?.error?.message ||
            `Instagram Sesli Video Hikaye paketi oluşturulamadı (HTTP ${createRes.status}).`
        );
      }

      // Meta video konteyner kodlaması 15-50 sn sürebilir (maks 100 sn bekle)
      await waitForContainerReady(graphBase, createData.id, accessToken, 40, 2500);

      const pubForm = new URLSearchParams({
        creation_id: createData.id,
        access_token: accessToken,
      });
      const pubRes = await fetch(`${graphBase}/${encodeURIComponent(igUserId)}/media_publish`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: pubForm.toString(),
      });
      const pubData = await pubRes.json();
      if (!pubRes.ok || !pubData?.id) {
        throw new Error(
          pubData?.error?.message ||
            `Instagram Sesli Video Hikaye yayınlanamadı (HTTP ${pubRes.status}).`
        );
      }

      await db.insert(instagramPostLogs).values({
        dateStr,
        conceptType: storyConceptLogKey,
        triggerType: params.triggerType,
        status: 'published',
        igMediaId: pubData.id,
        caption: `[9:16 Sesli Video Hikaye / Story (${slideCount} Sahne)] ${preview.headline}`,
      });

      return {
        ok: true,
        concept,
        dateStr,
        igMediaId: pubData.id,
        isVideo: true,
      };
    }

    // 2) Yedek Akış (yalnızca sunucuda ffmpeg yoksa): 9:16 Görsel Hikaye
    let rawSlideBuffer: Buffer;
    let dateBadge = '';

    if (concept === 'DAILY_SKY') {
      const computed = await computeDailySkyOverviewForDate(dateStr, timeStr);
      dateBadge = formatTurkishDateUpper(dateStr);
      rawSlideBuffer = await renderInstagramSkySlide(
        computed.overview,
        dateStr,
        safeSlide as 1 | 2 | 3 | 4 | 5,
        timeStr
      );
    } else {
      dateBadge = preview.subHeadline?.split('•')[0]?.trim() || formatTurkishDateUpper(dateStr);
      rawSlideBuffer = await renderConceptSlide(concept, dateStr, safeSlide);
    }

    const catalogTitle =
      INSTAGRAM_CONCEPT_CATALOG[concept]?.label
        ?.replace(/\s*\(.*?\)\s*/g, '')
        .toLocaleUpperCase('tr-TR') || 'KOZMİK REHBER';
    const storyBuffer = await frameSlideForSocialStory(rawSlideBuffer, {
      conceptBadge: `7LAYERS • ${catalogTitle}`,
      dateBadge,
      slideIdx: safeSlide - 1,
      totalSlides: slideCount,
    });

    const cdnUrl = await uploadSlideToSupabaseCdn(
      storyBuffer,
      concept,
      `${dateStr}-story`,
      safeSlide,
      stamp
    );

    if (!cdnUrl && /^https?:\/\/(localhost|127\.0\.0\.1)/i.test(baseUrl)) {
      throw new Error(
        'Bulut Hikaye görseli yüklenemedi ve yerel adres (localhost) Meta tarafından erişilemez durumda.'
      );
    }

    const imageUrl =
      cdnUrl ||
      `${baseUrl}/api/social/instagram-card?concept=${concept}&date=${encodeURIComponent(
        dateStr
      )}&time=${encodeURIComponent(timeStr)}&slide=${safeSlide}&format=story&v=${stamp}`;

    const storyForm = new URLSearchParams({
      media_type: 'STORIES',
      image_url: imageUrl,
      access_token: accessToken,
    });

    const createRes = await fetch(`${graphBase}/${encodeURIComponent(igUserId)}/media`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: storyForm.toString(),
    });
    const createData = await createRes.json();
    if (!createRes.ok || !createData?.id) {
      throw new Error(
        createData?.error?.message ||
          `Instagram Hikaye paketi oluşturulamadı (HTTP ${createRes.status}).`
      );
    }

    await waitForContainerReady(graphBase, createData.id, accessToken);

    const pubForm = new URLSearchParams({
      creation_id: createData.id,
      access_token: accessToken,
    });
    const pubRes = await fetch(`${graphBase}/${encodeURIComponent(igUserId)}/media_publish`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: pubForm.toString(),
    });
    const pubData = await pubRes.json();
    if (!pubRes.ok || !pubData?.id) {
      throw new Error(
        pubData?.error?.message || `Instagram Hikaye yayınlanamadı (HTTP ${pubRes.status}).`
      );
    }

    await db.insert(instagramPostLogs).values({
      dateStr,
      conceptType: storyConceptLogKey,
      triggerType: params.triggerType,
      status: 'published',
      igMediaId: pubData.id,
      caption: `[9:16 Instagram Hikaye / Story — Slayt ${safeSlide}] ${preview.headline}`,
    });

    return {
      ok: true,
      concept,
      dateStr,
      igMediaId: pubData.id,
      isVideo: false,
    };
  } catch (err: any) {
    const errorMessage = err?.message || 'Instagram Hikaye paylaşımı sırasında hata oluştu.';
    try {
      await db.insert(instagramPostLogs).values({
        dateStr,
        conceptType: storyConceptLogKey,
        triggerType: params.triggerType,
        status: 'failed',
        caption: `[9:16 Instagram Hikaye / Story] ${preview.headline}`,
        errorMessage,
      });
    } catch {
      // ignore
    }
    return {
      ok: false,
      concept,
      dateStr,
      error: errorMessage,
    };
  }
}

export async function publishDailySkyCarouselToInstagram(params: {
  dateStr?: string;
  timeStr?: string;
  customCaption?: string;
  triggerType: 'manual' | 'cron';
}) {
  return publishConceptCarouselToInstagram({
    ...params,
    concept: 'DAILY_SKY',
  });
}

let isAutoPostRunning = false;
const publishedIgCronKeys = new Set<string>();
const IG_MAX_CRON_ATTEMPTS = 8;
const IG_SCHEDULE_WINDOW_MINUTES = 240; // 4 saatlik kesinti tolerans penceresi

function getProgressiveRetryCooldownMs(failedCount: number): number {
  if (failedCount <= 1) return 12 * 60 * 1000; // 1. hatadan sonra 12 dk
  if (failedCount === 2) return 20 * 60 * 1000; // 2. hatadan sonra 20 dk
  return 30 * 60 * 1000; // 3+ hatadan sonra 30'ar dk (toplam ~4 saate yayılır)
}

function isPermanentTokenAuthError(errMsg: string | null | undefined): boolean {
  const m = String(errMsg || '').toLowerCase();
  return (
    m.includes('error validating access token') ||
    m.includes('session has expired') ||
    m.includes('invalid oauth access token')
  );
}

async function hasConceptAlreadyRunToday(
  dateStr: string,
  concept: InstagramConceptType
): Promise<boolean> {
  const key = `${dateStr}:${concept}`;
  if (publishedIgCronKeys.has(key)) return true;

  const existing = await db
    .select()
    .from(instagramPostLogs)
    .where(
      and(
        eq(instagramPostLogs.dateStr, dateStr),
        eq(instagramPostLogs.conceptType, concept),
        eq(instagramPostLogs.status, 'published')
      )
    )
    .limit(1);

  if (existing.length > 0) {
    publishedIgCronKeys.add(key);
    return true;
  }

  const failedCronAttempts = await db
    .select()
    .from(instagramPostLogs)
    .where(
      and(
        eq(instagramPostLogs.dateStr, dateStr),
        eq(instagramPostLogs.conceptType, concept),
        eq(instagramPostLogs.triggerType, 'cron'),
        eq(instagramPostLogs.status, 'failed')
      )
    )
    .orderBy(desc(instagramPostLogs.createdAt))
    .limit(IG_MAX_CRON_ATTEMPTS);

  if (failedCronAttempts.length >= IG_MAX_CRON_ATTEMPTS) {
    return true;
  }

  if (failedCronAttempts.length > 0) {
    // Kalıcı token süresi dolma hatası varsa boşuna tekrar deneme
    if (isPermanentTokenAuthError(failedCronAttempts[0].errorMessage)) {
      return true;
    }

    const lastMs = failedCronAttempts[0].createdAt
      ? new Date(failedCronAttempts[0].createdAt).getTime()
      : 0;
    const cooldownMs = getProgressiveRetryCooldownMs(failedCronAttempts.length);
    if (lastMs > 0 && Date.now() - lastMs < cooldownMs) {
      return true;
    }
  }

  return false;
}

function offsetHHmmClamped(baseHHmm: string, addMinutes: number): string {
  const [h, m] = baseHHmm.split(':').map(Number);
  if (Number.isNaN(h) || Number.isNaN(m)) return baseHHmm;
  const clamped = Math.min(23 * 60 + 40, Math.max(0, h * 60 + m + addMinutes));
  const outH = String(Math.floor(clamped / 60)).padStart(2, '0');
  const outM = String(clamped % 60).padStart(2, '0');
  return `${outH}:${outM}`;
}

function isWithinScheduleWindow(
  nowHHmm: string,
  targetHHmm: string,
  graceMinutes = 180
): boolean {
  const [nH, nM] = nowHHmm.split(':').map(Number);
  const [tH, tM] = targetHHmm.split(':').map(Number);
  if ([nH, nM, tH, tM].some((v) => Number.isNaN(v))) return false;
  const nowTotal = nH * 60 + nM;
  const targetTotal = tH * 60 + tM;
  return nowTotal >= targetTotal && nowTotal <= targetTotal + graceMinutes;
}

export async function deleteInstagramPostLog(logId: string): Promise<boolean> {
  await ensureInstagramTables();
  const deleted = await db
    .delete(instagramPostLogs)
    .where(eq(instagramPostLogs.id, logId))
    .returning({
      id: instagramPostLogs.id,
      dateStr: instagramPostLogs.dateStr,
      conceptType: instagramPostLogs.conceptType,
    });

  if (deleted.length > 0) {
    for (const row of deleted) {
      publishedIgCronKeys.delete(`${row.dateStr}:${row.conceptType}`);
    }
    return true;
  }
  return false;
}

export async function checkAndRunDailyInstagramAutoPost(options?: {
  forceNow?: boolean;
}): Promise<{
  executed: boolean;
  skippedReason?: string;
  results?: Array<Awaited<ReturnType<typeof publishConceptCarouselToInstagram>>>;
}> {
  if (isAutoPostRunning) {
    return { executed: false, skippedReason: 'already_running' };
  }

  const lockWrap = await tryWithPgAdvisoryLock(7071907, async () => {
    try {
      await ensureInstagramTables();
      const settings = await getInstagramSettings();
      if (!settings) {
        return { executed: false, skippedReason: 'no_settings' };
      }
      if (!settings.igUserId || !settings.accessToken) {
        return { executed: false, skippedReason: 'missing_credentials' };
      }

      const nowIst = getIstanbulNowStrings();
      const weekday = moment.tz(nowIst.dateStr, 'YYYY-MM-DD', 'Europe/Istanbul').day(); // 0=Pazar, 2=Salı, 3=Çarşamba, 5=Cuma

      const dueConcepts: Array<{ concept: InstagramConceptType; targetTime: string }> = [];

      // 1) SABAH GÜNLÜK GÖKYÜZÜ KUŞAĞI (örn. 07:07)
      if (options?.forceNow || settings.isEnabled) {
        const morningTime = (settings.scheduleTime || '07:07').trim();
        const morningAlready =
          !options?.forceNow &&
          (settings.lastAutoPostDate === nowIst.dateStr ||
            (await hasConceptAlreadyRunToday(nowIst.dateStr, 'DAILY_SKY')));

        if (
          !morningAlready &&
          (options?.forceNow ||
            isWithinScheduleWindow(nowIst.timeStr, morningTime, IG_SCHEDULE_WINDOW_MINUTES))
        ) {
          dueConcepts.push({ concept: 'DAILY_SKY', targetTime: morningTime });
        }
      }

      // 2) AKŞAM "YARIN BAŞLAYACAK GERÇEK GÖKSEL GEÇİŞLER" KUŞAĞI (TSİ • 19:07 / 20:07)
      if (settings.isConceptsEnabled) {
        const eveningTime = (settings.conceptScheduleTime || '19:07').trim();
        const conflictTime = (settings.lunationConflictTime || '20:07').trim();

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
              ? eveningTime
              : idx === 1
              ? conflictTime
              : offsetHHmmClamped(conflictTime, (idx - 1) * 45);

          if (isWithinScheduleWindow(nowIst.timeStr, slotTime, IG_SCHEDULE_WINDOW_MINUTES)) {
            const done = await hasConceptAlreadyRunToday(nowIst.dateStr, concept);
            if (!done) {
              dueConcepts.push({ concept, targetTime: slotTime });
            }
          }
        }
      }

      if (dueConcepts.length === 0) {
        return { executed: false, skippedReason: 'nothing_due_now' };
      }

      isAutoPostRunning = true;
      const results: Array<Awaited<ReturnType<typeof publishConceptCarouselToInstagram>>> = [];

      for (const item of dueConcepts) {
        if (!options?.forceNow && (await hasConceptAlreadyRunToday(nowIst.dateStr, item.concept))) {
          continue;
        }
        const res = await publishConceptCarouselToInstagram({
          concept: item.concept,
          dateStr: nowIst.dateStr,
          timeStr: item.targetTime,
          triggerType: 'cron',
        });
        if (res.ok) {
          publishedIgCronKeys.add(`${nowIst.dateStr}:${item.concept}`);
        }
        results.push(res);
      }

      return { executed: true, results };
    } finally {
      isAutoPostRunning = false;
    }
  });

  if (!lockWrap.acquired || !lockWrap.result) {
    return { executed: false, skippedReason: 'locked_by_other_instance' };
  }
  return lockWrap.result;
}

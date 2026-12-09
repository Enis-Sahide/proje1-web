import { desc, eq, and, sql } from 'drizzle-orm';
import { db } from '@/db/client';
import { instagramSettings, instagramPostLogs } from '@/db/schema';
import {
  computeDailySkyOverviewForDate,
  buildInstagramCaptionForSkyOverview,
  renderInstagramSkySlide,
  getIstanbulNowStrings,
  DEFAULT_INSTAGRAM_HASHTAGS,
} from '@/features/astrology/server/instagramSkyCardService';

const DEFAULT_SUPABASE_URL = 'https://mbqjklupfoqbcfxusigs.supabase.co';
const DEFAULT_SUPABASE_SERVICE_KEY =
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im1icWprbHVwZm9xYmNmeHVzaWdzIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc3ODU2MDA4NSwiZXhwIjoyMDk0MTM2MDg1fQ.HcGzOdrjgf_NwWF-6YALN1rYWIGRBMz0Z6UzKqRjxvc';

async function uploadSlideToSupabaseCdn(
  jpegBuffer: Buffer,
  dateStr: string,
  slideNum: number,
  stamp: number
): Promise<string | null> {
  try {
    const supabaseUrl = (process.env.SUPABASE_URL || DEFAULT_SUPABASE_URL).replace(/\/+$/, '');
    const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY || DEFAULT_SUPABASE_SERVICE_KEY;
    const objectPath = `instagram/7layers-${dateStr}-slide-${slideNum}-${stamp}.jpg`;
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

export const IG_MASKED = '••••••••••••';
const PROVIDER_KEY = 'meta_graph';

let tablesEnsured = false;

export async function ensureInstagramTables(): Promise<void> {
  if (tablesEnsured) return;
  try {
    await db.execute(sql`
      CREATE TABLE IF NOT EXISTS "instagram_settings" (
        "provider" text PRIMARY KEY NOT NULL,
        "is_enabled" boolean DEFAULT false NOT NULL,
        "schedule_time" text DEFAULT '08:30' NOT NULL,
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
      CREATE TABLE IF NOT EXISTS "instagram_post_logs" (
        "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
        "date_str" text NOT NULL,
        "trigger_type" text DEFAULT 'manual' NOT NULL,
        "status" text NOT NULL,
        "ig_media_id" text,
        "permalink" text,
        "caption" text DEFAULT '' NOT NULL,
        "error_message" text,
        "created_at" timestamp with time zone DEFAULT now() NOT NULL
      )
    `);
    tablesEnsured = true;
  } catch (err) {
    console.error('[instagram] ensureInstagramTables error:', err);
  }
}

export type InstagramSettingsRow = typeof instagramSettings.$inferSelect;
export type InstagramPostLogRow = typeof instagramPostLogs.$inferSelect;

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
      scheduleTime: '08:30',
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
    scheduleTime: row.scheduleTime || '08:30',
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

export async function getRecentInstagramLogs(limit = 20): Promise<InstagramPostLogRow[]> {
  await ensureInstagramTables();
  return db
    .select()
    .from(instagramPostLogs)
    .orderBy(desc(instagramPostLogs.createdAt))
    .limit(limit);
}

function resolveGraphApiBase(accessToken: string): string {
  // IGA... tokenları Instagram API with Instagram Login, EAA... tokenları Facebook Graph API kullanır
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
            'Facebook Graph (EAA...) tokenlarını yenilemek için Meta App ID ve App Secret alanları girilmelidir.',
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
  accessToken: string
): Promise<void> {
  for (let attempt = 0; attempt < 10; attempt++) {
    try {
      const res = await fetch(
        `${graphBase}/${encodeURIComponent(
          containerId
        )}?fields=status_code,status&access_token=${encodeURIComponent(accessToken)}`,
        { cache: 'no-store' }
      );
      const data = await res.json();
      if (!res.ok || !data?.status_code || data.status_code === 'FINISHED') {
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
    await new Promise((r) => setTimeout(r, 1500));
  }
}

export async function publishDailySkyCarouselToInstagram(params: {
  dateStr?: string;
  timeStr?: string;
  customCaption?: string;
  triggerType: 'manual' | 'cron';
}): Promise<{
  ok: boolean;
  dateStr: string;
  igMediaId?: string;
  permalink?: string;
  error?: string;
}> {
  await ensureInstagramTables();
  const settings = await getInstagramSettings();
  const { dateStr, timeStr, overview } = await computeDailySkyOverviewForDate(
    params.dateStr,
    params.timeStr
  );

  const caption =
    (params.customCaption && params.customCaption.trim()) ||
    buildInstagramCaptionForSkyOverview(dateStr, overview, settings?.defaultHashtags);

  const igUserId = settings?.igUserId?.trim() || process.env.INSTAGRAM_IG_USER_ID?.trim() || '';
  const accessToken =
    settings?.accessToken?.trim() || process.env.INSTAGRAM_ACCESS_TOKEN?.trim() || '';
  const baseUrl = (
    settings?.publicBaseUrl?.trim() ||
    process.env.NEXT_PUBLIC_SITE_URL?.trim() ||
    'https://7layers.tr'
  ).replace(/\/+$/, '');

  if (!igUserId || !accessToken) {
    const errMsg =
      'Instagram hesap bağlantısı henüz yapılandırılmamış. Yönetim Paneli > Instagram Otomasyonu sayfasından Instagram Business Account ID ve Access Token giriniz.';
    return { ok: false, dateStr, error: errMsg };
  }

  const graphBase = resolveGraphApiBase(accessToken);

  try {
    const stamp = Date.now();
    const slideNumbers: Array<1 | 2 | 3 | 4> = [1, 2, 3, 4];
    const childContainerIds: string[] = [];

    // 1. 4 slaytın her birini üret, Supabase CDN'e yükle (yedek olarak canlı site URL'si kullan) ve Carousel Item oluştur
    for (const slideNum of slideNumbers) {
      const slideBuffer = await renderInstagramSkySlide(overview, dateStr, slideNum);
      const cdnUrl = await uploadSlideToSupabaseCdn(slideBuffer, dateStr, slideNum, stamp);

      if (!cdnUrl && /^https?:\/\/(localhost|127\.0\.0\.1)/i.test(baseUrl)) {
        throw new Error(
          'Bulut görsel yüklemesi yapılamadı ve yerel adres (localhost) Meta tarafından erişilemez durumda.'
        );
      }

      const imageUrl =
        cdnUrl ||
        `${baseUrl}/api/social/instagram-card?date=${encodeURIComponent(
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

    // 2. Alt görsellerin Meta tarafından işlenmesini bekle
    for (const childId of childContainerIds) {
      await waitForContainerReady(graphBase, childId, accessToken);
    }

    // 3. Ana CAROUSEL Container oluştur
    const carouselForm = new URLSearchParams({
      media_type: 'CAROUSEL',
      children: childContainerIds.join(','),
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

    await waitForContainerReady(graphBase, carouselData.id, accessToken);

    // 4. Gönderiyi Instagram akışında yayınla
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

    const igMediaId: string = pubData.id;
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
      // permalink opsiyoneldir
    }

    await db.insert(instagramPostLogs).values({
      dateStr,
      triggerType: params.triggerType,
      status: 'published',
      igMediaId,
      permalink,
      caption,
    });

    if (params.triggerType === 'cron' && settings) {
      await db
        .update(instagramSettings)
        .set({ lastAutoPostDate: dateStr, updatedAt: new Date() })
        .where(eq(instagramSettings.provider, PROVIDER_KEY));
    }

    return {
      ok: true,
      dateStr,
      igMediaId,
      permalink: permalink || undefined,
    };
  } catch (err: any) {
    const errorMessage = err?.message || 'Instagram paylaşımı sırasında beklenmeyen hata oluştu.';
    try {
      await db.insert(instagramPostLogs).values({
        dateStr,
        triggerType: params.triggerType,
        status: 'failed',
        caption,
        errorMessage,
      });
    } catch {
      // log hatasını yut
    }
    return {
      ok: false,
      dateStr,
      error: errorMessage,
    };
  }
}

let isAutoPostRunning = false;

export async function checkAndRunDailyInstagramAutoPost(options?: {
  forceNow?: boolean;
}): Promise<{
  executed: boolean;
  skippedReason?: string;
  result?: Awaited<ReturnType<typeof publishDailySkyCarouselToInstagram>>;
}> {
  if (isAutoPostRunning) {
    return { executed: false, skippedReason: 'already_running' };
  }

  try {
    await ensureInstagramTables();
    const settings = await getInstagramSettings();
    if (!settings) {
      return { executed: false, skippedReason: 'no_settings' };
    }
    if (!options?.forceNow && !settings.isEnabled) {
      return { executed: false, skippedReason: 'disabled' };
    }
    if (!settings.igUserId || !settings.accessToken) {
      return { executed: false, skippedReason: 'missing_credentials' };
    }

    const nowIst = getIstanbulNowStrings();
    const targetSchedule = (settings.scheduleTime || '08:30').trim();

    if (!options?.forceNow) {
      if (settings.lastAutoPostDate === nowIst.dateStr) {
        return { executed: false, skippedReason: 'already_posted_today' };
      }
      if (nowIst.timeStr < targetSchedule) {
        return { executed: false, skippedReason: 'before_schedule_time' };
      }

      // Aynı gün için zaten başarılı bir paylaşım yapılmışsa tekrar atma
      const existingPublished = await db
        .select()
        .from(instagramPostLogs)
        .where(
          and(
            eq(instagramPostLogs.dateStr, nowIst.dateStr),
            eq(instagramPostLogs.status, 'published')
          )
        )
        .limit(1);

      if (existingPublished.length > 0) {
        await db
          .update(instagramSettings)
          .set({ lastAutoPostDate: nowIst.dateStr, updatedAt: new Date() })
          .where(eq(instagramSettings.provider, PROVIDER_KEY));
        return { executed: false, skippedReason: 'already_published_in_logs' };
      }
    }

    // Token süresi 10 günden az kaldıysa sessizce yenilemeyi dene
    if (settings.tokenExpiresAt) {
      const daysLeft = (settings.tokenExpiresAt.getTime() - Date.now()) / (86400 * 1000);
      if (daysLeft < 10) {
        await refreshInstagramLongLivedToken().catch(() => {});
      }
    }

    isAutoPostRunning = true;

    // Aynı gün içinde üst üste hata döngüsüne girmemesi için cron tarihini işaretle
    if (!options?.forceNow) {
      await db
        .update(instagramSettings)
        .set({ lastAutoPostDate: nowIst.dateStr, updatedAt: new Date() })
        .where(eq(instagramSettings.provider, PROVIDER_KEY));
    }

    const result = await publishDailySkyCarouselToInstagram({
      dateStr: nowIst.dateStr,
      timeStr: targetSchedule,
      triggerType: 'cron',
    });

    return { executed: true, result };
  } finally {
    isAutoPostRunning = false;
  }
}

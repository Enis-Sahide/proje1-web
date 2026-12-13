import { NextRequest } from 'next/server';
import { db } from '@/db/client';
import { instagramSettings } from '@/db/schema';
import { requireAdmin } from '@/lib/auth/requireAdmin';
import { json, errorJson, preflight } from '@/lib/http/cors';
import {
  ensureInstagramTables,
  getInstagramSettings,
  getRecentInstagramLogs,
  maskInstagramSettings,
  verifyInstagramConnection,
  refreshInstagramLongLivedToken,
  deleteInstagramPostLog,
  IG_MASKED,
} from '@/lib/social/instagramPublisher';
import { DEFAULT_INSTAGRAM_HASHTAGS } from '@/features/astrology/server/instagramSkyCardService';
import { normalizeMusicPreset } from '@/lib/social/carouselMusicService';

export const dynamic = 'force-dynamic';

export async function OPTIONS() {
  return preflight();
}

export async function GET(request: NextRequest) {
  try {
    if (!(await requireAdmin(request))) return errorJson('Yetkisiz', 403);
    const [row, logs] = await Promise.all([getInstagramSettings(), getRecentInstagramLogs(25)]);
    return json({
      success: true,
      data: maskInstagramSettings(row),
      logs,
    });
  } catch (err: any) {
    console.error('[admin/instagram-settings] GET error:', err);
    return errorJson('Instagram ayarları okunamadı.', 500);
  }
}

export async function POST(request: NextRequest) {
  try {
    if (!(await requireAdmin(request))) return errorJson('Yetkisiz', 403);
    await ensureInstagramTables();

    const body = await request.json().catch(() => ({}));

    if (body.action === 'test') {
      const verifyRes = await verifyInstagramConnection({
        igUserId: body.igUserId,
        accessToken: body.accessToken,
      });
      return json({ success: verifyRes.ok, ...verifyRes });
    }

    if (body.action === 'refresh_token') {
      const refRes = await refreshInstagramLongLivedToken();
      if (!refRes.ok) return errorJson(refRes.error || 'Token yenilenemedi.', 400);
      const updated = await getInstagramSettings();
      return json({
        success: true,
        expiresAt: refRes.expiresAt,
        data: maskInstagramSettings(updated),
      });
    }

    const existing = await getInstagramSettings();
    const allowClear = Boolean(body.clearCredentials);
    const keepSecret = (incoming: unknown, current: string | null) => {
      if (allowClear && incoming === '') return null;
      if (typeof incoming === 'string' && incoming.trim() && incoming !== IG_MASKED) {
        return incoming.trim();
      }
      return current;
    };
    const keepStr = (incoming: unknown, current: string | null) => {
      if (allowClear && incoming === '') return null;
      if (typeof incoming === 'string' && incoming.trim()) {
        return incoming.trim();
      }
      return current;
    };
    const cleanStr = (v: unknown, fallback: string | null = null) =>
      typeof v === 'string' && v.trim() ? v.trim() : fallback;
    const cleanTime = (v: unknown, fallback: string) => {
      const s = cleanStr(v, fallback) || fallback;
      return /^\d{2}:\d{2}$/.test(s) ? s : fallback;
    };

    const newToken = keepSecret(body.accessToken, existing?.accessToken ?? null);
    const tokenChanged = newToken && newToken !== existing?.accessToken;

    const values = {
      provider: 'meta_graph',
      isEnabled: Boolean(body.isEnabled),
      scheduleTime: cleanTime(body.scheduleTime, '07:07'),
      isConceptsEnabled:
        body.isConceptsEnabled === undefined
          ? existing?.isConceptsEnabled ?? true
          : Boolean(body.isConceptsEnabled),
      conceptScheduleTime: cleanTime(body.conceptScheduleTime, '19:07'),
      lunationConflictTime: cleanTime(body.lunationConflictTime, '20:07'),
      enableWeeklyRune:
        body.enableWeeklyRune === undefined
          ? existing?.enableWeeklyRune ?? true
          : Boolean(body.enableWeeklyRune),
      enableWeeklyTarot:
        body.enableWeeklyTarot === undefined
          ? existing?.enableWeeklyTarot ?? true
          : Boolean(body.enableWeeklyTarot),
      enableWeeklyHd:
        body.enableWeeklyHd === undefined
          ? existing?.enableWeeklyHd ?? true
          : Boolean(body.enableWeeklyHd),
      enableWeeklyCalendar:
        body.enableWeeklyCalendar === undefined
          ? existing?.enableWeeklyCalendar ?? true
          : Boolean(body.enableWeeklyCalendar),
      enableLunationSpecial:
        body.enableLunationSpecial === undefined
          ? existing?.enableLunationSpecial ?? true
          : Boolean(body.enableLunationSpecial),
      enableAutoStory:
        body.enableAutoStory === undefined
          ? existing?.enableAutoStory ?? true
          : Boolean(body.enableAutoStory),
      enableCarouselMusic:
        body.enableCarouselMusic === undefined
          ? existing?.enableCarouselMusic ?? true
          : Boolean(body.enableCarouselMusic),
      carouselMusicPreset:
        body.carouselMusicPreset === undefined
          ? normalizeMusicPreset(existing?.carouselMusicPreset)
          : normalizeMusicPreset(String(body.carouselMusicPreset)),
      customCarouselMusicUrl:
        body.customCarouselMusicUrl === ''
          ? null
          : cleanStr(body.customCarouselMusicUrl, existing?.customCarouselMusicUrl ?? null),
      igUserId: keepStr(body.igUserId, existing?.igUserId ?? null),
      accessToken: newToken,
      appId: cleanStr(body.appId, null),
      appSecret: keepSecret(body.appSecret, existing?.appSecret ?? null),
      publicBaseUrl: (cleanStr(body.publicBaseUrl, 'https://7layers.tr') || 'https://7layers.tr').replace(
        /\/+$/,
        ''
      ),
      defaultHashtags: cleanStr(body.defaultHashtags, DEFAULT_INSTAGRAM_HASHTAGS),
      cronSecret: keepSecret(body.cronSecret, existing?.cronSecret ?? null),
      tokenExpiresAt: tokenChanged
        ? new Date(Date.now() + 60 * 24 * 3600 * 1000)
        : existing?.tokenExpiresAt ?? null,
      lastAutoPostDate: existing?.lastAutoPostDate ?? null,
      updatedAt: new Date(),
    };

    const [saved] = await db
      .insert(instagramSettings)
      .values(values)
      .onConflictDoUpdate({ target: instagramSettings.provider, set: values })
      .returning();

    return json({
      success: true,
      data: maskInstagramSettings(saved),
    });
  } catch (err: any) {
    console.error('[admin/instagram-settings] POST error:', err);
    return errorJson(err?.message || 'Instagram ayarları kaydedilemedi.', 500);
  }
}

export async function DELETE(request: NextRequest) {
  try {
    if (!(await requireAdmin(request))) return errorJson('Yetkisiz', 403);
    const logId = new URL(request.url).searchParams.get('logId')?.trim();
    if (!logId) return errorJson('logId parametresi zorunludur.', 400);

    const removed = await deleteInstagramPostLog(logId);
    if (!removed) return errorJson('Silinecek kayıt bulunamadı.', 404);

    const logs = await getRecentInstagramLogs(25);
    return json({ success: true, logs });
  } catch (err: any) {
    console.error('[admin/instagram-settings] DELETE error:', err);
    return errorJson(err?.message || 'Kayıt silinemedi.', 500);
  }
}

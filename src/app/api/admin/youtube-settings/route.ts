import { NextRequest } from 'next/server';
import { eq } from 'drizzle-orm';
import { db } from '@/db/client';
import { youtubeSettings } from '@/db/schema';
import { requireAdmin } from '@/lib/auth/requireAdmin';
import { json, errorJson, preflight } from '@/lib/http/cors';
import {
  ensureYoutubeTables,
  getYoutubeSettings,
  getRecentYoutubeLogs,
  maskYoutubeSettings,
  verifyYoutubeChannelConnection,
  deleteYoutubePostLog,
  YT_MASKED,
} from '@/lib/social/youtubePublisher';
import { DEFAULT_YOUTUBE_TAGS } from '@/features/astrology/server/youtubeShortsService';

export const dynamic = 'force-dynamic';

export async function OPTIONS() {
  return preflight();
}

export async function GET(request: NextRequest) {
  try {
    if (!(await requireAdmin(request))) return errorJson('Yetkisiz', 403);
    const [row, logs] = await Promise.all([getYoutubeSettings(), getRecentYoutubeLogs(25)]);
    return json({
      success: true,
      data: maskYoutubeSettings(row),
      logs,
    });
  } catch (err: any) {
    console.error('[admin/youtube-settings] GET error:', err);
    return errorJson('YouTube ayarları okunamadı.', 500);
  }
}

export async function POST(request: NextRequest) {
  try {
    if (!(await requireAdmin(request))) return errorJson('Yetkisiz', 403);
    await ensureYoutubeTables();

    const body = await request.json().catch(() => ({}));

    if (body.action === 'test') {
      const verifyRes = await verifyYoutubeChannelConnection();
      const updated = await getYoutubeSettings();
      return json({
        success: verifyRes.ok,
        ...verifyRes,
        data: maskYoutubeSettings(updated),
      });
    }

    if (body.action === 'delete_log' && typeof body.logId === 'string' && body.logId.trim()) {
      await deleteYoutubePostLog(body.logId.trim());
      const [updated, logs] = await Promise.all([getYoutubeSettings(), getRecentYoutubeLogs(25)]);
      return json({
        success: true,
        data: maskYoutubeSettings(updated),
        logs,
      });
    }

    if (body.action === 'disconnect') {
      await db
        .update(youtubeSettings)
        .set({
          refreshToken: null,
          channelId: null,
          channelTitle: null,
          updatedAt: new Date(),
        })
        .where(eq(youtubeSettings.provider, 'google_youtube_v3'));
      const updated = await getYoutubeSettings();
      return json({ success: true, data: maskYoutubeSettings(updated) });
    }

    const existing = await getYoutubeSettings();
    const keepSecret = (incoming: unknown, current: string | null) => {
      if (typeof incoming === 'string' && incoming.trim() && incoming !== YT_MASKED) {
        return incoming.trim();
      }
      return current;
    };
    const keepStr = (incoming: unknown, current: string | null) => {
      if (typeof incoming === 'string' && incoming.trim()) {
        return incoming.trim();
      }
      return current;
    };
    const cleanTime = (v: unknown, fallback: string) =>
      typeof v === 'string' && /^\d{2}:\d{2}$/.test(v.trim()) ? v.trim() : fallback;

    const values = {
      provider: 'google_youtube_v3',
      isEnabled: Boolean(body.isEnabled),
      scheduleTime: cleanTime(body.scheduleTime, '07:17'),
      isConceptsEnabled:
        body.isConceptsEnabled === undefined
          ? existing?.isConceptsEnabled ?? true
          : Boolean(body.isConceptsEnabled),
      conceptScheduleTime: cleanTime(body.conceptScheduleTime, '19:17'),
      lunationConflictTime: cleanTime(body.lunationConflictTime, '21:17'),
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
      voiceGender: body.voiceGender === 'male' ? 'male' : 'female',
      privacyStatus:
        body.privacyStatus === 'unlisted' || body.privacyStatus === 'private'
          ? body.privacyStatus
          : 'public',
      clientId: keepStr(body.clientId, existing?.clientId ?? null),
      clientSecret: keepSecret(body.clientSecret, existing?.clientSecret ?? null),
      refreshToken: existing?.refreshToken ?? null,
      channelId: existing?.channelId ?? null,
      channelTitle: existing?.channelTitle ?? null,
      defaultTags:
        typeof body.defaultTags === 'string' && body.defaultTags.trim()
          ? body.defaultTags.trim()
          : existing?.defaultTags || DEFAULT_YOUTUBE_TAGS,
      lastAutoPostDate: existing?.lastAutoPostDate ?? null,
      updatedAt: new Date(),
    };

    const [saved] = await db
      .insert(youtubeSettings)
      .values(values)
      .onConflictDoUpdate({ target: youtubeSettings.provider, set: values })
      .returning();

    return json({
      success: true,
      data: maskYoutubeSettings(saved),
    });
  } catch (err: any) {
    console.error('[admin/youtube-settings] POST error:', err);
    return errorJson(err?.message || 'YouTube ayarları kaydedilemedi.', 500);
  }
}

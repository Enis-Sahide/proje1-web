import { and, desc, eq, sql } from 'drizzle-orm';
import { db } from '@/db/client';
import {
  chatNotifications,
  chatProfiles,
  systemAnnouncements,
  systemAnnouncementReads,
} from '@/db/schema';
import { json, errorJson, preflight } from '@/lib/http/cors';
import { ensureChatReady, resolveChatUserId } from '@/lib/chat/chatService';

export const dynamic = 'force-dynamic';

export async function GET(request: Request) {
  try {
    await ensureChatReady(false);

    const { searchParams } = new URL(request.url);
    const includeAnnouncements = searchParams.get('v') === '2';

    const userId = await resolveChatUserId(request);
    const activeAnnouncements = includeAnnouncements
      ? await db
          .select()
          .from(systemAnnouncements)
          .where(eq(systemAnnouncements.isActive, true))
          .orderBy(desc(systemAnnouncements.createdAt))
          .limit(10)
      : [];

    if (!userId) {
      return json({
        success: true,
        unreadCount: 0,
        notifications: [],
        announcements: activeAnnouncements.map((a) => ({
          id: a.id,
          title: a.title,
          summary: a.summary,
          body: a.body,
          icon: a.icon,
          isRead: false,
          createdAt: a.createdAt,
        })),
      });
    }

    const [chatNotifs, readRows] = await Promise.all([
      db
        .select()
        .from(chatNotifications)
        .where(eq(chatNotifications.recipientUserId, userId))
        .orderBy(desc(chatNotifications.createdAt))
        .limit(20),
      includeAnnouncements
        ? db
            .select({ announcementId: systemAnnouncementReads.announcementId })
            .from(systemAnnouncementReads)
            .where(eq(systemAnnouncementReads.userId, userId))
        : Promise.resolve([]),
    ]);

    const readAnnouncementIds = new Set(readRows.map((r) => r.announcementId));

    const announcementItems = activeAnnouncements.map((a) => {
      const isRead = readAnnouncementIds.has(a.id);
      return {
        id: `ann:${a.id}`,
        type: 'announcement' as const,
        announcementId: a.id,
        title: a.title,
        body: a.body,
        roomId: 'genel-meydan',
        roomTitle: '7Layers Sistem Duyurusu',
        roomIcon: a.icon || '✨',
        senderName: '7Layers',
        messageId: a.id,
        messagePreview: a.summary,
        isRead,
        createdAt: a.createdAt,
      };
    });

    const replyItems = chatNotifs.map((n) => ({
      id: n.id,
      type: 'chat_reply' as const,
      roomId: n.roomId,
      roomTitle: n.roomTitle,
      roomIcon: n.roomIcon,
      senderName: n.senderName,
      messageId: n.messageId,
      messagePreview: n.messagePreview,
      isRead: n.isRead,
      createdAt: n.createdAt,
    }));

    const combined = [...announcementItems, ...replyItems].sort((a, b) => {
      if (a.isRead !== b.isRead) return a.isRead ? 1 : -1;
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    });

    const unreadCount = combined.filter((n) => !n.isRead).length;

    return json({
      success: true,
      unreadCount,
      notifications: combined,
      announcements: activeAnnouncements.map((a) => ({
        id: a.id,
        title: a.title,
        summary: a.summary,
        body: a.body,
        icon: a.icon,
        isRead: readAnnouncementIds.has(a.id),
        createdAt: a.createdAt,
      })),
    });
  } catch (err: any) {
    console.error('[GET /api/chat/notifications] Error:', err);
    return errorJson('Bildirimler alınamadı.', 500);
  }
}

export async function POST(request: Request) {
  try {
    await ensureChatReady(false);

    const userId = await resolveChatUserId(request);
    if (!userId) {
      return errorJson('Yetkisiz işlem.', 401);
    }

    const body = await request.json();
    const action = typeof body.action === 'string' ? body.action : 'mark_read';

    if (action === 'register_push_token') {
      const expoPushToken = typeof body.expoPushToken === 'string' ? body.expoPushToken.trim() : '';
      if (!expoPushToken) {
        return errorJson('Geçersiz bildirim anahtarı.', 400);
      }

      const [existing] = await db
        .select()
        .from(chatProfiles)
        .where(eq(chatProfiles.userId, userId));

      if (existing) {
        await db
          .update(chatProfiles)
          .set({ expoPushToken, updatedAt: new Date() })
          .where(eq(chatProfiles.userId, userId));
      } else {
        await db.insert(chatProfiles).values({
          userId,
          expoPushToken,
          updatedAt: new Date(),
        });
      }

      return json({ success: true });
    }

    if (action === 'mark_read') {
      const rawNotificationId = typeof body.notificationId === 'string' ? body.notificationId : null;
      const explicitAnnouncementId =
        typeof body.announcementId === 'string'
          ? body.announcementId
          : rawNotificationId?.startsWith('ann:')
          ? rawNotificationId.slice(4)
          : null;
      const roomId = typeof body.roomId === 'string' ? body.roomId : null;

      if (explicitAnnouncementId) {
        await db.execute(sql`
          INSERT INTO system_announcement_reads (announcement_id, user_id)
          VALUES (${explicitAnnouncementId}, ${userId}::uuid)
          ON CONFLICT (announcement_id, user_id) DO NOTHING;
        `);
      } else if (rawNotificationId) {
        await db
          .update(chatNotifications)
          .set({ isRead: true })
          .where(
            and(
              eq(chatNotifications.id, rawNotificationId),
              eq(chatNotifications.recipientUserId, userId)
            )
          );
      } else if (roomId) {
        await db
          .update(chatNotifications)
          .set({ isRead: true })
          .where(
            and(
              eq(chatNotifications.roomId, roomId),
              eq(chatNotifications.recipientUserId, userId)
            )
          );
      } else {
        await db
          .update(chatNotifications)
          .set({ isRead: true })
          .where(eq(chatNotifications.recipientUserId, userId));

        await db.execute(sql`
          INSERT INTO system_announcement_reads (announcement_id, user_id)
          SELECT id, ${userId}::uuid FROM system_announcements WHERE is_active = TRUE
          ON CONFLICT (announcement_id, user_id) DO NOTHING;
        `);
      }

      return json({ success: true });
    }

    return errorJson('Geçersiz işlem.', 400);
  } catch (err: any) {
    console.error('[POST /api/chat/notifications] Error:', err);
    return errorJson('Bildirim işlemi yapılamadı.', 500);
  }
}

export const OPTIONS = preflight;


import 'server-only';
import { createHash } from 'node:crypto';
import { eq, sql } from 'drizzle-orm';
import { db } from '@/db/client';
import { chatRooms, sessions, systemAnnouncements } from '@/db/schema';
import { getAuthPayload, readRefreshCookie } from '@/lib/auth/session';

export async function resolveChatUserId(request: Request): Promise<string | null> {
  const payload = await getAuthPayload(request);
  if (payload?.sub) {
    return payload.sub;
  }

  const refreshToken = readRefreshCookie(request);
  if (!refreshToken) {
    return null;
  }

  try {
    const hash = createHash('sha256').update(refreshToken).digest('hex');
    const [row] = await db.select().from(sessions).where(eq(sessions.refreshTokenHash, hash));
    if (!row || row.expiresAt.getTime() < Date.now()) {
      return null;
    }
    if (row.revokedAt) {
      const revokedSecsAgo = (Date.now() - row.revokedAt.getTime()) / 1000;
      if (revokedSecsAgo > 60) {
        return null;
      }
    }
    return row.userId;
  } catch {
    return null;
  }
}

export interface SeedRoom {
  id: string;
  title: string;
  subtitle: string;
  description: string;
  icon: string;
  colorHex: string;
  sortOrder: number;
  minLevel: number;
}

export const CHAT_ROLE_LEVELS: Record<string, number> = {
  free: 0,
  seeker: 0,
  apprentice: 1,
  journeyman: 2,
  master: 3,
  admin: 999,
};

export function getChatRoleLevel(role: string | null | undefined): number {
  if (!role) return 0;
  return CHAT_ROLE_LEVELS[role] ?? 0;
}

export const MIN_LEVEL_LABELS: Record<number, string> = {
  1: '1. Derece (Çıraklık)',
  2: '2. Derece (Kalfalık)',
  3: '3. Derece (Üstatlık)',
};

export const DEFAULT_CHAT_ROOMS: SeedRoom[] = [
  {
    id: 'genel-meydan',
    title: 'Genel Meydan',
    subtitle: 'Tanışma & Günlük Paylaşımlar',
    description: '7Layers yolcularının tanışma, selamlaşma ve günlük ruhsal deneyimlerini paylaştığı ortak meclis.',
    icon: '🏛️',
    colorHex: '#D4AF37',
    sortOrder: 1,
    minLevel: 0,
  },
  {
    id: 'kabala',
    title: 'Kabala & Hayat Ağacı',
    subtitle: '10 Sefirot, 4 Alem & Zohar',
    description: 'Hayat Ağacı küreleri (Sefirot), 22 İbrani harfi, 4 Kabalistik alem ve Zohar öğretileri üzerine derin tartışmalar.',
    icon: '🌳',
    colorHex: '#A855F7',
    sortOrder: 2,
    minLevel: 0,
  },
  {
    id: 'sembolizm',
    title: 'Sembolizm & Arketipler',
    subtitle: 'Kadim Semboller, Rüyalar & Okült Tarih',
    description: 'Kutsal geometri, hermetik semboller, mitolojik arketipler ve rüya sembolizmi çözümlemeleri.',
    icon: '👁️',
    colorHex: '#F59E0B',
    sortOrder: 3,
    minLevel: 0,
  },
  {
    id: 'astroloji',
    title: 'Astroloji & Gökyüzü Meclisi',
    subtitle: 'Doğum Haritası, Transitler & Tutulmalar',
    description: 'Anlık gökyüzü açıları, yeniay/dolunay portalları, tutulmalar ve ezoterik doğum haritası paylaşımları.',
    icon: '🪐',
    colorHex: '#0EA5E9',
    sortOrder: 4,
    minLevel: 0,
  },
  {
    id: 'human-design',
    title: 'Human Design & I-Ching',
    subtitle: 'Tip, Strateji, Otorite & 64 Kapı',
    description: 'Jeneratör, Projektör, Manifestör, Reflektör deneyimleri, enkarnasyon haçları ve Rave I-Ching kapıları.',
    icon: '🧬',
    colorHex: '#10B981',
    sortOrder: 5,
    minLevel: 0,
  },
  {
    id: 'numeroloji',
    title: 'Numeroloji & Fonetik',
    subtitle: 'İsim Analizi, Sayı Sekansları & Titreşim',
    description: 'Pisagor ve Keldani numerolojisi, isimlerin fonetik çakra rezonansı ve tekrarlayan sayı sekansları.',
    icon: '🔢',
    colorHex: '#EC4899',
    sortOrder: 6,
    minLevel: 0,
  },
  {
    id: 'tarot-rune',
    title: 'Tarot, Runeler & Kehanet',
    subtitle: 'Büyük Arkana, 36 Dekan & 24 Elder Futhark',
    description: 'Tarot arketipleri, Golden Dawn 36 dekan sistemi, 24 Elder Futhark runesi ve kadim sembolik açılımlar.',
    icon: '🃏',
    colorHex: '#C084FC',
    sortOrder: 7,
    minLevel: 0,
  },
  {
    id: 'cakra-sifa',
    title: '7 Çakra & Ruhsal Şifa',
    subtitle: 'Meditasyon, Nefes, Frekans & Schumann',
    description: '7 enerji merkezi, nefes teknikleri, Solfeggio frekansları, Schumann rezonansı ve ruhsal şifa pratikleri.',
    icon: '⚡',
    colorHex: '#6366F1',
    sortOrder: 8,
    minLevel: 0,
  },
  {
    id: 'loca-ciraklik',
    title: 'Çıraklık Locası & Okuma Meclisi',
    subtitle: '1. Derece Özel • Kitap Tefekkürü',
    description: 'Çıraklık (1. Derece) yolcularına özel meclis: Leadbeater (Çakralar), Barbara Brennan (Işığın Elleri), Louise Hay, Huangdi Neijing ve 1. Derece dersleri üzerine tefekkür.',
    icon: '🕯️',
    colorHex: '#F59E0B',
    sortOrder: 9,
    minLevel: 1,
  },
  {
    id: 'loca-kalfalik',
    title: 'Kalfalık Locası & Okuma Meclisi',
    subtitle: '2. Derece Özel • Kitap Tefekkürü',
    description: 'Kalfalık (2. Derece) yolcularına özel meclis: Dion Fortune (Mistik Kabala), Robert Lawlor (Kutsal Geometri), Alice Bailey, Edred Thorsson, Meher Baba (Söylevler) ve 2. Derece dersleri üzerine derin sohbetler.',
    icon: '🔱',
    colorHex: '#38BDF8',
    sortOrder: 10,
    minLevel: 2,
  },
  {
    id: 'loca-ustalik',
    title: 'Üstatlık Locası & Yüksek Tefekkür',
    subtitle: '3. Derece Özel • İleri Kaynaklar',
    description: 'Üstatlık (3. Derece) yolcularına özel kapalı meclis: Kybalion, Zohar, Sefer Yetzirah, Altın Şafak, Ra Uru Hu, Meher Baba (Tanrı Konuşur & Hiçlik ve Her Şey), Bilgi Kitabı (Vedia Bülent Çorak) ve 3. Derece sentezi.',
    icon: '👑',
    colorHex: '#D4AF37',
    sortOrder: 11,
    minLevel: 3,
  },
];

export interface SeedAnnouncement {
  id: string;
  title: string;
  summary: string;
  body: string;
  icon: string;
  isActive: boolean;
}

export const DEFAULT_SYSTEM_ANNOUNCEMENTS: SeedAnnouncement[] = [
  {
    id: 'engine-precision-2026-12',
    title: 'Analiz Motoru Hassasiyet & Kaynak Şeffaflığı Güncellemesi',
    summary:
      'Üst Benlik Sembol Analizi ve Numeroloji motorlarımız gerçek astronomik verilere ve klasik kaynak standartlarına göre güncellendi.',
    body: [
      '7Layers hesaplama motorlarını klasik literatüre ve gerçek astronomik verilere tam uyumlu hale getirmek için güncelledik. Önceki sorgularınızla küçük farklılıklar görürseniz sebebi bu hassasiyet iyileştirmeleridir:',
      '• Astronomik Keldani Doğum Saati: Doğum saati nöbetçi gezegeni artık sabit 06:00 varsayımı yerine, doğum tarihiniz ve şehrinizin gerçek gün doğumu ve gün batımı saatlerine göre 12 gündüz / 12 gece mevsimsel saatiyle hesaplanıyor.',
      '• Klasik Pisagor Standardizasyonu: Karmik Borç (13/4, 14/5, 16/7, 19/1) ve Kişilik Üstat Sayıları (11, 22, 33) klasik Batı numerolojisinin standart kurallarına göre hizalandı; her kodun altında hesaplama formülü ve kaynak türü (Kadim Kaynak / 20. yy Klasik / Modern Sentez) açıkça gösteriliyor.',
      '• Simülatör & Matris İyileştirmeleri: Doğum Matrisi Sınır Alanı (Lo Shu / Pisagor Karesi) terminolojisi netleştirildi, Yaşam Yolu / Kişisel Yıl hesaplama adımları ve Ek İsim Simülatörü skorlaması daha tutarlı hale getirildi.',
      '• Platform Notu: Bu güncelleme şu an 7Layers Web (7layers.tr) üzerinde aktiftir; Mobil uygulamada ise sıradaki mağaza sürümüyle birlikte devreye alınacaktır.',
    ].join('\n\n'),
    icon: '✨',
    isActive: true,
  },
];

let isInitialized = false;

export async function ensureChatReady(runCommunityEngine = true) {
  if (isInitialized) {
    if (runCommunityEngine) {
      try {
        const { ensureCommunitySeededAndActive } = await import('./communitySeed');
        await ensureCommunitySeededAndActive();
      } catch {
        // ignore
      }
    }
    return;
  }
  try {
    await db.execute(sql`
      CREATE TABLE IF NOT EXISTS chat_rooms (
        id TEXT PRIMARY KEY,
        title TEXT NOT NULL,
        subtitle TEXT NOT NULL,
        description TEXT NOT NULL,
        icon TEXT NOT NULL,
        color_hex TEXT NOT NULL DEFAULT '#D4AF37',
        sort_order INTEGER NOT NULL DEFAULT 0,
        min_level INTEGER NOT NULL DEFAULT 0,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );
    `);

    await db.execute(sql`
      ALTER TABLE chat_rooms
      ADD COLUMN IF NOT EXISTS min_level INTEGER NOT NULL DEFAULT 0;
    `);

    await db.execute(sql`
      CREATE TABLE IF NOT EXISTS chat_profiles (
        user_id UUID PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
        nickname TEXT,
        expo_push_token TEXT,
        is_muted BOOLEAN NOT NULL DEFAULT FALSE,
        updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );
    `);

    await db.execute(sql`
      ALTER TABLE chat_profiles
      ADD COLUMN IF NOT EXISTS expo_push_token TEXT;
    `);

    await db.execute(sql`
      CREATE TABLE IF NOT EXISTS chat_messages (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        room_id TEXT NOT NULL REFERENCES chat_rooms(id) ON DELETE CASCADE,
        user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        content TEXT NOT NULL,
        reply_to_id UUID,
        reply_preview_name TEXT,
        reply_preview_text TEXT,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );
    `);

    await db.execute(sql`
      CREATE INDEX IF NOT EXISTS idx_chat_messages_room_created
      ON chat_messages (room_id, created_at DESC);
    `);

    await db.execute(sql`
      CREATE TABLE IF NOT EXISTS chat_notifications (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        recipient_user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        sender_user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        sender_name TEXT NOT NULL,
        room_id TEXT NOT NULL REFERENCES chat_rooms(id) ON DELETE CASCADE,
        room_title TEXT NOT NULL,
        room_icon TEXT NOT NULL DEFAULT '💬',
        message_id UUID NOT NULL,
        message_preview TEXT NOT NULL,
        is_read BOOLEAN NOT NULL DEFAULT FALSE,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );
    `);

    await db.execute(sql`
      CREATE INDEX IF NOT EXISTS idx_chat_notifications_recipient
      ON chat_notifications (recipient_user_id, is_read, created_at DESC);
    `);

    await db.execute(sql`
      CREATE TABLE IF NOT EXISTS system_announcements (
        id TEXT PRIMARY KEY,
        title TEXT NOT NULL,
        summary TEXT NOT NULL,
        body TEXT NOT NULL,
        icon TEXT NOT NULL DEFAULT '✨',
        is_active BOOLEAN NOT NULL DEFAULT TRUE,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );
    `);

    await db.execute(sql`
      CREATE TABLE IF NOT EXISTS system_announcement_reads (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        announcement_id TEXT NOT NULL REFERENCES system_announcements(id) ON DELETE CASCADE,
        user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        read_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        UNIQUE (announcement_id, user_id)
      );
    `);

    await db.execute(sql`
      CREATE INDEX IF NOT EXISTS idx_system_announcement_reads_user
      ON system_announcement_reads (user_id, announcement_id);
    `);

    for (const room of DEFAULT_CHAT_ROOMS) {
      await db
        .insert(chatRooms)
        .values(room)
        .onConflictDoUpdate({
          target: chatRooms.id,
          set: {
            title: room.title,
            subtitle: room.subtitle,
            description: room.description,
            icon: room.icon,
            colorHex: room.colorHex,
            sortOrder: room.sortOrder,
            minLevel: room.minLevel,
          },
        });
    }

    for (const ann of DEFAULT_SYSTEM_ANNOUNCEMENTS) {
      await db
        .insert(systemAnnouncements)
        .values(ann)
        .onConflictDoUpdate({
          target: systemAnnouncements.id,
          set: {
            title: ann.title,
            summary: ann.summary,
            body: ann.body,
            icon: ann.icon,
            isActive: ann.isActive,
          },
        });
    }

    isInitialized = true;
    if (runCommunityEngine) {
      const { ensureCommunitySeededAndActive } = await import('./communitySeed');
      await ensureCommunitySeededAndActive();
    } else {
      void import('./communitySeed').then(({ ensureCommunitySeededAndActive }) =>
        ensureCommunitySeededAndActive().catch(() => {})
      );
    }
  } catch (err) {
    console.error('[ensureChatReady] Error:', err);
  }
}

export async function sendExpoPushNotification(
  expoPushToken: string | null | undefined,
  title: string,
  body: string,
  data?: Record<string, any>
) {
  if (!expoPushToken || !expoPushToken.startsWith('ExponentPushToken[')) return;
  try {
    await fetch('https://exp.host/--/api/v2/push/send', {
      method: 'POST',
      headers: {
        Accept: 'application/json',
        'Accept-encoding': 'gzip, deflate',
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        to: expoPushToken,
        sound: 'default',
        title,
        body,
        data: data || {},
      }),
    });
  } catch (err) {
    console.warn('[sendExpoPushNotification] Failed:', err);
  }
}

export function formatSafeDisplayName(
  fullName: string | null | undefined,
  email: string | null | undefined,
  nickname: string | null | undefined
): string {
  if (nickname && nickname.trim().length >= 2) {
    return nickname.trim();
  }
  if (fullName && fullName.trim().length > 0) {
    const parts = fullName.trim().split(/\s+/);
    const first = parts[0].charAt(0).toUpperCase() + parts[0].slice(1);
    if (parts.length > 1) {
      const lastInitial = parts[parts.length - 1].charAt(0).toUpperCase();
      return `${first} ${lastInitial}.`;
    }
    return first;
  }
  if (email) {
    const prefix = email.split('@')[0] || 'Yolcu';
    const clean = prefix.replace(/[^a-zA-Z0-9ğüşöçıİĞÜŞÖÇ]/g, '');
    if (clean.length >= 3) {
      return clean.slice(0, 3).charAt(0).toUpperCase() + clean.slice(1, 3) + '***';
    }
  }
  return 'Kadim Yolcu';
}

export const ROLE_TITLES: Record<string, string> = {
  free: 'Arayışta',
  apprentice: 'Çırak',
  journeyman: 'Kalfa',
  master: 'Üstad',
  admin: 'Kurucu & Rehber',
};

const BLOCKED_WORDS = [
  'amk', 'aq', 'sikik', 'sikeyim', 'siktir', 'orospu', 'piç', 'yavşak', 'götveren', 'ibne', 'kahpe'
];

const URL_REGEX = /(https?:\/\/[^\s]+)|(www\.[^\s]+)|(\b[a-z0-9-]+\.(com|net|org|tr|io|me|gg|xyz|ru|bet|casino)\b)/i;

export function validateChatMessageContent(raw: string): { valid: boolean; cleaned?: string; error?: string } {
  if (!raw || typeof raw !== 'string') {
    return { valid: false, error: 'Mesaj içeriği boş olamaz.' };
  }
  const trimmed = raw.trim().replace(/\s{3,}/g, '  ');
  if (trimmed.length < 1) {
    return { valid: false, error: 'Lütfen bir mesaj yazın.' };
  }
  if (trimmed.length > 500) {
    return { valid: false, error: 'Mesajınız en fazla 500 karakter olabilir.' };
  }
  if (URL_REGEX.test(trimmed)) {
    return { valid: false, error: 'Güvenlik gereği sohbet odalarında dış bağlantı (link) paylaşılamaz.' };
  }
  const lower = trimmed.toLocaleLowerCase('tr-TR');
  for (const word of BLOCKED_WORDS) {
    const regex = new RegExp(`(^|\\s|[^a-zA-ZğüşöçıİĞÜŞÖÇ])${word}($|\\s|[^a-zA-ZğüşöçıİĞÜŞÖÇ])`, 'i');
    if (regex.test(lower)) {
      return { valid: false, error: 'Lütfen meclis adabına uygun bir dil kullanınız.' };
    }
  }
  return { valid: true, cleaned: trimmed };
}

export function validateNickname(raw: string): { valid: boolean; cleaned?: string; error?: string } {
  if (!raw || typeof raw !== 'string') {
    return { valid: true, cleaned: '' }; // Empty clears nickname back to masked name
  }
  const trimmed = raw.trim();
  if (trimmed.length === 0) {
    return { valid: true, cleaned: '' };
  }
  if (trimmed.length < 3 || trimmed.length > 22) {
    return { valid: false, error: 'Rumuz 3 ile 22 karakter arasında olmalıdır.' };
  }
  if (!/^[a-zA-Z0-9ğüşöçıİĞÜŞÖÇ_.\-\s]+$/.test(trimmed)) {
    return { valid: false, error: 'Rumuz yalnızca harf, rakam, boşluk ve (_ - .) içerebilir.' };
  }
  const lower = trimmed.toLocaleLowerCase('tr-TR');
  if (lower.includes('admin') || lower.includes('kurucu') || lower.includes('7layers') || lower.includes('yönetici')) {
    return { valid: false, error: 'Bu rumuz sistem yöneticilerine ayrılmıştır.' };
  }
  for (const word of BLOCKED_WORDS) {
    if (lower.includes(word)) {
      return { valid: false, error: 'Lütfen uygun bir rumuz seçiniz.' };
    }
  }
  return { valid: true, cleaned: trimmed };
}

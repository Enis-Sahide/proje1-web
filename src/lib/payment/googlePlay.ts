import 'server-only';
import crypto from 'crypto';
import { and, desc, eq } from 'drizzle-orm';
import { sql } from 'drizzle-orm';
import { db } from '@/db/client';
import {
  googlePlayPurchases,
  googlePlaySettings,
  guestOrders,
  posTransactions,
  profiles,
  reportProducts,
  userProgress,
  users,
} from '@/db/schema';
import { ADMIN_EMAIL, deriveRole, ROLE_LEVELS } from '@/lib/auth/roles';
import { ENTRY_EXAMS, levelExamIds } from '@/lib/levels';
import { ensureDailyGuideProductsSeeded } from './settings';

export const DEFAULT_ANDROID_PACKAGE_NAME = 'com.enissahide.esk7layers';

export type GooglePlayProductKind = 'inapp' | 'subs';

export interface GooglePlayCatalogItem {
  /** Google Play Console Product ID / Subscription ID (yalnızca küçük harf, rakam ve alt çizgi) */
  sku: string;
  /** 'inapp' = Tek seferlik süreli/tüketilebilir ürün | 'subs' = İptal edilene kadar otomatik yenilenen abonelik */
  kind: GooglePlayProductKind;
  /** Aboneliklerde önerilen Base Plan ID */
  basePlanId?: string;
  /** Dahili hedef: reportProducts.id veya 'role:apprentice' | 'role:journeyman' | 'role:master' */
  internalTarget: string;
  /** Analiz tipi (inapp ürünlerde guest_orders.analysis_type) */
  analysisType?: string;
  /** Seviye aboneliklerinde atanacak kullanıcı rolü */
  membershipRole?: 'apprentice' | 'journeyman' | 'master';
  /** Türkçe ürün başlığı */
  title: string;
  /** Kısa açıklama */
  subtitle: string;
  /** Varsayılan liste/lansman fiyatı (TL) — Play Store canlı fiyatı cihazda ayrıca sorgulanır */
  defaultPriceTry: number;
  /** Erişim süresi etiketi */
  durationLabel: string;
}

export const GOOGLE_PLAY_CATALOG: GooglePlayCatalogItem[] = [
  // ─── 1. GÜNLÜK MEDİTASYON REHBERİ (TEK SEFERLİK SÜRELİ ALIM — OTOMATİK YENİLENMEZ) ───
  {
    sku: 'gp_daily_guide_1m',
    kind: 'inapp',
    internalTarget: 'daily-guide-1m',
    analysisType: 'daily-guide-1m',
    title: 'Günlük Meditasyon Rehberi (30 Gün)',
    subtitle: '1 Aylık Kurucu Lansman • Otomatik yenilenmez',
    defaultPriceTry: 369,
    durationLabel: '30 Gün Erişim',
  },
  {
    sku: 'gp_daily_guide_3m',
    kind: 'inapp',
    internalTarget: 'daily-guide-3m',
    analysisType: 'daily-guide-3m',
    title: 'Günlük Meditasyon Rehberi (90 Gün)',
    subtitle: '3 Aylık Mevsimlik Paket • Otomatik yenilenmez',
    defaultPriceTry: 1050,
    durationLabel: '90 Gün Erişim',
  },
  {
    sku: 'gp_daily_guide_12m',
    kind: 'inapp',
    internalTarget: 'daily-guide-12m',
    analysisType: 'daily-guide-12m',
    title: 'Günlük Meditasyon Rehberi (365 Gün)',
    subtitle: 'Yıllık 4 Âlem Takvimi • Otomatik yenilenmez',
    defaultPriceTry: 2999,
    durationLabel: '365 Gün Erişim',
  },

  // ─── 2. TEKİL ANALİZLER (24 SAAT BOYUNCA SINIRSIZ SORGULAMA — TEK SEFERLİK ALIM) ───
  {
    sku: 'gp_analysis_symbol_codes',
    kind: 'inapp',
    internalTarget: 'symbol-codes',
    analysisType: 'symbol-codes',
    title: 'Üst Benlik Sembol & Mesaj Rehberi',
    subtitle: '24 saat boyunca sınırsız sorgulama • Otomatik yenilenmez',
    defaultPriceTry: 333,
    durationLabel: '24 Saat Sınırsız',
  },
  {
    sku: 'gp_analysis_tarot_arcana',
    kind: 'inapp',
    internalTarget: 'tarot-arcana',
    analysisType: 'tarot-arcana',
    title: 'Tarot Doğum & Yaşam Arkanası Analizi',
    subtitle: '24 saat boyunca sınırsız sorgulama • Otomatik yenilenmez',
    defaultPriceTry: 333,
    durationLabel: '24 Saat Sınırsız',
  },
  {
    sku: 'gp_analysis_rune_talisman',
    kind: 'inapp',
    internalTarget: 'rune-talisman',
    analysisType: 'rune-talisman',
    title: 'Kişisel Rune & Tılsım (Bindrune) Analizi',
    subtitle: '24 saat boyunca sınırsız sorgulama • Otomatik yenilenmez',
    defaultPriceTry: 333,
    durationLabel: '24 Saat Sınırsız',
  },
  {
    sku: 'gp_analysis_temperament_palmistry',
    kind: 'inapp',
    internalTarget: 'temperament-palmistry',
    analysisType: 'temperament-palmistry',
    title: 'Beden Mizacı & Kadim El Analizi',
    subtitle: '24 saat boyunca sınırsız sorgulama • Otomatik yenilenmez',
    defaultPriceTry: 333,
    durationLabel: '24 Saat Sınırsız',
  },
  {
    sku: 'gp_analysis_astrology',
    kind: 'inapp',
    internalTarget: 'astrology',
    analysisType: 'astrology',
    title: 'Doğum Haritası Kapsamlı Analizi',
    subtitle: '24 saat boyunca sınırsız sorgulama • Otomatik yenilenmez',
    defaultPriceTry: 444,
    durationLabel: '24 Saat Sınırsız',
  },
  {
    sku: 'gp_analysis_career',
    kind: 'inapp',
    internalTarget: 'career',
    analysisType: 'career',
    title: 'Mesleki Yatkınlık & Kariyer Analizi',
    subtitle: '24 saat boyunca sınırsız sorgulama • Otomatik yenilenmez',
    defaultPriceTry: 444,
    durationLabel: '24 Saat Sınırsız',
  },
  {
    sku: 'gp_analysis_numerology',
    kind: 'inapp',
    internalTarget: 'numerology',
    analysisType: 'numerology',
    title: 'Numeroloji & Çakra Kapsamlı Analizi',
    subtitle: '24 saat boyunca sınırsız sorgulama • Otomatik yenilenmez',
    defaultPriceTry: 444,
    durationLabel: '24 Saat Sınırsız',
  },
  {
    sku: 'gp_analysis_human_design',
    kind: 'inapp',
    internalTarget: 'human-design',
    analysisType: 'human-design',
    title: 'Human Design Kapsamlı Yaşam Rehberi',
    subtitle: '24 saat boyunca sınırsız sorgulama • Otomatik yenilenmez',
    defaultPriceTry: 555,
    durationLabel: '24 Saat Sınırsız',
  },
  {
    sku: 'gp_analysis_synastry',
    kind: 'inapp',
    internalTarget: 'synastry',
    analysisType: 'synastry',
    title: 'İlişki & Ruhsal Kontrat (Sinastri) Analizi',
    subtitle: '24 saat boyunca sınırsız çift uyumu sorgulaması • Otomatik yenilenmez',
    defaultPriceTry: 777,
    durationLabel: '24 Saat Sınırsız',
  },
  {
    sku: 'gp_analysis_incarnation',
    kind: 'inapp',
    internalTarget: 'incarnation',
    analysisType: 'incarnation',
    title: 'Karmik & Enkarnasyon Analizi',
    subtitle: '24 saat boyunca sınırsız sorgulama • Otomatik yenilenmez',
    defaultPriceTry: 888,
    durationLabel: '24 Saat Sınırsız',
  },
  {
    sku: 'gp_analysis_kabbalah',
    kind: 'inapp',
    internalTarget: 'kabbalah',
    analysisType: 'kabbalah',
    title: 'Kabalistik 4 Âlem Harita Analizi',
    subtitle: '24 saat boyunca sınırsız sorgulama • Otomatik yenilenmez',
    defaultPriceTry: 999,
    durationLabel: '24 Saat Sınırsız',
  },
  {
    sku: 'gp_analysis_cosmic_matrix',
    kind: 'inapp',
    internalTarget: 'cosmic-matrix',
    analysisType: 'cosmic-matrix',
    title: '7Layers Kozmik Matris Sentezi',
    subtitle: '24 saat boyunca sınırsız sorgulama • Otomatik yenilenmez',
    defaultPriceTry: 1111,
    durationLabel: '24 Saat Sınırsız',
  },

  // ─── 3. SEVİYE ÜYELİKLERİ (İPTAL EDİLENE KADAR AYLIK OTOMATİK YENİLENEN ABONELİK) ───
  {
    sku: 'gp_sub_apprentice_monthly',
    kind: 'subs',
    basePlanId: 'monthly',
    internalTarget: 'role:apprentice',
    membershipRole: 'apprentice',
    title: 'Çırak Seviyesi Üyeliği',
    subtitle: '1. Derece yazılı & sesli dersler, Çıraklık sınavları ve Çıraklık locası • Aylık abonelik',
    defaultPriceTry: 396,
    durationLabel: 'Aylık Otomatik Yenilenir',
  },
  {
    sku: 'gp_sub_journeyman_monthly',
    kind: 'subs',
    basePlanId: 'monthly',
    internalTarget: 'role:journeyman',
    membershipRole: 'journeyman',
    title: 'Kalfa Seviyesi Üyeliği',
    subtitle: '1. ve 2. Derece dersler, Tummo nefes pratiği ve Kalfalık locası • Aylık abonelik',
    defaultPriceTry: 639,
    durationLabel: 'Aylık Otomatik Yenilenir',
  },
  {
    sku: 'gp_sub_master_monthly',
    kind: 'subs',
    basePlanId: 'monthly',
    internalTarget: 'role:master',
    membershipRole: 'master',
    title: 'Usta Seviyesi (VIP) Üyeliği',
    subtitle: 'Günlük Meditasyon Rehberi, tüm kapsamlı analizler, 3. Derece dersler ve Ustalık locası dahil • Aylık abonelik',
    defaultPriceTry: 999,
    durationLabel: 'Aylık Otomatik Yenilenir',
  },
];

export function getCatalogItemBySku(sku: string): GooglePlayCatalogItem | null {
  const clean = (sku || '').trim().toLowerCase();
  return GOOGLE_PLAY_CATALOG.find((item) => item.sku === clean) ?? null;
}

export function getCatalogItemByInternalTarget(target: string): GooglePlayCatalogItem | null {
  const clean = (target || '').trim().toLowerCase();
  return (
    GOOGLE_PLAY_CATALOG.find(
      (item) => item.internalTarget === clean || item.analysisType === clean
    ) ?? null
  );
}

let tablesEnsured = false;

export async function ensureGooglePlayTables(): Promise<void> {
  if (tablesEnsured) return;
  try {
    await db.execute(sql`
      CREATE TABLE IF NOT EXISTS "google_play_settings" (
        "provider" text PRIMARY KEY DEFAULT 'google_play' NOT NULL,
        "is_active" boolean DEFAULT true NOT NULL,
        "package_name" text DEFAULT 'com.enissahide.esk7layers' NOT NULL,
        "service_account_email" text,
        "service_account_json" text,
        "rtdn_shared_secret" text,
        "last_tested_at" timestamp with time zone,
        "last_test_result" boolean,
        "updated_at" timestamp with time zone DEFAULT now() NOT NULL
      )
    `);

    await db.execute(sql`
      CREATE TABLE IF NOT EXISTS "google_play_purchases" (
        "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
        "purchase_token" text UNIQUE NOT NULL,
        "order_id" text,
        "user_id" uuid REFERENCES "users"("id") ON DELETE SET NULL,
        "user_email" text NOT NULL,
        "sku" text NOT NULL,
        "product_kind" text NOT NULL,
        "internal_target" text NOT NULL,
        "status" text DEFAULT 'active' NOT NULL,
        "auto_renewing" boolean DEFAULT false NOT NULL,
        "acknowledged" boolean DEFAULT false NOT NULL,
        "consumed" boolean DEFAULT false NOT NULL,
        "expiry_time" timestamp with time zone,
        "amount_try" numeric DEFAULT '0' NOT NULL,
        "guest_order_id" text,
        "raw_payload" jsonb,
        "last_checked_at" timestamp with time zone DEFAULT now() NOT NULL,
        "created_at" timestamp with time zone DEFAULT now() NOT NULL,
        "updated_at" timestamp with time zone DEFAULT now() NOT NULL
      )
    `);

    await db.execute(sql`
      CREATE INDEX IF NOT EXISTS "google_play_purchases_user_idx"
      ON "google_play_purchases" ("user_id", "status")
    `);

    tablesEnsured = true;
  } catch (err) {
    console.error('[google-play] ensureGooglePlayTables error:', err);
  }
}

interface ServiceAccountCredentials {
  client_email: string;
  private_key: string;
  token_uri?: string;
}

export async function getGooglePlaySettingsRow() {
  await ensureGooglePlayTables();
  const [row] = await db
    .select()
    .from(googlePlaySettings)
    .where(eq(googlePlaySettings.provider, 'google_play'));
  if (row) return row;

  const [created] = await db
    .insert(googlePlaySettings)
    .values({
      provider: 'google_play',
      isActive: true,
      packageName: process.env.GOOGLE_PLAY_PACKAGE_NAME || DEFAULT_ANDROID_PACKAGE_NAME,
    })
    .returning();
  return created;
}

function parseServiceAccountJson(raw: string | null | undefined): ServiceAccountCredentials | null {
  if (!raw || !raw.trim()) return null;
  try {
    const trimmed = raw.trim();
    const decoded = trimmed.startsWith('{')
      ? trimmed
      : Buffer.from(trimmed, 'base64').toString('utf8');
    const parsed = JSON.parse(decoded);
    if (parsed?.client_email && parsed?.private_key) {
      return {
        client_email: String(parsed.client_email),
        private_key: String(parsed.private_key).replace(/\\n/g, '\n'),
        token_uri: parsed.token_uri ? String(parsed.token_uri) : 'https://oauth2.googleapis.com/token',
      };
    }
  } catch (err) {
    console.error('[google-play] Failed to parse service account JSON:', err);
  }
  return null;
}

async function resolveGooglePlayConfig(): Promise<{
  isActive: boolean;
  packageName: string;
  credentials: ServiceAccountCredentials;
}> {
  const settings = await getGooglePlaySettingsRow();
  const packageName =
    settings?.packageName?.trim() ||
    process.env.GOOGLE_PLAY_PACKAGE_NAME?.trim() ||
    DEFAULT_ANDROID_PACKAGE_NAME;

  const creds =
    parseServiceAccountJson(settings?.serviceAccountJson) ||
    parseServiceAccountJson(process.env.GOOGLE_PLAY_SERVICE_ACCOUNT_JSON);

  if (!creds) {
    throw new Error(
      'Google Play Service Account JSON anahtarı henüz tanımlanmamış. Admin → Ödeme Ayarları ekranından veya GOOGLE_PLAY_SERVICE_ACCOUNT_JSON ortam değişkeninden ekleyebilirsiniz.'
    );
  }

  return {
    isActive: settings?.isActive ?? true,
    packageName,
    credentials: creds,
  };
}

let cachedAccessToken: { token: string; expiresAtMs: number; clientEmail: string } | null = null;

function base64UrlEncode(input: Buffer | string): string {
  const buf = typeof input === 'string' ? Buffer.from(input, 'utf8') : input;
  return buf.toString('base64').replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '');
}

async function getGooglePlayAccessToken(creds: ServiceAccountCredentials): Promise<string> {
  const nowMs = Date.now();
  if (
    cachedAccessToken &&
    cachedAccessToken.clientEmail === creds.client_email &&
    cachedAccessToken.expiresAtMs > nowMs + 120_000
  ) {
    return cachedAccessToken.token;
  }

  const iat = Math.floor(nowMs / 1000);
  const exp = iat + 3600;
  const tokenUri = creds.token_uri || 'https://oauth2.googleapis.com/token';

  const header = base64UrlEncode(JSON.stringify({ alg: 'RS256', typ: 'JWT' }));
  const claimSet = base64UrlEncode(
    JSON.stringify({
      iss: creds.client_email,
      scope: 'https://www.googleapis.com/auth/androidpublisher',
      aud: tokenUri,
      iat,
      exp,
    })
  );

  const unsignedJwt = `${header}.${claimSet}`;
  const signer = crypto.createSign('RSA-SHA256');
  signer.update(unsignedJwt);
  signer.end();
  const signature = base64UrlEncode(signer.sign(creds.private_key));
  const assertion = `${unsignedJwt}.${signature}`;

  const res = await fetch(tokenUri, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer',
      assertion,
    }).toString(),
  });

  const data: any = await res.json().catch(() => ({}));
  if (!res.ok || !data?.access_token) {
    throw new Error(
      `Google OAuth2 erişim anahtarı alınamadı (${res.status}): ${data?.error_description || data?.error || 'Bilinmeyen hata'}`
    );
  }

  cachedAccessToken = {
    token: String(data.access_token),
    expiresAtMs: nowMs + Number(data.expires_in || 3600) * 1000,
    clientEmail: creds.client_email,
  };

  return cachedAccessToken.token;
}

export async function testGooglePlayConnection(): Promise<{
  ok: boolean;
  packageName: string;
  serviceAccountEmail: string;
  message: string;
}> {
  await ensureGooglePlayTables();
  const { packageName, credentials } = await resolveGooglePlayConfig();
  const token = await getGooglePlayAccessToken(credentials);

  // Yetki kontrolü: yeni Google Play Monetization Publishing API (oneTimeProducts + subscriptions)
  const baseAppUrl = `https://androidpublisher.googleapis.com/androidpublisher/v3/applications/${encodeURIComponent(
    packageName
  )}`;
  const res = await fetch(`${baseAppUrl}/oneTimeProducts?pageSize=1`, {
    headers: { Authorization: `Bearer ${token}` },
  });

  const body: any = await res.json().catch(() => ({}));
  const ok = res.ok;

  await db
    .update(googlePlaySettings)
    .set({
      lastTestedAt: new Date(),
      lastTestResult: ok,
      serviceAccountEmail: credentials.client_email,
      updatedAt: new Date(),
    })
    .where(eq(googlePlaySettings.provider, 'google_play'));

  if (!ok) {
    const apiMsg = body?.error?.message || `HTTP ${res.status}`;
    throw new Error(`Google Play Developer API erişim hatası: ${apiMsg}`);
  }

  return {
    ok: true,
    packageName,
    serviceAccountEmail: credentials.client_email,
    message: 'Google Play Developer API bağlantısı başarıyla doğrulandı.',
  };
}

const ENGLISH_LISTING_META: Record<
  string,
  { title: string; description: string; benefits?: string[] }
> = {
  gp_daily_guide_1m: {
    title: 'Daily Meditation Guide (30 Days)',
    description:
      '30-day personalized cosmic meditation, planetary hours, frequency & chakra alignment guide. One-time purchase.',
  },
  gp_daily_guide_3m: {
    title: 'Daily Meditation Guide (90 Days)',
    description:
      '90-day seasonal personalized cosmic meditation, planetary hours & frequency guide. One-time purchase.',
  },
  gp_daily_guide_12m: {
    title: 'Daily Meditation Guide (365 Days)',
    description:
      'Full-year 4 Worlds cosmic meditation, planetary hours & sacred calendar guide. One-time purchase.',
  },
  gp_analysis_symbol_codes: {
    title: 'Higher Self Symbol & Message Guide',
    description:
      '24-hour unlimited 4 ancient power animals, 6 personal synchronicity number codes & planetary hour guardian.',
  },
  gp_analysis_tarot_arcana: {
    title: 'Tarot Birth & Life Arcana Analysis',
    description:
      '24-hour unlimited 22 Major Arcana Personality, Soul, Shadow Teacher, Name & 3-Year Trilogy analysis.',
  },
  gp_analysis_rune_talisman: {
    title: 'Personal Rune & Bindrune Talisman Analysis',
    description:
      '24-hour unlimited Elder Futhark Solar, Lunar & Ascendant runes, 3 Aett balance & 6 vector Bindrunes.',
  },
  gp_analysis_temperament_palmistry: {
    title: 'Body Temperament & Ancient Palmistry',
    description:
      '24-hour unlimited Avicenna 4 Humors temperament, 7 planetary palm mounts & natal element harmony.',
  },
  gp_analysis_synastry: {
    title: 'Relationship & Soul Contract (Synastry)',
    description:
      '24-hour unlimited Astrology, Human Design & Numerology relationship compatibility and soul contract.',
  },
  gp_analysis_astrology: {
    title: 'Comprehensive Natal Chart Analysis',
    description:
      '24-hour unlimited natal chart & esoteric astrology deep-dive analysis. One-time purchase.',
  },
  gp_analysis_career: {
    title: 'Career & Vocational Aptitude Analysis',
    description:
      '24-hour unlimited career, life purpose & vocational astrology analysis. One-time purchase.',
  },
  gp_analysis_numerology: {
    title: 'Comprehensive Numerology & Chakra Analysis',
    description:
      '24-hour unlimited Pythagorean/Chaldean numerology & chakra balance analysis. One-time purchase.',
  },
  gp_analysis_human_design: {
    title: 'Comprehensive Human Design Life Guide',
    description:
      '24-hour unlimited Human Design bodygraph, authority, profile & gates life guide. One-time purchase.',
  },
  gp_analysis_incarnation: {
    title: 'Karmic & Incarnation Analysis',
    description:
      '24-hour unlimited karmic nodes, past-life themes & incarnation cross report. One-time purchase.',
  },
  gp_analysis_kabbalah: {
    title: 'Kabbalistic 4 Worlds Chart Analysis',
    description:
      '24-hour unlimited Tree of Life 4 Worlds, Sephiroth & Tikkun soul correction analysis. One-time purchase.',
  },
  gp_analysis_cosmic_matrix: {
    title: '7Layers Cosmic Matrix Synthesis',
    description:
      '24-hour unlimited master synthesis uniting Astrology, Human Design, Kabbalah & Numerology.',
  },
  gp_sub_apprentice_monthly: {
    title: 'Apprentice Tier Membership',
    description:
      '1st Degree written & audio esoteric lessons, Apprentice initiation exams, breathwork & Apprentice Lodge.',
    benefits: [
      '1st Degree Esoteric Lessons & Audio',
      'Apprentice Initiation Exams',
      'Channel Cleansing Breathwork Labs',
      'Apprentice Wisdom Lodge Access',
    ],
  },
  gp_sub_journeyman_monthly: {
    title: 'Journeyman Tier Membership',
    description:
      '1st & 2nd Degree lessons, Tummo & Microcosmic Orbit alchemy labs, Journeyman exams & Lodge.',
    benefits: [
      '1st & 2nd Degree Esoteric Lessons',
      'Tummo & Microcosmic Orbit Labs',
      'Journeyman Initiation Exams',
      'Journeyman Wisdom Lodge Access',
    ],
  },
  gp_sub_master_monthly: {
    title: 'Master Tier (VIP) Membership',
    description:
      'Daily Meditation Guide, all comprehensive analyses, 3rd Degree lessons, 3D Merkaba labs & Master Lodge.',
    benefits: [
      'Daily Meditation Guide Included',
      'All 8 Deep Analyses Unlocked',
      '3D Merkaba & Golden Flower Labs',
      '3rd Degree Master Lessons & Lodge',
    ],
  },
};

const TURKISH_SUB_BENEFITS: Record<string, string[]> = {
  gp_sub_apprentice_monthly: [
    '1. Derece yazılı ve sesli dersler',
    'Çıraklık inisiyasyon sınavları',
    'Kanal temizliği nefes pratikleri',
    'Çıraklık Bilgelik Meydanı locası',
  ],
  gp_sub_journeyman_monthly: [
    '1. ve 2. Derece tüm kadim dersler',
    'Tummo ve Mikrokozmik Yörünge',
    'Kalfalık inisiyasyon sınavları',
    'Kalfalık Bilgelik Meydanı locası',
  ],
  gp_sub_master_monthly: [
    'Günlük Meditasyon Rehberi dahil',
    'Tüm 8 kapsamlı analiz sınırsız açık',
    '3D Merkaba ve Altın Çiçek simyası',
    '3. Derece dersler ve Ustalık locası',
  ],
};

function toPlayMoney(currencyCode: string, amount: number): {
  currencyCode: string;
  units: string;
  nanos: number;
} {
  const whole = Math.floor(amount);
  const nanos = Math.round((amount - whole) * 1_000_000_000);
  return {
    currencyCode,
    units: String(whole),
    nanos,
  };
}

export interface SyncPlayCatalogItemResult {
  sku: string;
  kind: GooglePlayProductKind;
  priceTry: number;
  status: 'activated' | 'error';
  detail?: string;
}

/**
 * GOOGLE_PLAY_CATALOG içindeki 3 aboneliği ve 10 tek seferlik ürünü
 * Google Play Monetization Publishing API v3 üzerinden otomatik oluşturur/günceller,
 * tüm dünya ülke fiyatlarını kur dönüşümüyle ayarlar (Türkiye için tam TL fiyatını sabitler)
 * ve hepsini ACTIVE (Etkin) duruma getirir.
 */
export async function syncGooglePlayCatalogToStore(): Promise<{
  packageName: string;
  syncedCount: number;
  failedCount: number;
  results: SyncPlayCatalogItemResult[];
}> {
  await ensureGooglePlayTables();
  const { packageName, credentials } = await resolveGooglePlayConfig();
  const token = await getGooglePlayAccessToken(credentials);
  const baseAppUrl = `https://androidpublisher.googleapis.com/androidpublisher/v3/applications/${encodeURIComponent(
    packageName
  )}`;

  // Aynı TL fiyatına sahip ürünler için kur dönüşümünü önbellekle
  const priceConversionCache = new Map<
    number,
    {
      regionsVersion: string;
      convertedRegionPrices: Record<string, { regionCode: string; price: any }>;
      usdPrice: any;
      eurPrice: any;
    }
  >();

  async function getConvertedPricing(retailPriceTry: number) {
    const cached = priceConversionCache.get(retailPriceTry);
    if (cached) return cached;

    // Türkiye'de %20 KDV dahil nihai fiyat retailPriceTry olduğu için diğer ülkelere vergi hariç bazdan dönüştür
    const taxExclusiveTry = Number((retailPriceTry / 1.2).toFixed(2));
    const convRes = await fetch(`${baseAppUrl}/pricing:convertRegionPrices`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        price: toPlayMoney('TRY', taxExclusiveTry),
      }),
    });

    const convData: any = await convRes.json().catch(() => ({}));
    if (!convRes.ok) {
      throw new Error(
        `Fiyat dönüşümü alınamadı (${retailPriceTry} TL): ${
          convData?.error?.message || convRes.status
        }`
      );
    }

    const parsed = {
      regionsVersion: String(convData?.regionVersion?.version || '2026/01'),
      convertedRegionPrices: convData?.convertedRegionPrices || {},
      usdPrice:
        convData?.convertedOtherRegionsPrice?.usdPrice ||
        toPlayMoney('USD', Math.max(1, Math.round(retailPriceTry / 36))),
      eurPrice:
        convData?.convertedOtherRegionsPrice?.eurPrice ||
        toPlayMoney('EUR', Math.max(1, Math.round(retailPriceTry / 39))),
    };
    priceConversionCache.set(retailPriceTry, parsed);
    return parsed;
  }

  const results: SyncPlayCatalogItemResult[] = [];

  for (const item of GOOGLE_PLAY_CATALOG) {
    const retailPriceTry = Math.round(await resolveProductPriceTry(item));
    const enMeta = ENGLISH_LISTING_META[item.sku] || {
      title: item.title.slice(0, 55),
      description: item.subtitle.slice(0, 200),
    };

    try {
      const pricing = await getConvertedPricing(retailPriceTry);

      if (item.kind === 'subs') {
        const basePlanId = item.basePlanId || 'monthly';
        const regionalConfigs = Object.values(pricing.convertedRegionPrices).map((rc: any) => ({
          regionCode: rc.regionCode,
          newSubscriberAvailability: true,
          price: rc.regionCode === 'TR' ? toPlayMoney('TRY', retailPriceTry) : rc.price,
        }));

        if (!regionalConfigs.some((r) => r.regionCode === 'TR')) {
          regionalConfigs.push({
            regionCode: 'TR',
            newSubscriberAvailability: true,
            price: toPlayMoney('TRY', retailPriceTry),
          });
        }

        const subPayload = {
          packageName,
          productId: item.sku,
          listings: [
            {
              languageCode: 'tr-TR',
              title: item.title.slice(0, 55),
              description: item.subtitle.slice(0, 80),
              benefits: (TURKISH_SUB_BENEFITS[item.sku] || [item.durationLabel]).map((b) =>
                b.slice(0, 40)
              ),
            },
            {
              languageCode: 'en-US',
              title: enMeta.title.slice(0, 55),
              description: enMeta.description.slice(0, 80),
              benefits: (enMeta.benefits || ['Monthly auto-renewing access']).map((b) =>
                b.slice(0, 40)
              ),
            },
          ],
          basePlans: [
            {
              basePlanId,
              autoRenewingBasePlanType: {
                billingPeriodDuration: 'P1M',
                gracePeriodDuration: 'P3D',
                accountHoldDuration: 'P30D',
                resubscribeState: 'RESUBSCRIBE_STATE_ACTIVE',
                prorationMode: 'SUBSCRIPTION_PRORATION_MODE_CHARGE_FULL_PRICE_IMMEDIATELY',
                legacyCompatible: true,
              },
              regionalConfigs,
              otherRegionsConfig: {
                newSubscriberAvailability: true,
                usdPrice: pricing.usdPrice,
                eurPrice: pricing.eurPrice,
              },
            },
          ],
        };

        const patchUrl = `${baseAppUrl}/subscriptions/${encodeURIComponent(
          item.sku
        )}?allowMissing=true&regionsVersion.version=${encodeURIComponent(
          pricing.regionsVersion
        )}&updateMask=listings,basePlans`;

        const patchRes = await fetch(patchUrl, {
          method: 'PATCH',
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(subPayload),
        });

        const patchBody: any = await patchRes.json().catch(() => ({}));
        if (!patchRes.ok) {
          throw new Error(patchBody?.error?.message || `Subscription PATCH HTTP ${patchRes.status}`);
        }

        // Base plan'ı ETKİN (ACTIVE) duruma getir
        const actUrl = `${baseAppUrl}/subscriptions/${encodeURIComponent(
          item.sku
        )}/basePlans/${encodeURIComponent(basePlanId)}:activate`;
        const actRes = await fetch(actUrl, {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({}),
        });
        if (!actRes.ok) {
          const actBody: any = await actRes.json().catch(() => ({}));
          const actMsg = String(actBody?.error?.message || '');
          // Zaten aktifse hata sayma
          if (!actMsg.toLowerCase().includes('already active')) {
            throw new Error(actMsg || `BasePlan activate HTTP ${actRes.status}`);
          }
        }

        results.push({
          sku: item.sku,
          kind: 'subs',
          priceTry: retailPriceTry,
          status: 'activated',
        });
      } else {
        // Tek Seferlik Ürün (OneTimeProduct)
        const purchaseOptionId = 'buy';
        const regionalPricingAndAvailabilityConfigs = Object.values(
          pricing.convertedRegionPrices
        ).map((rc: any) => ({
          regionCode: rc.regionCode,
          availability: 'AVAILABLE',
          price: rc.regionCode === 'TR' ? toPlayMoney('TRY', retailPriceTry) : rc.price,
        }));

        if (!regionalPricingAndAvailabilityConfigs.some((r) => r.regionCode === 'TR')) {
          regionalPricingAndAvailabilityConfigs.push({
            regionCode: 'TR',
            availability: 'AVAILABLE',
            price: toPlayMoney('TRY', retailPriceTry),
          });
        }

        const otpPayload = {
          packageName,
          productId: item.sku,
          listings: [
            {
              languageCode: 'tr-TR',
              title: item.title.slice(0, 55),
              description: item.subtitle.slice(0, 200),
            },
            {
              languageCode: 'en-US',
              title: enMeta.title.slice(0, 55),
              description: enMeta.description.slice(0, 200),
            },
          ],
          purchaseOptions: [
            {
              purchaseOptionId,
              buyOption: {
                legacyCompatible: true,
                multiQuantityEnabled: false,
              },
              regionalPricingAndAvailabilityConfigs,
              newRegionsConfig: {
                availability: 'AVAILABLE',
                usdPrice: pricing.usdPrice,
                eurPrice: pricing.eurPrice,
              },
            },
          ],
        };

        // Not: Google Discovery şemasında patch yolu küçük harf 'onetimeproducts'
        const otpPatchUrl = `${baseAppUrl}/onetimeproducts/${encodeURIComponent(
          item.sku
        )}?allowMissing=true&regionsVersion.version=${encodeURIComponent(
          pricing.regionsVersion
        )}&updateMask=listings,purchaseOptions`;

        const otpRes = await fetch(otpPatchUrl, {
          method: 'PATCH',
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(otpPayload),
        });

        const otpBody: any = await otpRes.json().catch(() => ({}));
        if (!otpRes.ok) {
          throw new Error(otpBody?.error?.message || `OneTimeProduct PATCH HTTP ${otpRes.status}`);
        }

        // Purchase option'ı ETKİN (ACTIVE) duruma getir
        const stateUrl = `${baseAppUrl}/oneTimeProducts/${encodeURIComponent(
          item.sku
        )}/purchaseOptions:batchUpdateStates`;
        const stateRes = await fetch(stateUrl, {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            requests: [
              {
                activatePurchaseOptionRequest: {
                  packageName,
                  productId: item.sku,
                  purchaseOptionId,
                },
              },
            ],
          }),
        });

        if (!stateRes.ok) {
          const stateBody: any = await stateRes.json().catch(() => ({}));
          const stateMsg = String(stateBody?.error?.message || '');
          if (!stateMsg.toLowerCase().includes('already active')) {
            throw new Error(stateMsg || `PurchaseOption activate HTTP ${stateRes.status}`);
          }
        }

        results.push({
          sku: item.sku,
          kind: 'inapp',
          priceTry: retailPriceTry,
          status: 'activated',
        });
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : String(err);
      results.push({
        sku: item.sku,
        kind: item.kind,
        priceTry: retailPriceTry,
        status: 'error',
        detail: msg,
      });
    }
  }

  const syncedCount = results.filter((r) => r.status === 'activated').length;
  const failedCount = results.length - syncedCount;

  return {
    packageName,
    syncedCount,
    failedCount,
    results,
  };
}

async function resolveProductPriceTry(item: GooglePlayCatalogItem): Promise<number> {
  if (item.kind === 'inapp' && item.analysisType) {
    try {
      await ensureDailyGuideProductsSeeded();
      const [row] = await db
        .select({ price: reportProducts.price })
        .from(reportProducts)
        .where(eq(reportProducts.id, item.analysisType));
      const parsed = Number(row?.price);
      if (Number.isFinite(parsed) && parsed > 0) return parsed;
    } catch {
      // varsayılan fiyata düş
    }
  }
  return item.defaultPriceTry;
}

/**
 * Kullanıcının aktif Google Play aboneliklerine göre `profiles.role` değerini günceller.
 * ÖNEMLİ: Yalnızca daha önce Google Play aboneliği bulunan kullanıcılarda süre bitimi düşürmesi yapar;
 * admin rolüne veya web'den manuel tanımlanmış üyelere zarar vermez.
 */
export async function recalculateUserRoleFromSubscriptions(userId: string): Promise<string> {
  await ensureGooglePlayTables();
  const [u] = await db.select().from(users).where(eq(users.id, userId));
  if (!u) return 'free';

  const [p] = await db.select().from(profiles).where(eq(profiles.userId, userId));
  const currentRole = p?.role || 'free';
  if (currentRole === 'admin' || u.email.toLowerCase() === ADMIN_EMAIL) {
    return 'admin';
  }

  const subRows = await db
    .select()
    .from(googlePlayPurchases)
    .where(
      and(
        eq(googlePlayPurchases.userId, userId),
        eq(googlePlayPurchases.productKind, 'subs')
      )
    );

  // Web Treps POS üzerinden satın alınmış 30 günlük seviye üyeliği siparişlerini de kontrol et
  const webMembershipOrders = await db
    .select({
      analysisType: guestOrders.analysisType,
      createdAt: guestOrders.createdAt,
    })
    .from(guestOrders)
    .where(
      and(
        eq(guestOrders.email, u.email.toLowerCase()),
        eq(guestOrders.paymentStatus, 'success')
      )
    );

  const webTierOrders = webMembershipOrders.filter(
    (o) =>
      o.analysisType === 'membership-apprentice' ||
      o.analysisType === 'membership-journeyman' ||
      o.analysisType === 'membership-master'
  );

  if (subRows.length === 0 && webTierOrders.length === 0) {
    return currentRole;
  }

  const nowMs = Date.now();
  let highestSubRole: string = 'free';

  for (const row of subRows) {
    const expMs = row.expiryTime ? new Date(row.expiryTime).getTime() : 0;
    const isStillValid = row.status === 'active' && expMs > nowMs;
    if (!isStillValid) continue;

    const subRole = row.internalTarget.replace(/^role:/, '');
    if ((ROLE_LEVELS[subRole] ?? 0) > (ROLE_LEVELS[highestSubRole] ?? 0)) {
      highestSubRole = subRole;
    }
  }

  const WEB_MEMBERSHIP_DURATION_MS = 30 * 24 * 60 * 60 * 1000; // 30 gün
  for (const ord of webTierOrders) {
    const createdMs = ord.createdAt ? new Date(ord.createdAt).getTime() : 0;
    if (createdMs + WEB_MEMBERSHIP_DURATION_MS <= nowMs) continue;

    const ordRole =
      ord.analysisType === 'membership-master'
        ? 'master'
        : ord.analysisType === 'membership-journeyman'
          ? 'journeyman'
          : 'apprentice';
    if ((ROLE_LEVELS[ordRole] ?? 0) > (ROLE_LEVELS[highestSubRole] ?? 0)) {
      highestSubRole = ordRole;
    }
  }

  // Kullanıcının sınav/tier geçmişinden kazanılmış taban rolü varsa onu da koru
  const [pr] = await db.select().from(userProgress).where(eq(userProgress.userId, userId));
  const tierDerivedRole = deriveRole(pr?.unlockedTiers ?? [], u.email);
  const targetRole =
    (ROLE_LEVELS[highestSubRole] ?? 0) >= (ROLE_LEVELS[tierDerivedRole] ?? 0)
      ? highestSubRole
      : tierDerivedRole;

  if (targetRole !== currentRole) {
    await db.update(profiles).set({ role: targetRole }).where(eq(profiles.userId, userId));
  }

  return targetRole;
}

export interface SubscriptionEligibilityResult {
  eligible: boolean;
  reason?: string;
  completedCount?: number;
  requiredCount?: number;
}

/**
 * Çırak / Kalfa / Usta seviye aboneliklerini satın almadan önce kullanıcının
 * gerekli derece sınavlarını (>= %80) ve alt basamağı tamamlayıp tamamlamadığını doğrular.
 */
export async function checkSubscriptionExamEligibility(
  userId: string,
  targetRole: 'apprentice' | 'journeyman' | 'master'
): Promise<SubscriptionEligibilityResult> {
  const [u] = await db.select().from(users).where(eq(users.id, userId));
  if (!u) {
    return { eligible: false, reason: 'Kullanıcı hesabı bulunamadı.' };
  }

  const [p] = await db.select().from(profiles).where(eq(profiles.userId, userId));
  const currentRole =
    p?.role === 'admin' || u.email.toLowerCase() === ADMIN_EMAIL ? 'admin' : p?.role || 'free';

  if (currentRole === 'admin') {
    return { eligible: true };
  }

  const currentLvl = ROLE_LEVELS[currentRole] ?? 0;
  const targetLvl = ROLE_LEVELS[targetRole] ?? 0;

  // Kullanıcı zaten bu seviyede veya üstündeyse (yenileme / geri yükleme) izin ver
  if (currentLvl >= targetLvl) {
    return { eligible: true };
  }

  const [pr] = await db.select().from(userProgress).where(eq(userProgress.userId, userId));
  const passedSet = new Set(pr?.passedExams ?? []);

  const passedEntryCount = ENTRY_EXAMS.filter((id) => passedSet.has(id)).length;
  const hasPassedEntry = passedEntryCount === ENTRY_EXAMS.length;

  if (targetRole === 'apprentice') {
    if (!hasPassedEntry) {
      return {
        eligible: false,
        completedCount: passedEntryCount,
        requiredCount: ENTRY_EXAMS.length,
        reason: `Çırak Seviyesi aboneliğini açabilmek için önce 2 başlangıç sınavını (Aura & Çakra ve Hastalıkların Duygusal Nedenleri) en az %80 başarıyla tamamlamalısınız (${passedEntryCount}/${ENTRY_EXAMS.length} tamamlandı).`,
      };
    }
    return { eligible: true, completedCount: passedEntryCount, requiredCount: ENTRY_EXAMS.length };
  }

  const [l1Exams, l2Exams] = await Promise.all([levelExamIds(1), levelExamIds(2)]);
  const passedL1Count = l1Exams.filter((id) => passedSet.has(id)).length;
  const hasPassedL1 = l1Exams.length > 0 && passedL1Count === l1Exams.length;

  if (targetRole === 'journeyman') {
    if (currentLvl < 1) {
      return {
        eligible: false,
        completedCount: passedL1Count,
        requiredCount: l1Exams.length,
        reason:
          'Kalfa Seviyesine geçebilmek için önce Çırak Seviyesi aşamasında olmalı ve tüm 1. Derece Çıraklık sınavlarını tamamlamalısınız.',
      };
    }
    if (!hasPassedEntry || !hasPassedL1) {
      return {
        eligible: false,
        completedCount: passedL1Count,
        requiredCount: l1Exams.length,
        reason: `Kalfa Seviyesi aboneliğini açabilmek için tüm 1. Derece Çıraklık sınavlarını en az %80 başarıyla tamamlamalısınız (${passedL1Count}/${l1Exams.length} sınav tamamlandı).`,
      };
    }
    return { eligible: true, completedCount: passedL1Count, requiredCount: l1Exams.length };
  }

  // targetRole === 'master'
  const passedL2Count = l2Exams.filter((id) => passedSet.has(id)).length;
  const hasPassedL2 = l2Exams.length > 0 && passedL2Count === l2Exams.length;

  if (currentLvl < 2) {
    return {
      eligible: false,
      completedCount: passedL2Count,
      requiredCount: l2Exams.length,
      reason:
        'Usta Seviyesine geçebilmek için önce Kalfa Seviyesi aşamasında olmalı ve tüm 2. Derece Kalfalık sınavlarını tamamlamalısınız.',
    };
  }

  if (!hasPassedEntry || !hasPassedL1 || !hasPassedL2) {
    return {
      eligible: false,
      completedCount: passedL2Count,
      requiredCount: l2Exams.length,
      reason: `Usta Seviyesi aboneliğini açabilmek için tüm 2. Derece Kalfalık sınavlarını en az %80 başarıyla tamamlamalısınız (${passedL2Count}/${l2Exams.length} sınav tamamlandı).`,
    };
  }

  return { eligible: true, completedCount: passedL2Count, requiredCount: l2Exams.length };
}

export interface VerifyGooglePlayParams {
  userId: string;
  userEmail: string;
  userName?: string | null;
  sku: string;
  purchaseToken: string;
  orderId?: string | null;
}

export interface VerifyGooglePlayResult {
  success: boolean;
  alreadyProcessed?: boolean;
  kind: GooglePlayProductKind;
  sku: string;
  internalTarget: string;
  role?: string;
  expiryTime?: string | null;
  autoRenewing?: boolean;
  shouldConsumeOnClient: boolean;
  message: string;
}

export async function verifyAndGrantGooglePlayPurchase(
  params: VerifyGooglePlayParams
): Promise<VerifyGooglePlayResult> {
  await ensureGooglePlayTables();

  const item = getCatalogItemBySku(params.sku);
  if (!item) {
    throw new Error(`Tanımsız Google Play ürün kodu: ${params.sku}`);
  }

  const cleanToken = (params.purchaseToken || '').trim();
  if (!cleanToken) {
    throw new Error('Google Play purchaseToken eksik.');
  }

  const { isActive, packageName, credentials } = await resolveGooglePlayConfig();
  if (!isActive) {
    throw new Error('Google Play ödeme doğrulaması şu anda pasif durumda.');
  }

  const accessToken = await getGooglePlayAccessToken(credentials);
  const amountTry = await resolveProductPriceTry(item);

  if (item.kind === 'inapp') {
    return verifyOneTimeProduct({
      params,
      item,
      cleanToken,
      packageName,
      accessToken,
      amountTry,
    });
  }

  if (item.kind === 'subs' && item.membershipRole) {
    const [existingTokenRow] = await db
      .select({ id: googlePlayPurchases.id })
      .from(googlePlayPurchases)
      .where(eq(googlePlayPurchases.purchaseToken, cleanToken));

    if (!existingTokenRow) {
      const eligibility = await checkSubscriptionExamEligibility(
        params.userId,
        item.membershipRole
      );
      if (!eligibility.eligible) {
        throw new Error(
          eligibility.reason ||
            'Bu derece aboneliği için gerekli sınav şartları henüz tamamlanmamış.'
        );
      }
    }
  }

  return verifySubscriptionProduct({
    params,
    item,
    cleanToken,
    packageName,
    accessToken,
    amountTry,
  });
}

async function verifyOneTimeProduct(ctx: {
  params: VerifyGooglePlayParams;
  item: GooglePlayCatalogItem;
  cleanToken: string;
  packageName: string;
  accessToken: string;
  amountTry: number;
}): Promise<VerifyGooglePlayResult> {
  const { params, item, cleanToken, packageName, accessToken, amountTry } = ctx;
  const analysisType = item.analysisType || item.internalTarget;

  // İdempotensi kontrolü: aynı token daha önce kaydedildiyse çift sipariş açma
  const [existing] = await db
    .select()
    .from(googlePlayPurchases)
    .where(eq(googlePlayPurchases.purchaseToken, cleanToken));

  if (existing && existing.status === 'active') {
    return {
      success: true,
      alreadyProcessed: true,
      kind: 'inapp',
      sku: item.sku,
      internalTarget: item.internalTarget,
      shouldConsumeOnClient: true,
      message: `${item.title} erişiminiz aktif.`,
    };
  }

  const baseAppUrl = `https://androidpublisher.googleapis.com/androidpublisher/v3/applications/${encodeURIComponent(
    packageName
  )}`;
  const legacyProductUrl = `${baseAppUrl}/purchases/products/${encodeURIComponent(
    item.sku
  )}/tokens/${encodeURIComponent(cleanToken)}`;
  const v2ProductUrl = `${baseAppUrl}/purchases/productsv2/tokens/${encodeURIComponent(
    cleanToken
  )}`;

  let verifyBody: any = {};
  let usedV2 = false;

  const v2Res = await fetch(v2ProductUrl, {
    headers: { Authorization: `Bearer ${accessToken}` },
  });

  if (v2Res.ok) {
    verifyBody = await v2Res.json().catch(() => ({}));
    usedV2 = true;
  } else {
    const verifyRes = await fetch(legacyProductUrl, {
      headers: { Authorization: `Bearer ${accessToken}` },
    });
    verifyBody = await verifyRes.json().catch(() => ({}));
    if (!verifyRes.ok) {
      const errMsg = verifyBody?.error?.message || `HTTP ${verifyRes.status}`;
      throw new Error(`Google Play ürün doğrulaması başarısız: ${errMsg}`);
    }
  }

  if (usedV2) {
    // ProductPurchaseV2: purchaseStateContext.purchaseState = 'PURCHASED' | 'PENDING' | 'CANCELLED'
    const rawState = String(
      verifyBody?.purchaseStateContext?.purchaseState ?? verifyBody?.purchaseState ?? ''
    ).toUpperCase();

    if (rawState.includes('PENDING') || rawState === '2') {
      throw new Error(
        'Ödemeniz Google Play tarafından henüz işleniyor (Pending). Onaylandığında erişiminiz otomatik açılacaktır.'
      );
    }
    if (rawState && !rawState.includes('PURCHASED') && rawState !== '0') {
      throw new Error('Google Play satın alma işlemi iptal edilmiş veya geçersiz.');
    }

    // SKU uyuşma kontrolü (varsa)
    const lineItems = Array.isArray(verifyBody?.productLineItem)
      ? verifyBody.productLineItem
      : [];
    if (lineItems.length > 0) {
      const matched = lineItems.some(
        (li: any) => String(li?.productId || '').trim().toLowerCase() === item.sku
      );
      if (!matched) {
        throw new Error(`Google Play ürün kimliği uyuşmuyor (${item.sku}).`);
      }
    }
  } else {
    // Legacy ProductPurchase: purchaseState: 0 = Purchased, 1 = Canceled, 2 = Pending
    const purchaseState = Number(verifyBody?.purchaseState ?? -1);
    if (purchaseState === 2) {
      throw new Error(
        'Ödemeniz Google Play tarafından henüz işleniyor (Pending). Onaylandığında erişiminiz otomatik açılacaktır.'
      );
    }
    if (purchaseState !== 0) {
      throw new Error('Google Play satın alma işlemi iptal edilmiş veya geçersiz.');
    }
  }

  // Sunucu tarafında consume çağrısı (hem 3 gün iade kuralını onaylar hem de süre bitince tekrar alıma izin verir)
  const lineConsumed =
    Array.isArray(verifyBody?.productLineItem) &&
    verifyBody.productLineItem.some(
      (li: any) =>
        String(li?.consumptionState || '').toUpperCase().includes('CONSUMED') ||
        Number(li?.consumptionState) === 1
    );
  let consumed = lineConsumed || Number(verifyBody?.consumptionState ?? 0) === 1;
  if (!consumed) {
    const consumeRes = await fetch(`${legacyProductUrl}:consume`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
    });
    if (consumeRes.ok) {
      consumed = true;
    } else {
      // Fallback: en azından acknowledge et
      const ackRes = await fetch(`${legacyProductUrl}:acknowledge`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${accessToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({}),
      });
      consumed = ackRes.ok;
    }
  }

  const googleOrderId =
    (typeof verifyBody?.orderId === 'string' && verifyBody.orderId.trim()) ||
    params.orderId?.trim() ||
    `GP-${crypto.randomUUID()}`;

  const guestOrderId = `GP-${googleOrderId}`.slice(0, 80);
  const durationMs =
    analysisType === 'daily-guide-12m'
      ? 365 * 24 * 60 * 60 * 1000
      : analysisType === 'daily-guide-3m'
        ? 90 * 24 * 60 * 60 * 1000
        : analysisType === 'daily-guide-1m'
          ? 30 * 24 * 60 * 60 * 1000
          : 24 * 60 * 60 * 1000;
  const expiryDate = new Date(Date.now() + durationMs);

  await db
    .insert(guestOrders)
    .values({
      id: guestOrderId,
      email: params.userEmail.toLowerCase(),
      analysisType,
      birthData: {
        source: 'google_play',
        sku: item.sku,
        googleOrderId,
      },
      amount: Math.round(amountTry),
      paymentStatus: 'success',
    })
    .onConflictDoNothing({ target: guestOrders.id });

  await db
    .insert(posTransactions)
    .values({
      externalOrderId: guestOrderId,
      guestOrderId,
      userId: params.userId,
      productType: analysisType,
      amount: String(amountTry),
      currency: 'TRY',
      installment: 1,
      status: 'completed',
      trepsOrderId: googleOrderId,
      cardBrand: 'Google Play',
      payerName: params.userName || params.userEmail,
      payerEmail: params.userEmail.toLowerCase(),
      rawResponse: verifyBody,
    })
    .onConflictDoNothing({ target: posTransactions.externalOrderId });

  await db
    .insert(googlePlayPurchases)
    .values({
      purchaseToken: cleanToken,
      orderId: googleOrderId,
      userId: params.userId,
      userEmail: params.userEmail.toLowerCase(),
      sku: item.sku,
      productKind: 'inapp',
      internalTarget: item.internalTarget,
      status: 'active',
      autoRenewing: false,
      acknowledged: true,
      consumed,
      expiryTime: expiryDate,
      amountTry: String(amountTry),
      guestOrderId,
      rawPayload: verifyBody,
      lastCheckedAt: new Date(),
    })
    .onConflictDoUpdate({
      target: googlePlayPurchases.purchaseToken,
      set: {
        status: 'active',
        acknowledged: true,
        consumed,
        expiryTime: expiryDate,
        lastCheckedAt: new Date(),
        updatedAt: new Date(),
      },
    });

  return {
    success: true,
    kind: 'inapp',
    sku: item.sku,
    internalTarget: item.internalTarget,
    expiryTime: expiryDate.toISOString(),
    autoRenewing: false,
    shouldConsumeOnClient: true,
    message: `${item.title} başarıyla tanımlandı!`,
  };
}

async function verifySubscriptionProduct(ctx: {
  params: VerifyGooglePlayParams;
  item: GooglePlayCatalogItem;
  cleanToken: string;
  packageName: string;
  accessToken: string;
  amountTry: number;
}): Promise<VerifyGooglePlayResult> {
  const { params, item, cleanToken, packageName, accessToken, amountTry } = ctx;

  const subV2Url = `https://androidpublisher.googleapis.com/androidpublisher/v3/applications/${encodeURIComponent(
    packageName
  )}/purchases/subscriptionsv2/tokens/${encodeURIComponent(cleanToken)}`;

  const verifyRes = await fetch(subV2Url, {
    headers: { Authorization: `Bearer ${accessToken}` },
  });
  const subBody: any = await verifyRes.json().catch(() => ({}));

  if (!verifyRes.ok) {
    const errMsg = subBody?.error?.message || `HTTP ${verifyRes.status}`;
    throw new Error(`Google Play abonelik doğrulaması başarısız: ${errMsg}`);
  }

  const subState = String(subBody?.subscriptionState || '');
  const lineItem = Array.isArray(subBody?.lineItems) ? subBody.lineItems[0] : null;
  const expiryIso: string | null = lineItem?.expiryTime ? String(lineItem.expiryTime) : null;
  const expiryDate = expiryIso ? new Date(expiryIso) : null;
  const expiryMs = expiryDate && !Number.isNaN(expiryDate.getTime()) ? expiryDate.getTime() : 0;
  const autoRenewing = Boolean(lineItem?.autoRenewingPlan?.autoRenewEnabled);

  const isPending = subState === 'SUBSCRIPTION_STATE_PENDING';
  if (isPending) {
    throw new Error(
      'Abonelik ödemeniz Google Play tarafından onay bekliyor. Onaylandığında üyeliğiniz otomatik aktifleşecektir.'
    );
  }

  const isEntitled =
    (subState === 'SUBSCRIPTION_STATE_ACTIVE' ||
      subState === 'SUBSCRIPTION_STATE_IN_GRACE_PERIOD' ||
      subState === 'SUBSCRIPTION_STATE_CANCELED') &&
    expiryMs > Date.now();

  let acknowledged = subBody?.acknowledgementState === 'ACKNOWLEDGEMENT_STATE_ACKNOWLEDGED';
  if (isEntitled && !acknowledged) {
    const ackUrl = `https://androidpublisher.googleapis.com/androidpublisher/v3/applications/${encodeURIComponent(
      packageName
    )}/purchases/subscriptions/${encodeURIComponent(item.sku)}/tokens/${encodeURIComponent(
      cleanToken
    )}:acknowledge`;
    const ackRes = await fetch(ackUrl, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({}),
    });
    if (ackRes.ok) {
      acknowledged = true;
    }
  }

  // Yükseltme/düşürme (linkedPurchaseToken) varsa eski abonelik kaydını superseded işaretle
  if (typeof subBody?.linkedPurchaseToken === 'string' && subBody.linkedPurchaseToken.trim()) {
    await db
      .update(googlePlayPurchases)
      .set({ status: 'superseded', autoRenewing: false, updatedAt: new Date() })
      .where(eq(googlePlayPurchases.purchaseToken, subBody.linkedPurchaseToken.trim()));
  }

  const latestOrderId =
    (typeof subBody?.latestOrderId === 'string' && subBody.latestOrderId.trim()) ||
    params.orderId?.trim() ||
    `GPSUB-${cleanToken.slice(0, 24)}`;

  const effectiveStatus = isEntitled ? 'active' : 'expired';

  await db
    .insert(googlePlayPurchases)
    .values({
      purchaseToken: cleanToken,
      orderId: latestOrderId,
      userId: params.userId,
      userEmail: params.userEmail.toLowerCase(),
      sku: item.sku,
      productKind: 'subs',
      internalTarget: item.internalTarget,
      status: effectiveStatus,
      autoRenewing,
      acknowledged,
      consumed: false,
      expiryTime: expiryDate,
      amountTry: String(amountTry),
      rawPayload: subBody,
      lastCheckedAt: new Date(),
    })
    .onConflictDoUpdate({
      target: googlePlayPurchases.purchaseToken,
      set: {
        orderId: latestOrderId,
        userId: params.userId,
        status: effectiveStatus,
        autoRenewing,
        acknowledged,
        expiryTime: expiryDate,
        rawPayload: subBody,
        lastCheckedAt: new Date(),
        updatedAt: new Date(),
      },
    });

  if (isEntitled) {
    const txExternalId = `GPSUB-${latestOrderId}`.slice(0, 80);
    await db
      .insert(posTransactions)
      .values({
        externalOrderId: txExternalId,
        userId: params.userId,
        productType: item.internalTarget,
        amount: String(amountTry),
        currency: 'TRY',
        installment: 1,
        status: 'completed',
        trepsOrderId: latestOrderId,
        cardBrand: 'Google Play (Abonelik)',
        payerName: params.userName || params.userEmail,
        payerEmail: params.userEmail.toLowerCase(),
        rawResponse: subBody,
      })
      .onConflictDoNothing({ target: posTransactions.externalOrderId });
  }

  const updatedRole = await recalculateUserRoleFromSubscriptions(params.userId);

  if (!isEntitled) {
    throw new Error('Bu Google Play aboneliğinin süresi dolmuş görünüyor.');
  }

  return {
    success: true,
    kind: 'subs',
    sku: item.sku,
    internalTarget: item.internalTarget,
    role: updatedRole,
    expiryTime: expiryDate ? expiryDate.toISOString() : null,
    autoRenewing,
    shouldConsumeOnClient: false,
    message: `${item.title} aboneliğiniz başarıyla aktifleştirildi!`,
  };
}

/**
 * Kullanıcının kayıtlı Google Play aboneliklerini (süresi geçmiş veya 6 saattir kontrol edilmemişse)
 * Google Play Developer API'den tazeleyip yenileme/iptal durumunu senkronize eder.
 */
export async function syncUserGooglePlaySubscriptions(userId: string): Promise<{
  role: string;
  activeSubscription: {
    sku: string;
    internalTarget: string;
    expiryTime: string | null;
    autoRenewing: boolean;
  } | null;
}> {
  await ensureGooglePlayTables();

  const subRows = await db
    .select()
    .from(googlePlayPurchases)
    .where(
      and(
        eq(googlePlayPurchases.userId, userId),
        eq(googlePlayPurchases.productKind, 'subs'),
        eq(googlePlayPurchases.status, 'active')
      )
    )
    .orderBy(desc(googlePlayPurchases.updatedAt));

  if (subRows.length === 0) {
    const [p] = await db.select().from(profiles).where(eq(profiles.userId, userId));
    return { role: p?.role || 'free', activeSubscription: null };
  }

  const nowMs = Date.now();
  const RECHECK_INTERVAL_MS = 6 * 60 * 60 * 1000; // 6 saat

  let configCache: Awaited<ReturnType<typeof resolveGooglePlayConfig>> | null = null;
  let tokenCache: string | null = null;

  for (const row of subRows) {
    const expMs = row.expiryTime ? new Date(row.expiryTime).getTime() : 0;
    const lastCheckedMs = row.lastCheckedAt ? new Date(row.lastCheckedAt).getTime() : 0;
    const needsRefresh = expMs <= nowMs || nowMs - lastCheckedMs > RECHECK_INTERVAL_MS;

    if (!needsRefresh) continue;

    try {
      if (!configCache) configCache = await resolveGooglePlayConfig();
      if (!tokenCache) tokenCache = await getGooglePlayAccessToken(configCache.credentials);

      const subV2Url = `https://androidpublisher.googleapis.com/androidpublisher/v3/applications/${encodeURIComponent(
        configCache.packageName
      )}/purchases/subscriptionsv2/tokens/${encodeURIComponent(row.purchaseToken)}`;

      const res = await fetch(subV2Url, {
        headers: { Authorization: `Bearer ${tokenCache}` },
      });
      if (!res.ok) continue;

      const subBody: any = await res.json().catch(() => ({}));
      const subState = String(subBody?.subscriptionState || '');
      const lineItem = Array.isArray(subBody?.lineItems) ? subBody.lineItems[0] : null;
      const expiryDate = lineItem?.expiryTime ? new Date(String(lineItem.expiryTime)) : null;
      const newExpMs = expiryDate && !Number.isNaN(expiryDate.getTime()) ? expiryDate.getTime() : 0;
      const autoRenewing = Boolean(lineItem?.autoRenewingPlan?.autoRenewEnabled);
      const latestOrderId =
        (typeof subBody?.latestOrderId === 'string' && subBody.latestOrderId.trim()) || row.orderId;

      const isStillActive =
        (subState === 'SUBSCRIPTION_STATE_ACTIVE' ||
          subState === 'SUBSCRIPTION_STATE_IN_GRACE_PERIOD' ||
          subState === 'SUBSCRIPTION_STATE_CANCELED') &&
        newExpMs > Date.now();

      await db
        .update(googlePlayPurchases)
        .set({
          status: isStillActive ? 'active' : 'expired',
          orderId: latestOrderId,
          autoRenewing,
          expiryTime: expiryDate,
          rawPayload: subBody,
          lastCheckedAt: new Date(),
          updatedAt: new Date(),
        })
        .where(eq(googlePlayPurchases.id, row.id));

      // Aylık otomatik yenileme gerçekleştiyse (yeni orderId) POS işlemlerine de kaydet
      if (isStillActive && latestOrderId && latestOrderId !== row.orderId) {
        const txExternalId = `GPSUB-${latestOrderId}`.slice(0, 80);
        await db
          .insert(posTransactions)
          .values({
            externalOrderId: txExternalId,
            userId,
            productType: row.internalTarget,
            amount: String(row.amountTry || '0'),
            currency: 'TRY',
            installment: 1,
            status: 'completed',
            trepsOrderId: latestOrderId,
            cardBrand: 'Google Play (Yenileme)',
            payerEmail: row.userEmail,
            rawResponse: subBody,
          })
          .onConflictDoNothing({ target: posTransactions.externalOrderId });
      }
    } catch (err) {
      console.warn('[google-play] syncUserGooglePlaySubscriptions check failed:', err);
    }
  }

  const role = await recalculateUserRoleFromSubscriptions(userId);

  const refreshedActives = await db
    .select()
    .from(googlePlayPurchases)
    .where(
      and(
        eq(googlePlayPurchases.userId, userId),
        eq(googlePlayPurchases.productKind, 'subs'),
        eq(googlePlayPurchases.status, 'active')
      )
    )
    .orderBy(desc(googlePlayPurchases.expiryTime));

  const top = refreshedActives.find(
    (r) => r.expiryTime && new Date(r.expiryTime).getTime() > Date.now()
  );

  return {
    role,
    activeSubscription: top
      ? {
          sku: top.sku,
          internalTarget: top.internalTarget,
          expiryTime: top.expiryTime ? top.expiryTime.toISOString() : null,
          autoRenewing: top.autoRenewing,
        }
      : null,
  };
}

/**
 * Google Cloud Pub/Sub Real-Time Developer Notification (RTDN) webhook işleyicisi.
 */
export async function processGooglePlayRtdnNotification(decodedData: any): Promise<void> {
  await ensureGooglePlayTables();
  const subNotification = decodedData?.subscriptionNotification;
  if (!subNotification?.purchaseToken) return;

  const token = String(subNotification.purchaseToken).trim();
  const [existing] = await db
    .select()
    .from(googlePlayPurchases)
    .where(eq(googlePlayPurchases.purchaseToken, token));

  if (!existing?.userId) return;

  // Force immediate refresh by resetting lastCheckedAt
  await db
    .update(googlePlayPurchases)
    .set({ lastCheckedAt: new Date(0) })
    .where(eq(googlePlayPurchases.id, existing.id));

  await syncUserGooglePlaySubscriptions(existing.userId);
}

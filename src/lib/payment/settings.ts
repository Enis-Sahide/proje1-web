import 'server-only';
import { eq } from 'drizzle-orm';
import { db } from '@/db/client';
import { posSettings, reportProducts } from '@/db/schema';
import { TrepsClient } from './treps/client';

export const MASKED = '••••••••';

export type PosSettingsRow = typeof posSettings.$inferSelect;

/** `pos_settings` satırını okur (yoksa null). */
export async function getPosSettings(): Promise<PosSettingsRow | null> {
  const [row] = await db.select().from(posSettings).where(eq(posSettings.provider, 'treps'));
  return row ?? null;
}

/**
 * Admin paneline gönderilecek güvenli hâl: gizli alanlar maskelenir,
 * yalnızca "tanımlı mı" bilgisi sızar.
 */
export function maskPosSettings(row: PosSettingsRow | null) {
  if (!row) return null;
  return {
    ...row,
    apiPassword: row.apiPassword ? MASKED : '',
    secure3dKey: row.secure3dKey ? MASKED : '',
    webhookSecret: row.webhookSecret ? MASKED : '',
  };
}

/**
 * Kayıtlı anahtarlarla hazır bir TrepsClient döner.
 *
 * @throws POS ayarı yoksa, pasifse veya zorunlu alanlar eksikse.
 */
export async function getTrepsClient(): Promise<TrepsClient> {
  const s = await getPosSettings();
  if (!s) throw new Error('POS ayarları bulunamadı. Admin panelinden Treps anahtarlarını girin.');
  if (!s.isActive) throw new Error('POS ayarları pasif durumda. Admin panelinden aktifleştirin.');
  if (!s.apiUsername || !s.apiPassword || !s.merchantId) {
    throw new Error('POS ayarları eksik (api_username / api_password / merchant_id).');
  }

  return new TrepsClient({
    apiBaseUrl: s.apiBaseUrl || 'https://poapi.treps.tr',
    apiUsername: s.apiUsername,
    apiPassword: s.apiPassword,
    merchantId: s.merchantId,
    commissionPlanCode: s.commissionPlanCode ?? undefined,
    maxInstallment: s.maxInstallment ?? undefined,
    secure3dKey: s.secure3dKey ?? undefined,
  });
}

// ─── Ürün / fiyat ────────────────────────────────────────────

export type ReportProductRow = typeof reportProducts.$inferSelect;

/** Rapor tipi kimliklerini tek biçime indirger (human_design → human-design). */
export function normalizeProductType(raw: string | null | undefined): string {
  const v = (raw || '').trim().toLowerCase();
  if (v === 'human_design') return 'human-design';
  if (v === 'cosmic_matrix') return 'cosmic-matrix';
  if (v === 'symbol_codes' || v === 'sembol-kodlari' || v === 'sembolkodlari') return 'symbol-codes';
  if (v === 'numeroloji') return 'numerology';
  if (v === 'kariyer') return 'career';
  if (v === 'daily_guide_1m' || v === 'daily-guide') return 'daily-guide-1m';
  if (v === 'daily_guide_3m') return 'daily-guide-3m';
  if (v === 'daily_guide_12m') return 'daily-guide-12m';
  if (v === 'membership_apprentice' || v === 'apprentice') return 'membership-apprentice';
  if (v === 'membership_journeyman' || v === 'journeyman') return 'membership-journeyman';
  if (v === 'membership_master' || v === 'master') return 'membership-master';
  return v;
}

const DAILY_GUIDE_DEFAULT_PRODUCTS = [
  {
    id: 'symbol-codes',
    name: 'Üst Benlik Sembol & Mesaj Rehberi (24 Saat Sınırsız)',
    description:
      '24 saat boyunca sınırsız 4 Kadim Kültür Rehber Erk Hayvanı (Vedik Yoni, Türk Ongunu, Maya Nagual, Hermetik Elçi), 6 Kişisel Üst Benlik Saat/Sayı Mesajı ve İlk Nefes Gezegen Saati kapsamlı rehberi.',
    price: '333',
    taxRate: '20',
    currency: 'TRY',
    isActive: true,
    sort: 6,
  },
  {
    id: 'numerology',
    name: 'Numeroloji & Fonetik Çakra Kapsamlı Analizi (24 Saat Sınırsız)',
    description:
      '24 saat boyunca sınırsız İsim & Çakra Matrisi, Yaşam Yolu, Pisagor Okları, Ek İsim Simülatörü ve Marka Akustiği kapsamlı analizi.',
    price: '444',
    taxRate: '20',
    currency: 'TRY',
    isActive: true,
    sort: 7,
  },
  {
    id: 'daily-guide-1m',
    name: 'Günlük Meditasyon Rehberi — 1 Aylık Lansman Erişimi (30 Gün)',
    description:
      "30 gün boyunca 4 Âlem (Beden, Ruh, Zihin, Kudret) günlük 0°00' reçetesi, canlı Çakra Hz, Swara Nefes Sayacı ve Keldani Gezegen Saatleri (Liste 528 TL → Lansman 369 TL).",
    price: '369',
    taxRate: '20',
    currency: 'TRY',
    isActive: true,
    sort: 6,
  },
  {
    id: 'daily-guide-3m',
    name: 'Günlük Meditasyon Rehberi — 3 Aylık Mevsimlik Paket (90 Gün)',
    description:
      '90 gün (1 mevsim döngüsü) boyunca tüm 4 Âlem günlük meditasyon reçeteleri, aylık/yıllık aktif harita takvimi ve Frekans Aynası senkronizasyonu (Liste 1.584 TL → Lansman 1.050 TL).',
    price: '1050',
    taxRate: '20',
    currency: 'TRY',
    isActive: true,
    sort: 7,
  },
  {
    id: 'daily-guide-12m',
    name: 'Günlük Meditasyon Rehberi — Yıllık 365 Günlük Kozmik Takvim Paketi',
    description:
      '365 gün boyunca tam erişim! Yılın hangi günü hangi haritanızın çalıştığını tarayan 4 Âlem yıllık takvimi ve 8 sütunlu canlı seans rehberi (Liste 3.960 TL → Lansman 2.999 TL).',
    price: '2999',
    taxRate: '20',
    currency: 'TRY',
    isActive: true,
    sort: 8,
  },
  {
    id: 'membership-apprentice',
    name: 'Çırak Seviyesi Üyeliği — 30 Günlük Akademi Erişimi',
    description:
      '30 gün boyunca tüm kadim derslerin 1. Derece (Çıraklık) yazılı ve sesli içerikleri, Çıraklık sınavları ve Bilgelik Meydanı Çıraklık Locası erişimi.',
    price: '396',
    taxRate: '20',
    currency: 'TRY',
    isActive: true,
    sort: 94,
  },
  {
    id: 'membership-journeyman',
    name: 'Kalfa Seviyesi Üyeliği — 30 Günlük Akademi Erişimi',
    description:
      '30 gün boyunca tüm kadim derslerin 1. ve 2. Derece yazılı ve sesli içerikleri, Kalfalık sınavları, Tummo nefes pratiği ve Kalfalık Locası erişimi.',
    price: '639',
    taxRate: '20',
    currency: 'TRY',
    isActive: true,
    sort: 95,
  },
  {
    id: 'membership-master',
    name: 'Usta Seviyesi (VIP) Üyeliği — 30 Günlük Tam Erişim',
    description:
      '30 gün boyunca Günlük Meditasyon Rehberi, tüm kapsamlı analiz raporları, Kadim Uygulamalar, 1-2-3. Derece tüm dersler ve Ustalık Locası erişimi.',
    price: '999',
    taxRate: '20',
    currency: 'TRY',
    isActive: true,
    sort: 96,
  },
];

let dailyGuideProductsEnsured = false;

export async function ensureDailyGuideProductsSeeded(): Promise<void> {
  if (dailyGuideProductsEnsured) return;
  try {
    for (const p of DAILY_GUIDE_DEFAULT_PRODUCTS) {
      await db
        .insert(reportProducts)
        .values(p)
        .onConflictDoNothing({ target: reportProducts.id });
    }
    dailyGuideProductsEnsured = true;
  } catch (err) {
    console.warn('[payment/settings] ensureDailyGuideProductsSeeded warning:', err);
  }
}

/**
 * Satılan raporun fiyat/KDV bilgisini DB'den okur.
 * Fiyatlar admin panelinden yönetilir; kodda sabit fiyat yoktur.
 */
export async function getReportProduct(type: string): Promise<ReportProductRow | null> {
  const id = normalizeProductType(type);
  if (
    id.startsWith('daily-guide') ||
    id.startsWith('membership-') ||
    id === 'numerology' ||
    id === 'symbol-codes'
  ) {
    await ensureDailyGuideProductsSeeded();
  }
  const [row] = await db.select().from(reportProducts).where(eq(reportProducts.id, id));
  return row ?? null;
}

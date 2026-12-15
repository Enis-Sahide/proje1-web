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
  if (v === 'tarot_arcana' || v === 'tarot-arkana') return 'tarot-arcana';
  if (v === 'rune_talisman' || v === 'rune-tilsim') return 'rune-talisman';
  if (v === 'temperament_palmistry' || v === 'beden-mizac-el') return 'temperament-palmistry';
  if (v === 'sinastri' || v === 'iliski-sinastri') return 'synastry';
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
    name: 'Üst Benlik Sembol & Mesaj Rehberi (24 Saat Sınırsız Erişim)',
    description:
      '24 saat boyunca sınırsız Üst Benlik Sembol & Mesaj Rehberi sorgulaması ve PDF sözlük indirme erişimi (Web + Mobil, otomatik yenilenmez).',
    price: '333',
    taxRate: '20',
    currency: 'TRY',
    isActive: true,
    sort: 1,
  },
  {
    id: 'tarot-arcana',
    name: 'Tarot Doğum & Yaşam Arkanası Analizi (24 Saat Sınırsız Erişim)',
    description:
      '24 saat boyunca sınırsız Tarot Doğum, Öz Ruh, Gölge Öğretmen, İsim İfade ve 3 Yıllık Dönüşüm Üçlemesi (Geçen Yıl – Bu Yıl – Gelecek Yıl) sorgulaması, Hayat Ağacı patikası sentezi ve PDF rapor indirme erişimi (Web + Mobil, otomatik yenilenmez).',
    price: '333',
    taxRate: '20',
    currency: 'TRY',
    isActive: true,
    sort: 2,
  },
  {
    id: 'rune-talisman',
    name: 'Kişisel Rune & Tılsım (Bindrune) Analizi (24 Saat Sınırsız Erişim)',
    description:
      '24 saat boyunca sınırsız Kişisel Doğum, Ay ve Yükselen Runesi sorgulaması, 3 Aett dengesi, niyete özel vektörel Bindrune mührü ve PDF rapor indirme erişimi (Web + Mobil, otomatik yenilenmez).',
    price: '333',
    taxRate: '20',
    currency: 'TRY',
    isActive: true,
    sort: 3,
  },
  {
    id: 'temperament-palmistry',
    name: 'Beden Mizacı & Kadim El Analizi (24 Saat Sınırsız Erişim)',
    description:
      '24 saat boyunca sınırsız İbn Sînâ 4 Mizaç terkibi, İlm-i Kef avuç tepeleri ve çizgileri okuması, beslenme/nefes reçetesi, doğum haritası çapraz uyumu ve PDF rapor indirme erişimi (Web + Mobil, otomatik yenilenmez).',
    price: '444',
    taxRate: '20',
    currency: 'TRY',
    isActive: true,
    sort: 4,
  },
  {
    id: 'astrology',
    name: 'Doğum Haritası Kapsamlı Analizi (24 Saat Sınırsız Erişim)',
    description:
      '24 saat boyunca sınırsız Doğum Haritası gezegen, ev, açı analizleri ve PDF rapor indirme erişimi (Web + Mobil, otomatik yenilenmez).',
    price: '444',
    taxRate: '20',
    currency: 'TRY',
    isActive: true,
    sort: 2,
  },
  {
    id: 'career',
    name: 'Mesleki Yatkınlık & Kariyer Analizi (24 Saat Sınırsız Erişim)',
    description:
      '24 saat boyunca sınırsız Mesleki Yatkınlık, Kariyer & Bereket Rotası sorgulaması ve PDF rapor indirme erişimi (Web + Mobil, otomatik yenilenmez).',
    price: '444',
    taxRate: '20',
    currency: 'TRY',
    isActive: true,
    sort: 3,
  },
  {
    id: 'numerology',
    name: 'Numeroloji & Fonetik Çakra Analizi (24 Saat Sınırsız Erişim)',
    description:
      '24 saat boyunca sınırsız İsim & Çakra Matrisi, Yaşam Yolu, Ek İsim Simülatörü ve Marka Akustiği kapsamlı analizi (Web + Mobil, otomatik yenilenmez).',
    price: '444',
    taxRate: '20',
    currency: 'TRY',
    isActive: true,
    sort: 4,
  },
  {
    id: 'human-design',
    name: 'Human Design Kapsamlı Yaşam Rehberi (24 Saat Sınırsız Erişim)',
    description:
      '24 saat boyunca sınırsız Human Design Beden Grafiği, tip, otorite, profil, merkez ve kapı analizleri + PDF indirme erişimi (Web + Mobil, otomatik yenilenmez).',
    price: '555',
    taxRate: '20',
    currency: 'TRY',
    isActive: true,
    sort: 8,
  },
  {
    id: 'synastry',
    name: 'İlişki & Ruhsal Kontrat (Sinastri) Analizi (24 Saat Sınırsız Erişim)',
    description:
      '24 saat boyunca sınırsız Astrolojik/Drakonik Sinastri, Human Design Birleşik 9 Merkez Kimyası ve Numeroloji Çakra Tamamlaması çift uyumu + PDF rapor indirme erişimi (Web + Mobil, otomatik yenilenmez).',
    price: '777',
    taxRate: '20',
    currency: 'TRY',
    isActive: true,
    sort: 9,
  },
  {
    id: 'incarnation',
    name: 'Karmik & Enkarnasyon Analizi (24 Saat Sınırsız Erişim)',
    description:
      '24 saat boyunca sınırsız Karmik & Enkarnasyon, geçmiş yaşam izleri, sabit yıldız kapıları ve ruhsal misyon analizi + PDF indirme erişimi (Web + Mobil, otomatik yenilenmez).',
    price: '888',
    taxRate: '20',
    currency: 'TRY',
    isActive: true,
    sort: 6,
  },
  {
    id: 'kabbalah',
    name: 'Kabalistik 4 Âlem Analizi (24 Saat Sınırsız Erişim)',
    description:
      '24 saat boyunca sınırsız Kabalistik 4 Âlem (Assiah, Yetzirah, Beriyah, Atzilut), Hayat Ağacı 3 Sütun dengesi ve PDF indirme erişimi (Web + Mobil, otomatik yenilenmez).',
    price: '999',
    taxRate: '20',
    currency: 'TRY',
    isActive: true,
    sort: 7,
  },
  {
    id: 'cosmic-matrix',
    name: '7Layers Kozmik Matris Sentezi (24 Saat Sınırsız Erişim)',
    description:
      '24 saat boyunca sınırsız 7Layers Kozmik Matris çapraz sentezi (Astroloji, 4 Âlem, Human Design, Rune ve Kişisel Tılsım) + PDF indirme erişimi (Web + Mobil, otomatik yenilenmez).',
    price: '1111',
    taxRate: '20',
    currency: 'TRY',
    isActive: true,
    sort: 8,
  },
  {
    id: 'daily-guide-1m',
    name: 'Günlük Meditasyon Rehberi — 1 Aylık Lansman Erişimi (30 Gün)',
    description:
      '30 gün boyunca 4 bilinç katmanı günlük pratik reçetesi, canlı Çakra Hz, Nefes Sayacı ve Altın Meditasyon Saatleri erişimi (Otomatik yenilenmez).',
    price: '369',
    taxRate: '20',
    currency: 'TRY',
    isActive: true,
    sort: 91,
  },
  {
    id: 'daily-guide-3m',
    name: 'Günlük Meditasyon Rehberi — 3 Aylık Mevsimlik Paket (90 Gün)',
    description:
      '90 gün (1 mevsim döngüsü) boyunca tüm 4 bilinç katmanı günlük meditasyon reçeteleri, aylık/yıllık aktif takvim ve canlı frekans-nefes seansı erişimi (Otomatik yenilenmez).',
    price: '1050',
    taxRate: '20',
    currency: 'TRY',
    isActive: true,
    sort: 92,
  },
  {
    id: 'daily-guide-12m',
    name: 'Günlük Meditasyon Rehberi — Yıllık 365 Günlük Takvim Paketi',
    description:
      '365 gün boyunca tam erişim! Yılın her günü aktif bilinç katmanınızı tarayan yıllık takvim ve canlı frekans-nefes seans rehberi (Otomatik yenilenmez).',
    price: '2999',
    taxRate: '20',
    currency: 'TRY',
    isActive: true,
    sort: 93,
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
      '30 gün boyunca Günlük Meditasyon Rehberi, tüm kapsamlı analiz modülleri, Kadim Uygulamalar, 1-2-3. Derece tüm dersler ve Ustalık Locası erişimi.',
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
  await ensureDailyGuideProductsSeeded();
  const [row] = await db.select().from(reportProducts).where(eq(reportProducts.id, id));
  return row ?? null;
}

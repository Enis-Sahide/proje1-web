import fs from 'fs';
import path from 'path';
import { SOCIAL_FONT_SANS, renderSocialSvgToPng } from '@/lib/social/serverFontConfig';
import sharp from 'sharp';
import moment from 'moment-timezone';
import { eq } from 'drizzle-orm';
import {
  Body,
  Ecliptic,
  GeoMoon,
  GeoVector,
  MakeTime,
  SearchGlobalSolarEclipse,
  SearchLunarEclipse,
  SearchMoonPhase,
} from 'astronomy-engine';
import { db } from '@/db/client';
import { hdGates, runes } from '@/db/schema';
import { generateAstrologyChart, ASTRO_CITIES } from '../engine/AstrologyEngine';
import { getSkyAspectInterpretation } from '../engine/SkyAspectInterpretations';
import { generateCurrentSkyOverview } from '../engine/TransitSynthesisEngine';
import {
  GOLDEN_DAWN_36_DECANS,
  ELDER_FUTHARK_24,
  getRuneAettInfo,
  DecanCatalogItem,
  RuneCatalogItem,
} from '../engine/HermeticDailySealEngine';
import { GATE_TITLES } from '../engine/AstroHumanDesignSynthesis';
import { getGateAndLine } from '@/utils/HumanDesignEngine';
import {
  MOON_PHASES_DATA,
  LUNATION_DURATIONS,
  SIGN_LUNATION_INTERPRETATIONS,
  LunationEvent,
  LunationType,
} from '../engine/LunationEngine';
import {
  formatTurkishDateUpper,
  DEFAULT_INSTAGRAM_HASHTAGS,
  enforceInstagramCaptionLimit,
  condenseForSocialCard,
  fitSocialTextBlock,
  measureSvgTextWidthPx,
} from './instagramSkyCardService';
import {
  computeDailySkyHighlights,
  SkyDayCategory,
  SkyVibrationGuide,
} from '../engine/DailySkyHighlightsEngine';

export type InstagramConceptType =
  | 'DAILY_SKY'
  | 'WEEKLY_RUNE'
  | 'WEEKLY_TAROT'
  | 'WEEKLY_HD'
  | 'WEEKLY_CALENDAR'
  | 'LUNATION_SPECIAL';

export const INSTAGRAM_CONCEPT_CATALOG: Record<
  InstagramConceptType,
  {
    id: InstagramConceptType;
    label: string;
    shortBadge: string;
    slideCount: number;
    scheduleSummary: string;
    slideTitles: string[];
  }
> = {
  DAILY_SKY: {
    id: 'DAILY_SKY',
    label: 'Günün Gökyüzü & Birleşik Mühür',
    shortBadge: 'Her Sabah 07:07',
    slideCount: 5,
    scheduleSummary: 'Her sabah 07:07 (TSİ) günlük gökyüzü + aktif HD çizgi, Rune & Tarot görsel mührü',
    slideTitles: [
      '1. Kapak: Hava Durumu, Element & Çakra',
      '2. 8 Boyutlu Yaşam Pusulası',
      '3. Günün Birleşik Kadim Mührü (HD • Rune • Tarot)',
      '4. Bugünün Fırsatları & Destekleri',
      '5. Dikkat Edilmesi Gerekenler & Çağrı',
    ],
  },
  WEEKLY_RUNE: {
    id: 'WEEKLY_RUNE',
    label: 'Yeni Güneş Runesi Dönemi (15° Geçişi)',
    shortBadge: 'Geçişten 1 Akşam Önce',
    slideCount: 4,
    scheduleSummary: 'Güneş yeni 15° Elder Futhark Runesine geçmeden 1 akşam önce (TSİ • ~15 günde bir)',
    slideTitles: [
      '1. Kapak: Açılan 15 Günlük Ana Güneş Runesi',
      '2. İlk 4 Günlük Ay Runeleri Akışı',
      '3. 5–7. Gün Ay Runeleri & Aett Dengesi',
      '4. Dönemin Gölge Uyarısı & Koruma Mührü',
    ],
  },
  WEEKLY_TAROT: {
    id: 'WEEKLY_TAROT',
    label: 'Yeni Hermetik Tarot Dekanı (10° Geçişi)',
    shortBadge: 'Geçişten 1 Akşam Önce',
    slideCount: 4,
    scheduleSummary: 'Güneş yeni 10° Golden Dawn Dekanına geçmeden 1 akşam önce (TSİ • ~10 günde bir)',
    slideTitles: [
      '1. Kapak: Açılan 10 Günlük Ana Güneş Dekan Kartı',
      '2. İlk 4 Günlük Ay Tarot Akışı',
      '3. 5–7. Gün Ay Tarot Akışı',
      '4. Dönemin Hermetik Gölge Uyarısı & Niyet Mührü',
    ],
  },
  WEEKLY_HD: {
    id: 'WEEKLY_HD',
    label: 'Human Design Yeni Kapı Geçişi',
    shortBadge: 'Geçişten 1 Akşam Önce',
    slideCount: 3,
    scheduleSummary: 'Güneş yeni I-Ching Kapısına (5.625°) geçmeden 1 akşam önce (TSİ • ~5.7 günde bir)',
    slideTitles: [
      '1. Kapak: Açılan Güneş & Dünya Kapısı (Gerçek TSİ Süresi)',
      '2. Gölge Frekansı → Armağan Dönüşümü',
      '3. Dönemin Karar Stratejisi & 4 Tip Rehberi',
    ],
  },
  WEEKLY_CALENDAR: {
    id: 'WEEKLY_CALENDAR',
    label: 'Yeni Haftanın Kozmik Takvimi',
    shortBadge: 'Pazar 19:07',
    slideCount: 4,
    scheduleSummary: 'Her Pazar akşamı Pazartesi–Pazar 7 günlük gökyüzü haritası',
    slideTitles: [
      '1. Kapak: Haftanın Şanslı & Dikkat Günleri',
      '2. Pazartesi • Salı • Çarşamba',
      '3. Perşembe • Cuma',
      '4. Cumartesi • Pazar & Kaydet Çağrısı',
    ],
  },
  LUNATION_SPECIAL: {
    id: 'LUNATION_SPECIAL',
    label: 'Yeniay / Dolunay / Tutulma Özel',
    shortBadge: 'Olaydan 1 Gün Önce',
    slideCount: 4,
    scheduleSummary: 'Yeniay, Dolunay veya Tutulmadan 1 gün önceki akşam otomatik paylaşılır',
    slideTitles: [
      '1. Kapak: Yeniay / Dolunay / Tutulma Künyesi',
      '2. Kolektif Mesaj & Arınma Ritüeli',
      '3. 12 Yükselen Burç Etkisi (Koç – Başak)',
      '4. 12 Yükselen Burç Etkisi (Terazi – Balık)',
    ],
  },
};

const CARD_W = 1080;
const CARD_H = 1350;
const FONT_SANS = SOCIAL_FONT_SANS;

const ZODIAC_SIGNS_TR = [
  'Koç',
  'Boğa',
  'İkizler',
  'Yengeç',
  'Aslan',
  'Başak',
  'Terazi',
  'Akrep',
  'Yay',
  'Oğlak',
  'Kova',
  'Balık',
];

const HOUSE_SHORT_AREAS: Record<number, string> = {
  1: 'Kimlik, dış duruş ve kişisel başlangıçlar',
  2: 'Maddi kazanç, para akışı ve özdeğer',
  3: 'İletişim, anlaşmalar, eğitim ve yakın çevre',
  4: 'Ev, aile, yerleşim ve içsel güvenlik',
  5: 'Aşk, yaratıcılık, çocuklar ve yaşam sevinci',
  6: 'Günlük düzen, çalışma ortamı ve beden sağlığı',
  7: 'İkili ilişkiler, evlilik ve ortaklık kararları',
  8: 'Finansal paylaşımlar, borç/alacak ve derin dönüşüm',
  9: 'Uzak hedefler, yurt dışı, hukuk ve yüksek vizyon',
  10: 'Kariyer zirvesi, toplumsal statü ve görünürlük',
  11: 'Sosyal çevre, dostluklar ve gelecek idealleri',
  12: 'Bilinçaltı arınma, ruhsal şifa ve kapanışlar',
};

const TR_FULL_MONTHS = [
  'Ocak',
  'Şubat',
  'Mart',
  'Nisan',
  'Mayıs',
  'Haziran',
  'Temmuz',
  'Ağustos',
  'Eylül',
  'Ekim',
  'Kasım',
  'Aralık',
];

const TR_WEEKDAYS_FULL = [
  'Pazar',
  'Pazartesi',
  'Salı',
  'Çarşamba',
  'Perşembe',
  'Cuma',
  'Cumartesi',
];

function escapeXml(unsafe: string): string {
  return String(unsafe || '')
    .replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}\u{FE0F}]/gu, '')
    .replace(/\s+/g, ' ')
    .trim()
    .replace(/[<>&'"]/g, (c) => {
      switch (c) {
        case '<':
          return '&lt;';
        case '>':
          return '&gt;';
        case '&':
          return '&amp;';
        case "'":
          return '&apos;';
        case '"':
          return '&quot;';
        default:
          return c;
      }
    });
}

function wrapText(rawText: string, maxChars: number, maxLines: number): string[] {
  return fitSocialTextBlock(rawText, [
    { fontSize: 23, lineStep: 33, maxWidthPx: Math.min(880, Math.round(maxChars * 14.8)), maxLines },
  ]).lines;
}

function normalizeDeg(deg: number): number {
  const n = deg % 360;
  return n < 0 ? n + 360 : n;
}

function addDaysIso(baseDateStr: string, delta: number): string {
  return moment
    .tz(baseDateStr, 'YYYY-MM-DD', 'Europe/Istanbul')
    .add(delta, 'days')
    .format('YYYY-MM-DD');
}

function formatDayShortLabel(dateStr: string): string {
  const [y, m, d] = dateStr.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d, 12, 0, 0));
  return `${d} ${TR_FULL_MONTHS[dt.getUTCMonth()]} ${TR_WEEKDAYS_FULL[dt.getUTCDay()]}`;
}

function formatRangeHeader(startDateStr: string, endDateStr: string): string {
  const [, m1, d1] = startDateStr.split('-').map(Number);
  const [y2, m2, d2] = endDateStr.split('-').map(Number);
  return `${d1} ${TR_FULL_MONTHS[m1 - 1].toLocaleUpperCase('tr-TR')} – ${d2} ${TR_FULL_MONTHS[
    m2 - 1
  ].toLocaleUpperCase('tr-TR')} ${y2}`;
}

function getSunLonAtDate(dt: Date): number {
  return normalizeDeg(Ecliptic(GeoVector(Body.Sun, MakeTime(dt), true)).elon);
}

function getSunAndMoonLonAtNoonTr(dateStr: string): {
  sunLon: number;
  moonLon: number;
  sunSignTr: string;
  moonSignTr: string;
} {
  const dt = moment.tz(`${dateStr} 12:00:00`, 'YYYY-MM-DD HH:mm:ss', 'Europe/Istanbul').toDate();
  const t = MakeTime(dt);
  const sunLon = normalizeDeg(Ecliptic(GeoVector(Body.Sun, t, true)).elon);
  const moonLon = normalizeDeg(Ecliptic(GeoMoon(t)).elon);
  const sunSignTr = ZODIAC_SIGNS_TR[Math.floor(sunLon / 30) % 12];
  const moonSignTr = ZODIAC_SIGNS_TR[Math.floor(moonLon / 30) % 12];
  return { sunLon, moonLon, sunSignTr, moonSignTr };
}

type SolarBucketKind = 'HD_GATE' | 'TAROT_DECAN' | 'SOLAR_RUNE';

function getSolarBucketIndex(kind: SolarBucketKind, dt: Date): number {
  const sunLon = getSunLonAtDate(dt);
  if (kind === 'HD_GATE') {
    return getGateAndLine(sunLon).gate;
  }
  if (kind === 'TAROT_DECAN') {
    return Math.floor(sunLon / 10) % 36;
  }
  return Math.floor(normalizeDeg(sunLon - 90) / 15) % 24;
}

function binarySearchTransitionMs(
  kind: SolarBucketKind,
  lowMs: number,
  highMs: number,
  beforeIdx: number
): number {
  let lo = lowMs;
  let hi = highMs;
  for (let i = 0; i < 20; i++) {
    const mid = Math.floor((lo + hi) / 2);
    if (getSolarBucketIndex(kind, new Date(mid)) === beforeIdx) {
      lo = mid;
    } else {
      hi = mid;
    }
  }
  return hi;
}

export interface SolarPeriodWindowTr {
  bucketIndex: number;
  isTomorrowIngress: boolean;
  startDateStrTr: string;
  startTimeStrTr: string;
  endDateStrTr: string;
  endTimeStrTr: string;
  rangeLabel: string;
  sampleMidDate: Date;
}

/**
 * Verilen referans gününe (Europe/Istanbul / TSİ) göre:
 * - Eğer YARIN (00:00..23:59 TSİ) yeni bir HD Kapısı / 10° Tarot Dekanı / 15° Güneş Runesi başlıyorsa
 *   doğrudan YARIN açılacak yeni dönemi (1 akşam önceden ön hazırlık olarak),
 * - Aksi halde (manuel önizlemede) şu an aktif olan dönemi
 * dakika hassasiyetinde gerçek TSİ başlangıç ve bitiş tarih/saatiyle hesaplar.
 */
export function resolveSolarPeriodWindowTr(
  kind: SolarBucketKind,
  referenceDateStr: string
): SolarPeriodWindowTr {
  const tomorrowStr = addDaysIso(referenceDateStr, 1);
  const tomStartMs = moment
    .tz(`${tomorrowStr} 00:00:00`, 'YYYY-MM-DD HH:mm:ss', 'Europe/Istanbul')
    .valueOf();
  const tomEndMs = moment
    .tz(`${tomorrowStr} 23:59:59`, 'YYYY-MM-DD HH:mm:ss', 'Europe/Istanbul')
    .valueOf();

  const idxTomStart = getSolarBucketIndex(kind, new Date(tomStartMs));
  const idxTomEnd = getSolarBucketIndex(kind, new Date(tomEndMs));
  const isTomorrowIngress = idxTomStart !== idxTomEnd;

  const STEP_MS = 12 * 3600 * 1000;
  const MAX_STEPS = 42; // 21 güne kadar güvenli tarama (en uzun dönem ~15.5 gün)

  let entryMs: number;
  let targetIdx: number;

  if (isTomorrowIngress) {
    targetIdx = idxTomEnd;
    entryMs = binarySearchTransitionMs(kind, tomStartMs, tomEndMs, idxTomStart);
  } else {
    const refNoonMs = moment
      .tz(`${referenceDateStr} 12:00:00`, 'YYYY-MM-DD HH:mm:ss', 'Europe/Istanbul')
      .valueOf();
    targetIdx = getSolarBucketIndex(kind, new Date(refNoonMs));
    let cursor = refNoonMs;
    let prevBoundary = refNoonMs;
    for (let s = 0; s < MAX_STEPS; s++) {
      const next = cursor - STEP_MS;
      if (getSolarBucketIndex(kind, new Date(next)) !== targetIdx) {
        prevBoundary = binarySearchTransitionMs(
          kind,
          next,
          cursor,
          getSolarBucketIndex(kind, new Date(next))
        );
        break;
      }
      cursor = next;
    }
    entryMs = prevBoundary;
  }

  // Bitiş anını ileri doğru 12 saatlik adımlarla bulup 20 adımlı ikili aramayla dakikasına sabitle
  let exitMs = entryMs + 5 * 24 * 3600 * 1000;
  let fwdCursor = entryMs + 3600 * 1000;
  for (let s = 0; s < MAX_STEPS; s++) {
    const next = fwdCursor + STEP_MS;
    if (getSolarBucketIndex(kind, new Date(next)) !== targetIdx) {
      exitMs = binarySearchTransitionMs(kind, fwdCursor, next, targetIdx);
      break;
    }
    fwdCursor = next;
  }

  const startM = moment(entryMs).tz('Europe/Istanbul');
  const endM = moment(exitMs).tz('Europe/Istanbul');
  const startDateStrTr = startM.format('YYYY-MM-DD');
  const startTimeStrTr = startM.format('HH:mm');
  const endDateStrTr = endM.format('YYYY-MM-DD');
  const endTimeStrTr = endM.format('HH:mm');

  return {
    bucketIndex: targetIdx,
    isTomorrowIngress,
    startDateStrTr,
    startTimeStrTr,
    endDateStrTr,
    endTimeStrTr,
    rangeLabel: formatRangeHeader(startDateStrTr, endDateStrTr),
    sampleMidDate: new Date(entryMs + 2 * 3600 * 1000),
  };
}

/**
 * Verilen akşam tarihinde (Europe/Istanbul / TSİ) YARIN yeni bir
 * Human Design Kapısı (5.625°), Hermetik Tarot Dekanı (10°) veya Güneş Runesi (15°)
 * başlayıp başlamadığını tek çağrıda kontrol eder.
 */
export function findSolarIngressesHappeningTomorrowTr(todayIstDateStr: string): {
  hdGateTomorrow: boolean;
  tarotDecanTomorrow: boolean;
  solarRuneTomorrow: boolean;
} {
  const tomorrowStr = addDaysIso(todayIstDateStr, 1);
  const tomStart = moment
    .tz(`${tomorrowStr} 00:00:00`, 'YYYY-MM-DD HH:mm:ss', 'Europe/Istanbul')
    .toDate();
  const tomEnd = moment
    .tz(`${tomorrowStr} 23:59:59`, 'YYYY-MM-DD HH:mm:ss', 'Europe/Istanbul')
    .toDate();

  return {
    hdGateTomorrow:
      getSolarBucketIndex('HD_GATE', tomStart) !== getSolarBucketIndex('HD_GATE', tomEnd),
    tarotDecanTomorrow:
      getSolarBucketIndex('TAROT_DECAN', tomStart) !== getSolarBucketIndex('TAROT_DECAN', tomEnd),
    solarRuneTomorrow:
      getSolarBucketIndex('SOLAR_RUNE', tomStart) !== getSolarBucketIndex('SOLAR_RUNE', tomEnd),
  };
}

/**
 * 24 Elder Futhark Runesini font bağımlılığı olmadan saf SVG vektör çizgileriyle çizer
 * (Linux ve Windows sunucularda %100 keskin altın sembol garantisi).
 */
function renderElderFutharkVector(
  runeIndex: number,
  cx: number,
  cy: number,
  height: number,
  strokeColor = '#FDE68A',
  strokeWidth = 5
): string {
  // Normalized -30..30 X, -50..50 Y coordinate space
  const paths: Record<number, string> = {
    0: 'M-14,48 L-14,-48 M-14,-18 L20,-44 M-14,8 L18,-16', // Fehu
    1: 'M-20,48 L-20,-44 L18,-20 L18,48', // Uruz
    2: 'M-14,48 L-14,-48 M-14,-22 L22,2 L-14,24', // Thurisaz
    3: 'M-14,48 L-14,-48 M-14,-34 L20,-12 M-14,-6 L20,16', // Ansuz
    4: 'M-16,48 L-16,-48 L18,-22 L-16,2 L20,46', // Raidho
    5: 'M18,-42 L-18,0 L18,42', // Kenaz
    6: 'M-24,-44 L24,44 M24,-44 L-24,44', // Gebo
    7: 'M-16,48 L-16,-48 L20,-22 L-16,4', // Wunjo
    8: 'M-22,-48 L-22,48 M22,-48 L22,48 M-22,-16 L22,16', // Hagalaz
    9: 'M0,-48 L0,48 M-22,-16 L22,16', // Nauthiz
    10: 'M0,-48 L0,48', // Isa
    11: 'M-6,-44 L22,-16 L-4,10 M6,44 L-22,16 L4,-10', // Jera
    12: 'M0,-46 L0,46 M0,-46 L-22,-20 M0,46 L22,20', // Eihwaz
    13: 'M-18,-46 L-18,46 M-18,-46 L16,-24 L-2,0 L16,24 L-18,46', // Perthro
    14: 'M0,48 L0,-48 M0,-10 L-24,-44 M0,-10 L24,-44', // Algiz
    15: 'M16,-46 L-16,-4 L16,4 L-16,46', // Sowilo
    16: 'M0,48 L0,-46 M-24,-20 L0,-46 L24,-20', // Tiwaz
    17: 'M-16,-48 L-16,48 M-16,-48 L16,-24 L-16,0 L16,24 L-16,48', // Berkano
    18: 'M-24,48 L-24,-44 L0,-14 L24,-44 L24,48', // Ehwaz
    19: 'M-24,48 L-24,-46 M24,48 L24,-46 M-24,-46 L24,2 M24,-46 L-24,2', // Mannaz
    20: 'M-10,48 L-10,-48 L20,-16', // Laguz
    21: 'M0,-36 L26,0 L0,36 L-26,0 Z', // Ingwaz
    22: 'M-24,-44 L-24,44 L24,-44 L24,44 Z', // Dagaz
    23: 'M-22,46 L18,-10 L0,-44 L-18,-10 L22,46', // Othala
  };
  const scale = height / 100;
  const d = paths[runeIndex % 24] || paths[0];
  return `
    <g transform="translate(${cx}, ${cy}) scale(${scale})">
      <path d="${d}" fill="none" stroke="${strokeColor}" stroke-width="${
    strokeWidth / scale
  }" stroke-linecap="round" stroke-linejoin="round"/>
    </g>
  `;
}

function buildConceptFrame(params: {
  subtitleLeft: string;
  slideNumber: number;
  totalSlides: number;
  accentHex: string;
  hasLogo: boolean;
  footerCallout: string;
}): { defs: string; frameStart: string; footer: string } {
  const { subtitleLeft, slideNumber, totalSlides, accentHex, hasLogo, footerCallout } = params;
  const pillText =
    slideNumber < totalSlides
      ? `${slideNumber} / ${totalSlides}  •  KAYDIR ›`
      : `${totalSlides} / ${totalSlides}  •  7LAYERS.TR`;

  const dotsStartX = 540 - ((totalSlides - 1) * 24) / 2;
  const dotsSvg = Array.from({ length: totalSlides })
    .map((_, idx) => {
      const active = idx + 1 === slideNumber;
      return `<circle cx="${dotsStartX + idx * 24}" cy="1294" r="${active ? 6 : 4}" fill="${
        active ? accentHex : '#FFFFFF'
      }" fill-opacity="${active ? '1' : '0.28'}" />`;
    })
    .join('');

  const brandX = hasLogo ? 142 : 72;

  const defs = `
    <defs>
      <linearGradient id="bgMain" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#05070E"/>
        <stop offset="50%" stop-color="#0A0F1E"/>
        <stop offset="100%" stop-color="#130826"/>
      </linearGradient>
      <linearGradient id="accentBorder" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="${accentHex}" stop-opacity="0.78"/>
        <stop offset="50%" stop-color="#D4AF37" stop-opacity="0.38"/>
        <stop offset="100%" stop-color="${accentHex}" stop-opacity="0.78"/>
      </linearGradient>
      <radialGradient id="topGlow" cx="50%" cy="10%" r="55%">
        <stop offset="0%" stop-color="${accentHex}" stop-opacity="0.18"/>
        <stop offset="100%" stop-color="${accentHex}" stop-opacity="0"/>
      </radialGradient>
    </defs>
  `;

  const frameStart = `
    <rect width="${CARD_W}" height="${CARD_H}" fill="url(#bgMain)"/>
    <rect width="${CARD_W}" height="${CARD_H}" fill="url(#topGlow)"/>
    <circle cx="540" cy="675" r="455" fill="none" stroke="${accentHex}" stroke-opacity="0.05" stroke-width="1.5"/>
    <circle cx="540" cy="675" r="320" fill="none" stroke="#D4AF37" stroke-opacity="0.04" stroke-width="1"/>

    <rect x="26" y="26" width="${CARD_W - 52}" height="${CARD_H - 52}" rx="38" fill="none" stroke="url(#accentBorder)" stroke-width="2.2"/>
    <rect x="36" y="36" width="${CARD_W - 72}" height="${CARD_H - 72}" rx="30" fill="none" stroke="#FFFFFF" stroke-opacity="0.06" stroke-width="1"/>

    <text x="${brandX}" y="84" font-family="${FONT_SANS}" font-size="22" font-weight="800" fill="#D4AF37" letter-spacing="2.4">
      7LAYERS KADİM REHBER
    </text>
    <text x="${brandX}" y="113" font-family="${FONT_SANS}" font-size="17" font-weight="600" fill="#94A3B8" letter-spacing="1.1">
      ${escapeXml(subtitleLeft)}
    </text>

    <rect x="802" y="64" width="206" height="44" rx="22" fill="#FFFFFF" fill-opacity="0.06" stroke="${accentHex}" stroke-opacity="0.5" stroke-width="1.2"/>
    <text x="905" y="92" font-family="${FONT_SANS}" font-size="16" font-weight="800" fill="#FDE68A" text-anchor="middle" letter-spacing="1.1">
      ${pillText}
    </text>

    <line x1="68" y1="138" x2="1012" y2="138" stroke="#FFFFFF" stroke-opacity="0.1" stroke-width="1"/>
  `;

  const footer = `
    <line x1="68" y1="1238" x2="1012" y2="1238" stroke="#FFFFFF" stroke-opacity="0.09" stroke-width="1"/>
    <text x="72" y="1272" font-family="${FONT_SANS}" font-size="18" font-weight="700" fill="#D4AF37" letter-spacing="0.8">
      @7layers.tr
    </text>
    <text x="1008" y="1272" font-family="${FONT_SANS}" font-size="17" font-weight="600" fill="#CBD5E1" text-anchor="end">
      ${escapeXml(footerCallout)}
    </text>
    ${dotsSvg}
  `;

  return { defs, frameStart, footer };
}

async function finalizeSvgToJpeg(fullSvg: string): Promise<Buffer> {
  const logoPath = path.join(process.cwd(), 'public', 'gold-logo.png');
  const hasLogo = fs.existsSync(logoPath);
  let pipeline = sharp(renderSocialSvgToPng(fullSvg));
  if (hasLogo) {
    try {
      const resizedLogo = await sharp(logoPath).resize(56, 56, { fit: 'contain' }).png().toBuffer();
      pipeline = pipeline.composite([{ input: resizedLogo, top: 60, left: 72 }]);
    } catch {
      // ignore
    }
  }
  return pipeline.jpeg({ quality: 93, mozjpeg: true }).toBuffer();
}

// ============================================================================
// 1) HAFTALIK RUNE TAKVİMİ (SALI 19:07 — 4 SLAYT)
// ============================================================================
interface WeeklyRuneDayItem {
  dateStr: string;
  dayLabel: string;
  moonSignTr: string;
  runeIdx: number;
  rune: RuneCatalogItem;
  aettName: string;
}

export async function computeWeeklyRuneData(referenceDateStr: string) {
  const win = resolveSolarPeriodWindowTr('SOLAR_RUNE', referenceDateStr);
  const sunLon = getSunLonAtDate(win.sampleMidDate);
  const sunSignTr = ZODIAC_SIGNS_TR[Math.floor(sunLon / 30) % 12];
  const solarRuneIdx = win.bucketIndex;
  const solarRune = ELDER_FUTHARK_24[solarRuneIdx] || ELDER_FUTHARK_24[0];
  const solarAett = getRuneAettInfo(solarRuneIdx);

  let dbMeaning = '';
  try {
    const dbRows = await db.select().from(runes);
    const matched = dbRows.find(
      (r) => r.name.toLowerCase().includes(solarRune.name.toLowerCase())
    );
    const d = matched?.data as Record<string, unknown> | undefined;
    if (d) {
      dbMeaning = String(d.meaning || d.general || d.description || '');
    }
  } catch {
    // fallback to engine copy
  }

  const daysStartStr = win.isTomorrowIngress ? win.startDateStrTr : referenceDateStr;
  const days: WeeklyRuneDayItem[] = [];
  for (let i = 0; i < 7; i++) {
    const dStr = addDaysIso(daysStartStr, i);
    const { moonLon, moonSignTr } = getSunAndMoonLonAtNoonTr(dStr);
    const mIdx = Math.floor(normalizeDeg(moonLon - 90) / 15) % 24;
    days.push({
      dateStr: dStr,
      dayLabel: formatDayShortLabel(dStr),
      moonSignTr,
      runeIdx: mIdx,
      rune: ELDER_FUTHARK_24[mIdx] || ELDER_FUTHARK_24[0],
      aettName: getRuneAettInfo(mIdx).name,
    });
  }

  return {
    startDateStr: win.startDateStrTr,
    endDateStr: win.endDateStrTr,
    startTimeStrTr: win.startTimeStrTr,
    endTimeStrTr: win.endTimeStrTr,
    isTomorrowIngress: win.isTomorrowIngress,
    rangeLabel: win.rangeLabel,
    sunSignTr,
    solarRuneIdx,
    solarRune,
    solarAett,
    dbMeaning,
    days,
  };
}

// ============================================================================
// 2) YENİ HERMETİK TAROT DEKAN GEÇİŞİ (10° GEÇİŞİNDEN 1 AKŞAM ÖNCE — 4 SLAYT)
// ============================================================================
interface WeeklyTarotDayItem {
  dateStr: string;
  dayLabel: string;
  moonSignTr: string;
  moonDecanNo: number;
  decanIdx: number;
  card: DecanCatalogItem;
}

export function computeWeeklyTarotData(referenceDateStr: string) {
  const win = resolveSolarPeriodWindowTr('TAROT_DECAN', referenceDateStr);
  const sunLon = getSunLonAtDate(win.sampleMidDate);
  const sunSignTr = ZODIAC_SIGNS_TR[Math.floor(sunLon / 30) % 12];
  const sunDecanIdx = win.bucketIndex;
  const sunDecanNo = (sunDecanIdx % 3) + 1;
  const sunCard = GOLDEN_DAWN_36_DECANS[sunDecanIdx] || GOLDEN_DAWN_36_DECANS[0];

  const daysStartStr = win.isTomorrowIngress ? win.startDateStrTr : referenceDateStr;
  const days: WeeklyTarotDayItem[] = [];
  for (let i = 0; i < 7; i++) {
    const dStr = addDaysIso(daysStartStr, i);
    const { moonLon, moonSignTr } = getSunAndMoonLonAtNoonTr(dStr);
    const mIdx = Math.floor(moonLon / 10) % 36;
    days.push({
      dateStr: dStr,
      dayLabel: formatDayShortLabel(dStr),
      moonSignTr,
      moonDecanNo: (mIdx % 3) + 1,
      decanIdx: mIdx,
      card: GOLDEN_DAWN_36_DECANS[mIdx] || GOLDEN_DAWN_36_DECANS[0],
    });
  }

  return {
    startDateStr: win.startDateStrTr,
    endDateStr: win.endDateStrTr,
    startTimeStrTr: win.startTimeStrTr,
    endTimeStrTr: win.endTimeStrTr,
    isTomorrowIngress: win.isTomorrowIngress,
    rangeLabel: win.rangeLabel,
    sunSignTr,
    sunDecanNo,
    sunCard,
    days,
  };
}

// ============================================================================
// 4) HUMAN DESIGN YENİ KAPI GEÇİŞİ (5.625° GEÇİŞİNDEN 1 AKŞAM ÖNCE — 3 SLAYT)
// ============================================================================
export async function computeWeeklyHumanDesignData(referenceDateStr: string) {
  const win = resolveSolarPeriodWindowTr('HD_GATE', referenceDateStr);
  const sunLon = getSunLonAtDate(win.sampleMidDate);
  const sunSignTr = ZODIAC_SIGNS_TR[Math.floor(sunLon / 30) % 12];
  const earthLon = normalizeDeg(sunLon + 180);
  const earthSignTr = ZODIAC_SIGNS_TR[Math.floor(earthLon / 30) % 12];

  const sunGL = getGateAndLine(sunLon);
  const earthGL = getGateAndLine(earthLon);

  const sunMeta = GATE_TITLES[sunGL.gate] || {
    title: `${sunGL.gate}. Kapı Bilinci`,
    gift: 'Yüksek Farkındalık',
    shadow: 'Tepkisellik',
  };
  const earthMeta = GATE_TITLES[earthGL.gate] || {
    title: `${earthGL.gate}. Kapı Topraklanması`,
    gift: 'İçsel Denge',
    shadow: 'Dengesizlik',
  };

  let dbSunRow: {
    title: string | null;
    iching: string | null;
    astrology: string | null;
    biology: string | null;
    description: string | null;
  } | null = null;

  try {
    const rows = await db.select().from(hdGates).where(eq(hdGates.id, sunGL.gate)).limit(1);
    dbSunRow = rows[0] || null;
  } catch {
    // fallback
  }

  return {
    startDateStr: win.startDateStrTr,
    endDateStr: win.endDateStrTr,
    startTimeStrTr: win.startTimeStrTr,
    endTimeStrTr: win.endTimeStrTr,
    isTomorrowIngress: win.isTomorrowIngress,
    rangeLabel: win.rangeLabel,
    sunSignTr,
    earthSignTr,
    sunGate: sunGL.gate,
    sunLine: sunGL.line,
    earthGate: earthGL.gate,
    earthLine: earthGL.line,
    sunMeta,
    earthMeta,
    ichingName: dbSunRow?.iching || `${sunGL.gate}. I-Ching Arketipi`,
    biologyName: dbSunRow?.biology || 'Sinir Sistemi & Enerji Merkezi',
    description:
      dbSunRow?.description ||
      `Güneş ${sunGL.gate}. Kapıdan (${sunMeta.title}) geçerken kolektif bilinçte "${sunMeta.shadow}" gölgesinden çıkıp "${sunMeta.gift}" armağanına yükselme fırsatı açılır. Dünya ise karşı kutupta ${earthGL.gate}. Kapı (${earthMeta.title}) ile sizi fiziksel olarak topraklar.`,
  };
}

// ============================================================================
// 6) YENİ HAFTANIN KOZMİK TAKVİMİ (PAZAR 19:07 — 4 SLAYT)
// ============================================================================
export async function computeWeeklySkyCalendarData(baseDateStr: string) {
  // Her zaman Pazartesi - Pazar (7 tam gün) aralığını kapsar:
  // Pazartesi günü bakılırsa o haftanın Pazartesi-Pazar'ı; Salı-Pazar arası bakılırsa yaklaşan Pazartesi-Pazar
  const baseMoment = moment.tz(baseDateStr, 'YYYY-MM-DD', 'Europe/Istanbul');
  const dow = baseMoment.day(); // 0=Pazar, 1=Pazartesi ... 6=Cumartesi
  const daysUntilMonday = dow === 1 ? 0 : dow === 0 ? 1 : 8 - dow;
  const startMoment = baseMoment.clone().add(daysUntilMonday, 'days');
  const startDateStr = startMoment.format('YYYY-MM-DD');
  const endDateStr = startMoment.clone().add(6, 'days').format('YYYY-MM-DD');

  const days: Array<{
    dateStr: string;
    dayLabel: string;
    dayShort: string;
    weekdayName: string;
    moonSign: string;
    avgScore: number;
    tone: SkyDayCategory;
    eventSummary: string;
    keyActionLine: string;
    timingLine: string;
    vibrationGuide: SkyVibrationGuide | null;
    topTag: string;
    miniSummary: string;
  }> = [];

  for (let i = 0; i < 7; i++) {
    const dStr = addDaysIso(startDateStr, i);
    const hl = computeDailySkyHighlights(dStr, 'Europe/Istanbul');
    days.push({
      dateStr: dStr,
      dayLabel: hl.dayFullTr,
      dayShort: hl.dayShortTr,
      weekdayName: hl.weekdayTr,
      moonSign: hl.moonSignTr,
      avgScore: hl.score,
      tone: hl.category,
      eventSummary: hl.eventSummary,
      keyActionLine: hl.keyActionLine,
      timingLine: hl.timingLine,
      vibrationGuide: hl.vibrationGuide,
      topTag: hl.bottomAstroLine,
      miniSummary: hl.primaryTag,
    });
  }

  const favorableDays = days.filter((d) => d.tone === 'FAVORABLE').map((d) => d.dayShort);
  const vibrationDays = days.filter((d) => d.tone === 'VIBRATION').map((d) => d.dayShort);
  const cautionDays = days.filter((d) => d.tone === 'CAUTION').map((d) => d.dayShort);
  const normalDays = days.filter((d) => d.tone === 'NORMAL').map((d) => d.dayShort);

  return {
    startDateStr,
    endDateStr,
    rangeLabel: formatRangeHeader(startDateStr, endDateStr),
    days,
    favorableDays,
    vibrationDays,
    cautionDays,
    normalDays,
  };
}

// ============================================================================
// 7) YENİAY / DOLUNAY / TUTULMA ÖZEL REHBERİ (OLAYDAN 1 GÜN ÖNCE — 4 SLAYT)
// ============================================================================
function findNextAstronomicalLunation(fromDate: Date): LunationEvent {
  // 1) Önce statik hassas tabloda gelecek/yakın olay var mı bak
  const fromMs = fromDate.getTime() - 12 * 3600 * 1000;
  const upcomingStatic = MOON_PHASES_DATA.filter(
    (ev) => new Date(ev.utcDate).getTime() >= fromMs
  ).sort((a, b) => new Date(a.utcDate).getTime() - new Date(b.utcDate).getTime());

  if (upcomingStatic.length > 0) {
    return upcomingStatic[0];
  }

  // 2) 2027 ve sonrası tüm yıllar için astronomy-engine ile dinamik hesapla
  const searchStart = new Date(fromMs);
  const nextNew = SearchMoonPhase(0, searchStart, 40);
  const nextFull = SearchMoonPhase(180, searchStart, 40);

  const pickNew =
    nextNew && (!nextFull || nextNew.date.getTime() <= nextFull.date.getTime());
  const chosenTime = (pickNew ? nextNew : nextFull)!;
  const chosenDate = chosenTime.date;

  let phase: LunationType = pickNew ? 'new_moon' : 'full_moon';
  let phaseName = pickNew ? 'Yeni Ay' : 'Dolunay';

  try {
    if (pickNew) {
      const solEc = SearchGlobalSolarEclipse(new Date(chosenDate.getTime() - 3 * 86400000));
      if (solEc && Math.abs(solEc.peak.date.getTime() - chosenDate.getTime()) < 2 * 86400000) {
        phase = 'solar_eclipse';
        phaseName = 'Güneş Tutulması';
      }
    } else {
      const lunEc = SearchLunarEclipse(new Date(chosenDate.getTime() - 3 * 86400000));
      if (lunEc && Math.abs(lunEc.peak.date.getTime() - chosenDate.getTime()) < 2 * 86400000) {
        phase = 'lunar_eclipse';
        phaseName = 'Ay Tutulması';
      }
    }
  } catch {
    // keep standard new/full moon
  }

  const lon = pickNew
    ? normalizeDeg(Ecliptic(GeoVector(Body.Sun, chosenTime, true)).elon)
    : normalizeDeg(Ecliptic(GeoMoon(chosenTime)).elon);

  const signIdx = Math.floor(lon / 30) % 12;
  const degInSign = Math.floor(lon % 30);

  return {
    utcDate: chosenDate.toISOString(),
    phase,
    phaseName,
    sign: ZODIAC_SIGNS_TR[signIdx],
    signSymbol: '',
    degree: `${degInSign}°`,
  };
}

/**
 * Verilen akşam tarihinde (örn. 2026-12-23 akşamı) YARIN (2026-12-24 TR saatiyle)
 * gerçekleşecek bir Yeniay / Dolunay / Tutulma olup olmadığını kontrol eder.
 */
export function findLunationHappeningTomorrow(todayIstDateStr: string): LunationEvent | null {
  const tomorrowDateStr = addDaysIso(todayIstDateStr, 1);
  const startCheck = moment
    .tz(`${tomorrowDateStr} 00:00:00`, 'YYYY-MM-DD HH:mm:ss', 'Europe/Istanbul')
    .toDate();

  // Statik listede yarın (TR saatiyle) gerçekleşen var mı?
  for (const ev of MOON_PHASES_DATA) {
    const evIstDate = moment(ev.utcDate).tz('Europe/Istanbul').format('YYYY-MM-DD');
    if (evIstDate === tomorrowDateStr) {
      return ev;
    }
  }

  // 2027+ dinamik kontrol
  const dyn = findNextAstronomicalLunation(startCheck);
  const dynIstDate = moment(dyn.utcDate).tz('Europe/Istanbul').format('YYYY-MM-DD');
  return dynIstDate === tomorrowDateStr ? dyn : null;
}

export function computeLunationSpecialData(referenceDateStr: string) {
  const tomorrowMatch = findLunationHappeningTomorrow(referenceDateStr);
  const refDate = moment
    .tz(`${referenceDateStr} 00:00:00`, 'YYYY-MM-DD HH:mm:ss', 'Europe/Istanbul')
    .toDate();
  const event = tomorrowMatch || findNextAstronomicalLunation(refDate);

  const evMomentTr = moment(event.utcDate).tz('Europe/Istanbul');
  const evDateStrTr = evMomentTr.format('YYYY-MM-DD');
  const evTimeStrTr = evMomentTr.format('HH:mm');
  const isTomorrow = evDateStrTr === addDaysIso(referenceDateStr, 1);
  const isToday = evDateStrTr === referenceDateStr;

  const duration = LUNATION_DURATIONS[event.phase];
  const signInterp = SIGN_LUNATION_INTERPRETATIONS[event.sign]?.[event.phase] || {
    title: `${event.sign} Burcunda ${event.phaseName} Kapısı`,
    collective: duration.description,
    ritual: 'Sessiz bir alanda niyetinizi kağıda yazıp derin nefeslerle merkezlenin.',
  };

  const eventSignIdx = Math.max(0, ZODIAC_SIGNS_TR.indexOf(event.sign));
  const risingImpacts = ZODIAC_SIGNS_TR.map((risingSign, rIdx) => {
    const houseNum = ((eventSignIdx - rIdx + 12) % 12) + 1;
    return {
      risingSign,
      houseNum,
      areaText: HOUSE_SHORT_AREAS[houseNum] || 'Yaşam dengesi',
    };
  });

  return {
    event,
    evDateStrTr,
    evTimeStrTr,
    isTomorrow,
    isToday,
    duration,
    signInterp,
    risingImpacts,
  };
}

// ============================================================================
// CAPTION BUILDER & SLIDE RENDERER FOR ALL 5 NEW CONCEPTS
// ============================================================================
export async function buildConceptCaption(
  concept: Exclude<InstagramConceptType, 'DAILY_SKY'>,
  dateStr: string,
  customHashtags?: string | null
): Promise<{ headline: string; subHeadline: string; caption: string; slideTitles?: string[] }> {
  const tags = (customHashtags && customHashtags.trim()) || DEFAULT_INSTAGRAM_HASHTAGS;

  if (concept === 'WEEKLY_RUNE') {
    const d = await computeWeeklyRuneData(dateStr);
    const dayLines = d.days
      .map((it) => `• ${it.dayLabel}: ${it.rune.name} (${it.rune.shortTag})`)
      .join('\n');
    const whenBanner = d.isTomorrowIngress
      ? `YARIN (${formatDayShortLabel(d.startDateStr)} • Saat ${d.startTimeStrTr} TSİ) YENİ 15° RUNE DÖNEMİ AÇILIYOR!`
      : `${d.rangeLabel} (${d.startTimeStrTr} – ${d.endTimeStrTr} TSİ) | AKTİF 15° GÜNEŞ RUNESİ DÖNEMİ`;
    return {
      headline: `${d.isTomorrowIngress ? 'Yarın Yeni Rune Dönemi:' : 'Aktif Güneş Runesi:'} ${d.solarRune.name} (${d.solarRune.shortTag})`,
      subHeadline: `${d.rangeLabel} • Başlangıç: ${d.startTimeStrTr} TSİ • ${d.solarAett.name}`,
      caption: enforceInstagramCaptionLimit(
        [
          `ᚱ ${whenBanner}`,
          `⏳ Gerçek Astronomik Süre (TSİ): ${formatDayShortLabel(d.startDateStr)} ${d.startTimeStrTr} – ${formatDayShortLabel(d.endDateStr)} ${d.endTimeStrTr}`,
          '',
          `🔥 Dönemin Ana Güneş Runesi: ${d.solarRune.name} (${d.solarAett.name} — ${d.solarAett.theme})`,
          `✨ Işık Bilgeliği: ${d.solarRune.lightLesson}`,
          `⚠️ Gölge Uyarısı: ${d.solarRune.shadowAlert}`,
          '',
          '🌙 Dönemin İlk 7 Günlük Ay Runeleri Akışı:',
          dayLines,
          '',
          `🕯️ Dönemin Runik Niyet Mührü: ${d.solarRune.dailyIntention}`,
          '',
          '📌 Dönem boyunca dönüp bakmak için gönderiyi KAYDEDİN ve sevdiklerinizle paylaşın.',
          '📲 Kişisel Doğum Runeniz ve günlük Hermetik mührünüz için: 7layers.tr & 7Layers Mobil Uygulaması (Profildeki bağlantıda)',
        ],
        `${tags} #rune #elderfuthark #runiktakvim #kadimbilgelik`,
        2150
      ),
    };
  }

  if (concept === 'WEEKLY_TAROT') {
    const d = computeWeeklyTarotData(dateStr);
    const dayLines = d.days
      .map((it) => `• ${it.dayLabel}: ${it.card.cardName} (${it.card.shortTag})`)
      .join('\n');
    const whenBanner = d.isTomorrowIngress
      ? `YARIN (${formatDayShortLabel(d.startDateStr)} • Saat ${d.startTimeStrTr} TSİ) YENİ 10° DEKAN DÖNEMİ BAŞLIYOR!`
      : `${d.rangeLabel} (${d.startTimeStrTr} – ${d.endTimeStrTr} TSİ) | AKTİF 10° HERMETİK DEKAN DÖNEMİ`;
    return {
      headline: `${d.isTomorrowIngress ? 'Yarın Yeni Tarot Dekanı:' : 'Hermetik Tarot Dekanı:'} ${d.sunCard.cardName} (${d.sunCard.shortTag})`,
      subHeadline: `${d.rangeLabel} • Güneş ${d.sunSignTr} ${d.sunDecanNo}. Dekan (${d.startTimeStrTr} TSİ)`,
      caption: enforceInstagramCaptionLimit(
        [
          `🔮 ${whenBanner}`,
          `⏳ Gerçek Astronomik Süre (TSİ): ${formatDayShortLabel(d.startDateStr)} ${d.startTimeStrTr} – ${formatDayShortLabel(d.endDateStr)} ${d.endTimeStrTr}`,
          '',
          `☉ Dönemin Ana Güneş Dekan Kartı: ${d.sunCard.cardName} (${d.sunSignTr} ${d.sunDecanNo}. Dekan)`,
          `✨ Işık Dersi: ${d.sunCard.lightLesson}`,
          `⚠️ Gölge Uyarısı: ${d.sunCard.shadowAlert}`,
          '',
          '🌙 Dönemin İlk 7 Günlük Ay Tarot Kartları:',
          dayLines,
          '',
          `🗝️ Dönemin Niyet Mührü: ${d.sunCard.dailyIntention}`,
          '',
          '📌 Gerçek astronomik 10° Golden Dawn Zodyak Dekan geçişidir. Dönem boyu bakmak için KAYDEDİN!',
          '📲 Kişisel doğum dekanınız ve günlük çakra/meditasyon rehberiniz için: 7layers.tr & 7Layers Mobil Uygulaması (Profildeki bağlantıda)',
        ],
        `${tags} #tarot #hermetiktarot #dekantarot #farkındalık`,
        2150
      ),
    };
  }

  if (concept === 'WEEKLY_HD') {
    const d = await computeWeeklyHumanDesignData(dateStr);
    const whenBanner = d.isTomorrowIngress
      ? `YARIN (${formatDayShortLabel(d.startDateStr)} • Saat ${d.startTimeStrTr} TSİ) GÜNEŞ ${d.sunGate}. KAPIYA GEÇİYOR!`
      : `${d.rangeLabel} | AKTİF HUMAN DESIGN GÖKYÜZÜ KAPISI (${d.sunGate}. KAPI)`;
    return {
      headline: `${d.isTomorrowIngress ? 'Yarın Açılan HD Kapısı' : 'Human Design'} ${d.sunGate}. Kapı: ${d.sunMeta.title}`,
      subHeadline: `${d.rangeLabel} (${d.startTimeStrTr} TSİ) • Dengeleyici Dünya: ${d.earthGate}. Kapı`,
      caption: enforceInstagramCaptionLimit(
        [
          `🧬 ${whenBanner}`,
          `⏳ Gerçek Kapı Süresi (TSİ): ${formatDayShortLabel(d.startDateStr)} ${d.startTimeStrTr} – ${formatDayShortLabel(d.endDateStr)} ${d.endTimeStrTr}`,
          '',
          `☉ Açılan Güneş Kapısı: ${d.sunGate}. Kapı — ${d.sunMeta.title} (${d.sunSignTr})`,
          `⊕ Dengeleyici Dünya Kapısı: ${d.earthGate}. Kapı — ${d.earthMeta.title} (${d.earthSignTr})`,
          '',
          `⚠️ Gölge Frekansı (Düşük Bilinç): ${d.sunMeta.shadow}`,
          `✨ Armağan Frekansı (Yüksek Bilinç): ${d.sunMeta.gift}`,
          '',
          `📖 Kolektif Enerji Mesajı: ${d.description}`,
          '',
          '📲 Kapı analizinin tamamı ve kendi Human Design haritanız için: 7layers.tr/analysis/human-design & 7Layers Mobil Uygulaması',
        ],
        `${tags} #humandesign #insantasarımı #iching #frekansdönüşümü`,
        2150
      ),
    };
  }

  if (concept === 'WEEKLY_CALENDAR') {
    const d = await computeWeeklySkyCalendarData(dateStr);
    const dayLines = d.days
      .map(
        (it) =>
          `• ${it.dayLabel}: ${
            it.tone === 'FAVORABLE'
              ? '🌟 Destekleyici Akış'
              : it.tone === 'VIBRATION'
              ? '⚡ Titreşime Göre (Çift Yönlü)'
              : it.tone === 'CAUTION'
              ? '⚠️ Sabır & Tedbir'
              : '🔹 Normal Akış'
          } — ${it.miniSummary}`
      )
      .join('\n');
    const dynamicSlides = [
      '1. Kapak: Destekleyici • Titreşime Göre • Dikkat Günleri',
      `2. ${d.days.slice(0, 3).map((x) => x.weekdayName).join(' • ')}`,
      `3. ${d.days.slice(3, 5).map((x) => x.weekdayName).join(' • ')}`,
      `4. ${d.days.slice(5, 7).map((x) => x.weekdayName).join(' • ')} & Çağrı`,
    ];
    return {
      headline: `Yeni Haftanın Kozmik Gökyüzü Takvimi (${d.rangeLabel})`,
      subHeadline: `Destekleyici: ${d.favorableDays.join(', ') || 'Dengeli'} • Titreşime Göre: ${
        d.vibrationDays.join(', ') || 'Akıcı'
      }`,
      slideTitles: dynamicSlides,
      caption: enforceInstagramCaptionLimit(
        [
          `🗓️ ${d.rangeLabel} | YENİ HAFTANIN 7 GÜNLÜK KOZMİK YOL HARİTASI`,
          '',
          `🌟 Destekleyici & Akıcı Günler: ${d.favorableDays.join(', ') || 'Sakin ve dengeli akış'}`,
          `⚡ Titreşime Göre (Bilinç Sıçraması) Günleri: ${
            d.vibrationDays.join(', ') || 'Bu hafta çift kutuplu sert eşik yok'
          }`,
          `⚠️ Sabır & Dikkat İsteyen Günler: ${d.cautionDays.join(', ') || 'Yumuşak geçişli hafta'}`,
          ...(d.normalDays.length > 0
            ? [`🔹 Normal Akış Günleri: ${d.normalDays.join(', ')}`]
            : []),
          '',
          '📊 Gün Gün Haftalık Gökyüzü Gündemi (Burç Geçişleri • Retro/İleri • Tam Pik Açılar • Ay Boşlukta):',
          dayLines,
          '',
          '🔎 Detaylı Günlük Açı Takvimi: Bu özette her günün en belirleyici ana gökyüzü teması paylaşılmıştır. O gün kesinleşen diğer tüm önemli gezegen ve Ay açılarını, saatlik gökyüzü zaman çizelgesini ve doğum haritanıza özel etkilerini 7layers.tr ("Anlık Gökyüzü Analizi" sayfası) ve 7Layers Mobil Uygulamamız üzerinden detaylıca inceleyebilirsiniz.',
          '💡 "Titreşime Göre" günlerinde üst oktav veya çift kutuplu açılar çalışır: merkezde ve şahit bilinçte kalırsanız kuantum sıçrama, tepkisel egoya düşerseniz gerilim üretir.',
          '👉 Her günün yüksek/düşük titreşim rehberi ve saat notları için görseli yana kaydırın; tüm hafta bakmak için gönderiyi KAYDEDİN!',
          '📲 Canlı Gökyüzü Zaman Çizelgesi ve kişisel doğum haritanız için: 7layers.tr & 7Layers Mobil Uygulaması (Profildeki bağlantıda)',
        ],
        `${tags} #haftalıkburç #haftalıkgökyüzü #astrolojitakvimi #bilinçsıçraması`,
        2150
      ),
    };
  }

  // LUNATION_SPECIAL
  const d = computeLunationSpecialData(dateStr);
  const whenPrefix = d.isTomorrow
    ? `YARIN (${formatTurkishDateUpper(d.evDateStrTr)} • Saat ${d.evTimeStrTr})`
    : `${formatTurkishDateUpper(d.evDateStrTr)} • Saat ${d.evTimeStrTr}`;

  return {
    headline: `${d.event.sign} Burcunda ${d.event.degree} ${d.event.phaseName}: ${d.signInterp.title}`,
    subHeadline: `${whenPrefix} • Etki Süresi: ${d.duration.totalDuration}`,
    caption: enforceInstagramCaptionLimit(
      [
        `🌕 ${whenPrefix} | ${d.event.sign.toLocaleUpperCase('tr-TR')} BURCUNDA ${d.event.phaseName.toLocaleUpperCase('tr-TR')}!`,
        '',
        `✨ Ana Tema: ${d.signInterp.title}`,
        `⏳ Etki Süresi: ${d.duration.totalDuration} (Zirve Penceresi: ${d.duration.peakWindow})`,
        '',
        `🌌 Kolektif Mesaj: ${d.signInterp.collective}`,
        `🕯️ Niyet & Arınma Önerisi: ${d.signInterp.ritual}`,
        '',
        '👉 Yükselen burcunuza göre hangi yaşam alanınızın tetiklendiğini görmek için görseli yana kaydırın ve kendi yükselen burcunuzu yorumlara yazın!',
        '📲 Burç etkilerinin tamamı, canlı gökyüzü akışı ve kişisel harita yerleşiminiz için: 7layers.tr & 7Layers Mobil Uygulaması (Profildeki bağlantıda)',
      ],
      `${tags} #${d.event.phaseName.toLowerCase().replace(/\s+/g, '')} #dolunay #yeniay #tutulma #12burç`,
      2150
    ),
  };
}

export async function renderConceptSlide(
  concept: Exclude<InstagramConceptType, 'DAILY_SKY'>,
  dateStr: string,
  slideNumber: number
): Promise<Buffer> {
  const logoPath = path.join(process.cwd(), 'public', 'gold-logo.png');
  const hasLogo = fs.existsSync(logoPath);
  const meta = INSTAGRAM_CONCEPT_CATALOG[concept];
  const safeSlide = Math.max(1, Math.min(meta.slideCount, slideNumber));

  // ── 1) YENİ 15° GÜNEŞ RUNESİ DÖNEMİ (4 SLAYT) ─────────────────────────────
  if (concept === 'WEEKLY_RUNE') {
    const d = await computeWeeklyRuneData(dateStr);
    const accent = '#F59E0B';
    const { defs, frameStart, footer } = buildConceptFrame({
      subtitleLeft: `15° GÜNEŞ RUNESİ DÖNEMİ • ${d.rangeLabel}`,
      slideNumber: safeSlide,
      totalSlides: 4,
      accentHex: accent,
      hasLogo,
      footerCallout:
        safeSlide < 4
          ? 'Günlük Ay Runeleri Akışı için kaydırın ›'
          : 'Kişisel Doğum Runeniz için: 7layers.tr',
    });

    let body = '';
    if (safeSlide === 1) {
      const lightLines = wrapText(d.solarRune.lightLesson, 58, 3);
      const extraLines = wrapText(
        d.dbMeaning ||
          `Güneş ${d.sunSignTr} burcunda ilerlerken 15 günlük ${d.solarRune.name} Runesi kolektif alanı yönetiyor.`,
        60,
        3
      );
      body = `
        <rect x="68" y="160" width="944" height="530" rx="30" fill="#0B0F1C" fill-opacity="0.92" stroke="${accent}" stroke-opacity="0.45" stroke-width="1.8"/>
        <text x="540" y="214" font-family="${FONT_SANS}" font-size="18" font-weight="800" fill="#FDE68A" text-anchor="middle" letter-spacing="2">
          DÖNEMİN ANA GÜNEŞ RUNESİ • ${escapeXml(d.solarAett.name.toLocaleUpperCase('tr-TR'))}
        </text>

        <circle cx="540" cy="360" r="112" fill="#F59E0B" fill-opacity="0.1" stroke="#D4AF37" stroke-opacity="0.6" stroke-width="2"/>
        ${renderElderFutharkVector(d.solarRuneIdx, 540, 360, 128, '#FDE68A', 7)}

        <text x="540" y="534" font-family="${FONT_SANS}" font-size="48" font-weight="900" fill="#FFFFFF" text-anchor="middle" letter-spacing="2">
          ${escapeXml(d.solarRune.name.toLocaleUpperCase('tr-TR'))}
        </text>
        <text x="540" y="578" font-family="${FONT_SANS}" font-size="24" font-weight="700" fill="#FBBF24" text-anchor="middle">
          ${escapeXml(d.solarRune.shortTag)}  •  Fonetik: "${escapeXml(d.solarRune.phonetic)}"
        </text>
        <text x="540" y="650" font-family="${FONT_SANS}" font-size="20" font-weight="600" fill="#94A3B8" text-anchor="middle">
          ${d.isTomorrowIngress ? `Yarın ${d.startTimeStrTr} (TSİ) Başlıyor` : `TSİ Dönem: ${d.rangeLabel}`}  •  ${escapeXml(d.solarAett.theme)}
        </text>

        <rect x="68" y="716" width="944" height="496" rx="28" fill="#080C16" fill-opacity="0.92" stroke="#10B981" stroke-opacity="0.38" stroke-width="1.5"/>
        <text x="100" y="768" font-family="${FONT_SANS}" font-size="21" font-weight="800" fill="#34D399" letter-spacing="1.6">
          YENİ DÖNEMİN IŞIK BİLGELİĞİ &amp; ANA ENERJİSİ
        </text>
        ${lightLines
          .map(
            (l, idx) =>
              `<text x="100" y="${822 + idx * 38}" font-family="${FONT_SANS}" font-size="25" font-weight="700" fill="#FFFFFF">${escapeXml(
                l
              )}</text>`
          )
          .join('')}
        <line x1="100" y1="964" x2="980" y2="964" stroke="#FFFFFF" stroke-opacity="0.1" stroke-width="1"/>
        ${extraLines
          .map(
            (l, idx) =>
              `<text x="100" y="${1016 + idx * 36}" font-family="${FONT_SANS}" font-size="22" font-weight="500" fill="#CBD5E1">${escapeXml(
                l
              )}</text>`
          )
          .join('')}
      `;
    } else if (safeSlide === 2 || safeSlide === 3) {
      const slice = safeSlide === 2 ? d.days.slice(0, 4) : d.days.slice(4, 7);
      const cards = slice
        .map((it, idx) => {
          const y = 286 + idx * 232;
          const lines = wrapText(it.rune.lightLesson, 52, 2);
          return `
            <rect x="68" y="${y}" width="944" height="212" rx="24" fill="#090E1A" fill-opacity="0.92" stroke="${it.rune.colorHex}" stroke-opacity="0.45" stroke-width="1.5"/>
            <circle cx="136" cy="${y + 106}" r="46" fill="${it.rune.colorHex}" fill-opacity="0.14" stroke="${it.rune.colorHex}" stroke-opacity="0.6" stroke-width="1.6"/>
            ${renderElderFutharkVector(it.runeIdx, 136, y + 106, 54, '#FDE68A', 4.5)}
            <text x="206" y="${y + 52}" font-family="${FONT_SANS}" font-size="21" font-weight="800" fill="#FDE68A">
              ${escapeXml(it.dayLabel)}  •  Ay ${escapeXml(it.moonSignTr)}
            </text>
            <text x="206" y="${y + 92}" font-family="${FONT_SANS}" font-size="28" font-weight="900" fill="#FFFFFF">
              ${escapeXml(it.rune.name)} — ${escapeXml(it.rune.shortTag)}
            </text>
            ${lines
              .map(
                (l, lIdx) =>
                  `<text x="206" y="${y + 136 + lIdx * 32}" font-family="${FONT_SANS}" font-size="21" font-weight="500" fill="#CBD5E1">${escapeXml(
                    l
                  )}</text>`
              )
              .join('')}
          `;
        })
        .join('');

      const noteBox =
        safeSlide === 3
          ? `
          <rect x="68" y="986" width="944" height="220" rx="26" fill="#100C1E" fill-opacity="0.92" stroke="#A855F7" stroke-opacity="0.4" stroke-width="1.5"/>
          <text x="100" y="1038" font-family="${FONT_SANS}" font-size="20" font-weight="800" fill="#D8B4FE" letter-spacing="1.4">
            GÜNEŞ &amp; AY RUNESİ NASIL ÇALIŞIR?
          </text>
          <text x="100" y="1086" font-family="${FONT_SANS}" font-size="22" font-weight="500" fill="#E2E8F0">
            Ana Güneş Runesi (${escapeXml(d.solarRune.name)}) 15 günlük ana yaşam dersini belirlerken,
          </text>
          <text x="100" y="1124" font-family="${FONT_SANS}" font-size="22" font-weight="500" fill="#E2E8F0">
            Ay&apos;ın her gün değişen 15° Runik konumu o günün duygusal ve sezgisel
          </text>
          <text x="100" y="1162" font-family="${FONT_SANS}" font-size="22" font-weight="500" fill="#E2E8F0">
            kapısını açar. Tüm hafta kontrol etmek için bu gönderiyi kaydedin.
          </text>
        `
          : '';

      body = `
        <rect x="68" y="160" width="944" height="104" rx="24" fill="#0B1020" stroke="${accent}" stroke-opacity="0.4" stroke-width="1.5"/>
        <text x="98" y="208" font-family="${FONT_SANS}" font-size="26" font-weight="900" fill="#FFFFFF">
          7 GÜNLÜK AY RUNELERİ AKIŞI (${safeSlide === 2 ? '1 – 4. GÜN' : '5 – 7. GÜN'})
        </text>
        <text x="98" y="242" font-family="${FONT_SANS}" font-size="18" font-weight="600" fill="#94A3B8">
          Ay&apos;ın 15° Futhark Derecesine Göre Gün Gün Aktif Runik Frekanslar
        </text>
        ${cards}
        ${noteBox}
      `;
    } else {
      const shadowLines = wrapText(d.solarRune.shadowAlert, 56, 3);
      const intentLines = wrapText(d.solarRune.dailyIntention, 52, 3);
      body = `
        <rect x="68" y="160" width="944" height="440" rx="28" fill="#1B0912" fill-opacity="0.86" stroke="#FB7185" stroke-opacity="0.45" stroke-width="1.6"/>
        <text x="100" y="220" font-family="${FONT_SANS}" font-size="22" font-weight="800" fill="#FDA4AF" letter-spacing="1.6">
          ! DÖNEMİN RUNİK GÖLGE UYARISI (${escapeXml(d.solarRune.name.toLocaleUpperCase('tr-TR'))})
        </text>
        ${shadowLines
          .map(
            (l, idx) =>
              `<text x="100" y="${288 + idx * 44}" font-family="${FONT_SANS}" font-size="28" font-weight="700" fill="#FFFFFF">${escapeXml(
                l
              )}</text>`
          )
          .join('')}
        <text x="100" y="486" font-family="${FONT_SANS}" font-size="21" font-weight="500" fill="#FECDD3">
          Bu gölge eğilimi fark ettiğiniz an nefesinize dönüp merkezde kalın.
        </text>

        <rect x="68" y="628" width="944" height="410" rx="28" fill="#0B1324" fill-opacity="0.94" stroke="#D4AF37" stroke-opacity="0.55" stroke-width="1.8"/>
        <text x="540" y="692" font-family="${FONT_SANS}" font-size="22" font-weight="800" fill="#FDE68A" text-anchor="middle" letter-spacing="2">
          DÖNEMİN RUNİK KORUMA &amp; NİYET MÜHRÜ
        </text>
        ${intentLines
          .map(
            (l, idx) =>
              `<text x="540" y="${776 + idx * 46}" font-family="${FONT_SANS}" font-size="30" font-weight="800" fill="#FFFFFF" text-anchor="middle">${escapeXml(
                l
              )}</text>`
          )
          .join('')}

        <rect x="68" y="1066" width="944" height="144" rx="24" fill="#120E05" stroke="#D4AF37" stroke-opacity="0.5" stroke-width="1.5"/>
        <text x="540" y="1124" font-family="${FONT_SANS}" font-size="22" font-weight="700" fill="#FDE68A" text-anchor="middle">
          Doğum Runenizi ve Kişisel Hermetik Rehberinizi Keşfedin:
        </text>
        <text x="540" y="1174" font-family="${FONT_SANS}" font-size="29" font-weight="900" fill="#FFFFFF" text-anchor="middle" letter-spacing="1.5">
          7layers.tr   •   @7layers.tr
        </text>
      `;
    }

    return finalizeSvgToJpeg(
      `<svg width="${CARD_W}" height="${CARD_H}" viewBox="0 0 ${CARD_W} ${CARD_H}" xmlns="http://www.w3.org/2000/svg">${defs}${frameStart}${body}${footer}</svg>`
    );
  }

  // ── 2) HAFTALIK HERMETİK TAROT (4 SLAYT) ───────────────────────────────────
  if (concept === 'WEEKLY_TAROT') {
    const d = computeWeeklyTarotData(dateStr);
    const accent = '#A855F7';
    const { defs, frameStart, footer } = buildConceptFrame({
      subtitleLeft: `HERMETİK TAROT TAKVİMİ • ${d.rangeLabel}`,
      slideNumber: safeSlide,
      totalSlides: 4,
      accentHex: accent,
      hasLogo,
      footerCallout:
        safeSlide < 4
          ? '7 Günlük Ay Dekan Tarot Takvimi için kaydırın ›'
          : 'Kişisel Doğum Dekan Kartınız: 7layers.tr',
    });

    let body = '';
    if (safeSlide === 1) {
      const lightLines = wrapText(d.sunCard.lightLesson, 56, 3);
      const shadowLines = wrapText(d.sunCard.shadowAlert, 56, 2);
      body = `
        <rect x="68" y="160" width="944" height="500" rx="30" fill="#110922" fill-opacity="0.94" stroke="#C084FC" stroke-opacity="0.5" stroke-width="1.8"/>
        <text x="540" y="218" font-family="${FONT_SANS}" font-size="18" font-weight="800" fill="#E9D5FF" text-anchor="middle" letter-spacing="2">
          GOLDEN DAWN 36 DEKAN SİSTEMİ • ${d.isTomorrowIngress ? `YARIN ${d.startTimeStrTr} (TSİ) BAŞLIYOR` : '10° ANA GÜNEŞ KARTI'}
        </text>

        <rect x="390" y="254" width="300" height="156" rx="24" fill="${d.sunCard.colorHex}" fill-opacity="0.14" stroke="#D4AF37" stroke-opacity="0.7" stroke-width="2"/>
        <text x="540" y="318" font-family="${FONT_SANS}" font-size="22" font-weight="800" fill="#FDE68A" text-anchor="middle">
          GÜNEŞ ${escapeXml(d.sunSignTr.toLocaleUpperCase('tr-TR'))} ${d.sunDecanNo}. DEKAN
        </text>
        <text x="540" y="370" font-family="${FONT_SANS}" font-size="24" font-weight="800" fill="#FFFFFF" text-anchor="middle">
          ${escapeXml(d.sunCard.shortTag)}
        </text>

        <text x="540" y="492" font-family="${FONT_SANS}" font-size="48" font-weight="900" fill="#FFFFFF" text-anchor="middle">
          ${escapeXml(d.sunCard.cardName.toLocaleUpperCase('tr-TR'))}
        </text>
        <text x="540" y="546" font-family="${FONT_SANS}" font-size="22" font-weight="600" fill="#C4B5FD" text-anchor="middle">
          Güneş&apos;in gerçek 10° astronomik Zodyak dekanı
        </text>

        <rect x="68" y="688" width="944" height="524" rx="28" fill="#080D18" fill-opacity="0.92" stroke="#D4AF37" stroke-opacity="0.38" stroke-width="1.5"/>
        <text x="100" y="744" font-family="${FONT_SANS}" font-size="21" font-weight="800" fill="#34D399" letter-spacing="1.5">
          ✓ IŞIK BİLGELİĞİ (YÜKSEK BİLİNÇ KULLANIMI)
        </text>
        ${lightLines
          .map(
            (l, idx) =>
              `<text x="100" y="${796 + idx * 38}" font-family="${FONT_SANS}" font-size="26" font-weight="700" fill="#FFFFFF">${escapeXml(
                l
              )}</text>`
          )
          .join('')}

        <line x1="100" y1="948" x2="980" y2="948" stroke="#FFFFFF" stroke-opacity="0.1" stroke-width="1"/>
        <text x="100" y="1004" font-family="${FONT_SANS}" font-size="21" font-weight="800" fill="#FDA4AF" letter-spacing="1.5">
          ! GÖLGE TUZAĞI (DİKKAT EDİLECEK EĞİLİM)
        </text>
        ${shadowLines
          .map(
            (l, idx) =>
              `<text x="100" y="${1056 + idx * 38}" font-family="${FONT_SANS}" font-size="25" font-weight="600" fill="#F1F5F9">${escapeXml(
                l
              )}</text>`
          )
          .join('')}
      `;
    } else if (safeSlide === 2 || safeSlide === 3) {
      const slice = safeSlide === 2 ? d.days.slice(0, 4) : d.days.slice(4, 7);
      const cards = slice
        .map((it, idx) => {
          const y = 286 + idx * 232;
          const lines = wrapText(it.card.lightLesson, 56, 2);
          return `
            <rect x="68" y="${y}" width="944" height="212" rx="24" fill="#0B0E1B" fill-opacity="0.92" stroke="${it.card.colorHex}" stroke-opacity="0.48" stroke-width="1.5"/>
            <rect x="96" y="${y + 28}" width="360" height="36" rx="18" fill="${it.card.colorHex}" fill-opacity="0.18"/>
            <text x="276" y="${y + 53}" font-family="${FONT_SANS}" font-size="18" font-weight="800" fill="#FDE68A" text-anchor="middle">
              ${escapeXml(it.dayLabel)} • Ay ${escapeXml(it.moonSignTr)} ${it.moonDecanNo}.D
            </text>
            <text x="96" y="${y + 106}" font-family="${FONT_SANS}" font-size="29" font-weight="900" fill="#FFFFFF">
              ${escapeXml(it.card.cardName)} — ${escapeXml(it.card.shortTag)}
            </text>
            ${lines
              .map(
                (l, lIdx) =>
                  `<text x="96" y="${y + 148 + lIdx * 30}" font-family="${FONT_SANS}" font-size="21" font-weight="500" fill="#CBD5E1">${escapeXml(
                    l
                  )}</text>`
              )
              .join('')}
          `;
        })
        .join('');

      const noteBox =
        safeSlide === 3
          ? `
          <rect x="68" y="986" width="944" height="220" rx="26" fill="#120B24" stroke="#C084FC" stroke-opacity="0.4" stroke-width="1.5"/>
          <text x="100" y="1040" font-family="${FONT_SANS}" font-size="20" font-weight="800" fill="#E9D5FF">
            HERMETİK DEKAN TAROT NEDİR?
          </text>
          <text x="100" y="1088" font-family="${FONT_SANS}" font-size="22" font-weight="500" fill="#E2E8F0">
            Zodyak kuşağındaki 360°, her biri 10° olan 36 dekana bölünür ve her dekan
          </text>
          <text x="100" y="1126" font-family="${FONT_SANS}" font-size="22" font-weight="500" fill="#E2E8F0">
            Küçük Arkana&apos;daki bir Tarot kartıyla mühürlüdür. Ay her gün ilerledikçe
          </text>
          <text x="100" y="1164" font-family="${FONT_SANS}" font-size="22" font-weight="500" fill="#E2E8F0">
            o günün duygusal sınavını ve fırsat kartını gerçek gökyüzüyle açar.
          </text>
        `
          : '';

      body = `
        <rect x="68" y="160" width="944" height="104" rx="24" fill="#0E0B1E" stroke="${accent}" stroke-opacity="0.45" stroke-width="1.5"/>
        <text x="98" y="208" font-family="${FONT_SANS}" font-size="26" font-weight="900" fill="#FFFFFF">
          7 GÜNLÜK AY DEKAN TAROT TAKVİMİ (${safeSlide === 2 ? '1 – 4. GÜN' : '5 – 7. GÜN'})
        </text>
        <text x="98" y="242" font-family="${FONT_SANS}" font-size="18" font-weight="600" fill="#C4B5FD">
          Ay&apos;ın Gökyüzündeki Gerçek 10° Dekan Geçişlerine Göre Günlük Kartlar
        </text>
        ${cards}
        ${noteBox}
      `;
    } else {
      const intentLines = wrapText(d.sunCard.dailyIntention, 50, 3);
      body = `
        <rect x="68" y="180" width="944" height="470" rx="30" fill="#120A24" fill-opacity="0.94" stroke="#D4AF37" stroke-opacity="0.55" stroke-width="1.8"/>
        <text x="540" y="250" font-family="${FONT_SANS}" font-size="22" font-weight="800" fill="#FDE68A" text-anchor="middle" letter-spacing="2">
          DÖNEMİN HERMETİK TAROT NİYET MÜHRÜ
        </text>
        <text x="540" y="302" font-family="${FONT_SANS}" font-size="24" font-weight="700" fill="#C084FC" text-anchor="middle">
          ${escapeXml(d.sunCard.cardName)} • ${escapeXml(d.sunCard.shortTag)}
        </text>
        ${intentLines
          .map(
            (l, idx) =>
              `<text x="540" y="${400 + idx * 48}" font-family="${FONT_SANS}" font-size="31" font-weight="800" fill="#FFFFFF" text-anchor="middle">${escapeXml(
                l
              )}</text>`
          )
          .join('')}

        <rect x="68" y="684" width="944" height="330" rx="28" fill="#090E1A" stroke="#38BDF8" stroke-opacity="0.4" stroke-width="1.5"/>
        <text x="100" y="746" font-family="${FONT_SANS}" font-size="22" font-weight="800" fill="#7DD3FC" letter-spacing="1.5">
          YENİ 10° DEKAN DÖNEMİ TEFEKKÜR SORUSU
        </text>
        <text x="100" y="810" font-family="${FONT_SANS}" font-size="25" font-weight="600" fill="#FFFFFF">
          &quot;Bu yeni 10 günlük dönemde hangi noktada eski alışkanlıkla tepki vermek
        </text>
        <text x="100" y="852" font-family="${FONT_SANS}" font-size="25" font-weight="600" fill="#FFFFFF">
          yerine ${escapeXml(d.sunCard.cardName)} kartının berrak duruşunu seçebilirim?&quot;
        </text>
        <text x="100" y="936" font-family="${FONT_SANS}" font-size="20" font-weight="600" fill="#94A3B8">
          Bu gönderiyi kaydedip hafta boyunca her sabah o günün Ay kartını kontrol edin.
        </text>

        <rect x="68" y="1046" width="944" height="164" rx="24" fill="#120E05" stroke="#D4AF37" stroke-opacity="0.55" stroke-width="1.6"/>
        <text x="540" y="1110" font-family="${FONT_SANS}" font-size="22" font-weight="700" fill="#FDE68A" text-anchor="middle">
          Doğum Haritanızdaki Kişisel Dekan Tarot &amp; Sefira Mührünüz İçin:
        </text>
        <text x="540" y="1166" font-family="${FONT_SANS}" font-size="30" font-weight="900" fill="#FFFFFF" text-anchor="middle" letter-spacing="1.5">
          7layers.tr   •   @7layers.tr
        </text>
      `;
    }

    return finalizeSvgToJpeg(
      `<svg width="${CARD_W}" height="${CARD_H}" viewBox="0 0 ${CARD_W} ${CARD_H}" xmlns="http://www.w3.org/2000/svg">${defs}${frameStart}${body}${footer}</svg>`
    );
  }

  // ── 4) HAFTALIK HUMAN DESIGN AKTİF KAPI (3 SLAYT) ──────────────────────────
  if (concept === 'WEEKLY_HD') {
    const d = await computeWeeklyHumanDesignData(dateStr);
    const accent = '#0EA5E9';
    const { defs, frameStart, footer } = buildConceptFrame({
      subtitleLeft: `HUMAN DESIGN GÖKYÜZÜ KAPISI • ${d.rangeLabel}`,
      slideNumber: safeSlide,
      totalSlides: 3,
      accentHex: accent,
      hasLogo,
      footerCallout:
        safeSlide < 3
          ? 'Gölge → Armağan Dönüşümü için kaydırın ›'
          : 'Kişisel Human Design Haritanız: 7layers.tr',
    });

    let body = '';
    if (safeSlide === 1) {
      const descFit = fitSocialTextBlock(
        d.description,
        [
          { fontSize: 26, lineStep: 38, maxWidthPx: 880, fontWeight: 500, maxLines: 4 },
          { fontSize: 24, lineStep: 35, maxWidthPx: 880, fontWeight: 500, maxLines: 5 },
          { fontSize: 22, lineStep: 31, maxWidthPx: 880, fontWeight: 500, maxLines: 6 },
        ],
        460
      );
      body = `
        <rect x="68" y="160" width="944" height="470" rx="30" fill="#071322" fill-opacity="0.94" stroke="#0EA5E9" stroke-opacity="0.5" stroke-width="1.8"/>
        <text x="540" y="216" font-family="${FONT_SANS}" font-size="18" font-weight="800" fill="#7DD3FC" text-anchor="middle" letter-spacing="2">
          ${d.isTomorrowIngress ? `YARIN SAAT ${d.startTimeStrTr} (TSİ) AÇILAN YENİ KAPI` : 'KOLEKTİF BİLİNCİ YÖNETEN AKTİF HUMAN DESIGN KAPISI'}
        </text>

        <rect x="380" y="252" width="320" height="120" rx="26" fill="#0EA5E9" fill-opacity="0.16" stroke="#D4AF37" stroke-opacity="0.7" stroke-width="2"/>
        <text x="540" y="330" font-family="${FONT_SANS}" font-size="56" font-weight="900" fill="#FFFFFF" text-anchor="middle">
          ${d.sunGate}. KAPI
        </text>

        <text x="540" y="444" font-family="${FONT_SANS}" font-size="38" font-weight="900" fill="#FDE68A" text-anchor="middle">
          ${escapeXml(d.sunMeta.title)}
        </text>
        <text x="540" y="496" font-family="${FONT_SANS}" font-size="22" font-weight="600" fill="#CBD5E1" text-anchor="middle">
          Güneş ${escapeXml(d.sunSignTr)} Burcunda  •  ${escapeXml(d.rangeLabel)} (TSİ)
        </text>
        <text x="540" y="542" font-family="${FONT_SANS}" font-size="20" font-weight="600" fill="#38BDF8" text-anchor="middle">
          Biyolojik Rezonans: ${escapeXml(d.biologyName)}
        </text>

        <rect x="68" y="656" width="944" height="210" rx="26" fill="#0B111E" stroke="#D4AF37" stroke-opacity="0.4" stroke-width="1.5"/>
        <text x="100" y="712" font-family="${FONT_SANS}" font-size="20" font-weight="800" fill="#FDE68A" letter-spacing="1.5">
          DENGELEYİCİ DÜNYA KAPISI (TOPRAKLANMA EKSENİ)
        </text>
        <text x="100" y="766" font-family="${FONT_SANS}" font-size="30" font-weight="900" fill="#FFFFFF">
          ${d.earthGate}. Kapı — ${escapeXml(d.earthMeta.title)} (${escapeXml(
        d.earthSignTr
      )})
        </text>
        <text x="100" y="818" font-family="${FONT_SANS}" font-size="21" font-weight="600" fill="#94A3B8">
          Topraklanma Armağanı: ${escapeXml(d.earthMeta.gift)}  •  Gölgesi: ${escapeXml(
        d.earthMeta.shadow
      )}
        </text>

        <rect x="68" y="892" width="944" height="318" rx="26" fill="#080D18" stroke="#FFFFFF" stroke-opacity="0.12" stroke-width="1.4"/>
        <text x="100" y="948" font-family="${FONT_SANS}" font-size="20" font-weight="800" fill="#38BDF8" letter-spacing="1.5">
          BU KAPI GEÇİŞİ HEPİMİZİ NASIL ETKİLİYOR?
        </text>
        ${descFit.lines
          .map(
            (l, idx) =>
              `<text x="100" y="${994 + idx * descFit.lineStep}" font-family="${FONT_SANS}" font-size="${descFit.fontSize}" font-weight="500" fill="#E2E8F0">${escapeXml(
                l
              )}</text>`
          )
          .join('')}
      `;
    } else if (safeSlide === 2) {
      body = `
        <rect x="68" y="160" width="944" height="114" rx="26" fill="#0B1020" stroke="#0EA5E9" stroke-opacity="0.45" stroke-width="1.5"/>
        <text x="100" y="210" font-family="${FONT_SANS}" font-size="28" font-weight="900" fill="#FFFFFF">
          ${d.sunGate}. KAPI FREKANS DÖNÜŞÜM TABLOSU
        </text>
        <text x="100" y="248" font-family="${FONT_SANS}" font-size="19" font-weight="600" fill="#7DD3FC">
          Aynı Gökyüzü Enerjisinin Düşük ve Yüksek Bilinçteki İki Farklı Tezahürü
        </text>

        <!-- Gölge Kartı -->
        <rect x="68" y="304" width="944" height="410" rx="28" fill="#1D0912" fill-opacity="0.88" stroke="#FB7185" stroke-opacity="0.5" stroke-width="1.6"/>
        <text x="100" y="366" font-family="${FONT_SANS}" font-size="21" font-weight="800" fill="#FDA4AF" letter-spacing="1.6">
          1. DÜŞÜK / GÖLGE FREKANSI (ZİHİNSEL TEPKİSELLİK)
        </text>
        <text x="100" y="438" font-family="${FONT_SANS}" font-size="40" font-weight="900" fill="#FFFFFF">
          ${escapeXml(d.sunMeta.shadow)}
        </text>
        <text x="100" y="510" font-family="${FONT_SANS}" font-size="23" font-weight="500" fill="#FECDD3">
          Otoritenizi dinlemeden aceleyle karar aldığınızda veya direnç gösterdiğinizde
        </text>
        <text x="100" y="548" font-family="${FONT_SANS}" font-size="23" font-weight="500" fill="#FECDD3">
          ${d.sunGate}. Kapı enerjisi &quot;${escapeXml(d.sunMeta.shadow)}&quot; ve Dünya ekseninde
        </text>
        <text x="100" y="586" font-family="${FONT_SANS}" font-size="23" font-weight="500" fill="#FECDD3">
          &quot;${escapeXml(d.earthMeta.shadow)}&quot; gölgesi olarak yorgunluk yaratır.
        </text>

        <!-- Armağan Kartı -->
        <rect x="68" y="746" width="944" height="460" rx="28" fill="#051E17" fill-opacity="0.9" stroke="#10B981" stroke-opacity="0.55" stroke-width="1.8"/>
        <text x="100" y="810" font-family="${FONT_SANS}" font-size="21" font-weight="800" fill="#6EE7B7" letter-spacing="1.6">
          2. ARMAĞAN &amp; YÜKSEK BİLİNÇ FREKANSI (UFAK BİR FARKINDALIKLA)
        </text>
        <text x="100" y="884" font-family="${FONT_SANS}" font-size="42" font-weight="900" fill="#FFFFFF">
          ${escapeXml(d.sunMeta.gift)}
        </text>
        <text x="100" y="958" font-family="${FONT_SANS}" font-size="24" font-weight="500" fill="#D1FAE5">
          Gölgeyi bastırmadan sakince gözlemlediğinizde bu 6 günlük gökyüzü kapısı
        </text>
        <text x="100" y="998" font-family="${FONT_SANS}" font-size="24" font-weight="500" fill="#D1FAE5">
          sizde &quot;${escapeXml(d.sunMeta.gift)}&quot; yeteneğini uyandırır; Dünya&apos;daki ${d.earthGate}. Kapı
        </text>
        <text x="100" y="1038" font-family="${FONT_SANS}" font-size="24" font-weight="500" fill="#D1FAE5">
          ise bunu &quot;${escapeXml(d.earthMeta.gift)}&quot; ile somut hayata kökler.
        </text>
      `;
    } else {
      body = `
        <rect x="68" y="160" width="944" height="850" rx="28" fill="#090F1D" fill-opacity="0.94" stroke="#0EA5E9" stroke-opacity="0.42" stroke-width="1.6"/>
        <text x="100" y="224" font-family="${FONT_SANS}" font-size="26" font-weight="900" fill="#FFFFFF">
          ${d.sunGate}. KAPI DÖNEMİNDE 4 TİP İÇİN PRATİK REHBER
        </text>

        <text x="100" y="304" font-family="${FONT_SANS}" font-size="23" font-weight="800" fill="#FDE68A">
          • Jeneratör &amp; Manifesting Jeneratör:
        </text>
        <text x="100" y="344" font-family="${FONT_SANS}" font-size="22" font-weight="500" fill="#CBD5E1">
          Zihinden başlatmayın; ${d.sunGate}. Kapı teması önünüze geldiğinde Sakral yanıtınızı dinleyin.
        </text>

        <text x="100" y="424" font-family="${FONT_SANS}" font-size="23" font-weight="800" fill="#38BDF8">
          • Projektör:
        </text>
        <text x="100" y="464" font-family="${FONT_SANS}" font-size="22" font-weight="500" fill="#CBD5E1">
          &quot;${escapeXml(d.sunMeta.gift)}&quot; rehberliğinizi yalnızca davet edildiğiniz ve takdir gördüğünüz alana sunun.
        </text>

        <text x="100" y="544" font-family="${FONT_SANS}" font-size="23" font-weight="800" fill="#FB923C">
          • Manifestör:
        </text>
        <text x="100" y="584" font-family="${FONT_SANS}" font-size="22" font-weight="500" fill="#CBD5E1">
          Yeni bir adım başlatmadan önce etkilediğiniz kişileri bilgilendirerek direnci sıfırlayın.
        </text>

        <text x="100" y="664" font-family="${FONT_SANS}" font-size="23" font-weight="800" fill="#C084FC">
          • Reflektör:
        </text>
        <text x="100" y="704" font-family="${FONT_SANS}" font-size="22" font-weight="500" fill="#CBD5E1">
          Kolektif ${d.sunGate}. Kapı transitini kendi yükünüz sanmayın; doğru mekânda ayna kalın.
        </text>

        <line x1="100" y1="766" x2="980" y2="766" stroke="#FFFFFF" stroke-opacity="0.1" stroke-width="1"/>
        <text x="100" y="822" font-family="${FONT_SANS}" font-size="22" font-weight="700" fill="#6EE7B7">
          İpucu: Doğum haritanızda karşıt kapı aktifse bu geçiş boyunca tam kanal çalışır!
        </text>
        <text x="100" y="864" font-family="${FONT_SANS}" font-size="20" font-weight="500" fill="#94A3B8">
          Haritanızda ${d.sunGate}. veya ${d.earthGate}. Kapı tanımlı mı? Yorumlarda paylaşın!
        </text>

        <rect x="68" y="1042" width="944" height="168" rx="24" fill="#120E05" stroke="#D4AF37" stroke-opacity="0.55" stroke-width="1.6"/>
        <text x="540" y="1106" font-family="${FONT_SANS}" font-size="22" font-weight="700" fill="#FDE68A" text-anchor="middle">
          Kişisel Human Design &amp; Astroloji Sentez Haritanız İçin:
        </text>
        <text x="540" y="1162" font-family="${FONT_SANS}" font-size="28" font-weight="900" fill="#FFFFFF" text-anchor="middle" letter-spacing="1.2">
          7layers.tr/analysis/human-design
        </text>
      `;
    }

    return finalizeSvgToJpeg(
      `<svg width="${CARD_W}" height="${CARD_H}" viewBox="0 0 ${CARD_W} ${CARD_H}" xmlns="http://www.w3.org/2000/svg">${defs}${frameStart}${body}${footer}</svg>`
    );
  }

  // ── 6) YENİ HAFTANIN KOZMİK TAKVİMİ (4 SLAYT) ──────────────────────────────
  if (concept === 'WEEKLY_CALENDAR') {
    const d = await computeWeeklySkyCalendarData(dateStr);
    const accent = '#D4AF37';
    const { defs, frameStart, footer } = buildConceptFrame({
      subtitleLeft: `HAFTALIK GÖKYÜZÜ TAKVİMİ • ${d.rangeLabel}`,
      slideNumber: safeSlide,
      totalSlides: 4,
      accentHex: accent,
      hasLogo,
      footerCallout:
        safeSlide < 4
          ? 'Gün Gün Titreşim &amp; Saat Rehberi için kaydırın ›'
          : 'Tüm hafta bakmak için gönderiyi KAYDEDİN',
    });

    // Tarih-ay bütünlüğünü ("18 Aralık" tek parça kalacak şekilde) bozmadan kutu genişliğine sığdıran yardımcı
    const fitDateItemsToBox = (
      items: string[],
      fallbackText: string,
      maxWidthPx: number
    ): { lines: string[]; fontSize: number; lineStep: number } => {
      if (!items || items.length === 0) {
        return { lines: [fallbackText], fontSize: 19.5, lineStep: 26 };
      }
      const tiers = [
        { fontSize: 22.5, lineStep: 29, maxLines: 1 },
        { fontSize: 20.5, lineStep: 27, maxLines: 2 },
        { fontSize: 18.5, lineStep: 24, maxLines: 3 },
        { fontSize: 16.5, lineStep: 22, maxLines: 3 },
      ];
      for (const tier of tiers) {
        const lines: string[] = [];
        let cur = '';
        for (const item of items) {
          const cand = cur ? `${cur} • ${item}` : item;
          if (measureSvgTextWidthPx(cand, tier.fontSize, 800) <= maxWidthPx) {
            cur = cand;
          } else {
            if (cur) lines.push(cur);
            cur = item;
          }
        }
        if (cur) lines.push(cur);
        if (lines.length <= tier.maxLines) {
          return { lines, fontSize: tier.fontSize, lineStep: tier.lineStep };
        }
      }
      const fallbackLines: string[] = [];
      let c = '';
      for (const item of items) {
        const cand = c ? `${c} • ${item}` : item;
        if (measureSvgTextWidthPx(cand, 15.5, 800) <= maxWidthPx) {
          c = cand;
        } else {
          if (c) fallbackLines.push(c);
          c = item;
        }
      }
      if (c) fallbackLines.push(c);
      return { lines: fallbackLines.slice(0, 3), fontSize: 15.5, lineStep: 21 };
    };

    const fitSingleLineSize = (
      txt: string,
      maxWidthPx: number,
      sizes: number[],
      weight = 700
    ): number => {
      for (const sz of sizes) {
        if (measureSvgTextWidthPx(txt, sz, weight) <= maxWidthPx) return sz;
      }
      return sizes[sizes.length - 1];
    };

    const renderDayCard = (
      item: (typeof d.days)[number],
      y: number,
      height: number
    ): string => {
      const c =
        item.tone === 'FAVORABLE'
          ? '#10B981'
          : item.tone === 'VIBRATION'
          ? '#C084FC'
          : item.tone === 'CAUTION'
          ? '#FB7185'
          : '#38BDF8';
      const badge =
        item.tone === 'FAVORABLE'
          ? '• DESTEKLEYİCİ AKIŞ'
          : item.tone === 'VIBRATION'
          ? '• TİTREŞİME GÖRE (ÇİFT YÖNLÜ)'
          : item.tone === 'CAUTION'
          ? '! SABIR &amp; TEDBİR GÜNÜ'
          : '• NORMAL AKIŞ';

      const isCompact = height < 380;
      const isTall = height >= 460;

      // 1) Günün özgün gökyüzü gündemi (kalıp tekrarı olmayan 2-3 satır)
      const eventFit = fitSocialTextBlock(
        item.eventSummary,
        isCompact
          ? [
              { fontSize: 21, lineStep: 27, maxWidthPx: 884, fontWeight: 600, maxLines: 2 },
              { fontSize: 19, lineStep: 24.5, maxWidthPx: 884, fontWeight: 600, maxLines: 2 },
            ]
          : isTall
          ? [
              { fontSize: 23.5, lineStep: 31, maxWidthPx: 884, fontWeight: 600, maxLines: 3 },
              { fontSize: 21.5, lineStep: 28, maxWidthPx: 884, fontWeight: 600, maxLines: 3 },
            ]
          : [
              { fontSize: 22, lineStep: 29, maxWidthPx: 884, fontWeight: 600, maxLines: 2 },
              { fontSize: 20, lineStep: 26.5, maxWidthPx: 884, fontWeight: 600, maxLines: 3 },
            ],
        isCompact ? 185 : 250
      );

      const eventStartY = y + (isCompact ? 86 : 92);
      const afterEventY =
        eventStartY + (eventFit.lines.length - 1) * eventFit.lineStep + (isCompact ? 18 : 24);
      const bottomStripLineY = y + height - 48;
      const availSubZone = Math.max(120, bottomStripLineY - afterEventY - 10);
      const subGap = isCompact ? 8 : 12;
      const subBoxH = Math.floor((availSubZone - subGap) / 2);

      const showVibrationDual = Boolean(item.vibrationGuide);
      const row1Meta = showVibrationDual
        ? {
            bg: '#062019',
            stroke: '#10B981',
            labelColor: '#6EE7B7',
            label: '▲ YÜKSEK TİTREŞİMDE (BİLİNÇ SIÇRAMASI):',
            body: item.vibrationGuide!.highVibration,
          }
        : item.tone === 'FAVORABLE'
        ? {
            bg: '#062019',
            stroke: '#10B981',
            labelColor: '#6EE7B7',
            label: '✓ GÜNÜN ANAHTARI (NASIL DEĞERLENDİRİLMELİ):',
            body: item.keyActionLine,
          }
        : item.tone === 'NORMAL'
        ? {
            bg: '#081728',
            stroke: '#38BDF8',
            labelColor: '#7DD3FC',
            label: '• GÜNÜN RİTMİ (OLAĞAN AKIŞ ÖNERİSİ):',
            body: item.keyActionLine,
          }
        : {
            bg: '#200913',
            stroke: '#FB7185',
            labelColor: '#FDA4AF',
            label: '! DİKKAT ANAHTARI (KORUNACAK DENGE):',
            body: item.keyActionLine,
          };

      const row2Meta = showVibrationDual
        ? {
            bg: '#200913',
            stroke: '#FB7185',
            labelColor: '#FDA4AF',
            label: '▼ DÜŞÜK TİTREŞİMDE (TEPKİSEL GÖLGE):',
            body: item.vibrationGuide!.lowVibration,
          }
        : {
            bg: '#0B1426',
            stroke: '#38BDF8',
            labelColor: '#7DD3FC',
            label: '• ZAMANLAMA & AY AKIŞI:',
            body: item.timingLine,
          };

      const renderStructuredSubBox = (
        meta: typeof row1Meta,
        boxY: number,
        boxH: number
      ): string => {
        if (isCompact) {
          // Kompakt (342px) kartta başlık + açıklama tek akıcı 2 satırlık blok olarak kutu içinde
          const combinedFit = fitSocialTextBlock(
            meta.body,
            [
              { fontSize: 18, lineStep: 22.5, maxWidthPx: 848, fontWeight: 500, maxLines: 1 },
              { fontSize: 16.5, lineStep: 20.5, maxWidthPx: 848, fontWeight: 500, maxLines: 2 },
            ],
            145
          );
          return `
            <rect x="94" y="${boxY}" width="892" height="${boxH}" rx="14" fill="${meta.bg}" fill-opacity="0.82" stroke="${meta.stroke}" stroke-opacity="0.38" stroke-width="1.2"/>
            <text x="114" y="${boxY + 23}" font-family="${FONT_SANS}" font-size="14.5" font-weight="800" fill="${meta.labelColor}" letter-spacing="0.6">
              ${escapeXml(meta.label)}
            </text>
            ${combinedFit.lines
              .map(
                (ln, idx) =>
                  `<text x="114" y="${boxY + 45 + idx * combinedFit.lineStep}" font-family="${FONT_SANS}" font-size="${combinedFit.fontSize}" font-weight="500" fill="#F1F5F9">${escapeXml(
                    ln
                  )}</text>`
              )
              .join('')}
          `;
        }

        const bodyFit = fitSocialTextBlock(
          meta.body,
          isTall
            ? [
                { fontSize: 20.5, lineStep: 26, maxWidthPx: 848, fontWeight: 500, maxLines: 2 },
                { fontSize: 18.5, lineStep: 23.5, maxWidthPx: 848, fontWeight: 500, maxLines: 3 },
              ]
            : [
                { fontSize: 19, lineStep: 24, maxWidthPx: 848, fontWeight: 500, maxLines: 2 },
                { fontSize: 17.5, lineStep: 22, maxWidthPx: 848, fontWeight: 500, maxLines: 2 },
              ],
          190
        );
        return `
          <rect x="94" y="${boxY}" width="892" height="${boxH}" rx="16" fill="${meta.bg}" fill-opacity="0.82" stroke="${meta.stroke}" stroke-opacity="0.4" stroke-width="1.2"/>
          <text x="116" y="${boxY + 27}" font-family="${FONT_SANS}" font-size="15.5" font-weight="800" fill="${meta.labelColor}" letter-spacing="0.7">
            ${escapeXml(meta.label)}
          </text>
          ${bodyFit.lines
            .map(
              (ln, idx) =>
                `<text x="116" y="${boxY + 54 + idx * bodyFit.lineStep}" font-family="${FONT_SANS}" font-size="${bodyFit.fontSize}" font-weight="500" fill="#F1F5F9">${escapeXml(
                  ln
                )}</text>`
            )
            .join('')}
        `;
      };

      const tagFontSize = fitSingleLineSize(item.topTag, 884, [18, 16.5, 15, 13.5], 700);

      return `
        <rect x="68" y="${y}" width="944" height="${height}" rx="26" fill="#090E1A" fill-opacity="0.94" stroke="${c}" stroke-opacity="0.48" stroke-width="1.6"/>
        <text x="96" y="${y + 49}" font-family="${FONT_SANS}" font-size="27" font-weight="900" fill="#FFFFFF">
          ${escapeXml(item.dayLabel)}
        </text>
        <rect x="642" y="${y + 17}" width="342" height="40" rx="20" fill="${c}" fill-opacity="0.18" stroke="${c}" stroke-opacity="0.55" stroke-width="1.2"/>
        <text x="813" y="${y + 43}" font-family="${FONT_SANS}" font-size="16" font-weight="800" fill="${c}" text-anchor="middle">
          ${badge}
        </text>

        ${eventFit.lines
          .map(
            (l, lIdx) =>
              `<text x="96" y="${eventStartY + lIdx * eventFit.lineStep}" font-family="${FONT_SANS}" font-size="${eventFit.fontSize}" font-weight="600" fill="#F8FAFC">${escapeXml(
                l
              )}</text>`
          )
          .join('')}

        ${renderStructuredSubBox(row1Meta, afterEventY, subBoxH)}
        ${renderStructuredSubBox(row2Meta, afterEventY + subBoxH + subGap, subBoxH)}

        <line x1="96" y1="${bottomStripLineY}" x2="984" y2="${bottomStripLineY}" stroke="#FFFFFF" stroke-opacity="0.09" stroke-width="1"/>
        <text x="96" y="${y + height - 18}" font-family="${FONT_SANS}" font-size="${tagFontSize}" font-weight="700" fill="${c}">
          ${escapeXml(item.topTag)}
        </text>
      `;
    };

    let body = '';
    if (safeSlide === 1) {
      const favFit = fitDateItemsToBox(d.favorableDays, 'Sakin & Dengeli', 260);
      const vibFit = fitDateItemsToBox(d.vibrationDays, 'Yumuşak Geçiş', 260);
      const cauFit = fitDateItemsToBox(d.cautionDays, 'Sert Engel Yok', 260);

      const renderSummaryBox = (opts: {
        clipId: string;
        x: number;
        bg: string;
        stroke: string;
        titleColor: string;
        subColor: string;
        title: string;
        sub: string;
        fit: { lines: string[]; fontSize: number; lineStep: number };
      }) => {
        const zoneTop = 434;
        const zoneBottom = 548;
        const blockH = (opts.fit.lines.length - 1) * opts.fit.lineStep + opts.fit.fontSize;
        const firstY =
          zoneTop +
          opts.fit.fontSize * 0.85 +
          Math.max(0, Math.floor((zoneBottom - zoneTop - blockH) * 0.45));

        return `
          <clipPath id="${opts.clipId}">
            <rect x="${opts.x}" y="370" width="302" height="224" rx="22"/>
          </clipPath>
          <rect x="${opts.x}" y="370" width="302" height="224" rx="22" fill="${opts.bg}" stroke="${opts.stroke}" stroke-opacity="0.48" stroke-width="1.5"/>
          <g clip-path="url(#${opts.clipId})">
            <text x="${opts.x + 20}" y="410" font-family="${FONT_SANS}" font-size="15.5" font-weight="800" fill="${opts.titleColor}">
              ${escapeXml(opts.title)}
            </text>
            ${opts.fit.lines
              .map(
                (ln, idx) =>
                  `<text x="${opts.x + 20}" y="${firstY + idx * opts.fit.lineStep}" font-family="${FONT_SANS}" font-size="${opts.fit.fontSize}" font-weight="900" fill="#FFFFFF">${escapeXml(
                    ln
                  )}</text>`
              )
              .join('')}
            <text x="${opts.x + 20}" y="572" font-family="${FONT_SANS}" font-size="14.5" font-weight="500" fill="${opts.subColor}">
              ${escapeXml(opts.sub)}
            </text>
          </g>
        `;
      };

      const miniRows = d.days
        .map((it, idx) => {
          const y = 616 + idx * 84;
          const c =
            it.tone === 'FAVORABLE'
              ? '#10B981'
              : it.tone === 'VIBRATION'
              ? '#C084FC'
              : it.tone === 'CAUTION'
              ? '#FB7185'
              : '#38BDF8';
          const rightLabel =
            it.tone === 'FAVORABLE'
              ? 'Destekleyici'
              : it.tone === 'VIBRATION'
              ? 'Titreşime Göre'
              : it.tone === 'CAUTION'
              ? 'Sabır & Tedbir'
              : 'Normal Akış';
          const summarySize = fitSingleLineSize(it.miniSummary, 444, [18.5, 17, 15.5, 14], 600);
          return `
            <rect x="68" y="${y}" width="944" height="70" rx="18" fill="#090E1A" stroke="${c}" stroke-opacity="0.35" stroke-width="1.2"/>
            <text x="96" y="${y + 44}" font-family="${FONT_SANS}" font-size="21.5" font-weight="800" fill="#FFFFFF">
              ${escapeXml(it.dayLabel)}
            </text>
            <text x="386" y="${y + 44}" font-family="${FONT_SANS}" font-size="${summarySize}" font-weight="600" fill="#CBD5E1">
              ${escapeXml(it.miniSummary)}
            </text>
            <text x="982" y="${y + 44}" font-family="${FONT_SANS}" font-size="17.5" font-weight="800" fill="${c}" text-anchor="end">
              ${escapeXml(rightLabel)}
            </text>
          `;
        })
        .join('');

      body = `
        <rect x="68" y="156" width="944" height="196" rx="28" fill="#0B1020" stroke="#D4AF37" stroke-opacity="0.5" stroke-width="1.8"/>
        <text x="540" y="206" font-family="${FONT_SANS}" font-size="17.5" font-weight="800" fill="#FDE68A" text-anchor="middle" letter-spacing="2">
          YENİ HAFTANIN 7 GÜNLÜK KOZMİK YOL HARİTASI
        </text>
        <text x="540" y="268" font-family="${FONT_SANS}" font-size="41" font-weight="900" fill="#FFFFFF" text-anchor="middle">
          ${escapeXml(d.rangeLabel)}
        </text>
        <text x="540" y="318" font-family="${FONT_SANS}" font-size="19.5" font-weight="600" fill="#94A3B8" text-anchor="middle">
          Destekleyici Akış, Titreşime Göre Sıçrama ve Sabır Günlerinizi Gökyüzüyle Planlayın
        </text>

        ${renderSummaryBox({
          clipId: 'wkFavClip',
          x: 68,
          bg: '#051D16',
          stroke: '#10B981',
          titleColor: '#6EE7B7',
          subColor: '#A7F3D0',
          title: '• DESTEKLEYİCİ GÜNLER',
          sub: 'Girişim ve görüşmeler için açık',
          fit: favFit,
        })}

        ${renderSummaryBox({
          clipId: 'wkVibClip',
          x: 389,
          bg: '#160B28',
          stroke: '#C084FC',
          titleColor: '#E9D5FF',
          subColor: '#DDD6FE',
          title: '• TİTREŞİME GÖRE (SIÇRAMA)',
          sub: 'Yüksek bilinçte kuantum fırsat',
          fit: vibFit,
        })}

        ${renderSummaryBox({
          clipId: 'wkCauClip',
          x: 710,
          bg: '#1D0912',
          stroke: '#FB7185',
          titleColor: '#FDA4AF',
          subColor: '#FECDD3',
          title: '! SABIR & DİKKAT GÜNLERİ',
          sub: 'Acele karar ve gerilimden kaçının',
          fit: cauFit,
        })}

        ${miniRows}
      `;
    } else if (safeSlide === 2) {
      body = d.days
        .slice(0, 3)
        .map((it, idx) => renderDayCard(it, 160 + idx * 356, 342))
        .join('');
    } else if (safeSlide === 3) {
      body = d.days
        .slice(3, 5)
        .map((it, idx) => renderDayCard(it, 170 + idx * 514, 486))
        .join('');
    } else {
      body = `
        ${d.days
          .slice(5, 7)
          .map((it, idx) => renderDayCard(it, 162 + idx * 436, 416))
          .join('')}
        <rect x="68" y="1040" width="944" height="170" rx="24" fill="#120E05" stroke="#D4AF37" stroke-opacity="0.55" stroke-width="1.6"/>
        <text x="540" y="1102" font-family="${FONT_SANS}" font-size="21" font-weight="700" fill="#FDE68A" text-anchor="middle">
          Tüm hafta bakmak için takvimi KAYDEDİN • Canlı Gökyüzü &amp; Kişisel Haritanız:
        </text>
        <text x="540" y="1158" font-family="${FONT_SANS}" font-size="27" font-weight="900" fill="#FFFFFF" text-anchor="middle" letter-spacing="1.2">
          7layers.tr   •   7Layers Mobil Uygulaması
        </text>
      `;
    }

    return finalizeSvgToJpeg(
      `<svg width="${CARD_W}" height="${CARD_H}" viewBox="0 0 ${CARD_W} ${CARD_H}" xmlns="http://www.w3.org/2000/svg">${defs}${frameStart}${body}${footer}</svg>`
    );
  }

  // ── 7) YENİAY / DOLUNAY / TUTULMA ÖZEL REHBERİ (4 SLAYT) ───────────────────
  const d = computeLunationSpecialData(dateStr);
  const isEclipse = d.event.phase === 'solar_eclipse' || d.event.phase === 'lunar_eclipse';
  const accent = isEclipse ? '#F43F5E' : d.event.phase === 'full_moon' ? '#FBBF24' : '#38BDF8';
  const badgeTiming = d.isTomorrow
    ? `YARIN GERÇEKLEŞİYOR • SAAT ${d.evTimeStrTr} (TR)`
    : `${formatTurkishDateUpper(d.evDateStrTr)} • SAAT ${d.evTimeStrTr} (TR)`;

  const { defs, frameStart, footer } = buildConceptFrame({
    subtitleLeft: `${d.event.phaseName.toLocaleUpperCase('tr-TR')} ÖZEL DOSYASI`,
    slideNumber: safeSlide,
    totalSlides: 4,
    accentHex: accent,
    hasLogo,
    footerCallout:
      safeSlide < 4
        ? '12 Yükselen Burca Özel Etkiler için kaydırın ›'
        : 'Kişisel Ev & Çakra Analiziniz: 7layers.tr',
  });

  let body = '';
  if (safeSlide === 1) {
    const titleLines = wrapText(d.signInterp.title, 40, 2);
    const descLines = wrapText(d.duration.description, 58, 3);
    body = `
      <rect x="68" y="160" width="944" height="580" rx="32" fill="#0B0E1D" fill-opacity="0.95" stroke="${accent}" stroke-opacity="0.55" stroke-width="2"/>
      <rect x="250" y="196" width="580" height="46" rx="23" fill="${accent}" fill-opacity="0.18" stroke="${accent}" stroke-opacity="0.55" stroke-width="1.3"/>
      <text x="540" y="226" font-family="${FONT_SANS}" font-size="18" font-weight="900" fill="#FFFFFF" text-anchor="middle" letter-spacing="1.5">
        ${escapeXml(badgeTiming)}
      </text>

      <circle cx="540" cy="364" r="88" fill="${accent}" fill-opacity="0.16" stroke="${accent}" stroke-width="2.5"/>
      <circle cx="540" cy="364" r="64" fill="${
        d.event.phase === 'new_moon' ? '#070B14' : accent
      }" fill-opacity="${d.event.phase === 'new_moon' ? '0.95' : '0.38'}" stroke="#FDE68A" stroke-width="1.8"/>

      <text x="540" y="516" font-family="${FONT_SANS}" font-size="48" font-weight="900" fill="#FFFFFF" text-anchor="middle">
        ${escapeXml(d.event.sign.toLocaleUpperCase('tr-TR'))} BURCUNDA ${escapeXml(d.event.degree)}
      </text>
      <text x="540" y="576" font-family="${FONT_SANS}" font-size="42" font-weight="900" fill="${accent}" text-anchor="middle" letter-spacing="2">
        ${escapeXml(d.event.phaseName.toLocaleUpperCase('tr-TR'))}
      </text>

      ${titleLines
        .map(
          (l, idx) =>
            `<text x="540" y="${646 + idx * 38}" font-family="${FONT_SANS}" font-size="27" font-weight="700" fill="#FDE68A" text-anchor="middle">${escapeXml(
              l
            )}</text>`
        )
        .join('')}

      <rect x="68" y="768" width="944" height="442" rx="28" fill="#080C16" stroke="#D4AF37" stroke-opacity="0.38" stroke-width="1.5"/>
      <text x="100" y="828" font-family="${FONT_SANS}" font-size="21" font-weight="800" fill="#FDE68A" letter-spacing="1.5">
        ETKİ SÜRESİ &amp; ASTROLOJİK DOĞASI
      </text>
      <text x="100" y="886" font-family="${FONT_SANS}" font-size="32" font-weight="900" fill="#FFFFFF">
        Toplam Etki: ${escapeXml(d.duration.totalDuration)}  •  Zirve: ${escapeXml(
      d.duration.peakWindow
    )}
      </text>
      <text x="100" y="936" font-family="${FONT_SANS}" font-size="23" font-weight="700" fill="${accent}">
        Ana Nitelik: ${escapeXml(d.duration.nature)}
      </text>
      <line x1="100" y1="968" x2="980" y2="968" stroke="#FFFFFF" stroke-opacity="0.1" stroke-width="1"/>
      ${descLines
        .map(
          (l, idx) =>
            `<text x="100" y="${1020 + idx * 38}" font-family="${FONT_SANS}" font-size="24" font-weight="500" fill="#E2E8F0">${escapeXml(
              l
            )}</text>`
        )
        .join('')}
    `;
  } else if (safeSlide === 2) {
    const colLines = wrapText(d.signInterp.collective, 56, 5);
    const ritLines = wrapText(d.signInterp.ritual, 56, 5);
    body = `
      <rect x="68" y="160" width="944" height="500" rx="28" fill="#091020" stroke="${accent}" stroke-opacity="0.45" stroke-width="1.6"/>
      <text x="100" y="224" font-family="${FONT_SANS}" font-size="22" font-weight="800" fill="${accent}" letter-spacing="1.5">
        KOLEKTİF GÖKYÜZÜ MESAJI (${escapeXml(d.event.sign.toLocaleUpperCase('tr-TR'))})
      </text>
      ${colLines
        .map(
          (l, idx) =>
            `<text x="100" y="${292 + idx * 44}" font-family="${FONT_SANS}" font-size="27" font-weight="600" fill="#FFFFFF">${escapeXml(
              l
            )}</text>`
        )
        .join('')}

      <rect x="68" y="690" width="944" height="520" rx="28" fill="#110C22" stroke="#D4AF37" stroke-opacity="0.5" stroke-width="1.8"/>
      <text x="100" y="754" font-family="${FONT_SANS}" font-size="22" font-weight="800" fill="#FDE68A" letter-spacing="1.5">
        7LAYERS NİYET, ÇAKRA &amp; ARINMA PRATİĞİ
      </text>
      ${ritLines
        .map(
          (l, idx) =>
            `<text x="100" y="${822 + idx * 44}" font-family="${FONT_SANS}" font-size="27" font-weight="600" fill="#F8FAFC">${escapeXml(
              l
            )}</text>`
        )
        .join('')}
      <text x="100" y="1146" font-family="${FONT_SANS}" font-size="20" font-weight="600" fill="#C4B5FD">
        Yükselen burcunuza göre hangi evinizin aydınlandığını görmek için yana kaydırın ›
      </text>
    `;
  } else {
    const slice = safeSlide === 3 ? d.risingImpacts.slice(0, 6) : d.risingImpacts.slice(6, 12);
    const rows = slice
      .map((it, idx) => {
        const y = 286 + idx * 134;
        return `
          <rect x="68" y="${y}" width="944" height="118" rx="22" fill="#090E1A" stroke="${accent}" stroke-opacity="0.32" stroke-width="1.3"/>
          <text x="98" y="${y + 48}" font-family="${FONT_SANS}" font-size="26" font-weight="900" fill="#FDE68A">
            Yükselen ${escapeXml(it.risingSign)}
          </text>
          <rect x="820" y="${y + 18}" width="164" height="36" rx="18" fill="${accent}" fill-opacity="0.18"/>
          <text x="902" y="${y + 43}" font-family="${FONT_SANS}" font-size="18" font-weight="800" fill="#FFFFFF" text-anchor="middle">
            ${it.houseNum}. Ev Odağı
          </text>
          <text x="98" y="${y + 90}" font-family="${FONT_SANS}" font-size="22" font-weight="500" fill="#E2E8F0">
            ${escapeXml(it.areaText)}
          </text>
        `;
      })
      .join('');

    const bottomNote =
      safeSlide === 4
        ? `
        <rect x="68" y="1098" width="944" height="118" rx="22" fill="#120E05" stroke="#D4AF37" stroke-opacity="0.55" stroke-width="1.5"/>
        <text x="540" y="1146" font-family="${FONT_SANS}" font-size="21" font-weight="700" fill="#FDE68A" text-anchor="middle">
          Doğum Haritanızdaki Tam Derece Etki &amp; Çakra Frekansınız İçin:
        </text>
        <text x="540" y="1192" font-family="${FONT_SANS}" font-size="27" font-weight="900" fill="#FFFFFF" text-anchor="middle" letter-spacing="1.4">
          7layers.tr   •   @7layers.tr
        </text>
      `
        : '';

    body = `
      <rect x="68" y="160" width="944" height="104" rx="24" fill="#0B1020" stroke="${accent}" stroke-opacity="0.45" stroke-width="1.5"/>
      <text x="98" y="208" font-family="${FONT_SANS}" font-size="26" font-weight="900" fill="#FFFFFF">
        12 YÜKSELEN BURCA GÖRE ETKİ ALANLARI (${safeSlide === 3 ? 'KOÇ – BAŞAK' : 'TERAZİ – BALIK'})
      </text>
      <text x="98" y="242" font-family="${FONT_SANS}" font-size="18" font-weight="600" fill="#94A3B8">
        ${escapeXml(d.event.sign)} ${escapeXml(d.event.phaseName)} Haritanızda Hangi Yaşam Evini Çalıştırıyor?
      </text>
      ${rows}
      ${bottomNote}
    `;
  }

  return finalizeSvgToJpeg(
    `<svg width="${CARD_W}" height="${CARD_H}" viewBox="0 0 ${CARD_W} ${CARD_H}" xmlns="http://www.w3.org/2000/svg">${defs}${frameStart}${body}${footer}</svg>`
  );
}

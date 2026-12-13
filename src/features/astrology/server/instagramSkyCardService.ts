import fs from 'fs';
import path from 'path';
import { SOCIAL_FONT_SANS, renderSocialSvgToPng } from '@/lib/social/serverFontConfig';
import sharp from 'sharp';
import moment from 'moment-timezone';
import { Body, Ecliptic, GeoMoon, GeoVector, MakeTime } from 'astronomy-engine';
import { generateAstrologyChart, ASTRO_CITIES } from '../engine/AstrologyEngine';
import { getSkyAspectInterpretation } from '../engine/SkyAspectInterpretations';
import {
  generateCurrentSkyOverview,
  CurrentSkyOverview,
} from '../engine/TransitSynthesisEngine';
import { GOLDEN_DAWN_36_DECANS, ELDER_FUTHARK_24 } from '../engine/HermeticDailySealEngine';
import { GATE_TITLES } from '../engine/AstroHumanDesignSynthesis';
import { getGateAndLine } from '@/utils/HumanDesignEngine';
import { computeDailySkyHighlights } from '../engine/DailySkyHighlightsEngine';

const CARD_W = 1080;
const CARD_H = 1350;
const FONT_SANS = SOCIAL_FONT_SANS;

const TR_MONTHS = [
  'OCAK',
  'ŞUBAT',
  'MART',
  'NİSAN',
  'MAYIS',
  'HAZİRAN',
  'TEMMUZ',
  'AĞUSTOS',
  'EYLÜL',
  'EKİM',
  'KASIM',
  'ARALIK',
];

const TR_DAYS = [
  'PAZAR',
  'PAZARTESİ',
  'SALI',
  'ÇARŞAMBA',
  'PERŞEMBE',
  'CUMA',
  'CUMARTESİ',
];

export const DEFAULT_INSTAGRAM_HASHTAGS =
  '#7layers #gününgökyüzü #astroloji #kozmikenerji #çakra #kabala #meditasyon #farkındalık #ruhsalgelişim #frekans #günlükburç #enerjidengesi';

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

export interface TextFitTier {
  fontSize: number;
  lineStep: number;
  maxChars?: number;
  maxWidthPx?: number;
  fontWeight?: number;
  maxLines: number;
}

// @resvg/resvg-js + LiberationSans (Regular <=500, Bold >=600) gerçek glif genişlik tablosu (em birimi)
const LIBERATION_EM_500: Record<string, number> = {
  '0': 0.556, '1': 0.556, '2': 0.556, '3': 0.556, '4': 0.556, '5': 0.556, '6': 0.556, '7': 0.556, '8': 0.556, '9': 0.556,
  a: 0.556, b: 0.556, c: 0.5, d: 0.556, e: 0.556, f: 0.278, g: 0.556, h: 0.556, i: 0.222, j: 0.222, k: 0.5, l: 0.222,
  m: 0.833, n: 0.556, o: 0.556, p: 0.556, q: 0.556, r: 0.333, s: 0.5, t: 0.278, u: 0.556, v: 0.5, w: 0.722, x: 0.5, y: 0.5, z: 0.5,
  A: 0.667, B: 0.667, C: 0.722, D: 0.722, E: 0.667, F: 0.611, G: 0.778, H: 0.722, I: 0.278, J: 0.5, K: 0.667, L: 0.556,
  M: 0.833, N: 0.722, O: 0.778, P: 0.667, Q: 0.778, R: 0.722, S: 0.667, T: 0.611, U: 0.722, V: 0.667, W: 0.944, X: 0.667, Y: 0.667, Z: 0.611,
  ç: 0.5, ğ: 0.556, ı: 0.278, ö: 0.556, ş: 0.5, ü: 0.556, Ç: 0.722, Ğ: 0.778, İ: 0.278, Ö: 0.778, Ş: 0.667, Ü: 0.722,
  ' ': 0.278, '.': 0.278, ',': 0.278, ';': 0.278, ':': 0.278, '!': 0.278, '?': 0.556, '(': 0.333, ')': 0.333, '-': 0.333,
  '–': 0.556, '—': 0.85, '•': 0.35, '/': 0.278, '+': 0.584, "'": 0.2, '’': 0.22, '"': 0.355, '“': 0.36, '”': 0.36, '%': 0.889, '°': 0.4,
};

const LIBERATION_EM_700: Record<string, number> = {
  '0': 0.556, '1': 0.556, '2': 0.556, '3': 0.556, '4': 0.556, '5': 0.556, '6': 0.556, '7': 0.556, '8': 0.556, '9': 0.556,
  a: 0.556, b: 0.611, c: 0.556, d: 0.611, e: 0.556, f: 0.333, g: 0.611, h: 0.611, i: 0.278, j: 0.278, k: 0.556, l: 0.278,
  m: 0.889, n: 0.611, o: 0.611, p: 0.611, q: 0.611, r: 0.389, s: 0.556, t: 0.333, u: 0.611, v: 0.556, w: 0.778, x: 0.556, y: 0.556, z: 0.5,
  A: 0.722, B: 0.722, C: 0.722, D: 0.722, E: 0.667, F: 0.611, G: 0.778, H: 0.722, I: 0.278, J: 0.556, K: 0.722, L: 0.611,
  M: 0.833, N: 0.722, O: 0.778, P: 0.667, Q: 0.778, R: 0.722, S: 0.667, T: 0.611, U: 0.722, V: 0.667, W: 0.944, X: 0.667, Y: 0.667, Z: 0.611,
  ç: 0.556, ğ: 0.611, ı: 0.278, ö: 0.611, ş: 0.556, ü: 0.611, Ç: 0.722, Ğ: 0.778, İ: 0.278, Ö: 0.778, Ş: 0.667, Ü: 0.722,
  ' ': 0.278, '.': 0.278, ',': 0.278, ';': 0.333, ':': 0.333, '!': 0.333, '?': 0.611, '(': 0.333, ')': 0.333, '-': 0.333,
  '–': 0.556, '—': 0.88, '•': 0.35, '/': 0.278, '+': 0.584, "'": 0.24, '’': 0.26, '"': 0.474, '“': 0.48, '”': 0.48, '%': 0.889, '°': 0.4,
};

export function measureSvgTextWidthPx(text: string, fontSize: number, fontWeight = 500): number {
  const table = fontWeight >= 600 ? LIBERATION_EM_700 : LIBERATION_EM_500;
  const fallbackEm = fontWeight >= 600 ? 0.58 : 0.54;
  let totalEm = 0;
  for (const ch of text) {
    totalEm += table[ch] ?? fallbackEm;
  }
  // %1.5 güvenlik payı (kerning varyasyonları için sağ çerçeveden taşmayı sıfırlar)
  return totalEm * fontSize * 1.015;
}

/**
 * Masaüstü için üretilen uzun astrolojik paragrafları anlam ve tavsiyeyi koruyarak
 * sosyal medya kartlarına tam cümle halinde (asla "..." ile kesmeden) sıkıştırır.
 */
export function condenseForSocialCard(rawText: string, maxBudgetChars = 430): string {
  let text = String(rawText || '')
    .replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}\u{FE0F}]/gu, '')
    .replace(/\s+/g, ' ')
    .trim();
  if (!text) return '';

  // Türkçe dilbilgisi ve masaüstü uzun kalıp sadeleştirmeleri
  text = text
    .replace(/(\S+nız)[ıiuü]\s+üzerinde\b/gi, '$1 üzerinde')
    .replace(/üzerinde şu an çift yönlü bir gökyüzü baskısı var:\s*/gi, 'üzerinde çift yönlü gökyüzü baskısı var: ')
    .replace(/Gökyüzünde çift yönlü destekleyici bir akış devrede:\s*/gi, 'Çift yönlü destekleyici gökyüzü akışı ')
    .replace(/günün potansiyelini en verimli şekilde kullanmanızı sağlayacaktır\./gi, 'günü en verimli şekilde değerlendirmenizi sağlar.')
    .replace(/ve duygusal tepkilerde aşırılıklardan kaçınmak/gi, 've duygusal aşırılıklardan kaçınmak')
    .replace(/Gökyüzünde ayrıca /gi, 'Ayrıca ')
    .replace(/kavuşumu devrede olduğu için bugün /gi, 'kavuşumu nedeniyle bugün ')
    .replace(/önemli adımlarınızı güvenle hızlandırabilirsiniz\./gi, 'adımlarınızı güvenle hızlandırabilirsiniz.')
    .replace(/karşı ekstra dikkat gerektirir\./gi, 'karşı dikkat gerektirir.')
    .replace(/\s+/g, ' ')
    .trim();

  if (text.length <= maxBudgetChars) {
    return text;
  }

  // Çok cümleli uzun paragraf bütçeyi hâlâ aşıyorsa "..." koymak yerine tam cümle sınırında tamamla
  const sentences = text.split(/(?<=[.!?])\s+/).filter(Boolean);
  if (sentences.length > 1) {
    let acc = '';
    for (const s of sentences) {
      const next = acc ? `${acc} ${s}` : s;
      if (next.length <= maxBudgetChars) {
        acc = next;
      } else {
        break;
      }
    }
    if (acc.length >= 60) {
      return /[.!?]$/.test(acc) ? acc : `${acc}.`;
    }
  }

  // Tek bir çok uzun cümle ise son virgülden veya noktalı virgülden tam cümle olarak nokta ile kapat
  const cut = text.slice(0, maxBudgetChars - 1);
  const clauseIdx = Math.max(cut.lastIndexOf('; '), cut.lastIndexOf(', '));
  if (clauseIdx > maxBudgetChars * 0.55) {
    const cleanClause = cut.slice(0, clauseIdx).replace(/[.,;:!?\-–—]+$/, '').trim();
    return `${cleanClause}.`;
  }
  const lastSpace = cut.lastIndexOf(' ');
  const cleanWords = (lastSpace > maxBudgetChars * 0.6 ? cut.slice(0, lastSpace) : cut)
    .replace(/[.,;:!?\-–—]+$/, '')
    .trim();
  return /[.!?]$/.test(cleanWords) ? cleanWords : `${cleanWords}.`;
}

function wrapLinesByPixelWidth(
  cleanText: string,
  fontSize: number,
  maxWidthPx: number,
  fontWeight = 500
): string[] {
  if (!cleanText) return [];
  const words = cleanText.split(' ');
  const lines: string[] = [];
  let current = '';

  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word;
    if (measureSvgTextWidthPx(candidate, fontSize, fontWeight) <= maxWidthPx) {
      current = candidate;
    } else {
      if (current) lines.push(current);
      current = word;
    }
  }
  if (current) lines.push(current);
  return lines;
}

/**
 * Metni kutuya "..." ile yarım bırakmadan gerçek piksel genişliği (maxWidthPx)
 * ve büyük punto kademeleriyle sağ boşluğu tam değerlendirerek sığdırır.
 */
export function fitSocialTextBlock(
  rawText: string,
  tiers: TextFitTier[],
  maxBudgetChars?: number
): { lines: string[]; fontSize: number; lineStep: number } {
  const resolveWidthPx = (t: TextFitTier) =>
    t.maxWidthPx ?? Math.round((t.maxChars || 62) * t.fontSize * 0.52);

  const lastTier = tiers[tiers.length - 1];
  const lastWeight = lastTier.fontWeight ?? 500;
  const lastWidthPx = resolveWidthPx(lastTier);
  const avgCharPx = lastTier.fontSize * (lastWeight >= 600 ? 0.5 : 0.465);
  const estimatedCapacity = Math.floor((lastWidthPx / avgCharPx) * lastTier.maxLines);
  const maxCapacity = maxBudgetChars ?? estimatedCapacity;

  let condensed = condenseForSocialCard(rawText, maxCapacity);

  for (const tier of tiers) {
    const weight = tier.fontWeight ?? 500;
    const widthPx = resolveWidthPx(tier);
    const lines = wrapLinesByPixelWidth(condensed, tier.fontSize, widthPx, weight);
    if (lines.length <= tier.maxLines) {
      return { lines, fontSize: tier.fontSize, lineStep: tier.lineStep };
    }
  }

  // Son kademede bile satır taştıysa bütçeyi kademeli daraltıp tam cümleyle sığdır
  let budget = Math.min(condensed.length - 15, Math.floor(estimatedCapacity * 0.9));
  while (budget >= 80) {
    const attempt = condenseForSocialCard(condensed, budget);
    const lines = wrapLinesByPixelWidth(attempt, lastTier.fontSize, lastWidthPx, lastWeight);
    if (lines.length <= lastTier.maxLines) {
      return { lines, fontSize: lastTier.fontSize, lineStep: lastTier.lineStep };
    }
    budget -= 25;
  }

  const finalLines = wrapLinesByPixelWidth(condensed, lastTier.fontSize, lastWidthPx, lastWeight).slice(
    0,
    lastTier.maxLines
  );
  if (finalLines.length > 0) {
    const lastIdx = finalLines.length - 1;
    const cleanedLast = finalLines[lastIdx].replace(/[.,;:!?\-–—]+$/, '').trim();
    finalLines[lastIdx] = /[.!?”"]$/.test(finalLines[lastIdx].trim())
      ? finalLines[lastIdx].trim()
      : `${cleanedLast}.`;
  }
  return { lines: finalLines, fontSize: lastTier.fontSize, lineStep: lastTier.lineStep };
}

function wrapText(rawText: string, maxChars: number, maxLines: number): string[] {
  return fitSocialTextBlock(rawText, [
    { fontSize: 22, lineStep: 32, maxWidthPx: Math.min(880, maxChars * 14.5), maxLines },
  ]).lines;
}

export function truncateAtWordBoundary(rawText: string, maxChars: number): string {
  return condenseForSocialCard(rawText, maxChars);
}

/**
 * Instagram Meta Graph API 2.200 karakter ve maks 30 etiket sınırını güvenli marjla (2.150 kr) korur.
 */
export function enforceInstagramCaptionLimit(
  bodyLines: string[],
  rawTags: string,
  maxTotalChars = 2150
): string {
  const limitedTags = String(rawTags || '')
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 28)
    .join(' ');

  let body = bodyLines
    .filter((line, idx, arr) => !(line === '' && arr[idx - 1] === ''))
    .join('\n')
    .trim();

  const suffix = limitedTags ? `\n\n${limitedTags}` : '';
  const maxBodyLen = Math.max(300, maxTotalChars - suffix.length);

  if (body.length > maxBodyLen) {
    body = condenseForSocialCard(body, maxBodyLen);
  }

  return `${body}${suffix}`;
}

export function getIstanbulNowStrings(): { dateStr: string; timeStr: string } {
  const m = moment.tz('Europe/Istanbul');
  return {
    dateStr: m.format('YYYY-MM-DD'),
    timeStr: m.format('HH:mm'),
  };
}

export function formatTurkishDateUpper(dateStr: string): string {
  const parts = dateStr.split('-').map(Number);
  if (parts.length !== 3 || !parts[0]) return dateStr;
  const d = new Date(Date.UTC(parts[0], parts[1] - 1, parts[2], 12, 0, 0));
  const dayNum = d.getUTCDate();
  const monthName = TR_MONTHS[d.getUTCMonth()] || '';
  const yearNum = d.getUTCFullYear();
  const weekday = TR_DAYS[d.getUTCDay()] || '';
  return `${dayNum} ${monthName} ${yearNum} • ${weekday}`;
}

export async function computeDailySkyOverviewForDate(
  dateStr?: string,
  timeStr?: string
): Promise<{ dateStr: string; timeStr: string; overview: CurrentSkyOverview }> {
  const nowIst = getIstanbulNowStrings();
  const targetDate = dateStr && /^\d{4}-\d{2}-\d{2}$/.test(dateStr) ? dateStr : nowIst.dateStr;
  const targetTime = timeStr && /^\d{2}:\d{2}$/.test(timeStr) ? timeStr : '09:00';
  const city = ASTRO_CITIES.find((c) => c.name === 'İstanbul') || ASTRO_CITIES[0];

  const mObj = moment.tz(
    `${targetDate} ${targetTime}:00`,
    'YYYY-MM-DD HH:mm:ss',
    city.tz || 'Europe/Istanbul'
  );
  const skyChart = await generateAstrologyChart(mObj.toDate(), city, false);

  const mundaneAspects = (skyChart.aspects || [])
    .filter((asp) => {
      const hasMoon = asp.planet1 === 'Ay' || asp.planet2 === 'Ay';
      if (asp.type === 'Görmeyen') return asp.orb <= 2.0;
      const maxOrb = hasMoon ? 4.5 : 3.5;
      return asp.orb <= maxOrb;
    })
    .sort((a, b) => a.orb - b.orb)
    .map((asp) => ({
      ...asp,
      interpretation: getSkyAspectInterpretation(asp.planet1, asp.planet2, asp.type),
    }));

  const overview = generateCurrentSkyOverview(skyChart.planets, mundaneAspects);
  if (!overview) {
    throw new Error('Günün kozmik gökyüzü özeti hesaplanamadı.');
  }

  // Dünya geneli önemli gökyüzü olaylarını (Burç geçişi, Retro/İleri hareket, Ay boşlukta, Titreşime göre çift kutup) günlük kartlara ekle
  try {
    const hl = computeDailySkyHighlights(targetDate, city.tz || 'Europe/Istanbul');
    const extraOpps: { text: string; astroTag?: string }[] = [];
    const extraCautions: { text: string; astroTag?: string }[] = [];

    for (const st of hl.stationsToday) {
      if (st.direction === 'DIRECT') {
        extraOpps.push({
          text: st.summary,
          astroTag: `↻ İleri Hareket Başlangıcı: ${st.planet} (${st.sign} • ${st.timeStr} TSİ)`,
        });
      } else {
        extraCautions.push({
          text: st.summary,
          astroTag: `℞ Retro Başlangıcı: ${st.planet} (${st.sign} • ${st.timeStr} TSİ)`,
        });
      }
    }

    for (const ing of hl.planetIngressesToday) {
      extraOpps.push({
        text: ing.summary,
        astroTag: `⚡ Burç Geçişi: ${ing.planet} → ${ing.toSign} (${ing.timeStr} TSİ)`,
      });
    }

    if (hl.vibrationGuide) {
      extraOpps.push({
        text: `Yüksek Titreşimde (Bilinç Sıçraması): ${hl.vibrationGuide.highVibration}`,
        astroTag: `⚡ ${hl.vibrationGuide.triggerLabel}`,
      });
      extraCautions.push({
        text: `Düşük Titreşimde (Tepkisel Gölge): ${hl.vibrationGuide.lowVibration}`,
        astroTag: `⚡ ${hl.vibrationGuide.triggerLabel}`,
      });
    }

    if (hl.voidOfCourseText && hl.wakingVocHours >= 2.5) {
      extraCautions.push({
        text: `${hl.voidOfCourseText}: Bu saatlerde sıfırdan resmi imza veya büyük başlangıç yerine rutin işleri tamamlamak ve dinlenmek verimi korur.`,
        astroTag: `☽ Ay Boşlukta Takvimi • Ay ${hl.moonSignTr}`,
      });
    }

    if (extraOpps.length > 0) {
      overview.opportunities = [...extraOpps, ...(overview.opportunities || [])].slice(0, 4);
    }
    if (extraCautions.length > 0) {
      overview.cautions = [...extraCautions, ...(overview.cautions || [])].slice(0, 4);
    }
  } catch {
    // fallback to base overview
  }

  return { dateStr: targetDate, timeStr: targetTime, overview };
}

const HD_LINE_DAILY_THEMES: Record<number, { name: string; tip: string }> = {
  1: {
    name: '1. Çizgi • Araştırmacı & Temel',
    tip: 'Bugün acele etmeden sağlam bilgi toplayın ve adımlarınızı güvenli temele oturtun.',
  },
  2: {
    name: '2. Çizgi • Doğal Akış & İçsel Alan',
    tip: 'Zorlama çabadan kaçının; kendi doğal yeteneğinize ve içsel alanınıza güvenin.',
  },
  3: {
    name: '3. Çizgi • Deneyim & Keşif',
    tip: 'Deneme-yanılmalardan korkmayın; bugünkü her aksaklık yeni bir kapı ve bilgelik açar.',
  },
  4: {
    name: '4. Çizgi • Gönül Ağı & Paylaşım',
    tip: 'Tanıdık çevreniz ve samimi bağlantılarınız üzerinden gelen işbirliklerine açık olun.',
  },
  5: {
    name: '5. Çizgi • Pratik Çözüm & Etki',
    tip: 'Başkalarının beklentilerine kapılmadan net sınırlarla somut ve pratik çözümler sunun.',
  },
  6: {
    name: '6. Çizgi • Üst Bakış & Bilgelik',
    tip: 'Günlük karmaşanın içine çekilmek yerine olaylara yukarıdan, sakin bir bilgelikle bakın.',
  },
};

const ZODIAC_TR_NAMES = [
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

function renderRuneSymbolSvg(
  runeIndex: number,
  cx: number,
  cy: number,
  height: number,
  strokeColor = '#FDE68A',
  strokeWidth = 5
): string {
  const paths: Record<number, string> = {
    0: 'M-14,48 L-14,-48 M-14,-18 L20,-44 M-14,8 L18,-16',
    1: 'M-20,48 L-20,-44 L18,-20 L18,48',
    2: 'M-14,48 L-14,-48 M-14,-22 L22,2 L-14,24',
    3: 'M-14,48 L-14,-48 M-14,-34 L20,-12 M-14,-6 L20,16',
    4: 'M-16,48 L-16,-48 L18,-22 L-16,2 L20,46',
    5: 'M18,-42 L-18,0 L18,42',
    6: 'M-24,-44 L24,44 M24,-44 L-24,44',
    7: 'M-16,48 L-16,-48 L20,-22 L-16,4',
    8: 'M-22,-48 L-22,48 M22,-48 L22,48 M-22,-16 L22,16',
    9: 'M0,-48 L0,48 M-22,-16 L22,16',
    10: 'M0,-48 L0,48',
    11: 'M-6,-44 L22,-16 L-4,10 M6,44 L-22,16 L4,-10',
    12: 'M0,-46 L0,46 M0,-46 L-22,-20 M0,46 L22,20',
    13: 'M-18,-46 L-18,46 M-18,-46 L16,-24 L-2,0 L16,24 L-18,46',
    14: 'M0,48 L0,-48 M0,-10 L-24,-44 M0,-10 L24,-44',
    15: 'M16,-46 L-16,-4 L16,4 L-16,46',
    16: 'M0,48 L0,-46 M-24,-20 L0,-46 L24,-20',
    17: 'M-16,-48 L-16,48 M-16,-48 L16,-24 L-16,0 L16,24 L-16,48',
    18: 'M-24,48 L-24,-44 L0,-14 L24,-44 L24,48',
    19: 'M-24,48 L-24,-46 M24,48 L24,-46 M-24,-46 L24,2 M24,-46 L-24,2',
    20: 'M-10,48 L-10,-48 L20,-16',
    21: 'M0,-36 L26,0 L0,36 L-26,0 Z',
    22: 'M-24,-44 L-24,44 L24,-44 L24,44 Z',
    23: 'M-22,46 L18,-10 L0,-44 L-18,-10 L22,46',
  };
  const scale = height / 100;
  const d = paths[runeIndex % 24] || paths[0];
  return `
    <g transform="translate(${cx}, ${cy}) scale(${scale})">
      <path d="${d}" fill="none" stroke="${strokeColor}" stroke-width="${strokeWidth}" stroke-linecap="round" stroke-linejoin="round" />
    </g>
  `;
}

export function computeDailyUnifiedEsotericSealTr(dateStr: string, timeStr = '09:00') {
  const norm = (deg: number) => {
    const n = deg % 360;
    return n < 0 ? n + 360 : n;
  };
  const cleanTime = /^\d{2}:\d{2}$/.test((timeStr || '').trim()) ? timeStr.trim() : '09:00';
  const dt = moment
    .tz(`${dateStr} ${cleanTime}:00`, 'YYYY-MM-DD HH:mm:ss', 'Europe/Istanbul')
    .toDate();
  const t = MakeTime(dt);
  const sunLon = norm(Ecliptic(GeoVector(Body.Sun, t, true)).elon);
  const moonLon = norm(Ecliptic(GeoMoon(t)).elon);

  const sunGL = getGateAndLine(sunLon);
  const earthGL = getGateAndLine(norm(sunLon + 180));
  const sunMeta = GATE_TITLES[sunGL.gate] || {
    title: `${sunGL.gate}. Kapı`,
    gift: 'Farkındalık',
    shadow: 'Tepkisellik',
  };
  const earthMeta = GATE_TITLES[earthGL.gate] || {
    title: `${earthGL.gate}. Kapı`,
    gift: 'İçsel Denge',
    shadow: 'Dengesizlik',
  };
  const lineInfo = HD_LINE_DAILY_THEMES[sunGL.line] || HD_LINE_DAILY_THEMES[1];

  const moonRuneIdx = Math.floor(norm(moonLon - 90) / 15) % 24;
  const moonRune = ELDER_FUTHARK_24[moonRuneIdx] || ELDER_FUTHARK_24[0];

  const moonDecanIdx = Math.floor(moonLon / 10) % 36;
  const moonDecanNo = (moonDecanIdx % 3) + 1;
  const moonDecanCard = GOLDEN_DAWN_36_DECANS[moonDecanIdx] || GOLDEN_DAWN_36_DECANS[0];
  const moonSignTr = ZODIAC_TR_NAMES[Math.floor(moonLon / 30) % 12] || 'Koç';

  return {
    sunGate: sunGL.gate,
    sunLine: sunGL.line,
    earthGate: earthGL.gate,
    earthLine: earthGL.line,
    sunGateTitle: sunMeta.title,
    sunGateGift: sunMeta.gift,
    sunGateShadow: sunMeta.shadow,
    earthGateTitle: earthMeta.title,
    lineThemeName: lineInfo.name,
    lineThemeTip: lineInfo.tip,
    moonSignTr,
    moonRuneIdx,
    moonRuneName: moonRune.name,
    moonRuneTag: moonRune.shortTag,
    moonRuneLight: moonRune.lightLesson,
    moonDecanNo,
    moonTarotName: moonDecanCard.cardName,
    moonTarotTag: moonDecanCard.shortTag,
    moonTarotLight: moonDecanCard.lightLesson,
    moonTarotIntention: moonDecanCard.dailyIntention,
  };
}

export function buildInstagramCaptionForSkyOverview(
  dateStr: string,
  overview: CurrentSkyOverview,
  customHashtags?: string | null,
  timeStr?: string
): string {
  const formattedDate = formatTurkishDateUpper(dateStr);
  const refTime = timeStr && /^\d{2}:\d{2}$/.test(timeStr.trim()) ? timeStr.trim() : '07:07';
  const eb = overview.barometer.esotericSignature.elementBalance;
  const cr = overview.barometer.esotericSignature.chakraResonance;
  const seal = computeDailyUnifiedEsotericSealTr(dateStr, refTime);
  const topAttrs = [...overview.barometer.attributes]
    .sort((a, b) => b.score - a.score)
    .slice(0, 3)
    .map((a) => `• ${a.title}: ${a.score}/10`)
    .join('\n');

  const topOpp = condenseForSocialCard(overview.opportunities[0]?.text || '', 240);
  const topCau = condenseForSocialCard(overview.cautions[0]?.text || '', 240);
  const tags = (customHashtags && customHashtags.trim()) || DEFAULT_INSTAGRAM_HASHTAGS;
  const hl = computeDailySkyHighlights(dateStr, 'Europe/Istanbul');

  const agendaLines: string[] = [
    `• Günün Niteliği: ${hl.categoryShortBadge} — ${hl.primaryTag}`,
  ];
  for (const st of hl.stationsToday) {
    agendaLines.push(
      `• ${st.direction === 'DIRECT' ? '↻ İleri Hareket:' : '℞ Retro Başlangıcı:'} ${st.planet} (${st.sign} • ${st.timeStr} TSİ)`
    );
  }
  for (const ing of hl.planetIngressesToday) {
    agendaLines.push(
      `• ⚡ Burç Geçişi: ${ing.planet} → ${ing.toSign} (${ing.timeStr} TSİ${
        ing.specialLabel ? ` • ${ing.specialLabel}` : ''
      })`
    );
  }
  if (hl.moonIngressText) {
    agendaLines.push(`• ☽ ${hl.moonIngressText}`);
  }
  agendaLines.push(
    `• ☽ Ay Akışı: ${hl.voidOfCourseText ? hl.voidOfCourseText : `Ay ${hl.moonSignTr} (Gündüz boşlukta değil)`}`
  );
  if (hl.activeRetrogrades.length > 0) {
    agendaLines.push(`• ℞ Aktif Retrolar: ${hl.activeRetrogrades.join(', ')}`);
  }

  const vibrationLines: string[] = hl.vibrationGuide
    ? [
        '',
        `⚡ Titreşime Göre Çift Kutup Eşiği (${hl.vibrationGuide.triggerLabel}):`,
        `▲ Yüksek Titreşimde: ${hl.vibrationGuide.highVibration}`,
        `▼ Düşük Titreşimde: ${hl.vibrationGuide.lowVibration}`,
      ]
    : [];

  const bodyLines = [
    `✨ ${formattedDate} | GÜNÜN KOZMİK FREKANS REHBERİ`,
    '',
    `🌌 ${overview.headline}`,
    `🌙 ${overview.subHeadline}`,
    '',
    '📌 Bugünün Önemli Gökyüzü Gündemi:',
    ...agendaLines,
    ...vibrationLines,
    '',
    `🔥 Kozmik Element Dengesi (${refTime} TSİ): Ateş %${eb.firePct} • Toprak %${eb.earthPct} • Hava %${eb.airPct} • Su %${eb.waterPct}`,
    `🔮 Aktif Çakra & Hayat Ağacı: ${cr.chakraName} — ${cr.sephirahName}`,
    `🧬 Bugünün Birleşik Kadim Mührü (TSİ): HD Kapı ${seal.sunGate}.${seal.sunLine} (${seal.sunGateTitle}) • Ay Runesi: ${seal.moonRuneName} • Ay Dekan Tarot: ${seal.moonTarotName}`,
    `💡 Niyet Mührü: "${cr.guidance}"`,
    '',
    '📊 Bugünün En Güçlü Yaşam Frekansları:',
    topAttrs,
    '',
    topOpp ? `✅ Günün Fırsatı: ${topOpp}` : '',
    topCau ? `⚠️ Dikkat Noktası: ${topCau}` : '',
    '',
    '👉 8 Boyutlu Yaşam Pusulası, Günün Birleşik Kadim Mührü (HD • Rune • Tarot), fırsatlar ve dikkat açıları için görseli yana kaydırın.',
    '🔎 Detaylı Günlük Açı Takvimi: Gönderimizde günün öne çıkan ana gökyüzü teması özetlenmiştir. Bugün kesinleşen diğer tüm önemli gezegen ve Ay açılarını, saatlik gökyüzü zaman çizelgesini, 13 gezegen yerleşimini ve doğum haritanıza özel etkilerini 7layers.tr ("Anlık Gökyüzü Analizi" sayfası) ve 7Layers Mobil Uygulamamız üzerinden detaylıca inceleyebilirsiniz.',
    `⏳ Not: Element Dengesi paylaşım saati (${refTime} TSİ) kesitidir; gökyüzü hareketiyle gün boyu canlı değişir (Profildeki bağlantıda).`,
  ];

  return enforceInstagramCaptionLimit(bodyLines, tags, 2150);
}

function buildBaseDefsAndFrame(
  dateStr: string,
  slideNumber: 1 | 2 | 3 | 4 | 5,
  hasLogo: boolean
): { defs: string; frameStart: string; footer: string } {
  const dateLabel = escapeXml(formatTurkishDateUpper(dateStr));
  const slidePillText =
    slideNumber < 5 ? `${slideNumber} / 5  •  KAYDIR ›` : `5 / 5  •  7LAYERS.TR`;

  const dotsSvg = [1, 2, 3, 4, 5]
    .map((n, idx) => {
      const active = n === slideNumber;
      const cx = 492 + idx * 24;
      return `<circle cx="${cx}" cy="1294" r="${active ? 6 : 4}" fill="${
        active ? '#D4AF37' : '#FFFFFF'
      }" fill-opacity="${active ? '1' : '0.28'}" />`;
    })
    .join('');

  const footerCallout =
    slideNumber === 1
      ? '8 Boyutlu Yaşam Pusulası için yana kaydırın ›'
      : slideNumber === 2
      ? 'Günün Birleşik Kadim Mührü (HD • Rune • Tarot) için kaydırın ›'
      : slideNumber === 3
      ? 'Bugünün Fırsatları &amp; Destekleri için yana kaydırın ›'
      : slideNumber === 4
      ? 'Dikkat Edilmesi Gerekenler için yana kaydırın ›'
      : 'Canlı Element Akışı &amp; Haritanız: 7layers.tr • Mobil Uygulama';

  const defs = `
    <defs>
      <linearGradient id="bgMain" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#05070E"/>
        <stop offset="50%" stop-color="#0B0F1D"/>
        <stop offset="100%" stop-color="#120724"/>
      </linearGradient>
      <linearGradient id="goldBorder" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#D4AF37" stop-opacity="0.75"/>
        <stop offset="50%" stop-color="#0EA5E9" stop-opacity="0.35"/>
        <stop offset="100%" stop-color="#D4AF37" stop-opacity="0.75"/>
      </linearGradient>
      <linearGradient id="goldTextGrad" x1="0%" y1="0%" x2="100%" y2="0%">
        <stop offset="0%" stop-color="#FDE68A"/>
        <stop offset="100%" stop-color="#D4AF37"/>
      </linearGradient>
      <radialGradient id="topGlow" cx="50%" cy="8%" r="55%">
        <stop offset="0%" stop-color="#0EA5E9" stop-opacity="0.16"/>
        <stop offset="100%" stop-color="#0EA5E9" stop-opacity="0"/>
      </radialGradient>
      <radialGradient id="bottomGlow" cx="85%" cy="90%" r="50%">
        <stop offset="0%" stop-color="#D4AF37" stop-opacity="0.14"/>
        <stop offset="100%" stop-color="#D4AF37" stop-opacity="0"/>
      </radialGradient>
    </defs>
  `;

  const brandX = hasLogo ? 142 : 72;

  const frameStart = `
    <rect width="${CARD_W}" height="${CARD_H}" fill="url(#bgMain)"/>
    <rect width="${CARD_W}" height="${CARD_H}" fill="url(#topGlow)"/>
    <rect width="${CARD_W}" height="${CARD_H}" fill="url(#bottomGlow)"/>

    <!-- Sacred subtle background rings -->
    <circle cx="540" cy="675" r="460" fill="none" stroke="#D4AF37" stroke-opacity="0.04" stroke-width="1.5"/>
    <circle cx="540" cy="675" r="330" fill="none" stroke="#0EA5E9" stroke-opacity="0.04" stroke-width="1"/>

    <!-- Luxury Outer Frame -->
    <rect x="26" y="26" width="${CARD_W - 52}" height="${CARD_H - 52}" rx="38" fill="none" stroke="url(#goldBorder)" stroke-width="2.2"/>
    <rect x="36" y="36" width="${CARD_W - 72}" height="${CARD_H - 72}" rx="30" fill="none" stroke="#FFFFFF" stroke-opacity="0.06" stroke-width="1"/>

    <!-- Top Brand Header -->
    <text x="${brandX}" y="84" font-family="${FONT_SANS}" font-size="22" font-weight="800" fill="#D4AF37" letter-spacing="2.5">
      7LAYERS KOZMİK REHBER
    </text>
    <text x="${brandX}" y="113" font-family="${FONT_SANS}" font-size="17" font-weight="600" fill="#94A3B8" letter-spacing="1.2">
      ${dateLabel}
    </text>

    <!-- Slide Badge -->
    <rect x="812" y="64" width="196" height="44" rx="22" fill="#FFFFFF" fill-opacity="0.06" stroke="#D4AF37" stroke-opacity="0.45" stroke-width="1.2"/>
    <text x="910" y="92" font-family="${FONT_SANS}" font-size="16" font-weight="800" fill="#FDE68A" text-anchor="middle" letter-spacing="1.2">
      ${slidePillText}
    </text>

    <line x1="68" y1="138" x2="1012" y2="138" stroke="#FFFFFF" stroke-opacity="0.1" stroke-width="1"/>
  `;

  const footer = `
    <line x1="68" y1="1238" x2="1012" y2="1238" stroke="#FFFFFF" stroke-opacity="0.09" stroke-width="1"/>
    <text x="72" y="1272" font-family="${FONT_SANS}" font-size="18" font-weight="700" fill="#D4AF37" letter-spacing="0.8">
      @7layers.tr
    </text>
    <text x="1008" y="1272" font-family="${FONT_SANS}" font-size="17" font-weight="600" fill="#CBD5E1" text-anchor="end">
      ${footerCallout}
    </text>
    ${dotsSvg}
  `;

  return { defs, frameStart, footer };
}

function renderSlide1Content(overview: CurrentSkyOverview, dateStr: string, timeStr?: string): string {
  const refTime = timeStr && /^\d{2}:\d{2}$/.test(timeStr.trim()) ? timeStr.trim() : '07:07';
  const eb = overview.barometer.esotericSignature.elementBalance;
  const cr = overview.barometer.esotericSignature.chakraResonance;
  const hl = computeDailySkyHighlights(dateStr, 'Europe/Istanbul');
  const hlColor =
    hl.category === 'FAVORABLE'
      ? '#10B981'
      : hl.category === 'VIBRATION'
      ? '#C084FC'
      : hl.category === 'CAUTION'
      ? '#FB7185'
      : '#38BDF8';
  const hlLabel =
    hl.category === 'FAVORABLE'
      ? 'DESTEKLEYİCİ AKIŞ'
      : hl.category === 'VIBRATION'
      ? 'TİTREŞİME GÖRE (ÇİFT YÖNLÜ)'
      : hl.category === 'CAUTION'
      ? 'SABIR & TEDBİR GÜNÜ'
      : 'NORMAL AKIŞ';
  const stripSummary = `${hlLabel}  •  ${hl.bottomAstroLine}${
    hl.voidOfCourseText ? `  •  ${hl.voidOfCourseText}` : ''
  }`;
  const stripSize =
    measureSvgTextWidthPx(stripSummary, 17.5, 700) <= 856
      ? 17.5
      : measureSvgTextWidthPx(stripSummary, 16, 700) <= 856
      ? 16
      : 14.5;

  const subHeadline = escapeXml(overview.subHeadline || `Ay ${overview.moonSign} Burcunda`);
  const headlineFit = fitSocialTextBlock(overview.headline, [
    { fontSize: 32, lineStep: 39, maxWidthPx: 884, fontWeight: 900, maxLines: 2 },
    { fontSize: 28.5, lineStep: 35, maxWidthPx: 884, fontWeight: 900, maxLines: 3 },
  ]);
  const narrativeStartY = 252 + headlineFit.lines.length * headlineFit.lineStep + 14;
  const narrativeAvailPx = 474 - narrativeStartY;
  const narrativeFit = fitSocialTextBlock(
    overview.vibeNarrative,
    [
      { fontSize: 23.5, lineStep: 32, maxWidthPx: 884, fontWeight: 500, maxLines: Math.max(2, Math.floor(narrativeAvailPx / 32)) },
      { fontSize: 21.5, lineStep: 29, maxWidthPx: 884, fontWeight: 500, maxLines: Math.max(3, Math.floor(narrativeAvailPx / 29)) },
      { fontSize: 19.5, lineStep: 26, maxWidthPx: 884, fontWeight: 500, maxLines: Math.max(4, Math.floor(narrativeAvailPx / 26)) },
    ],
    410
  );

  const dominantTitle = (eb.dominantLabel || 'Element Dengesi').split(':')[0];
  const elementAdviceFit = fitSocialTextBlock(
    `${dominantTitle}: ${eb.lackingAdvice || ''}`,
    [
      { fontSize: 22, lineStep: 29, maxWidthPx: 884, fontWeight: 600, maxLines: 2 },
      { fontSize: 20, lineStep: 26, maxWidthPx: 884, fontWeight: 600, maxLines: 3 },
    ],
    260
  );

  const chakraGuidanceFit = fitSocialTextBlock(
    cr.guidance,
    [
      { fontSize: 25.5, lineStep: 36, maxWidthPx: 884, fontWeight: 500, maxLines: 3 },
      { fontSize: 23, lineStep: 32, maxWidthPx: 884, fontWeight: 500, maxLines: 4 },
    ],
    340
  );

  const elements = [
    { label: 'Ateş', pct: eb.firePct, bg: '#7C2D12', border: '#F97316', text: '#FDBA74' },
    { label: 'Toprak', pct: eb.earthPct, bg: '#064E3B', border: '#10B981', text: '#6EE7B7' },
    { label: 'Hava', pct: eb.airPct, bg: '#0C4A6E', border: '#0EA5E9', text: '#7DD3FC' },
    { label: 'Su', pct: eb.waterPct, bg: '#4C1D95', border: '#A855F7', text: '#D8B4FE' },
  ];

  const elementBoxes = elements
    .map((el, i) => {
      const x = 96 + i * 226;
      return `
        <g transform="translate(${x}, 626)">
          <rect x="0" y="0" width="208" height="110" rx="20" fill="${el.bg}" fill-opacity="0.32" stroke="${el.border}" stroke-opacity="0.48" stroke-width="1.5"/>
          <text x="104" y="40" font-family="${FONT_SANS}" font-size="20" font-weight="700" fill="${el.text}" text-anchor="middle">
            ${el.label}
          </text>
          <text x="104" y="85" font-family="${FONT_SANS}" font-size="35" font-weight="900" fill="#FFFFFF" text-anchor="middle">
            %${el.pct}
          </text>
        </g>
      `;
    })
    .join('');

  return `
    <!-- Card 1: Günün Kozmik Hava Durumu -->
    <rect x="68" y="156" width="944" height="386" rx="28" fill="#090D18" fill-opacity="0.9" stroke="#D4AF37" stroke-opacity="0.38" stroke-width="1.6"/>
    <rect x="96" y="180" width="330" height="36" rx="18" fill="#D4AF37" fill-opacity="0.14" stroke="#D4AF37" stroke-opacity="0.4" stroke-width="1"/>
    <text x="261" y="204" font-family="${FONT_SANS}" font-size="14" font-weight="800" fill="#FDE68A" text-anchor="middle" letter-spacing="1.5">
      GÜNÜN KOZMİK HAVA DURUMU
    </text>
    <text x="984" y="204" font-family="${FONT_SANS}" font-size="17" font-weight="700" fill="#38BDF8" text-anchor="end">
      ${subHeadline}
    </text>

    ${headlineFit.lines
      .map(
        (line, idx) => `
      <text x="96" y="${252 + idx * headlineFit.lineStep}" font-family="${FONT_SANS}" font-size="${headlineFit.fontSize}" font-weight="900" fill="#FFFFFF">
        ${escapeXml(line)}
      </text>`
      )
      .join('')}

    ${narrativeFit.lines
      .map(
        (line, idx) => `
      <text x="96" y="${narrativeStartY + idx * narrativeFit.lineStep}" font-family="${FONT_SANS}" font-size="${narrativeFit.fontSize}" font-weight="500" fill="#CBD5E1">
        ${escapeXml(line)}
      </text>`
      )
      .join('')}

    <rect x="96" y="486" width="888" height="40" rx="12" fill="${hlColor}" fill-opacity="0.14" stroke="${hlColor}" stroke-opacity="0.45" stroke-width="1.1"/>
    <text x="114" y="512" font-family="${FONT_SANS}" font-size="${stripSize}" font-weight="700" fill="#F8FAFC">
      ${escapeXml(stripSummary)}
    </text>

    <!-- Card 2: Kozmik Element Dengesi -->
    <rect x="68" y="558" width="944" height="286" rx="28" fill="#080D18" fill-opacity="0.92" stroke="#0EA5E9" stroke-opacity="0.35" stroke-width="1.5"/>
    <circle cx="106" cy="596" r="8" fill="#38BDF8"/>
    <text x="126" y="603" font-family="${FONT_SANS}" font-size="19" font-weight="800" fill="#38BDF8" letter-spacing="1.8">
      KOZMİK ELEMENT DENGESİ
    </text>
    <text x="984" y="602" font-family="${FONT_SANS}" font-size="15.5" font-weight="700" fill="#7DD3FC" text-anchor="end">
      ${escapeXml(refTime)} TR Kesiti • Gün İçi Canlı Değişir
    </text>

    ${elementBoxes}

    ${elementAdviceFit.lines
      .map(
        (line, idx) => `
      <text x="96" y="${772 + idx * elementAdviceFit.lineStep}" font-family="${FONT_SANS}" font-size="${elementAdviceFit.fontSize}" font-weight="600" fill="#E2E8F0">
        ${escapeXml(line)}
      </text>`
      )
      .join('')}

    <!-- Card 3: Çakra & Hayat Ağacı Frekansı -->
    <rect x="68" y="860" width="944" height="354" rx="28" fill="#0B091A" fill-opacity="0.92" stroke="#A855F7" stroke-opacity="0.42" stroke-width="1.6"/>
    <circle cx="106" cy="904" r="8" fill="#C084FC"/>
    <text x="126" y="911" font-family="${FONT_SANS}" font-size="19" font-weight="800" fill="#D8B4FE" letter-spacing="1.8">
      ÇAKRA &amp; HAYAT AĞACI FREKANSI
    </text>

    <rect x="770" y="882" width="214" height="40" rx="20" fill="#A855F7" fill-opacity="0.18" stroke="#C084FC" stroke-opacity="0.45" stroke-width="1.2"/>
    <text x="877" y="908" font-family="${FONT_SANS}" font-size="17" font-weight="800" fill="#F3E8FF" text-anchor="middle">
      ${escapeXml(cr.activePlanet)} Odağı
    </text>

    <text x="96" y="972" font-family="${FONT_SANS}" font-size="33" font-weight="900" fill="#FFFFFF">
      ${escapeXml(cr.chakraName)}
    </text>
    <text x="96" y="1014" font-family="${FONT_SANS}" font-size="24" font-weight="700" fill="#D4AF37">
      ${escapeXml(cr.sephirahName)}
    </text>

    <line x1="96" y1="1040" x2="984" y2="1040" stroke="#FFFFFF" stroke-opacity="0.09" stroke-width="1"/>

    ${chakraGuidanceFit.lines
      .map(
        (line, idx) => `
      <text x="96" y="${1084 + idx * chakraGuidanceFit.lineStep}" font-family="${FONT_SANS}" font-size="${chakraGuidanceFit.fontSize}" font-weight="500" fill="#E2E8F0">
        ${escapeXml(line)}
      </text>`
      )
      .join('')}
  `;
}

function renderSlide2Content(overview: CurrentSkyOverview): string {
  const attrs = overview.barometer.attributes.slice(0, 8);

  const rowsSvg = attrs
    .map((attr, idx) => {
      const y = 296 + idx * 114;
      const score = Math.max(1, Math.min(10, Math.round(attr.score)));
      const color =
        score >= 8
          ? '#10B981'
          : score >= 6
          ? '#0EA5E9'
          : score >= 4
          ? '#F59E0B'
          : '#FB7185';

      const segments = Array.from({ length: 10 })
        .map((_, sIdx) => {
          const segX = 96 + sIdx * 89;
          const active = sIdx < score;
          return `<rect x="${segX}" y="${y + 68}" width="81" height="14" rx="7" fill="${
            active ? color : '#FFFFFF'
          }" fill-opacity="${active ? '0.95' : '0.09'}" />`;
        })
        .join('');

      return `
        <rect x="68" y="${y}" width="944" height="100" rx="22" fill="#090E1A" fill-opacity="0.92" stroke="${color}" stroke-opacity="0.32" stroke-width="1.4"/>
        <text x="96" y="${y + 46}" font-family="${FONT_SANS}" font-size="25" font-weight="800" fill="#FFFFFF">
          ${escapeXml(attr.title)}
        </text>
        <rect x="878" y="${y + 16}" width="106" height="40" rx="14" fill="${color}" fill-opacity="0.18" stroke="${color}" stroke-opacity="0.55" stroke-width="1.2"/>
        <text x="931" y="${y + 44}" font-family="${FONT_SANS}" font-size="23" font-weight="900" fill="${color}" text-anchor="middle">
          ${score}/10
        </text>
        ${segments}
      `;
    })
    .join('');

  return `
    <!-- Section Header -->
    <rect x="68" y="160" width="944" height="114" rx="26" fill="#0B1020" fill-opacity="0.92" stroke="#D4AF37" stroke-opacity="0.4" stroke-width="1.5"/>
    <text x="96" y="210" font-family="${FONT_SANS}" font-size="28" font-weight="900" fill="#FFFFFF" letter-spacing="1.2">
      8 BOYUTLU YAŞAM &amp; YETKİNLİK PUSULASI
    </text>
    <text x="96" y="248" font-family="${FONT_SANS}" font-size="19" font-weight="600" fill="#94A3B8">
      1–10 Kademeli Anlık Gökyüzü Rezonansı  •  ${escapeXml(overview.subHeadline)}
    </text>

    ${rowsSvg}
  `;
}

function renderGuidanceCardsSlide(
  items: { text: string; astroTag?: string }[],
  mode: 'OPPORTUNITIES' | 'CAUTIONS'
): string {
  const isOpp = mode === 'OPPORTUNITIES';
  const accent = isOpp ? '#10B981' : '#FB7185';
  const accentSoft = isOpp ? '#6EE7B7' : '#FDA4AF';
  const bgTint = isOpp ? '#051B16' : '#1D0912';
  const headerTitle = isOpp
    ? 'BUGÜNÜN FIRSATLARI &amp; DESTEKLERİ'
    : 'DİKKAT EDİLMESİ GEREKENLER';
  const headerSub = isOpp
    ? 'Gökyüzünün Destekleyici Açıları &amp; Akış Kapıları'
    : 'Gölge Hassasiyetler, Denge &amp; Farkındalık Noktaları';

  const visibleItems = items.slice(0, 3);
  const cardHeight = isOpp ? 286 : 254;
  const cardGap = isOpp ? 22 : 16;

  const cardsSvg = visibleItems
    .map((item, idx) => {
      const y = 294 + idx * (cardHeight + cardGap);
      const fit = fitSocialTextBlock(
        item.text,
        isOpp
          ? [
              { fontSize: 26.5, lineStep: 37, maxWidthPx: 834, fontWeight: 600, maxLines: 3 },
              { fontSize: 24, lineStep: 33.5, maxWidthPx: 834, fontWeight: 600, maxLines: 5 },
              { fontSize: 22, lineStep: 30, maxWidthPx: 834, fontWeight: 600, maxLines: 6 },
            ]
          : [
              { fontSize: 26, lineStep: 36, maxWidthPx: 834, fontWeight: 600, maxLines: 3 },
              { fontSize: 23.5, lineStep: 32, maxWidthPx: 834, fontWeight: 600, maxLines: 4 },
              { fontSize: 21.5, lineStep: 28.5, maxWidthPx: 834, fontWeight: 600, maxLines: 5 },
            ],
        isOpp ? 470 : 460
      );
      const tagText = escapeXml(item.astroTag || '');
      const textAreaTop = y + 36;
      const textAreaBottom = y + cardHeight - (tagText ? 54 : 20);
      const blockHeight = (fit.lines.length - 1) * fit.lineStep + fit.fontSize;
      const firstLineY =
        textAreaTop +
        fit.fontSize * 0.85 +
        Math.max(0, Math.floor((textAreaBottom - textAreaTop - blockHeight) * 0.35));

      return `
        <rect x="68" y="${y}" width="944" height="${cardHeight}" rx="26" fill="${bgTint}" fill-opacity="0.72" stroke="${accent}" stroke-opacity="0.38" stroke-width="1.5"/>
        <circle cx="110" cy="${firstLineY - 8}" r="19" fill="${accent}" fill-opacity="0.2" stroke="${accent}" stroke-opacity="0.65" stroke-width="1.5"/>
        <text x="110" y="${firstLineY}" font-family="${FONT_SANS}" font-size="23" font-weight="900" fill="${accentSoft}" text-anchor="middle">
          ${isOpp ? '✓' : '!'}
        </text>

        ${fit.lines
          .map(
            (line, lIdx) => `
          <text x="148" y="${firstLineY + lIdx * fit.lineStep}" font-family="${FONT_SANS}" font-size="${fit.fontSize}" font-weight="600" fill="#F8FAFC">
            ${escapeXml(line)}
          </text>`
          )
          .join('')}

        ${
          tagText
            ? `
          <line x1="148" y1="${y + cardHeight - 48}" x2="980" y2="${y + cardHeight - 48}" stroke="#FFFFFF" stroke-opacity="0.08" stroke-width="1"/>
          <text x="148" y="${y + cardHeight - 19}" font-family="${FONT_SANS}" font-size="${tagText.length > 78 ? '15.5' : '17.5'}" font-weight="700" fill="${accentSoft}">
            ${tagText}
          </text>`
            : ''
        }
      `;
    })
    .join('');

  const ctaBox = !isOpp
    ? `
      <rect x="68" y="1106" width="944" height="112" rx="24" fill="#120E05" fill-opacity="0.9" stroke="#D4AF37" stroke-opacity="0.55" stroke-width="1.6"/>
      <text x="540" y="1150" font-family="${FONT_SANS}" font-size="19.5" font-weight="700" fill="#FDE68A" text-anchor="middle">
        Gün İçi Canlı Element Akışı &amp; Kişisel Doğum Haritanız İçin:
      </text>
      <text x="540" y="1192" font-family="${FONT_SANS}" font-size="25" font-weight="900" fill="#FFFFFF" text-anchor="middle" letter-spacing="1.1">
        7layers.tr   •   7Layers Mobil Uygulaması
      </text>
    `
    : '';

  return `
    <!-- Section Banner -->
    <rect x="68" y="160" width="944" height="114" rx="26" fill="${bgTint}" fill-opacity="0.88" stroke="${accent}" stroke-opacity="0.5" stroke-width="1.6"/>
    <circle cx="110" cy="217" r="14" fill="${accent}" fill-opacity="0.28" stroke="${accent}" stroke-width="1.5"/>
    <text x="110" y="224" font-family="${FONT_SANS}" font-size="20" font-weight="900" fill="${accentSoft}" text-anchor="middle">
      ${isOpp ? '★' : '!'}
    </text>
    <text x="142" y="210" font-family="${FONT_SANS}" font-size="28" font-weight="900" fill="#FFFFFF" letter-spacing="1.2">
      ${headerTitle}
    </text>
    <text x="142" y="248" font-family="${FONT_SANS}" font-size="19" font-weight="600" fill="${accentSoft}">
      ${headerSub}
    </text>

    ${cardsSvg}
    ${ctaBox}
  `;
}

function renderUnifiedSealSlide(dateStr: string, timeStr?: string): string {
  const seal = computeDailyUnifiedEsotericSealTr(dateStr, timeStr || '09:00');

  const hdLineFit = fitSocialTextBlock(
    `${seal.lineThemeName}: ${seal.lineThemeTip}`,
    [
      { fontSize: 22.5, lineStep: 31, maxWidthPx: 880, fontWeight: 500, maxLines: 2 },
      { fontSize: 21, lineStep: 29, maxWidthPx: 880, fontWeight: 500, maxLines: 3 },
    ],
    240
  );

  const runeFit = fitSocialTextBlock(
    seal.moonRuneLight,
    [
      { fontSize: 23, lineStep: 32, maxWidthPx: 735, fontWeight: 500, maxLines: 3 },
      { fontSize: 21, lineStep: 29, maxWidthPx: 735, fontWeight: 500, maxLines: 4 },
    ],
    260
  );

  const tarotFit = fitSocialTextBlock(
    seal.moonTarotLight,
    [
      { fontSize: 23, lineStep: 32, maxWidthPx: 880, fontWeight: 500, maxLines: 2 },
      { fontSize: 21, lineStep: 29, maxWidthPx: 880, fontWeight: 500, maxLines: 3 },
    ],
    250
  );

  const tarotIntentFit = fitSocialTextBlock(
    `Günün Niyeti: ${seal.moonTarotIntention}`,
    [
      { fontSize: 20.5, lineStep: 27, maxWidthPx: 880, fontWeight: 700, maxLines: 2 },
    ],
    180
  );

  return `
    <!-- Section Header -->
    <rect x="68" y="160" width="944" height="108" rx="26" fill="#0B1020" fill-opacity="0.94" stroke="#D4AF37" stroke-opacity="0.48" stroke-width="1.6"/>
    <text x="96" y="206" font-family="${FONT_SANS}" font-size="27" font-weight="900" fill="#FFFFFF" letter-spacing="1.2">
      GÜNÜN BİRLEŞİK KADİM MÜHRÜ (TSİ)
    </text>
    <text x="96" y="244" font-family="${FONT_SANS}" font-size="18.5" font-weight="600" fill="#FDE68A">
      Human Design Günlük Çizgi  •  Ay Runesi  •  Hermetik Dekan Tarot Sentezi
    </text>

    <!-- 1. Human Design Aktif Kapı & Günlük Çizgi -->
    <rect x="68" y="288" width="944" height="290" rx="26" fill="#071322" fill-opacity="0.93" stroke="#0EA5E9" stroke-opacity="0.48" stroke-width="1.6"/>
    <text x="98" y="334" font-family="${FONT_SANS}" font-size="18" font-weight="800" fill="#7DD3FC" letter-spacing="1.4">
      1. HUMAN DESIGN AKTİF KAPI &amp; GÜNLÜK ÇİZGİ
    </text>
    <text x="982" y="334" font-family="${FONT_SANS}" font-size="17" font-weight="700" fill="#94A3B8" text-anchor="end">
      Topraklanma (Dünya): Kapı ${seal.earthGate}.${seal.earthLine}
    </text>
    <text x="98" y="388" font-family="${FONT_SANS}" font-size="31" font-weight="900" fill="#FFFFFF">
      Kapı ${seal.sunGate}.${seal.sunLine} — ${escapeXml(seal.sunGateTitle)}
    </text>
    <text x="98" y="432" font-family="${FONT_SANS}" font-size="21" font-weight="700" fill="#6EE7B7">
      Armağan: ${escapeXml(seal.sunGateGift)}   •   Gölge Uyarısı: ${escapeXml(seal.sunGateShadow)}
    </text>
    <line x1="98" y1="456" x2="982" y2="456" stroke="#FFFFFF" stroke-opacity="0.1" stroke-width="1"/>
    ${hdLineFit.lines
      .map(
        (line, idx) =>
          `<text x="98" y="${498 + idx * hdLineFit.lineStep}" font-family="${FONT_SANS}" font-size="${hdLineFit.fontSize}" font-weight="500" fill="#E2E8F0">${escapeXml(
            line
          )}</text>`
      )
      .join('')}

    <!-- 2. Günün Ay Runesi (Elder Futhark 15°) -->
    <rect x="68" y="598" width="944" height="288" rx="26" fill="#120E07" fill-opacity="0.93" stroke="#F59E0B" stroke-opacity="0.48" stroke-width="1.6"/>
    <circle cx="148" cy="742" r="56" fill="#F59E0B" fill-opacity="0.13" stroke="#D4AF37" stroke-opacity="0.65" stroke-width="1.8"/>
    ${renderRuneSymbolSvg(seal.moonRuneIdx, 148, 742, 66, '#FDE68A', 5)}

    <text x="232" y="646" font-family="${FONT_SANS}" font-size="18" font-weight="800" fill="#FDE68A" letter-spacing="1.4">
      2. GÜNÜN AY RUNESİ (15° FUTHARK • AY ${escapeXml(seal.moonSignTr.toLocaleUpperCase('tr-TR'))})
    </text>
    <text x="232" y="698" font-family="${FONT_SANS}" font-size="31" font-weight="900" fill="#FFFFFF">
      ${escapeXml(seal.moonRuneName)} — ${escapeXml(seal.moonRuneTag)}
    </text>
    ${runeFit.lines
      .map(
        (line, idx) =>
          `<text x="232" y="${748 + idx * runeFit.lineStep}" font-family="${FONT_SANS}" font-size="${runeFit.fontSize}" font-weight="500" fill="#E2E8F0">${escapeXml(
            line
          )}</text>`
      )
      .join('')}

    <!-- 3. Günün Hermetik Dekan Tarot Kartı (Golden Dawn 10°) -->
    <rect x="68" y="906" width="944" height="306" rx="26" fill="#110922" fill-opacity="0.93" stroke="#A855F7" stroke-opacity="0.5" stroke-width="1.6"/>
    <text x="98" y="954" font-family="${FONT_SANS}" font-size="18" font-weight="800" fill="#E9D5FF" letter-spacing="1.4">
      3. HERMETİK DEKAN TAROT (10° GOLDEN DAWN • ${escapeXml(
        seal.moonSignTr.toLocaleUpperCase('tr-TR')
      )} ${seal.moonDecanNo}. DEKAN)
    </text>
    <text x="98" y="1006" font-family="${FONT_SANS}" font-size="31" font-weight="900" fill="#FFFFFF">
      ${escapeXml(seal.moonTarotName)} — ${escapeXml(seal.moonTarotTag)}
    </text>
    ${tarotFit.lines
      .map(
        (line, idx) =>
          `<text x="98" y="${1054 + idx * tarotFit.lineStep}" font-family="${FONT_SANS}" font-size="${tarotFit.fontSize}" font-weight="500" fill="#E2E8F0">${escapeXml(
            line
          )}</text>`
      )
      .join('')}
    <line x1="98" y1="1132" x2="982" y2="1132" stroke="#FFFFFF" stroke-opacity="0.1" stroke-width="1"/>
    ${tarotIntentFit.lines
      .map(
        (line, idx) =>
          `<text x="98" y="${1168 + idx * tarotIntentFit.lineStep}" font-family="${FONT_SANS}" font-size="${tarotIntentFit.fontSize}" font-weight="700" fill="#FDE68A">${escapeXml(
            line
          )}</text>`
      )
      .join('')}
  `;
}

export async function renderInstagramSkySlide(
  overview: CurrentSkyOverview,
  dateStr: string,
  slideNumber: 1 | 2 | 3 | 4 | 5,
  timeStr?: string
): Promise<Buffer> {
  const logoPath = path.join(process.cwd(), 'public', 'gold-logo.png');
  const hasLogo = fs.existsSync(logoPath);

  const { defs, frameStart, footer } = buildBaseDefsAndFrame(dateStr, slideNumber, hasLogo);

  let bodySvg = '';
  if (slideNumber === 1) {
    bodySvg = renderSlide1Content(overview, dateStr, timeStr);
  } else if (slideNumber === 2) {
    bodySvg = renderSlide2Content(overview);
  } else if (slideNumber === 3) {
    bodySvg = renderUnifiedSealSlide(dateStr, timeStr);
  } else if (slideNumber === 4) {
    bodySvg = renderGuidanceCardsSlide(overview.opportunities || [], 'OPPORTUNITIES');
  } else {
    bodySvg = renderGuidanceCardsSlide(overview.cautions || [], 'CAUTIONS');
  }

  const fullSvg = `
    <svg width="${CARD_W}" height="${CARD_H}" viewBox="0 0 ${CARD_W} ${CARD_H}" xmlns="http://www.w3.org/2000/svg">
      ${defs}
      ${frameStart}
      ${bodySvg}
      ${footer}
    </svg>
  `;

  let pipeline = sharp(renderSocialSvgToPng(fullSvg));

  if (hasLogo) {
    try {
      const resizedLogo = await sharp(logoPath)
        .resize(56, 56, { fit: 'contain' })
        .png()
        .toBuffer();
      pipeline = pipeline.composite([{ input: resizedLogo, top: 60, left: 72 }]);
    } catch {
      // ignore logo composite failure
    }
  }

  return pipeline.jpeg({ quality: 93, mozjpeg: true }).toBuffer();
}

/**
 * 1080x1350 (4:5) slayt görselini Instagram Story ve WhatsApp Business Durum için
 * 1080x1920 (9:16 tam ekran dikey) lüks çerçeveye yerleştirir.
 */
export async function frameSlideForSocialStory(
  slideBuffer: Buffer,
  options: {
    conceptBadge: string;
    dateBadge: string;
    slideIdx?: number;
    totalSlides?: number;
  }
): Promise<Buffer> {
  const STORY_W = 1080;
  const STORY_H = 1920;
  const slideIdx = Math.max(0, options.slideIdx ?? 0);
  const totalSlides = Math.max(1, options.totalSlides ?? 1);
  const progressWidth = Math.round(((slideIdx + 1) / totalSlides) * 920);

  const bgSvg = `
    <svg width="${STORY_W}" height="${STORY_H}" viewBox="0 0 ${STORY_W} ${STORY_H}" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="storyBg" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#03050B"/>
          <stop offset="50%" stop-color="#090D1A"/>
          <stop offset="100%" stop-color="#110622"/>
        </linearGradient>
        <radialGradient id="storyTopGlow" cx="50%" cy="10%" r="50%">
          <stop offset="0%" stop-color="#D4AF37" stop-opacity="0.18"/>
          <stop offset="100%" stop-color="#D4AF37" stop-opacity="0"/>
        </radialGradient>
        <radialGradient id="storyBotGlow" cx="50%" cy="92%" r="48%">
          <stop offset="0%" stop-color="#0EA5E9" stop-opacity="0.16"/>
          <stop offset="100%" stop-color="#0EA5E9" stop-opacity="0"/>
        </radialGradient>
      </defs>

      <rect width="${STORY_W}" height="${STORY_H}" fill="url(#storyBg)"/>
      <rect width="${STORY_W}" height="${STORY_H}" fill="url(#storyTopGlow)"/>
      <rect width="${STORY_W}" height="${STORY_H}" fill="url(#storyBotGlow)"/>

      <!-- Top Story Safe Header -->
      <rect x="210" y="96" width="660" height="48" rx="24" fill="#D4AF37" fill-opacity="0.15" stroke="#D4AF37" stroke-opacity="0.55" stroke-width="1.5"/>
      <text x="540" y="127" font-family="${FONT_SANS}" font-size="18.5" font-weight="900" fill="#FDE68A" text-anchor="middle" letter-spacing="2">
        ${escapeXml(options.conceptBadge.toLocaleUpperCase('tr-TR'))}
      </text>
      <text x="540" y="190" font-family="${FONT_SANS}" font-size="28" font-weight="900" fill="#FFFFFF" text-anchor="middle" letter-spacing="1.2">
        ${escapeXml(options.dateBadge)}
      </text>

      <!-- Story Progress Indicator -->
      <rect x="80" y="222" width="920" height="7" rx="3.5" fill="#FFFFFF" fill-opacity="0.12"/>
      <rect x="80" y="222" width="${progressWidth}" height="7" rx="3.5" fill="#D4AF37"/>

      <!-- Bottom Story & WhatsApp Status Callout -->
      <rect x="68" y="1636" width="944" height="148" rx="26" fill="#120E05" fill-opacity="0.92" stroke="#D4AF37" stroke-opacity="0.6" stroke-width="1.8"/>
      <text x="540" y="1692" font-family="${FONT_SANS}" font-size="21.5" font-weight="700" fill="#FDE68A" text-anchor="middle">
        Canlı Element Dengesi Akışı &amp; Kişisel Doğum Haritanız İçin:
      </text>
      <text x="540" y="1746" font-family="${FONT_SANS}" font-size="29" font-weight="900" fill="#FFFFFF" text-anchor="middle" letter-spacing="1.2">
        7layers.tr   •   7Layers Mobil Uygulaması
      </text>
    </svg>
  `;

  return sharp(renderSocialSvgToPng(bgSvg))
    .composite([{ input: slideBuffer, top: 252, left: 0 }])
    .jpeg({ quality: 92, mozjpeg: true })
    .toBuffer();
}

import fs from 'fs';
import path from 'path';
import { SOCIAL_FONT_SANS, renderSocialSvgToPng } from '@/lib/social/serverFontConfig';
import sharp from 'sharp';
import moment from 'moment-timezone';
import { generateAstrologyChart, ASTRO_CITIES } from '../engine/AstrologyEngine';
import { getSkyAspectInterpretation } from '../engine/SkyAspectInterpretations';
import {
  generateCurrentSkyOverview,
  CurrentSkyOverview,
} from '../engine/TransitSynthesisEngine';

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

function wrapText(rawText: string, maxChars: number, maxLines: number): string[] {
  const clean = String(rawText || '')
    .replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}\u{FE0F}]/gu, '')
    .replace(/\s+/g, ' ')
    .trim();
  if (!clean) return [];

  const words = clean.split(' ');
  const lines: string[] = [];
  let current = '';

  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word;
    if (candidate.length <= maxChars) {
      current = candidate;
    } else {
      if (current) lines.push(current);
      current = word;
    }
  }
  if (current) lines.push(current);

  if (lines.length > maxLines) {
    const sliced = lines.slice(0, maxLines);
    let last = sliced[maxLines - 1].trim();
    if (last.length > maxChars - 3) {
      const cut = last.slice(0, maxChars - 3);
      const lastSpace = cut.lastIndexOf(' ');
      last = (lastSpace > Math.floor(maxChars * 0.45) ? cut.slice(0, lastSpace) : cut).trim();
    }
    last = last.replace(/[.,;:!?\-–—]+$/, '').trim();
    sliced[maxLines - 1] = `${last}...`;
    return sliced;
  }
  return lines;
}

export function truncateAtWordBoundary(rawText: string, maxChars: number): string {
  const clean = String(rawText || '').replace(/\s+/g, ' ').trim();
  if (clean.length <= maxChars) return clean;
  const cut = clean.slice(0, Math.max(10, maxChars - 3));
  const lastSpace = cut.lastIndexOf(' ');
  const safe = (lastSpace > Math.floor(maxChars * 0.5) ? cut.slice(0, lastSpace) : cut)
    .replace(/[.,;:!?\-–—]+$/, '')
    .trim();
  return `${safe}...`;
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
    const cut = body.slice(0, maxBodyLen - 3);
    const lastBreak = Math.max(cut.lastIndexOf('\n'), cut.lastIndexOf(' '));
    body = `${(lastBreak > maxBodyLen * 0.6 ? cut.slice(0, lastBreak) : cut).trim()}...`;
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
  return { dateStr: targetDate, timeStr: targetTime, overview };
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
  const topAttrs = [...overview.barometer.attributes]
    .sort((a, b) => b.score - a.score)
    .slice(0, 3)
    .map((a) => `• ${a.title}: ${a.score}/10`)
    .join('\n');

  const topOpp = truncateAtWordBoundary(overview.opportunities[0]?.text || '', 200);
  const topCau = truncateAtWordBoundary(overview.cautions[0]?.text || '', 200);
  const tags = (customHashtags && customHashtags.trim()) || DEFAULT_INSTAGRAM_HASHTAGS;

  const bodyLines = [
    `✨ ${formattedDate} | GÜNÜN KOZMİK FREKANS REHBERİ`,
    '',
    `🌌 ${overview.headline}`,
    `🌙 ${overview.subHeadline}`,
    '',
    `🔥 Kozmik Element Dengesi (${refTime} TR): Ateş %${eb.firePct} • Toprak %${eb.earthPct} • Hava %${eb.airPct} • Su %${eb.waterPct}`,
    `🔮 Aktif Çakra & Hayat Ağacı: ${cr.chakraName} — ${cr.sephirahName}`,
    `💡 Niyet Mührü: "${cr.guidance}"`,
    '',
    '📊 Bugünün En Güçlü Yaşam Frekansları:',
    topAttrs,
    '',
    topOpp ? `✅ Günün Fırsatı: ${topOpp}` : '',
    topCau ? `⚠️ Dikkat Noktası: ${topCau}` : '',
    '',
    '👉 8 Boyutlu Yaşam Pusulası, fırsatlar ve dikkat açıları için görseli yana kaydırın.',
    `⏳ Not: Element Dengesi paylaşım saati (${refTime} TR) kesitidir; gökyüzü hareketiyle gün boyu canlı değişir.`,
    '📲 Görsellerde (...) ile özetlenen yorumların tamamı ve Element Dengesinin gün içi canlı akışı için: 7layers.tr web sitemizi veya 7Layers Mobil Uygulamamızı ("Anlık Gökyüzü" bölümü • Profildeki bağlantıda) ziyaret edin.',
  ];

  return enforceInstagramCaptionLimit(bodyLines, tags, 2150);
}

function buildBaseDefsAndFrame(
  dateStr: string,
  slideNumber: 1 | 2 | 3 | 4,
  hasLogo: boolean
): { defs: string; frameStart: string; footer: string } {
  const dateLabel = escapeXml(formatTurkishDateUpper(dateStr));
  const slidePillText =
    slideNumber < 4 ? `${slideNumber} / 4  •  KAYDIR ›` : `4 / 4  •  7LAYERS.TR`;

  const dotsSvg = [1, 2, 3, 4]
    .map((n, idx) => {
      const active = n === slideNumber;
      const cx = 504 + idx * 24;
      return `<circle cx="${cx}" cy="1294" r="${active ? 6 : 4}" fill="${
        active ? '#D4AF37' : '#FFFFFF'
      }" fill-opacity="${active ? '1' : '0.28'}" />`;
    })
    .join('');

  const footerCallout =
    slideNumber === 1
      ? '8 Boyutlu Yaşam Pusulası için yana kaydırın ›'
      : slideNumber === 2
      ? 'Bugünün Fırsatları &amp; Destekleri için yana kaydırın ›'
      : slideNumber === 3
      ? 'Dikkat Edilmesi Gerekenler için yana kaydırın ›'
      : 'Tamamı &amp; Canlı Akış: 7layers.tr • Mobil Uygulama';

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

function renderSlide1Content(overview: CurrentSkyOverview, timeStr?: string): string {
  const refTime = timeStr && /^\d{2}:\d{2}$/.test(timeStr.trim()) ? timeStr.trim() : '07:07';
  const eb = overview.barometer.esotericSignature.elementBalance;
  const cr = overview.barometer.esotericSignature.chakraResonance;

  const subHeadline = escapeXml(overview.subHeadline || `Ay ${overview.moonSign} Burcunda`);
  const headlineLines = wrapText(overview.headline, 44, 3);
  const narrativeLines = wrapText(overview.vibeNarrative, 64, 3);

  const dominantTitle = escapeXml((eb.dominantLabel || 'Element Dengesi').split(':')[0]);
  const elementAdviceLines = wrapText(
    `${dominantTitle}: ${eb.lackingAdvice || ''}`,
    66,
    2
  );

  const chakraGuidanceLines = wrapText(cr.guidance, 62, 3);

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
        <g transform="translate(${x}, 612)">
          <rect x="0" y="0" width="208" height="114" rx="20" fill="${el.bg}" fill-opacity="0.32" stroke="${el.border}" stroke-opacity="0.48" stroke-width="1.5"/>
          <text x="104" y="42" font-family="${FONT_SANS}" font-size="20" font-weight="700" fill="${el.text}" text-anchor="middle">
            ${el.label}
          </text>
          <text x="104" y="88" font-family="${FONT_SANS}" font-size="36" font-weight="900" fill="#FFFFFF" text-anchor="middle">
            %${el.pct}
          </text>
        </g>
      `;
    })
    .join('');

  return `
    <!-- Card 1: Günün Kozmik Hava Durumu -->
    <rect x="68" y="160" width="944" height="352" rx="28" fill="#090D18" fill-opacity="0.9" stroke="#D4AF37" stroke-opacity="0.38" stroke-width="1.6"/>
    <rect x="96" y="186" width="330" height="36" rx="18" fill="#D4AF37" fill-opacity="0.14" stroke="#D4AF37" stroke-opacity="0.4" stroke-width="1"/>
    <text x="261" y="210" font-family="${FONT_SANS}" font-size="14" font-weight="800" fill="#FDE68A" text-anchor="middle" letter-spacing="1.5">
      GÜNÜN KOZMİK HAVA DURUMU
    </text>
    <text x="984" y="210" font-family="${FONT_SANS}" font-size="17" font-weight="700" fill="#38BDF8" text-anchor="end">
      ${subHeadline}
    </text>

    ${headlineLines
      .map(
        (line, idx) => `
      <text x="96" y="${266 + idx * 40}" font-family="${FONT_SANS}" font-size="31" font-weight="900" fill="#FFFFFF">
        ${escapeXml(line)}
      </text>`
      )
      .join('')}

    ${narrativeLines
      .map(
        (line, idx) => `
      <text x="96" y="${398 + idx * 32}" font-family="${FONT_SANS}" font-size="21" font-weight="500" fill="#CBD5E1">
        ${escapeXml(line)}
      </text>`
      )
      .join('')}

    <!-- Card 2: Kozmik Element Dengesi -->
    <rect x="68" y="534" width="944" height="296" rx="28" fill="#080D18" fill-opacity="0.92" stroke="#0EA5E9" stroke-opacity="0.35" stroke-width="1.5"/>
    <circle cx="106" cy="576" r="8" fill="#38BDF8"/>
    <text x="126" y="583" font-family="${FONT_SANS}" font-size="19" font-weight="800" fill="#38BDF8" letter-spacing="1.8">
      KOZMİK ELEMENT DENGESİ
    </text>
    <text x="984" y="582" font-family="${FONT_SANS}" font-size="15.5" font-weight="700" fill="#7DD3FC" text-anchor="end">
      ${escapeXml(refTime)} TR Kesiti • Gün İçi Canlı Değişir
    </text>

    ${elementBoxes}

    ${elementAdviceLines
      .map(
        (line, idx) => `
      <text x="96" y="${768 + idx * 28}" font-family="${FONT_SANS}" font-size="20" font-weight="600" fill="#E2E8F0">
        ${escapeXml(line)}
      </text>`
      )
      .join('')}

    <!-- Card 3: Çakra & Hayat Ağacı Frekansı -->
    <rect x="68" y="852" width="944" height="360" rx="28" fill="#0B091A" fill-opacity="0.92" stroke="#A855F7" stroke-opacity="0.42" stroke-width="1.6"/>
    <circle cx="106" cy="898" r="8" fill="#C084FC"/>
    <text x="126" y="905" font-family="${FONT_SANS}" font-size="19" font-weight="800" fill="#D8B4FE" letter-spacing="1.8">
      ÇAKRA &amp; HAYAT AĞACI FREKANSI
    </text>

    <rect x="770" y="876" width="214" height="40" rx="20" fill="#A855F7" fill-opacity="0.18" stroke="#C084FC" stroke-opacity="0.45" stroke-width="1.2"/>
    <text x="877" y="902" font-family="${FONT_SANS}" font-size="17" font-weight="800" fill="#F3E8FF" text-anchor="middle">
      ${escapeXml(cr.activePlanet)} Odağı
    </text>

    <text x="96" y="968" font-family="${FONT_SANS}" font-size="33" font-weight="900" fill="#FFFFFF">
      ${escapeXml(cr.chakraName)}
    </text>
    <text x="96" y="1012" font-family="${FONT_SANS}" font-size="24" font-weight="700" fill="#D4AF37">
      ${escapeXml(cr.sephirahName)}
    </text>

    <line x1="96" y1="1040" x2="984" y2="1040" stroke="#FFFFFF" stroke-opacity="0.09" stroke-width="1"/>

    ${chakraGuidanceLines
      .map(
        (line, idx) => `
      <text x="96" y="${1086 + idx * 34}" font-family="${FONT_SANS}" font-size="23" font-weight="500" fill="#E2E8F0">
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
  const cardHeight = isOpp ? 286 : 250;
  const cardGap = isOpp ? 22 : 18;

  const cardsSvg = visibleItems
    .map((item, idx) => {
      const y = 296 + idx * (cardHeight + cardGap);
      const textLines = wrapText(item.text, 56, isOpp ? 5 : 4);
      const tagText = escapeXml(item.astroTag || '');

      return `
        <rect x="68" y="${y}" width="944" height="${cardHeight}" rx="26" fill="${bgTint}" fill-opacity="0.72" stroke="${accent}" stroke-opacity="0.38" stroke-width="1.5"/>
        <circle cx="114" cy="${y + 52}" r="20" fill="${accent}" fill-opacity="0.2" stroke="${accent}" stroke-opacity="0.65" stroke-width="1.5"/>
        <text x="114" y="${y + 60}" font-family="${FONT_SANS}" font-size="24" font-weight="900" fill="${accentSoft}" text-anchor="middle">
          ${isOpp ? '✓' : '!'}
        </text>

        ${textLines
          .map(
            (line, lIdx) => `
          <text x="154" y="${y + 52 + lIdx * 34}" font-family="${FONT_SANS}" font-size="23" font-weight="600" fill="#F8FAFC">
            ${escapeXml(line)}
          </text>`
          )
          .join('')}

        ${
          tagText
            ? `
          <line x1="154" y1="${y + cardHeight - 54}" x2="980" y2="${y + cardHeight - 54}" stroke="#FFFFFF" stroke-opacity="0.08" stroke-width="1"/>
          <text x="154" y="${y + cardHeight - 22}" font-family="${FONT_SANS}" font-size="18" font-weight="700" fill="${accentSoft}">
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
        Yarım Kalan Yorumların Tamamı &amp; Gün İçi Canlı Element Akışı:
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

export async function renderInstagramSkySlide(
  overview: CurrentSkyOverview,
  dateStr: string,
  slideNumber: 1 | 2 | 3 | 4,
  timeStr?: string
): Promise<Buffer> {
  const logoPath = path.join(process.cwd(), 'public', 'gold-logo.png');
  const hasLogo = fs.existsSync(logoPath);

  const { defs, frameStart, footer } = buildBaseDefsAndFrame(dateStr, slideNumber, hasLogo);

  let bodySvg = '';
  if (slideNumber === 1) {
    bodySvg = renderSlide1Content(overview, timeStr);
  } else if (slideNumber === 2) {
    bodySvg = renderSlide2Content(overview);
  } else if (slideNumber === 3) {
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

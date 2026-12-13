import fs from 'node:fs';
import fsp from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { SOCIAL_FONT_SANS, renderSocialSvgToPng } from '@/lib/social/serverFontConfig';
import sharp from 'sharp';
import { MsEdgeTTS, OUTPUT_FORMAT } from 'msedge-tts';
import {
  computeDailySkyOverviewForDate,
  computeDailyUnifiedEsotericSealTr,
  renderInstagramSkySlide,
  buildInstagramCaptionForSkyOverview,
  formatTurkishDateUpper,
} from './instagramSkyCardService';
import {
  InstagramConceptType,
  INSTAGRAM_CONCEPT_CATALOG,
  renderConceptSlide,
  buildConceptCaption,
  computeWeeklyRuneData,
  computeWeeklyTarotData,
  computeWeeklyHumanDesignData,
  computeWeeklySkyCalendarData,
  computeLunationSpecialData,
} from './instagramConceptCardService';
import { computeDailySkyHighlights } from '../engine/DailySkyHighlightsEngine';

const execFileAsync = promisify(execFile);

const SHORTS_W = 1080;
const SHORTS_H = 1920;
const FONT_SANS = SOCIAL_FONT_SANS;

export type ShortsVoiceGender = 'male' | 'female';

const VOICE_NAMES: Record<ShortsVoiceGender, string> = {
  male: 'tr-TR-AhmetNeural',
  female: 'tr-TR-EmelNeural',
};

export const DEFAULT_YOUTUBE_TAGS =
  '7layers,astroloji,gününgökyüzü,çakra,kabala,meditasyon,tarot,rune,humandesign,farkındalık,frekans,shorts';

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

function sanitizeYoutubeText(raw: string, maxUtf8Bytes = 4800): string {
  // YouTube Data API v3 rejects raw '<' and '>' characters and enforces 5,000 UTF-8 bytes max on description
  let text = String(raw || '').replace(/[<>]/g, '').trim();
  if (Buffer.byteLength(text, 'utf8') <= maxUtf8Bytes) {
    return text;
  }
  while (text.length > 0 && Buffer.byteLength(`${text}...`, 'utf8') > maxUtf8Bytes) {
    const lastSpace = Math.max(text.lastIndexOf('\n'), text.lastIndexOf(' '));
    text = lastSpace > text.length * 0.7 ? text.slice(0, lastSpace).trim() : text.slice(0, -25).trim();
  }
  return `${text}...`;
}

function humanizeAstroSpeechTag(rawTag: string): string {
  return String(rawTag || '')
    .replace(/\(\d{1,2}:\d{2}\)/g, '')
    .replace(/([A-Za-zÇĞİÖŞÜçğıöşü]+)\s*△\s*([A-Za-zÇĞİÖŞÜçğıöşü]+)\s+Yaklaşıyor/gi, 'yaklaşan $1 $2 üçgeni')
    .replace(/\bYaklaşıyor\b/gi, 'yaklaşan etkisinde')
    .replace(/\bYaklaşan\b/gi, 'yaklaşan')
    .replace(/([A-Za-zÇĞİÖŞÜçğıöşü]+)\s*△\s*([A-Za-zÇĞİÖŞÜçğıöşü]+)/g, '$1 $2 üçgeni')
    .replace(/([A-Za-zÇĞİÖŞÜçğıöşü]+)\s*□\s*([A-Za-zÇĞİÖŞÜçğıöşü]+)/g, '$1 $2 karesi')
    .replace(/([A-Za-zÇĞİÖŞÜçğıöşü]+)\s*✱\s*([A-Za-zÇĞİÖŞÜçğıöşü]+)/g, '$1 $2 sekstili')
    .replace(/([A-Za-zÇĞİÖŞÜçğıöşü]+)\s*☍\s*([A-Za-zÇĞİÖŞÜçğıöşü]+)/g, '$1 $2 karşıtlığı')
    .replace(/([A-Za-zÇĞİÖŞÜçğıöşü]+)\s*☌\s*([A-Za-zÇĞİÖŞÜçğıöşü]+)/g, '$1 $2 kavuşumu')
    .replace(/([A-Za-zÇĞİÖŞÜçğıöşü]+)\s*∠\s*([A-Za-zÇĞİÖŞÜçğıöşü]+)/g, '$1 $2 yarı karesi')
    .replace(/([A-Za-zÇĞİÖŞÜçğıöşü]+)\s*→\s*([A-Za-zÇĞİÖŞÜçğıöşü]+)/g, '$1 $2 burcuna geçişi')
    .replace(/℞\s*/g, '')
    .replace(/↻\s*/g, '')
    .replace(/\s*[•&]\s*/g, ' ve ')
    .replace(/\(\s*\)/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function cleanSpeechLine(raw: string): string {
  const monthExpansions: Array<[RegExp, string]> = [
    [/\b(\d{1,2})\s+OCA\b/gi, '$1 Ocak'],
    [/\b(\d{1,2})\s+ŞUB\b/gi, '$1 Şubat'],
    [/\b(\d{1,2})\s+MAR\b/gi, '$1 Mart'],
    [/\b(\d{1,2})\s+N[İI]S\b/gi, '$1 Nisan'],
    [/\b(\d{1,2})\s+MAY\b/gi, '$1 Mayıs'],
    [/\b(\d{1,2})\s+HAZ\b/gi, '$1 Haziran'],
    [/\b(\d{1,2})\s+TEM\b/gi, '$1 Temmuz'],
    [/\b(\d{1,2})\s+A[ĞG]U\b/gi, '$1 Ağustos'],
    [/\b(\d{1,2})\s+EYL\b/gi, '$1 Eylül'],
    [/\b(\d{1,2})\s+EK[İI]\b/gi, '$1 Ekim'],
    [/\b(\d{1,2})\s+KAS\b/gi, '$1 Kasım'],
    [/\b(\d{1,2})\s+ARA\b/gi, '$1 Aralık'],
  ];

  let text = humanizeAstroSpeechTag(String(raw || ''));
  for (const [pattern, replacement] of monthExpansions) {
    text = text.replace(pattern, replacement);
  }

  return text
    .replace(/△/g, ' üçgen ')
    .replace(/□/g, ' kare ')
    .replace(/✱/g, ' sekstil ')
    .replace(/☍/g, ' karşıt ')
    .replace(/☌/g, ' kavuşum ')
    .replace(/∠/g, ' yarı kare ')
    .replace(/℞/g, ' retro ')
    .replace(/↻/g, ' ileri hareket ')
    .replace(/→/g, ' geçişi ')
    .replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}\u{FE0F}]/gu, '')
    .replace(/7layers\.tr/gi, '7 layers nokta tr')
    .replace(/7Layers/gi, 'Yedi Katman 7 Layers')
    .replace(/&amp;/gi, ' ve ')
    .replace(/&/g, ' ve ')
    .replace(/[<>]/g, ' ')
    .replace(/%/g, ' yüzde ')
    .replace(/(\d+)\/10/g, '10 üzerinden $1')
    .replace(/[•|—–]/g, ', ')
    .replace(/[“”"«»`]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function resolveFfmpegPath(): string {
  try {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const staticPath = require('ffmpeg-static') as string | null;
    if (staticPath && fs.existsSync(staticPath)) {
      return staticPath;
    }
  } catch {
    // fallback to system PATH ffmpeg
  }
  return 'ffmpeg';
}

/**
 * 1080x1350 slayt görselini 1080x1920 (9:16 tam ekran YouTube Shorts) tuvaline yerleştirir.
 */
async function frameSlideForShorts(
  slideBuffer: Buffer,
  conceptBadge: string,
  dateBadge: string,
  slideIdx: number,
  totalSlides: number,
  platform: 'youtube' | 'instagram_story' = 'youtube'
): Promise<Buffer> {
  const progressWidth = Math.round(((slideIdx + 1) / totalSlides) * 920);
  const footerBrandLine =
    platform === 'instagram_story'
      ? '7layers.tr   •   @7layers.tr'
      : '7layers.tr   •   Abone Olun';
  const bgSvg = `
    <svg width="${SHORTS_W}" height="${SHORTS_H}" viewBox="0 0 ${SHORTS_W} ${SHORTS_H}" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="shortsBg" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#03050B"/>
          <stop offset="50%" stop-color="#090D1A"/>
          <stop offset="100%" stop-color="#110622"/>
        </linearGradient>
        <radialGradient id="shortsGlow" cx="50%" cy="12%" r="50%">
          <stop offset="0%" stop-color="#D4AF37" stop-opacity="0.16"/>
          <stop offset="100%" stop-color="#D4AF37" stop-opacity="0"/>
        </radialGradient>
      </defs>

      <rect width="${SHORTS_W}" height="${SHORTS_H}" fill="url(#shortsBg)"/>
      <rect width="${SHORTS_W}" height="${SHORTS_H}" fill="url(#shortsGlow)"/>

      <!-- Top Shorts Header (y: 0..265) -->
      <rect x="250" y="76" width="580" height="46" rx="23" fill="#D4AF37" fill-opacity="0.14" stroke="#D4AF37" stroke-opacity="0.5" stroke-width="1.4"/>
      <text x="540" y="106" font-family="${FONT_SANS}" font-size="18" font-weight="900" fill="#FDE68A" text-anchor="middle" letter-spacing="2.2">
        ${escapeXml(conceptBadge.toLocaleUpperCase('tr-TR'))}
      </text>
      <text x="540" y="172" font-family="${FONT_SANS}" font-size="28" font-weight="900" fill="#FFFFFF" text-anchor="middle" letter-spacing="1.2">
        ${escapeXml(dateBadge)}
      </text>

      <!-- Progress Bar -->
      <rect x="80" y="212" width="920" height="8" rx="4" fill="#FFFFFF" fill-opacity="0.12"/>
      <rect x="80" y="212" width="${progressWidth}" height="8" rx="4" fill="#D4AF37"/>

      <!-- Bottom Shorts Footer (y: 1630..1920) -->
      <rect x="68" y="1664" width="944" height="148" rx="28" fill="#0B0F1D" fill-opacity="0.92" stroke="#D4AF37" stroke-opacity="0.45" stroke-width="1.6"/>
      <text x="540" y="1724" font-family="${FONT_SANS}" font-size="22" font-weight="700" fill="#CBD5E1" text-anchor="middle">
        Kişisel Doğum Haritanız &amp; Günlük Çakra Frekans Rehberiniz:
      </text>
      <text x="540" y="1776" font-family="${FONT_SANS}" font-size="32" font-weight="900" fill="#FDE68A" text-anchor="middle" letter-spacing="1.8">
        ${escapeXml(footerBrandLine)}
      </text>
    </svg>
  `;

  return sharp(renderSocialSvgToPng(bgSvg))
    .composite([{ input: slideBuffer, top: 268, left: 0 }])
    .jpeg({ quality: 92, mozjpeg: true })
    .toBuffer();
}

async function synthesizeTurkishSpeechMp3(
  text: string,
  voiceGender: ShortsVoiceGender,
  outMp3Path: string
): Promise<boolean> {
  const clean = cleanSpeechLine(text);
  if (!clean) return false;
  const tts = new MsEdgeTTS({ connectionTimeoutMs: 12000, synthesisTimeoutMs: 35000 });
  try {
    await tts.setMetadata(
      VOICE_NAMES[voiceGender] || VOICE_NAMES.female,
      OUTPUT_FORMAT.AUDIO_24KHZ_48KBITRATE_MONO_MP3
    );
    const { audioStream } = tts.toStream(clean, { rate: '+6%' });
    const chunks: Buffer[] = [];
    await new Promise<void>((resolve, reject) => {
      audioStream.on('data', (c: Buffer) => chunks.push(Buffer.from(c)));
      audioStream.on('end', () => resolve());
      audioStream.on('error', (e: Error) => reject(e));
    });
    tts.close();
    const full = Buffer.concat(chunks);
    if (full.length < 512) return false;
    await fsp.writeFile(outMp3Path, full);
    return true;
  } catch (err) {
    try {
      tts.close();
    } catch {
      // ignore
    }
    console.warn('[youtube-shorts] TTS fallback warning:', err);
    return false;
  }
}

/**
 * Her konseptin 3 veya 4 slaydına özel, toplam 35-52 saniyeyi geçmeyen doğal Türkçe anlatım metni
 * ve YouTube başlık/açıklama bilgisini üretir.
 */
export async function buildYoutubeShortsMetadataAndScript(params: {
  concept: InstagramConceptType;
  dateStr?: string;
  timeStr?: string;
  customTags?: string | null;
}): Promise<{
  concept: InstagramConceptType;
  dateStr: string;
  timeStr: string;
  title: string;
  description: string;
  tags: string[];
  conceptBadge: string;
  dateBadge: string;
  ambientHz: number;
  slideNarrations: string[];
}> {
  const { concept } = params;
  const tagList = ((params.customTags && params.customTags.trim()) || DEFAULT_YOUTUBE_TAGS)
    .split(',')
    .map((t) => t.replace(/^#/, '').trim())
    .filter(Boolean);

  if (concept === 'DAILY_SKY') {
    const { dateStr, timeStr, overview } = await computeDailySkyOverviewForDate(
      params.dateStr,
      params.timeStr
    );
    const eb = overview.barometer.esotericSignature.elementBalance;
    const cr = overview.barometer.esotericSignature.chakraResonance;
    const topAttr = [...overview.barometer.attributes].sort((a, b) => b.score - a.score)[0];
    const opp = overview.opportunities[0]?.text || 'İçsel dengenizi koruyun.';
    const cau = overview.cautions[0]?.text || 'Acele kararlardan kaçının.';
    const dateUpper = formatTurkishDateUpper(dateStr);
    const hz = overview.chakraPrescription?.recommendedChakras?.[0]?.hz || 528;

    const rawTitle = `${dateUpper.split('•')[0].trim()} Günün Gökyüzü & Çakra Frekansı | ${
      overview.moonSign
    } Ayı`;
    const title = sanitizeYoutubeText(
      rawTitle.length > 88 ? `${rawTitle.slice(0, 85).trim()}... #Shorts` : `${rawTitle} #Shorts`
    );

    const description = sanitizeYoutubeText(
      `${buildInstagramCaptionForSkyOverview(dateStr, overview, null, timeStr)}\n\n#Shorts #YouTubeShorts`
    );

    const seal = computeDailyUnifiedEsotericSealTr(dateStr, timeStr);
    const hl = computeDailySkyHighlights(dateStr, 'Europe/Istanbul');
    const dailyAgendaSpeech =
      hl.stationsToday.length > 0
        ? `Bugün ${hl.stationsToday
            .map(
              (s) =>
                `${s.planet} ${s.sign} burcunda ${
                  s.direction === 'DIRECT' ? 'ileri harekete geçiyor' : 'retro harekete başlıyor'
                }`
            )
            .join(' ve ')}.`
        : hl.planetIngressesToday.length > 0
        ? `Bugün ${hl.planetIngressesToday[0].planet} ${hl.planetIngressesToday[0].toSign} burcuna geçiyor.`
        : hl.category === 'VIBRATION'
        ? 'Bugün titreşime göre çift yönlü bir bilinç sıçraması eşiği aktif.'
        : '';

    const slideNarrations = [
      `${dateUpper}. Günün kozmik gökyüzü rehberi: ${overview.headline}. ${
        dailyAgendaSpeech ? `${dailyAgendaSpeech} ` : ''
      }Bugün ${cr.chakraName} ve ${cr.sephirahName.split('(')[0]} frekansı ön planda.`,
      `Sekiz boyutlu yaşam pusulasında bugün en güçlü alanınız ${
        topAttr ? `${topAttr.title}, 10 üzerinden ${topAttr.score}` : 'ruhsal denge'
      }. Element dengesinde ateş yüzde ${eb.firePct}, su yüzde ${eb.waterPct}.`,
      `Günün birleşik kadim mühründe bugün Human Design ${seal.sunGate}. kapı ${seal.sunLine}. çizgi, ${seal.moonRuneName} Ay Runesi ve ${seal.moonTarotName} Hermetik Tarot dekanı birlikte çalışıyor.`,
      `Bugünün en önemli gökyüzü fırsatı: ${opp}`,
      `Dikkat edilmesi gereken gölge hassasiyet ise şu: ${cau} Kişisel doğum haritanız için 7layers.tr adresini ziyaret edin.`,
    ];

    return {
      concept,
      dateStr,
      timeStr,
      title,
      description,
      tags: [...tagList, 'günlükastroloji', 'çakrafrekansı', 'shorts'],
      conceptBadge: 'GÜNÜN KOZMİK GÖKYÜZÜ REHBERİ',
      dateBadge: dateUpper,
      ambientHz: hz,
      slideNarrations,
    };
  }

  const targetDate =
    params.dateStr && /^\d{4}-\d{2}-\d{2}$/.test(params.dateStr)
      ? params.dateStr
      : (await computeDailySkyOverviewForDate()).dateStr;
  const targetTime = params.timeStr || '19:07';
  const capMeta = await buildConceptCaption(concept, targetDate);

  if (concept === 'WEEKLY_RUNE') {
    const d = await computeWeeklyRuneData(targetDate);
    const rawTitle = `${
      d.isTomorrowIngress ? 'Yeni Güneş Runesi Dönemi:' : 'Kadim Rune Dönemi:'
    } ${d.solarRune.name} (${d.rangeLabel})`;
    const leadSpeech = d.isTomorrowIngress
      ? `Yarın Türkiye saatiyle ${d.startTimeStrTr} itibarıyla yeni 15 derecelik Güneş Runesi dönemi başlıyor:`
      : `${d.rangeLabel} döneminde aktif ana Güneş Runesi:`;
    return {
      concept,
      dateStr: targetDate,
      timeStr: targetTime,
      title: sanitizeYoutubeText(
        rawTitle.length > 88 ? `${rawTitle.slice(0, 85)}... #Shorts` : `${rawTitle} #Shorts`
      ),
      description: sanitizeYoutubeText(`${capMeta.caption}\n\n#Shorts #Rune #ElderFuthark`),
      tags: [...tagList, 'rune', 'runiktakvim', 'elderfuthark', 'shorts'],
      conceptBadge: '15° GÜNEŞ RUNESİ GEÇİŞİ',
      dateBadge: d.rangeLabel,
      ambientHz: 432,
      slideNarrations: [
        `${leadSpeech} ${d.solarRune.name}, yani ${d.solarRune.shortTag}. ${d.solarRune.lightLesson}`,
        `Dönemin ilk dört gününde Ay sırasıyla ${d.days
          .slice(0, 4)
          .map((x) => `${x.dayLabel.split(' ')[2]} günü ${x.rune.name}`)
          .join(', ')} Runelerini çalıştırıyor.`,
        `Devam eden üç günde ise ${d.days
          .slice(4, 7)
          .map((x) => `${x.dayLabel.split(' ')[2]} günü ${x.rune.name}`)
          .join(', ')} enerjileri devrede olacak.`,
        `Dönemin gölge uyarısı: ${d.solarRune.shadowAlert} Runik niyet mührümüz: ${d.solarRune.dailyIntention}`,
      ],
    };
  }

  if (concept === 'WEEKLY_TAROT') {
    const d = computeWeeklyTarotData(targetDate);
    const rawTitle = `${
      d.isTomorrowIngress ? 'Yeni Hermetik Tarot Dekanı:' : 'Hermetik Tarot Dekanı:'
    } ${d.sunCard.cardName} (${d.rangeLabel})`;
    const leadSpeech = d.isTomorrowIngress
      ? `Yarın Türkiye saatiyle ${d.startTimeStrTr} itibarıyla Güneş yeni 10 derecelik Hermetik Tarot Dekanına geçiyor:`
      : `${d.rangeLabel} döneminde aktif ana Güneş Dekan kartı:`;
    return {
      concept,
      dateStr: targetDate,
      timeStr: targetTime,
      title: sanitizeYoutubeText(
        rawTitle.length > 88 ? `${rawTitle.slice(0, 85)}... #Shorts` : `${rawTitle} #Shorts`
      ),
      description: sanitizeYoutubeText(`${capMeta.caption}\n\n#Shorts #Tarot #HermetikTarot`),
      tags: [...tagList, 'tarot', 'hermetiktarot', 'dekantarot', 'shorts'],
      conceptBadge: '10° HERMETİK DEKAN GEÇİŞİ',
      dateBadge: d.rangeLabel,
      ambientHz: 528,
      slideNarrations: [
        `${leadSpeech} ${d.sunCard.cardName}. ${d.sunCard.lightLesson}`,
        `Dönemin ilk dört gününde Ay geçişleriyle sırasıyla ${d.days
          .slice(0, 4)
          .map((x) => `${x.dayLabel.split(' ')[2]} ${x.card.cardName}`)
          .join(', ')} kartları aktifleşiyor.`,
        `Takip eden üç günde ise ${d.days
          .slice(4, 7)
          .map((x) => `${x.dayLabel.split(' ')[2]} ${x.card.cardName}`)
          .join(', ')} enerjileri öne çıkıyor.`,
        `Dönemin Hermetik niyet mührü: ${d.sunCard.dailyIntention} Kişisel doğum dekanınız için 7layers.tr adresine bekleriz.`,
      ],
    };
  }

  if (concept === 'WEEKLY_HD') {
    const d = await computeWeeklyHumanDesignData(targetDate);
    const rawTitle = `${
      d.isTomorrowIngress ? 'Yarın Açılan' : 'Aktif'
    } Human Design ${d.sunGate}. Kapı: ${d.sunMeta.title}`;
    const leadSpeech = d.isTomorrowIngress
      ? `Yarın Türkiye saatiyle ${d.startTimeStrTr} itibarıyla Güneş, Human Design ${d.sunGate}. Kapısına, yani ${d.sunMeta.title} temasına geçiyor.`
      : `${d.rangeLabel} arasında Güneş, Human Design ${d.sunGate}. Kapısını, yani ${d.sunMeta.title} temasını aktive ediyor.`;
    return {
      concept,
      dateStr: targetDate,
      timeStr: targetTime,
      title: sanitizeYoutubeText(
        rawTitle.length > 88 ? `${rawTitle.slice(0, 85)}... #Shorts` : `${rawTitle} #Shorts`
      ),
      description: sanitizeYoutubeText(`${capMeta.caption}\n\n#Shorts #HumanDesign`),
      tags: [...tagList, 'humandesign', 'insantasarımı', 'iching', 'shorts'],
      conceptBadge: 'HUMAN DESIGN KAPI GEÇİŞİ',
      dateBadge: d.rangeLabel,
      ambientHz: 639,
      slideNarrations: [
        `${leadSpeech} Dengeleyici Dünya ekseni ise ${d.earthGate}. Kapıda konumlanıyor.`,
        `Bu yeni geçiş döneminin frekans dönüşümü çok net: Zihinsel tepkisellikle ${d.sunMeta.shadow} gölgesine düşmek yerine, farkındalıkla ${d.sunMeta.gift} armağanına yükselebilirsiniz.`,
        `Kararlarınızı zihinsel aceleyle değil kendi içsel otoritenizi dinleyerek alın. Kişisel Human Design haritanız için 7layers.tr adresini ziyaret edin.`,
      ],
    };
  }

  if (concept === 'WEEKLY_CALENDAR') {
    const d = await computeWeeklySkyCalendarData(targetDate);
    const rawTitle = `Yeni Haftanın 7 Günlük Gökyüzü Takvimi (${d.rangeLabel})`;
    const rangeSpoken = d.rangeLabel
      .toLocaleLowerCase('tr-TR')
      .replace(/(^|\s)([a-zçğıöşü])/g, (m) => m.toLocaleUpperCase('tr-TR'));

    const scene1Parts: string[] = [`${rangeSpoken} yeni haftanın kozmik yol haritası.`];
    if (d.favorableDays.length > 0) {
      scene1Parts.push(`Destekleyici günler: ${d.favorableDays.join(', ')}.`);
    }
    if (d.vibrationDays.length > 0) {
      scene1Parts.push(
        `Titreşime göre bilinç sıçraması ${d.vibrationDays.length > 1 ? 'günleri' : 'günü'}: ${d.vibrationDays.join(', ')}.`
      );
    }
    if (d.cautionDays.length > 0) {
      scene1Parts.push(`Sabır ve tedbir isteyen günler: ${d.cautionDays.join(', ')}.`);
    }

    const describeDayForSpeech = (x: (typeof d.days)[number]): string => {
      const toneSpeech =
        x.tone === 'FAVORABLE'
          ? 'destekleyici akışta'
          : x.tone === 'VIBRATION'
          ? 'titreşime göre sıçrama eşiğinde'
          : x.tone === 'CAUTION'
          ? 'sabır ve tedbir gününde'
          : 'normal akışta';
      return `${x.weekdayName} ${toneSpeech} ${humanizeAstroSpeechTag(x.miniSummary)}`;
    };

    return {
      concept,
      dateStr: targetDate,
      timeStr: targetTime,
      title: sanitizeYoutubeText(
        rawTitle.length > 88 ? `${rawTitle.slice(0, 85)}... #Shorts` : `${rawTitle} #Shorts`
      ),
      description: sanitizeYoutubeText(`${capMeta.caption}\n\n#Shorts #HaftalıkAstroloji`),
      tags: [...tagList, 'haftalıkburç', 'astrolojitakvimi', 'gökyüzü', 'shorts'],
      conceptBadge: '7 GÜNLÜK KOZMİK YOL HARİTASI',
      dateBadge: d.rangeLabel,
      ambientHz: 528,
      slideNarrations: [
        scene1Parts.join(' '),
        `İlk üç günde öne çıkan gökyüzü etkileri: ${d.days
          .slice(0, 3)
          .map(describeDayForSpeech)
          .join('; ')}.`,
        `Haftanın ortasında ${d.days
          .slice(3, 5)
          .map(describeDayForSpeech)
          .join('; ')} belirleyici olacak.`,
        `Hafta sonunda ise ${d.days
          .slice(5, 7)
          .map(describeDayForSpeech)
          .join('; ')} devrede. Tüm hafta bakmak için videoyu kaydetmeyi unutmayın.`,
      ],
    };
  }

  // LUNATION_SPECIAL
  const d = computeLunationSpecialData(targetDate);
  const whenSpeech = d.isTomorrow
    ? `Yarın saat ${d.evTimeStrTr} itibarıyla`
    : `${formatTurkishDateUpper(d.evDateStrTr)} tarihinde`;
  const rawTitle = `${d.event.sign} Burcunda ${d.event.phaseName}! 12 Burca Etkisi`;
  return {
    concept,
    dateStr: targetDate,
    timeStr: targetTime,
    title: sanitizeYoutubeText(
      rawTitle.length > 88 ? `${rawTitle.slice(0, 85)}... #Shorts` : `${rawTitle} #Shorts`
    ),
    description: sanitizeYoutubeText(`${capMeta.caption}\n\n#Shorts #Dolunay #Yeniay #Tutulma`),
    tags: [...tagList, 'dolunay', 'yeniay', 'tutulma', '12burç', 'shorts'],
    conceptBadge: `${d.event.phaseName} ÖZEL DOSYASI`,
    dateBadge: `${d.event.sign.toLocaleUpperCase('tr-TR')} ${d.event.degree}`,
    ambientHz: 432,
    slideNarrations: [
      `${whenSpeech} ${d.event.sign} burcunun ${String(d.event.degree).replace(/°/g, '').trim()} derecesinde ${d.event.phaseName} gerçekleşiyor. Ana temamız: ${d.signInterp.title}. Toplam etki süresi ${d.duration.totalDuration}.`,
      `Kolektif mesaj: ${d.signInterp.collective}`,
      `Koçtan Başağa ilk altı yükselen burç için hangi yaşam evinizin aydınlandığını ekranda durdurarak inceleyebilirsiniz.`,
      `Teraziden Balığa diğer altı yükselen burcun etki alanları da ekranda. Doğum haritanızdaki tam derece etki için 7layers.tr adresine bekleriz.`,
    ],
  };
}

/**
 * Seçilen konsept için tam senkronize Türkçe seslendirmeli + hafif Solfeggio Hz ambiyanslı
 * 1080x1920 H.264 MP4 YouTube Shorts videosu üretir.
 */
export async function generateYoutubeShortsMp4(params: {
  concept: InstagramConceptType;
  dateStr?: string;
  timeStr?: string;
  voiceGender?: ShortsVoiceGender;
  customTags?: string | null;
  platform?: 'youtube' | 'instagram_story';
}): Promise<{
  mp4Buffer: Buffer;
  title: string;
  description: string;
  tags: string[];
  dateStr: string;
}> {
  const voiceGender = params.voiceGender || 'female';
  const meta = await buildYoutubeShortsMetadataAndScript({
    concept: params.concept,
    dateStr: params.dateStr,
    timeStr: params.timeStr,
    customTags: params.customTags,
  });

  const slideCount = INSTAGRAM_CONCEPT_CATALOG[params.concept].slideCount;
  const ffmpegBin = resolveFfmpegPath();
  const workDir = await fsp.mkdtemp(path.join(os.tmpdir(), '7layers-ytshort-'));

  try {
    const dailyOverview =
      params.concept === 'DAILY_SKY'
        ? (await computeDailySkyOverviewForDate(meta.dateStr, meta.timeStr)).overview
        : null;

    const segmentPaths: string[] = [];

    for (let i = 0; i < slideCount; i++) {
      const slideNum = i + 1;
      const rawSlideJpg =
        params.concept === 'DAILY_SKY' && dailyOverview
          ? await renderInstagramSkySlide(
              dailyOverview,
              meta.dateStr,
              slideNum as 1 | 2 | 3 | 4 | 5,
              meta.timeStr
            )
          : await renderConceptSlide(
              params.concept as Exclude<InstagramConceptType, 'DAILY_SKY'>,
              meta.dateStr,
              slideNum
            );

      const framedJpg = await frameSlideForShorts(
        rawSlideJpg,
        meta.conceptBadge,
        meta.dateBadge,
        i,
        slideCount,
        params.platform || 'youtube'
      );

      const imgPath = path.join(workDir, `slide_${slideNum}.jpg`);
      const mp3Path = path.join(workDir, `voice_${slideNum}.mp3`);
      const segPath = path.join(workDir, `seg_${slideNum}.mp4`);

      await fsp.writeFile(imgPath, framedJpg);

      const narration = meta.slideNarrations[i] || meta.title;
      const hasSpeech = await synthesizeTurkishSpeechMp3(narration, voiceGender, mp3Path);

      if (hasSpeech) {
        await execFileAsync(
          ffmpegBin,
          [
            '-y',
            '-loop',
            '1',
            '-i',
            imgPath,
            '-i',
            mp3Path,
            '-c:v',
            'libx264',
            '-preset',
            'veryfast',
            '-tune',
            'stillimage',
            '-pix_fmt',
            'yuv420p',
            '-r',
            '24',
            '-g',
            '48',
            '-c:a',
            'aac',
            '-b:a',
            '128k',
            '-ar',
            '44100',
            '-ac',
            '2',
            '-shortest',
            segPath,
          ],
          { timeout: 60000 }
        );
      } else {
        // TTS ulaşılamazsa 7 saniyelik kozmik Hz ambiyanslı slayt üret
        await execFileAsync(
          ffmpegBin,
          [
            '-y',
            '-loop',
            '1',
            '-t',
            '7',
            '-i',
            imgPath,
            '-f',
            'lavfi',
            '-t',
            '7',
            '-i',
            `sine=frequency=${meta.ambientHz}:sample_rate=44100`,
            '-filter:a',
            'volume=0.06',
            '-c:v',
            'libx264',
            '-preset',
            'veryfast',
            '-tune',
            'stillimage',
            '-pix_fmt',
            'yuv420p',
            '-r',
            '24',
            '-g',
            '48',
            '-c:a',
            'aac',
            '-b:a',
            '128k',
            '-ac',
            '2',
            '-shortest',
            segPath,
          ],
          { timeout: 60000 }
        );
      }

      segmentPaths.push(segPath);
    }

    const concatListPath = path.join(workDir, 'concat.txt');
    const concatContent = segmentPaths
      .map((p) => `file '${p.replace(/\\/g, '/').replace(/'/g, "'\\''")}'`)
      .join('\n');
    await fsp.writeFile(concatListPath, concatContent, 'utf8');

    const joinedPath = path.join(workDir, 'joined.mp4');
    await execFileAsync(
      ffmpegBin,
      ['-y', '-f', 'concat', '-safe', '0', '-i', concatListPath, '-c', 'copy', joinedPath],
      { timeout: 60000 }
    );

    // Arka plana çok hafif Solfeggio Hz frekans tınısı miksle ve YouTube Shorts limiti (<58 sn) için sınırla
    const finalPath = path.join(workDir, 'final_short.mp4');
    await execFileAsync(
      ffmpegBin,
      [
        '-y',
        '-fflags',
        '+genpts',
        '-i',
        joinedPath,
        '-f',
        'lavfi',
        '-i',
        `sine=frequency=${meta.ambientHz}:sample_rate=44100`,
        '-filter_complex',
        '[1:a]volume=0.025[bg];[0:a][bg]amix=inputs=2:duration=first:dropout_transition=2[aout]',
        '-map',
        '0:v',
        '-map',
        '[aout]',
        '-c:v',
        'copy',
        '-c:a',
        'aac',
        '-b:a',
        '128k',
        '-t',
        '58',
        '-movflags',
        '+faststart',
        finalPath,
      ],
      { timeout: 60000 }
    );

    const mp4Buffer = await fsp.readFile(finalPath);
    return {
      mp4Buffer,
      title: meta.title,
      description: meta.description,
      tags: meta.tags,
      dateStr: meta.dateStr,
    };
  } finally {
    await fsp.rm(workDir, { recursive: true, force: true }).catch(() => {});
  }
}

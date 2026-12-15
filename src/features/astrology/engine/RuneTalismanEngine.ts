import moment from 'moment-timezone';
import { elderFuthark1 } from '@/data/runes/elderFuthark1';
import { elderFuthark2 } from '@/data/runes/elderFuthark2';
import { elderFuthark3 } from '@/data/runes/elderFuthark3';
import { generateAstrologyChart } from './AstrologyEngine';
import { AstroCity } from './AstrologyConstants';

export const ALL_ELDER_FUTHARK = [...elderFuthark1, ...elderFuthark2, ...elderFuthark3];

export type RuneIntentionType = 'abundance' | 'protection' | 'love_harmony' | 'wisdom_clarity' | 'healing_vitality' | 'victory_career';

export interface BindruneSegment {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
}

export interface RuneItemDetail {
  id: number;
  name: string;
  symbol: string;
  aettName: string;
  element: string;
  stone: string;
  plant: string;
  animal: string;
  astrology: string;
  meaning: string;
  usage: string;
  ritual: string;
}

export interface RuneTalismanResult {
  personalInfo: {
    fullName: string;
    birthDate: string;
    birthTime: string;
    cityName: string;
    intention: RuneIntentionType;
    intentionLabel: string;
  };
  birthSolarRune: RuneItemDetail;
  soulLunarRune: RuneItemDetail | null;
  ascendantHourRune: RuneItemDetail | null;
  aettBalance: {
    freyaPercent: number;
    heimdallPercent: number;
    tyrPercent: number;
    dominantAettTitle: string;
    dominantAettSummary: string;
  } | null;
  bindrune: {
    title: string;
    formulaNames: [string, string, string];
    formulaSymbols: [string, string, string];
    segments: BindruneSegment[];
    jointNodes: { x: number; y: number }[];
    jointFlowSteps: [string, string, string];
    consecrationGuide: string;
    carryingAdvice: string;
    drawingDoctrine: {
      heading: string;
      rootToCrownRule: string;
      crownToRootMasterRule: string;
      egoInertWarning: string;
    };
  } | null;
  isUnlocked: boolean;
}

const INTENTION_CONFIG: Record<RuneIntentionType, { label: string; catalystRuneId: number; titlePrefix: string; advice: string }> = {
  abundance: {
    label: 'Bolluk, Rızık & Maddi Akış',
    catalystRuneId: 1, // Fehu
    titlePrefix: 'Auðr Galdrı • Kişisel Bereket ve Rızık Mührü',
    advice: 'Yeşil veya altın tonlu küçük bir parşömene/kağıda, kökten göğe yükselen akışla aşağıdan yukarıya doğru çizip cüzdanınızda veya çalışma masanızda bulundurun.',
  },
  protection: {
    label: 'Psişik Kalkan & Aura Korunması',
    catalystRuneId: 15, // Algiz
    titlePrefix: 'Skjaldmær • Kişisel Korunma ve Dokunulmazlık Mührü',
    advice: 'Beyaz kağıda koyu mürekkeple aşağıdan yukarıya doğru çizerek çantanızda taşıyabilir veya yaşam alanınızın giriş eşiğine yakın tutabilirsiniz.',
  },
  love_harmony: {
    label: 'Kalp Uyumu, Muhabbet & Denge',
    catalystRuneId: 7, // Gebo
    titlePrefix: 'Friðr Galdrı • Kutsal Alma-Verme ve Kalp Birliği Mührü',
    advice: 'Pembe veya açık yeşil doğal bir kağıda aşağıdan yukarıya doğru çizip başucunuzda ya da kalbinize yakın bir cepte taşıyabilirsiniz.',
  },
  wisdom_clarity: {
    label: 'Sezgi, İlim & Zihinsel Berraklık',
    catalystRuneId: 4, // Ansuz
    titlePrefix: 'Hugrúnar • İdrak, Hitabet ve Yüksek Rehberlik Mührü',
    advice: 'Aşağıdan yukarıya doğru çizerek çalışma defterinizin ilk sayfasına veya yastığınızın altına yerleştirip rüya ve analiz berraklığını destekleyebilirsiniz.',
  },
  healing_vitality: {
    label: 'Yaşam Gücü, Şifa & Yenilenme',
    catalystRuneId: 2, // Uruz
    titlePrefix: 'Limrúnar • Bedensel Canlılık ve Topraklanma Mührü',
    advice: 'Doğal keten kumaş veya kağıt üzerine aşağıdan yukarıya doğru çizip dinlenme alanınızda ya da su sürahinizin altında konumlandırabilirsiniz.',
  },
  victory_career: {
    label: 'Zafer, Liderlik & Yol Açıcı İrade',
    catalystRuneId: 17, // Tiwaz
    titlePrefix: 'Sigrúnar • Adil Zafer ve Kariyer Yükseliş Mührü',
    advice: 'Önemli görüşme, sınav ve anlaşmalara giderken gündüz Güneş veya Jüpiter saatinde aşağıdan yukarıya doğru çizip yanınızda taşıyın.',
  },
};

/**
 * Renders any of the 24 Elder Futhark runes inside a dedicated vertical Stave joint [yTop..yBot]
 * using a unified 45-degree harmonic lattice (x=74..100..126), strictly upright & un-mirrored,
 * with strokes oriented bottom-to-top.
 */
function buildRuneZoneStrokes(runeId: number, yTop: number, yBot: number): BindruneSegment[] {
  const H = yBot - yTop;
  const yMid = Math.round((yTop + yBot) / 2);
  const seg = (x1: number, y1: number, x2: number, y2: number): BindruneSegment => ({
    x1: Math.round(x1),
    y1: Math.round(y1),
    x2: Math.round(x2),
    y2: Math.round(y2),
  });

  switch (runeId) {
    case 1: // Fehu ᚠ (two parallel upward-right 45° branches, never crossing adjacent loops)
      return [
        seg(100, yBot - 4, 126, yMid - 4),
        seg(100, yMid + 2, 126, yTop + 2),
      ];
    case 2: // Uruz ᚢ
      return [
        seg(126, yBot - 2, 126, yMid - 2),
        seg(100, yTop + 2, 126, yMid - 2),
      ];
    case 3: // Thurisaz ᚦ
      return [
        seg(100, yBot - 7, 124, yMid),
        seg(124, yMid, 100, yTop + 7),
      ];
    case 4: // Ansuz ᚨ
      return [
        seg(100, yMid - 3, 126, yBot - 5),
        seg(100, yTop + 2, 126, yMid - 2),
      ];
    case 5: // Raidho ᚱ
      return [
        seg(100, yMid + 2, 126, yBot - 2),
        seg(100, yMid + 2, 125, yTop + H * 0.27),
        seg(125, yTop + H * 0.27, 100, yTop),
      ];
    case 6: // Kenaz ᚲ (strictly right-opening '<' anchored to central Stave node)
      return [
        seg(125, yBot - 7, 100, yMid),
        seg(100, yMid, 125, yTop + 7),
      ];
    case 7: // Gebo ᚷ
      return [
        seg(76, yBot - 4, 124, yTop + 4),
        seg(124, yBot - 4, 76, yTop + 4),
      ];
    case 8: // Wunjo ᚹ
      return [
        seg(100, yMid + 4, 125, yTop + H * 0.27),
        seg(125, yTop + H * 0.27, 100, yTop),
      ];
    case 9: // Hagalaz ᚺ
      return [
        seg(76, yBot - 3, 76, yTop + 3),
        seg(124, yBot - 3, 124, yTop + 3),
        seg(76, yTop + 10, 124, yBot - 10),
      ];
    case 10: // Nauthiz ᚾ
      return [seg(76, yTop + 10, 124, yBot - 10)];
    case 11: // Isa ᛁ (concentrated crystal focus diamond on the shared Stave)
      return [
        seg(100, yMid + 7, 107, yMid),
        seg(107, yMid, 100, yMid - 7),
        seg(100, yMid - 7, 93, yMid),
        seg(93, yMid, 100, yMid + 7),
      ];
    case 12: // Jera ᛃ
      return [
        seg(98, yBot - 4, 124, yMid + 3),
        seg(124, yMid + 3, 104, yMid - 7),
        seg(96, yMid + 7, 76, yMid - 3),
        seg(76, yMid - 3, 102, yTop + 4),
      ];
    case 13: // Eihwaz ᛇ
      return [
        seg(76, yBot - 20, 100, yBot - 2),
        seg(100, yTop + 2, 124, yTop + 20),
      ];
    case 14: // Perthro ᛈ
      return [
        seg(100, yBot - 2, 124, yBot - 12),
        seg(124, yBot - 12, 110, yMid),
        seg(110, yMid, 124, yTop + 12),
        seg(124, yTop + 12, 100, yTop + 2),
      ];
    case 15: // Algiz ᛉ
      return [
        seg(100, yMid + 4, 74, yTop + 2),
        seg(100, yMid + 4, 126, yTop + 2),
      ];
    case 16: // Sowilo ᛊ
      return [
        seg(80, yBot - 3, 120, yMid),
        seg(120, yMid, 80, yMid),
        seg(80, yMid, 120, yTop + 3),
      ];
    case 17: // Tiwaz ᛏ
      return [
        seg(74, yTop + 21, 100, yTop),
        seg(126, yTop + 21, 100, yTop),
      ];
    case 18: // Berkano ᛒ
      return [
        seg(100, yBot, 125, yTop + H * 0.75),
        seg(125, yTop + H * 0.75, 100, yMid),
        seg(100, yMid, 125, yTop + H * 0.25),
        seg(125, yTop + H * 0.25, 100, yTop),
      ];
    case 19: // Ehwaz ᛖ
      return [
        seg(76, yBot - 3, 76, yTop + 4),
        seg(124, yBot - 3, 124, yTop + 4),
        seg(76, yTop + 4, 100, yMid + 2),
        seg(100, yMid + 2, 124, yTop + 4),
      ];
    case 20: // Mannaz ᛗ
      return [
        seg(76, yBot - 3, 76, yTop + 4),
        seg(124, yBot - 3, 124, yTop + 4),
        seg(76, yTop + 4, 124, yMid + 4),
        seg(124, yTop + 4, 76, yMid + 4),
      ];
    case 21: // Laguz ᛚ
      return [seg(100, yTop, 126, yTop + 23)];
    case 22: // Ingwaz ᛜ
      return [
        seg(100, yBot - 4, 122, yMid),
        seg(122, yMid, 100, yTop + 4),
        seg(100, yTop + 4, 78, yMid),
        seg(78, yMid, 100, yBot - 4),
      ];
    case 23: // Dagaz ᛞ
      return [
        seg(76, yBot - 4, 76, yTop + 4),
        seg(124, yBot - 4, 124, yTop + 4),
        seg(76, yBot - 4, 124, yTop + 4),
        seg(124, yBot - 4, 76, yTop + 4),
      ];
    case 24: // Othala ᛟ
    default:
      return [
        seg(78, yBot - 2, 122, yMid - 4),
        seg(122, yMid - 4, 100, yTop + 3),
        seg(100, yTop + 3, 78, yMid - 4),
        seg(78, yMid - 4, 122, yBot - 2),
      ];
  }
}

function mod360(x: number): number {
  return ((x % 360) + 360) % 360;
}

/**
 * Traditional Runic Half-Month Solar Wheel:
 * Fehu (1) begins at 97.5° ecliptic longitude (7.5° Cancer / June 29), advancing 15° per rune around the 360° ecliptic.
 */
function longitudeToRuneId(lon: number): number {
  const shifted = mod360(lon - 97.5);
  const idx = Math.floor(shifted / 15) % 24;
  return idx + 1;
}

function getAettName(id: number): string {
  if (id <= 8) return '1. Aett (Freya’nın Aett’i • Yaratılış & Madde)';
  if (id <= 16) return '2. Aett (Heimdall’ın Aett’i • Dönüşüm & Sınav)';
  return '3. Aett (Tyr’ın Aett’i • Ruhsal Nizam & Üstatlık)';
}

function toDetail(id: number): RuneItemDetail {
  const r = ALL_ELDER_FUTHARK.find((x) => x.id === id) || ALL_ELDER_FUTHARK[0];
  return {
    id: r.id,
    name: r.name,
    symbol: r.symbol,
    aettName: getAettName(r.id),
    element: r.element,
    stone: r.stone,
    plant: r.plant,
    animal: r.animal,
    astrology: r.astrology,
    meaning: r.meaning,
    usage: r.usage,
    ritual: r.ritual,
  };
}

/**
 * Authentic Samstavsrunor / Bandrúnir 3-Joint Ligature:
 * Connects [rootSupportRuneId, heartSolarRuneId, crownCatalystRuneId] sequentially bottom-to-top
 * at shared Stave nodes (100, 126) and (100, 74) with zero mirroring and zero overlapping clutter.
 */
function buildFusedBindruneSegments(
  rootRuneId: number,
  heartSolarRuneId: number,
  crownCatalystRuneId: number
): BindruneSegment[] {
  const segments: BindruneSegment[] = [
    // Central backbone Stave drawn bottom-to-top (y=178 -> y=22)
    { x1: 100, y1: 178, x2: 100, y2: 22 },
    // 1. Kök Boğumu (Bottom Joint: y=126..172)
    ...buildRuneZoneStrokes(rootRuneId, 126, 172),
    // 2. Kalp Boğumu (Center Joint: y=74..126)
    ...buildRuneZoneStrokes(heartSolarRuneId, 74, 126),
    // 3. Taç Boğumu (Crown Joint: y=26..74)
    ...buildRuneZoneStrokes(crownCatalystRuneId, 26, 74),
  ];

  return segments;
}

export class RuneTalismanEngine {
  public static async analyze(
    fullName: string,
    birthDate: string,
    birthTime: string,
    birthCity: AstroCity,
    intention: RuneIntentionType = 'abundance'
  ): Promise<Omit<RuneTalismanResult, 'isUnlocked'>> {
    const dateObj = moment
      .tz(`${birthDate} ${birthTime || '12:00'}`, birthCity.tz || 'Europe/Istanbul')
      .toDate();

    const chart = await generateAstrologyChart(dateObj, birthCity);
    const sun = chart.planets.find((p) => p.name === 'Güneş') || chart.ascendant;
    const moon = chart.planets.find((p) => p.name === 'Ay') || chart.ascendant;
    const asc = chart.ascendant;

    const solarRuneId = longitudeToRuneId(sun.longitude);
    const lunarRuneId = longitudeToRuneId(moon.longitude);
    const ascRuneId = longitudeToRuneId(asc.longitude);

    const birthSolarRune = toDetail(solarRuneId);
    const soulLunarRune = toDetail(lunarRuneId);
    const ascendantHourRune = toDetail(ascRuneId);

    // 3 Aett Distribution across personal planets + Ascendant
    let freya = 0;
    let heimdall = 0;
    let tyr = 0;
    const samplePoints = [...chart.planets.slice(0, 7), asc];
    for (const pt of samplePoints) {
      const rId = longitudeToRuneId(pt.longitude);
      if (rId <= 8) freya++;
      else if (rId <= 16) heimdall++;
      else tyr++;
    }
    const total = Math.max(1, samplePoints.length);
    const freyaPercent = Math.round((freya / total) * 100);
    const heimdallPercent = Math.round((heimdall / total) * 100);
    const tyrPercent = Math.max(0, 100 - freyaPercent - heimdallPercent);

    let dominantAettTitle = 'Freya’nın Aett’i • Yaratıcı Tezahür & Bereket';
    let dominantAettSummary = 'Haritanızdaki gezegen yerleşimleri ağırlıklı olarak ilk 8 Rune halkasında toplanıyor; fikirleri somut maddeye, sanata ve yaşamsal berekete dönüştürme gücünüz baskın.';
    if (heimdall >= freya && heimdall >= tyr) {
      dominantAettTitle = 'Heimdall’ın Aett’i • Simyasal Dayanıklılık & Kriz Dönüşümü';
      dominantAettSummary = 'Gezegenleriniz ağırlıklı olarak ikinci 8 Rune kuşağını aktive ediyor; fırtınalardan güçlenerek çıkma, psişik korunma ve köklü dönüşüm ustalığınız öne çıkıyor.';
    } else if (tyr > freya && tyr > heimdall) {
      dominantAettTitle = 'Tyr’ın Aett’i • Adalet, Bilgelik & Kolektif Rehberlik';
      dominantAettSummary = 'Gezegenleriniz üçüncü 8 Rune halkasında yoğunlaşıyor; toplumsal sorumluluk, ruhsal olgunluk, aile mirası ve yüksek adalet bilinciniz baskın.';
    }

    const intentMeta = INTENTION_CONFIG[intention] || INTENTION_CONFIG.abundance;
    const catalystRune = toDetail(intentMeta.catalystRuneId);
    const secondBindId = ascRuneId !== solarRuneId ? ascRuneId : lunarRuneId;
    const secondRune = toDetail(secondBindId);

    const segments = buildFusedBindruneSegments(secondBindId, solarRuneId, catalystRune.id);
    const jointNodes = [
      { x: 100, y: 126 },
      { x: 100, y: 74 },
    ];
    const jointFlowSteps: [string, string, string] = [
      `1. Kök Boğumu (Alt Eklem • ${secondRune.symbol} ${secondRune.name}): Enerjiyi dış auradan ve topraktan yakalayarak merkez çıtaya yükleyen başlatıcı eklemdir.`,
      `2. Kalp Boğumu (Merkez Eklem • ${birthSolarRune.symbol} ${birthSolarRune.name}): Alt boğumun (100,126) düğümünden yükselen akımı Öz Doğum fıtratınızla yoğurup güçlendiren ana gövdedir.`,
      `3. Taç Boğumu (Üst Filiz • ${catalystRune.symbol} ${catalystRune.name}): Merkez boğumun tepe düğümünden hiçbir hattı kesmeden filizlenerek gücü "${intentMeta.label}" hedefine açıp mühürler.`,
    ];

    return {
      personalInfo: {
        fullName,
        birthDate,
        birthTime: birthTime || '12:00',
        cityName: birthCity.name,
        intention,
        intentionLabel: intentMeta.label,
      },
      birthSolarRune,
      soulLunarRune,
      ascendantHourRune,
      aettBalance: {
        freyaPercent,
        heimdallPercent,
        tyrPercent,
        dominantAettTitle,
        dominantAettSummary,
      },
      bindrune: {
        title: intentMeta.titlePrefix,
        formulaNames: [secondRune.name, birthSolarRune.name, catalystRune.name],
        formulaSymbols: [secondRune.symbol, birthSolarRune.symbol, catalystRune.symbol],
        segments,
        jointNodes,
        jointFlowSteps,
        consecrationGuide: `Bu kişisel Bindrune, rastgele üst üste bindirme yerine kadim **Samstavsrunor / Bandrúnir** eklem yasasıyla; alt kök boğumunda **${secondRune.name} (${secondRune.symbol})**, merkez kalp boğumunda Öz Güneş Runeniz **${birthSolarRune.name} (${birthSolarRune.symbol})** ve tepe taç boğumunda hedef anahtarınız **${catalystRune.name} (${catalystRune.symbol})** ortak 45° rün açılarıyla uç uca kenetlenerek oluşturulmuştur.`,
        carryingAdvice: intentMeta.advice,
        drawingDoctrine: {
          heading: 'Kadim Çizim Yönü & Bilinç Frekansı Yasası',
          rootToCrownRule:
            '1. Kökten Göğe Çizim (Aşağıdan Yukarıya • Önerilen Güvenli Akış): Günlük yaşam stresinde olan, çakra ve nefes inisiyasyonunu henüz tamamlamamış veya frekansı dalgalanan kişiler sembolü mutlaka Kök Çakra’dan Taç Çakra’ya (önce merkez çıtayı, ardından dalları aşağıdan yukarıya) çizmelidir. Ağacın topraktan filizlenmesi gibi mevcut yaşam enerjinizi uyandırır ve her seviyede güvenle çalışır.',
          crownToRootMasterRule:
            '2. Gökten Yere Mühürleme (Yukarıdan Aşağıya • Üstat / Yüksek Frekans Ehliyeti): Yukarıdan aşağıya çizim; yalnızca üst çakraları ve kanal iletkenliği tam açılmış, nefs/ego tepkilerinden arınmış ve yüksek kozmik akımı bedeninde taşıma kapasitesine ulaşmış Üstat (3. Derece Erilaz) bilincindeki uygulayıcılara tavsiye edilir.',
          egoInertWarning:
            '3. Önemli Ego & İşlevsizlik Uyarısı: Henüz bu üst bilinç yetisi ve kanal açıklığı oluşmadığı halde "Ben yukarıdaki gücü aşağı indireyim" düşüncesiyle yukarıdan aşağıya çizim yapılması hiçbir kozmik enerji indirmez; yukarıda temas kurulan açık bir kanal bulunmadığı için yapılan çizim enerjisiz (ölü mürekkep izi) kalır ve hiçbir etki üretmez. Tereddüt ettiğiniz her durumda aşağıdan yukarıya çizim uygulayın.',
        },
      },
    };
  }
}

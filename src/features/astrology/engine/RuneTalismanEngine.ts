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

// Geometric vector strokes on a 200x200 canvas anchored around central stave x=100, y=30..170
const RUNE_VECTOR_BRANCHES: Record<number, BindruneSegment[]> = {
  1: [{ x1: 100, y1: 70, x2: 142, y2: 38 }, { x1: 100, y1: 102, x2: 138, y2: 72 }], // Fehu
  2: [{ x1: 100, y1: 42, x2: 138, y2: 78 }, { x1: 138, y1: 78, x2: 138, y2: 162 }], // Uruz
  3: [{ x1: 100, y1: 72, x2: 140, y2: 100 }, { x1: 140, y1: 100, x2: 100, y2: 128 }], // Thurisaz
  4: [{ x1: 100, y1: 52, x2: 140, y2: 80 }, { x1: 100, y1: 86, x2: 140, y2: 114 }], // Ansuz
  5: [{ x1: 100, y1: 42, x2: 136, y2: 72 }, { x1: 136, y1: 72, x2: 100, y2: 102 }, { x1: 100, y1: 102, x2: 140, y2: 156 }], // Raidho
  6: [{ x1: 128, y1: 64, x2: 92, y2: 100 }, { x1: 92, y1: 100, x2: 128, y2: 136 }], // Kenaz
  7: [{ x1: 64, y1: 58, x2: 136, y2: 142 }, { x1: 136, y1: 58, x2: 64, y2: 142 }], // Gebo
  8: [{ x1: 100, y1: 42, x2: 140, y2: 72 }, { x1: 140, y1: 72, x2: 100, y2: 102 }], // Wunjo
  9: [{ x1: 72, y1: 40, x2: 72, y2: 160 }, { x1: 128, y1: 40, x2: 128, y2: 160 }, { x1: 72, y1: 84, x2: 128, y2: 116 }], // Hagalaz
  10: [{ x1: 66, y1: 78, x2: 134, y2: 122 }], // Nauthiz
  11: [{ x1: 100, y1: 30, x2: 100, y2: 170 }], // Isa
  12: [{ x1: 100, y1: 46, x2: 134, y2: 78 }, { x1: 134, y1: 78, x2: 106, y2: 104 }, { x1: 100, y1: 154, x2: 66, y2: 122 }, { x1: 66, y1: 122, x2: 94, y2: 96 }], // Jera
  13: [{ x1: 100, y1: 36, x2: 136, y2: 68 }, { x1: 100, y1: 164, x2: 64, y2: 132 }], // Eihwaz
  14: [{ x1: 100, y1: 44, x2: 136, y2: 70 }, { x1: 136, y1: 70, x2: 114, y2: 100 }, { x1: 114, y1: 100, x2: 136, y2: 130 }, { x1: 136, y1: 130, x2: 100, y2: 156 }], // Perthro
  15: [{ x1: 100, y1: 88, x2: 62, y2: 44 }, { x1: 100, y1: 88, x2: 138, y2: 44 }], // Algiz
  16: [{ x1: 126, y1: 42, x2: 74, y2: 100 }, { x1: 74, y1: 100, x2: 126, y2: 100 }, { x1: 126, y1: 100, x2: 74, y2: 158 }], // Sowilo
  17: [{ x1: 100, y1: 34, x2: 64, y2: 72 }, { x1: 100, y1: 34, x2: 136, y2: 72 }], // Tiwaz
  18: [{ x1: 100, y1: 40, x2: 134, y2: 68 }, { x1: 134, y1: 68, x2: 100, y2: 98 }, { x1: 100, y1: 98, x2: 134, y2: 128 }, { x1: 134, y1: 128, x2: 100, y2: 158 }], // Berkano
  19: [{ x1: 72, y1: 42, x2: 72, y2: 158 }, { x1: 128, y1: 42, x2: 128, y2: 158 }, { x1: 72, y1: 64, x2: 100, y2: 94 }, { x1: 128, y1: 64, x2: 100, y2: 94 }], // Ehwaz
  20: [{ x1: 68, y1: 42, x2: 68, y2: 158 }, { x1: 132, y1: 42, x2: 132, y2: 158 }, { x1: 68, y1: 52, x2: 132, y2: 108 }, { x1: 132, y1: 52, x2: 68, y2: 108 }], // Mannaz
  21: [{ x1: 100, y1: 38, x2: 138, y2: 80 }], // Laguz
  22: [{ x1: 100, y1: 60, x2: 134, y2: 100 }, { x1: 134, y1: 100, x2: 100, y2: 140 }, { x1: 100, y1: 140, x2: 66, y2: 100 }, { x1: 66, y1: 100, x2: 100, y2: 60 }], // Ingwaz
  23: [{ x1: 66, y1: 56, x2: 66, y2: 144 }, { x1: 134, y1: 56, x2: 134, y2: 144 }, { x1: 66, y1: 56, x2: 134, y2: 144 }, { x1: 134, y1: 56, x2: 66, y2: 144 }], // Dagaz
  24: [{ x1: 100, y1: 44, x2: 134, y2: 82 }, { x1: 134, y1: 82, x2: 72, y2: 154 }, { x1: 100, y1: 44, x2: 66, y2: 82 }, { x1: 66, y1: 82, x2: 128, y2: 154 }], // Othala
};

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

function buildFusedBindruneSegments(runeIds: [number, number, number]): BindruneSegment[] {
  // Central backbone Stave drawn from root to crown (bottom-to-top: y=174 -> y=26)
  const segments: BindruneSegment[] = [{ x1: 100, y1: 174, x2: 100, y2: 26 }];

  // Mirror second rune across x=100 when it shares right-only branches so the Bindrune forms a balanced sacred seal
  runeIds.forEach((id, idx) => {
    const branches = RUNE_VECTOR_BRANCHES[id] || RUNE_VECTOR_BRANCHES[1];
    const mirrorLeft = idx === 1;
    for (const seg of branches) {
      if (mirrorLeft) {
        segments.push({
          x1: 200 - seg.x1,
          y1: seg.y1,
          x2: 200 - seg.x2,
          y2: seg.y2,
        });
      } else {
        segments.push({ ...seg });
      }
    }
  });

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

    const segments = buildFusedBindruneSegments([solarRuneId, secondBindId, catalystRune.id]);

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
        formulaNames: [birthSolarRune.name, secondRune.name, catalystRune.name],
        formulaSymbols: [birthSolarRune.symbol, secondRune.symbol, catalystRune.symbol],
        segments,
        consecrationGuide: `Bu kişisel Bindrune; Öz Güneş Runeniz **${birthSolarRune.name} (${birthSolarRune.symbol})**, Yükselen/Ruh Runeniz **${secondRune.name} (${secondRune.symbol})** ve seçtiğiniz "${intentMeta.label}" hedefinin anahtarı **${catalystRune.name} (${catalystRune.symbol})** çizgilerinin tek bir merkez omurga (Stave) üzerinde birleştirilmesiyle oluşturulmuştur.`,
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

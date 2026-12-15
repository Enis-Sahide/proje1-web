import moment from 'moment-timezone';
import { generateAstrologyChart } from './AstrologyEngine';
import { AstroCity } from './AstrologyConstants';
import {
  ALL_ELDER_FUTHARK,
  INTENTION_CONFIG,
  buildFusedBindruneSegments,
  type BindruneSegment,
  type BindruneWeightTier,
  type RuneIntentionType,
} from './BindruneGeometry';

export {
  ALL_ELDER_FUTHARK,
  INTENTION_CONFIG,
  buildFusedBindruneSegments,
  type BindruneSegment,
  type BindruneWeightTier,
  type RuneIntentionType,
};

export interface RuneItemDetail {
  id: number;
  name: string;
  symbol: string;
  aettName: string;
  element: string;
  stone: string;
  plant: string;
  astrology: string;
  tarot: string;
  meaning: string;
  usage: string;
  ritual: string;
}

export interface BindruneSealItem {
  intention: RuneIntentionType;
  intentionLabel: string;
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
    thicknessHierarchyRule: string;
    openFieldNoCircleRule: string;
  };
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
  bindrune: BindruneSealItem | null;
  allBindrunes: BindruneSealItem[] | null;
  isUnlocked: boolean;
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
  if (id <= 8) return '1. Rune Ailesi: Madde & Bereket Kuşağı (Freya Aett • 1–8. Runeler)';
  if (id <= 16) return '2. Rune Ailesi: Sınav & Dönüşüm Kuşağı (Heimdall Aett • 9–16. Runeler)';
  return '3. Rune Ailesi: Bilgelik & Ustalık Kuşağı (Tyr Aett • 17–24. Runeler)';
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
    astrology: r.astrology,
    tarot: (r as any).tarot || '',
    meaning: r.meaning,
    usage: r.usage,
    ritual: r.ritual,
  };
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

    const maxCount = Math.max(freya, heimdall, tyr);
    const topFamilies: string[] = [];
    if (freya === maxCount) topFamilies.push('freya');
    if (heimdall === maxCount) topFamilies.push('heimdall');
    if (tyr === maxCount) topFamilies.push('tyr');

    let dominantAettTitle = '1. Kuşak Baskın • Madde, Yaratılış & Bereket Ailesi (Freya Aett)';
    let dominantAettSummary =
      'Haritanızdaki gezegen yerleşimleri ağırlıklı olarak ilk 8 Rune ailesinde toplanıyor; fikirleri somut maddeye, sanata, bedensel canlılığa ve rızık bereketine dönüştürme gücünüz baskın.';

    if (topFamilies.length === 2 && topFamilies.includes('freya') && topFamilies.includes('heimdall')) {
      dominantAettTitle = 'Dengeli Çift Kuşak • Madde İnşası (1. Aile) & Kriz Dönüşümü (2. Aile) Dengesi';
      dominantAettSummary =
        'Haritanızda 1. Kuşak (Madde & Bereket — Freya) ile 2. Kuşak (Sınav & Dönüşüm — Heimdall) eşit ağırlıkta çalışıyor. Hem somut dünyada üretip köklenme hem de hayatın fırtınalarını simyasal bir sıçrama tahtasına çevirme yeteneğini bir arada taşıyorsunuz.';
    } else if (topFamilies.length === 2 && topFamilies.includes('freya') && topFamilies.includes('tyr')) {
      dominantAettTitle = 'Dengeli Çift Kuşak • Yaratıcı Bereket (1. Aile) & Ruhsal Ustalık (3. Aile) Dengesi';
      dominantAettSummary =
        'Haritanızda 1. Kuşak (Madde & Bereket — Freya) ile 3. Kuşak (Bilgelik & Nizam — Tyr) eşit ağırlıkta buluşuyor. Dünyevi üretim ve maddi bereketi yüksek ahlaki adalet ve toplumsal rehberlikle birleştiren dengeli bir yapıdasınız.';
    } else if (topFamilies.length === 2 && topFamilies.includes('heimdall') && topFamilies.includes('tyr')) {
      dominantAettTitle = 'Dengeli Çift Kuşak • Simyasal Dönüşüm (2. Aile) & Ruhsal Üstatlık (3. Aile) Dengesi';
      dominantAettSummary =
        'Haritanızda 2. Kuşak (Sınav & Dönüşüm — Heimdall) ile 3. Kuşak (Bilgelik & Nizam — Tyr) eşit güçte çalışıyor. Zorlu yaşam eşiklerinden geçerek kazandığınız içsel dayanıklılığı doğrudan bilgelik, adalet ve kolektif rehberliğe dönüştürüyorsunuz.';
    } else if (topFamilies.length === 3) {
      dominantAettTitle = 'Tam Üçlü Denge • Madde, Dönüşüm ve Üstatlık Kuşakları Eşit';
      dominantAettSummary =
        'Gezegenleriniz üç sekizli Rune ailesine de dengeli dağılmış durumda; maddi tezahür, kriz yönetimi ve ruhsal bilgelik basamakları arasında doğal bir köprü kurabiliyorsunuz.';
    } else if (topFamilies[0] === 'heimdall') {
      dominantAettTitle = '2. Kuşak Baskın • Sınav, Korunma & Simyasal Dönüşüm Ailesi (Heimdall Aett)';
      dominantAettSummary =
        'Gezegenleriniz ağırlıklı olarak ikinci 8 Rune ailesini aktive ediyor; fırtınalardan güçlenerek çıkma, psişik korunma ve krizleri köklü bir uyanışa çevirme ustalığınız öne çıkıyor.';
    } else if (topFamilies[0] === 'tyr') {
      dominantAettTitle = '3. Kuşak Baskın • Adalet, Bilgelik & Ustalık Ailesi (Tyr Aett)';
      dominantAettSummary =
        'Gezegenleriniz üçüncü 8 Rune ailesinde yoğunlaşıyor; toplumsal sorumluluk, ruhsal olgunluk, aile mirası ve yüksek adalet bilinciniz baskın.';
    }

    const orderedIntentions: RuneIntentionType[] = [
      'abundance',
      'protection',
      'love_harmony',
      'wisdom_clarity',
      'healing_vitality',
      'victory_career',
    ];

    const secondBindId = ascRuneId !== solarRuneId ? ascRuneId : lunarRuneId;

    const buildSealForIntention = (intKey: RuneIntentionType): BindruneSealItem => {
      const iMeta = INTENTION_CONFIG[intKey] || INTENTION_CONFIG.abundance;
      const catRune = toDetail(iMeta.catalystRuneId);
      const effectiveRootId =
        ascRuneId !== solarRuneId && ascRuneId !== catRune.id
          ? ascRuneId
          : lunarRuneId !== solarRuneId && lunarRuneId !== catRune.id
          ? lunarRuneId
          : secondBindId;
      const rootCompanionRune = toDetail(effectiveRootId);

      const { segments, jointNodes } = buildFusedBindruneSegments(
        rootCompanionRune.id,
        solarRuneId,
        catRune.id
      );
      const sharedCount = segments.filter((s) => (s.owners?.length || 0) > 1).length;
      const jointFlowSteps: [string, string, string] = [
        `1. Merkez Kalp Omurgası (${birthSolarRune.symbol} ${birthSolarRune.name}): Öz Güneş Runeniz, mührün ağırlık merkezini dengede tutan ana yaşam eksenini kurar.`,
        `2. Kök ve Aura Bağı (${rootCompanionRune.symbol} ${rootCompanionRune.name}): Kendi özgün geometrisiyle ana gövdenin boğumuna kenetlenerek doğum haritanızın sezgisel ve dışsal akışını merkeze bağlar.`,
        `3. Niyet Mührü (${catRune.symbol} ${catRune.name}): Ana eksen ve ortak birleşim hatlarını paylaşarak frekansı "${iMeta.label}" odağına yönlendirir${
          sharedCount > 0 ? ` (${sharedCount} ortak birleşim hattı aktif)` : ''
        }.`,
      ];

      return {
        intention: intKey,
        intentionLabel: iMeta.label,
        title: iMeta.titlePrefix,
        formulaNames: [rootCompanionRune.name, birthSolarRune.name, catRune.name],
        formulaSymbols: [rootCompanionRune.symbol, birthSolarRune.symbol, catRune.symbol],
        segments,
        jointNodes,
        jointFlowSteps,
        consecrationGuide: `Bu kişisel Bindrune, kadim merkez-denge ve ortak-gövde birleşim yasasına göre; ${rootCompanionRune.name} (${rootCompanionRune.symbol}), Öz Güneş Runeniz ${birthSolarRune.name} (${birthSolarRune.symbol}) ve hedef niyet anahtarınız ${catRune.name} (${catRune.symbol}) tek bir dengeli merkez ekseninde kenetlenerek oluşturulmuştur.`,
        carryingAdvice: iMeta.advice,
        drawingDoctrine: {
          heading: 'Kadim Çizim Yönü & Bilinç Frekansı Yasası',
          rootToCrownRule:
            '1. Kökten Göğe Çizim (Aşağıdan Yukarıya • Önerilen Güvenli Akış): Günlük yaşam stresinde olan, çakra ve nefes inisiyasyonunu henüz tamamlamamış veya frekansı dalgalanan kişiler sembolü mutlaka Kök Çakra’dan Taç Çakra’ya (önce merkez çıtayı, ardından dalları aşağıdan yukarıya) çizmelidir. Ağacın topraktan filizlenmesi gibi mevcut yaşam enerjinizi uyandırır ve her seviyede güvenle çalışır.',
          crownToRootMasterRule:
            '2. Gökten Yere Mühürleme (Yukarıdan Aşağıya • Üstat / Yüksek Frekans Ehliyeti): Yukarıdan aşağıya çizim; yalnızca üst çakraları ve kanal iletkenliği tam açılmış, nefs/ego tepkilerinden arınmış ve yüksek kozmik akımı bedeninde taşıma kapasitesine ulaşmış Üstat (3. Derece) bilincindeki uygulayıcılara tavsiye edilir.',
          egoInertWarning:
            '3. Önemli Ego & İşlevsizlik Uyarısı: Henüz bu üst bilinç yetisi ve kanal açıklığı oluşmadığı halde "Ben yukarıdaki gücü aşağı indireyim" düşüncesiyle yukarıdan aşağıya çizim yapılması hiçbir kozmik enerji indirmez; yukarıda temas kurulan açık bir kanal bulunmadığı için yapılan çizim enerjisiz (ölü mürekkep izi) kalır ve hiçbir etki üretmez. Tereddüt ettiğiniz her durumda aşağıdan yukarıya çizim uygulayın.',
          thicknessHierarchyRule: `4. Kadim Çizgi Kalınlığı Yasası (Ana Omurga & Yan Dallar): Kadim Rune kazıma geleneğinde dikey ana çıta, iki runenin ortak birleşim kenarı ve hedef niyet runeniz (${catRune.name} ${catRune.symbol}) tılsımın ana nehir yatağı olduğu için kalemle üzerinden iki kez geçilerek daha kalın/belirgin; destekleyici yan dallar ise tek ve daha zarif çizgiyle işlenir.`,
          openFieldNoCircleRule:
            '5. Çembersiz Açık Çizim Yasası: Ekrandaki yuvarlak madalyon yalnızca görsel sunum çerçevesidir. Kağıda, ahşaba veya doğal taşa işlerken sembolün etrafına kapalı çember/daire çizmeyin; kapalı daire frekansı kendi içine hapseder. Enerjinin auranıza ve yaşam alanınıza serbestçe yayılması için yalnızca merkezdeki birleşik rün çizgilerini açık olarak çizin.',
        },
      };
    };

    const allBindrunes = orderedIntentions.map((k) => buildSealForIntention(k));
    const activeSeal = allBindrunes.find((b) => b.intention === intention) || allBindrunes[0];

    return {
      personalInfo: {
        fullName,
        birthDate,
        birthTime: birthTime || '12:00',
        cityName: birthCity.name,
        intention: activeSeal.intention,
        intentionLabel: activeSeal.intentionLabel,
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
      bindrune: activeSeal,
      allBindrunes,
    };
  }
}

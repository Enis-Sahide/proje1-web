import { NatalChartData, ZodiacSign } from './AstrologyConstants';

export const ZODIAC_RULERS: Record<ZodiacSign, string[]> = {
  'Koç': ['Mars'],
  'Boğa': ['Venüs'],
  'İkizler': ['Merkür'],
  'Yengeç': ['Ay'],
  'Aslan': ['Güneş'],
  'Başak': ['Merkür'],
  'Terazi': ['Venüs'],
  'Akrep': ['Mars', 'Plüton'],
  'Yay': ['Jüpiter'],
  'Oğlak': ['Satürn'],
  'Kova': ['Satürn', 'Uranüs'],
  'Balık': ['Jüpiter', 'Neptün']
};

/**
 * Sefer Yetzirah (4. Bölüm — 7 Çift Harf) klasik gezegen yöneticilikleri
 * ve Hayat Ağacı (Etz Hayyim) Sefira karşılıkları.
 */
export const CLASSICAL_KABBALAH_RULERS: Record<
  ZodiacSign,
  { planet: string; hebrewPlanet: string; sefirah: string; sefirahMeaning: string }
> = {
  'Koç': { planet: 'Mars', hebrewPlanet: 'Madim', sefirah: 'Gevurah', sefirahMeaning: 'Kudret, İrade ve Kutsal Sınır' },
  'Boğa': { planet: 'Venüs', hebrewPlanet: 'Nogah', sefirah: 'Netzach', sefirahMeaning: 'Sonsuzluk, Ahenk ve Tezahür Sabrı' },
  'İkizler': { planet: 'Merkür', hebrewPlanet: 'Kokhav', sefirah: 'Hod', sefirahMeaning: 'Görkem, Kelam ve Analitik İdrak' },
  'Yengeç': { planet: 'Ay', hebrewPlanet: 'Levanah', sefirah: 'Yesod', sefirahMeaning: 'Temel, Ruhsal Hafıza ve Astral Ayna' },
  'Aslan': { planet: 'Güneş', hebrewPlanet: 'Hamah', sefirah: 'Tiferet', sefirahMeaning: 'Güzellik, Kalp Merkezi ve Özbenlik Işığı' },
  'Başak': { planet: 'Merkür', hebrewPlanet: 'Kokhav', sefirah: 'Hod', sefirahMeaning: 'Görkem, Ayırt Etme ve Zihinsel Arınma' },
  'Terazi': { planet: 'Venüs', hebrewPlanet: 'Nogah', sefirah: 'Netzach', sefirahMeaning: 'Sonsuzluk, Denge ve Zarafet' },
  'Akrep': { planet: 'Mars', hebrewPlanet: 'Madim', sefirah: 'Gevurah', sefirahMeaning: 'Kudret, Simyasal Dönüşüm ve Arınma Ateşi' },
  'Yay': { planet: 'Jüpiter', hebrewPlanet: 'Tzedek', sefirah: 'Hesed', sefirahMeaning: 'Merhamet, İnayet ve Hikmet Genişlemesi' },
  'Oğlak': { planet: 'Satürn', hebrewPlanet: 'Şabbatai', sefirah: 'Binah', sefirahMeaning: 'İdrak, Zaman Mimarisinin Kapısı ve Sabır' },
  'Kova': { planet: 'Satürn', hebrewPlanet: 'Şabbatai', sefirah: 'Binah', sefirahMeaning: 'İdrak, Evrensel Yasa ve Yüksek Yapı' },
  'Balık': { planet: 'Jüpiter', hebrewPlanet: 'Tzedek', sefirah: 'Hesed', sefirahMeaning: 'Merhamet, Şefkat Okyanusu ve Teslimiyet' },
};

export interface KabbalahWorld {
  name: string;
  hebrewName: string;
  title: string;
  naturalRuler: string;
  yhvhLetter: string;
  soulLevel: string;
  element: string;
  sephirot: string;
  description: string;
  thothInfo: string;
}

export interface PillarBalance {
  mercyPct: number;     // Sağ Sütun — Kav ha-Yamin (Hokmah, Hesed, Netzach)
  middlePct: number;    // Orta Sütun — Kav ha-Emtzai (Keter, Da'at, Tiferet, Yesod, Malkuth)
  severityPct: number;  // Sol Sütun — Kav ha-Smol (Binah, Gevurah, Hod)
  dominantPillar: string;
  bridgeTitle: string;
}

export const KABBALAH_WORLDS: KabbalahWorld[] = [
  {
    name: 'Assiah',
    hebrewName: 'עֲשִׂיָּה',
    title: 'Madde ve Eylem Âlemi',
    naturalRuler: '4 Element • Yeryüzü',
    yhvhLetter: 'Son He (ה)',
    soulLevel: 'Nefesh (Bedensel Can)',
    element: 'Toprak (Son He - ה)',
    sephirot: 'Malkuth (Krallık / Şehinah — Olam ha-Yesodot)',
    description: 'İçinde yaşadığımız somut madde, beden ve eylem boyutudur. Hayat Ağacının kök durağı olan Malkuth sefirasında dört elementin fiziksel biçim aldığı, ruhsal niyetlerin somut davranışa dönüştüğü enkarnasyon sahnesidir.',
    thothInfo: 'Malkuth & Nefesh Sırrı: Zohar\'a göre üst âlemlerden süzülen tüm ışıklar son meyvesini Malkuth\'ta verir. Bedensel disiplin ve bilinçli eylem olmadan üst sefirotun ışığı yeryüzünde kap (Kli) bulamaz.'
  },
  {
    name: 'Yetzirah',
    hebrewName: 'יְצִירָה',
    title: 'Şekillendirme ve Duygu Âlemi',
    naturalRuler: 'Ay • Merkür • Venüs • Güneş',
    yhvhLetter: 'Vav (ו)',
    soulLevel: 'Ruach (Duygusal & Ahlaki Ruh)',
    element: 'Hava (Vav - ו)',
    sephirot: 'Yesod, Hod, Netzach ve Tiferet Kalbi (Zeir Anpin)',
    description: 'Şekillendirme ve ruhsal kalıplar âlemidir. Yüksek zihinden inen ilkelerin duygusal tepkilere, alışkanlıklara, rüyalara ve ruhsal hafıza izlerine büründüğü ara köprüdür.',
    thothInfo: 'Zeir Anpin & Ruach Sırrı: Tetragrammaton\'daki Vav (ו) harfi, üst idrak (İlk He) ile fiziksel dünya (Son He) arasındaki dikey bağlantı sütunudur. Kalp merkezi Tiferet ile Yesod arasındaki denge burada kurulur.'
  },
  {
    name: 'Beriyah',
    hebrewName: 'בְּרִיאָה',
    title: 'Yaratım ve Yüksek İdrak Âlemi',
    naturalRuler: 'Satürn • Jüpiter • Mars',
    yhvhLetter: 'İlk He (ה)',
    soulLevel: 'Neshamah (İlahi Zihin & Üst Ruh)',
    element: 'Su (İlk He - ה)',
    sephirot: 'Binah (İlahi Taht) ile Hesed – Gevurah İdrak Köprüsü',
    description: 'Saf ilahi kıvılcımın ilk kez kavramsal idrake, evrensel yasalara ve yüksek zihinsel mimariye kavuştuğu Taht (Olam ha-Kisse) âlemidir. Ruhun bireysel hakikatini ve yaşam ilkelerini kavradığı Neshamah katmanıdır.',
    thothInfo: 'Binah & Neshamah Sırrı: Lurianik Kabala\'da Binah (Üst Anne), Hokmah\'tan gelen saf hikmet şimşeğini anlamlı bir evrensel tasarıma dönüştüren rahimdir. Olayların ardındaki ilahi hikmet bu katmanda okunur.'
  },
  {
    name: 'Atzilut',
    hebrewName: 'אֲצִילוּת',
    title: 'İlahi Sudûr ve Kudret Âlemi',
    naturalRuler: 'İlksel Hareket • Saf Zodyak',
    yhvhLetter: 'Yod (י)',
    soulLevel: 'Haya & Yehida (Birlik Özü)',
    element: 'Ateş (Yod - י)',
    sephirot: 'Keter, Hokmah, Binah (Üst İlahi Üçlü — Reshit ha-Galgalim)',
    description: 'Ayrılık bilincinin henüz başlamadığı, Ein Sof\'tan (Sonsuzluk) süzülen ilk saf ilahi sudûr ve birlik âlemidir. Tetragrammaton\'un başlangıç noktası olan Yod (י) harfinin bölünmez özünü taşır.',
    thothInfo: 'Keter–Hokmah & Haya Sırrı: Bu katmanda özne ile nesne ayrımı erir; bireysel irade, varoluşun bütününe hizmet eden saf ilahi iradeyle (Ratzon) tam bir birlik içinde titreşir.'
  }
];

const DOMICILE_SIGNS: Record<string, ZodiacSign[]> = {
  'Güneş': ['Aslan'],
  'Ay': ['Yengeç'],
  'Merkür': ['İkizler', 'Başak'],
  'Venüs': ['Boğa', 'Terazi'],
  'Mars': ['Koç', 'Akrep'],
  'Jüpiter': ['Yay', 'Balık'],
  'Satürn': ['Oğlak', 'Kova'],
};

const EXALTATION_SIGNS: Record<string, ZodiacSign> = {
  'Güneş': 'Koç',
  'Ay': 'Boğa',
  'Merkür': 'Başak',
  'Venüs': 'Balık',
  'Mars': 'Oğlak',
  'Jüpiter': 'Yengeç',
  'Satürn': 'Terazi',
};

export function getKabbalahAnalysis(dateStr: string, assiahChart?: NatalChartData) {
  if (!assiahChart || !assiahChart.planets || assiahChart.planets.length === 0) {
    return {
      primaryRuler: 'Güneş (Tiferet — Orta Sütun Kalbi)',
      shortcutLevel: 2,
      shortcutMessage:
        'Hayat Ağacında (Etz Hayyim) bilincin yükselişi, Malkuth\'tan (bedensel eylem) başlayarak Yesod (ruhsal hafıza) ve Tiferet (kalp merkezi) üzerinden üst sefirota uzanan Orta Sütun (Kav ha-Emtzai) dengesiyle gerçekleşir.',
      pillarBalance: {
        mercyPct: 33,
        middlePct: 34,
        severityPct: 33,
        dominantPillar: 'Orta Sütun (Kav ha-Emtzai — Bilinç ve Denge Ekseni)',
        bridgeTitle: 'Yesod – Tiferet Kalp Köprüsü',
      } as PillarBalance,
      worlds: KABBALAH_WORLDS,
    };
  }

  const ascSign = assiahChart.ascendant.sign;
  const ascRulerInfo = CLASSICAL_KABBALAH_RULERS[ascSign] || CLASSICAL_KABBALAH_RULERS['Koç'];
  const ascRulerPlacement = assiahChart.planets.find((p) => p.name === ascRulerInfo.planet);
  const sunPlacement = assiahChart.planets.find((p) => p.name === 'Güneş');
  const moonPlacement = assiahChart.planets.find((p) => p.name === 'Ay');

  // 1. Hayat Ağacı 3 Sütun (Sağ: Merhamet, Orta: Bilinç/Denge, Sol: Biçim/Disiplin) ağırlık hesabı
  let mercyRaw = 1.0;     // Hokmah (Uranüs), Hesed (Jüpiter), Netzach (Venüs)
  let severityRaw = 1.0;  // Binah (Satürn), Gevurah (Mars), Hod (Merkür)
  let middleRaw = 1.0;    // Keter (Neptün), Da'at (Plüton/KAD), Tiferet (Güneş), Yesod (Ay), Malkuth (ASC)

  for (const p of assiahChart.planets) {
    let w = 1.6;
    if (p.name === 'Güneş' || p.name === 'Ay') w = 2.6;
    else if (['Merkür', 'Venüs', 'Mars', 'Jüpiter', 'Satürn'].includes(p.name)) w = 2.1;
    else if (['Uranüs', 'Neptün', 'Plüton', 'Kuzey Ay Düğümü'].includes(p.name)) w = 1.3;
    else continue;

    if (p.name === ascRulerInfo.planet) w += 1.2;
    if (DOMICILE_SIGNS[p.name]?.includes(p.sign)) w += 1.1;
    if (EXALTATION_SIGNS[p.name] === p.sign) w += 0.9;
    if (p.house === 1 || p.house === 4 || p.house === 7 || p.house === 10) w += 0.9;
    else if (p.house === 2 || p.house === 5 || p.house === 8 || p.house === 11) w += 0.4;

    if (['Jüpiter', 'Venüs', 'Uranüs'].includes(p.name)) {
      mercyRaw += w;
    } else if (['Satürn', 'Mars', 'Merkür'].includes(p.name)) {
      severityRaw += w;
    } else if (['Güneş', 'Ay', 'Neptün', 'Plüton', 'Kuzey Ay Düğümü'].includes(p.name)) {
      middleRaw += w;
    }
  }

  // Malkuth kapısı (Yükselen) Orta Sütunun kök noktasıdır
  middleRaw += 1.4;

  const totalPillar = mercyRaw + middleRaw + severityRaw;
  const mercyPct = Math.round((mercyRaw / totalPillar) * 100);
  const severityPct = Math.round((severityRaw / totalPillar) * 100);
  const middlePct = 100 - mercyPct - severityPct;

  let dominantPillar = 'Orta Sütun (Kav ha-Emtzai — Bilinç ve Denge Ekseni)';
  let pillarGuidance =
    'Orta Sütun ağırlığınız; karşıt kutupları (merhamet ile disiplini) kalp ve yüksek farkındalık ekseninde uzlaştırma kapasitenizin güçlü olduğunu gösterir.';
  if (mercyPct > middlePct && mercyPct >= severityPct) {
    dominantPillar = 'Sağ Sütun (Kav ha-Yamin — Merhamet ve Genişleme Sütunu)';
    pillarGuidance =
      'Sağ Sütun (Hesed–Netzach) ağırlığınız; yaşamda cömertlik, ilham, sevgi ve genişleyici vizyonla akış kurduğunuzu, bu akışı Sol Sütunun sağlıklı sınırlarıyla (Gevurah–Binah) dengelediğinizde kalıcı meyve üreteceğinizi gösterir.';
  } else if (severityPct > middlePct && severityPct > mercyPct) {
    dominantPillar = 'Sol Sütun (Kav ha-Smol — Biçim, İdrak ve Disiplin Sütunu)';
    pillarGuidance =
      'Sol Sütun (Binah–Gevurah–Hod) ağırlığınız; keskin ayırt etme gücü, mimari disiplin ve sarsılmaz ruhsal irade taşıdığınızı, bu gücü Sağ Sütunun şefkatiyle (Hesed) yumuşattığınızda Orta Sütun dengesine yükseleceğinizi gösterir.';
  }

  // 2. 4 Âlem Kanal Rezonansı & Hayat Ağacı Köprü Tespiti (Haritadaki gerçek açı ve ev yerleşimlerinden)
  let assiahScore = 2.0;
  let yetzirahScore = 2.0;
  let beriyahScore = 2.0;
  let atzilutScore = 1.8;

  for (const p of assiahChart.planets) {
    if (!['Güneş', 'Ay', 'Merkür', 'Venüs', 'Mars', 'Jüpiter', 'Satürn', 'Uranüs', 'Neptün', 'Plüton'].includes(p.name)) {
      continue;
    }
    const isCore = p.name === 'Güneş' || p.name === 'Ay' || p.name === ascRulerInfo.planet;
    const mult = isCore ? 1.6 : 0.8;

    // Element & ev bazlı doğal âlem yoğunluğu
    if (['Boğa', 'Başak', 'Oğlak'].includes(p.sign) || [1, 2, 6, 10].includes(p.house)) {
      assiahScore += 0.9 * mult;
    }
    if (['Yengeç', 'Akrep', 'Balık'].includes(p.sign) || [4, 5, 7, 8].includes(p.house)) {
      yetzirahScore += 0.9 * mult;
    }
    if (['İkizler', 'Terazi', 'Kova'].includes(p.sign) || [3, 9, 11].includes(p.house)) {
      beriyahScore += 0.95 * mult;
    }
    if (['Koç', 'Aslan', 'Yay'].includes(p.sign) || [9, 12].includes(p.house)) {
      atzilutScore += 0.85 * mult;
    }
  }

  // Hayat Ağacı Sefirot Yolları (Haritadaki sıkı açılar <= 4.5°)
  let activeBridgeName = 'Malkuth – Yesod Tezahür Köprüsü';
  let bestBridgeOrb = 99;

  for (const asp of assiahChart.aspects || []) {
    if (asp.orb > 4.5) continue;
    const pair = [asp.planet1, asp.planet2];
    const hasSun = pair.includes('Güneş');
    const hasMoon = pair.includes('Ay');
    const hasAscRuler = pair.includes(ascRulerInfo.planet);
    const hasSupernal = pair.some((x) => ['Uranüs', 'Neptün', 'Plüton'].includes(x));
    const hasBriatic = pair.some((x) => ['Satürn', 'Jüpiter'].includes(x));
    const hasYetziratic = pair.some((x) => ['Ay', 'Venüs', 'Merkür'].includes(x));

    if ((hasSun || hasAscRuler) && hasSupernal) {
      atzilutScore += (5.0 - asp.orb) * 0.85;
      if (asp.orb < bestBridgeOrb) {
        bestBridgeOrb = asp.orb;
        activeBridgeName = 'Tiferet – Üst Üçlü (Da\'at / Hokmah / Keter) Birlik Köprüsü';
      }
    } else if ((hasSun || hasMoon || hasAscRuler) && hasBriatic) {
      beriyahScore += (5.0 - asp.orb) * 0.85;
      if (asp.orb < bestBridgeOrb) {
        bestBridgeOrb = asp.orb;
        activeBridgeName = pair.includes('Satürn')
          ? 'Tiferet – Binah Yüksek İdrak Köprüsü'
          : 'Tiferet – Hesed İlahi İnayet Köprüsü';
      }
    } else if (hasSun && hasMoon) {
      yetzirahScore += (5.0 - asp.orb) * 0.95;
      if (asp.orb < bestBridgeOrb) {
        bestBridgeOrb = asp.orb;
        activeBridgeName = 'Yesod – Tiferet Orta Sütun Kalp Köprüsü';
      }
    } else if ((hasMoon || hasAscRuler) && hasYetziratic) {
      yetzirahScore += (5.0 - asp.orb) * 0.65;
    }
  }

  const worldScores: Array<{ level: 1 | 2 | 3 | 4; score: number }> = [
    { level: 1, score: assiahScore },
    { level: 2, score: yetzirahScore },
    { level: 3, score: beriyahScore },
    { level: 4, score: atzilutScore },
  ];
  worldScores.sort((a, b) => b.score - a.score);
  const shortcutLevel = worldScores[0].level;

  const primaryRuler = `${ascRulerInfo.planet} (${ascRulerInfo.hebrewPlanet} • ${ascRulerInfo.sefirah})`;
  const ascRulerLoc = ascRulerPlacement
    ? `${ascRulerPlacement.sign} burcunda ve ${ascRulerPlacement.house}. evde`
    : `${ascSign} yükselen hattında`;
  const sunLoc = sunPlacement ? `Güneş: ${sunPlacement.sign}, ${sunPlacement.house}. Ev` : 'Güneş';
  const moonLoc = moonPlacement ? `Ay: ${moonPlacement.sign}, ${moonPlacement.house}. Ev` : 'Ay';

  const resonanceDescriptions: Record<1 | 2 | 3 | 4, string> = {
    1: `Haritanızda en güçlü çalışan doğal kanal **1. Âlem Assiah (Malkuth — Somut Tezahür ve Eylem)** hattıdır. Ruhsal ilhamı soyut fikirlerde bırakmayıp doğrudan yeryüzünde somut eserlere, düzene ve bedensel ustalığa indirme kapasitesi taşıyorsunuz.`,
    2: `Haritanızda en güçlü çalışan doğal kanal **2. Âlem Yetzirah (Zeir Anpin — Kalp ve Ruh Hafızası)** hattıdır. Yesod (${moonLoc}) ile Tiferet (${sunLoc}) arasındaki duygusal-sezgisel köprünüz son derece canlıdır; rüyalar, hissel sezgi ve kalp ahengi sizin üst bilince yükselme anahtarınızdır.`,
    3: `Haritanızda en güçlü çalışan doğal kanal **3. Âlem Beriyah (Neshamah — Yüksek İdrak ve Yaratım)** hattıdır. Tiferet (${sunLoc}) ile üst idrak sefirotu (Binah / Hesed) arasındaki zihinsel köprünüz açıktır; olayların ardındaki evrensel yasaları ve ilahi hikmeti kuşbakışı okuma yeteneği taşıyorsunuz.`,
    4: `Haritanızda en güçlü çalışan doğal kanal **4. Âlem Atzilut (Üst İlahi Üçlü — Saf İrade ve Birlik)** hattıdır. Güneş merkezli Tiferet bilinciniz (${sunLoc}) üst sefirot kanallarıyla doğrudan açı bağlantısındadır; egosal sınırları aşıp ani sezgisel bilgelik (Hokmah) ve birlik idrakiyle hareket etme potansiyeliniz yüksektir.`,
  };

  const shortcutMessage =
    `Yükseleniniz **${ascSign}** olduğu için Malkuth (1. Harita) Beden Elçiniz **${ascRulerInfo.planet}** (${ascRulerInfo.sefirah} — ${ascRulerInfo.sefirahMeaning}) gezegenidir ve doğum haritanızda **${ascRulerLoc}** konumlanmaktadır. ` +
    `Hayat Ağacı sütun dağılımınızda **${dominantPillar}** öne çıkıyor (Sağ Sütun %${mercyPct} • Orta Sütun %${middlePct} • Sol Sütun %${severityPct}); aktif sefirot hattınız ise **${activeBridgeName}** olarak çalışıyor. ` +
    `${resonanceDescriptions[shortcutLevel]} ${pillarGuidance}`;

  return {
    primaryRuler,
    shortcutLevel,
    shortcutMessage,
    pillarBalance: {
      mercyPct,
      middlePct,
      severityPct,
      dominantPillar,
      bridgeTitle: activeBridgeName,
    } as PillarBalance,
    worlds: KABBALAH_WORLDS,
  };
}

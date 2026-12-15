import moment from 'moment-timezone';
import { generateAstrologyChart, calculateDraconicChart } from './AstrologyEngine';
import { AstroCity, AstroPoint, NatalChartData } from './AstrologyConstants';
import { generateChart, CHANNELS, HumanDesignChart, CenterCode } from '@/utils/HumanDesignEngine';
import { calculateLifePath, calculateNameAnalysis, absoluteSingleDigit } from '@/utils/numerologyCalculator';
import { GATE_TITLES } from './AstroHumanDesignSynthesis';

export type SynastryContextType = 'romantic' | 'marriage' | 'partnership' | 'soul_bond';

export interface SynastryPersonInput {
  fullName: string;
  givenName?: string;
  surname?: string;
  birthDate: string; // YYYY-MM-DD
  birthTime: string; // HH:mm
  birthCity: AstroCity;
}

export interface SynastryCrossAspect {
  personAPlanet: string;
  personASign: string;
  personBPlanet: string;
  personBSign: string;
  aspectName: 'Kavuşum' | 'Üçgen' | 'Sekstil' | 'Karşıt' | 'Kare';
  angle: number;
  orb: number;
  nature: 'harmonious' | 'magnetic' | 'karmic' | 'challenging';
  category: 'soul_contract' | 'emotional_mental' | 'attraction' | 'draconic_soul';
  title: string;
  interpretation: string;
}

export interface SynastryHDConnection {
  channelId: number;
  gates: [number, number];
  gateNames: [string, string];
  centers: [string, string];
  connectionType: 'electromagnetic' | 'companionship' | 'compromise' | 'dominance';
  connectionLabel: string;
  ownerNote: string;
  interpretation: string;
}

export interface SynastryAnalysisResult {
  contextType: SynastryContextType;
  contextLabel: string;
  personA: {
    fullName: string;
    birthDate: string;
    birthTime: string;
    cityName: string;
    sunSign: string;
    moonSign: string;
    ascSign: string;
    draconicSunSign: string;
    hdType: string;
    hdProfile: string;
    hdAuthority: string;
    lifePath: number;
    destiny: number;
  };
  personB: {
    fullName: string;
    birthDate: string;
    birthTime: string;
    cityName: string;
    sunSign: string;
    moonSign: string;
    ascSign: string;
    draconicSunSign: string;
    hdType: string;
    hdProfile: string;
    hdAuthority: string;
    lifePath: number;
    destiny: number;
  };
  overallScore: number;
  contractArchetype: string;
  contractMotto: string;
  executiveSummary: string;
  pillarScores: {
    emotionalMental: number;
    magneticAttraction: number;
    karmicSoulContract: number;
    energeticMechanics: number;
  };
  astroSynastry: {
    elementHarmonySummary: string;
    houseOverlayHighlights: string[];
    keyAspects: SynastryCrossAspect[];
    karmicContractItems: SynastryCrossAspect[];
    draconicSoulBridges: SynastryCrossAspect[];
  };
  hdComposite: {
    compositeFormula: string;
    compositeFormulaMeaning: string;
    definedCentersCount: number;
    openCentersCount: number;
    typeAndAuthorityGuide: string;
    electromagneticCount: number;
    companionshipCount: number;
    compromiseCount: number;
    connections: SynastryHDConnection[];
  };
  numerologyHarmony: {
    lifePathSynergyTitle: string;
    lifePathSynergyText: string;
    chakraCompletionList: {
      chakraNumber: number;
      chakraName: string;
      providerName: string;
      receiverName: string;
      effect: string;
    }[];
    sharedStrongChakras: string[];
    jointMissingChakras: string[];
  };
  goldenRules: string[];
  shadowWarnings: string[];
}

const SIGN_ELEMENTS: Record<string, 'Ateş' | 'Toprak' | 'Hava' | 'Su'> = {
  Koç: 'Ateş', Aslan: 'Ateş', Yay: 'Ateş',
  Boğa: 'Toprak', Başak: 'Toprak', Oğlak: 'Toprak',
  İkizler: 'Hava', Terazi: 'Hava', Kova: 'Hava',
  Yengeç: 'Su', Akrep: 'Su', Balık: 'Su',
};

const CENTER_TR_NAMES: Record<string, string> = {
  Head: 'Taç (İlham) Merkezi',
  Ajna: 'Ajna (Zihin) Merkezi',
  Throat: 'Boğaz (İfade) Merkezi',
  G: 'G (Kimlik & Sevgi) Merkezi',
  Heart: 'Kalp / Ego (İrade) Merkezi',
  Sacral: 'Sakral (Yaşam Gücü) Merkezi',
  Root: 'Kök (Adrenalin) Merkezi',
  Spleen: 'Dalak (Sezgi & Güven) Merkezi',
  SolarPlexus: 'Solar Pleksus (Duygu) Merkezi',
};

const CHAKRA_NAMES: Record<number, string> = {
  1: '1. Kök Çakra (Güven & Aidiyet)',
  2: '2. Sakral Çakra (Üretim & Yakınlık)',
  3: '3. Solar Pleksus (İrade & Özgüven)',
  4: '4. Kalp Çakrası (Şefkat & Bağlılık)',
  5: '5. Boğaz Çakrası (İletişim & Dürüstlük)',
  6: '6. Üçüncü Göz (Vizyon & Sezgi)',
  7: '7. Taç Çakra (Ruhsal İdrak)',
  8: '8. Aura & Bereket Halkanız (Maddi Denge)',
  9: '9. Evrensel Bilinç & Hümanizm',
};

const CONTEXT_LABELS: Record<SynastryContextType, string> = {
  romantic: 'Romantik İlişki & Duygusal Bağ',
  marriage: 'Evlilik & Hayat Yoldaşlığı',
  partnership: 'İş Ortaklığı & Stratejik İttifak',
  soul_bond: 'Ruhsal Kontrat & Karmik Karşılaşma',
};

function mod360(x: number): number {
  return ((x % 360) + 360) % 360;
}

function angularSeparation(lon1: number, lon2: number): number {
  const diff = Math.abs(mod360(lon1) - mod360(lon2));
  return diff > 180 ? 360 - diff : diff;
}

function getHouseOverlay(pointLon: number, houses: AstroPoint[]): number {
  if (!houses || houses.length < 12) return 1;
  for (let i = 0; i < 12; i++) {
    const cusp = houses[i].longitude;
    const nextCusp = houses[(i + 1) % 12].longitude;
    const dist = mod360(nextCusp - cusp);
    const pos = mod360(pointLon - cusp);
    if (pos < dist) return i + 1;
  }
  return 1;
}

function detectCrossAspect(
  lon1: number,
  lon2: number,
  maxOrb = 5.5
): { aspectName: SynastryCrossAspect['aspectName']; angle: number; orb: number } | null {
  const sep = angularSeparation(lon1, lon2);
  const defs: { name: SynastryCrossAspect['aspectName']; angle: number; orbLimit: number }[] = [
    { name: 'Kavuşum', angle: 0, orbLimit: maxOrb },
    { name: 'Karşıt', angle: 180, orbLimit: maxOrb },
    { name: 'Üçgen', angle: 120, orbLimit: maxOrb },
    { name: 'Kare', angle: 90, orbLimit: maxOrb - 0.5 },
    { name: 'Sekstil', angle: 60, orbLimit: maxOrb - 1.0 },
  ];
  let best: { aspectName: SynastryCrossAspect['aspectName']; angle: number; orb: number } | null = null;
  for (const d of defs) {
    const o = Math.abs(sep - d.angle);
    if (o <= d.orbLimit && (!best || o < best.orb)) {
      best = { aspectName: d.name, angle: d.angle, orb: Number(o.toFixed(1)) };
    }
  }
  return best;
}

function buildInterAspectInterpretation(
  nameA: string,
  pA: string,
  nameB: string,
  pB: string,
  aspect: SynastryCrossAspect['aspectName']
): { title: string; nature: SynastryCrossAspect['nature']; category: SynastryCrossAspect['category']; text: string } {
  const pair = [pA, pB].sort().join('-');
  const isSoft = aspect === 'Üçgen' || aspect === 'Sekstil';
  const isConj = aspect === 'Kavuşum';
  const isOpp = aspect === 'Karşıt';

  // Karmic / Nodal / Saturn / Chiron contacts
  if (pA.includes('Düğümü') || pB.includes('Düğümü')) {
    const nodeOwner = pA.includes('Düğümü') ? nameA : nameB;
    const planetOwner = pA.includes('Düğümü') ? nameB : nameA;
    const nodeType = (pA.includes('Düğümü') ? pA : pB).includes('Kuzey') ? 'Kuzey Ay Düğümü' : 'Güney Ay Düğümü';
    const otherPlanet = pA.includes('Düğümü') ? pB : pA;

    if (nodeType === 'Güney Ay Düğümü') {
      return {
        title: `Geçmiş Yaşam & Derin Aşinalık Mührü (${otherPlanet} – GAD ${aspect})`,
        nature: 'karmic',
        category: 'soul_contract',
        text: `${planetOwner}'ın ${otherPlanet} enerjisi, ${nodeOwner}'ın Güney Ay Düğümü ile temas ediyor. İlk karşılaşmada "yıllardır birbirimizi tanıyoruz" hissi uyandıran kadim bir ruhsal hafıza bağıdır; ancak eski alışkanlıklara saplanıp kalmamak için ilişkiyi bilinçle geleceğe taşımak gerekir.`,
      };
    }
    return {
      title: `Ortak Tekamül Pusulası (${otherPlanet} – KAD ${aspect})`,
      nature: isSoft || isConj ? 'harmonious' : 'karmic',
      category: 'soul_contract',
      text: `${planetOwner}'ın ${otherPlanet} arketipi, ${nodeOwner}'ın Kuzey Ay Düğümünü uyandırıyor. Bu temas tesadüfi değildir; ${planetOwner}, ${nodeOwner}'ın bu yaşamdaki asıl potansiyeline yürümesini hızlandıran bir tekamül katalizörü görevi görür.`,
    };
  }

  if (pA === 'Satürn' || pB === 'Satürn') {
    const satOwner = pA === 'Satürn' ? nameA : nameB;
    const otherOwner = pA === 'Satürn' ? nameB : nameA;
    const otherP = pA === 'Satürn' ? pB : pA;
    if (isSoft || isConj) {
      return {
        title: `Zamanla Güçlenen Sadakat & Yapı Kontratı (Satürn – ${otherP} ${aspect})`,
        nature: 'karmic',
        category: 'soul_contract',
        text: `${satOwner}'ın Satürn'ü, ${otherOwner}'ın ${otherP} noktasını sağlam bir çatı altına alıyor. Geçici bir hevesten öte, sorumluluk almaya, zor günlerde omuz omuza durmaya ve uzun ömürlü bir temel kurmaya elverişli "çimento" açısıdır.`,
      };
    }
    return {
      title: `Olgunlaşma & Sınır Sınavı (Satürn – ${otherP} ${aspect})`,
      nature: 'challenging',
      category: 'soul_contract',
      text: `${satOwner}'ın kural koyucu Satürn enerjisi, ${otherOwner}'ın ${otherP} alanında zaman zaman eleştiri veya mesafe hissi doğurabilir. Korkuyla kontrol etmek yerine karşılıklı saygı ve sabır geliştirildiğinde en öğretici karmik bağlardan birine dönüşür.`,
    };
  }

  // Sun - Moon / Moon - Moon / Mercury
  if (pair === 'Ay-Güneş') {
    return {
      title: `Yin & Yang Ruhsal Tamamlanma (${pA} – ${pB} ${aspect})`,
      nature: isSoft || isConj || isOpp ? 'harmonious' : 'challenging',
      category: 'emotional_mental',
      text: isSoft || isConj
        ? `Klasik sinastrinin en güçlü ev ve yuva uyumudur. Birinizin bilinçli iradesi (Güneş) diğerinizin duygusal güven ihtiyacını (Ay) doğal bir akışla besler.`
        : isOpp
        ? `Dolunay kutupluluğu taşır: Birbirinizde eksik olanı tamamlayan güçlü bir ayna çekimi vardır; inatlaşma yerine denge seçildiğinde sarsılmaz bir bütünlük kurar.`
        : `Farklı yaşam ritimleri ve duygusal tepkiler ilk başta sürtünme yaratabilir; ancak birbirinizin hassasiyet alanına alan tanıdığınızda güçlü bir büyüme dinamiği üretir.`,
    };
  }

  if (pair === 'Ay-Ay') {
    return {
      title: `Duygusal İklim & Ev Huzuru (Ay – Ay ${aspect})`,
      nature: isSoft || isConj ? 'harmonious' : 'challenging',
      category: 'emotional_mental',
      text: isSoft || isConj
        ? `Aynı çatı altında dinlenme, kriz anında sakinleşme ve şefkat gösterme biçimleriniz kendiliğinden uyumludur; kelimelere gerek kalmadan birbirinizin ruh halini hissedersiniz.`
        : `Stres anında biriniz konuşarak açılmak isterken diğeriniz kabuğuna çekilmek isteyebilir; duygusal ihtiyaçları açıkça ifade etmek yanlış anlaşılmaları sıfırlar.`,
    };
  }

  // Venus - Mars / Venus - Sun / Venus - Venus
  if (pair === 'Mars-Venüs' || pair === 'Güneş-Venüs' || pair === 'Venüs-Yükselen' || pair === 'Mars-Yükselen') {
    return {
      title: `Manyetik Çekim & Kimya Kıvılcımı (${pA} – ${pB} ${aspect})`,
      nature: 'magnetic',
      category: 'attraction',
      text: isSoft || isConj
        ? `Aralarında hem zarif bir beğeni hem de canlı bir fiziksel/enerjetik çekim kuran doğal uyum açısıdır. İlişkinin romantizmini ve canlılığını yıllar geçse de taze tutar.`
        : `Yüksek voltajlı ve tutkulu bir çekim üretir; bu güçlü kıvılcımın kıskançlık veya sabırsız tartışmaya dönmemesi için enerjiyi ortak üretim ve paylaşıma yönlendirmek harikalar yaratır.`,
    };
  }

  if (pA === 'Merkür' || pB === 'Merkür') {
    return {
      title: `Zihinsel Diyalog & Karar Dili (${pA} – ${pB} ${aspect})`,
      nature: isSoft || isConj ? 'harmonious' : 'challenging',
      category: 'emotional_mental',
      text: isSoft || isConj
        ? `Saatlerce sıkılmadan sohbet edebilme, ortak projeler üretme ve sorunları konuşarak çözebilme hediyesi verir.`
        : `Olayları yorumlama ve tartışma üslubunuz farklı frekanslarda çalışabilir; haklı çıkmaya çalışmak yerine "sen bunu nasıl duydun?" sorusunu sormak kilit açıcıdır.`,
    };
  }

  return {
    title: `${pA} – ${pB} (${aspect} • ${isSoft || isConj ? 'Destekleyici Akış' : 'Dinamik Dönüşüm'})`,
    nature: isSoft || isConj ? 'harmonious' : 'challenging',
    category: pA === 'Plüton' || pB === 'Plüton' ? 'soul_contract' : 'emotional_mental',
    text: isSoft || isConj
      ? `${nameA}'ın ${pA} prensibi ile ${nameB}'ın ${pB} alanı birbirini zahmetsizce güçlendiriyor ve karşılıklı güveni büyütüyor.`
      : `${nameA}'ın ${pA} enerjisi ile ${nameB}'ın ${pB} noktası arasında birbirini konfor alanından çıkaran, farkındalıkla yönetildiğinde derin dönüşüm sağlayan güçlü bir dinamik var.`,
  };
}

export class SynastryEngine {
  public static async analyze(
    personAInput: SynastryPersonInput,
    personBInput: SynastryPersonInput,
    contextType: SynastryContextType = 'romantic'
  ): Promise<SynastryAnalysisResult> {
    const dateA = moment
      .tz(`${personAInput.birthDate} ${personAInput.birthTime || '12:00'}`, personAInput.birthCity.tz || 'Europe/Istanbul')
      .toDate();
    const dateB = moment
      .tz(`${personBInput.birthDate} ${personBInput.birthTime || '12:00'}`, personBInput.birthCity.tz || 'Europe/Istanbul')
      .toDate();

    const [chartA, chartB] = await Promise.all([
      generateAstrologyChart(dateA, personAInput.birthCity),
      generateAstrologyChart(dateB, personBInput.birthCity),
    ]);

    const draconicA = calculateDraconicChart(chartA);
    const draconicB = calculateDraconicChart(chartB);

    const hdA: HumanDesignChart = generateChart(dateA);
    const hdB: HumanDesignChart = generateChart(dateB);

    const lpA = calculateLifePath(personAInput.birthDate);
    const lpB = calculateLifePath(personBInput.birthDate);
    const nameA = calculateNameAnalysis(
      personAInput.givenName || personAInput.fullName,
      lpA.number,
      personAInput.surname
    );
    const nameB = calculateNameAnalysis(
      personBInput.givenName || personBInput.fullName,
      lpB.number,
      personBInput.surname
    );

    const getPt = (c: NatalChartData, n: string): AstroPoint =>
      c.planets.find((p) => p.name === n) || c.ascendant;

    const sunA = getPt(chartA, 'Güneş');
    const moonA = getPt(chartA, 'Ay');
    const sunB = getPt(chartB, 'Güneş');
    const moonB = getPt(chartB, 'Ay');
    const drSunA = getPt(draconicA, 'Güneş');
    const drSunB = getPt(draconicB, 'Güneş');

    const firstA = nameA.givenNames || personAInput.fullName.trim().split(/\s+/)[0] || '1. Kişi';
    const firstB = nameB.givenNames || personBInput.fullName.trim().split(/\s+/)[0] || '2. Kişi';

    // 1. ASTROLOGICAL & KARMIC CROSS-ASPECTS
    const coreNames = ['Güneş', 'Ay', 'Merkür', 'Venüs', 'Mars', 'Jüpiter', 'Satürn', 'Plüton', 'Kuzey Ay Düğümü', 'Güney Ay Düğümü'];
    const ptsA: AstroPoint[] = [
      ...chartA.planets.filter((p) => coreNames.includes(p.name)),
      { ...chartA.ascendant, name: 'Yükselen' },
    ];
    const ptsB: AstroPoint[] = [
      ...chartB.planets.filter((p) => coreNames.includes(p.name)),
      { ...chartB.ascendant, name: 'Yükselen' },
    ];

    const allCrossAspects: SynastryCrossAspect[] = [];
    for (const pA of ptsA) {
      for (const pB of ptsB) {
        if (pA.name.includes('Düğümü') && pB.name.includes('Düğümü')) continue;
        const hit = detectCrossAspect(pA.longitude, pB.longitude, 5.2);
        if (!hit) continue;
        const interp = buildInterAspectInterpretation(firstA, pA.name, firstB, pB.name, hit.aspectName);
        allCrossAspects.push({
          personAPlanet: pA.name,
          personASign: pA.sign,
          personBPlanet: pB.name,
          personBSign: pB.sign,
          aspectName: hit.aspectName,
          angle: hit.angle,
          orb: hit.orb,
          nature: interp.nature,
          category: interp.category,
          title: interp.title,
          interpretation: interp.text,
        });
      }
    }

    allCrossAspects.sort((a, b) => a.orb - b.orb);
    const karmicContractItems = allCrossAspects
      .filter((a) => a.category === 'soul_contract')
      .slice(0, 5);
    const keyAspects = allCrossAspects
      .filter((a) => a.category !== 'soul_contract')
      .slice(0, 7);

    // Draconic (Soul Chart) -> Tropical (Body Chart) Bridges
    const draconicSoulBridges: SynastryCrossAspect[] = [];
    const drTargets = ['Güneş', 'Ay', 'Venüs'];
    for (const targetName of drTargets) {
      const drPtA = draconicA.planets.find((p) => p.name === targetName);
      if (drPtA) {
        for (const trB of [sunB, moonB, { ...chartB.ascendant, name: 'Yükselen' }]) {
          const hit = detectCrossAspect(drPtA.longitude, trB.longitude, 4.5);
          if (hit && (hit.aspectName === 'Kavuşum' || hit.aspectName === 'Üçgen' || hit.aspectName === 'Karşıt')) {
            draconicSoulBridges.push({
              personAPlanet: `Drakonik ${targetName}`,
              personASign: drPtA.sign,
              personBPlanet: trB.name,
              personBSign: trB.sign,
              aspectName: hit.aspectName,
              angle: hit.angle,
              orb: hit.orb,
              nature: 'karmic',
              category: 'draconic_soul',
              title: `${firstA}'ın Ruh ${targetName}'i ↔ ${firstB}'ın ${trB.name} Noktası (${hit.aspectName})`,
              interpretation: `${firstA}'ın Drakonik (öz ruh) haritasındaki ${targetName} derecesi, ${firstB}'ın fiziksel doğum haritasındaki ${trB.name} derecesine doğrudan dokunuyor. Bu temas, iki ruhun birbirini maskelerin ötesinde tanıdığını gösteren nadir bir yüksek benlik köprüsüdür.`,
            });
          }
        }
      }
      const drPtB = draconicB.planets.find((p) => p.name === targetName);
      if (drPtB) {
        for (const trA of [sunA, moonA, { ...chartA.ascendant, name: 'Yükselen' }]) {
          const hit = detectCrossAspect(drPtB.longitude, trA.longitude, 4.5);
          if (hit && (hit.aspectName === 'Kavuşum' || hit.aspectName === 'Üçgen' || hit.aspectName === 'Karşıt')) {
            draconicSoulBridges.push({
              personAPlanet: trA.name,
              personASign: trA.sign,
              personBPlanet: `Drakonik ${targetName}`,
              personBSign: drPtB.sign,
              aspectName: hit.aspectName,
              angle: hit.angle,
              orb: hit.orb,
              nature: 'karmic',
              category: 'draconic_soul',
              title: `${firstB}'ın Ruh ${targetName}'i ↔ ${firstA}'ın ${trA.name} Noktası (${hit.aspectName})`,
              interpretation: `${firstB}'ın Drakonik ruh katmanındaki ${targetName} frekansı, ${firstA}'ın ${trA.name} noktasını aydınlatıyor; aranızdaki bağ yalnızca gündelik uyum değil derin bir ruhsal hatırlayış taşıyor.`,
            });
          }
        }
      }
    }

    // House Overlays (7th, 5th, 8th, 4th, 1st, 10th)
    const houseOverlayHighlights: string[] = [];
    const sunBInA = getHouseOverlay(sunB.longitude, chartA.houses);
    const moonBInA = getHouseOverlay(moonB.longitude, chartA.houses);
    const sunAInB = getHouseOverlay(sunA.longitude, chartB.houses);
    const moonAInB = getHouseOverlay(moonA.longitude, chartB.houses);

    const houseMeanings: Record<number, string> = {
      1: 'kimlik, özgüven ve fiziksel çekim alanını (1. Ev)',
      2: 'öz-değer, güven ve maddi bereket kapısını (2. Ev)',
      3: 'zihinsel merak, sohbet ve yakın iletişim kanalını (3. Ev)',
      4: 'yuva, köklenme ve duygusal mahremiyet kalbini (4. Ev)',
      5: 'neşe, aşk, yaratıcılık ve kalp coşkusu alanını (5. Ev)',
      6: 'gündelik yaşam düzeni, hizmet ve şifa ritmini (6. Ev)',
      7: 'evlilik, açık ortaklık ve ayna bilinci tahtını (7. Ev)',
      8: 'derin simyasal dönüşüm, tutku ve ruhsal sırlar alanını (8. Ev)',
      9: 'ortak vizyon, bilgelik ve ufuk genişletme yolculuğunu (9. Ev)',
      10: 'toplumsal duruş, kariyer ve ortak kader inşasını (10. Ev)',
      11: 'dostluk, ortak idealler ve gelecek hayallerini (11. Ev)',
      12: 'koşulsuz şefkat, rüyalar ve bilinçdışı telepatik bağı (12. Ev)',
    };

    houseOverlayHighlights.push(
      `${firstB}'ın Güneşi, ${firstA}'ın haritasında ${houseMeanings[sunBInA] || '1. Evi'} aydınlatıyor.`
    );
    houseOverlayHighlights.push(
      `${firstA}'ın Güneşi, ${firstB}'ın haritasında ${houseMeanings[sunAInB] || '1. Evi'} canlandırıyor.`
    );
    houseOverlayHighlights.push(
      `Duygusal düzlemde ${firstB}'ın Ay'ı ${firstA}'ın ${houseMeanings[moonBInA]} beslerken; ${firstA}'ın Ay'ı ${firstB}'ın ${houseMeanings[moonAInB]} dokunuyor.`
    );

    const elSunA = SIGN_ELEMENTS[sunA.sign] || 'Ateş';
    const elSunB = SIGN_ELEMENTS[sunB.sign] || 'Ateş';
    const elMoonA = SIGN_ELEMENTS[moonA.sign] || 'Su';
    const elMoonB = SIGN_ELEMENTS[moonB.sign] || 'Su';
    const compatibleElements = (e1: string, e2: string) =>
      e1 === e2 ||
      (e1 === 'Ateş' && e2 === 'Hava') ||
      (e1 === 'Hava' && e2 === 'Ateş') ||
      (e1 === 'Toprak' && e2 === 'Su') ||
      (e1 === 'Su' && e2 === 'Toprak');

    const elementHarmonySummary = compatibleElements(elSunA, elSunB)
      ? `Öz elementleriniz (${firstA}: ${sunA.sign}/${elSunA} • ${firstB}: ${sunB.sign}/${elSunB}) doğal akış ve besleyici uyum içinde; duygusal tepkileriniz (${elMoonA} & ${elMoonB}) birbirini anlamayı kolaylaştırıyor.`
      : `Öz elementleriniz (${firstA}: ${sunA.sign}/${elSunA} • ${firstB}: ${sunB.sign}/${elSunB}) birbirinde olmayan nitelikleri tamamlayan öğretici bir kutupluluk taşıyor; farklı bakış açılarınız birleştiğinde kör noktaları ortadan kaldırır.`;

    // 2. HUMAN DESIGN COMPOSITE MECHANICS
    const gatesA = new Set<number>(hdA.activeGates);
    const gatesB = new Set<number>(hdB.activeGates);
    const hdConnections: SynastryHDConnection[] = [];
    const compositeDefinedCenters = new Set<string>([...hdA.definedCenters, ...hdB.definedCenters]);

    let electromagneticCount = 0;
    let companionshipCount = 0;
    let compromiseCount = 0;

    for (const ch of CHANNELS) {
      const [g1, g2] = ch.gates as [number, number];
      const aHas1 = gatesA.has(g1);
      const aHas2 = gatesA.has(g2);
      const bHas1 = gatesB.has(g1);
      const bHas2 = gatesB.has(g2);
      const aFull = aHas1 && aHas2;
      const bFull = bHas1 && bHas2;

      const rawG1 = GATE_TITLES[g1];
      const rawG2 = GATE_TITLES[g2];
      const g1Title = (typeof rawG1 === 'string' ? rawG1 : rawG1?.title) || `${g1}. Kapı`;
      const g2Title = (typeof rawG2 === 'string' ? rawG2 : rawG2?.title) || `${g2}. Kapı`;
      const cNames: [string, string] = [
        CENTER_TR_NAMES[ch.centers[0]] || ch.centers[0],
        CENTER_TR_NAMES[ch.centers[1]] || ch.centers[1],
      ];

      if (aFull && bFull) {
        companionshipCount++;
        compositeDefinedCenters.add(ch.centers[0]);
        compositeDefinedCenters.add(ch.centers[1]);
        hdConnections.push({
          channelId: ch.id,
          gates: [g1, g2],
          gateNames: [g1Title, g2Title],
          centers: cNames,
          connectionType: 'companionship',
          connectionLabel: 'Yoldaşlık Kanalı (Ortak Zemin)',
          ownerNote: `İkinizde de ${g1}–${g2} tam kanalı aktif`,
          interpretation: `Sarsılmaz bir ortak dil ve doğal anlaşma alanıdır. Bu konuda birbirinizi hiç yormadan, aynı frekanstan anlarsınız.`,
        });
      } else if ((aHas1 && !aHas2 && !bHas1 && bHas2) || (!aHas1 && aHas2 && bHas1 && !bHas2)) {
        electromagneticCount++;
        compositeDefinedCenters.add(ch.centers[0]);
        compositeDefinedCenters.add(ch.centers[1]);
        const aGate = aHas1 ? g1 : g2;
        const bGate = aHas1 ? g2 : g1;
        hdConnections.push({
          channelId: ch.id,
          gates: [g1, g2],
          gateNames: [g1Title, g2Title],
          centers: cNames,
          connectionType: 'electromagnetic',
          connectionLabel: 'Elektromanyetik Çekim (Kıvılcım)',
          ownerNote: `${firstA}: ${aGate}. Kapı ⚡ ${firstB}: ${bGate}. Kapı`,
          interpretation: `Yan yana geldiğinizde iki yarım devrenin birleşip ışığı yakmasıdır! Yüksek çekim, heyecan ve yaratıcı tamamlanma üretir; zaman zaman "aç-kapa" gerilimi yaşansa da ilişkinin manyetik kalbidir.`,
        });
      } else if ((aFull && (bHas1 || bHas2)) || (bFull && (aHas1 || aHas2))) {
        compromiseCount++;
        compositeDefinedCenters.add(ch.centers[0]);
        compositeDefinedCenters.add(ch.centers[1]);
        const fullOwner = aFull ? firstA : firstB;
        const halfOwner = aFull ? firstB : firstA;
        const sharedGate = aFull ? (bHas1 ? g1 : g2) : (aHas1 ? g1 : g2);
        hdConnections.push({
          channelId: ch.id,
          gates: [g1, g2],
          gateNames: [g1Title, g2Title],
          centers: cNames,
          connectionType: 'compromise',
          connectionLabel: 'Uzlaşma Kanalı (Farkındalık Alanı)',
          ownerNote: `${fullOwner} tam kanala (${g1}–${g2}), ${halfOwner} ${sharedGate}. Kapıya sahip`,
          interpretation: `Bu temada doğal işleyiş ${fullOwner}'ın ritmiyle akar. ${halfOwner} bu alanda diğerini değiştirmeye çalışmak yerine bu doğal mekaniği kabul ettiğinde gereksiz kırgınlıklar tamamen ortadan kalkar.`,
        });
      } else if ((aFull && !bHas1 && !bHas2) || (bFull && !aHas1 && !aHas2)) {
        compositeDefinedCenters.add(ch.centers[0]);
        compositeDefinedCenters.add(ch.centers[1]);
        const fullOwner = aFull ? firstA : firstB;
        hdConnections.push({
          channelId: ch.id,
          gates: [g1, g2],
          gateNames: [g1Title, g2Title],
          centers: cNames,
          connectionType: 'dominance',
          connectionLabel: 'Rehberlik / Baskınlık Kanalı',
          ownerNote: `${fullOwner} bu kanalı (${g1}–${g2}) ilişkiye doğal liderlik olarak taşır`,
          interpretation: `Diğer tarafın açık olduğu bir alanda net ve tutarlı bir rehberlik sunar; hayranlık ve güven uyandıran tamamlayıcı bir özelliktir.`,
        });
      }
    }

    const definedCount = Math.min(9, compositeDefinedCenters.size);
    const openCount = 9 - definedCount;
    const compositeFormula = `${definedCount} Tanımlı – ${openCount} Açık Merkez`;
    const formulaMap: Record<number, string> = {
      9: '9–0 Birleşimi ("Tam Kilitlenme"): Yan yana geldiğinizde dış dünyaya ihtiyaç duymayan tam kapalı bir evren kurarsınız. Birbirinize nefes alacak bireysel özgürlük alanı bırakmak ilişkinin altın anahtarıdır.',
      8: '8–1 Birleşimi ("Keşif ve Neşe Ortaklığı"): Hem çok güçlü bir iç bütünlüğünüz hem de dünyaya açılan tek bir ortak keşif pencereniz vardır; birlikte büyümek ve keyif almak için en dengeli ilişki formüllerindendir.',
      7: '7–2 Birleşimi ("Birlikte İnşa ve Gelişim"): İlişkiniz canlı, öğretici ve birlikte somut eserler/çözümler üretmeye odaklıdır; dış dünyadan beslenip kendi merkezinizde sentezlersiniz.',
      6: '6–3 Birleşimi ("Özgür ve Esnek Akış"): Birbirinizi boğmayan, sosyal çevrelere ve yeni deneyimlere açık, ferah bir enerji alanı oluşturursunuz.',
    };
    const compositeFormulaMeaning =
      formulaMap[definedCount] ||
      `${definedCount}–${openCount} Birleşimi ("Ferah ve Sezgisel Alan"): Birbirinizin alanını daraltmayan, empati ve açıklık üzerinden derinleşen esnek bir enerji ortaklığı kuruyorsunuz.`;

    const typeAndAuthorityGuide = `${firstA} (${hdA.type} • ${hdA.authority}) ile ${firstB} (${hdB.type} • ${hdB.authority}) bir araya geldiğinde: Ortak kararları aceleyle zihinden almak yerine, ${firstA}'ın "${hdA.strategy}" stratejisine ve ${firstB}'ın "${hdB.strategy}" ritmine saygı duyulduğunda sürtünme yerini zahmetsiz uyuma bırakır.`;

    // 3. NUMEROLOGY & 9-CHAKRA COMPLETION
    const chakraCompletionList: SynastryAnalysisResult['numerologyHarmony']['chakraCompletionList'] = [];
    const sharedStrongChakras: string[] = [];
    const jointMissingChakras: string[] = [];

    for (let i = 0; i < 9; i++) {
      const cNum = i + 1;
      const countA = nameA.chakraMatrix[i] || 0;
      const countB = nameB.chakraMatrix[i] || 0;
      if (countA === 0 && countB > 0) {
        chakraCompletionList.push({
          chakraNumber: cNum,
          chakraName: CHAKRA_NAMES[cNum],
          providerName: firstB,
          receiverName: firstA,
          effect: `${firstA}'ın doğum isminde boş kalan ${CHAKRA_NAMES[cNum]} frekansını, ${firstB} kendi ses ve harf titreşimiyle doğal olarak tamamlıyor.`,
        });
      } else if (countB === 0 && countA > 0) {
        chakraCompletionList.push({
          chakraNumber: cNum,
          chakraName: CHAKRA_NAMES[cNum],
          providerName: firstA,
          receiverName: firstB,
          effect: `${firstB}'ın isminde eksik olan ${CHAKRA_NAMES[cNum]} enerjisini, ${firstA} kendi doğal varlığıyla dengeliyor.`,
        });
      } else if (countA >= 2 && countB >= 2) {
        sharedStrongChakras.push(CHAKRA_NAMES[cNum]);
      } else if (countA === 0 && countB === 0) {
        jointMissingChakras.push(CHAKRA_NAMES[cNum]);
      }
    }

    const baseLpA = absoluteSingleDigit(lpA.number);
    const baseLpB = absoluteSingleDigit(lpB.number);
    const lpDiff = Math.abs(baseLpA - baseLpB);
    const isNaturalTriad =
      [1, 5, 7].includes(baseLpA) && [1, 5, 7].includes(baseLpB) ||
      [2, 4, 8].includes(baseLpA) && [2, 4, 8].includes(baseLpB) ||
      [3, 6, 9].includes(baseLpA) && [3, 6, 9].includes(baseLpB);

    const lifePathSynergyTitle = isNaturalTriad
      ? `Doğal Rezonans Üçgeni (Yaşam Yolu ${lpA.number} & ${lpB.number})`
      : lpDiff === 0
      ? `Ayna Kader Yolu (Yaşam Yolu ${lpA.number} & ${lpB.number})`
      : `Tamamlayıcı Kader Kontratı (Yaşam Yolu ${lpA.number} & ${lpB.number})`;

    const lifePathSynergyText = isNaturalTriad
      ? `Yaşam yolu sayılarınız (${lpA.number} ve ${lpB.number}) Pisagor numerolojisinde aynı frekans ailesine aittir; hayata bakışınız, değer yargılarınız ve büyüme hızınız doğal bir ahenk taşır.`
      : `Yaşam yolu sayılarınız (${lpA.number} ve ${lpB.number}) birbirinize farklı yetenek pencereleri açıyor. İsim matrisleriniz birleştiğinde toplam ${chakraCompletionList.length} eksik çakra halkası karşılıklı olarak tamamlanıyor.`;

    // 4. SCORING & CONTRACT ARCHETYPE
    const harmoniousAstro = allCrossAspects.filter((a) => a.nature === 'harmonious' || a.nature === 'magnetic').length;
    const karmicAstro = karmicContractItems.length + draconicSoulBridges.length;

    const emotionalMental = Math.min(98, Math.max(62, 68 + (compatibleElements(elSunA, elSunB) ? 10 : 3) + (compatibleElements(elMoonA, elMoonB) ? 10 : 3) + Math.min(8, harmoniousAstro * 2)));
    const magneticAttraction = Math.min(98, Math.max(64, 66 + electromagneticCount * 6 + allCrossAspects.filter((a) => a.category === 'attraction').length * 5));
    const karmicSoulContract = Math.min(99, Math.max(65, 68 + karmicAstro * 6 + draconicSoulBridges.length * 4));
    const energeticMechanics = Math.min(98, Math.max(64, 67 + companionshipCount * 5 + electromagneticCount * 4 + chakraCompletionList.length * 3));
    const overallScore = Math.round((emotionalMental + magneticAttraction + karmicSoulContract + energeticMechanics) / 4);

    let contractArchetype = 'Tamamlayıcı Simya & Bilinç Ortaklığı';
    let contractMotto = 'İki farklı frekansın birbirinin eksik halkasını altın oranla tamamladığı uyanış bağı.';
    if (draconicSoulBridges.length > 0 && karmicContractItems.length >= 2) {
      contractArchetype = 'Kadim Ruhsal Kontrat & Tekamül Aynası';
      contractMotto = 'Zamanın ötesinden taşınan tanıdıklık, yüksek ruhsal hatırlayış ve ortak kader yürüyüşü.';
    } else if (electromagneticCount >= 3 || magneticAttraction >= 86) {
      contractArchetype = 'Elektromanyetik Kıvılcım & Yaratıcı Ateş';
      contractMotto = 'Yan yana geldiğinde üçüncü bir enerji alanı doğuran yüksek çekim ve dönüşüm gücü.';
    } else if (companionshipCount >= 2 || emotionalMental >= 85) {
      contractArchetype = 'Kutsal Liman & Sarsılmaz Yoldaşlık';
      contractMotto = 'Fırtınalarda dahi birbirine güven, huzur ve doğal anlayış sunan köklü yaşam ortaklığı.';
    }

    const executiveSummary = `${firstA} ile ${firstB} arasındaki ${CONTEXT_LABELS[contextType]} incelendiğinde, **${contractArchetype}** dokusu öne çıkıyor. Astrolojik düzlemde ${karmicContractItems.length} karmik düğüm/Satürn teması${draconicSoulBridges.length > 0 ? ` ve ${draconicSoulBridges.length} Drakonik (öz ruh) köprüsü` : ''}, Human Design birleşik haritasında **${compositeFormula}** (${electromagneticCount} elektromanyetik çekim, ${companionshipCount} yoldaşlık kanalı) ve Numerolojik isim rezonansında **${chakraCompletionList.length} karşılıklı çakra tamamlaması** tespit edildi.`;

    const goldenRules: string[] = [
      `Karar Ritmi: Önemli ortak kararlarda ${firstA}'ın (${hdA.authority}) ve ${firstB}'ın (${hdB.authority}) içsel onay süresine saygı duyun; acele baskı yerine doğru zamanlamayı bekleyin.`,
      definedCount >= 8
        ? `Nefes Alanı: Birleşik auranız çok güçlü (${compositeFormula}); haftada birkaç saat bireysel hobi ve yalnız kalma alanı tanımak aranızdaki manyetik çekimi daima taze tutar.`
        : `Ortak Merkezlenme: Birleşik haritanızda açık kalan enerji merkezleri nedeniyle kalabalık ve gergin ortamlardan sonra baş başa sakinleşmek aranızdaki uyumu korur.`,
      chakraCompletionList.length > 0
        ? `Şifa Tamamlaması: ${chakraCompletionList[0].effect}`
        : `Ortak Güç: İkinizin de güçlü olduğu enerji merkezlerini ortak bir hedef ve üretim vizyonuna yönlendirin.`,
    ];

    const shadowWarnings: string[] = [
      compromiseCount > 0
        ? `Human Design Uzlaşma Noktası: Aranızdaki ${compromiseCount} uzlaşma kanalında birbirinizi kendi kalıbınıza sokmaya çalışmak yerine görev paylaşımı yapın.`
        : `Beklenti Tuzağı: Söylenmeden anlaşılmasını beklemek yerine duygusal ihtiyaçları suçlamadan, yalın bir dille paylaşın.`,
      jointMissingChakras.length > 0
        ? `Ortak Kör Nokta: İkinizin de isim matrisinde boş kalan ${jointMissingChakras[0]} temasında dışarıdan bilinçli pratik ve farkındalık desteği katın.`
        : `Güç Savaşı Uyarısı: Zorlayıcı kare/karşıt açılar tetiklendiğinde "kim haklı?" tartışması yerine "ilişkimizi ne korur?" sorusuna dönün.`,
    ];

    return {
      contextType,
      contextLabel: CONTEXT_LABELS[contextType],
      personA: {
        fullName: nameA.fullCombined || personAInput.fullName,
        birthDate: personAInput.birthDate,
        birthTime: personAInput.birthTime || '12:00',
        cityName: personAInput.birthCity.name,
        sunSign: sunA.sign,
        moonSign: moonA.sign,
        ascSign: chartA.ascendant.sign,
        draconicSunSign: drSunA.sign,
        hdType: hdA.type,
        hdProfile: hdA.profile,
        hdAuthority: hdA.authority,
        lifePath: lpA.number,
        destiny: nameA.destiny,
      },
      personB: {
        fullName: nameB.fullCombined || personBInput.fullName,
        birthDate: personBInput.birthDate,
        birthTime: personBInput.birthTime || '12:00',
        cityName: personBInput.birthCity.name,
        sunSign: sunB.sign,
        moonSign: moonB.sign,
        ascSign: chartB.ascendant.sign,
        draconicSunSign: drSunB.sign,
        hdType: hdB.type,
        hdProfile: hdB.profile,
        hdAuthority: hdB.authority,
        lifePath: lpB.number,
        destiny: nameB.destiny,
      },
      overallScore,
      contractArchetype,
      contractMotto,
      executiveSummary,
      pillarScores: {
        emotionalMental,
        magneticAttraction,
        karmicSoulContract,
        energeticMechanics,
      },
      astroSynastry: {
        elementHarmonySummary,
        houseOverlayHighlights,
        keyAspects,
        karmicContractItems,
        draconicSoulBridges,
      },
      hdComposite: {
        compositeFormula,
        compositeFormulaMeaning,
        definedCentersCount: definedCount,
        openCentersCount: openCount,
        typeAndAuthorityGuide,
        electromagneticCount,
        companionshipCount,
        compromiseCount,
        connections: hdConnections.slice(0, 10),
      },
      numerologyHarmony: {
        lifePathSynergyTitle,
        lifePathSynergyText,
        chakraCompletionList,
        sharedStrongChakras,
        jointMissingChakras,
      },
      goldenRules,
      shadowWarnings,
    };
  }
}

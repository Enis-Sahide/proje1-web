import { Body, GeoVector, HelioVector, Ecliptic, SunPosition, EclipticGeoMoon } from 'astronomy-engine';
import { AstroPoint, TransitAspect, AstroCity } from './AstrologyConstants';
import { 
  MAJOR_PLANET_SIGN_CUSTOM_INTERPRETATIONS,
  getIngressPhase,
  getSkyPlanetSignInterpretation,
  getPlanetSignBriefHeadline,
  getSkyAspectInterpretation,
  IngressPhaseInfo
} from './SkyAspectInterpretations';
import { getGateAndLine } from '@/utils/HumanDesignEngine';
import { GATE_TITLES } from './AstroHumanDesignSynthesis';

export interface UnifiedSkyAspectInfo {
  targetPlanet: string;
  targetSign?: string;
  targetDegree?: number;
  aspectType: 'Kavuşum' | 'Sekstil' | 'Kare' | 'Üçgen' | 'Karşıt' | 'Görmeyen' | string;
  orb: number;
  orbStrength?: string;
  isHarmonious: boolean;
  summary: string;
  energyType: string;
}

export interface UnifiedSkyPlanet {
  planetName: string;
  sign: string;
  degreeInSign: number;
  minutes: number;
  isRetrograde?: boolean;
  longitude: number;
  ingressPhase: IngressPhaseInfo;
  aspects: UnifiedSkyAspectInfo[];
  headline: string;
  humanThemeTitle: string;
  humanNarrative: string;
  hdGateInfo?: {
    gate: number;
    line: number;
    title: string;
    gift: string;
    shadow: string;
  };
  collectiveTheme: string;
  dailyAdvice: string;
  chakraLayer: string;
  detailedAnalysis: string;
  minOrb?: number;
}

export interface UnifiedAspectInfo {
  natalPlanet: string;
  natalHouse?: number;
  aspectType: 'Kavuşum' | 'Sekstil' | 'Kare' | 'Üçgen' | 'Karşıt' | 'Görmeyen';
  orb: number;
  isHarmonious: boolean;
  summary: string;
}

export interface UnifiedPlanetTransit {
  planetName: string;
  sign: string;
  degreeInSign: number;
  minutes: number;
  isRetrograde?: boolean;
  house: number;
  houseTitle: string;
  houseKeywords: string;
  aspects: UnifiedAspectInfo[];
  headline: string;
  humanThemeTitle: string;
  humanNarrative: string;
  hdGateInfo?: {
    gate: number;
    line: number;
    title: string;
    gift: string;
    shadow: string;
  };
  synthesisSummary: string;
  detailedAnalysis: string;
  actionAdvice: string;
  chakraLayer: string;
}

export const LIFE_AREA_NAMES: Record<number, string> = {
  1: 'Bireysel Duruş & Benlik',
  2: 'Maddi Güvenlik & Öz Değer',
  3: 'Zihinsel İletişim & Fikirler',
  4: 'İçsel Güvenlik & Aile Kökleri',
  5: 'Yaratıcı Tutkular & Yaşam Neşesi',
  6: 'Günlük Düzen & Sağlık',
  7: 'İlişkiler & Karşılıklı Dengeler',
  8: 'Krizler & Derin Dönüşüm',
  9: 'Hayat Vizyonu & İnançlar',
  10: 'Kariyer & Otorite Hedefleri',
  11: 'Sosyal Çevre & Gelecek Umutları',
  12: 'Bilinçaltı & Ruhsal Arınma'
};

export const LIFE_AREA_DESCRIPTIONS: Record<number, string> = {
  1: 'kendi kişisel kararların, beden dilin ve dış dünyadaki bağımsız duruşun',
  2: 'maddi gelirlerin, harcamaların ve kendi öz değerine duyduğun inanç',
  3: 'iletişim tarzın, zihinsel projelerin ve yakın çevrenle olan diyalogların',
  4: 'içsel güvenliğin, yuvan ve ailevi köklerindeki bastırılmış duygular',
  5: 'yaratıcı enerjin, aşk hayatındaki beklentilerin ve yaşamdan aldığın keyif',
  6: 'günlük çalışma tempon, üstlendiğin sorumluluklar ve beden sağlığın',
  7: 'ikili ilişkilerin, evliliğin ve karşındaki insanlarla kurduğun sınır dengesi',
  8: 'derin psikolojik krizler, ortak kaynaklar ve bırakmakta zorlandığın bağlar',
  9: 'hayata bakış açın, inanç kalıpların ve geleceğe dair vizyonun',
  10: 'iş hayatındaki sorumlulukların, unvanın ve otoriteyle olan ilişkin',
  11: 'sosyal çevren, arkadaş grupların ve geleceğe yönelik ideallerin',
  12: 'bilinçaltındaki endişelerin, içsel yalnızlığın ve ruhsal arınma ihtiyacın'
};

export const HOUSE_TITLES: Record<number, string> = {
  1: '1. Ev: Benlik, Beden & Dış Dünyadaki Duruş',
  2: '2. Ev: Maddi Kaynaklar, Kazanç & Öz Değer',
  3: '3. Ev: Zihin, İletişim, Eğitim & Yakın Çevre',
  4: '4. Ev: Yuva, Aile, Kökler & İçsel Güvenlik',
  5: '5. Ev: Aşk, Yaratıcılık, Yaşam Neşesi & Çocuklar',
  6: '6. Ev: Günlük Yaşam, Çalışma Düzeni, Hizmet & Sağlık',
  7: '7. Ev: İkili İlişkiler, Evlilik & Ortaklıklar',
  8: '8. Ev: Derin Dönüşüm, Krizler, Ortak Bütçe & Psikolojik Şifa',
  9: '9. Ev: Yüksek Vizyon, İnançlar, Felsefe & Uzak Seyahatler',
  10: '10. Ev: Kariyer, Toplumsal Statü, Otorite & Yaşam Hedefleri',
  11: '11. Ev: Gelecek Umutları, Sosyal Çevre & Kolektif Gruplar',
  12: '12. Ev: Bilinçaltı, Karmik Çözülme, İnziva & Ruhsal Arınma'
};

export const HOUSE_SHORT_THEMES: Record<number, string> = {
  1: 'kişisel kararlarınız, imajınız ve bedeniniz',
  2: 'maddi gelirleriniz, sahip olduklarınız ve öz değeriniz',
  3: 'iletişiminiz, zihniniz, kardeşleriniz ve eğitimleriniz',
  4: 'yuvanız, aileniz, kökleriniz ve içsel huzurunuz',
  5: 'aşk hayatınız, yaratıcılığınız ve yaşama sevinciniz',
  6: 'günlük çalışma temponuz, sağlığınız ve rutinleriniz',
  7: 'evliliğiniz, ikili ilişkileriniz ve ortaklıklarınız',
  8: 'ortak kaynaklar, kriz yönetimi ve derin psikolojik dönüşümünüz',
  9: 'hayat felsefeniz, inançlarınız ve ufkunuzu genişleten yollar',
  10: 'kariyeriniz, hedefleriniz, unvanınız ve toplumsal statünüz',
  11: 'sosyal çevreniz, dostluklarınız ve gelecek vizyonunuz',
  12: 'bilinçaltınız, ruhsal şifalanmanız ve gizli korkularınız'
};

const PLANET_NATURES: Record<string, string> = {
  'Güneş': 'yaşam bilincinizi ve temel iradenizi',
  'Ay': 'duygusal güvenlik ihtiyacınızı ve hislerinizi',
  'Merkür': 'zihinsel algınızı ve iletişim dilinizi',
  'Venüs': 'ilişkilerdeki sevgi alma-verme dengenizi ve değer anlayışınızı',
  'Mars': 'harekete geçme cesaretinizi ve mücadele gücünüzü',
  'Jüpiter': 'büyüme, genişleme ve inanç fırsatlarınızı',
  'Satürn': 'sorumluluk, disiplin ve karmik olgunlaşma sınavlarınızı',
  'Uranüs': 'ani uyanışları, özgürleşme arzunuzu ve tabuları yıkma isteğinizi',
  'Neptün': 'sezgisel derinliğinizi, ruhsal ilhamınızı ve manevi çözülmeleri',
  'Plüton': 'kökten dönüşümü, küllerinden doğuşu ve psikolojik güçlenmenizi',
  'Kiron': 'ruhun en derin hassasiyetlerini ve şifalanma kapısını',
  'Lilith': 'bastırılmış otantik gücünüzü, boyun eğmeyen vahşi doğanızı ve tabuları'
};

const PLANET_CHAKRAS: Record<string, string> = {
  'Güneş': '3. Solar Pleksus (Manipura) - Benlik & İrade',
  'Ay': '4. Kalp & 2. Sakral - Duygusal Akış',
  'Merkür': '5. Boğaz Çakrası (Vishuddha) - Hakikat & İfade',
  'Venüs': '4. Kalp Çakrası (Anahata) - Sevgi & Değer',
  'Mars': '1. Kök & 3. Solar Pleksus - Yaşamsal Eylem',
  'Jüpiter': '6. Üçüncü Göz (Ajna) - Bilgelik & Genişleme',
  'Satürn': '1. Kök Çakra (Muladhara) - Disiplin & Sınırlar',
  'Uranüs': '7. Taç & 5. Boğaz - Radikal Özgürlük',
  'Neptün': '6. Üçüncü Göz & 7. Taç - Mistik Birlik',
  'Plüton': '1. Kök & Kundalini - Kökten Yenilenme',
  'Kiron': '4. Kalp & 6. Üçüncü Göz - İçsel Şifa',
  'Lilith': '2. Sakral & 1. Kök - Otantik Gölge Entegrasyonu'
};

export interface EsotericFixedStarEntry {
  name: string;
  shortName: string;
  lon: number;
  signLabel: string;
  chakraId: number;
  starOrbDeg: number;
  desc: string;
  howToEvaluate: string;
  opportunityText: string;
  cautionText?: string;
}

// Kraliyet & Ezoterik Sabit Yıldızları (Aldebaran, Regulus, Antares, Fomalhaut, Sirius, Spica, Alcyone — 2026 Presesyonlu Boylamlar & Ptolemy/Robson/Brady Geleneği)
export const ESOTERIC_FIXED_STARS_CATALOG: EsotericFixedStarEntry[] = [
  {
    name: 'Alcyone (Pleiades)',
    shortName: 'Alcyone',
    lon: 60.35,
    signLabel: 'İkizler 0°',
    chakraId: 6,
    starOrbDeg: 1.6,
    desc: 'Kozmik Bilinç & Üçüncü Göz Kapısı',
    howToEvaluate: 'Rüyalarınızı, sezgisel vizyonlarınızı ve içsel rehberliği kaydetmek; yargısız gözlemde kalmak için değerlendirin.',
    opportunityText: 'Pleiades’in merkez yıldızı Alcyone kapısı aktif: rüya berraklığı, yüksek sezgi ve içsel vizyon çalışmaları için güçlü bir idrak penceresi açılıyor.',
    cautionText: 'Alcyone kavuşumunda aşırı duygusal keder, nostalji veya katı yargılayıcılığa kapılmaktan kaçının; gözlemci bilinçte kalın.',
  },
  {
    name: 'Aldebaran (Kraliyet Yıldızı)',
    shortName: 'Aldebaran',
    lon: 70.65,
    signLabel: 'İkizler 10°',
    chakraId: 5,
    starOrbDeg: 2.6,
    desc: 'Doğu Gözcüsü • Hakikat & Sözün Dürüstlüğü',
    howToEvaluate: 'Bugün sözlerinizde, anlaşmalarınızda ve niyetlerinizde %100 dürüstlük ve hakkaniyet sınavındasınız; doğrulukla atılan adım büyük başarı getirir.',
    opportunityText: 'Doğu Kraliyet Yıldızı Aldebaran devrede: dürüstlükten ve etik ilkelerden sapmadan atılan ticari, zihinsel ve iletişimsel adımlar kalıcı yükselme getirir.',
    cautionText: 'Aldebaran’ın kadim sınavı doğruluktur: kestirme kazanç, abartılı vaat veya etik taviz vermek bu yıldız altında hızla geri teper.',
  },
  {
    name: 'Sirius (İlahi Güneş)',
    shortName: 'Sirius',
    lon: 104.45,
    signLabel: 'Yengeç 14°',
    chakraId: 6,
    starOrbDeg: 2.8,
    desc: 'Ruhsal Güneş • Yüksek Görev & İnisiyasyon',
    howToEvaluate: 'Küçük dünyevi adımlarınızın bile kolektif ve kadersel büyük sonuçlar doğuracağı yüksek bir dua, şifa ve kader yazımı kapısıdır.',
    opportunityText: 'Gökyüzünün en parlak sabit yıldızı Sirius kavuşumu aktif: küçük ama samimi adımların kadersel ve kolektif ölçekte büyüdüğü yüksek bir şifa, niyet ve koruma kapısı açık.',
  },
  {
    name: 'Regulus (Kraliyet Yıldızı)',
    shortName: 'Regulus',
    lon: 150.20,
    signLabel: 'Başak 0°',
    chakraId: 4,
    starOrbDeg: 2.6,
    desc: 'Kuzey Gözcüsü • Kalp Frekansı & İlahi İrade',
    howToEvaluate: 'Kibir, öç alma ve güç gösterisinden tamamen uzak durup alçakgönüllü ve adil liderlikle kalp merkezinde kalın.',
    opportunityText: 'Kuzey Kraliyet Yıldızı Regulus kapısı aktif: kalp merkezli, adil ve alçakgönüllü liderlik sergilediğinizde doğal otorite, saygınlık ve güçlü destekler açılır.',
    cautionText: 'Regulus’un sınavı intikam ve kibirdir: öç alma dürtüsü veya güç gösterisine girmek eldeki kazanımı zayıflatır; büyüklük gösterip merkezinizde kalın.',
  },
  {
    name: 'Spica',
    shortName: 'Spica',
    lon: 204.20,
    signLabel: 'Terazi 24°',
    chakraId: 6,
    starOrbDeg: 2.0,
    desc: 'İlahi Armağan & Yüksek İdrak',
    howToEvaluate: 'Sanatsal üretim, ilahi koruma, zarafet ve ruhsal/maddi bereket niyetlerinizi mühürlemek için en uğurlu yıldız kapısıdır.',
    opportunityText: 'Gökyüzünün en uğurlu sabit yıldızlarından Spica devrede: sanatsal üretim, ilim, uzlaşı ve zarafetle yürütülen işlerde koruyucu ve bereketli bir akış sunuyor.',
  },
  {
    name: 'Antares (Kraliyet Yıldızı)',
    shortName: 'Antares',
    lon: 250.15,
    signLabel: 'Yay 10°',
    chakraId: 1,
    starOrbDeg: 2.6,
    desc: 'Batı Gözcüsü • Kök Dönüşüm & Simya',
    howToEvaluate: 'Takıntı, aşırılık ve yıkıcı tutkuları durdurup gölgeyi saf yaşam enerjisine ve ruhsal cesarete dönüştürme sınavıdır.',
    opportunityText: 'Batı Kraliyet Yıldızı Antares kapısı aktif: korkuların içinden geçip gölgeyi bilgeliğe dönüştürmek, stratejik cesaret göstermek ve köklü bir içsel arınma başlatmak için çok güçlü bir simya günü.',
    cautionText: 'Antares’in sınavı takıntı ve aşırılıktır: yıkıcı güç çekişmelerinden, ya-hep-ya-hiç öfkesinden ve kendi kendini sabote eden dürtüsellikten bilinçle uzak durun.',
  },
  {
    name: 'Fomalhaut (Kraliyet Yıldızı)',
    shortName: 'Fomalhaut',
    lon: 334.25,
    signLabel: 'Balık 4°',
    chakraId: 7,
    starOrbDeg: 2.6,
    desc: 'Güney Gözcüsü • Saf Ruhsal Vizyon',
    howToEvaluate: 'Maddi hırs uğruna ruhsal ideallerinizden taviz vermeyin; saf niyet, rüya ve manevi vizyon çalışmalarını derinleştirin.',
    opportunityText: 'Güney Kraliyet Yıldızı Fomalhaut kapısı aktif: saf niyet, sanatsal ilham, rüya rehberliği ve yüksek manevi idealleri somutlaştırmak için çok berrak bir vizyon alanı açılıyor.',
    cautionText: 'Fomalhaut’un sınavı niyetin saflığıdır: maddi çıkar uğruna ruhsal veya ahlaki değerlerinizden taviz vermekten ve gerçeklikten kopuk yanılsamalardan kaçının.',
  },
];

const SKY_STAR_ELIGIBLE_PLANETS = new Set(['Güneş', 'Merkür', 'Venüs', 'Mars', 'Jüpiter', 'Satürn']);

function shortestAngularDistance(lon1: number, lon2: number): number {
  const diff = Math.abs(((lon1 - lon2) % 360 + 360) % 360);
  return diff > 180 ? 360 - diff : diff;
}

export interface ActiveSkyFixedStarHit {
  planetName: string;
  planetCoord: string;
  planetLongitude: number;
  star: EsotericFixedStarEntry;
  orb: number;
}

export interface TailoredFixedStarGuidance {
  channelLabel: string;
  narrativeSuffix: string;
  opportunityText: string;
  cautionText?: string;
}

const PLANET_STAR_CHANNELS: Record<
  string,
  {
    channelLabel: string;
    giftFocus: string;
    shadowFocus: string;
    shortTip: string;
  }
> = {
  Güneş: {
    channelLabel: 'irade, öz kimlik ve liderlik',
    giftFocus: 'öz duruşunuzda, liderlik kararlarınızda ve görünür adımlarınızda',
    shadowFocus: 'ego gösterisinden, otorite çatışmalarından ve gurur odaklı tepkilerden',
    shortTip: 'öz duruşta niyet saflığını ve içsel dengeyi korumak',
  },
  Merkür: {
    channelLabel: 'zihin, sözler, iletişim ve anlaşmalar',
    giftFocus: 'zihinsel odaklanmada, stratejik kararlarda, sözlerinizde ve anlaşmalarda',
    shadowFocus: 'iğneleyici/keskin konuşmalardan, zihinsel takıntılardan ve tartışmada haklı çıkma hırsından',
    shortTip: 'keskin/kırıcı dilden ve zihinsel takıntılardan uzak durup stratejik farkındalıkla konuşmak',
  },
  Venüs: {
    channelLabel: 'ilişkiler, sevgi dili, özdeğer ve finans',
    giftFocus: 'ikili ilişkilerde, duygusal bağlarda, estetik üretimde ve maddi tercihlerde',
    shadowFocus: 'ilişkilerde kıskançlık veya güç çekişmesinden, duygusal uçlardan ve dürtüsel harcamalardan',
    shortTip: 'ilişkilerde ve maddi kararlarda uç duygular yerine kalp dengesinde kalmak',
  },
  Mars: {
    channelLabel: 'eylem, cesaret, fiziksel güç ve dürtü yönetimi',
    giftFocus: 'somut aksiyonlarda, fiziksel enerjinizi yönlendirmede ve cesur girişimlerde',
    shadowFocus: 'fevri öfke çıkışlarından, yıkıcı rekabetten ve sonunu hesaplamadan girilen çatışmalardan',
    shortTip: 'fevri öfke ve dürtüsel çıkışlar yerine gücü bilinçli ve kontrollü yönlendirmek',
  },
  Jüpiter: {
    channelLabel: 'inanç, yüksek vizyon, etik ve büyüme',
    giftFocus: 'uzun vadeli vizyonunuzda, eğitim/hukuk konularında ve bilgelik paylaşımında',
    shadowFocus: 'fanatik haklılık iddiasından, abartılı vaatlerden ve etik sınırları esnetmekten',
    shortTip: 'büyüme adımlarında abartıdan kaçınıp etik ilkelerle ilerlemek',
  },
  Satürn: {
    channelLabel: 'sorumluluk, kalıcı yapı, disiplin ve karmik ustalık',
    giftFocus: 'kalıcı sistem kurmada, mesleki sorumluluklarda ve sabırlı ustalık adımlarında',
    shadowFocus: 'aşırı katılıktan, korku kaynaklı kontrolcülükten ve ağır yükleri takıntıya çevirmekten',
    shortTip: 'katı kontrolcülüğe düşmeden sabır, etik ve öz disiplinle yapı kurmak',
  },
};

/**
 * Kadim kaynaklara (Batlamyus, Liber Hermetis, Vivian Robson, Bernadette Brady) göre
 * sabit yıldızın enerjisini kavuşum yaptığı gezegenin yaşam kanalına indirgeyerek yorumlar.
 */
export function getPlanetTailoredFixedStarGuidance(
  planetName: string,
  star: EsotericFixedStarEntry
): TailoredFixedStarGuidance {
  const ch = PLANET_STAR_CHANNELS[planetName] || {
    channelLabel: 'günlük farkındalık ve karar',
    giftFocus: 'günlük kararlarınızda ve farkındalık adımlarınızda',
    shadowFocus: 'aşırılıklardan ve bilinçsiz tepkilerden',
    shortTip: 'niyet saflığı ve öz denetimle hareket etmek',
  };

  const narrativeSuffix = ` Gökyüzünde ayrıca ${planetName} ile ${star.name} kavuşumu ${ch.channelLabel} kanalı üzerinden devrede olduğu için bugün ${ch.shortTip} ekstra önem taşıyor.`;

  switch (star.shortName) {
    case 'Antares':
      return {
        channelLabel: ch.channelLabel,
        narrativeSuffix,
        opportunityText: `${planetName}–Antares kavuşumu (${ch.channelLabel}): ${ch.giftFocus} yüzeyin altındaki gerçeği yakalamak, korkuyu stratejik cesarete ve gölgeyi bilgeliğe dönüştürmek için çok güçlü bir simya kapısı.`,
        cautionText: `Antares sınavı bugün ${ch.channelLabel} üzerinden çalışıyor: ${ch.shadowFocus}; kendi kazanımınızı sabote eden ya-hep-ya-hiç tepkilerinden bilinçle uzak durun.`,
      };
    case 'Aldebaran':
      return {
        channelLabel: ch.channelLabel,
        narrativeSuffix,
        opportunityText: `${planetName}–Aldebaran kavuşumu (${ch.channelLabel}): ${ch.giftFocus} %100 dürüstlük, şeffaflık ve hakkaniyetle atılan adımlar kalıcı başarı ve yüksek itibar getirir.`,
        cautionText: `Aldebaran’ın doğruluk sınavı bugün ${ch.channelLabel} alanında: ${ch.shadowFocus}, kestirme kazanç arayışından ve etik tavizlerden kaçının.`,
      };
    case 'Regulus':
      return {
        channelLabel: ch.channelLabel,
        narrativeSuffix,
        opportunityText: `${planetName}–Regulus kavuşumu (${ch.channelLabel}): ${ch.giftFocus} kalp merkezli, adil ve alçakgönüllü bir duruş sergilediğinizde doğal saygınlık ve güçlü destekler açılır.`,
        cautionText: `Regulus’un sınavı bugün ${ch.channelLabel} kanalında: ${ch.shadowFocus} ve özellikle öç alma/kibir dürtüsünden uzak durup büyüklük gösterin.`,
      };
    case 'Fomalhaut':
      return {
        channelLabel: ch.channelLabel,
        narrativeSuffix,
        opportunityText: `${planetName}–Fomalhaut kavuşumu (${ch.channelLabel}): ${ch.giftFocus} saf niyet, sezgisel ilham ve yüksek manevi idealleri somutlaştırmak için çok berrak bir vizyon alanı açılıyor.`,
        cautionText: `Fomalhaut’un sınavı bugün ${ch.channelLabel} alanında: maddi çıkar uğruna değerlerinizden taviz vermekten, yanılsamalardan ve ${ch.shadowFocus} sakının.`,
      };
    case 'Sirius':
      return {
        channelLabel: ch.channelLabel,
        narrativeSuffix,
        opportunityText: `${planetName}–Sirius kavuşumu (${ch.channelLabel}): ${ch.giftFocus} atacağınız küçük ama samimi adımların kadersel ve kolektif ölçekte büyüdüğü yüksek bir şifa, niyet ve koruma kapısı açık.`,
      };
    case 'Spica':
      return {
        channelLabel: ch.channelLabel,
        narrativeSuffix,
        opportunityText: `${planetName}–Spica kavuşumu (${ch.channelLabel}): ${ch.giftFocus} zarafet, uzlaşı, ilim ve yaratıcı üretimle yürütülen işlerde son derece koruyucu ve bereketli bir akış sunuyor.`,
      };
    case 'Alcyone':
      return {
        channelLabel: ch.channelLabel,
        narrativeSuffix,
        opportunityText: `${planetName}–Alcyone kavuşumu (${ch.channelLabel}): ${ch.giftFocus} derin içgörü, rüya/sezgi berraklığı ve yüksek gözlemci bilinçle hareket etme fırsatı açılıyor.`,
        cautionText: `Alcyone geçişi bugün ${ch.channelLabel} kanalında: aşırı duygusal kederden, geçmişe takılı kalmaktan ve ${ch.shadowFocus} kaçınıp yargısız gözlemde kalın.`,
      };
    default:
      return {
        channelLabel: ch.channelLabel,
        narrativeSuffix,
        opportunityText: star.opportunityText,
        cautionText: star.cautionText,
      };
  }
}

export function findActiveSkyFixedStarHits(
  planets: AstroPoint[],
  maxOrbDeg = 1.25
): ActiveSkyFixedStarHit[] {
  if (!planets || planets.length === 0) return [];
  const hits: ActiveSkyFixedStarHit[] = [];
  for (const p of planets) {
    if (!SKY_STAR_ELIGIBLE_PLANETS.has(p.name)) continue;
    if (typeof p.longitude !== 'number' || !Number.isFinite(p.longitude)) continue;
    for (const star of ESOTERIC_FIXED_STARS_CATALOG) {
      const limit = Math.min(maxOrbDeg, star.starOrbDeg);
      const orb = shortestAngularDistance(p.longitude, star.lon);
      if (orb <= limit) {
        hits.push({
          planetName: p.name,
          planetCoord: `${p.sign} ${p.degreeInSign}°`,
          planetLongitude: p.longitude,
          star,
          orb,
        });
      }
    }
  }
  hits.sort((a, b) => a.orb - b.orb);
  return hits;
}

/**
 * Calculates which natal house (1-12) a given longitude falls into.
 */
export function getHouseFromLongitude(lon: number, houses: AstroPoint[]): number {
  if (!houses || houses.length < 12) return 1;
  const sorted = [...houses].sort((a, b) => a.house - b.house);
  
  for (let i = 0; i < 12; i++) {
    const curH = sorted[i];
    const nextH = sorted[(i + 1) % 12];
    const cLon = curH.longitude;
    const nLon = nextH.longitude;

    if (cLon < nLon) {
      if (lon >= cLon && lon < nLon) return curH.house;
    } else {
      if (lon >= cLon || lon < nLon) return curH.house;
    }
  }
  return 1;
}

/**
 * Generates a unified, synthesized personal transit report for a specific transit planet.
 * Connects the Planet + Zodiac Sign + Natal House + Aspecting Natal Planets into one narrative.
 */
export function generateUnifiedPlanetTransit(
  transitPlanet: AstroPoint,
  allTransitAspects: TransitAspect[],
  natalPlanets: AstroPoint[],
  natalHouses: AstroPoint[]
): UnifiedPlanetTransit {
  const pName = transitPlanet.name;
  const sign = transitPlanet.sign;
  const house = transitPlanet.house || getHouseFromLongitude(transitPlanet.longitude, natalHouses);
  const houseTitle = HOUSE_TITLES[house] || `${house}. Ev`;
  const houseTheme = HOUSE_SHORT_THEMES[house] || 'bu yaşam alanınız';

  // Find all active aspects made by this transit planet to natal planets with strict orb filter
  const matchingAspects = allTransitAspects.filter(a => {
    if (a.transitPlanet !== pName) return false;
    const hasMoon = a.transitPlanet === 'Ay' || a.natalPlanet === 'Ay';
    if (a.type === 'Görmeyen') return a.orb <= 2.0;
    const maxOrb = hasMoon ? 4.5 : 3.5;
    return a.orb <= maxOrb;
  }).sort((a, b) => a.orb - b.orb);

  const aspectInfos: UnifiedAspectInfo[] = matchingAspects.map(asp => {
    const nPlanet = natalPlanets.find(p => p.name === asp.natalPlanet);
    const nHouse = nPlanet ? (nPlanet.house || getHouseFromLongitude(nPlanet.longitude, natalHouses)) : undefined;
    const isHarmonious = asp.type === 'Üçgen' || asp.type === 'Sekstil' || (asp.type === 'Kavuşum' && !['Satürn', 'Mars', 'Plüton'].includes(asp.transitPlanet));

    let summary = '';
    const nTheme = nHouse ? `${HOUSE_SHORT_THEMES[nHouse]} alanınızdaki` : '';
    switch (asp.type) {
      case 'Kavuşum':
        summary = `${nTheme} Natal ${asp.natalPlanet} ile kavuşarak bu alanda yepyeni ve yoğun bir odak döngüsü başlatıyor.`;
        break;
      case 'Karşıt':
        summary = `${nTheme} Natal ${asp.natalPlanet} ile karşı karşıya gelerek bu iki hayat alanı arasında ayna tutan bir denge sınavı açıyor.`;
        break;
      case 'Kare':
        summary = `${nTheme} Natal ${asp.natalPlanet} ile kare açı yaparak ertelediğiniz krizleri çözmeniz için sizi cesur bir aksiyona zorluyor.`;
        break;
      case 'Üçgen':
        summary = `${nTheme} Natal ${asp.natalPlanet} ile üçgen kurarak bu süreçte çabasız, akıcı ve şifalı bir destek kanalı açıyor.`;
        break;
      case 'Sekstil':
        summary = `${nTheme} Natal ${asp.natalPlanet} ile tatlı bir temas kurarak değerlendirmeniz gereken somut fırsatlar sunuyor.`;
        break;
      default:
        summary = `Natal ${asp.natalPlanet} ile etkileşim halinde.`;
    }

    return {
      natalPlanet: asp.natalPlanet,
      natalHouse: nHouse,
      aspectType: asp.type,
      orb: asp.orb,
      isHarmonious,
      summary
    };
  });

  // Custom interpretation lookup if available
  const customKey = `${pName}-${sign}`;
  const customInterp = MAJOR_PLANET_SIGN_CUSTOM_INTERPRETATIONS[customKey];

  // Human Design Gate & Line calculation for this transit degree
  const hdCalc = getGateAndLine(transitPlanet.longitude);
  const gateMeta = GATE_TITLES[hdCalc.gate];
  const hdGateInfo = gateMeta ? {
    gate: hdCalc.gate,
    line: hdCalc.line,
    title: gateMeta.title,
    gift: gateMeta.gift,
    shadow: gateMeta.shadow,
  } : undefined;

  // Aspect analysis for human language theme
  const primaryChallenging = aspectInfos.find(a => !a.isHarmonious);
  const primaryHarmonious = aspectInfos.find(a => a.isHarmonious);

  // 1. İnsan Dili Başlık (Jargondan Arındırılmış Tema)
  let humanThemeTitle = '';
  if (primaryChallenging && primaryChallenging.natalHouse && primaryChallenging.natalHouse !== house) {
    const mainArea = LIFE_AREA_NAMES[house] || 'Yaşam Yönü';
    const targetArea = LIFE_AREA_NAMES[primaryChallenging.natalHouse] || 'İçsel Alan';
    humanThemeTitle = `${mainArea} ile ${targetArea} Arasında Denge Sınavı`;
  } else if (primaryHarmonious && primaryHarmonious.natalHouse && primaryHarmonious.natalHouse !== house) {
    const mainArea = LIFE_AREA_NAMES[house] || 'Yaşam Yönü';
    const targetArea = LIFE_AREA_NAMES[primaryHarmonious.natalHouse] || 'İçsel Alan';
    humanThemeTitle = `${mainArea} ve ${targetArea} Arasında Akıcı Destek`;
  } else {
    humanThemeTitle = `${LIFE_AREA_NAMES[house] || 'Yaşam Alanı'} Konularında Yeniden Yapılanma`;
  }

  // 2. 7Layers Yaşam Alanı Özeti (Tekrar içermeyen, sade ve doğal insan dili)
  let humanNarrative = '';
  if (primaryChallenging && primaryChallenging.natalHouse) {
    if (primaryChallenging.natalHouse === house) {
      humanNarrative += `Şu dönemde doğrudan ${LIFE_AREA_DESCRIPTIONS[house]} üzerinde yoğunlaşan etkiler, seni derin bir yüzleşmeye, sınırlarını gözden geçirmeye ve içsel muhasebeye çekebilir. `;
    } else {
      humanNarrative += `Şu sıralar ${LIFE_AREA_DESCRIPTIONS[house]} ile ${LIFE_AREA_DESCRIPTIONS[primaryChallenging.natalHouse]} arasında seni iki yönlü bir baskıya ve yüzleşmeye çeken bir gerilim hissedebilirsin. Dış dünyada bir tarafa aşırı odaklanırken diğer tarafı ihmal ettiğinde içsel ya da ilişkisel sürtüşmeler tetiklenebilir. `;
    }
  } else if (primaryHarmonious && primaryHarmonious.natalHouse) {
    if (primaryHarmonious.natalHouse === house) {
      humanNarrative += `Bu dönemde ${LIFE_AREA_DESCRIPTIONS[house]} alanında yoğunlaşan uyumlu etkiler, sana güçlü bir rahatlama, derinleşme ve berraklık sağlıyor. Tıkanmış gibi görünen durumların kendiliğinden çözüme doğru aktığını fark edebilirsin. `;
    } else {
      humanNarrative += `Bu dönemde ${LIFE_AREA_DESCRIPTIONS[house]} alanında attığın adımlar, ${LIFE_AREA_DESCRIPTIONS[primaryHarmonious.natalHouse]} konularında sana güçlü bir destek ve rahatlama akışı sağlıyor. Çözülmez gibi görünen durumların daha doğal bir akışla hafiflediğini fark edebilirsin. `;
    }
  } else {
    humanNarrative += `Bu süreçte temel odak noktan doğrudan ${LIFE_AREA_DESCRIPTIONS[house]} üzerinde toplanıyor. Arka planda biriken belirsizlikleri netleştirmen ve sağlam kararlarla ilerlemen gerekiyor. `;
  }

  // Ruhsal ve Zihinsel Arketip Sentezi (Kafa karıştırıcı kapı etiketi olmadan)
  if (hdGateInfo) {
    humanNarrative += `Bu dönemin ruhsal ve zihinsel anahtarı; seni "${hdGateInfo.shadow}" tuzağında tüketmek yerine, "${hdGateInfo.gift}" potansiyelini hayatına taşımandır. `;
  }

  // Pratik Hayat Reçetesi
  if (primaryChallenging) {
    humanNarrative += `Karşılaştığın dirençlerde haklı çıkmak için güç savaşına girmek yerine, kendi sınırlarını sessizce ve netlikle korumak bu süreci en büyük içsel bilgelikle tamamlamanı sağlayacaktır.`;
  } else {
    humanNarrative += `Zihnindeki vesvese veya ertelemeleri bir kenara bırakıp eline geçen fırsatları yapıcı adımlarla değerlendirmek sana kalıcı bir huzur ve ferahlık getirecektir.`;
  }

  // Synthesize the classic technical summary (for advanced/astro users)
  const retroText = transitPlanet.isRetrograde ? ' (Retro Harekette)' : '';
  const headline = `Transit ${pName} ${house}. Evinizde (${sign} ${transitPlanet.degreeInSign}°)${retroText}`;

  let synthesisSummary = `Transit ${pName}, ${sign} burcunda seyrederek doğrudan ${houseTheme} konularınızı tetikliyor. `;
  if (aspectInfos.length > 0) {
    const challenging = aspectInfos.filter(a => !a.isHarmonious);
    const harmonious = aspectInfos.filter(a => a.isHarmonious);
    
    if (challenging.length > 0 && harmonious.length > 0) {
      synthesisSummary += `Aynı anda haritanızdaki ${challenging.map(a => `${a.natalHouse ? `${HOUSE_SHORT_THEMES[a.natalHouse]} alanındaki ` : ''}${a.natalPlanet} (${a.aspectType})`).join(', ')} ile yüzleşme hattı kurarken; ${harmonious.map(a => `${a.natalPlanet} (${a.aspectType})`).join(', ')} ile güçlü bir çıkış ve destek kapısı açıyor.`;
    } else if (challenging.length > 0) {
      synthesisSummary += `Bu süreçte özellikle ${challenging.map(a => `${a.natalHouse ? `${HOUSE_SHORT_THEMES[a.natalHouse]} alanındaki ` : ''}${a.natalPlanet} (${a.aspectType})`).join(', ')} teması üzerinden hayatınızda önemli bir yüzleşme ve yapılandırma talep ediyor.`;
    } else {
      synthesisSummary += `Bu geçiş, ${harmonious.map(a => `${a.natalHouse ? `${HOUSE_SHORT_THEMES[a.natalHouse]} alanındaki ` : ''}${a.natalPlanet} (${a.aspectType})`).join(', ')} ile uyumlanarak bu hayat alanında işlerinizi kolaylaştıran verimli bir akış sunuyor.`;
    }
  } else {
    synthesisSummary += `Şu an doğrudan majör bir natal gezegene açı yapmasa da, bu yaşam alanınızın arka planını sessiz ve derinden dönüştürmeye devam ediyor.`;
  }

  let actionAdvice = '';
  if (primaryChallenging && primaryChallenging.natalHouse) {
    const targetDesc = LIFE_AREA_DESCRIPTIONS[primaryChallenging.natalHouse] || houseTheme;
    actionAdvice = `${LIFE_AREA_NAMES[house] || houseTitle} alanınızdan geçen Transit ${pName}, natal ${primaryChallenging.natalPlanet} (${primaryChallenging.aspectType}) üzerinden ${targetDesc} konularını tetikliyor. Ani tepkiler veya güç savaşları yerine sınırlarınızı sakinlikle koruyun ve uzun vadeli yapılandırmaya odaklanın.`;
  } else if (primaryHarmonious && primaryHarmonious.natalHouse) {
    const targetDesc = LIFE_AREA_DESCRIPTIONS[primaryHarmonious.natalHouse] || houseTheme;
    actionAdvice = `${LIFE_AREA_NAMES[house] || houseTitle} alanınızdaki Transit ${pName}, natal ${primaryHarmonious.natalPlanet} (${primaryHarmonious.aspectType}) ile ${targetDesc} konularında güçlü bir destek akışı açıyor. Ertelediğiniz görüşmeleri, başvuruları ve somut adımları bugün cesaretle devreye sokun.`;
  } else {
    actionAdvice = `Transit ${pName} şu an ${house}. evinizde (${houseTheme}) ilerlerken, ${LIFE_AREA_DESCRIPTIONS[house] || houseTheme} konularında önceliklerinizi sadeleştirip somut ve istikrarlı adımlar atmanız en yüksek faydayı sağlayacaktır.`;
  }

  const chakraLayer = customInterp?.chakra || PLANET_CHAKRAS[pName] || 'Kozmik Katman Entegrasyonu';

  // Detailed Analysis Synthesis:
  // 1. Öncelikli Anlam & Eylem (En Üst Bölüm)
  let detailedAnalysis = `【7Layers Yaşam Alanı Özeti】\n${humanNarrative}\n\n` +
    `【Bireysel Eylem & Dönüşüm Rehberliği】\n${actionAdvice}\n\n` +
    `【Metnin Oluşturulduğu Kaynaklar】\n` +
    `Bu analiz aşağıdaki astrolojik ve enerjetik katmanların sentezlenmesiyle oluşturulmuştur:\n\n` +
    `【Yaşam Alanı Etkisi: ${LIFE_AREA_NAMES[house] || houseTitle}】\n` +
    `${pName}, astrolojide ${PLANET_NATURES[pName] || 'önemli enerjileri'} temsil eder. Bu geçiş; ${houseTheme} alanınızda köklü bir uyanış ve farkındalık yaratır.\n\n`;

  if (hdGateInfo) {
    detailedAnalysis += `【Human Design & Davranışsal Arketip】\n` +
      `• Aktif Kapı: ${hdGateInfo.gate}. Kapı - ${hdGateInfo.title} (Çizgi ${hdGateInfo.line})\n` +
      `• Gölge Tehdidi: ${hdGateInfo.shadow}\n` +
      `• Hediye Potansiyeli: ${hdGateInfo.gift}\n\n`;
  }

  if (customInterp) {
    detailedAnalysis += `【Burç & Arketip Dinamiği: ${sign} Burcu】\n${customInterp.summary}\n\n`;
  }

  if (aspectInfos.length > 0) {
    detailedAnalysis += `【Bütünleşik Açı Bağlantıları & Tetiklenen Alanlar】\n` +
      aspectInfos.map(a => `• ${a.aspectType} Natal ${a.natalPlanet}${a.natalHouse ? ` (${LIFE_AREA_NAMES[a.natalHouse] || HOUSE_SHORT_THEMES[a.natalHouse]})` : ''} [Orb: ${a.orb.toFixed(1)}°]: ${a.summary}`).join('\n') + '\n\n';
  }

  if (transitPlanet.isRetrograde) {
    detailedAnalysis += `【Retro (Rx) İçsel Muhasebe】\n${pName} geri harekette olduğu için bu evin konularında dışarıya fevri adımlar atmak yerine, geçmişten gelen eksikleri tamamlamak ve içsel strateji kurmak çok daha hayırlıdır.\n\n`;
  }

  return {
    planetName: pName,
    sign,
    degreeInSign: transitPlanet.degreeInSign,
    minutes: transitPlanet.minutes,
    isRetrograde: transitPlanet.isRetrograde,
    house,
    houseTitle,
    houseKeywords: houseTheme,
    aspects: aspectInfos,
    headline,
    humanThemeTitle,
    humanNarrative,
    hdGateInfo,
    synthesisSummary,
    detailedAnalysis,
    actionAdvice,
    chakraLayer
  };
}

export interface SectionBlock {
  title: string;
  content: string;
  type: 'phase' | 'theme' | 'collective' | 'advice' | 'retro' | 'house' | 'aspects' | 'sources_header' | 'general';
}

export function parseInterpretationSections(text: string): SectionBlock[] {
  if (!text) return [];
  if (!text.includes('【')) {
    return [{ title: '', content: text.trim(), type: 'general' }];
  }

  const rawBlocks = text.split('【').filter(b => b.trim().length > 0);
  return rawBlocks.map(block => {
    const closeIdx = block.indexOf('】');
    if (closeIdx === -1) {
      return { title: '', content: block.trim(), type: 'general' };
    }
    const title = block.slice(0, closeIdx).trim();
    const content = block.slice(closeIdx + 1).trim();

    let type: SectionBlock['type'] = 'general';
    const lowerTitle = title.toLowerCase();
    if (lowerTitle.includes('kaynaklar') || lowerTitle.includes('dayandığı')) {
      type = 'sources_header';
    } else if (lowerTitle.includes('yaşam alanı') || lowerTitle.includes('ev ') || lowerTitle.includes('ev:')) {
      type = 'house';
    } else if (lowerTitle.includes('bağlantı') || lowerTitle.includes('açı') || lowerTitle.includes('tetiklenen')) {
      type = 'aspects';
    } else if (lowerTitle.includes('geçiş evresi') || lowerTitle.includes('evre') || lowerTitle.includes('ingress')) {
      type = 'phase';
    } else if (lowerTitle.includes('tema') || lowerTitle.includes('özet') || lowerTitle.includes('doğa') || lowerTitle.includes('arketip')) {
      type = 'theme';
    } else if (lowerTitle.includes('kolektif') || lowerTitle.includes('toplumsal') || lowerTitle.includes('küresel')) {
      type = 'collective';
    } else if (lowerTitle.includes('tavsiye') || lowerTitle.includes('rehberlik') || lowerTitle.includes('eylem') || lowerTitle.includes('dönüşüm')) {
      type = 'advice';
    } else if (lowerTitle.includes('retro') || lowerTitle.includes('rx')) {
      type = 'retro';
    }

    return { title, content, type };
  });
}

/**
 * Generates a unified, synthesized collective sky transit report for a specific sky planet.
 * Connects the Planet + Zodiac Sign + Ingress Phase + Human Design Gate + Aspecting Sky Planets into one narrative.
 */
export function generateUnifiedSkyPlanet(
  skyPlanet: AstroPoint,
  allSkyAspects: any[],
  allSkyPlanets: AstroPoint[]
): UnifiedSkyPlanet {
  const pName = skyPlanet.name;
  const sign = skyPlanet.sign;
  const ingressPhase = getIngressPhase(skyPlanet.degreeInSign, skyPlanet.minutes, skyPlanet.isRetrograde);

  // Human Design Gate
  const hdCalc = getGateAndLine(skyPlanet.longitude);
  const gateMeta = GATE_TITLES[hdCalc.gate];
  const hdGateInfo = gateMeta ? {
    gate: hdCalc.gate,
    line: hdCalc.line,
    title: gateMeta.title,
    gift: gateMeta.gift,
    shadow: gateMeta.shadow,
  } : undefined;

  // Custom/Sign Interpretation
  const customKey = `${pName}-${sign}`;
  const customInterp = MAJOR_PLANET_SIGN_CUSTOM_INTERPRETATIONS[customKey];
  const signInterp = getSkyPlanetSignInterpretation(pName, sign, skyPlanet.degreeInSign, skyPlanet.minutes, skyPlanet.isRetrograde);
  const briefHeadline = getPlanetSignBriefHeadline(pName, sign);

  // Matching Aspects for this planet in the sky with STRICT MUNDANE ORB FILTER
  // Anlık gökyüzü transitlerinde orbu 3.5° (Ay için 4.5°, Görmeyen için 2.0°) üzerindeki alakasız açılar elenir.
  const matchingAspects = (allSkyAspects || []).filter(a => {
    if (a.planet1 !== pName && a.planet2 !== pName) return false;
    const hasMoon = a.planet1 === 'Ay' || a.planet2 === 'Ay';
    if (a.type === 'Görmeyen') return a.orb <= 2.0;
    const maxOrb = hasMoon ? 4.5 : 3.5;
    return a.orb <= maxOrb;
  });

  // Kesinlik (Proximity) önceliği: 0.0°'ye en yakın olan zirve açı daima en başa gelir!
  matchingAspects.sort((a, b) => a.orb - b.orb);

  const aspectInfos: UnifiedSkyAspectInfo[] = matchingAspects.map(asp => {
    const targetName = asp.planet1 === pName ? asp.planet2 : asp.planet1;
    const targetPlanet = allSkyPlanets.find(item => item.name === targetName);
    const isHarmonious = asp.type === 'Üçgen' || asp.type === 'Sekstil' || (asp.type === 'Kavuşum' && !['Satürn', 'Mars', 'Plüton'].includes(targetName));
    const interp = asp.interpretation || getSkyAspectInterpretation(asp.planet1, asp.planet2, asp.type);

    const orbStrength = asp.orb <= 1.0 
      ? 'Tam Kesin (Pik)' 
      : asp.orb <= 2.5 
      ? 'Aktif & Yoğun' 
      : 'Gelişen / Hafif';

    return {
      targetPlanet: targetName,
      targetSign: targetPlanet?.sign,
      targetDegree: targetPlanet?.degreeInSign,
      aspectType: asp.type,
      orb: asp.orb,
      orbStrength,
      isHarmonious,
      summary: interp?.summary || `${targetName} ile ${asp.type} açısı.`,
      energyType: interp?.energyType || (isHarmonious ? 'Destekleyici' : 'Zorlayıcı / Sınav')
    };
  });

  // Sabit Yıldız Kavuşumu (Güneş, Merkür, Venüs, Mars, Jüpiter, Satürn için <= 1.25° dar kavuşum)
  const planetStarHits = findActiveSkyFixedStarHits([skyPlanet], 1.25);
  for (const sh of planetStarHits) {
    const tailored = getPlanetTailoredFixedStarGuidance(sh.planetName, sh.star);
    aspectInfos.unshift({
      targetPlanet: `★ ${sh.star.name}`,
      targetSign: sh.star.signLabel.split(' ')[0],
      targetDegree: parseInt(sh.star.signLabel.split(' ')[1] || '0', 10),
      aspectType: 'Kavuşum',
      orb: sh.orb,
      orbStrength: sh.orb <= 0.35 ? 'Tam Zirve (0°)' : 'Aktif Sabit Yıldız Kapısı',
      isHarmonious: true,
      summary: `${sh.star.desc}: ${tailored.opportunityText}${tailored.cautionText ? ` Sınavı: ${tailored.cautionText}` : ''}`,
      energyType: 'Sabit Yıldız Kapısı',
    });
  }

  const primaryChallenging = aspectInfos.find(a => !a.isHarmonious);
  const primaryHarmonious = aspectInfos.find(a => a.isHarmonious && a.aspectType !== 'Kavuşum');
  const conjunctionAspect = aspectInfos.find(a => a.aspectType === 'Kavuşum');

  // 1. İnsan Odaklı Kolektif Başlık
  let humanThemeTitle = '';
  if (primaryChallenging) {
    humanThemeTitle = `Kolektif ${pName} ile ${primaryChallenging.targetPlanet} Arasında Denge & Sınav`;
  } else if (primaryHarmonious) {
    humanThemeTitle = `Kolektif ${pName} ve ${primaryHarmonious.targetPlanet} Arasında Akıcı Destek & Fırsat`;
  } else if (conjunctionAspect) {
    humanThemeTitle = `Kolektif ${pName} ve ${conjunctionAspect.targetPlanet} Kavuşumu: Yoğun Odak & Yenilenme`;
  } else {
    humanThemeTitle = `${pName} ${sign} Seyrinde: ${briefHeadline}`;
  }

  // 2. 7Layers Kolektif Gökyüzü Özeti
  let humanNarrative = `${pName}, ${sign} burcundaki seyrinde; kolektif bilince ${signInterp.summary.replace(/^.*?;\s*/, '')} `;

  const challengingList = aspectInfos.filter(a => !a.isHarmonious);
  const harmoniousList = aspectInfos.filter(a => a.isHarmonious && a.aspectType !== 'Kavuşum');

  if (challengingList.length > 0) {
    humanNarrative += `Şu sıralar gökyüzünde ${challengingList.map(a => `${a.targetPlanet} (${a.aspectType})`).join(', ')} ile kurduğu etkileşim; toplumsal ve bireysel düzeyde sabır, net sınırlar ve yüzleşmeler gerektiren bir gerilim yaratabilir. Bir tarafa aşırı kilitlenirken diğer sorumlulukları ihmal etmemek hayati önem taşır. `;
  }

  if (harmoniousList.length > 0) {
    humanNarrative += `Aynı zamanda ${harmoniousList.map(a => `${a.targetPlanet} (${a.aspectType})`).join(', ')} ile kurduğu ahenkli temas, tıkanıklıkları aşmanız için yapıcı çözümler, ilham verici çıkış yolları ve bereketli fırsatlar sunuyor. `;
  }

  if (conjunctionAspect) {
    humanNarrative += `${conjunctionAspect.targetPlanet} ile olan kavuşumu ise, bu alanda yepyeni ve tavizsiz bir odaklanma enerjisi başlatıyor. `;
  }

  if (aspectInfos.length === 0) {
    humanNarrative += `Şu anda diğer gökyüzü gezegenleriyle sert bir açı bağı kurmadan, ${sign} burcundaki arketipsel gücünü sakin ve istikrarlı bir şekilde dünyaya yaymaya devam ediyor. `;
  }

  if (hdGateInfo) {
    humanNarrative += `Bu gökyüzü döngüsünün kolektif anahtarı; "${hdGateInfo.shadow}" tuzağına kapılarak yıpranmak yerine, "${hdGateInfo.gift}" potansiyelini kararlarınıza ve ilişkilerinize yansıtabilmektir. `;
  }

  if (signInterp.advice) {
    humanNarrative += ` ${signInterp.advice}`;
  }

  const retroText = skyPlanet.isRetrograde ? ' (Retro Harekette - Rx)' : '';
  const headline = `Kolektif ${pName} (${sign} ${skyPlanet.degreeInSign}°)${retroText}`;
  const chakraLayer = customInterp?.chakra || PLANET_CHAKRAS[pName] || 'Kozmik Katman Entegrasyonu';
  const collectiveTheme = customInterp?.collective || signInterp.summary;
  const dailyAdvice = signInterp.advice || customInterp?.advice || 'Bu dönemde kendi içsel dengenizi koruyarak adımlar atın.';

  // Detailed Analysis Synthesis for modal
  let detailedAnalysis = `【7Layers Kolektif Gökyüzü Özeti】\n${humanNarrative}\n\n` +
    `【Kolektif Bilinç ve Toplumsal Etki】\n${collectiveTheme}\n\n` +
    `【Günün Kolektif Rehberliği & Tavsiyesi】\n${dailyAdvice}\n\n` +
    `【Metnin Dayandığı Kozmik Katmanlar】\n` +
    `Bu analiz anlık gökyüzü gezegen konumları, burç dinamikleri ve açı kalıplarının sentezlenmesiyle oluşturulmuştur:\n\n` +
    `【Burç Seyri & Geçiş Evresi: ${sign} Burcu】\n` +
    `• Evre: ${ingressPhase.badge} (${ingressPhase.label})\n` +
    `• Açıklama: ${ingressPhase.description}\n` +
    `• Burç Dinamiği: ${signInterp.summary}\n\n`;

  if (hdGateInfo) {
    detailedAnalysis += `【Human Design Kozmik Kapısı】\n` +
      `• Aktif Kapı: ${hdGateInfo.gate}. Kapı - ${hdGateInfo.title} (Çizgi ${hdGateInfo.line})\n` +
      `• Gölge Tuzağı: ${hdGateInfo.shadow}\n` +
      `• Hediye Frekansı: ${hdGateInfo.gift}\n\n`;
  }

  if (aspectInfos.length > 0) {
    detailedAnalysis += `【Eşzamanlı Aktif Gökyüzü Açıları】\n` +
      aspectInfos.map(a => `• ${a.aspectType} ${a.targetPlanet}${a.targetSign ? ` (${a.targetSign} ${a.targetDegree || 0}°)` : ''} [Orb: ${a.orb.toFixed(1)}° • ${a.orbStrength}]: ${a.summary}`).join('\n') + '\n\n';
  }

  if (skyPlanet.isRetrograde) {
    detailedAnalysis += `【Retro (Rx) İçe Dönüş】\n${pName} gökyüzünde geri harekette seyrediyor. Bu dönemde dışsal fevri atılımlar yerine, içsel değerlendirmeler yapmak, eksikleri onarmak ve stratejileri sağlamlaştırmak kolektif olarak çok daha verimlidir.\n\n`;
  }

  const minOrb = aspectInfos.length > 0 ? Math.min(...aspectInfos.map(a => a.orb)) : undefined;

  return {
    planetName: pName,
    sign,
    degreeInSign: skyPlanet.degreeInSign,
    minutes: skyPlanet.minutes,
    isRetrograde: skyPlanet.isRetrograde,
    longitude: skyPlanet.longitude,
    ingressPhase,
    aspects: aspectInfos,
    headline,
    humanThemeTitle,
    humanNarrative,
    hdGateInfo,
    collectiveTheme,
    dailyAdvice,
    chakraLayer,
    detailedAnalysis,
    minOrb
  };
}

export function generateUnifiedSkyPlanets(
  allSkyPlanets: AstroPoint[],
  allSkyAspects: any[],
  sortBy: 'orb' | 'classic' = 'orb'
): UnifiedSkyPlanet[] {
  if (!allSkyPlanets || allSkyPlanets.length === 0) return [];

  const PRIORITY_ORDER = [
    'Güneş', 'Ay', 'Merkür', 'Venüs', 'Mars',
    'Jüpiter', 'Satürn', 'Uranüs', 'Neptün', 'Plüton',
    'Kiron', 'Kuzey Ay Düğümü', 'Lilith'
  ];

  const filteredPlanets = [...allSkyPlanets].filter(p => PRIORITY_ORDER.includes(p.name));
  const unifiedList = filteredPlanets.map(p => generateUnifiedSkyPlanet(p, allSkyAspects, allSkyPlanets));

  if (sortBy === 'classic') {
    return unifiedList.sort((a, b) => PRIORITY_ORDER.indexOf(a.planetName) - PRIORITY_ORDER.indexOf(b.planetName));
  }

  // Varsayılan: ORB ÖNCELİKLİ (0.0°'ye en yakın, en kesin pik yapan açısı olan gezegenler en üstte!)
  return unifiedList.sort((a, b) => {
    const aOrb = a.minOrb !== undefined ? a.minOrb : 999;
    const bOrb = b.minOrb !== undefined ? b.minOrb : 999;

    if (aOrb !== bOrb) {
      return aOrb - bOrb;
    }
    // Eşitlik durumunda klasik sıraya göre
    return PRIORITY_ORDER.indexOf(a.planetName) - PRIORITY_ORDER.indexOf(b.planetName);
  });
}

export interface CosmicCoreEnergyItem {
  code: string;
  label: string;
  statusText: string;
  score: number; // 1 - 100
  trend: 'up' | 'down';
  colorHex: string;
}

export interface CosmicAttributeGauge {
  id: 'influence' | 'defense' | 'mobility' | 'progress' | 'cognition' | 'endurance' | 'diplomacy' | 'luck' | 'manifestation' | 'healing';
  title: string;
  astroDrivers: string;
  score: number; // 1 - 10
  percent: number; // 10 - 100
  subtitle: string;
  isEsoteric?: boolean;
}

export interface EsotericSkySignature {
  lunarPhase: {
    phaseName: string;
    illumination: number;
    phaseIcon: string;
    esotericSecret: string;
    moonSign?: string;
    moonDegree?: number;
    moonHouse?: number;
  };
  elementBalance: {
    firePct: number;
    earthPct: number;
    airPct: number;
    waterPct: number;
    dominantLabel: string;
    lackingAdvice: string;
  };
  chakraResonance: {
    chakraName: string;
    sephirahName: string;
    activePlanet: string;
    guidance: string;
  };
}

export interface DetailedCosmicBarometer {
  mental: { score: number; label: string; tone: string };
  emotional: { score: number; label: string; tone: string };
  action: { score: number; label: string; tone: string };
  esotericSignature: EsotericSkySignature;
  coreEnergies: CosmicCoreEnergyItem[];
  attributes: CosmicAttributeGauge[];
}

function clampNum(val: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, val));
}

const CHAKRA_SEPHIRAH_MAP: Record<string, { chakra: string; sephirah: string; guidance: string }> = {
  'Güneş': {
    chakra: 'Kalp & Güneş Sinirağı Çakrası',
    sephirah: 'Tiferet (Güzellik, Öz Benlik & İrade Dengesi)',
    guidance: 'Merkezinizde kalın; içsel ışığınızı egoya kapılmadan cömertçe ortaya koyun.'
  },
  'Ay': {
    chakra: 'Sakral & Üçüncü Göz Çakrası',
    sephirah: 'Yesod (Temel, Astral Hafıza & Sezgisel Akış)',
    guidance: 'Rüyalarınıza, bedeninizin verdiği sinyallere ve ilk sezgilerinize güvenin.'
  },
  'Merkür': {
    chakra: 'Boğaz Çakrası (Vishuddha)',
    sephirah: 'Hod (İhtişam, Zihinsel İdrak & Sözün Büyüsü)',
    guidance: 'Ağzınızdan çıkan her sözün bir niyet mührü olduğunu bilerek berrak konuşun.'
  },
  'Venüs': {
    chakra: 'Kalp Çakrası (Anahata)',
    sephirah: 'Netzach (Zafer, Sevgi Frekansı & Estetik Uyum)',
    guidance: 'Zorlamak yerine çekim gücünüzü, nezaketi ve şükran frekansını devreye sokun.'
  },
  'Mars': {
    chakra: 'Güneş Sinirağı (Manipura)',
    sephirah: 'Gevurah (Kudret, Kutsal Sınırlar & Cesaret)',
    guidance: 'Enerjinizi öfkeyle dağıtmak yerine tek bir hedefe odaklayıp sınırlarınızı koruyun.'
  },
  'Jüpiter': {
    chakra: 'Taç & Kalp Çakrası',
    sephirah: 'Chesed (Merhamet, Bereket & İlahi Genişleme)',
    guidance: 'Bolluk bilincinde kalın; vizyonunuzu dar kalıpların ötesine taşıyın.'
  },
  'Satürn': {
    chakra: 'Kök Çakra (Muladhara)',
    sephirah: 'Binah (Anlayış, Zamanın Bilgeliği & Yapılandırma)',
    guidance: 'Sabır ve öz disiplin bugün en büyük ruhsal koruyucunuzdur; temeli sağlam tutun.'
  },
  'Uranüs': {
    chakra: 'Taç Çakra (Sahasrara)',
    sephirah: 'Chokmah (Yüksek Hikmet, Ani Uyanış & Özgürleşme)',
    guidance: 'Eski kalıplarda ısrar etmeyin; aniden gelen ilham ve değişim çağrısına alan açın.'
  },
  'Neptün': {
    chakra: 'Üçüncü Göz & Taç Çakra (Ajna)',
    sephirah: 'Keter (Birlik Bilinci, Koşulsuz Şefkat & İlham)',
    guidance: 'Zihinsel kontrolü biraz gevşetin; tefekkür, dua ve sanatsal akışla bütünleşin.'
  },
  'Plüton': {
    chakra: 'Kök & Sakral Çakra',
    sephirah: "Da'at (Gizli Bilgi, Küllerinden Doğuş & Simya)",
    guidance: 'Miadını doldurmuş korkuları ve kontrol takıntısını bırakarak gerçek gücünüze uyanın.'
  },
  'Kiron': {
    chakra: 'Kalp & Boğaz Çakrası',
    sephirah: 'Ruhsal Şifa Köprüsü (Yarayı Bilgeliğe Dönüştürme)',
    guidance: 'Kendi kırılganlığınızı kabul etmek, bugün hem sizi hem çevrenizi şifalandırır.'
  },
  'Kuzey Ay Düğümü': {
    chakra: 'Üçüncü Göz & Kalp Çakrası',
    sephirah: 'Tekamül Yolu (Ruhsal Kader Pusulası)',
    guidance: 'Alışkın olduğunuz konfor alanından çıkıp ruhunuzu büyüten yeni deneyime adım atın.'
  }
};

function calculateLunarPhaseSignature(sunLon: number, moonLon: number): EsotericSkySignature['lunarPhase'] {
  const diff = ((moonLon - sunLon) % 360 + 360) % 360;
  const rad = (diff * Math.PI) / 180;
  const illumination = Math.round(((1 - Math.cos(rad)) / 2) * 100);

  if (diff < 22.5 || diff >= 337.5) {
    return {
      phaseName: 'Yeniay Evresi',
      illumination,
      phaseIcon: '🌑',
      esotericSecret: 'Tohum ekme, saf niyet belirleme ve içsel sessizlikte yeni döngüyü başlatma zamanı.'
    };
  } else if (diff < 67.5) {
    return {
      phaseName: 'Büyüyen Hilal',
      illumination,
      phaseIcon: '🌒',
      esotericSecret: 'Niyetlerinizi somut adımlarla besleme, tereddütleri aşma ve ivme kazanma evresi.'
    };
  } else if (diff < 112.5) {
    return {
      phaseName: 'İlk Dördün Eşiği',
      illumination,
      phaseIcon: '🌓',
      esotericSecret: 'Kararlılık sınavı; karşılaşılan ilk engelleri irade ve net seçimlerle aşma zamanı.'
    };
  } else if (diff < 157.5) {
    return {
      phaseName: 'Büyüyen Ay (Gibbus)',
      illumination,
      phaseIcon: '🌔',
      esotericSecret: 'Detayları mükemmelleştirme, sabırla olgunlaştırma ve zirveye hazırlanma evresi.'
    };
  } else if (diff < 202.5) {
    return {
      phaseName: 'Dolunay Zirvesi',
      illumination,
      phaseIcon: '🌕',
      esotericSecret: 'Gizli olanın görünür olması, duygusal/ruhsal tamamlanma ve yüksek farkındalık ışığı.'
    };
  } else if (diff < 247.5) {
    return {
      phaseName: 'Küçülen (Dağıtan) Ay',
      illumination,
      phaseIcon: '🌖',
      esotericSecret: 'Kazanılan deneyimi paylaşma, şükran duyma ve fazlalıkları sadeleştirme zamanı.'
    };
  } else if (diff < 292.5) {
    return {
      phaseName: 'Son Dördün Dönemeçi',
      illumination,
      phaseIcon: '🌗',
      esotericSecret: 'İçsel muhasebe; artık ruhunuza hizmet etmeyen alışkanlıkları ve yükleri çözme evresi.'
    };
  } else {
    return {
      phaseName: 'Balsamik (Karanlık) Ay',
      illumination,
      phaseIcon: '🌘',
      esotericSecret: 'Derin arınma, dinlenme, affetme ve yeni doğuş öncesi ruhsal detoks zamanı.'
    };
  }
}

// Essential Dignities (Rulership, Exaltation, Detriment, Fall) per planet & sign (-12 to +12)
const PLANET_SIGN_DIGNITY: Record<string, Record<string, number>> = {
  'Güneş': { 'Aslan': 12, 'Koç': 10, 'Yay': 5, 'Kova': -10, 'Terazi': -12 },
  'Ay': { 'Yengeç': 12, 'Boğa': 10, 'Balık': 6, 'Oğlak': -10, 'Akrep': -12 },
  'Merkür': { 'İkizler': 12, 'Başak': 12, 'Kova': 6, 'Terazi': 4, 'Yay': -10, 'Balık': -12 },
  'Venüs': { 'Boğa': 12, 'Terazi': 12, 'Balık': 10, 'Yengeç': 4, 'Koç': -10, 'Akrep': -10, 'Başak': -12 },
  'Mars': { 'Koç': 12, 'Akrep': 11, 'Oğlak': 10, 'Aslan': 5, 'Boğa': -10, 'Terazi': -10, 'Yengeç': -12 },
  'Jüpiter': { 'Yay': 12, 'Balık': 11, 'Yengeç': 10, 'Koç': 4, 'İkizler': -10, 'Başak': -10, 'Oğlak': -12 },
  'Satürn': { 'Oğlak': 12, 'Kova': 11, 'Terazi': 10, 'Boğa': 4, 'Yengeç': -10, 'Aslan': -10, 'Koç': -12 },
  'Uranüs': { 'Kova': 11, 'İkizler': 6, 'Akrep': 6, 'Boğa': -8, 'Aslan': -10 },
  'Neptün': { 'Balık': 12, 'Yengeç': 7, 'Yay': 5, 'Başak': -10, 'Oğlak': -6 },
  'Plüton': { 'Akrep': 12, 'Koç': 6, 'Oğlak': 5, 'Boğa': -10, 'Terazi': -6 }
};

function getPlanetDignityScore(planet: AstroPoint | undefined, allowRetroBonus = false): number {
  if (!planet) return 0;
  const table = PLANET_SIGN_DIGNITY[planet.name];
  let score = table ? (table[planet.sign] ?? 0) : 0;
  if (planet.isRetrograde) {
    score += allowRetroBonus ? 3 : -7;
  }
  return score;
}

function buildDetailedCosmicBarometer(
  planets: AstroPoint[],
  aspects: { p1: string; p2: string; aspectType: string; orb: number; isHarmonious: boolean; house1?: number; house2?: number }[],
  isPersonal: boolean,
  natalHouses?: AstroPoint[],
  natalPlanets?: AstroPoint[]
): DetailedCosmicBarometer {
  const getPlanet = (name: string) => planets.find(p => p.name === name);
  const sun = getPlanet('Güneş');
  const moon = getPlanet('Ay');
  const mercury = getPlanet('Merkür');
  const venus = getPlanet('Venüs');
  const mars = getPlanet('Mars');
  const jupiter = getPlanet('Jüpiter');
  const saturn = getPlanet('Satürn');
  const uranus = getPlanet('Uranüs');
  const neptune = getPlanet('Neptün');
  const pluto = getPlanet('Plüton');
  const chiron = getPlanet('Kiron');
  const northNode = getPlanet('Kuzey Ay Düğümü');

  const FIRE_SIGNS = ['Koç', 'Aslan', 'Yay'];
  const EARTH_SIGNS = ['Boğa', 'Başak', 'Oğlak'];
  const AIR_SIGNS = ['İkizler', 'Terazi', 'Kova'];
  const WATER_SIGNS = ['Yengeç', 'Akrep', 'Balık'];

  const CARDINAL_SIGNS = ['Koç', 'Yengeç', 'Terazi', 'Oğlak'];
  const FIXED_SIGNS = ['Boğa', 'Aslan', 'Akrep', 'Kova'];
  const MUTABLE_SIGNS = ['İkizler', 'Başak', 'Yay', 'Balık'];

  const addSignElemAndMod = (sign: string, weight: number, counters: { fire: number; earth: number; air: number; water: number; card: number; fix: number; mut: number }) => {
    if (FIRE_SIGNS.includes(sign)) counters.fire += weight;
    else if (EARTH_SIGNS.includes(sign)) counters.earth += weight;
    else if (AIR_SIGNS.includes(sign)) counters.air += weight;
    else if (WATER_SIGNS.includes(sign)) counters.water += weight;

    if (CARDINAL_SIGNS.includes(sign)) counters.card += weight;
    else if (FIXED_SIGNS.includes(sign)) counters.fix += weight;
    else if (MUTABLE_SIGNS.includes(sign)) counters.mut += weight;
  };

  // 1. Calculate Authentic Weighted Element & Modality Balance
  const counters = { fire: 0, earth: 0, air: 0, water: 0, card: 0, fix: 0, mut: 0 };

  if (isPersonal && natalPlanets && natalPlanets.length > 0) {
    // A) Kişinin kendi doğum haritası element imzası (%40 baz)
    for (const np of natalPlanets) {
      const nw = (np.name === 'Güneş' || np.name === 'Ay' || np.name === 'Yükselen (ASC)') ? 2.0
        : ['Merkür', 'Venüs', 'Mars', 'Tepe Noktası (MC)'].includes(np.name) ? 1.3
        : ['Jüpiter', 'Satürn'].includes(np.name) ? 0.9 : 0.5;
      addSignElemAndMod(np.sign, nw, counters);
    }

    // B) Transit gezegenlerin kişinin haritasında tetiklediği kişisel evlerin element karşılığı (%35 aktif ev etkisi)
    // Ateş Evleri: 1, 5, 9 | Toprak Evleri: 2, 6, 10 | Hava Evleri: 3, 7, 11 | Su Evleri: 4, 8, 12
    for (const tp of planets) {
      const h = tp.house || (natalHouses && natalHouses.length > 0 ? getHouseFromLongitude(tp.longitude, natalHouses) : 1);
      const hw = (tp.name === 'Güneş' || tp.name === 'Ay') ? 2.4
        : ['Merkür', 'Venüs', 'Mars'].includes(tp.name) ? 1.6
        : ['Jüpiter', 'Satürn'].includes(tp.name) ? 1.2 : 0.7;

      if ([1, 5, 9].includes(h)) counters.fire += hw;
      else if ([2, 6, 10].includes(h)) counters.earth += hw;
      else if ([3, 7, 11].includes(h)) counters.air += hw;
      else if ([4, 8, 12].includes(h)) counters.water += hw;

      if ([1, 4, 7, 10].includes(h)) counters.card += hw;
      else if ([2, 5, 8, 11].includes(h)) counters.fix += hw;
      else if ([3, 6, 9, 12].includes(h)) counters.mut += hw;
    }

    // C) O gün tam açı (orb <= 3.5°) alan natal gezegenlerin burç elementi (%25 anlık tetiklenme)
    for (const asp of aspects) {
      if (asp.orb > 3.5) continue;
      const targetNatal = natalPlanets.find(np => np.name === asp.p2);
      if (targetNatal) {
        const orbBoost = Math.max(0.4, (3.6 - asp.orb) * 0.9);
        addSignElemAndMod(targetNatal.sign, orbBoost, counters);
      }
    }
  } else {
    // Kolektif Gökyüzü (Mundane): Doğrudan gökyüzü gezegenlerinin burç dağılımı
    for (const p of planets) {
      const w = (p.name === 'Güneş' || p.name === 'Ay') ? 2.2
        : ['Merkür', 'Venüs', 'Mars'].includes(p.name) ? 1.5
        : ['Jüpiter', 'Satürn'].includes(p.name) ? 1.2
        : ['Uranüs', 'Neptün', 'Plüton'].includes(p.name) ? 1.0 : 0.6;
      addSignElemAndMod(p.sign, w, counters);
    }
  }

  const fireWeight = counters.fire;
  const earthWeight = counters.earth;
  const airWeight = counters.air;
  const waterWeight = counters.water;
  const cardinalWeight = counters.card;
  const fixedWeight = counters.fix;
  const mutableWeight = counters.mut;

  const totalElemWeight = Math.max(1, fireWeight + earthWeight + airWeight + waterWeight);
  const firePct = Math.round((fireWeight / totalElemWeight) * 100);
  const earthPct = Math.round((earthWeight / totalElemWeight) * 100);
  const airPct = Math.round((airWeight / totalElemWeight) * 100);
  const waterPct = Math.max(0, 100 - (firePct + earthPct + airPct));

  const totalModWeight = Math.max(1, cardinalWeight + fixedWeight + mutableWeight);
  const cardinalPct = (cardinalWeight / totalModWeight) * 100; // ideal neutral ~33.3%
  const fixedPct = (fixedWeight / totalModWeight) * 100;
  const mutablePct = (mutableWeight / totalModWeight) * 100;

  const elemArr = [
    { name: 'Ateş', pct: firePct, dom: 'Ateş Baskın: Cesaret, vizyon ve yaratıcı kıvılcım yüksek.', lack: 'Ateş Düşük: Motivasyon düşüklüğüne karşı bedeninizi hareketlendirin ve güneşe çıkın.' },
    { name: 'Toprak', pct: earthPct, dom: 'Toprak Baskın: Somut üretim, sabır ve gerçekçi inşa enerjisi hakim.', lack: 'Toprak Düşük: Zihinsel/duygusal dağılmaya karşı yarım işleri bitirin ve topraklanın.' },
    { name: 'Hava', pct: airPct, dom: 'Hava Baskın: İletişim, fikir alışverişi ve zihinsel hız ön planda.', lack: 'Hava Düşük: Sabit fikirliliğe kapılmamak için farklı bakış açılarını dinleyin.' },
    { name: 'Su', pct: waterPct, dom: 'Su Baskın: Empati, rüyalar, derin sezgi ve ruhsal duyarlılık güçlü.', lack: 'Su Düşük: Aşırı mantık ve katılığa karşı kalbinizi ve şefkati devreye sokun.' }
  ].sort((a, b) => b.pct - a.pct);

  const dominantElem = elemArr[0];
  const lackingElem = elemArr[elemArr.length - 1];

  // Exact Longitudes for Lunar Phase & Micro-Harmonics
  const sunLon = sun?.longitude ?? 0;
  const moonLon = moon?.longitude ?? 90;
  const marsLon = mars?.longitude ?? 180;
  const mercLon = mercury?.longitude ?? 45;
  const venLon = venus?.longitude ?? 120;
  const jupLon = jupiter?.longitude ?? 240;
  const satLon = saturn?.longitude ?? 300;
  const nepLon = neptune?.longitude ?? 330;

  const degToRad = (d: number) => (d * Math.PI) / 180;
  const natalSun = isPersonal && natalPlanets ? natalPlanets.find(np => np.name === 'Güneş') : undefined;
  const natalMoon = isPersonal && natalPlanets ? natalPlanets.find(np => np.name === 'Ay') : undefined;
  const baseLunarPhase = calculateLunarPhaseSignature(sunLon, moonLon);
  const moonPersonalHouse = (isPersonal && moon)
    ? (moon.house || (natalHouses && natalHouses.length > 0 ? getHouseFromLongitude(moon.longitude, natalHouses) : undefined))
    : undefined;
  const moonHouseArea = moonPersonalHouse ? (LIFE_AREA_DESCRIPTIONS[moonPersonalHouse] || HOUSE_SHORT_THEMES[moonPersonalHouse]) : '';
  const lunarPhase: EsotericSkySignature['lunarPhase'] = (isPersonal && moonPersonalHouse)
    ? {
        ...baseLunarPhase,
        moonSign: moon?.sign,
        moonDegree: moon?.degreeInSign,
        moonHouse: moonPersonalHouse,
        esotericSecret: `${baseLunarPhase.esotericSecret} Bugün Transit Ay ${moon?.sign || ''} burcunda (${moon?.degreeInSign ?? 0}°) ve ${moonPersonalHouse}. evinizde (${LIFE_AREA_NAMES[moonPersonalHouse] || ''}) ilerlerken duygusal odağınızı doğrudan ${moonHouseArea} konularına taşıyor${natalMoon ? `; Natal Ay'ınız (${natalMoon.sign}) ile kurduğu rezonans içsel sezgilerinizi bu yaşam alanında harekete geçiriyor.` : '.'}`
      }
    : {
        ...baseLunarPhase,
        moonSign: moon?.sign,
        moonDegree: moon?.degreeInSign,
        esotericSecret: `${baseLunarPhase.esotericSecret} Bugün Ay ${moon?.sign || ''} burcunda (${moon?.degreeInSign ?? 0}°) seyahat ederek kolektif duygusal ritmi bu burcun frekansıyla şekillendiriyor.`
      };

  // Active Chakra & Sephirah from the tightest aspect's leading planet (or Moon)
  const sortedByOrb = [...aspects].sort((a, b) => a.orb - b.orb);
  const topPersonalAsp = sortedByOrb[0];
  const leadPlanetName = (isPersonal
    ? (CHAKRA_SEPHIRAH_MAP[topPersonalAsp?.p2] ? topPersonalAsp?.p2 : topPersonalAsp?.p1)
    : topPersonalAsp?.p1) || moon?.name || 'Güneş';
  const baseChakraMeta = CHAKRA_SEPHIRAH_MAP[leadPlanetName] || CHAKRA_SEPHIRAH_MAP['Güneş'];
  const personalTargetHouse = isPersonal ? (topPersonalAsp?.house2 || topPersonalAsp?.house1 || moonPersonalHouse) : undefined;
  const personalTargetArea = personalTargetHouse ? (LIFE_AREA_DESCRIPTIONS[personalTargetHouse] || HOUSE_SHORT_THEMES[personalTargetHouse]) : '';
  const chakraMeta = (isPersonal && topPersonalAsp && personalTargetArea)
    ? {
        ...baseChakraMeta,
        guidance: `Transit ${topPersonalAsp.p1} ile Natal ${topPersonalAsp.p2} etkileşimi bugün ${personalTargetArea} konularını uyandırıyor. ${baseChakraMeta.guidance}`
      }
    : baseChakraMeta;

  /**
   * Normalized Orb-Weighted Aspect Evaluator (-26 to +26)
   * Prevents cumulative runaway inflation when there are many aspects!
   */
  // Classical "İntikal-i Nur" (Translation of Light):
  // Slow outer-planet pairs only act as a full daily event on days when a Fast/Personal planet (Sun, Moon, Mercury, Venus, Mars) aspects one of them!
  const FAST_LIGHT_CARRIERS = ['Güneş', 'Ay', 'Merkür', 'Venüs', 'Mars', 'Yükselen (ASC)', 'Tepe Noktası (MC)'];
  const SLOW_GENERATIONAL = ['Uranüs', 'Neptün', 'Plüton', 'Kiron', 'Kuzey Ay Düğümü', 'Lilith'];
  const litSlowPlanets = new Set<string>();
  for (const asp of aspects) {
    if (asp.orb > 3.2) continue;
    if (FAST_LIGHT_CARRIERS.includes(asp.p1) && SLOW_GENERATIONAL.includes(asp.p2)) litSlowPlanets.add(asp.p2);
    if (FAST_LIGHT_CARRIERS.includes(asp.p2) && SLOW_GENERATIONAL.includes(asp.p1)) litSlowPlanets.add(asp.p1);
  }

  const evalNormalizedAspectImpact = (
    primaryPlanets: string[],
    disruptorPlanets: string[] = [],
    conjunctionBenefics: string[] = ['Jüpiter', 'Venüs', 'Güneş', 'Şans Noktası (POF)'],
    isHealingChannel = false
  ): { scoreDelta: number; netTrend: number } => {
    let weightedValenceSum = 0;
    let totalOrbWeight = 0;

    for (const asp of aspects) {
      if (asp.orb > 4.2) continue;
      const p1Match = primaryPlanets.includes(asp.p1);
      const p2Match = primaryPlanets.includes(asp.p2);
      if (!p1Match && !p2Match) continue;

      // İntikal-i Nur: If both planets are slow generational planets in mundane sky, only give full weight if a fast planet is translating light to them today (or orb <= 0.3°)
      const bothSlow = !isPersonal && SLOW_GENERATIONAL.includes(asp.p1) && SLOW_GENERATIONAL.includes(asp.p2);
      const isLitToday = litSlowPlanets.has(asp.p1) || litSlowPlanets.has(asp.p2) || asp.orb <= 0.3;
      const lightTranslationFactor = (bothSlow && !isLitToday) ? 0.15 : 1.0;

      // Primary relevance: both planets in group = 1.25x, one planet in group = 1.0x
      const relevance = ((p1Match && p2Match) ? 1.25 : 1.0) * lightTranslationFactor;
      const orbProximity = Math.pow(Math.max(0, (4.2 - asp.orb) / 4.2), 1.25);
      const w = orbProximity * relevance;

      const involvesChiron = asp.p1 === 'Kiron' || asp.p2 === 'Kiron';

      let valence = 0;
      if (asp.aspectType === 'Üçgen') {
        valence = 1.0;
      } else if (asp.aspectType === 'Sekstil') {
        valence = 0.78;
      } else if (asp.aspectType === 'Kare') {
        valence = (isHealingChannel && involvesChiron) ? 0.25 : -1.0;
      } else if (asp.aspectType === 'Karşıt') {
        // Chiron oppositions trigger cathartic wound-healing awareness in the healing dimension (while penalizing relational/personal comfort elsewhere)
        valence = (isHealingChannel && involvesChiron) ? 0.35 : -0.88;
      } else if (asp.aspectType === 'Görmeyen') {
        valence = -0.65;
      } else if (asp.aspectType === 'Kavuşum') {
        const otherP = p1Match ? asp.p2 : asp.p1;
        if (conjunctionBenefics.includes(otherP)) {
          valence = 0.9;
        } else if (['Satürn', 'Mars', 'Plüton', 'Kiron', 'Lilith'].includes(otherP)) {
          valence = -0.8;
        } else {
          valence = 0.25;
        }
      }

      // If a disruptor planet is hitting our primary planet with a hard aspect, amplify the penalty
      const involvesDisruptor = disruptorPlanets.includes(asp.p1) || disruptorPlanets.includes(asp.p2);
      if (involvesDisruptor && valence < 0) {
        valence *= 1.25;
      }

      weightedValenceSum += valence * w;
      totalOrbWeight += w;
    }

    if (totalOrbWeight === 0) {
      return { scoreDelta: 0, netTrend: 0 };
    }

    // Damped average: divides by (totalOrbWeight + 0.75) so a single weak aspect doesn't swing 100%,
    // and 10 aspects don't snowball above 1.0!
    const normalizedRatio = clampNum(weightedValenceSum / (totalOrbWeight + 0.42), -1.0, 1.0);
    return {
      scoreDelta: normalizedRatio * 29,
      netTrend: normalizedRatio
    };
  };

  // ==========================================================================
  // A) 4 CORE FREQUENCY CHANNELS (Neutral Base = 54, Range = 22% to 92%)
  // ==========================================================================
  const fizAspect = evalNormalizedAspectImpact(['Güneş', 'Mars'], ['Satürn', 'Neptün']);
  const duyAspect = evalNormalizedAspectImpact(['Ay', 'Venüs'], ['Satürn', 'Plüton', 'Mars']);
  const entAspect = evalNormalizedAspectImpact(['Merkür', 'Uranüs'], ['Neptün', 'Mars']);
  const ruhAspect = evalNormalizedAspectImpact(['Neptün', 'Plüton', 'Ay', 'Kiron', 'Kuzey Ay Düğümü'], ['Satürn'], ['Jüpiter', 'Venüs', 'Neptün', 'Plüton', 'Kuzey Ay Düğümü'], true);

  const getPersonalOrSkyDignity = (tp: AstroPoint | undefined, favHouses: number[], chalHouses: number[], allowRetro = false) => {
    const tDig = getPlanetDignityScore(tp, allowRetro);
    if (!isPersonal || !natalPlanets || natalPlanets.length === 0) return tDig;
    const np = tp ? natalPlanets.find(x => x.name === tp.name) : undefined;
    const nDig = getPlanetDignityScore(np, allowRetro);
    const h = tp?.house || (tp && natalHouses && natalHouses.length > 0 ? getHouseFromLongitude(tp.longitude, natalHouses) : 1);
    const houseBonus = favHouses.includes(h) ? 6 : chalHouses.includes(h) ? -5 : 1;
    return (tDig * 0.35) + (nDig * 0.45) + houseBonus;
  };

  const sunDig = getPersonalOrSkyDignity(sun, [1, 5, 9, 10, 11], [8, 12]);
  const moonDig = getPersonalOrSkyDignity(moon, [1, 2, 4, 5, 7, 11], [6, 8, 12]);
  const mercDig = getPersonalOrSkyDignity(mercury, [1, 3, 6, 9, 10, 11], [12]);
  const venDig = getPersonalOrSkyDignity(venus, [1, 2, 4, 5, 7, 10, 11], [6, 8, 12]);
  const marsDig = getPersonalOrSkyDignity(mars, [1, 3, 5, 6, 10, 11], [4, 7, 12]);
  const jupDig = getPersonalOrSkyDignity(jupiter, [1, 2, 4, 5, 7, 9, 10, 11], [6, 8, 12]);
  const satDig = getPersonalOrSkyDignity(saturn, [2, 3, 6, 10, 11], [1, 4, 5, 7, 12]);
  const uraDig = getPersonalOrSkyDignity(uranus, [1, 3, 5, 9, 11], [2, 4, 8]);
  const nepDig = getPersonalOrSkyDignity(neptune, [4, 5, 9, 11, 12], [2, 6], true);
  const pluDig = getPersonalOrSkyDignity(pluto, [1, 8, 10], [4, 7], true);

  const personalPhaseSeed = (isPersonal && natalSun && natalMoon)
    ? ((natalSun.longitude + natalMoon.longitude) * 0.65)
    : 0;

  // Subtle hourly degree wave (-4 to +4), shifted by personal natal seed in personal mode
  const microFiz = Math.sin(degToRad(moonLon * 2 + marsLon + personalPhaseSeed)) * 4;
  const microDuy = Math.cos(degToRad(moonLon * 2 - venLon + personalPhaseSeed)) * 4;
  const microEnt = Math.sin(degToRad(mercLon * 2 + moonLon + personalPhaseSeed)) * 4;
  const microRuh = Math.cos(degToRad(nepLon * 2 + moonLon + personalPhaseSeed)) * 4;

  // Element deviation from 25% neutral average
  const fireEarthDev = ((firePct + earthPct) - 50) * 0.22;
  const waterDev = (waterPct - 25) * 0.32;
  const airDev = (airPct - 25) * 0.32;

  let fizRaw = 54 + fizAspect.scoreDelta + (sunDig + marsDig) * 0.55 + fireEarthDev + microFiz;
  let duyRaw = 54 + duyAspect.scoreDelta + (moonDig + venDig) * 0.55 + waterDev + microDuy;
  let entRaw = 54 + entAspect.scoreDelta + (mercDig + uraDig) * 0.55 + airDev + microEnt;
  let ruhRaw = 54 + ruhAspect.scoreDelta + (nepDig + moonDig) * 0.50 + waterDev * 0.8 + microRuh;

  // Personal House adjustments for Moon/Sun
  if (isPersonal && natalHouses && natalHouses.length > 0 && moon) {
    const mHouse = moon.house || getHouseFromLongitude(moon.longitude, natalHouses);
    if ([1, 5, 6].includes(mHouse)) fizRaw += 6;
    else if ([12, 4, 8].includes(mHouse)) { fizRaw -= 5; ruhRaw += 8; }
    if ([4, 5, 7].includes(mHouse)) duyRaw += 6;
    if ([3, 9, 10, 11].includes(mHouse)) entRaw += 6;
  }

  const fizScore = Math.round(clampNum(fizRaw, 22, 92));
  const duyScore = Math.round(clampNum(duyRaw, 20, 92));
  const entScore = Math.round(clampNum(entRaw, 22, 92));
  const ruhScore = Math.round(clampNum(ruhRaw, 24, 93));

  const coreEnergies: CosmicCoreEnergyItem[] = [
    {
      code: 'EYLEM',
      label: 'Yaşam Gücü & Eylem',
      statusText: fizScore >= 70 ? 'Yüksek Canlılık & Cesaret' : fizScore >= 48 ? 'Dengeli Fiziksel Tempo' : 'Bedeninizi Dinlendirin',
      score: fizScore,
      trend: fizAspect.netTrend >= -0.05 ? 'up' : 'down',
      colorHex: '#F97316'
    },
    {
      code: 'KALP',
      label: 'Kalp & Duygu Dengesi',
      statusText: duyScore >= 70 ? 'Akıcı, Şefkatli & Huzurlu' : duyScore >= 48 ? 'Sakin & Gözlemci Akış' : 'Alınganlığa Dikkat',
      score: duyScore,
      trend: duyAspect.netTrend >= -0.05 ? 'up' : 'down',
      colorHex: '#10B981'
    },
    {
      code: 'ZİHİN',
      label: 'Zihinsel Berraklık',
      statusText: entScore >= 70 ? 'Keskin Analiz & Net Karar' : entScore >= 48 ? 'Stratejik & Ölçülü Odak' : 'Zihinsel Yükü Azaltın',
      score: entScore,
      trend: entAspect.netTrend >= -0.05 ? 'up' : 'down',
      colorHex: '#0EA5E9'
    },
    {
      code: 'SEZGİ',
      label: 'Ruhsal Uyanış & Sezgi',
      statusText: ruhScore >= 70 ? 'Güçlü Eşzamanlılık & İlhâm' : ruhScore >= 48 ? 'İç Sese & İşaretlere Açık' : 'Topraklanma & Merkezlenme',
      score: ruhScore,
      trend: ruhAspect.netTrend >= -0.05 ? 'up' : 'down',
      colorHex: '#A855F7'
    }
  ];

  // ==========================================================================
  // B) 8 DISTINCT PLANETARY LIFE DIMENSIONS (Zero Overlap Between Rulers)
  // ==========================================================================

  // 1. Özgüven & İrade Duruşu (Yönetici: Güneş & Yükselen — Öz-değer ve görünür irade)
  const infAsp = evalNormalizedAspectImpact(['Güneş', 'Yükselen (ASC)'], ['Satürn', 'Neptün']);
  const attrInfluence = 56
    + infAsp.scoreDelta
    + sunDig * 0.85
    + (firePct - 25) * 0.22
    + Math.sin(degToRad(sunLon * 2)) * 3;

  // 2. Eylem & İş Bitirme Gücü (Yönetici: Mars & Tepe Noktası — Cesaret, somut atılım ve hedef)
  const progAsp = evalNormalizedAspectImpact(['Mars', 'Tepe Noktası (MC)'], ['Satürn', 'Neptün']);
  const attrProgress = 56
    + progAsp.scoreDelta
    + marsDig * 0.85
    + (cardinalPct - 33.3) * 0.22
    + Math.cos(degToRad(marsLon * 2)) * 3;

  // 3. Zihinsel Analiz & Odak (Yönetici: Merkür — Düşünce berraklığı, öğrenme ve strateji)
  const cogAsp = evalNormalizedAspectImpact(['Merkür'], ['Neptün', 'Mars']);
  const attrCognition = 56
    + cogAsp.scoreDelta
    + mercDig * 0.85
    + (airPct - 25) * 0.22
    + Math.sin(degToRad(mercLon * 2)) * 3;

  // 4. Sosyal Ahenk & İlişkiler (Yönetici: Venüs — Sevgi dili, uzlaşı, diplomasi ve çekim)
  const dipAsp = evalNormalizedAspectImpact(['Venüs'], ['Mars', 'Plüton', 'Satürn']);
  const attrDiplomacy = 56
    + dipAsp.scoreDelta
    + venDig * 0.85
    + ((airPct + waterPct) - 50) * 0.16
    + Math.cos(degToRad(venLon * 2)) * 3;

  // 5. Sabır & Sınır Kalkanı (Yönetici: Satürn — Öz disiplin, istikrar ve ruhsal sınır koruma)
  const endAsp = evalNormalizedAspectImpact(['Satürn'], ['Uranüs', 'Mars']);
  const attrEndurance = 56
    + endAsp.scoreDelta
    + satDig * 0.85
    + (earthPct - 25) * 0.25
    + (fixedPct - mutablePct) * 0.18
    + Math.sin(degToRad(satLon * 2)) * 3;

  // 6. Değişime & Yeniliğe Uyum (Yönetici: Uranüs — Esneklik, çeviklik ve ani manevra kabiliyeti)
  const mobAsp = evalNormalizedAspectImpact(['Uranüs'], ['Satürn']);
  const attrMobility = 56
    + mobAsp.scoreDelta
    + uraDig * 0.85
    + (mutablePct - fixedPct) * 0.28
    + Math.cos(degToRad((uranus?.longitude ?? 60) * 2 + moonLon)) * 3;

  // 7. Bereket & Doğal Kısmet (Yönetici: Jüpiter & Şans Noktası — Fırsatlar, büyüme ve bolluk)
  const luckAsp = evalNormalizedAspectImpact(['Jüpiter', 'Şans Noktası (POF)'], ['Satürn', 'Kiron']);
  const attrLuck = 56
    + luckAsp.scoreDelta
    + jupDig * 0.85
    + Math.sin(degToRad(jupLon * 2 + venLon)) * 3.5;

  // 8. Ruhsal Şifa & Kadersel Akış (Yönetici: Neptün, Plüton, Kiron, K. Ay Düğümü & Vertex — Arınma ve eşzamanlılık)
  const healAsp = evalNormalizedAspectImpact(['Kiron', 'Neptün', 'Plüton', 'Kuzey Ay Düğümü', 'Vertex (Vx)'], ['Mars', 'Satürn'], ['Venüs', 'Jüpiter', 'Neptün', 'Plüton', 'Güneş', 'Kuzey Ay Düğümü'], true);
  const attrHealing = 56
    + healAsp.scoreDelta
    + (nepDig * 0.55 + pluDig * 0.30)
    + Math.max(0, waterPct - 25) * 0.25
    + Math.cos(degToRad((chiron?.longitude ?? 0) + nepLon + moonLon)) * 3.5;

  const toGauge = (
    id: CosmicAttributeGauge['id'],
    title: string,
    astroDrivers: string,
    rawVal: number,
    highSub: string,
    midSub: string,
    lowSub: string,
    isEsoteric = false
  ): CosmicAttributeGauge => {
    const pct = Math.round(clampNum(rawVal, 20, 90));
    const score10 = clampNum(Math.round(pct / 10), 2, 9);
    const subtitle = score10 >= 7 ? highSub : score10 >= 5 ? midSub : lowSub;
    return {
      id,
      title,
      astroDrivers,
      score: score10,
      percent: pct,
      subtitle,
      isEsoteric
    };
  };

  const attributes: CosmicAttributeGauge[] = [
    toGauge('influence', 'Özgüven & İrade Duruşu', 'Güneş • Yükselen', attrInfluence, 'Güçlü İrade & Doğal Karizma', 'Dengeli & Net Duruş', 'Geri Planda Gözlem Zamanı'),
    toGauge('progress', 'Eylem & İş Bitirme Gücü', 'Mars • Tepe Noktası', attrProgress, 'Cesur Atılım & Somut Sonuç', 'Adım Adım Kararlı İlerleme', 'Enerjiyi Zorlamadan Koruyun'),
    toGauge('cognition', 'Zihinsel Analiz & Odak', 'Merkür', attrCognition, 'Keskin İdrak & Net Karar', 'Dengeli & Analitik Düşünce', 'Zihinsel Dağınıklığa Dikkat'),
    toGauge('diplomacy', 'Sosyal Ahenk & İlişkiler', 'Venüs', attrDiplomacy, 'Tatlı Dil, Uzlaşı & Çekim', 'Yapıcı & Dengeli Diyalog', 'İlişkilerde Alınganlığa Dikkat'),
    toGauge('endurance', 'Sabır & Sınır Kalkanı', 'Satürn', attrEndurance, 'Sağlam Disiplin & Ruhsal Sınır', 'Sabırlı & Kontrollü Koruma', 'Ağır Sorumluluklarla Yüklenmeyin'),
    toGauge('mobility', 'Değişime & Yeniliğe Uyum', 'Uranüs • Değişken Nitelik', attrMobility, 'Çevik & Esnek Manevra Gücü', 'Akışla Uyumlu Tempo', 'Sabit Fikirlilikten Kaçının'),
    toGauge('luck', 'Bereket & Doğal Kısmet', 'Jüpiter • Şans Noktası', attrLuck, 'Açık Kısmet & Büyüme Fırsatı', 'Emeğin Karşılığını Alma', 'Risk Yerine Garanti Adımlar Atın'),
    toGauge('healing', 'Ruhsal Şifa & Kadersel Akış', 'Neptün • Kiron • K. Ay Düğümü', attrHealing, 'Yüksek Sezgi & Blokaj Çözümü', 'İçsel Onarım & İşaretleri Okuma', 'Zihni Dinlendirip Akışta Kalın', true)
  ];

  const mentalTone = entScore >= 70 ? 'Yüksek & Berrak' : entScore >= 50 ? 'Stratejik & Dengeli' : 'Dağınık / Dinlenme Gerek';
  const emotionalTone = duyScore >= 70 ? 'Yoğun & Sezgisel' : duyScore >= 50 ? 'Dengeli & Sakin' : 'Hassas / Sınır Koruma';
  const actionTone = fizScore >= 70 ? 'Dinamik & Kararlı' : fizScore >= 50 ? 'Ölçülü & İstikrarlı' : 'Temkinli / Gözlemde Kal';

  return {
    mental: { score: entScore, label: `${entScore}%`, tone: mentalTone },
    emotional: { score: duyScore, label: `${duyScore}%`, tone: emotionalTone },
    action: { score: fizScore, label: `${fizScore}%`, tone: actionTone },
    esotericSignature: {
      lunarPhase,
      elementBalance: {
        firePct,
        earthPct,
        airPct,
        waterPct,
        dominantLabel: dominantElem.dom,
        lackingAdvice: lackingElem.lack
      },
      chakraResonance: {
        chakraName: chakraMeta.chakra,
        sephirahName: chakraMeta.sephirah,
        activePlanet: leadPlanetName,
        guidance: chakraMeta.guidance
      }
    },
    coreEnergies,
    attributes
  };
}

export interface ChakraFrequencyFocusItem {
  chakraId: number;
  hz: number;
  shortName: string;
  fullName: string;
  color: string;
  planetSource: string;
  reason: string;
  rulingPlanetTr?: string;
  transitPlanet?: string;
  natalPlanet?: string;
  aspectType?: string;
  isHarmonious?: boolean;
  orb?: number;
  chartWorldBadge?: string;
}

export interface DailyChakraPrescription {
  mode: 'NATURAL_REST' | 'SINGLE_FOCUS' | 'MULTI_FOCUS';
  badge: string;
  headline: string;
  explanation: string;
  recommendedChakras: ChakraFrequencyFocusItem[];
  activeWorldsLabel?: string;
  isLunationDay?: boolean;
  lunationType?: 'Yeniay' | 'Dolunay' | null;
  hasFixedStarHit?: boolean;
  fixedStarName?: string | null;
  hasVertexOrNodeHit?: boolean;
  hasHard3DFriction?: boolean;
  hasHighSpiritualVoltage?: boolean;
  hasPowerActivation?: boolean;
  recommendedPlanetaryHoursTr?: string[];
  groundingDurationLabel?: string;
  breathTypeLabel?: '4-4-8 Nefes' | 'Pranayama Nefesi' | 'Doğal Sushumna Nefesi';
  resonanceColorName?: string;
  resonanceColorHex?: string;
  resonanceColorReason?: string;
}

const CHAKRA_CATALOG: Record<number, { chakraId: number; hz: number; shortName: string; fullName: string; color: string; defaultRulerTr: string }> = {
  1: { chakraId: 1, hz: 396, shortName: '1. Kök Çakra', fullName: '1. Katman: Kök Çakra (Muladhara)', color: '#EF4444', defaultRulerTr: 'Mars' },
  2: { chakraId: 2, hz: 417, shortName: '2. Sakral Çakra', fullName: '2. Katman: Sakral Çakra (Svadhisthana)', color: '#F97316', defaultRulerTr: 'Venüs' },
  3: { chakraId: 3, hz: 528, shortName: '3. Solar Pleksus', fullName: '3. Katman: Solar Pleksus (Manipura)', color: '#EAB308', defaultRulerTr: 'Güneş' },
  4: { chakraId: 4, hz: 639, shortName: '4. Kalp Çakrası', fullName: '4. Katman: Kalp Çakrası (Anahata)', color: '#10B981', defaultRulerTr: 'Ay' },
  5: { chakraId: 5, hz: 741, shortName: '5. Boğaz Çakrası', fullName: '5. Katman: Boğaz Çakrası (Vishuddha)', color: '#0EA5E9', defaultRulerTr: 'Merkür' },
  6: { chakraId: 6, hz: 852, shortName: '6. Üçüncü Göz', fullName: '6. Katman: Üçüncü Göz (Ajna)', color: '#6366F1', defaultRulerTr: 'Jüpiter' },
  7: { chakraId: 7, hz: 963, shortName: '7. Taç Çakra', fullName: '7. Katman: Taç Çakra (Sahasrara)', color: '#A855F7', defaultRulerTr: 'Satürn' },
};

/**
 * Klasik Ptolemaik Yöneticilik (Thema Mundi) & Hermetik 7 Küre (Gichtel 1696) Kuralına Göre
 * Gezegen, Burç ve 12 Evin (Bhava) Çakra & Yönetici Gezegen Eşleşmesi:
 * 1. Kök (396 Hz): Mars (+ Plüton) • Koç & Akrep • 1. Ev & 8. Ev
 * 2. Sakral (417 Hz): Venüs (+ Lilith) • Boğa & Terazi • 2. Ev & 7. Ev
 * 3. Solar Pleksus (528 Hz): Güneş • Aslan • 5. Ev
 * 4. Kalp (639 Hz): Ay (+ Kiron) • Yengeç • 4. Ev
 * 5. Boğaz (741 Hz): Merkür • İkizler & Başak • 3. Ev & 6. Ev
 * 6. Üçüncü Göz (852 Hz): Jüpiter (+ Neptün) • Yay & Balık • 9. Ev & 12. Ev
 * 7. Taç (963 Hz): Satürn (+ Uranüs) • Oğlak & Kova • 10. Ev & 11. Ev
 */
export function resolveChakraForPlanetOrSign(
  planetName: string,
  signName = ''
): { chakraId: number; hz: number; shortName: string; fullName: string; color: string; rulingPlanetTr: string } {
  if (planetName === 'Mars' || planetName === 'Plüton') {
    return { ...CHAKRA_CATALOG[1], rulingPlanetTr: 'Mars' };
  }
  if (planetName === 'Venüs' || planetName === 'Lilith' || planetName === 'Vertex (Vx)') {
    return { ...CHAKRA_CATALOG[2], rulingPlanetTr: 'Venüs' };
  }
  if (planetName === 'Güneş') {
    return { ...CHAKRA_CATALOG[3], rulingPlanetTr: 'Güneş' };
  }
  if (planetName === 'Ay' || planetName === 'Kiron') {
    return { ...CHAKRA_CATALOG[4], rulingPlanetTr: 'Ay' };
  }
  if (planetName === 'Merkür') {
    return { ...CHAKRA_CATALOG[5], rulingPlanetTr: 'Merkür' };
  }
  if (planetName === 'Jüpiter' || planetName === 'Neptün' || planetName === 'Kuzey Ay Düğümü') {
    return { ...CHAKRA_CATALOG[6], rulingPlanetTr: 'Jüpiter' };
  }
  if (planetName === 'Satürn' || planetName === 'Uranüs' || planetName === 'Tepe Noktası (MC)') {
    return { ...CHAKRA_CATALOG[7], rulingPlanetTr: 'Satürn' };
  }
  if (planetName === 'Yükselen (ASC)') {
    return { ...CHAKRA_CATALOG[1], rulingPlanetTr: 'Mars' };
  }

  const signToChakraAndRuler: Record<string, { id: number; ruler: string }> = {
    'Koç': { id: 1, ruler: 'Mars' },
    'Boğa': { id: 2, ruler: 'Venüs' },
    'İkizler': { id: 5, ruler: 'Merkür' },
    'Yengeç': { id: 4, ruler: 'Ay' },
    'Aslan': { id: 3, ruler: 'Güneş' },
    'Başak': { id: 5, ruler: 'Merkür' },
    'Terazi': { id: 2, ruler: 'Venüs' },
    'Akrep': { id: 1, ruler: 'Mars' },
    'Yay': { id: 6, ruler: 'Jüpiter' },
    'Oğlak': { id: 7, ruler: 'Satürn' },
    'Kova': { id: 7, ruler: 'Satürn' },
    'Balık': { id: 6, ruler: 'Jüpiter' },
  };
  const match = signToChakraAndRuler[signName] || { id: 4, ruler: 'Ay' };
  return { ...CHAKRA_CATALOG[match.id], rulingPlanetTr: match.ruler };
}

export function resolveChakraForHouse(
  houseNum: number
): { chakraId: number; hz: number; shortName: string; fullName: string; color: string; rulingPlanetTr: string } {
  const houseMap: Record<number, { id: number; ruler: string }> = {
    1: { id: 1, ruler: 'Mars' },
    2: { id: 2, ruler: 'Venüs' },
    3: { id: 5, ruler: 'Merkür' },
    4: { id: 4, ruler: 'Ay' },
    5: { id: 3, ruler: 'Güneş' },
    6: { id: 5, ruler: 'Merkür' },
    7: { id: 2, ruler: 'Venüs' },
    8: { id: 1, ruler: 'Mars' },
    9: { id: 6, ruler: 'Jüpiter' },
    10: { id: 7, ruler: 'Satürn' },
    11: { id: 7, ruler: 'Satürn' },
    12: { id: 6, ruler: 'Jüpiter' },
  };
  const m = houseMap[houseNum] || { id: 4, ruler: 'Ay' };
  return { ...CHAKRA_CATALOG[m.id], rulingPlanetTr: m.ruler };
}

export interface CurrentSkyOverview {
  headline: string;
  subHeadline: string;
  vibeNarrative: string;
  moonSign: string;
  moonDegree: number;
  moonMood: string;
  sunSign: string;
  sunDegree: number;
  barometer: DetailedCosmicBarometer;
  opportunities: PersonalGuidanceItem[];
  cautions: PersonalGuidanceItem[];
  topAspects: {
    p1: string;
    p2: string;
    aspectType: string;
    orb: number;
    badge: string;
    isHarmonious: boolean;
    summary: string;
  }[];
  chakraPrescription: DailyChakraPrescription;
}

const MOON_MOODS: Record<string, { mood: string; energy: string; doAction: string; dontAction: string }> = {
  'Koç': { mood: 'Atılgan, sabırsız ve cesur', energy: 'Yüksek', doAction: 'Yeni adımlar atın ve fiziksel enerjinizi eyleme dökün.', dontAction: 'Düşünmeden fevri kararlar almaktan ve sert çıkışlardan kaçının.' },
  'Boğa': { mood: 'Dingin, kararlı ve güven arayan', energy: 'Sakin & Kalıcı', doAction: 'Finansal konuları düzenleyin, bedeninizi dinlendirin ve somut işlere odaklanın.', dontAction: 'Aşırı inatçılıktan ve değişime direnç göstermekten kaçının.' },
  'İkizler': { mood: 'Meraklı, konuşkan ve hareketli', energy: 'Zihinsel & Hızlı', doAction: 'İletişim kurun, araştırın, yarım kalan görüşmeleri ve yazışmaları tamamlayın.', dontAction: 'Aynı anda çok şeye bölünüp zihninizi dağıtmaktan kaçının.' },
  'Yengeç': { mood: 'Hassas, koruyucu ve sezgisel', energy: 'İçe Dönük & Derin', doAction: 'Sevdiklerinize ve evinize vakit ayırın, iç sesinize ve rüyalarınıza güvenin.', dontAction: 'Aşırı alınganlık yapmaktan ve geçmiş kırgınlıklara saplanmaktan kaçının.' },
  'Aslan': { mood: 'Özgüvenli, cömert ve sahne odaklı', energy: 'Sıcak & Yaratıcı', doAction: 'Yaratıcı projelerinizi sergileyin, cesaretinizi ortaya koyun ve takdir edin.', dontAction: 'Ego savaşlarına girmekten ve aşırı gururdan kaçının.' },
  'Başak': { mood: 'Analitik, titiz ve düzenleyici', energy: 'Pratik & Odaklı', doAction: 'Dağınıklıkları toparlayın, detay gerektiren işleri bitirin ve sağlığınıza özen gösterin.', dontAction: 'Aşırı özeleştiri yapmaktan ve kusur arayarak kaygılanmaktan kaçının.' },
  'Terazi': { mood: 'Uyumlu, diplomatik ve estetik', energy: 'Dengeli & Sosyal', doAction: 'İlişkilerde uzlaşma sağlayın, adaleti gözetin ve estetik dokunuşlar yapın.', dontAction: 'Kararsızlıkta kilitlenmekten ve ' + 'herkesi memnun etmek için kendinizi unutmaktan kaçının.' },
  'Akrep': { mood: 'Derin, sezgisel ve dönüştürücü', energy: 'Yoğun & Manyetik', doAction: 'Gizli kalmış meseleleri çözün, stratejik planlar yapın ve arınmaya odaklanın.', dontAction: 'Kuşkuculuğa kapılmaktan ve gizli güç savaşlarına girmekten kaçının.' },
  'Yay': { mood: 'İyimser, vizyoner ve özgür', energy: 'Genişlemeci & Neşeli', doAction: 'Gelecek vizyonunuzu genişletin, yeni şeyler öğrenin ve umudunuzu tazeleyin.', dontAction: 'Gerçekleşmesi zor büyük vaatler vermekten ve detayları ihmal etmekten kaçının.' },
  'Oğlak': { mood: 'Disiplinli, sorumluluk sahibi ve gerçekçi', energy: 'Ciddi & Hedef Odaklı', doAction: 'Kariyer hedeflerinize odaklanın, somut ve kalıcı planlar yapın.', dontAction: 'Aşırı karamsarlığa kapılmaktan ve kendinize katı kurallar koymaktan kaçının.' },
  'Kova': { mood: 'Yenilikçi, özgür ve vizyoner', energy: 'Sıradışı & Kolektif', doAction: 'Özgün fikirlerinizi paylaşın, toplumsal faydaya ve teknolojiye alan açın.', dontAction: 'Duygulardan tamamen kopuk davranmaktan ve anlamsız asilik yapmaktan kaçının.' },
  'Balık': { mood: 'Şefkatli, ilham dolu ve akışta', energy: 'Süptil & Manevi', doAction: 'Meditasyon, sanat ve şifa çalışmalarına yönelin, sezgilerinize kulak verin.', dontAction: 'Sorumluluklardan kaçmaktan ve kurban psikolojisine bürünmekten kaçının.' },
};

const SIGN_FLAVORS: Record<string, { adj: string; style: string }> = {
  'Koç': { adj: 'cesur, öncü ve doğrudan', style: 'inisyatif alarak ve korkusuzca adım atarak' },
  'Boğa': { adj: 'dingin, sağlam ve güven odaklı', style: 'somut değerler üreterek ve sabırla inşa ederek' },
  'İkizler': { adj: 'zihinsel açıdan çevik, meraklı ve iletişim odaklı', style: 'yeni fikirler geliştirerek, konuşarak ve bağlantı kurarak' },
  'Yengeç': { adj: 'şefkatli, sezgisel ve koruyucu', style: 'duygusal bağları güçlendirerek ve iç sesinize kulak vererek' },
  'Aslan': { adj: 'özgüvenli, yaratıcı ve sıcak', style: 'kendi ışığınızı ortaya koyarak ve yürekten ifade ederek' },
  'Başak': { adj: 'analitik, özenli ve çözüm odaklı', style: 'detayları sadeleştirerek ve pratik düzen kurarak' },
  'Terazi': { adj: 'uzlaşmacı, zarif ve denge arayan', style: 'adil bir diyalog ve karşılıklı uyum kurarak' },
  'Akrep': { adj: 'derin, sezgisel ve dönüştürücü', style: 'yüzeyin altındaki gerçeği görerek ve stratejik adımlar atarak' },
  'Yay': { adj: 'vizyoner, iyimser ve özgürlükçü', style: 'ufkunuzu genişleterek ve büyük resme odaklanarak' },
  'Oğlak': { adj: 'disiplinli, kararlı ve gerçekçi', style: 'uzun vadeli sorumluluk alarak ve sağlam sınırlar çizerek' },
  'Kova': { adj: 'yenilikçi, özgün ve ezber bozan', style: 'alışılmış kalıpların dışına çıkarak ve bağımsız düşünerek' },
  'Balık': { adj: 'ilham dolu, empatik ve ruhsal', style: 'sezgisel akışa güvenerek ve şefkatle yaklaşarak' }
};

const TRANSIT_PLANET_GIFT: Record<string, string> = {
  'Güneş': 'yaşam enerjinizi, görünürlüğünüzü ve bilinçli iradenizi parlatırken',
  'Ay': 'duygusal sezgilerinizi, samimi bağ kurma ihtiyacınızı ve içsel akışınızı harekete geçirirken',
  'Merkür': 'zihinsel berraklığınızı, karar alma hızınızı ve iletişim becerinizi güçlendirirken',
  'Venüs': 'ilişkilerde uyumu, çekim gücünüzü, sevgi akışını ve maddi/manevi bereketi artırırken',
  'Mars': 'cesaretinizi, fiziksel motivasyonunuzu ve ertelediğiniz adımları atma gücünüzü ateşlerken',
  'Jüpiter': 'büyüme fırsatlarını, şansı, iyimserliği ve ufuk açıcı destekleri büyütürken',
  'Satürn': 'kalıcı yapı kurma gücünüzü, sabrınızı ve uzun vadeli güven inşa etme disiplininizi sağlamlaştırırken',
  'Uranüs': 'ani zihinsel uyanışları, sürpriz sıçramaları ve kalıpları kıran özgürleştirici yenilikleri tetiklerken',
  'Neptün': 'ruhsal ilhamınızı, yaratıcı hayal gücünüzü ve sezgisel şifa kanalınızı derinleştirirken',
  'Plüton': 'küllerinden doğan içsel gücünüzü, karizmanızı ve kökten yenilenme kapasitenizi açığa çıkarırken',
  'Kiron': 'geçmiş yaraları bilgeliğe dönüştüren derin bir içsel şifa ve kabullenme kapısı açarken',
  'Lilith': 'bastırılmış otantik gücünüzü ve boyun eğmeyen özgüveninizi uyandırırken',
  'Kuzey Ay Düğümü': 'sizi ruhsal tekamülünüze ve geleceğin kadersel fırsatlarına doğru çekerken',
  'Şans Noktası (POF)': 'doğal akışta gelen kısmet, sevinç ve zahmetsiz denge noktanızı aydınlatırken',
  'Vertex (Vx)': 'beklenmedik ama kadersel nitelikteki karşılaşmaları ve dönüm noktalarını hızlandırırken'
};

const TRANSIT_PLANET_CHALLENGE: Record<string, string> = {
  'Güneş': 'ego çatışmalarına, irade savaşlarına veya aşırı gurur kaynaklı gerilimlere çekebilir',
  'Ay': 'anlık duygusal dalgalanmalara, alınganlığa veya geçmişten gelen güvensizlik tepkilerine açık hale getirebilir',
  'Merkür': 'zihinsel aşırı yüklenmeye, yanlış anlaşılmalara veya aceleci ve keskin sözlere zemin hazırlayabilir',
  'Venüs': 'ilişkilerde beklenti krizlerine, değer sorgulamalarına veya gereksiz harcama eğilimine yol açabilir',
  'Mars': 'sabırsızlığa, ani öfke patlamalarına ve fevri restleşmelere karşı ekstra dikkat gerektirir',
  'Jüpiter': 'aşırı iyimserlikle boyunuzu aşan sözler vermeye, abartıya ve sınırları zorlamaya itebilir',
  'Satürn': 'gecikmeler, ağır sorumluluklar veya daralma hissi üzerinden dayanıklılığınızı ve sabrınızı sınayabilir',
  'Uranüs': 'beklenmedik plan değişiklikleri, huzursuzluk ve ani kopuş dürtüsüyle sinir sisteminizi zorlayabilir',
  'Neptün': 'belirsizlik, kafa karışıklığı, gerçeklerden kaçış veya yanılsama riskine karşı uyanık olmayı gerektirir',
  'Plüton': 'derin güç savaşları, kontrol takıntısı veya artık miadını doldurmuş bağları bırakma krizi doğurabilir',
  'Kiron': 'eski bir kırgınlığın veya yetersizlik hissinin tetiklenmesiyle duygusal hassasiyet yaratabilir',
  'Lilith': 'bastırılmış öfke, gölge kıskançlıklar veya keskin sınır ihlali tepkilerini yüzeye çıkarabilir',
  'Kuzey Ay Düğümü': 'alışkın olduğunuz konfor alanından çıkarken yaşadığınız içsel direnci görünür kılabilir',
  'Şans Noktası (POF)': 'kolaycılığa kaçma veya mevcut kısmeti fark edemeyip içsel huzuru dağıtma sınavı getirebilir',
  'Vertex (Vx)': 'kontrolünüz dışında gelişen kadersel karşılaşmalar ve ani yön değişimleriyle dengenizi sınayabilir'
};

const NATAL_PLANET_CORE: Record<string, string> = {
  'Güneş': 'temel kimliğinizi, yaşam amacınızı ve özgüven merkezinizi',
  'Ay': 'duygusal ihtiyaçlarınızı, içsel güvenlik alanınızı ve kalp huzurunuzu',
  'Merkür': 'düşünce yapınızı, öğrenme biçiminizi ve kendinizi ifade etme dilinizi',
  'Venüs': 'sevgi dilinizi, ilişki beklentilerinizi ve öz değer algınızı',
  'Mars': 'eylem tarzınızı, sınır koruma refleksinizi ve yaşam enerjinizi',
  'Jüpiter': 'hayat vizyonunuzu, inançlarınızı ve bolluk bilincinizi',
  'Satürn': 'sorumluluk bilincinizi, kariyer omurganızı ve sınırlarınızı',
  'Uranüs': 'bireysel özgünlüğünüzü ve özgürlük alanınızı',
  'Neptün': 'sezgisel dünyanızı, hayallerinizi ve ruhsal duyarlılığınızı',
  'Plüton': 'derin psikolojik gücünüzü ve krizleri dönüştürme potansiyelinizi',
  'Kiron': 'en hassas ruhsal yaranızı ve şifalanma kapasitenizi',
  'Lilith': 'tavizsiz doğanızı ve bastırılmış içgüdüsel gücünüzü',
  'Kuzey Ay Düğümü': 'bu hayattaki kadersel gelişim yönünüzü',
  'Şans Noktası (POF)': 'doğuştan gelen kısmet ve içsel neşe kaynağınızı',
  'Vertex (Vx)': 'kadersel kesişme ve önemli karşılaşma noktanızı',
  'Yükselen (ASC)': 'dış dünyaya sunduğunuz duruşu, beden enerjinizi ve kişisel başlangıçlarınızı',
  'Tepe Noktası (MC)': 'toplumsal hedeflerinizi, mesleki yönünüzü ve görünür başarınızı'
};

export interface PersonalGuidanceItem {
  text: string;
  astroTag?: string;
}

function capitalizeFirst(str: string): string {
  if (!str) return '';
  return str.charAt(0).toUpperCase() + str.slice(1);
}

type EnrichedSkyAspectItem = {
  p1: string;
  p2: string;
  p1Sign: string;
  p1Coord: string;
  p2Coord: string;
  aspectType: string;
  orb: number;
  isHarmonious: boolean;
  summary: string;
  badge: string;
};

function buildMundaneSynthesizedOpportunities(
  aspects: EnrichedSkyAspectItem[],
  moonSign: string,
  moonDeg: number,
  moonDoAction: string
): PersonalGuidanceItem[] {
  const items: PersonalGuidanceItem[] = [
    {
      text: moonDoAction,
      astroTag: `Ay ${moonSign} Burcunda (${moonDeg}°) • Günlük Duygusal Ritim`
    }
  ];

  // Group by target planet (p2) so two sky aspects hitting the same point are synthesized together
  const groups = new Map<string, EnrichedSkyAspectItem[]>();
  for (const asp of aspects) {
    const key = asp.p2;
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key)!.push(asp);
  }

  for (const [, group] of groups.entries()) {
    if (items.length >= 3) break;
    const primary = group[0];
    const signFlavor = SIGN_FLAVORS[primary.p1Sign] || { adj: 'akıcı', style: 'farkındalıkla hareket ederek' };
    const p1Gift = TRANSIT_PLANET_GIFT[primary.p1] || 'destekleyici bir akış sunarken';
    const p2Core = NATAL_PLANET_CORE[primary.p2] || 'günlük akışınızı';

    if (group.length === 1) {
      const actionPhrase = primary.aspectType === 'Üçgen'
        ? `${signFlavor.style} işlerinizi çok daha çabasız, doğal ve verimli bir şekilde sonuçlandırabilirsiniz.`
        : primary.aspectType === 'Sekstil'
        ? `${signFlavor.style} karşınıza çıkan iletişim ve girişim fırsatlarını somut kazanca dönüştürebilirsiniz.`
        : `${signFlavor.style} odaklandığınız konularda güçlü ve kalıcı bir başlangıç yapabilirsiniz.`;

      const text = `${capitalizeFirst(signFlavor.adj)} gökyüzü enerjisi, ${p1Gift} ${p2Core} destekliyor. Bugün ${actionPhrase}`;
      const astroTag = `Gökyüzü: ${primary.p1}${primary.p1Coord ? ` (${primary.p1Coord})` : ''} • ${primary.aspectType} • ${primary.p2}${primary.p2Coord ? ` (${primary.p2Coord})` : ''} [${primary.orb.toFixed(1)}°]`;
      items.push({ text, astroTag });
    } else {
      const second = group[1];
      const secondGift = TRANSIT_PLANET_GIFT[second.p1] || 'ekstra bir uyum kanalı açarken';
      const text = `Gökyüzünde çift yönlü destekleyici bir akış devrede: bir yandan ${p1Gift}, diğer yandan ${secondGift} ${p2Core} güçlendiriyor. Bugün ${signFlavor.style} önemli adımlarınızı güvenle hızlandırabilirsiniz.`;
      const astroTag = group
        .map(g => `${g.p1}${g.p1Coord ? ` (${g.p1Coord})` : ''} • ${g.aspectType}`)
        .join(' + ') + ` → ${primary.p2}${primary.p2Coord ? ` (${primary.p2Coord})` : ''}`;
      items.push({ text, astroTag });
    }
  }

  return items;
}

function buildMundaneSynthesizedCautions(
  aspects: EnrichedSkyAspectItem[],
  moonSign: string,
  moonDeg: number,
  moonDontAction: string
): PersonalGuidanceItem[] {
  const items: PersonalGuidanceItem[] = [
    {
      text: moonDontAction,
      astroTag: `Ay ${moonSign} Burcunda (${moonDeg}°) • Gölge Hassasiyet`
    }
  ];

  // Group by target planet (p2) so two challenging sky aspects hitting the same point are synthesized together
  const groups = new Map<string, EnrichedSkyAspectItem[]>();
  for (const asp of aspects) {
    const key = asp.p2;
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key)!.push(asp);
  }

  for (const [, group] of groups.entries()) {
    if (items.length >= 3) break;
    const primary = group[0];
    const signFlavor = SIGN_FLAVORS[primary.p1Sign] || { adj: 'yoğun', style: 'sakin ve dengeli kalarak' };
    const p1Challenge = TRANSIT_PLANET_CHALLENGE[primary.p1] || 'günlük akışta ekstra dikkat ve sabır gerektirebilir';
    const p2Core = NATAL_PLANET_CORE[primary.p2] || 'içsel dengenizi';

    if (group.length === 1) {
      const warningPhrase = primary.aspectType === 'Karşıt'
        ? 'İki uç arasında savrulmak veya zıtlaşmak yerine, ilişkilerde ve kararlarda orta yolu bulmaya özen gösterin.'
        : primary.aspectType === 'Kare'
        ? 'Yükselen içsel baskıyı fevri tepkilere dönüştürmeyin; sınırlarınızı koruyup stratejik ve sabırlı ilerleyin.'
        : primary.aspectType === 'Kavuşum'
        ? `Yoğunlaşan bu baskıyı aceleci kararlarla değil, ${signFlavor.style} yönetin.`
        : 'Kör noktalara ve ani yargılara kapılmadan önce şartların netleşmesini bekleyin.';

      const text = `${capitalizeFirst(p2Core)} etkileyen güncel gökyüzü açısı, sizi ${p1Challenge}. ${warningPhrase}`;
      const astroTag = `Gökyüzü: ${primary.p1}${primary.p1Coord ? ` (${primary.p1Coord})` : ''} • ${primary.aspectType} • ${primary.p2}${primary.p2Coord ? ` (${primary.p2Coord})` : ''} [${primary.orb.toFixed(1)}°]`;
      items.push({ text, astroTag });
    } else {
      const second = group[1];
      const secondChallenge = TRANSIT_PLANET_CHALLENGE[second.p1] || 'ekstra bir gerilim yaratabilir';
      const text = `${capitalizeFirst(p2Core)} üzerinde şu an çift yönlü bir gökyüzü baskısı var: bir yandan ${p1Challenge}, diğer yandan ${secondChallenge}. Bugün aceleci yargılardan kaçınıp ${signFlavor.style} süreci gözlemleyin.`;
      const astroTag = group
        .map(g => `${g.p1}${g.p1Coord ? ` (${g.p1Coord})` : ''} • ${g.aspectType}`)
        .join(' + ') + ` → ${primary.p2}${primary.p2Coord ? ` (${primary.p2Coord})` : ''}`;
      items.push({ text, astroTag });
    }
  }

  return items;
}

export function generateCurrentSkyOverview(
  allSkyPlanets: AstroPoint[],
  allSkyAspects: any[]
): CurrentSkyOverview | null {
  if (!allSkyPlanets || allSkyPlanets.length === 0) return null;

  const sun = allSkyPlanets.find(p => p.name === 'Güneş');
  const moon = allSkyPlanets.find(p => p.name === 'Ay');

  const moonSign = moon?.sign || 'Koç';
  const moonDeg = moon?.degreeInSign ?? 0;
  const sunSign = sun?.sign || 'Terazi';
  const sunDeg = sun?.degreeInSign ?? 0;

  const moonData = MOON_MOODS[moonSign] || MOON_MOODS['Koç'];

  // İntikal-i Nur (Işığın Taşınması): İki ağır kuşak gezegeni arasındaki aylarca süren açılar,
  // yalnızca o gün hızlı/kişisel bir gezegen (Güneş, Ay, Merkür, Venüs, Mars) o noktaya açı yapıp ışığı taşıyorsa (veya <= 0.3° tam pik ise) günün aktif olayı sayılır.
  const FAST_DAILY_PLANETS = ['Güneş', 'Ay', 'Merkür', 'Venüs', 'Mars'];
  const SLOW_OUTER_PLANETS = ['Uranüs', 'Neptün', 'Plüton', 'Kiron', 'Kuzey Ay Düğümü', 'Lilith'];
  const dailyLitOuterPlanets = new Set<string>();
  for (const a of (allSkyAspects || [])) {
    if (a.orb > 3.2) continue;
    if (FAST_DAILY_PLANETS.includes(a.planet1) && SLOW_OUTER_PLANETS.includes(a.planet2)) dailyLitOuterPlanets.add(a.planet2);
    if (FAST_DAILY_PLANETS.includes(a.planet2) && SLOW_OUTER_PLANETS.includes(a.planet1)) dailyLitOuterPlanets.add(a.planet1);
  }

  // Açıları dar orb'a ve İntikal-i Nur kuralına göre filtrele ve sırala
  const validAspects = (allSkyAspects || []).filter(a => {
    if (a.orb > 3.2) return false;
    const bothOuter = SLOW_OUTER_PLANETS.includes(a.planet1) && SLOW_OUTER_PLANETS.includes(a.planet2);
    if (bothOuter && a.orb > 0.35 && !dailyLitOuterPlanets.has(a.planet1) && !dailyLitOuterPlanets.has(a.planet2)) {
      return false;
    }
    return true;
  });
  validAspects.sort((a, b) => a.orb - b.orb);

  const enrichSkyAspect = (asp: any): EnrichedSkyAspectItem => {
    const isHarmonious = asp.type === 'Üçgen' || asp.type === 'Sekstil' || (asp.type === 'Kavuşum' && !['Satürn', 'Mars', 'Plüton', 'Kiron', 'Lilith'].includes(asp.planet2));
    const p1Obj = allSkyPlanets.find(p => p.name === asp.planet1);
    const p2Obj = allSkyPlanets.find(p => p.name === asp.planet2);
    const p1Sign = p1Obj?.sign || 'Koç';
    const p1Coord = p1Obj ? `${p1Obj.sign} ${p1Obj.degreeInSign}°` : '';
    const p2Coord = p2Obj ? `${p2Obj.sign} ${p2Obj.degreeInSign}°` : '';

    const signFlavor = SIGN_FLAVORS[p1Sign] || { adj: 'aktif', style: 'farkındalıkla' };
    const p2Core = NATAL_PLANET_CORE[asp.planet2] || 'kolektif akışı';
    const summary = isHarmonious
      ? `${capitalizeFirst(p2Core)} destekleyen ${signFlavor.adj} bir gökyüzü uyumu devrede.`
      : `${capitalizeFirst(p2Core)} sınayan ve bilinçli denge gerektiren bir eşik yaşanıyor.`;

    return {
      p1: asp.planet1,
      p2: asp.planet2,
      p1Sign,
      p1Coord,
      p2Coord,
      aspectType: asp.type,
      orb: asp.orb,
      isHarmonious,
      summary,
      badge: asp.orb <= 1.0 ? `★ Tam Pik (${asp.orb.toFixed(1)}°)` : `${asp.orb.toFixed(1)}° Orb`
    };
  };

  const allEnrichedSkyAspects = validAspects.map(enrichSkyAspect);
  const topAspects = allEnrichedSkyAspects.slice(0, 3);

  // Detaylı 8 Boyutlu Barometre Hesaplama
  const detailedSkyBarometer = buildDetailedCosmicBarometer(
    allSkyPlanets,
    allEnrichedSkyAspects.map(a => ({
      p1: a.p1,
      p2: a.p2,
      aspectType: a.aspectType,
      orb: a.orb,
      isHarmonious: a.isHarmonious
    })),
    false
  );

  // Başlık Kurgusu (Alttaki metinlerle tekrara düşmeyen net atmosfer başlığı)
  const peakAspect = topAspects[0];
  let headline = `Gökyüzü İklimi: ${moonData.mood} Enerjiler`;
  if (peakAspect) {
    if (peakAspect.isHarmonious) {
      headline = `Destekleyici Gökyüzü Akışı: ${moonData.mood}`;
    } else {
      headline = `Bilinçli Denge & Farkındalık Günü: ${moonData.mood}`;
    }
  }

  const activeSkyStarHits = findActiveSkyFixedStarHits(allSkyPlanets, 1.25);
  const topSkyStarHit = activeSkyStarHits[0] || null;
  const topTailoredStar = topSkyStarHit
    ? getPlanetTailoredFixedStarGuidance(topSkyStarHit.planetName, topSkyStarHit.star)
    : null;

  const subHeadline = topSkyStarHit
    ? `☉ Güneş ${sunSign} (${sunDeg}°) • ☽ Ay ${moonSign} (${moonDeg}°) • ★ ${topSkyStarHit.planetName} ☌ ${topSkyStarHit.star.shortName} (${topSkyStarHit.orb.toFixed(1)}°)`
    : `☉ Güneş ${sunSign} (${sunDeg}°) • ☽ Ay ${moonSign} (${moonDeg}°)`;

  // Genel Anlatı (Alttaki Fırsat/Dikkat maddelerini kopyalamadan günün sentez özeti)
  const sunFlavor = SIGN_FLAVORS[sunSign] || { adj: 'odaklı', style: 'farkındalıkla ilerleyerek' };
  const starNarrativeSuffix = topTailoredStar ? topTailoredStar.narrativeSuffix : '';
  const vibeNarrative = `Güneş'in ${sunSign} burcundaki ${sunFlavor.adj} doğası ile Ay'ın ${moonSign} burcundaki ${moonData.energy.toLowerCase()} ritmi birleşiyor. Bugün kararlarınızda ${sunFlavor.style} hareket etmek ve duygusal tepkilerde aşırılıklardan kaçınmak günün potansiyelini en verimli şekilde kullanmanızı sağlayacaktır.${starNarrativeSuffix}`;

  const harmoniousSky = allEnrichedSkyAspects.filter(a => a.isHarmonious);
  const challengingSky = allEnrichedSkyAspects.filter(a => !a.isHarmonious);

  const opportunities = buildMundaneSynthesizedOpportunities(harmoniousSky, moonSign, moonDeg, moonData.doAction);
  const cautions = buildMundaneSynthesizedCautions(challengingSky, moonSign, moonDeg, moonData.dontAction);

  if (topSkyStarHit && topTailoredStar) {
    opportunities.splice(1, 0, {
      text: topTailoredStar.opportunityText,
      astroTag: `★ Sabit Yıldız Kapısı: ${topSkyStarHit.planetName} (${topSkyStarHit.planetCoord}) ☌ ${topSkyStarHit.star.name} [${topSkyStarHit.orb.toFixed(1)}°]`,
    });
    if (opportunities.length > 4) opportunities.length = 4;

    if (topTailoredStar.cautionText) {
      cautions.splice(1, 0, {
        text: topTailoredStar.cautionText,
        astroTag: `★ Kraliyet Yıldızı Sınavı: ${topSkyStarHit.planetName} (${topSkyStarHit.planetCoord}) ☌ ${topSkyStarHit.star.shortName} [${topSkyStarHit.orb.toFixed(1)}°]`,
      });
      if (cautions.length > 4) cautions.length = 4;
    }
  }

  // Kolektif Gökyüzü 3 Durumlu Kadim Astro-Çakra Reçetesi (Partile / Tam Derece Kuralı: Ay Esas Açı <= 1.6° veya Kişisel Gezegen Tam Pik <= 0.45°)
  const fastPlanets = new Set(['Güneş', 'Merkür', 'Venüs', 'Mars']);
  const primarySkyAspectTypes = new Set(['Kavuşum', 'Kare', 'Karşıt', 'Üçgen']);
  const dailySkyTriggers = allEnrichedSkyAspects
    .filter(a => {
      if (!primarySkyAspectTypes.has(a.aspectType)) return false;
      const hasMoon = a.p1 === 'Ay' || a.p2 === 'Ay';
      if (hasMoon) return a.orb <= 1.6;
      const hasFast = fastPlanets.has(a.p1) || fastPlanets.has(a.p2);
      return hasFast && a.orb <= 0.45;
    })
    .sort((a, b) => a.orb - b.orb);

  let chakraPrescription: DailyChakraPrescription;
  if (dailySkyTriggers.length === 0 && !topSkyStarHit) {
    const moonChk = resolveChakraForPlanetOrSign('', moonSign);
    chakraPrescription = {
      mode: 'NATURAL_REST',
      badge: '🌿 DOĞAL AKIŞ & DİNLENME GÜNÜ (SUSHUMNA)',
      headline: 'Bugün Kolektif Gökyüzünde Keskin Bir Günlük Çakra Baskısı Yok',
      explanation: `Kadim kaynaklara (Swara Yoga & Dina-Gochar) göre bugün Transit Ay veya kişisel gezegenler gökyüzünde dar orblu (keskin) bir açı yapmıyor. Enerji bedeni doğal dengesinde (Sushumna) olduğu için bugün özel bir çakra yüklemesi gerekmez. İsteğe bağlı olarak Ay'ın ${moonSign} burcu yöneticisine uyumlu ${moonChk.shortName} (${moonChk.hz} Hz) hafifçe dinlenebilir.`,
      recommendedChakras: [
        {
          ...moonChk,
          planetSource: `☽ Ay ${moonSign} (${moonDeg}°) Doğal Akışı`,
          reason: 'Bugün zorunlu çakra çalışması yok; yalnızca hafif arka plan uyumu için dinlenebilir.'
        }
      ]
    };
  } else {
    const focusMap = new Map<number, ChakraFrequencyFocusItem>();
    if (topSkyStarHit) {
      const starChk = CHAKRA_CATALOG[topSkyStarHit.star.chakraId] || CHAKRA_CATALOG[1];
      focusMap.set(starChk.chakraId, {
        ...starChk,
        planetSource: `★ Sabit Yıldız Kapısı: ${topSkyStarHit.planetName} ☌ ${topSkyStarHit.star.name} [${topSkyStarHit.orb.toFixed(1)}°]`,
        reason: `${topSkyStarHit.star.desc}: ${topSkyStarHit.star.howToEvaluate}`,
      });
    }
    for (const asp of dailySkyTriggers.slice(0, 2)) {
      const targetPlanet = asp.p1 === 'Ay' ? asp.p2 : asp.p1;
      const c1 = resolveChakraForPlanetOrSign(targetPlanet, asp.p1Sign);
      if (!focusMap.has(c1.chakraId)) {
        focusMap.set(c1.chakraId, {
          ...c1,
          planetSource: `${asp.p1} (${asp.p1Coord}) • ${asp.aspectType} • ${asp.p2} (${asp.p2Coord}) [${asp.orb.toFixed(1)}° Orb]`,
          reason: asp.isHarmonious
            ? `Bugün tam ${asp.orb.toFixed(1)}° derece hassasiyetiyle aktifleşen ${asp.p1} – ${asp.p2} ${asp.aspectType} açısı ${c1.shortName} (${c1.hz} Hz) kanalını güçlü şekilde destekliyor.`
            : `Bugün tam ${asp.orb.toFixed(1)}° derece hassasiyetiyle aktifleşen ${asp.p1} – ${asp.p2} ${asp.aspectType} gerilimi ${c1.shortName} (${c1.hz} Hz) merkezinde bilinçli dengeleme gerektiriyor.`
        });
      }
      if (!asp.isHarmonious && asp.orb <= 2.4 && focusMap.size < 2) {
        const stab = asp.aspectType === 'Karşıt' ? CHAKRA_CATALOG[4] : CHAKRA_CATALOG[1];
        if (!focusMap.has(stab.chakraId)) {
          focusMap.set(stab.chakraId, {
            ...stab,
            planetSource: `${asp.aspectType} Açısı Dengeleyici Merkez (${asp.orb.toFixed(1)}° Orb)`,
            reason: asp.aspectType === 'Karşıt'
              ? 'Gökyüzündeki karşıt kutupları kalp merkezinde (639 Hz) şefkat ve dengeyle birleştirmek için ikinci odak.'
              : 'Gökyüzündeki kare açı gerilimini bedende topraklamak (396 Hz) ve sabrı korumak için ikinci odak.'
          });
        }
      }
    }
    const list = Array.from(focusMap.values()).slice(0, 2);
    chakraPrescription = {
      mode: list.length > 1 ? 'MULTI_FOCUS' : 'SINGLE_FOCUS',
      badge: list.length > 1 ? `⚡ BUGÜN ${list.length} KOLEKTİF ÇAKRA ODAĞI VAR` : '🎯 BUGÜN 1 KOLEKTİF ÇAKRA ODAĞI VAR',
      headline: list.map(c => `${c.shortName} (${c.hz} Hz)`).join(' & '),
      explanation: list.length > 1
        ? 'Bugün gökyüzündeki günlük Ay/gezegen açıları iki farklı enerji merkezini aynı anda çalıştırıyor. İhtiyacınıza göre bu iki frekansı dinleyerek günün kozmik akışıyla uyumlanabilirsiniz.'
        : 'Bugün gökyüzündeki günlük açı tek bir enerji merkezinde toplanıyor. Bu frekansı dinleyerek günün kozmik ritmiyle hizalanabilirsiniz.',
      recommendedChakras: list
    };
  }

  return {
    headline,
    subHeadline,
    vibeNarrative,
    moonSign,
    moonDegree: moonDeg,
    moonMood: moonData.mood,
    sunSign,
    sunDegree: sunDeg,
    barometer: detailedSkyBarometer,
    opportunities,
    cautions,
    topAspects,
    chakraPrescription
  };
}

type EnrichedPersonalAspect = {
  transitPlanet: string;
  transitSign: string;
  transitDegree: number;
  transitHouse: number;
  natalPlanet: string;
  natalSign: string;
  natalDegree: number;
  natalHouse: number;
  aspectType: string;
  orb: number;
  badge: string;
  isHarmonious: boolean;
  summary: string;
};

function buildSynthesizedOpportunities(aspects: EnrichedPersonalAspect[]): PersonalGuidanceItem[] {
  // Group harmonious aspects by target natalPlanet so the same natal point/house is never repeated in separate cards
  const groups = new Map<string, EnrichedPersonalAspect[]>();
  for (const asp of aspects) {
    const key = asp.natalPlanet;
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key)!.push(asp);
  }

  const items: PersonalGuidanceItem[] = [];
  for (const [, group] of groups.entries()) {
    if (items.length >= 3) break;
    const primary = group[0];
    const signFlavor = SIGN_FLAVORS[primary.transitSign] || { adj: 'dinamik', style: 'farkındalıkla hareket ederek' };
    const tGift = TRANSIT_PLANET_GIFT[primary.transitPlanet] || 'yeni bir farkındalık ve destek akışı sunarken';
    const nCore = NATAL_PLANET_CORE[primary.natalPlanet] || 'doğuştan gelen potansiyelinizi';
    const nArea = HOUSE_SHORT_THEMES[primary.natalHouse] || 'bu yaşam alanınız';
    const tArea = HOUSE_SHORT_THEMES[primary.transitHouse] || 'güncel gündeminiz';

    if (group.length === 1) {
      const aspectAction = primary.aspectType === 'Üçgen'
        ? `${signFlavor.style} çabasız, doğal ve akıcı sonuçlar elde edebilirsiniz.`
        : primary.aspectType === 'Sekstil'
        ? `${signFlavor.style} önünüze çıkan fırsatları somut bir girişime ve iletişime dönüştürebilirsiniz.`
        : `${signFlavor.style} bu alanda yepyeni ve kalıcı bir sayfa açabilirsiniz.`;

      const houseBridge = primary.transitHouse !== primary.natalHouse
        ? `${capitalizeFirst(tArea)} alanındaki hareketlilik doğrudan ${nArea} konularınızı besliyor; `
        : `Doğrudan ${nArea} konularınızda yoğunlaşan bu süreçte `;

      const text = `${capitalizeFirst(signFlavor.adj)} bir enerji akışı, ${tGift} ${nCore} güçlendiriyor. ${houseBridge}${aspectAction}`;
      const astroTag = `Transit ${primary.transitPlanet} (${primary.transitSign} ${primary.transitDegree}°) • ${primary.aspectType} • Natal ${primary.natalPlanet} (${primary.natalSign} ${primary.natalDegree}°) [${primary.orb.toFixed(1)}°]`;
      items.push({ text, astroTag });
    } else {
      // Multiple transits supporting the exact same natal point: synthesize them into one unified insight!
      const second = group[1];
      const secondGift = TRANSIT_PLANET_GIFT[second.transitPlanet] || 'ekstra bir destek kanalı açarken';
      const text = `${capitalizeFirst(nArea)} konularınızda çift yönlü güçlü bir destek var: ${tGift}, aynı anda ${secondGift} ${nCore} besliyor. Bu birleşik akışı ${signFlavor.style} somut ve kalıcı adımlara dönüştürebilirsiniz.`;
      const astroTag = group
        .map(g => `Transit ${g.transitPlanet} (${g.transitSign} ${g.transitDegree}°) • ${g.aspectType}`)
        .join(' + ') + ` → Natal ${primary.natalPlanet} (${primary.natalSign} ${primary.natalDegree}°)`;
      items.push({ text, astroTag });
    }
  }
  return items;
}

function buildSynthesizedCautions(aspects: EnrichedPersonalAspect[]): PersonalGuidanceItem[] {
  // Group challenging aspects by target natalPlanet so the same natal point/house is never repeated in separate cards
  const groups = new Map<string, EnrichedPersonalAspect[]>();
  for (const asp of aspects) {
    const key = asp.natalPlanet;
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key)!.push(asp);
  }

  const items: PersonalGuidanceItem[] = [];
  for (const [, group] of groups.entries()) {
    if (items.length >= 3) break;
    const primary = group[0];
    const signFlavor = SIGN_FLAVORS[primary.transitSign] || { adj: 'yoğun', style: 'dengeli kalarak' };
    const tChallenge = TRANSIT_PLANET_CHALLENGE[primary.transitPlanet] || 'içsel bir gerilim ve sınav yaratabilir';
    const nCore = NATAL_PLANET_CORE[primary.natalPlanet] || 'hassas dengelerinizi';
    const nArea = HOUSE_SHORT_THEMES[primary.natalHouse] || 'bu yaşam alanınız';
    const tArea = HOUSE_SHORT_THEMES[primary.transitHouse] || 'güncel gündeminiz';

    if (group.length === 1) {
      const aspectWarning = primary.aspectType === 'Karşıt'
        ? `İki uç arasında savrulmak yerine, ${tArea} ile ${nArea} konuları arasında bilinçli ve sakin bir denge kurun.`
        : primary.aspectType === 'Kare'
        ? `${capitalizeFirst(nArea)} konularında yükselen içsel baskıyı fevri tepkilere dönüştürmeyin; sabırla ve sınırlarınızı koruyarak ilerleyin.`
        : primary.aspectType === 'Kavuşum'
        ? `${capitalizeFirst(nArea)} alanında yoğunlaşan bu baskıyı aceleci kararlarla değil, ${signFlavor.style} yönetin.`
        : `${capitalizeFirst(nArea)} konularında kör noktalara ve ani yargılara kapılmadan önce şartların netleşmesini bekleyin.`;

      const text = `${capitalizeFirst(nCore)} etkileyen bu süreç, sizi ${tChallenge}. ${aspectWarning}`;
      const astroTag = `Transit ${primary.transitPlanet} (${primary.transitSign} ${primary.transitDegree}°) • ${primary.aspectType} • Natal ${primary.natalPlanet} (${primary.natalSign} ${primary.natalDegree}°) [${primary.orb.toFixed(1)}°]`;
      items.push({ text, astroTag });
    } else {
      // Multiple transits challenging the exact same natal point: synthesize them into one unified warning!
      const second = group[1];
      const secondChallenge = TRANSIT_PLANET_CHALLENGE[second.transitPlanet] || 'ekstra bir hassasiyet oluşturabilir';
      const text = `${capitalizeFirst(nArea)} konularınızda şu an çift yönlü bir hassasiyet devrede: ${capitalizeFirst(nCore)} tetikleyen bu birleşik etki, bir yandan ${tChallenge}, diğer yandan ${secondChallenge}. Bu süreçte aceleci yargılardan kaçınıp ${signFlavor.style} süreci gözlemleyin.`;
      const astroTag = group
        .map(g => `Transit ${g.transitPlanet} (${g.transitSign} ${g.transitDegree}°) • ${g.aspectType}`)
        .join(' + ') + ` → Natal ${primary.natalPlanet} (${primary.natalSign} ${primary.natalDegree}°)`;
      items.push({ text, astroTag });
    }
  }
  return items;
}

export interface PersonalTransitOverview {
  headline: string;
  subHeadline: string;
  themeDescription: string;
  focusHouses: {
    house: number;
    title: string;
    description: string;
    planetNames: string[];
  }[];
  barometer: DetailedCosmicBarometer;
  opportunities: PersonalGuidanceItem[];
  cautions: PersonalGuidanceItem[];
  topAspects: EnrichedPersonalAspect[];
  lifeAdvice: string;
  chakraPrescription: DailyChakraPrescription;
}

const ZIC_PLANET_BODY_MAP: Record<string, Body> = {
  'Güneş': Body.Sun,
  'Dünya': Body.Earth,
  'Ay': Body.Moon,
  'Merkür': Body.Mercury,
  'Venüs': Body.Venus,
  'Mars': Body.Mars,
  'Jüpiter': Body.Jupiter,
  'Satürn': Body.Saturn,
  'Uranüs': Body.Uranus,
  'Neptün': Body.Neptune,
  'Plüton': Body.Pluto,
};

function getZicEclipticLonAt(planetTr: string, date: Date): number | null {
  try {
    if (planetTr === 'Güneş') return ((SunPosition(date).elon % 360) + 360) % 360;
    if (planetTr === 'Ay') return ((EclipticGeoMoon(date).lon % 360) + 360) % 360;
    const body = ZIC_PLANET_BODY_MAP[planetTr];
    if (!body) return null;
    const vec = GeoVector(body, date, true);
    return ((Ecliptic(vec).elon % 360) + 360) % 360;
  } catch {
    return null;
  }
}

/**
 * 4. Harita (Atziluth / Kudret Alemi - Heliosentrik / Güneş Merkezli) Ekliptik Boylam Hesaplayıcısı:
 * Merkezde Dünya (Ego) değil Güneş (Monad / İlahi Öz) vardır; Dünya (Yerküre) da bir gezegen olarak hesaplanır.
 */
function getHelioEclipticLonAt(planetTr: string, date: Date): number | null {
  try {
    const body = ZIC_PLANET_BODY_MAP[planetTr];
    if (!body) return null;
    const vec = HelioVector(body, date);
    return ((Ecliptic(vec).elon % 360) + 360) % 360;
  } catch {
    return null;
  }
}

export function computeNatalAtziluthPlanets(birthDateInput?: Date | string, fallbackNatalPlanets?: AstroPoint[]): AstroPoint[] {
  const HELIO_NAMES = ['Dünya', 'Merkür', 'Venüs', 'Mars', 'Jüpiter', 'Satürn', 'Uranüs', 'Neptün', 'Plüton'];
  let bDate: Date | null = null;
  if (birthDateInput instanceof Date && !isNaN(birthDateInput.getTime())) {
    bDate = birthDateInput;
  } else if (typeof birthDateInput === 'string' && birthDateInput.trim().length >= 8) {
    const parsed = new Date(birthDateInput.includes('T') ? birthDateInput : `${birthDateInput}T12:00:00Z`);
    if (!isNaN(parsed.getTime())) bDate = parsed;
  }

  if (!bDate && fallbackNatalPlanets && fallbackNatalPlanets.length > 0) {
    const nSun = fallbackNatalPlanets.find((p) => p.name === 'Güneş');
    const earthLon = nSun ? ((nSun.longitude + 180) % 360 + 360) % 360 : 0;
    const earthSign = getSignFromLon(earthLon) as any;
    const out: AstroPoint[] = [
      {
        name: 'Dünya',
        longitude: earthLon,
        sign: earthSign,
        degreeInSign: Math.floor(earthLon % 30),
        minutes: 0,
        house: 1,
      },
    ];
    for (const p of fallbackNatalPlanets) {
      if (['Jüpiter', 'Satürn', 'Uranüs', 'Neptün', 'Plüton'].includes(p.name)) {
        out.push({ ...p });
      }
    }
    return out;
  }

  if (!bDate) return [];

  const out: AstroPoint[] = [];
  for (const hName of HELIO_NAMES) {
    const lon = getHelioEclipticLonAt(hName, bDate);
    if (lon === null) continue;
    const sign = getSignFromLon(lon) as any;
    const dec = lon % 30;
    const deg = Math.floor(dec);
    const mins = Math.floor((dec - deg) * 60);
    out.push({
      name: hName,
      longitude: lon,
      sign,
      degreeInSign: deg,
      minutes: mins,
      house: Math.floor(lon / 30) + 1,
    });
  }
  return out;
}

function wrapSigned180(deg: number): number {
  return ((((deg + 180) % 360) + 360) % 360) - 180;
}

/**
 * Kadim Zîc / Ephemeris "Yevmü'l-Kemâl" (Tam Dakika Zirvesi / Exact Culmination Day) Testi:
 * Bir açının seçili takvim gününde [00:00 - 23:59:59] gerçekten tam 0°00' zirve yapıp yapmadığını
 * (veya durağan/retro dönüş gününde en yakın yerel minimuma ulaşıp ulaşmadığını) astronomik olarak denetler.
 * Böylece:
 * 1) Ağır gezegen açıları 15-20 gün üst üste tekrar etmez; sadece tam 0°00' olduğu O TEK GÜN aktif olur.
 * 2) Hızlı gezegenlerin (Merkür, Venüs, Güneş, Mars) günün herhangi bir saatinde (örn. gece 03:00'te)
 *    tam 0°00' yaptığı açılar öğlen saatinde uzaklaşmış olsa bile asla kaçırılmaz.
 */
function checkExactCulminationOnDay(
  getLon1: (d: Date) => number | null,
  getLon2: (d: Date) => number | null,
  aspectAngle: number,
  dayStart: Date,
  dayNoon: Date,
  dayEnd: Date,
  prevNoon: Date,
  nextNoon: Date
): { culminates: boolean; minOrb: number } {
  const l1Start = getLon1(dayStart);
  const l2Start = getLon2(dayStart);
  const l1End = getLon1(dayEnd);
  const l2End = getLon2(dayEnd);
  const l1Noon = getLon1(dayNoon);
  const l2Noon = getLon2(dayNoon);
  if (
    l1Start === null ||
    l2Start === null ||
    l1End === null ||
    l2End === null ||
    l1Noon === null ||
    l2Noon === null
  ) {
    return { culminates: false, minOrb: 999 };
  }

  const anglesToTest =
    aspectAngle === 0 || aspectAngle === 180 ? [aspectAngle] : [aspectAngle, -aspectAngle];

  for (const targetSigned of anglesToTest) {
    const dStart = wrapSigned180(l1Start - l2Start - targetSigned);
    const dEnd = wrapSigned180(l1End - l2End - targetSigned);
    const dNoon = wrapSigned180(l1Noon - l2Noon - targetSigned);

    // 1) 24 Saatlik Gün İçinde Tam Sıfır Geçişi (0°00' Exact Zero-Crossing):
    if (Math.abs(dStart) <= 2.5 && Math.abs(dEnd) <= 2.5 && dStart * dEnd <= 0) {
      // Aynı sınır gün tekrarını önlemek için dStart === 0 ise yalnızca dEnd > 0 yönünü al
      if (dStart === 0 && dEnd !== 0) continue;
      return { culminates: true, minOrb: Math.min(Math.abs(dNoon), 0.05) };
    }
  }

  // 2) Durağan (Stationary) Dönüş Noktası Zirvesi (Sadece dün ve yarından daha yakın olduğu tek gün):
  const calcUnsignedOrb = (lonA: number, lonB: number) => {
    const raw = Math.abs(lonA - lonB) % 360;
    const sep = raw > 180 ? 360 - raw : raw;
    return Math.abs(sep - aspectAngle);
  };

  const orbNoon = calcUnsignedOrb(l1Noon, l2Noon);
  if (orbNoon <= 0.12) {
    const l1Prev = getLon1(prevNoon);
    const l2Prev = getLon2(prevNoon);
    const l1Next = getLon1(nextNoon);
    const l2Next = getLon2(nextNoon);
    if (l1Prev !== null && l2Prev !== null && l1Next !== null && l2Next !== null) {
      const orbPrev = calcUnsignedOrb(l1Prev, l2Prev);
      const orbNext = calcUnsignedOrb(l1Next, l2Next);
      if (orbNoon < orbPrev - 0.0002 && orbNoon <= orbNext) {
        return { culminates: true, minOrb: orbNoon };
      }
    }
  }

  return { culminates: false, minOrb: orbNoon };
}

export function generatePersonalTransitOverview(
  transitPlanets: AstroPoint[],
  allTransitAspect: TransitAspect[],
  natalPlanets: AstroPoint[],
  natalHouses: AstroPoint[],
  targetDate: Date = new Date(),
  natalBirthDate?: Date | string
): PersonalTransitOverview | null {
  if (!transitPlanets || transitPlanets.length === 0 || !natalPlanets || natalPlanets.length === 0) {
    return null;
  }

  // Açıları dar orb'a göre sırala (0.0° en başta)
  const validAspects = (allTransitAspect || []).filter(a => a.orb <= 3.5);
  validAspects.sort((a, b) => a.orb - b.orb);

  const enrichAspect = (asp: TransitAspect): EnrichedPersonalAspect => {
    const tPlanet = transitPlanets.find(p => p.name === asp.transitPlanet);
    const nPlanet = natalPlanets.find(p => p.name === asp.natalPlanet);
    const tHouse = tPlanet ? (tPlanet.house || getHouseFromLongitude(tPlanet.longitude, natalHouses)) : 1;
    const nHouse = nPlanet ? (nPlanet.house || getHouseFromLongitude(nPlanet.longitude, natalHouses)) : 1;
    const isHarmonious = asp.type === 'Üçgen' || asp.type === 'Sekstil' || (asp.type === 'Kavuşum' && !['Satürn', 'Mars', 'Plüton', 'Kiron', 'Lilith'].includes(asp.transitPlanet));

    const tSign = tPlanet?.sign || '';
    const tDeg = tPlanet?.degreeInSign ?? 0;
    const nSign = nPlanet?.sign || '';
    const nDeg = nPlanet?.degreeInSign ?? 0;

    const signFlavor = SIGN_FLAVORS[tSign] || { adj: 'aktif', style: 'farkındalıkla' };
    const nCore = NATAL_PLANET_CORE[asp.natalPlanet] || 'doğuştan gelen potansiyelinizi';
    const nArea = HOUSE_SHORT_THEMES[nHouse] || 'bu yaşam alanınız';

    let summary = '';
    switch (asp.type) {
      case 'Kavuşum':
        summary = `${capitalizeFirst(nArea)} konularında yoğun bir odak ve yeni başlangıç döngüsü açılıyor; ${nCore} doğrudan harekete geçiren ${signFlavor.adj} bir etki altındasınız.`;
        break;
      case 'Üçgen':
        summary = `${capitalizeFirst(nArea)} konularında ${signFlavor.style} çabasız bir ilerleme ve akış sağlanıyor; ${nCore} besleyen doğal bir destek devrede.`;
        break;
      case 'Sekstil':
        summary = `${capitalizeFirst(nArea)} alanında somut adımlarla büyüyen fırsatlar beliriyor; ${nCore} harekete geçirerek yeni kapılar açabilirsiniz.`;
        break;
      case 'Kare':
        summary = `${capitalizeFirst(nArea)} konularında ertelediğiniz kararları yapılandırmanızı isteyen bir eşiktesiniz; ${nCore} zorlayan bu süreci bilinçli adımlarla yönetin.`;
        break;
      case 'Karşıt':
        summary = `${capitalizeFirst(nArea)} ekseninde ilişkisel ve içsel sınırlarınızı dengelemeniz gerekiyor; ${nCore} aynalayan önemli bir farkındalık sürecindesiniz.`;
        break;
      default:
        summary = `${capitalizeFirst(nArea)} konularında ${nCore} tetikleyen ince bir ayar ve gözlem süreci yaşanıyor.`;
    }

    const badge = asp.orb <= 0.8 ? `★ Tam Pik (${asp.orb.toFixed(1)}°)` : `${asp.orb.toFixed(1)}° Orb`;

    return {
      transitPlanet: asp.transitPlanet,
      transitSign: tSign,
      transitDegree: tDeg,
      transitHouse: tHouse,
      natalPlanet: asp.natalPlanet,
      natalSign: nSign,
      natalDegree: nDeg,
      natalHouse: nHouse,
      aspectType: asp.type,
      orb: asp.orb,
      badge,
      isHarmonious,
      summary
    };
  };

  const allEnrichedAspects = validAspects.map(enrichAspect);
  const topAspects = allEnrichedAspects.slice(0, 3);

  // Odak Yaşam Alanları (En çok transit gezegen alan evler)
  const houseCounts: Record<number, string[]> = {};
  for (const tp of transitPlanets) {
    const h = tp.house || getHouseFromLongitude(tp.longitude, natalHouses);
    if (!houseCounts[h]) houseCounts[h] = [];
    houseCounts[h].push(tp.name);
  }

  const sortedHouses = Object.entries(houseCounts)
    .map(([hStr, pNames]) => ({
      house: parseInt(hStr, 10),
      planetNames: pNames,
      count: pNames.length
    }))
    .sort((a, b) => b.count - a.count);

  const focusHouses = sortedHouses.slice(0, 2).map(item => ({
    house: item.house,
    title: LIFE_AREA_NAMES[item.house] || HOUSE_SHORT_THEMES[item.house] || 'Yaşam Alanı',
    description: HOUSE_SHORT_THEMES[item.house] || 'bu yaşam alanınız',
    planetNames: item.planetNames
  }));

  // Detaylı Barometre Hesaplama (Kişisel doğum gezegenleri ve ev yerleşimleri dahil)
  const detailedPersonalBarometer = buildDetailedCosmicBarometer(
    transitPlanets,
    allEnrichedAspects.map(a => ({
      p1: a.transitPlanet,
      p2: a.natalPlanet,
      aspectType: a.aspectType,
      orb: a.orb,
      isHarmonious: a.isHarmonious,
      house1: a.transitHouse,
      house2: a.natalHouse
    })),
    true,
    natalHouses,
    natalPlanets
  );

  const peak = topAspects[0];
  const mainFocusTitle = focusHouses[0]?.title || 'Yaşam Alanlarınız';
  let headline = `${mainFocusTitle} Odağında Dengeli Akış`;
  // Kısa ve tekrarsız alt başlık (açıklamalar zaten Odak Yaşam Alanları kutusunda yer alıyor)
  const subHeadline = focusHouses.length > 0 
    ? `Yoğunlaşan Alanlar: ${focusHouses.map(h => h.title).join(' & ')}`
    : 'Bütünsel Dönüşüm Süreci';

  if (peak) {
    const peakAreaTitle = LIFE_AREA_NAMES[peak.natalHouse] || mainFocusTitle;
    if (peak.isHarmonious) {
      headline = `${peakAreaTitle} Konularında Destekleyici & Akıcı İlerleme`;
    } else {
      headline = `${peakAreaTitle} Konularında Farkındalık & Yapılanma Zamanı`;
    }
  }

  // Giriş paragrafı: Alttaki Odak Alanları açıklamasını veya Fırsat/Sınav cümlesini kopyalamadan genel dengeyi anlatır
  const harmoniousCount = allEnrichedAspects.filter(a => a.isHarmonious).length;
  const challengingCount = allEnrichedAspects.filter(a => !a.isHarmonious).length;
  let themeDescription = '';
  if (harmoniousCount > challengingCount) {
    themeDescription = 'Bugün kişisel haritanızda destekleyici ve ön açıcı açılar ağırlıkta. Uzun süredir beklettiğiniz adımları devreye sokmak, iletişim kurmak ve akışın sunduğu fırsatları somutlaştırmak için elverişli bir dönemdesiniz.';
  } else if (challengingCount > harmoniousCount) {
    themeDescription = 'Bugün haritanızda farkındalık, sabır ve bilinçli sınırlar gerektiren dönüştürücü açılar öne çıkıyor. Ani tepkiler vermek yerine şartları sakinlikle gözlemlemek ve enerjinizi öncelikli hedeflerinize odaklamak süreci güçlenerek yönetmenizi sağlayacaktır.';
  } else {
    themeDescription = 'Bugün haritanızda hem destekleyici fırsatlar hem de dikkat gerektiren eşikler dengeli bir dağılım gösteriyor. Fırsat kapılarını cesaretle değerlendirirken, hassas konularda esnek ve merkezde kalmanız günün anahtarıdır.';
  }

  const harmoniousAspects = allEnrichedAspects.filter(a => a.isHarmonious);
  const challengingAspects = allEnrichedAspects.filter(a => !a.isHarmonious);

  const opportunities = buildSynthesizedOpportunities(harmoniousAspects);
  const cautions = buildSynthesizedCautions(challengingAspects);

  // Kişisel Transit Özetinde de aktif Sabit Yıldız Kavuşumunu (<= 1.25°) Fırsat ve Dikkat kutularına yansıt
  const personalSkyStarHits = findActiveSkyFixedStarHits(transitPlanets, 1.25);
  if (personalSkyStarHits.length > 0) {
    const topPersonalStar = personalSkyStarHits[0];
    const tailoredPersonal = getPlanetTailoredFixedStarGuidance(
      topPersonalStar.planetName,
      topPersonalStar.star
    );
    const starHouse = getHouseFromLongitude(topPersonalStar.star.lon, natalHouses);
    const starHouseTheme = LIFE_AREA_NAMES[starHouse] || `${starHouse}. Ev`;
    opportunities.unshift({
      text: `${starHouse}. Evinizde (${starHouseTheme}) ${tailoredPersonal.opportunityText}`,
      astroTag: `★ Sabit Yıldız: Transit ${topPersonalStar.planetName} (${topPersonalStar.planetCoord}) ☌ ${topPersonalStar.star.name} • ${starHouse}. Ev [${topPersonalStar.orb.toFixed(1)}°]`,
    });
    if (opportunities.length > 4) opportunities.length = 4;

    if (tailoredPersonal.cautionText) {
      cautions.unshift({
        text: `${starHouse}. Evinizde (${starHouseTheme}) ${tailoredPersonal.cautionText}`,
        astroTag: `★ Kraliyet Yıldızı Sınavı: Transit ${topPersonalStar.planetName} ☌ ${topPersonalStar.star.shortName} • ${starHouse}. Ev [${topPersonalStar.orb.toFixed(1)}°]`,
      });
      if (cautions.length > 4) cautions.length = 4;
    }
  }

  if (opportunities.length === 0) {
    opportunities.push({ text: 'Günün sakin enerjisi altında geçmiş planlarınızı gözden geçirmek ve içsel dinginliği güçlendirmek için elverişli bir zemin var.' });
  }
  if (cautions.length === 0) {
    cautions.push({ text: 'Aşırı rahatlığa kapılıp tamamlanması gereken sorumluluklarınızı ertelemekten kaçının.' });
  }

  const peakHouseTopics = peak ? (HOUSE_SHORT_THEMES[peak.natalHouse] || 'bu yaşam alanınız') : '';
  const capitalizedPeakTopics = peakHouseTopics ? peakHouseTopics.charAt(0).toUpperCase() + peakHouseTopics.slice(1) : '';
  const lifeAdvice = peak
    ? (peak.isHarmonious 
        ? `${capitalizedPeakTopics} konularında oluşan bereketli akışı cesaret ve şükranla karşılayın; ertelediğiniz adımları hayata geçirin.`
        : `${capitalizedPeakTopics} konularında beliren sürtüşmeleri bir kriz değil, sizi daha sağlam ve olgun kılan bir basamak olarak görün.`)
    : 'Haritanızdaki sakin akışı içsel dinlenme ve hedeflerinizi sadeleştirme fırsatı olarak değerlendirin.';

  // Kişisel Harita 5-Kaynaklı Ezoterik Astro-Çakra, Gezegen Saati, Topraklanma, Nefes & Renk Reçetesi
  // --------------------------------------------------------------------------------------------------
  // 1) Kabalistik 4 Alem / Çift Harita Taraması (1. Beden Haritası [Assiah / Tropikal] + 2. Ruh Haritası [Yetzirah / Drakonik])
  // 2) Kadim Zîc / Ephemeris "Yevmü'l-Kemâl" (24 Saatlik [00:00 - 23:59:59] Tam 0°00' Sıfır Geçişi / Exact Culmination)
  // 3) Hermetik 7 Küre & Alice Bailey (Esoteric Astrology) Çoklu Çakra Devresi (Ev + Gezegen + Köprü Merkezleri)
  // 4) Key of Solomon & Sefirot Gezegen Saati (Hora) Seçimi (Satürn/Binah, Jüpiter/Hesed, Merkür/Hod, Güneş/Tiferet, Mars/Gevurah)
  // 5) Dion Fortune (Mystical Qabalah) Renk Skalası (Ayn-Sof/Binah Siyah, Gevurah Kırmızı, Çakra Rengi) & Shiva Swarodaya Nefes/Topraklanma

  const dayStart = new Date(
    targetDate.getFullYear(),
    targetDate.getMonth(),
    targetDate.getDate(),
    0,
    0,
    0
  );
  const dayNoon = new Date(
    targetDate.getFullYear(),
    targetDate.getMonth(),
    targetDate.getDate(),
    12,
    0,
    0
  );
  const dayEnd = new Date(
    targetDate.getFullYear(),
    targetDate.getMonth(),
    targetDate.getDate(),
    23,
    59,
    59
  );
  const prevNoon = new Date(dayNoon.getTime() - 24 * 3600 * 1000);
  const nextNoon = new Date(dayNoon.getTime() + 24 * 3600 * 1000);

  const focusMap = new Map<number, ChakraFrequencyFocusItem>();
  const addChakraFocus = (
    chk: { chakraId: number; hz: number; shortName: string; fullName: string; color: string; rulingPlanetTr: string },
    meta: {
      planetSource: string;
      reason: string;
      transitPlanet?: string;
      natalPlanet?: string;
      aspectType?: string;
      isHarmonious?: boolean;
      orb?: number;
      chartWorldBadge?: string;
    }
  ) => {
    if (!focusMap.has(chk.chakraId) && focusMap.size < 4) {
      focusMap.set(chk.chakraId, {
        ...chk,
        ...meta,
      });
    }
  };

  const zicAspectDefs: Array<{ angle: number; type: 'Kavuşum' | 'Sekstil' | 'Kare' | 'Üçgen' | 'Karşıt'; harm: boolean }> = [
    { angle: 0, type: 'Kavuşum', harm: true },
    { angle: 60, type: 'Sekstil', harm: true },
    { angle: 90, type: 'Kare', harm: false },
    { angle: 120, type: 'Üçgen', harm: true },
    { angle: 180, type: 'Karşıt', harm: false },
  ];

  // Drakonik (2. Harita - Yetzirah / Ruh Haritası) Hesaplaması: Kuzey Ay Düğümü = 0° Koç
  const natalNorthNode = natalPlanets.find(p => p.name === 'Kuzey Ay Düğümü');
  const nnLon = natalNorthNode ? natalNorthNode.longitude : 0;
  const shiftDraconic = (lon: number) => ((lon - nnLon) % 360 + 360) % 360;

  const draconicPlanets: AstroPoint[] = natalNorthNode
    ? natalPlanets.map(p => ({
        ...p,
        longitude: shiftDraconic(p.longitude),
      }))
    : [];
  const draconicHouses: AstroPoint[] = natalNorthNode
    ? natalHouses.map(h => ({
        ...h,
        longitude: shiftDraconic(h.longitude),
      }))
    : [];

  // 3. Harita: Zihin Alemi (Beriyah / 9. Harmonik Navamsa Haritası) Hesaplaması: Boylam * 9 (mod 360)
  const shiftBeriyah = (lon: number) => ((lon * 9) % 360 + 360) % 360;
  const beriyahPlanets: AstroPoint[] = natalPlanets.map(p => ({
    ...p,
    longitude: shiftBeriyah(p.longitude),
  }));
  const beriyahHouses: AstroPoint[] = natalHouses.map(h => ({
    ...h,
    longitude: shiftBeriyah(h.longitude),
  }));

  // 4. Harita: Kudret / Saf Ruh Alemi (Atziluth - Heliosentrik / Güneş Merkezli Harita)
  // Alice Bailey (Esoteric Astrology), İshak Luria & Dane Rudhyar kuralı: Merkezde Güneş vardır, Evler ve Ay yoktur.
  const atziluthPlanets: AstroPoint[] = computeNatalAtziluthPlanets(natalBirthDate, natalPlanets);

  // Kraliyet & Ezoterik Sabit Yıldızları ortak katalogdan kullan
  const ESOTERIC_FIXED_STARS = ESOTERIC_FIXED_STARS_CATALOG;

  const getFixedStarEffectWindowDays = (planetName: string, starOrbDeg: number): number => {
    if (planetName.includes('Satürn')) return 14;
    if (planetName.includes('Jüpiter')) return 7;
    if (planetName.includes('Mars')) return starOrbDeg >= 2.5 ? 5 : 3;
    if (planetName.includes('Güneş') || planetName.includes('Dünya')) return starOrbDeg >= 2.5 ? 3 : 2;
    // Merkür ve Venüs (daha hızlı hareket: ~1.25° - 1.5°/gün)
    return starOrbDeg >= 2.5 ? 2 : 1;
  };

  const getAspectEffectWindowDays = (planetName: string): number => {
    if (['Uranüs', 'Neptün', 'Plüton'].some(p => planetName.includes(p))) return 7;
    if (['Jüpiter', 'Satürn'].some(p => planetName.includes(p))) return 5;
    if (planetName.includes('Mars')) return 3;
    if (planetName.includes('Güneş') || planetName.includes('Dünya')) return 2;
    return 1; // Merkür, Venüs
  };

  let isLunationDay = false;
  let lunationType: 'Yeniay' | 'Dolunay' | null = null;
  let hasFixedStarHit = false;
  let fixedStarName: string | null = null;
  const matchedFixedStarLabels: string[] = [];
  let hasVertexOrNodeHit = false;
  let hasHard3DFriction = false;
  let hasHighSpiritualVoltage = false;
  let hasPowerActivation = false;
  let assiahActive = false;
  let yetzirahActive = false;
  let beriyahActive = false;
  let atziluthActive = false;
  let primaryChartBadgeLabel = '';
  const triggeredPlanetsSet = new Set<string>();
  const triggeredHousesSet = new Set<number>();

  // 1) Yeniay / Dolunay (Syzygy) Tam Zirve Günü Testi (Güneş-Ay 0° veya 180° Sıfır Geçişi)
  const tSun = transitPlanets.find(p => p.name === 'Güneş');
  const tMoon = transitPlanets.find(p => p.name === 'Ay');
  if (tSun && tMoon) {
    const newMoonCheck = checkExactCulminationOnDay(
      (d) => getZicEclipticLonAt('Ay', d),
      (d) => getZicEclipticLonAt('Güneş', d),
      0,
      dayStart,
      dayNoon,
      dayEnd,
      prevNoon,
      nextNoon
    );
    const fullMoonCheck = checkExactCulminationOnDay(
      (d) => getZicEclipticLonAt('Ay', d),
      (d) => getZicEclipticLonAt('Güneş', d),
      180,
      dayStart,
      dayNoon,
      dayEnd,
      prevNoon,
      nextNoon
    );

    if (newMoonCheck.culminates || fullMoonCheck.culminates) {
      const isFullMoon = fullMoonCheck.culminates;
      isLunationDay = true;
      lunationType = isFullMoon ? 'Dolunay' : 'Yeniay';
      assiahActive = true;
      yetzirahActive = true;
      const moonHouse = tMoon.house || getHouseFromLongitude(tMoon.longitude, natalHouses);
      triggeredHousesSet.add(moonHouse);
      const houseArea = LIFE_AREA_NAMES[moonHouse] || `${moonHouse}. Ev`;
      const houseChk = resolveChakraForHouse(moonHouse);
      const signChk = resolveChakraForPlanetOrSign('', tMoon.sign);
      triggeredPlanetsSet.add(houseChk.rulingPlanetTr);
      triggeredPlanetsSet.add(signChk.rulingPlanetTr);
      primaryChartBadgeLabel = `${tMoon.sign} ${lunationType}ı (${moonHouse}. Ev: ${houseArea} • ±3 Gün Etkili)`;

      addChakraFocus(houseChk, {
        planetSource: `${tMoon.sign} ${lunationType}ı • ${moonHouse}. Ev (${houseArea}) [1. Beden & 2. Ruh Haritası • ±3 Gün Etkili]`,
        reason: `Bugün ${tMoon.sign} burcunda gerçekleşen ${lunationType} doğrudan ${moonHouse}. Evinizde (${houseArea}) tam zirve yapıyor; bu yaşam alanının doğal merkezi olan ${houseChk.shortName} (${houseChk.hz} Hz) aktive oluyor. ⏳ Etki Penceresi: ${lunationType} kapısı bugün tam zirvededir ve ±3 gün boyunca (toplam 7 gün) aktif rezonansını sürdürür.`,
        transitPlanet: lunationType,
        natalPlanet: `${moonHouse}. Ev`,
        aspectType: isFullMoon ? 'Karşıt' : 'Kavuşum',
        isHarmonious: true,
        orb: 0.0,
        chartWorldBadge: '1. Beden & 2. Ruh Haritası',
      });

      addChakraFocus(signChk, {
        planetSource: `${tMoon.sign} ${lunationType}ı (${tMoon.degreeInSign}°) Burç Yöneticisi (${signChk.rulingPlanetTr})`,
        reason: `${tMoon.sign} burcundaki ${lunationType}ın burç yöneticisi ${signChk.rulingPlanetTr} üzerinden ${signChk.shortName} (${signChk.hz} Hz) merkezinizi yüksek frekansla çalıştırıyor.`,
        transitPlanet: lunationType,
        natalPlanet: tMoon.sign,
        aspectType: isFullMoon ? 'Karşıt' : 'Kavuşum',
        isHarmonious: true,
        orb: 0.0,
        chartWorldBadge: '2. Ruh Haritası (Yetzirah)',
      });

      // Yeniay ve Dolunaylarda ruhsal kanal (3. Göz veya Taç) güncellemesi
      if (!focusMap.has(6) && !focusMap.has(7)) {
        addChakraFocus(
          { ...CHAKRA_CATALOG[6], rulingPlanetTr: 'Jüpiter' },
          {
            planetSource: `${tMoon.sign} ${lunationType}ı • Hücresel & Nöron Aktivasyonu Kanalı`,
            reason: `${lunationType} günlerinde hücresel güncellemeyi ve epifiz (nöron) aktivasyonunu dengelemek için 6. Üçüncü Göz (852 Hz) devrede.`,
            transitPlanet: lunationType,
            natalPlanet: 'Epifiz / Ajna',
            aspectType: isFullMoon ? 'Karşıt' : 'Kavuşum',
            isHarmonious: true,
            orb: 0.0,
            chartWorldBadge: 'Üst Bilinç & Nöron Aktivasyonu',
          }
        );
      }
    }
  }

  // 2) 1. Harita (Beden Haritası - Assiah) & 2. Harita (Ruh Haritası - Yetzirah / Drakonik) Tam Zirve (0°00') Taraması
  const nonLunarTransits = ['Güneş', 'Merkür', 'Venüs', 'Mars', 'Jüpiter', 'Satürn', 'Uranüs', 'Neptün', 'Plüton'];
  const allowedNatalTargets = new Set([
    'Güneş', 'Ay', 'Merkür', 'Venüs', 'Mars', 'Jüpiter', 'Satürn',
    'Uranüs', 'Neptün', 'Plüton', 'Kiron', 'Lilith', 'Vertex (Vx)',
    'Kuzey Ay Düğümü', 'Yükselen (ASC)', 'Tepe Noktası (MC)'
  ]);

  interface EsotericExactHit {
    chartWorld: 'ASSIAH' | 'YETZIRAH' | 'BERIYAH' | 'ATZILUTH';
    chartWorldLabel: string;
    tPlanet: AstroPoint;
    nPlanet: AstroPoint;
    tHouse: number;
    nHouse: number;
    aspectType: 'Kavuşum' | 'Sekstil' | 'Kare' | 'Üçgen' | 'Karşıt';
    isHarmonious: boolean;
    minOrb: number;
  }

  const exactHits: EsotericExactHit[] = [];

  for (const tName of nonLunarTransits) {
    const tObj = transitPlanets.find(p => p.name === tName);
    if (!tObj) continue;

    // A) 1. Harita: Beden Haritası (Assiah - Tropikal Natal)
    for (const nObj of natalPlanets) {
      if (!allowedNatalTargets.has(nObj.name)) continue;
      const isSecondaryNatal = ['Kiron', 'Lilith', 'Vertex (Vx)', 'Kuzey Ay Düğümü', 'Yükselen (ASC)', 'Tepe Noktası (MC)'].includes(nObj.name);
      for (const aDef of zicAspectDefs) {
        if (isSecondaryNatal && (aDef.angle === 60 || aDef.angle === 120)) continue;
        const check = checkExactCulminationOnDay(
          (d) => getZicEclipticLonAt(tName, d),
          () => nObj.longitude,
          aDef.angle,
          dayStart,
          dayNoon,
          dayEnd,
          prevNoon,
          nextNoon
        );
        if (check.culminates) {
          const tHouse = tObj.house || getHouseFromLongitude(tObj.longitude, natalHouses);
          const nHouse = nObj.house || getHouseFromLongitude(nObj.longitude, natalHouses);
          const isHarm =
            aDef.harm &&
            !(aDef.type === 'Kavuşum' && ['Mars', 'Satürn', 'Plüton', 'Lilith'].includes(tName));
          exactHits.push({
            chartWorld: 'ASSIAH',
            chartWorldLabel: '1. Beden Haritası (Assiah)',
            tPlanet: tObj,
            nPlanet: nObj,
            tHouse,
            nHouse,
            aspectType: aDef.type,
            isHarmonious: isHarm,
            minOrb: check.minOrb,
          });
        }
      }
    }

    // B) 1. Harita: Beden Haritası Ev Girişleri (1., 4., 7., 8., 9., 10., 12. Ev Tam Derece Kavuşumları)
    for (const hObj of natalHouses) {
      if (![1, 4, 7, 8, 9, 10, 12].includes(hObj.house)) continue;
      const checkHouseCusp = checkExactCulminationOnDay(
        (d) => getZicEclipticLonAt(tName, d),
        () => hObj.longitude,
        0,
        dayStart,
        dayNoon,
        dayEnd,
        prevNoon,
        nextNoon
      );
      if (checkHouseCusp.culminates) {
        exactHits.push({
          chartWorld: 'ASSIAH',
          chartWorldLabel: '1. Beden Haritası (Tam Ev Girişi)',
          tPlanet: tObj,
          nPlanet: {
            name: `${hObj.house}. Ev Girişi`,
            longitude: hObj.longitude,
            sign: hObj.sign,
            degreeInSign: hObj.degreeInSign,
            minutes: hObj.minutes,
            house: hObj.house,
          },
          tHouse: hObj.house,
          nHouse: hObj.house,
          aspectType: 'Kavuşum',
          isHarmonious: !['Mars', 'Satürn', 'Plüton'].includes(tName),
          minOrb: checkHouseCusp.minOrb,
        });
      }
    }

    // C) 2. Harita: Ruh Haritası (Yetzirah - Drakonik Harita) Esas Açılar (0°, 90°, 180° + Kişisel Gezegen 60°/120°)
    const isPersonalTransit = ['Güneş', 'Merkür', 'Venüs', 'Mars', 'Jüpiter', 'Satürn'].includes(tName);
    for (const dObj of draconicPlanets) {
      if (!['Güneş', 'Ay', 'Merkür', 'Venüs', 'Mars', 'Jüpiter', 'Satürn', 'Vertex (Vx)'].includes(dObj.name)) continue;
      for (const aDef of zicAspectDefs) {
        if ((aDef.angle === 60 || aDef.angle === 120) && !isPersonalTransit) continue;
        if (dObj.name === 'Vertex (Vx)' && aDef.angle !== 0 && aDef.angle !== 90 && aDef.angle !== 180) continue;
        const checkDrac = checkExactCulminationOnDay(
          (d) => getZicEclipticLonAt(tName, d),
          () => dObj.longitude,
          aDef.angle,
          dayStart,
          dayNoon,
          dayEnd,
          prevNoon,
          nextNoon
        );
        if (checkDrac.culminates) {
          const tHouse = tObj.house || getHouseFromLongitude(tObj.longitude, natalHouses);
          const dHouse = dObj.house || getHouseFromLongitude(dObj.longitude, draconicHouses);
          const isHarm =
            aDef.harm &&
            !(aDef.type === 'Kavuşum' && ['Mars', 'Satürn', 'Plüton'].includes(tName));
          exactHits.push({
            chartWorld: 'YETZIRAH',
            chartWorldLabel: '2. Ruh Haritası (Drakonik / Yetzirah)',
            tPlanet: tObj,
            nPlanet: dObj,
            tHouse,
            nHouse: dHouse,
            aspectType: aDef.type,
            isHarmonious: isHarm,
            minOrb: checkDrac.minOrb,
          });
        }
      }
    }

    // C2) 3. Harita: Zihin Alemi (Beriyah - 9. Harmonik Navamsa Haritası) Esas Açılar (0°, 90°, 180° + Kişisel Gezegen 120°)
    for (const bObj of beriyahPlanets) {
      if (!['Güneş', 'Ay', 'Merkür', 'Venüs', 'Mars', 'Jüpiter', 'Satürn'].includes(bObj.name)) continue;
      for (const aDef of zicAspectDefs) {
        if (aDef.angle === 60) continue;
        if (aDef.angle === 120 && !isPersonalTransit) continue;
        const checkBer = checkExactCulminationOnDay(
          (d) => getZicEclipticLonAt(tName, d),
          () => bObj.longitude,
          aDef.angle,
          dayStart,
          dayNoon,
          dayEnd,
          prevNoon,
          nextNoon
        );
        if (checkBer.culminates) {
          const tHouse = tObj.house || getHouseFromLongitude(tObj.longitude, natalHouses);
          const bHouse = bObj.house || getHouseFromLongitude(bObj.longitude, beriyahHouses);
          const isHarm =
            aDef.harm &&
            !(aDef.type === 'Kavuşum' && ['Mars', 'Satürn', 'Plüton'].includes(tName));
          exactHits.push({
            chartWorld: 'BERIYAH',
            chartWorldLabel: '3. Zihin Haritası (Beriyah / 9. Harmonik)',
            tPlanet: tObj,
            nPlanet: bObj,
            tHouse,
            nHouse: bHouse,
            aspectType: aDef.type,
            isHarmonious: isHarm,
            minOrb: checkBer.minOrb,
          });
        }
      }
    }

    // C3) 4. Harita: Kudret / Saf Ruh Alemi (Atziluth - Heliosentrik / Güneş Merkezli Harita)
    // Yalnızca tam 0°00' Kavuşum (0°) ve Karşıt (180°) kilitlenmelerinde (Dünya/Yerküre dahil) devreye girer!
    const helioTransitName = tName === 'Güneş' ? 'Dünya' : tName;
    for (const aObj of atziluthPlanets) {
      for (const aDef of zicAspectDefs) {
        if (aDef.angle !== 0 && aDef.angle !== 180) continue;
        const checkAtz = checkExactCulminationOnDay(
          (d) => getHelioEclipticLonAt(helioTransitName, d),
          () => aObj.longitude,
          aDef.angle,
          dayStart,
          dayNoon,
          dayEnd,
          prevNoon,
          nextNoon
        );
        if (checkAtz.culminates) {
          const hLonNow = getHelioEclipticLonAt(helioTransitName, dayNoon) ?? tObj.longitude;
          const hSignNow = getSignFromLon(hLonNow) as any;
          const tHouse = getHouseFromLongitude(hLonNow, natalHouses);
          const aHouse = getHouseFromLongitude(aObj.longitude, natalHouses);
          exactHits.push({
            chartWorld: 'ATZILUTH',
            chartWorldLabel: '4. Kudret Haritası (Atziluth / Güneş Merkezli)',
            tPlanet: {
              ...tObj,
              name: helioTransitName === 'Dünya' ? 'Dünya (Yerküre ⊕)' : `Güneş Merkezli ${helioTransitName}`,
              longitude: hLonNow,
              sign: hSignNow,
            },
            nPlanet: {
              ...aObj,
              name: aObj.name === 'Dünya' ? '4. Harita Dünya (Yerküre ⊕)' : `4. Harita ${aObj.name}`,
            },
            tHouse,
            nHouse: aHouse,
            aspectType: aDef.type,
            isHarmonious: aDef.angle === 0,
            minOrb: checkAtz.minOrb,
          });
        }
      }
    }

    // D) Kraliyet & Ezoterik Sabit Yıldız Tam Derece (0°00') Kavuşumları (Yalnızca o gün tam sıfır geçişi yaptığında)
    if (isPersonalTransit) {
      for (const star of ESOTERIC_FIXED_STARS) {
        const starCheck = checkExactCulminationOnDay(
          (d) => getZicEclipticLonAt(tName, d),
          () => star.lon,
          0,
          dayStart,
          dayNoon,
          dayEnd,
          prevNoon,
          nextNoon
        );
        if (starCheck.culminates) {
          const effOrb = starCheck.minOrb;
          assiahActive = true;
          hasFixedStarHit = true;
          if (!fixedStarName) fixedStarName = star.name;
          const shortStar = star.name.split(' (')[0];
          const windowDays = getFixedStarEffectWindowDays(tName, star.starOrbDeg);
          const totalWindowDays = windowDays * 2 + 1;
          const pairTag = `${tName} ☌ ${shortStar} • ±${windowDays} Gün Etkili`;
          if (!matchedFixedStarLabels.includes(pairTag)) {
            matchedFixedStarLabels.push(pairTag);
          }
          const starHouse = tObj.house || getHouseFromLongitude(star.lon, natalHouses);
          const starHouseArea = LIFE_AREA_NAMES[starHouse] || `${starHouse}. Ev`;
          triggeredHousesSet.add(starHouse);
          triggeredPlanetsSet.add(tName);
          if (!primaryChartBadgeLabel) {
            primaryChartBadgeLabel = `1. Beden Haritası & Sabit Yıldız (${shortStar} • ±${windowDays} Gün Etkili)`;
          }

          const starChk = { ...CHAKRA_CATALOG[star.chakraId], rulingPlanetTr: CHAKRA_CATALOG[star.chakraId].defaultRulerTr };
          const houseChk = resolveChakraForHouse(starHouse);
          addChakraFocus(houseChk, {
            planetSource: `★ Sabit Yıldız Etkileşimi: Transit ${tName} ☌ ${star.name} • ${starHouse}. Ev (${starHouseArea}) [Tam 0°00' Zirve • ±${windowDays} Gün Etkili]`,
            reason: `Bugün Transit ${tName}, ${starHouse}. Evinizde (${starHouseArea}) ${star.name} sabit yıldızıyla tam derecede (0°00') zirve yapıyor (${star.desc}); ${houseChk.shortName} (${houseChk.hz} Hz) aktive oluyor. ⏳ Etki Penceresi: Bu sabit yıldız kapısı bugün tam zirvededir ve ±${windowDays} gün boyunca (toplam ${totalWindowDays} gün) aktif rezonansını sürdürür. 🎯 Nasıl Değerlendirmeli: ${star.howToEvaluate}`,
            transitPlanet: tName,
            natalPlanet: star.name,
            aspectType: 'Kavuşum',
            isHarmonious: true,
            orb: effOrb,
            chartWorldBadge: `1. Beden Haritası & Sabit Yıldız (±${windowDays} Gün)`,
          });
          addChakraFocus(starChk, {
            planetSource: `★ ${star.name} Sabit Yıldız Kanalı (${star.desc} • ±${windowDays} Gün Etkili)`,
            reason: `${star.name} sabit yıldız etkileşimi (${tName} ☌ ${shortStar}) yüksek ruhsal hatırlatma ve nöron aktivasyonu için ${starChk.shortName} (${starChk.hz} Hz) merkezinizi çalıştırıyor (Bugün tam zirve • ±${windowDays} gün etkili). 🎯 Değerlendirme Niyeti: ${star.howToEvaluate}`,
            transitPlanet: tName,
            natalPlanet: star.name,
            aspectType: 'Kavuşum',
            isHarmonious: true,
            orb: effOrb,
            chartWorldBadge: `Sabit Yıldız Kanalı (±${windowDays} Gün)`,
          });
        }
      }
    }
  }

  // E) Kolektif Gökyüzünde Ay Dışındaki 9 Gezegenin Birbiriyle Tam Zirve (0°00') Yaptığı Günler
  for (let i = 0; i < nonLunarTransits.length; i++) {
    for (let j = i + 1; j < nonLunarTransits.length; j++) {
      const p1Name = nonLunarTransits[i];
      const p2Name = nonLunarTransits[j];
      const p1Obj = transitPlanets.find(p => p.name === p1Name);
      const p2Obj = transitPlanets.find(p => p.name === p2Name);
      if (!p1Obj || !p2Obj) continue;

      for (const aDef of zicAspectDefs) {
        const check = checkExactCulminationOnDay(
          (d) => getZicEclipticLonAt(p1Name, d),
          (d) => getZicEclipticLonAt(p2Name, d),
          aDef.angle,
          dayStart,
          dayNoon,
          dayEnd,
          prevNoon,
          nextNoon
        );
        if (check.culminates) {
          const h1 = p1Obj.house || getHouseFromLongitude(p1Obj.longitude, natalHouses);
          const h2 = p2Obj.house || getHouseFromLongitude(p2Obj.longitude, natalHouses);
          const isHarm =
            aDef.harm &&
            !(aDef.type === 'Kavuşum' && ['Mars', 'Satürn', 'Plüton'].includes(p2Name));
          exactHits.push({
            chartWorld: 'ASSIAH',
            chartWorldLabel: '1. Beden Haritası (Assiah)',
            tPlanet: p1Obj,
            nPlanet: p2Obj,
            tHouse: h1,
            nHouse: h2,
            aspectType: aDef.type,
            isHarmonious: isHarm,
            minOrb: check.minOrb,
          });
        }
      }
    }
  }

  // F) Gökyüzünde Gezegenlerin Transit Kuzey Ay Düğümü (Kadersel Düğüm) ile Tam Zirve (0°, 90°, 180°) Yaptığı Günler
  const tNorthNode = transitPlanets.find(p => p.name === 'Kuzey Ay Düğümü');
  if (tNorthNode) {
    for (const pName of nonLunarTransits) {
      const pObj = transitPlanets.find(p => p.name === pName);
      if (!pObj) continue;
      for (const aDef of zicAspectDefs) {
        if (aDef.angle !== 0 && aDef.angle !== 90 && aDef.angle !== 180) continue;
        const checkNode = checkExactCulminationOnDay(
          (d) => getZicEclipticLonAt(pName, d),
          () => tNorthNode.longitude,
          aDef.angle,
          dayStart,
          dayNoon,
          dayEnd,
          prevNoon,
          nextNoon
        );
        if (checkNode.culminates) {
          hasVertexOrNodeHit = true;
          const h1 = pObj.house || getHouseFromLongitude(pObj.longitude, natalHouses);
          const h2 = tNorthNode.house || getHouseFromLongitude(tNorthNode.longitude, natalHouses);
          exactHits.push({
            chartWorld: 'YETZIRAH',
            chartWorldLabel: '2. Ruh Haritası (Kadersel Ay Düğümleri)',
            tPlanet: pObj,
            nPlanet: tNorthNode,
            tHouse: h1,
            nHouse: h2,
            aspectType: aDef.type,
            isHarmonious: aDef.angle === 0 && !['Mars', 'Satürn', 'Plüton'].includes(pName),
            minOrb: checkNode.minOrb,
          });
        }
      }
    }
  }

  // Dar orb sırasına göre sırala
  exactHits.sort((a, b) => a.minOrb - b.minOrb);

  for (const hit of exactHits) {
    if (hit.chartWorld === 'ASSIAH') assiahActive = true;
    if (hit.chartWorld === 'YETZIRAH') yetzirahActive = true;
    if (hit.chartWorld === 'BERIYAH') {
      beriyahActive = true;
      hasHighSpiritualVoltage = true;
    }
    if (hit.chartWorld === 'ATZILUTH') {
      atziluthActive = true;
      hasHighSpiritualVoltage = true;
    }
    if (!primaryChartBadgeLabel) {
      primaryChartBadgeLabel = hit.chartWorldLabel;
    }

    const tName = hit.tPlanet.name;
    const nName = hit.nPlanet.name;
    triggeredPlanetsSet.add(tName);
    triggeredPlanetsSet.add(nName);
    triggeredHousesSet.add(hit.tHouse);
    triggeredHousesSet.add(hit.nHouse);

    if (['Uranüs', 'Neptün', 'Plüton'].includes(tName) || ['Uranüs', 'Neptün', 'Plüton'].includes(nName)) {
      hasHighSpiritualVoltage = true;
    }
    if ([8, 9, 12].includes(hit.nHouse) || [8, 9, 12].includes(hit.tHouse)) {
      hasHighSpiritualVoltage = true;
    }
    if (['Vertex (Vx)', 'Kuzey Ay Düğümü', 'Lilith'].includes(nName)) {
      hasVertexOrNodeHit = true;
    }
    if (!hit.isHarmonious) {
      hasHard3DFriction = true;
    }
    if (
      ['Mars', 'Plüton', 'Güneş'].includes(tName) &&
      (hit.aspectType === 'Kavuşum' || hit.aspectType === 'Üçgen' || [1, 5, 8].includes(hit.nHouse))
    ) {
      hasPowerActivation = true;
    }

    // Alice Bailey (Esoteric Astrology) & Hermetik 7 Küre Çoklu Çakra Devresi (Circuit) Kuralı:
    // 1. Açı yapan transit ve hedef gezegenlerin çakraları
    // 2. Tetiklenen evin (Bhava) yaşam alanı çakrası
    // 3. Açı türüne göre üst oktav / dengeleyici köprü çakra (Fazladan şişkinlik yapan tHouseChk kaldırıldı!)
    const tChk = resolveChakraForPlanetOrSign(tName, hit.tPlanet.sign);
    const nChk = nName.includes('Ev Girişi')
      ? resolveChakraForHouse(hit.nHouse)
      : resolveChakraForPlanetOrSign(nName, hit.nPlanet.sign);
    const houseChk = resolveChakraForHouse(hit.nHouse);
    const areaName = LIFE_AREA_NAMES[hit.nHouse] || `${hit.nHouse}. Ev`;

    const worldActivationGuide =
      hit.chartWorld === 'ATZILUTH'
        ? ' ⚡ 4. Harita (Atziluth / Güneş Merkezli) Çalıştırma Anahtarı: Bu haritada Ay (duygusal dalgalanma) ve kişisel ego yoktur. Bugün duygusal alınganlık veya tartışma üretmeyin (enerjiyi 2. haritaya düşürmeyin); 1 saat+ Topraklanma ve Pranayama nefesiyle bu yüksek İlahi İrade akımını net bir söz ve niyet mührü olarak bedeninize indirin.'
        : hit.chartWorld === 'BERIYAH'
        ? ' 🧠 3. Harita (Beriyah / Yüksek Zihin) Çalıştırma Anahtarı: Bugün eski düşünce kalıplarını ve zihinsel endişeyi bırakıp olaylara yüksek bilinç planından bakın; aniden gelen yaratıcı fikirleri ve stratejik içgörüleri kaydedin.'
        : hit.chartWorld === 'YETZIRAH'
        ? ' 🔮 2. Harita (Yetzirah / Drakonik Ruh) Çalıştırma Anahtarı: Fiziksel dünyada görünür bir sebep olmasa bile bugün bilinçaltı veya enkarnasyon kontratınız tetikleniyor; duygu üretmeden şefkatli gözlemci bilincinde kalın.'
        : '';

    // Birincil: Tetiklenen Ev veya Natal Gezegen Çakrası
    const hitWindowDays = getAspectEffectWindowDays(tName);
    addChakraFocus(nChk, {
      planetSource: `${hit.chartWorldLabel}: ${tName} – ${nName} ${hit.aspectType} (${hit.nHouse}. Ev: ${areaName} • ±${hitWindowDays} Gün Etkili)`,
      reason: hit.isHarmonious
        ? `[${hit.chartWorldLabel}] ${hit.nHouse}. Evinizdeki (${areaName}) ${nName}, bugün ${tName} ile tam derecede (0°00' Zirve • ±${hitWindowDays} gün etkili) uyumlu ${hit.aspectType} açısında; ${nChk.shortName} (${nChk.hz} Hz) merkeziniz aktive oluyor.${worldActivationGuide}`
        : `[${hit.chartWorldLabel}] ${hit.nHouse}. Evinizdeki (${areaName}) ${nName}, bugün ${tName} ile tam derecede (0°00' Zirve • ±${hitWindowDays} gün etkili) ${hit.aspectType} sınavında; ${nChk.shortName} (${nChk.hz} Hz) merkezinizi gözlemci kalarak dengeleyin.${worldActivationGuide}`,
      transitPlanet: tName,
      natalPlanet: nName,
      aspectType: hit.aspectType,
      isHarmonious: hit.isHarmonious,
      orb: hit.minOrb,
      chartWorldBadge: hit.chartWorldLabel,
    });

    // İkincil: Transit Gezegenin Küre Çakrası
    if (tChk.chakraId !== nChk.chakraId) {
      addChakraFocus(tChk, {
        planetSource: `${tName} – ${nName} ${hit.aspectType} • ${tName} Küresi (${hit.tHouse}. Ev: ${LIFE_AREA_NAMES[hit.tHouse] || `${hit.tHouse}. Ev`})`,
        reason: `Açının aktif kutbu olan ${tName} (${hit.tHouse}. Ev), ${tChk.shortName} (${tChk.hz} Hz) merkezini eşzamanlı çalıştırıyor.`,
        transitPlanet: tName,
        natalPlanet: nName,
        aspectType: hit.aspectType,
        isHarmonious: hit.isHarmonious,
        orb: hit.minOrb,
        chartWorldBadge: hit.chartWorldLabel,
      });
    }

    // Üçüncül: Tetiklenen Yaşam Alanı (Ev / Bhava) Çakrası
    if (houseChk.chakraId !== nChk.chakraId && houseChk.chakraId !== tChk.chakraId) {
      addChakraFocus(houseChk, {
        planetSource: `${hit.nHouse}. Ev (${areaName}) Yaşam Alanı Rezonansı`,
        reason: `Açının düştüğü ${hit.nHouse}. Ev (${areaName}) yaşam alanının doğal merkezi olan ${houseChk.shortName} (${houseChk.hz} Hz) devreye giriyor.`,
        transitPlanet: tName,
        natalPlanet: nName,
        aspectType: hit.aspectType,
        isHarmonious: hit.isHarmonious,
        orb: hit.minOrb,
        chartWorldBadge: hit.chartWorldLabel,
      });
    }

    // Dördüncül: Alice Bailey Köprü Çakrası (Yalnızca ilişkiler/Vertex sınavlarında Kalp [4] veya 8./9./12. ev/Uranüs-Neptün açılarında 3. Göz [6])
    if (focusMap.size < 4) {
      if (([7, 5].includes(hit.nHouse) || ['Venüs', 'Vertex (Vx)'].includes(nName)) && !focusMap.has(4) && !hit.isHarmonious) {
        addChakraFocus(
          { ...CHAKRA_CATALOG[4], rulingPlanetTr: 'Ay' },
          {
            planetSource: `Kalp Frekansı & Gözlemci Köprüsü (${hit.nHouse}. Ev İlişkiler/Kontrat Dengesi)`,
            reason: `İlişkiler ve kontrat alanında (${hit.nHouse}. Ev) duygu üretmeden sevgi frekansında ve gözlemci kalmak için 4. Kalp Çakrası (639 Hz) dengeleyici köprü olarak çalışıyor.`,
            transitPlanet: tName,
            natalPlanet: nName,
            aspectType: hit.aspectType,
            isHarmonious: hit.isHarmonious,
            orb: hit.minOrb,
            chartWorldBadge: 'Kalp Köprüsü (Tiferet)',
          }
        );
      } else if (([8, 9, 12].includes(hit.nHouse) || ['Uranüs', 'Neptün', 'Kuzey Ay Düğümü'].includes(tName)) && !focusMap.has(6)) {
        addChakraFocus(
          { ...CHAKRA_CATALOG[6], rulingPlanetTr: 'Jüpiter' },
          {
            planetSource: `Üst Bilinç & Nöron Aktivasyonu Köprüsü (${hit.nHouse}. Ev)`,
            reason: `Bugünkü yüksek ruhsal/zihinsel etkileşimi dengelemek ve nöron aktivasyonunu desteklemek için 6. Üçüncü Göz (852 Hz) devrede.`,
            transitPlanet: tName,
            natalPlanet: nName,
            aspectType: hit.aspectType,
            isHarmonious: hit.isHarmonious,
            orb: hit.minOrb,
            chartWorldBadge: 'Nöron Aktivasyonu Köprüsü',
          }
        );
      }
    }
  }

  let chakraPrescription: DailyChakraPrescription;

  if (focusMap.size === 0) {
    const natalSun = natalPlanets.find(p => p.name === 'Güneş');
    const sunChk = resolveChakraForPlanetOrSign('Güneş', natalSun?.sign || 'Aslan');
    chakraPrescription = {
      mode: 'NATURAL_REST',
      badge: '🌿 DOĞAL AKIŞ & DİNLENME GÜNÜ (ÖZEL ÇAKRA YÜKLEMESİ GEREKMEZ)',
      headline: 'Bugün Beden (1.) veya Ruh (2. Drakonik) Haritanızda Tam Zirve (0°00\') Yapan Bir Açı Yok',
      explanation: 'Kadim Zîc (Ephemeris), Kabalistik 4 Alem ve Swara Yoga kurallarına göre bir transit açı yalnızca Beden (1. Harita) veya Ruh (2. Drakonik Harita) katmanında tam zirve (0°00\' Exact Culmination) yaptığı günde özel çakra yüklemesi gerektirir. Bugün haritalarınızda tam zirve yapan bir gezegen açısı, sabit yıldız kavuşumu ya da Yeniay/Dolunay bulunmadığı için enerji bedeniniz kendi doğal dengesinde (Sushumna akışında) dinleniyor. Bugün zorunlu çakra çalışması yapmanıza gerek yoktur; doğayı veya 432 Hz dinleyerek akışta kalabilirsiniz.',
      recommendedChakras: [
        {
          ...sunChk,
          planetSource: '🌿 Doğal Akış (Sushumna • Açısız Dinlenme Günü)',
          reason: 'Bugün zorunlu çakra müdahalesi gerekmiyor; yalnızca isteğe bağlı hafif dinlenme frekansı.',
          chartWorldBadge: 'Sushumna Doğal Denge',
        }
      ],
      activeWorldsLabel: 'Doğal Sushumna Dengesi (Açısız Dinlenme Günü)',
      isLunationDay: false,
      lunationType: null,
      hasFixedStarHit: false,
      fixedStarName: null,
      hasVertexOrNodeHit: false,
      hasHard3DFriction: false,
      hasHighSpiritualVoltage: false,
      hasPowerActivation: false,
      recommendedPlanetaryHoursTr: ['Güneş'],
      groundingDurationLabel: '21 dk Doğal Topraklanma (İsteğe Bağlı)',
      breathTypeLabel: 'Doğal Sushumna Nefesi',
      resonanceColorName: 'Saf Beyaz / Doğal Tonlar',
      resonanceColorHex: '#E2E8F0',
      resonanceColorReason: 'Açısız dinlenme günlerinde aura alanını yormayan doğal ve saf tonlar tercih edilir.',
    };
  } else {
    const list = Array.from(focusMap.values())
      .sort((a, b) => a.chakraId - b.chakraId)
      .slice(0, 4);
    const activeChakraIds = new Set(list.map(c => c.chakraId));

    // Tek ve Net Harita Katmanı Etiketi (Sabit Yıldız varsa her zaman rozette gösterilir)
    const fixedStarSummaryBadge =
      hasFixedStarHit && matchedFixedStarLabels.length > 0
        ? `★ Sabit Yıldız (${matchedFixedStarLabels.slice(0, 2).join(', ')})`
        : hasFixedStarHit && fixedStarName
        ? `★ Sabit Yıldız (${fixedStarName.split(' (')[0]})`
        : '';

    const activeWorldParts: string[] = [];
    if (assiahActive) activeWorldParts.push('1. Beden (Assiah)');
    if (yetzirahActive) activeWorldParts.push('2. Ruh (Drakonik)');
    if (beriyahActive) activeWorldParts.push('3. Zihin (Beriyah)');
    if (atziluthActive) activeWorldParts.push('4. Kudret (Atziluth)');

    const baseWorldLabel = isLunationDay
      ? primaryChartBadgeLabel || '1. Beden & 2. Ruh Haritası'
      : activeWorldParts.length > 1
      ? `${activeWorldParts.join(' & ')} Haritası`
      : primaryChartBadgeLabel ||
        (assiahActive
          ? '1. Beden Haritası (Assiah)'
          : yetzirahActive
          ? '2. Ruh Haritası (Drakonik / Yetzirah)'
          : beriyahActive
          ? '3. Zihin Haritası (Beriyah / 9. Harmonik)'
          : '4. Kudret Haritası (Atziluth / Heliosentrik)');

    const activeWorldsLabel =
      fixedStarSummaryBadge && !baseWorldLabel.includes('Sabit Yıldız')
        ? `${baseWorldLabel} • ${fixedStarSummaryBadge}`
        : baseWorldLabel;

    // 1) Kaynak Temelli Gezegen Saati (Hora) Seçimi (Key of Solomon & Kabalistik Sefirot Yasası):
    const recommendedPlanetaryHoursTr: string[] = [];
    const onlyThroatAndThirdEye =
      activeChakraIds.has(5) &&
      activeChakraIds.has(6) &&
      !activeChakraIds.has(1) &&
      !activeChakraIds.has(2) &&
      !activeChakraIds.has(7);

    if (isLunationDay && onlyThroatAndThirdEye) {
      recommendedPlanetaryHoursTr.push('Merkür');
    } else if (
      triggeredPlanetsSet.has('Satürn') ||
      activeChakraIds.has(7)
    ) {
      if (triggeredPlanetsSet.has('Mars') && activeChakraIds.has(1) && !isLunationDay) {
        recommendedPlanetaryHoursTr.push('Mars', 'Satürn');
      } else {
        recommendedPlanetaryHoursTr.push('Satürn');
      }
    } else if (
      activeChakraIds.has(6) ||
      triggeredPlanetsSet.has('Jüpiter') ||
      hasHighSpiritualVoltage
    ) {
      recommendedPlanetaryHoursTr.push('Jüpiter');
      if (isLunationDay && (activeChakraIds.has(3) || activeChakraIds.has(4))) {
        recommendedPlanetaryHoursTr.push('Güneş');
      }
    } else if (onlyThroatAndThirdEye || (activeChakraIds.has(5) && triggeredPlanetsSet.has('Merkür'))) {
      recommendedPlanetaryHoursTr.push('Merkür');
    } else {
      const highestChk = list[list.length - 1];
      recommendedPlanetaryHoursTr.push(highestChk.rulingPlanetTr || 'Güneş');
    }

    // 2) Kaynak Temelli Topraklanma Süresi (41 dk+ vs 1 saat+ vs 1 saat+++):
    let groundingDurationLabel = '41 dk+ Topraklan';
    if (
      (triggeredPlanetsSet.has('Uranüs') && hasVertexOrNodeHit) ||
      (isLunationDay && hasHard3DFriction && hasHighSpiritualVoltage)
    ) {
      groundingDurationLabel = '1 saat+++ Topraklan';
    } else if (
      isLunationDay ||
      hasFixedStarHit ||
      hasHighSpiritualVoltage ||
      triggeredPlanetsSet.has('Uranüs') ||
      triggeredPlanetsSet.has('Plüton') ||
      triggeredHousesSet.has(8) ||
      triggeredHousesSet.has(9) ||
      triggeredHousesSet.has(12)
    ) {
      groundingDurationLabel = '1 saat+ Topraklan';
    }

    // 3) Kaynak Temelli Nefes Seçimi (Shiva Swarodaya: 4-4-8 Nefes vs Pranayama Nefesi):
    let breathTypeLabel: '4-4-8 Nefes' | 'Pranayama Nefesi' = 'Pranayama Nefesi';
    if (
      !isLunationDay &&
      !hasFixedStarHit &&
      !triggeredPlanetsSet.has('Uranüs') &&
      !triggeredPlanetsSet.has('Neptün') &&
      !triggeredHousesSet.has(8) &&
      !triggeredHousesSet.has(9) &&
      !triggeredHousesSet.has(12) &&
      (hasHard3DFriction || hasVertexOrNodeHit || triggeredPlanetsSet.has('Satürn') || triggeredPlanetsSet.has('Mars'))
    ) {
      breathTypeLabel = '4-4-8 Nefes';
    }

    // 4) Kaynak Temelli Renk Rezonansı:
    let resonanceColorName = 'Turuncu Renk';
    let resonanceColorHex = '#F97316';
    let resonanceColorReason =
      'Sakral ve yaşam enerjisi merkezlerinizi dengede tutarak yaratıcı akışı ve öz-sevgi frekansını destekler.';

    if (
      !isLunationDay &&
      (hasFixedStarHit ||
        (triggeredPlanetsSet.has('Uranüs') && (hasVertexOrNodeHit || triggeredHousesSet.has(9) || activeChakraIds.has(6))) ||
        (triggeredHousesSet.has(8) && activeChakraIds.has(1) && activeChakraIds.has(6)))
    ) {
      resonanceColorName = 'Siyah Renk (Ruhsal Bağlantı & Ayn-Sof Mühürü)';
      resonanceColorHex = '#334155';
      resonanceColorReason =
        'Dolunay/Yeniay olmayan yüksek voltajlı ruhsal günlerde (8./9. Ev, Sabit Yıldız veya Uranüs-Üst Benlik açılarında) dış parazitleri kapatıp derin ruhsal bağlantıyı bedende mühürlemek için Siyah renk kullanılır.';
    } else if (
      !isLunationDay &&
      hasPowerActivation &&
      activeChakraIds.has(1) &&
      !activeChakraIds.has(2) &&
      !hasHard3DFriction
    ) {
      resonanceColorName = 'Kırmızı Renk (Güç Aktivasyonu & Bağlantı)';
      resonanceColorHex = '#EF4444';
      resonanceColorReason =
        'Güç aktivasyonu, yaşamsal irade ve yeni bir enerjetik bağlantı oluşturmak için Kök/Gevurah frekansındaki Kırmızı renk en hızlı rezonansı sağlar.';
    } else if (isLunationDay && activeChakraIds.has(6)) {
      resonanceColorName = 'İndigo Mavi (Gece Mavisi) Renk';
      resonanceColorHex = '#6366F1';
      resonanceColorReason =
        `${lunationType} gününde Üçüncü Göz (Ajna) ve nöron aktivasyonu güncellemelerini en berrak şekilde almak için İndigo Mavi renk kullanılır.`;
    } else if (activeChakraIds.has(2)) {
      if (
        yetzirahActive &&
        !assiahActive &&
        triggeredPlanetsSet.has('Venüs') &&
        triggeredPlanetsSet.has('Satürn') &&
        list.length === 2
      ) {
        resonanceColorName = 'Açık Mavi Renk';
        resonanceColorHex = '#38BDF8';
        resonanceColorReason =
          'Ruh haritasında çalışan Venüs-Satürn karesinde içsel sakinliği, gözlemci bilincini ve iletişim huzurunu korumak için Açık Mavi renk kullanılır.';
      } else {
        resonanceColorName = 'Turuncu Renk';
        resonanceColorHex = '#F97316';
        resonanceColorReason =
          'Aktif çakra devrenizdeki Sakral (Svadhisthana) merkezini besleyerek duygusal/ilişkisel sürtünmeyi yaratıcı yaşam enerjisine dönüştürür.';
      }
    } else if (activeChakraIds.has(4)) {
      resonanceColorName = 'Yeşil Renk';
      resonanceColorHex = '#10B981';
      resonanceColorReason =
        'Kalp çakrası (Anahata) ve sevgi frekansında kalarak üst benlik bağlantısını kalp merkezinde dengelemek için Yeşil renk kullanılır.';
    } else if (activeChakraIds.has(5)) {
      resonanceColorName = 'Açık Mavi Renk';
      resonanceColorHex = '#0EA5E9';
      resonanceColorReason =
        'Boğaz çakrası (Vishuddha) ve sözün yaratım gücünü berraklaştırmak için Açık Mavi renk kullanılır.';
    } else if (activeChakraIds.has(6)) {
      resonanceColorName = 'İndigo Mavi Renk';
      resonanceColorHex = '#6366F1';
      resonanceColorReason =
        'Üçüncü Göz (Ajna) sezgisel idrak ve nöron aktivasyonu kanalını desteklemek için İndigo Mavi renk kullanılır.';
    } else if (activeChakraIds.has(1)) {
      resonanceColorName = 'Kırmızı Renk';
      resonanceColorHex = '#EF4444';
      resonanceColorReason =
        'Kök çakra (Muladhara) güç aktivasyonu ve fiziksel topraklanma bağlantısı için Kırmızı renk kullanılır.';
    }

    chakraPrescription = {
      mode: list.length > 1 ? 'MULTI_FOCUS' : 'SINGLE_FOCUS',
      badge: list.length > 1
        ? `⚡ BUGÜN ${list.length} AKTİF ÇAKRA DEVRESİ (${activeWorldsLabel.toUpperCase()})`
        : `🎯 BUGÜN 1 AKTİF ÇAKRA ODAĞI (${activeWorldsLabel.toUpperCase()})`,
      headline: list.map(c => `${c.shortName} (${c.hz} Hz)`).join(' • '),
      explanation: `Bugün [${activeWorldsLabel}] katmanında tam 0°00' zirvesine (Yevmü'l-Kemâl) ulaşan gezegen açıları ${list.map(c => c.shortName).join(' - ')} enerji devresini birlikte çalıştırıyor. Önerilen Uygulama: ${breathTypeLabel} • ${groundingDurationLabel} • ${recommendedPlanetaryHoursTr.join(' + ')} Saati • ${resonanceColorName}.`,
      recommendedChakras: list,
      activeWorldsLabel,
      isLunationDay,
      lunationType,
      hasFixedStarHit,
      fixedStarName,
      hasVertexOrNodeHit,
      hasHard3DFriction,
      hasHighSpiritualVoltage,
      hasPowerActivation,
      recommendedPlanetaryHoursTr,
      groundingDurationLabel,
      breathTypeLabel,
      resonanceColorName,
      resonanceColorHex,
      resonanceColorReason,
    };
  }

  return {
    headline,
    subHeadline,
    themeDescription,
    focusHouses,
    barometer: detailedPersonalBarometer,
    opportunities: opportunities.slice(0, 3),
    cautions: cautions.slice(0, 3),
    topAspects,
    lifeAdvice,
    chakraPrescription
  };
}

export interface ActiveChartScheduleDayItem {
  dateStr: string;
  dayOfMonth: number;
  monthIndex: number;
  year: number;
  weekdayTr: string;
  worldCode: 'ASSIAH' | 'YETZIRAH' | 'BERIYAH' | 'ATZILUTH' | 'BOTH' | 'REST';
  worldBadgeLabel: string;
  triggerSummary: string;
  activeChakrasText: string;
  isLunationDay: boolean;
}

const WEEKDAY_NAMES_TR = ['Pazar', 'Pazartesi', 'Salı', 'Çarşamba', 'Perşembe', 'Cuma', 'Cumartesi'];
const ZODIAC_NAMES_TR = [
  'Koç', 'Boğa', 'İkizler', 'Yengeç', 'Aslan', 'Başak',
  'Terazi', 'Akrep', 'Yay', 'Oğlak', 'Kova', 'Balık'
];

function getSignFromLon(lon: number): string {
  const norm = ((lon % 360) + 360) % 360;
  return ZODIAC_NAMES_TR[Math.floor(norm / 30) % 12] || 'Koç';
}

/**
 * Seçilen bir Ayın (28-31 gün) veya Yılın (365 gün) her günü için Beden (1. Assiah) ve Ruh (2. Yetzirah / Drakonik)
 * haritalarındaki tam 0°00' zirve (Yevmü'l-Kemâl) açılarını milisaniyeler içinde tarar ve
 * gün gün hangi haritanın çalıştığını listeler.
 */
export function scanActiveChartScheduleRange(
  natalPlanets: AstroPoint[],
  natalHouses: AstroPoint[],
  startYear: number,
  startMonth0: number,
  totalDays: number,
  natalBirthDate?: Date | string
): ActiveChartScheduleDayItem[] {
  if (!natalPlanets || natalPlanets.length === 0) return [];

  const nonLunarTransits = ['Güneş', 'Merkür', 'Venüs', 'Mars', 'Jüpiter', 'Satürn', 'Uranüs', 'Neptün', 'Plüton'];
  const allSampleBodies = [...nonLunarTransits, 'Ay'];
  const helioBodies = ['Dünya', 'Merkür', 'Venüs', 'Mars', 'Jüpiter', 'Satürn', 'Uranüs', 'Neptün', 'Plüton'];

  // 1) Pre-sample planetary longitudes once every 12 hours across (totalDays + 2) days
  // Index k corresponds to (startDate - 12h) + k * 12h
  // For day index d (0..totalDays-1):
  //   prevNoon = index (2*d)
  //   dayStart = index (2*d + 1)
  //   dayNoon  = index (2*d + 2)
  //   dayEnd   = index (2*d + 3)
  //   nextNoon = index (2*d + 4)
  const totalSamples = totalDays * 2 + 5;
  const baseStartUtc = Date.UTC(startYear, startMonth0, 1, 0, 0, 0);
  const sampleDates: Date[] = new Array(totalSamples);
  for (let k = 0; k < totalSamples; k++) {
    // k=1 -> day 0 at 00:00 local, k=2 -> day 0 at 12:00 local, k=3 -> day 0 at 23:59:59 local
    const dayOffset = Math.floor((k - 1) / 2);
    const isNoonSlot = (k - 1) % 2 !== 0;
    const baseD = new Date(startYear, startMonth0, 1 + dayOffset, isNoonSlot ? 12 : 0, 0, 0);
    sampleDates[k] = baseD;
  }

  const lonTable: Record<string, Float64Array> = {};
  for (const pName of allSampleBodies) {
    const arr = new Float64Array(totalSamples);
    for (let k = 0; k < totalSamples; k++) {
      const val = getZicEclipticLonAt(pName, sampleDates[k]);
      arr[k] = val ?? 0;
    }
    lonTable[pName] = arr;
  }

  const helioLonTable: Record<string, Float64Array> = {};
  for (const hName of helioBodies) {
    const arr = new Float64Array(totalSamples);
    for (let k = 0; k < totalSamples; k++) {
      const val = getHelioEclipticLonAt(hName, sampleDates[k]);
      arr[k] = val ?? 0;
    }
    helioLonTable[hName] = arr;
  }

  const checkFastCulmination = (
    l1Prev: number,
    l1Start: number,
    l1Noon: number,
    l1End: number,
    l1Next: number,
    l2Prev: number,
    l2Start: number,
    l2Noon: number,
    l2End: number,
    l2Next: number,
    aspectAngle: number
  ): { culminates: boolean; minOrb: number } => {
    const angles = aspectAngle === 0 || aspectAngle === 180 ? [aspectAngle] : [aspectAngle, -aspectAngle];
    for (const targetSigned of angles) {
      const dStart = wrapSigned180(l1Start - l2Start - targetSigned);
      const dEnd = wrapSigned180(l1End - l2End - targetSigned);
      const dNoon = wrapSigned180(l1Noon - l2Noon - targetSigned);
      if (Math.abs(dStart) <= 2.5 && Math.abs(dEnd) <= 2.5 && dStart * dEnd <= 0) {
        if (dStart === 0 && dEnd !== 0) continue;
        return { culminates: true, minOrb: Math.min(Math.abs(dNoon), 0.05) };
      }
    }
    const calcOrb = (a: number, b: number) => {
      const raw = Math.abs(a - b) % 360;
      const sep = raw > 180 ? 360 - raw : raw;
      return Math.abs(sep - aspectAngle);
    };
    const orbNoon = calcOrb(l1Noon, l2Noon);
    if (orbNoon <= 0.12) {
      const orbPrev = calcOrb(l1Prev, l2Prev);
      const orbNext = calcOrb(l1Next, l2Next);
      if (orbNoon < orbPrev - 0.0002 && orbNoon <= orbNext) {
        return { culminates: true, minOrb: orbNoon };
      }
    }
    return { culminates: false, minOrb: orbNoon };
  };

  const natalNorthNode = natalPlanets.find((p) => p.name === 'Kuzey Ay Düğümü');
  const nnLon = natalNorthNode ? natalNorthNode.longitude : 0;
  const shiftDraconic = (lon: number) => ((lon - nnLon) % 360 + 360) % 360;

  const draconicPlanets: AstroPoint[] = natalNorthNode
    ? natalPlanets.map((p) => ({
        ...p,
        longitude: shiftDraconic(p.longitude),
      }))
    : [];

  const shiftBeriyah = (lon: number) => ((lon * 9) % 360 + 360) % 360;
  const beriyahPlanets: AstroPoint[] = natalPlanets.map((p) => ({
    ...p,
    longitude: shiftBeriyah(p.longitude),
  }));

  const atziluthPlanets: AstroPoint[] = computeNatalAtziluthPlanets(natalBirthDate, natalPlanets);

  const allowedNatalTargets = new Set([
    'Güneş', 'Ay', 'Merkür', 'Venüs', 'Mars', 'Jüpiter', 'Satürn',
    'Uranüs', 'Neptün', 'Plüton', 'Kiron', 'Lilith', 'Vertex (Vx)',
    'Kuzey Ay Düğümü', 'Yükselen (ASC)', 'Tepe Noktası (MC)'
  ]);

  const zicAspectDefs: Array<{ angle: number; type: 'Kavuşum' | 'Sekstil' | 'Kare' | 'Üçgen' | 'Karşıt'; symbol: string }> = [
    { angle: 0, type: 'Kavuşum', symbol: '☌' },
    { angle: 60, type: 'Sekstil', symbol: '✶' },
    { angle: 90, type: 'Kare', symbol: '□' },
    { angle: 120, type: 'Üçgen', symbol: '△' },
    { angle: 180, type: 'Karşıt', symbol: '☍' },
  ];

  const ESOTERIC_FIXED_STARS = ESOTERIC_FIXED_STARS_CATALOG.map((s) => ({
    name: s.shortName,
    lon: s.lon,
    chakraId: s.chakraId,
    starOrbDeg: s.starOrbDeg,
  }));

  const getStarWindowDays = (planetName: string, starOrbDeg: number): number => {
    if (planetName === 'Satürn') return 14;
    if (planetName === 'Jüpiter') return 7;
    if (planetName === 'Mars') return starOrbDeg >= 2.5 ? 5 : 3;
    if (planetName === 'Güneş') return starOrbDeg >= 2.5 ? 3 : 2;
    return starOrbDeg >= 2.5 ? 2 : 1;
  };

  const results: ActiveChartScheduleDayItem[] = [];
  void baseStartUtc;

  for (let d = 0; d < totalDays; d++) {
    const idxPrev = 2 * d;
    const idxStart = 2 * d + 1;
    const idxNoon = 2 * d + 2;
    const idxEnd = 2 * d + 3;
    const idxNext = 2 * d + 4;

    const currentDate = sampleDates[idxNoon];
    const yr = currentDate.getFullYear();
    const mo = currentDate.getMonth();
    const dy = currentDate.getDate();
    const dateStr = `${yr}-${String(mo + 1).padStart(2, '0')}-${String(dy).padStart(2, '0')}`;
    const weekdayTr = WEEKDAY_NAMES_TR[currentDate.getDay()] || '';

    let assiahActive = false;
    let yetzirahActive = false;
    let beriyahActive = false;
    let atziluthActive = false;
    let isLunationDay = false;
    let primaryBadge = '';
    const triggers: Array<{ orb: number; label: string; world: 'ASSIAH' | 'YETZIRAH' | 'BERIYAH' | 'ATZILUTH' | 'BOTH'; chakras: string[] }> = [];

    // 1) Yeniay / Dolunay Kontrolü
    const moonArr = lonTable['Ay'];
    const sunArr = lonTable['Güneş'];
    const nm = checkFastCulmination(
      moonArr[idxPrev], moonArr[idxStart], moonArr[idxNoon], moonArr[idxEnd], moonArr[idxNext],
      sunArr[idxPrev], sunArr[idxStart], sunArr[idxNoon], sunArr[idxEnd], sunArr[idxNext],
      0
    );
    const fm = checkFastCulmination(
      moonArr[idxPrev], moonArr[idxStart], moonArr[idxNoon], moonArr[idxEnd], moonArr[idxNext],
      sunArr[idxPrev], sunArr[idxStart], sunArr[idxNoon], sunArr[idxEnd], sunArr[idxNext],
      180
    );
    if (nm.culminates || fm.culminates) {
      isLunationDay = true;
      assiahActive = true;
      yetzirahActive = true;
      const lType = fm.culminates ? 'Dolunay' : 'Yeniay';
      const mLon = moonArr[idxNoon];
      const mSign = getSignFromLon(mLon);
      const mHouse = getHouseFromLongitude(mLon, natalHouses);
      const hChk = resolveChakraForHouse(mHouse);
      const sChk = resolveChakraForPlanetOrSign('', mSign);
      primaryBadge = `${mSign} ${lType}ı (${mHouse}. Ev)`;
      triggers.push({
        orb: 0,
        label: `🌕 ${mSign} ${lType}ı (${mHouse}. Ev)`,
        world: 'BOTH',
        chakras: Array.from(new Set([hChk.shortName.replace(/^\d+\.\s*/, ''), sChk.shortName.replace(/^\d+\.\s*/, '')])),
      });
    }

    // 2) Transit -> 1. Beden Haritası (Assiah) & 2. Ruh Haritası (Yetzirah)
    for (const tName of nonLunarTransits) {
      const tArr = lonTable[tName];
      const l1Prev = tArr[idxPrev];
      const l1Start = tArr[idxStart];
      const l1Noon = tArr[idxNoon];
      const l1End = tArr[idxEnd];
      const l1Next = tArr[idxNext];

      for (const nObj of natalPlanets) {
        if (!allowedNatalTargets.has(nObj.name)) continue;
        const isSecondaryNatal = ['Kiron', 'Lilith', 'Vertex (Vx)', 'Kuzey Ay Düğümü', 'Yükselen (ASC)', 'Tepe Noktası (MC)'].includes(nObj.name);
        const nLon = nObj.longitude;
        for (const aDef of zicAspectDefs) {
          if (isSecondaryNatal && (aDef.angle === 60 || aDef.angle === 120)) continue;
          const chk = checkFastCulmination(l1Prev, l1Start, l1Noon, l1End, l1Next, nLon, nLon, nLon, nLon, nLon, aDef.angle);
          if (chk.culminates) {
            assiahActive = true;
            if (!primaryBadge) primaryBadge = '1. Beden Haritası (Assiah)';
            const nChk = resolveChakraForPlanetOrSign(nObj.name, nObj.sign);
            const tChk = resolveChakraForPlanetOrSign(tName, getSignFromLon(l1Noon));
            triggers.push({
              orb: chk.minOrb,
              label: `${tName} ${aDef.symbol} ${nObj.name} (Beden)`,
              world: 'ASSIAH',
              chakras: Array.from(new Set([nChk.shortName.replace(/^\d+\.\s*/, ''), tChk.shortName.replace(/^\d+\.\s*/, '')])),
            });
          }
        }
      }

      // Ev girişleri
      for (const hObj of natalHouses) {
        if (![1, 4, 7, 8, 9, 10, 12].includes(hObj.house)) continue;
        const hLon = hObj.longitude;
        const chkH = checkFastCulmination(l1Prev, l1Start, l1Noon, l1End, l1Next, hLon, hLon, hLon, hLon, hLon, 0);
        if (chkH.culminates) {
          assiahActive = true;
          if (!primaryBadge) primaryBadge = '1. Beden Haritası (Tam Ev Girişi)';
          const hChk = resolveChakraForHouse(hObj.house);
          triggers.push({
            orb: chkH.minOrb,
            label: `${tName} ☌ ${hObj.house}. Ev Girişi (Beden)`,
            world: 'ASSIAH',
            chakras: [hChk.shortName.replace(/^\d+\.\s*/, '')],
          });
        }
      }

      // 2. Harita: Drakonik (Yetzirah / Ruh Haritası)
      const isPersonalTransit = ['Güneş', 'Merkür', 'Venüs', 'Mars', 'Jüpiter', 'Satürn'].includes(tName);
      for (const dObj of draconicPlanets) {
        if (!['Güneş', 'Ay', 'Merkür', 'Venüs', 'Mars', 'Jüpiter', 'Satürn', 'Vertex (Vx)'].includes(dObj.name)) continue;
        const dLon = dObj.longitude;
        for (const aDef of zicAspectDefs) {
          if ((aDef.angle === 60 || aDef.angle === 120) && !isPersonalTransit) continue;
          if (dObj.name === 'Vertex (Vx)' && aDef.angle !== 0 && aDef.angle !== 90 && aDef.angle !== 180) continue;
          const chkD = checkFastCulmination(l1Prev, l1Start, l1Noon, l1End, l1Next, dLon, dLon, dLon, dLon, dLon, aDef.angle);
          if (chkD.culminates) {
            yetzirahActive = true;
            if (!primaryBadge) primaryBadge = '2. Ruh Haritası (Drakonik / Yetzirah)';
            const dChk = resolveChakraForPlanetOrSign(dObj.name, getSignFromLon(dLon));
            const tChk = resolveChakraForPlanetOrSign(tName, getSignFromLon(l1Noon));
            triggers.push({
              orb: chkD.minOrb,
              label: `${tName} ${aDef.symbol} Drakonik ${dObj.name} (Ruh)`,
              world: 'YETZIRAH',
              chakras: Array.from(new Set([dChk.shortName.replace(/^\d+\.\s*/, ''), tChk.shortName.replace(/^\d+\.\s*/, '')])),
            });
          }
        }
      }

      // 3. Harita: Beriyah / Zihin Haritası (9. Harmonik Navamsa)
      for (const bObj of beriyahPlanets) {
        if (!['Güneş', 'Ay', 'Merkür', 'Venüs', 'Mars', 'Jüpiter', 'Satürn'].includes(bObj.name)) continue;
        const bLon = bObj.longitude;
        for (const aDef of zicAspectDefs) {
          if (aDef.angle === 60) continue;
          if (aDef.angle === 120 && !isPersonalTransit) continue;
          const chkB = checkFastCulmination(l1Prev, l1Start, l1Noon, l1End, l1Next, bLon, bLon, bLon, bLon, bLon, aDef.angle);
          if (chkB.culminates) {
            beriyahActive = true;
            if (!primaryBadge) primaryBadge = '3. Zihin Haritası (Beriyah / 9. Harmonik)';
            const bChk = resolveChakraForPlanetOrSign(bObj.name, getSignFromLon(bLon));
            const tChk = resolveChakraForPlanetOrSign(tName, getSignFromLon(l1Noon));
            triggers.push({
              orb: chkB.minOrb,
              label: `${tName} ${aDef.symbol} Beriyah ${bObj.name} (3. Zihin)`,
              world: 'BERIYAH',
              chakras: Array.from(new Set([bChk.shortName.replace(/^\d+\.\s*/, ''), tChk.shortName.replace(/^\d+\.\s*/, '')])),
            });
          }
        }
      }

      // 4. Harita: Atziluth / Kudret Haritası (Heliosentrik Güneş Merkezli - 0° Kavuşum & 180° Karşıt)
      const hTransitName = tName === 'Güneş' ? 'Dünya' : tName;
      const hArr = helioLonTable[hTransitName];
      if (hArr) {
        const hPrev = hArr[idxPrev];
        const hStart = hArr[idxStart];
        const hNoon = hArr[idxNoon];
        const hEnd = hArr[idxEnd];
        const hNext = hArr[idxNext];
        for (const aObj of atziluthPlanets) {
          const aLon = aObj.longitude;
          for (const aDef of zicAspectDefs) {
            if (aDef.angle !== 0 && aDef.angle !== 180) continue;
            const chkA = checkFastCulmination(hPrev, hStart, hNoon, hEnd, hNext, aLon, aLon, aLon, aLon, aLon, aDef.angle);
            if (chkA.culminates) {
              atziluthActive = true;
              if (!primaryBadge) primaryBadge = '4. Kudret Haritası (Atziluth / Güneş Merkezli)';
              const aChk = resolveChakraForPlanetOrSign(aObj.name === 'Dünya' ? 'Uranüs' : aObj.name, getSignFromLon(aLon));
              const tChk = resolveChakraForPlanetOrSign(hTransitName === 'Dünya' ? 'Güneş' : hTransitName, getSignFromLon(hNoon));
              triggers.push({
                orb: chkA.minOrb,
                label: `⚡ Güneş Merkezli ${hTransitName} ${aDef.symbol} 4. Harita ${aObj.name} (4. Kudret)`,
                world: 'ATZILUTH',
                chakras: Array.from(new Set([aChk.shortName.replace(/^\d+\.\s*/, ''), tChk.shortName.replace(/^\d+\.\s*/, '')])),
              });
            }
          }
        }
      }

      // Sabit Yıldızlar (Yalnızca Tam 0°00' Zirve Günü • Yıldız Kadir Derecesi ve Gezegen Hızına Göre ±X Gün Etki Süresi Notuyla)
      if (isPersonalTransit) {
        for (const star of ESOTERIC_FIXED_STARS) {
          const sLon = star.lon;
          const chkS = checkFastCulmination(l1Prev, l1Start, l1Noon, l1End, l1Next, sLon, sLon, sLon, sLon, sLon, 0);
          if (chkS.culminates) {
            const windowDays = getStarWindowDays(tName, star.starOrbDeg);
            assiahActive = true;
            if (!primaryBadge) primaryBadge = `1. Beden Haritası & ★ Sabit Yıldız (${star.name} • ±${windowDays} Gün)`;
            const sChk = CHAKRA_CATALOG[star.chakraId];
            triggers.push({
              orb: chkS.minOrb,
              label: `★ ${tName} ☌ ${star.name} Yıldızı (Tam Zirve • ±${windowDays} Gün Etkili)`,
              world: 'ASSIAH',
              chakras: [sChk.shortName.replace(/^\d+\.\s*/, '')],
            });
          }
        }
      }
    }

    // Kolektif Gezegenler Arası Tam Zirve
    for (let i = 0; i < nonLunarTransits.length; i++) {
      for (let j = i + 1; j < nonLunarTransits.length; j++) {
        const p1Name = nonLunarTransits[i];
        const p2Name = nonLunarTransits[j];
        const a1 = lonTable[p1Name];
        const a2 = lonTable[p2Name];
        for (const aDef of zicAspectDefs) {
          const chkC = checkFastCulmination(
            a1[idxPrev], a1[idxStart], a1[idxNoon], a1[idxEnd], a1[idxNext],
            a2[idxPrev], a2[idxStart], a2[idxNoon], a2[idxEnd], a2[idxNext],
            aDef.angle
          );
          if (chkC.culminates) {
            assiahActive = true;
            if (!primaryBadge) primaryBadge = '1. Beden Haritası (Assiah)';
            const c1 = resolveChakraForPlanetOrSign(p1Name, getSignFromLon(a1[idxNoon]));
            const c2 = resolveChakraForPlanetOrSign(p2Name, getSignFromLon(a2[idxNoon]));
            triggers.push({
              orb: chkC.minOrb,
              label: `Gökyüzü: ${p1Name} ${aDef.symbol} ${p2Name}`,
              world: 'ASSIAH',
              chakras: Array.from(new Set([c1.shortName.replace(/^\d+\.\s*/, ''), c2.shortName.replace(/^\d+\.\s*/, '')])),
            });
          }
        }
      }
    }

    triggers.sort((a, b) => a.orb - b.orb);

    let worldCode: 'ASSIAH' | 'YETZIRAH' | 'BERIYAH' | 'ATZILUTH' | 'BOTH' | 'REST' = 'REST';
    let worldBadgeLabel = '🌿 Doğal Akış (Sushumna)';
    const activeParts: string[] = [];
    if (assiahActive) activeParts.push('1. Beden');
    if (yetzirahActive) activeParts.push('2. Ruh');
    if (beriyahActive) activeParts.push('3. Zihin');
    if (atziluthActive) activeParts.push('4. Kudret');

    if (activeParts.length > 1) {
      worldCode = 'BOTH';
      worldBadgeLabel = isLunationDay ? primaryBadge : `${activeParts.join(' & ')} Haritası`;
    } else if (assiahActive) {
      worldCode = 'ASSIAH';
      worldBadgeLabel = primaryBadge || '1. Beden Haritası (Assiah)';
    } else if (yetzirahActive) {
      worldCode = 'YETZIRAH';
      worldBadgeLabel = primaryBadge || '2. Ruh Haritası (Drakonik / Yetzirah)';
    } else if (beriyahActive) {
      worldCode = 'BERIYAH';
      worldBadgeLabel = primaryBadge || '3. Zihin Haritası (Beriyah / 9. Harmonik)';
    } else if (atziluthActive) {
      worldCode = 'ATZILUTH';
      worldBadgeLabel = primaryBadge || '4. Kudret Haritası (Atziluth / Heliosentrik)';
    }

    const allChakras = Array.from(new Set(triggers.flatMap((t) => t.chakras))).slice(0, 3);

    results.push({
      dateStr,
      dayOfMonth: dy,
      monthIndex: mo,
      year: yr,
      weekdayTr,
      worldCode,
      worldBadgeLabel,
      triggerSummary: triggers.length > 0 ? triggers.slice(0, 2).map((t) => t.label).join(' • ') : 'Tam zirve (0°00\') açı yok • Doğal dinlenme',
      activeChakrasText: allChakras.length > 0 ? allChakras.join(' - ') : 'Doğal Denge (432 Hz)',
      isLunationDay,
    });
  }

  return results;
}

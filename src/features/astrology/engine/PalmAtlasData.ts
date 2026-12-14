export type TemperamentCode = 'demevi' | 'safravi' | 'balgami' | 'sevdavi';
export type PalmElementShape = 'fire_hand' | 'earth_hand' | 'air_hand' | 'water_hand';
export type PlanetaryMountId = 'jupiter' | 'saturn' | 'apollo' | 'mercury' | 'venus' | 'luna' | 'mars';
export type MajorPalmLineId = 'life_line' | 'head_line' | 'heart_line' | 'fate_line' | 'sun_line';

export interface TemperamentQuestionnaire {
  bodyFrame: 'lean_dry' | 'muscular_warm' | 'broad_balanced' | 'soft_cool';
  thermalTendency: 'hot_dry' | 'hot_moist' | 'cold_moist' | 'cold_dry';
  digestionSleep: 'fast_sharp_light' | 'steady_warm_social' | 'slow_deep_calm' | 'irregular_analytical_light';
  palmShape: PalmElementShape;
  dominantMount: PlanetaryMountId;
  secondaryMount?: PlanetaryMountId;
  lifeLineStyle: 'wide_deep' | 'close_cautious' | 'chained_sensitive';
  headLineStyle: 'straight_practical' | 'curved_imaginative' | 'long_analytical';
  heartLineStyle: 'high_expressive' | 'balanced_loyal' | 'deep_guarded';
}

export interface PalmAtlasFeature {
  id: string;
  kind: 'mount' | 'line';
  title: string;
  arabicClassicName: string;
  planetOrRuler: string;
  symbol: string;
  summary: string;
  balancedTrait: string;
  excessOrWeakTrait: string;
  cx?: number;
  cy?: number;
  r?: number;
  svgPath?: string;
}

export interface TemperamentPalmistryResult {
  personalInfo: {
    fullName: string;
    birthDate?: string;
    cityName?: string;
  };
  scores: Record<TemperamentCode, number>;
  primaryTemperament: {
    code: TemperamentCode;
    title: string;
    ottomanTitle: string;
    qualities: string;
    element: string;
    ayurvedaDosha: string;
    summary: string;
    physicalSigns?: string;
    psychologicalStrengths?: string;
    imbalanceShadow?: string;
    nutritionAndHerbs?: string;
    breathAndSpiritualPractice?: string;
  };
  secondaryTemperament: {
    code: TemperamentCode;
    title: string;
    element: string;
    blendSynthesis: string;
  } | null;
  palmReading: {
    handShape: {
      title: string;
      classicName: string;
      element: string;
      morphology: string;
      gift: string;
      lesson: string;
    };
    dominantMount: PalmAtlasFeature;
    secondaryMount: PalmAtlasFeature | null;
    linesSynthesis: {
      lifeLineInterpretation: string;
      headLineInterpretation: string;
      heartLineInterpretation: string;
    };
  } | null;
  natalCrossCheck: {
    hasBirthChart: boolean;
    sunSign?: string;
    ascendantSign?: string;
    dominantChartElement?: string;
    harmonyVerdict: string;
    integrationAdvice: string;
  } | null;
  atlasFeatures: PalmAtlasFeature[];
  isUnlocked: boolean;
}

export const PALM_ATLAS_FEATURES: PalmAtlasFeature[] = [
  {
    id: 'jupiter',
    kind: 'mount',
    title: 'Jüpiter Tepesi (Müşteri)',
    arabicClassicName: 'Cebel-i Müşteri • Şehadet Parmağı Kökü',
    planetOrRuler: 'Jüpiter ♃',
    symbol: '♃',
    summary: 'İrade, liderlik, manevi otorite, onur, hikmet arayışı ve adil yöneticilik kapasitesini gösterir.',
    balancedTrait: 'Dolgun ve dengeliyse doğal rehberlik, yüksek öz saygı, cömertlik ve ilahi adalete bağlılık verir.',
    excessOrWeakTrait: 'Aşırı yüksekse kibir ve tahakküm meyli; sönükse öz değer çekingenliği ve vizyon ertelemesi görülür.',
    cx: 96,
    cy: 186,
    r: 20,
  },
  {
    id: 'saturn',
    kind: 'mount',
    title: 'Satürn Tepesi (Zühal)',
    arabicClassicName: 'Cebel-i Zühal • Orta Parmak Kökü',
    planetOrRuler: 'Satürn ♄',
    symbol: '♄',
    summary: 'Sabır, kader bilinci, tefekkür, sınır koruma, derin sorumluluk ve ezoterik ilimlere yatkınlık merkezidir.',
    balancedTrait: 'Dengeli olduğunda sarsılmaz irade, sır saklama ehliyeti, ciddiyet ve uzun vadeli ustalık sağlar.',
    excessOrWeakTrait: 'Fazla belirginse melankoli (sevda artışı) ve yalnızlık; düzse disiplin dağınıklığı oluşturabilir.',
    cx: 136,
    cy: 174,
    r: 19,
  },
  {
    id: 'apollo',
    kind: 'mount',
    title: 'Güneş / Apollon Tepesi (Şems)',
    arabicClassicName: 'Cebel-i Şems • Yüzük Parmağı Kökü',
    planetOrRuler: 'Güneş ☉',
    symbol: '☉',
    summary: 'Yaratıcı nur, estetik idrak, sanatsal hüner, kalp neşesi ve toplum içinde parlayan özgün karizmayı temsil eder.',
    balancedTrait: 'Açık ve canlıysa sıcaklık, sanat zevki, ilham üretkenliği ve doğal takdir toplama bereketi verir.',
    excessOrWeakTrait: 'Aşırıysa gösteriş arzusu; zayıfsa kendi yeteneğini görünür kılmaktan kaçınma eğilimi verir.',
    cx: 175,
    cy: 182,
    r: 19,
  },
  {
    id: 'mercury',
    kind: 'mount',
    title: 'Merkür Tepesi (Utarid)',
    arabicClassicName: 'Cebel-i Utarid • Serçe Parmak Kökü',
    planetOrRuler: 'Merkür ☿',
    symbol: '☿',
    summary: 'Hitabet, analitik zekâ, şifacılık, ticaret feraseti, dil yeteneği ve sezgisel iletişim köprüsüdür.',
    balancedTrait: 'Dolgun olduğunda hızlı kavrayış, ikna gücü, şifa/hekimlik çizgileri ve pratik çözüm dehası taşır.',
    excessOrWeakTrait: 'Aşırıysa zihinsel huzursuzluk ve kurnazlık; basıksa düşüncelerini söze dökmekte tutukluk görülebilir.',
    cx: 211,
    cy: 204,
    r: 17,
  },
  {
    id: 'venus',
    kind: 'mount',
    title: 'Venüs Tepesi (Zühre)',
    arabicClassicName: 'Cebel-i Zühre • Başparmak Kökü',
    planetOrRuler: 'Venüs ♀',
    symbol: '♀',
    summary: 'Hayati sıcaklık (Harâret-i Garîziyye), şefkat, muhabbet, yaşam sevinci, estetik bağlanma ve kök enerjisidir.',
    balancedTrait: 'Geniş ve yumuşak-diri ise yüksek yaşam enerjisi, sıcakkanlılık, merhamet ve sanatsal duyarlılık verir.',
    excessOrWeakTrait: 'Aşırı şişkinse nefsani arzulara düşkünlük; dar ve düzse bedensel yorgunluk ve mesafeli mizaç görülür.',
    cx: 92,
    cy: 308,
    r: 34,
  },
  {
    id: 'luna',
    kind: 'mount',
    title: 'Ay Tepesi (Kamer)',
    arabicClassicName: 'Cebel-i Kamer • Avuç Dış Alt Kenarı',
    planetOrRuler: 'Ay ☽',
    symbol: '☽',
    summary: 'Rüya hafızası, durugörü, muhayyile (hayal âlemi), bilinçdışı sezgi, yolculuklar ve ruhsal alıcılık alanıdır.',
    balancedTrait: 'Dengeli kabarıklıkta derin empati, güçlü rüya rehberliği, şiirsel ilham ve su elementi bilgeliği taşır.',
    excessOrWeakTrait: 'Fazla taşkınsa duygusal dalgalanma ve gerçeklikten kopuş; çok düzse kuru rasyonalizm görülür.',
    cx: 204,
    cy: 314,
    r: 30,
  },
  {
    id: 'mars',
    kind: 'mount',
    title: 'Mars Ovaları & Tepeleri (Merih)',
    arabicClassicName: 'Sahrâ-yı Merih • İç (Saldırı) & Dış (Direniş) Mars',
    planetOrRuler: 'Mars ♂',
    symbol: '♂',
    summary: 'İç Mars fiziksel cesaret ve atılımı; Dış Mars ise zorluk karşısında sükûnet, ahlaki direnç ve metaneti simgeler.',
    balancedTrait: 'Diri bir Mars alanı kriz anında soğukkanlılık, koruyucu cesaret ve hakkı savunma kudreti kazandırır.',
    excessOrWeakTrait: 'Çukur avuç içi enerji kaybı ve çabuk pes etme; aşırı sert Mars ise öfke/safra taşkınlığı işaretidir.',
    cx: 152,
    cy: 252,
    r: 23,
  },
  {
    id: 'life_line',
    kind: 'line',
    title: 'Yaşam Çizgisi (Hatt-ı Hayat)',
    arabicClassicName: 'Hatt-ı Hayat • Venüs Tepesini Kuşatan Kavis',
    planetOrRuler: 'Toprak & Venüs / Kök Vitalite',
    symbol: '〰',
    summary: 'Ömür süresini değil; bedenin yaşam cevherini (Ojas / Harâret-i Garîziyye), köklenme gücünü ve bağışıklık direncini gösterir.',
    balancedTrait: 'Geniş kavisli ve net çizgi, güçlü fiziksel dayanıklılık, toprağa sağlam basma ve cömert yaşam iştahı verir.',
    excessOrWeakTrait: 'Başparmağa çok yakın dar kavis temkinli ve enerji tasarruflu mizacı; zincirli yapı hassas sinir sistemini anlatır.',
    svgPath: 'M 74 228 Q 134 252 132 356',
  },
  {
    id: 'head_line',
    kind: 'line',
    title: 'Akıl Çizgisi (Hatt-ı Re’s / İdrak)',
    arabicClassicName: 'Hatt-ı Re’s • Avuç Ortasını Kesen Zihin Ekseni',
    planetOrRuler: 'Merkür & Mars / Zihinsel Muhakeme',
    symbol: '⚚',
    summary: 'Düşünme biçimini, konsantrasyon derinliğini, rasyonel akıl ile sezgisel muhayyile arasındaki dengeyi gösterir.',
    balancedTrait: 'Düz uzanan çizgi pratik, analitik ve somut aklı; Ay tepesine doğru tatlı eğim alan çizgi yaratıcı ve sembolik zekâyı gösterir.',
    excessOrWeakTrait: 'Yaşam çizgisinden tamamen ayrı başlaması yüksek bağımsız cesareti; çok bitişik başlaması derin ihtiyatı simgeler.',
    svgPath: 'M 75 224 Q 148 238 214 274',
  },
  {
    id: 'heart_line',
    kind: 'line',
    title: 'Kalp Çizgisi (Hatt-ı Kalb / Muhabbet)',
    arabicClassicName: 'Hatt-ı Muhabbet • Tepelerin Altındaki Duygu Kemeri',
    planetOrRuler: 'Venüs & Jüpiter / Duygusal İdrak',
    symbol: '♡',
    summary: 'Sevgi dilini, duygusal sadakati, kalp çakrası açıklığını ve ilişkilerde idealizm ile gerçekçilik dengesini yansıtır.',
    balancedTrait: 'Jüpiter tepesine uzanan kavis yüksek sadakat ve idealist sevgiyi; Satürn-Jüpiter arasına uzanması olgun dengeyi gösterir.',
    excessOrWeakTrait: 'Çok düz ve kısa olması duyguları zihin süzgecinde saklamayı; aşırı dallı olması yüksek empatik hassasiyeti anlatır.',
    svgPath: 'M 224 226 Q 158 218 104 196',
  },
  {
    id: 'fate_line',
    kind: 'line',
    title: 'Kader / Satürn Çizgisi (Hatt-ı Mukadderat)',
    arabicClassicName: 'Hatt-ı Zühal • Bilekten Satürn Tepesine Yükselen Direk',
    planetOrRuler: 'Satürn / Yaşam Ödevi & Mesleki İstikamet',
    symbol: '↑',
    summary: 'Kişinin dünyadaki vazife bilincini, kendi iradesiyle inşa ettiği yolu ve toplumsal sorumluluk omurgasını temsil eder.',
    balancedTrait: 'Berrak yükselen çizgi net bir hayat gayesini; Ay tepesinden doğması halka ve sezgiye dayalı meslekleri işaret eder.',
    excessOrWeakTrait: 'Kesintili veya yön değiştiren yapı, yaşamda birden fazla büyük mesleki/ruhsal dönüşüm evresinden geçileceğini anlatır.',
    svgPath: 'M 150 358 Q 146 274 138 192',
  },
  {
    id: 'sun_line',
    kind: 'line',
    title: 'Güneş / Hüner Çizgisi (Hatt-ı Şems)',
    arabicClassicName: 'Hatt-ı Şems • Apollon Tepesine Çıkan Nur İzi',
    planetOrRuler: 'Güneş / Öz Yetenek & Ruhsal Tatmin',
    symbol: '✦',
    summary: 'Dışsal şöhretten ziyade kişinin kendi öz cevherini (fıtrat hünerini) ortaya koyduğunda ulaştığı içsel parlaklığı gösterir.',
    balancedTrait: 'Belirgin Güneş çizgisi sanatta, ilimde veya rehberlikte özgün imza bırakma ve emeklerinin bereketini görme işaretidir.',
    excessOrWeakTrait: 'Birden çok ince paralel çizgi, aynı anda pek çok disipline dağılan çok yönlü (polimat) merakı simgeler.',
    svgPath: 'M 176 306 Q 176 248 175 198',
  },
];

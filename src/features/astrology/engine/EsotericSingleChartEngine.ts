import moment from 'moment-timezone';
import { generateAstrologyChart } from './AstrologyEngine';
import { AstroCity, ZodiacSign } from './AstrologyConstants';

export interface SignEsotericRulership {
  sign: ZodiacSign;
  orthodoxRuler: string;
  esotericRuler: string;
  hierarchicalRuler: string;
  rayNumbers: number[];
  personalityTrap: string;
  soulAwakeningKey: string;
}

export const ESOTERIC_SIGN_RULERSHIPS: Record<ZodiacSign, SignEsotericRulership> = {
  Koç: {
    sign: 'Koç',
    orthodoxRuler: 'Mars (Dürtüsel Atılım)',
    esotericRuler: 'Merkür (Aydınlanmış İlahi Fikir)',
    hierarchicalRuler: 'Uranüs (Kozmik Elektrik & Yenilenme)',
    rayNumbers: [1, 7],
    personalityTrap: 'Mars yönetiminde tepkisel acelecilik, benmerkezci savaşçılık ve düşünmeden yıkıp geçme.',
    soulAwakeningKey: 'Merkür ezoterik yöneticiliğine yükseldiğinde "Öne çıkıyorum ve zihin planından hükmediyorum" sırrı açılır; kaba kuvvet ilahi sezgisel fikre dönüşür.',
  },
  Boğa: {
    sign: 'Boğa',
    orthodoxRuler: 'Venüs (Maddi Arzu & Konfor)',
    esotericRuler: 'Vulkan (Ruhsal Örs & İçsel Nur Çekici)',
    hierarchicalRuler: 'Vulkan (Saf İrade Kalıbı)',
    rayNumbers: [4],
    personalityTrap: 'Venüs alt oktavında maddeye, sahiplenmeye ve alışkanlık konforuna saplanma.',
    soulAwakeningKey: 'Vulkan’ın ruhsal çekici arzuyu (kama) aydınlanmaya (buddhi) döver; "Görürüm ve Göz açıldığında her şey nurlanır" mertebesi tezahür eder.',
  },
  İkizler: {
    sign: 'İkizler',
    orthodoxRuler: 'Merkür (İkili Zihin & Merak)',
    esotericRuler: 'Venüs (Zıtları Birleştiren Sevgi-Hikmet)',
    hierarchicalRuler: 'Dünya (Gezegensel Hizmet Okulu)',
    rayNumbers: [2],
    personalityTrap: 'Dağınık bilgi toplama, kutupluluk içinde kararsızlık ve kalpsiz zihinsel oyunlar.',
    soulAwakeningKey: 'Ezoterik Venüs devreye girdiğinde kişilik ile ruh (ölümlü ve ölümsüz ikizler) kalp zekâsıyla birleşir: "Öteki benliğimi tanırım ve ben azalırken O büyür."',
  },
  Yengeç: {
    sign: 'Yengeç',
    orthodoxRuler: 'Ay (Kolektif Hafıza & Kabuk)',
    esotericRuler: 'Neptün (Bütüncül Ruhsal Şefkat Okyanusu)',
    hierarchicalRuler: 'Neptün (Evrensel Birlik Kalbi)',
    rayNumbers: [3, 7],
    personalityTrap: 'Klan/aile bağımlılığı, geçmiş korkularına kapanma ve aşırı duygusal savunmacılık.',
    soulAwakeningKey: 'Ay’ın dar kabuğu Neptün’ün evrensel şefkatinde çözülür: "Aydınlık bir ev inşa ederim ve içinde otururum."',
  },
  Aslan: {
    sign: 'Aslan',
    orthodoxRuler: 'Güneş (Bireysel Ego & Merkez)',
    esotericRuler: 'Güneş / Neptün (Kalp Güneşi & Ruh Bilinci)',
    hierarchicalRuler: 'Güneş / Uranüs (Monadik İrade)',
    rayNumbers: [1, 5],
    personalityTrap: 'Alkış arayışı, gurur ve kendi kişisel dramını evrenin merkezi sanma.',
    soulAwakeningKey: 'Bireysel benlik, grup kalbinin nurlu iletkenine dönüşür: "Ben O’yum ve O da ben’im."',
  },
  Başak: {
    sign: 'Başak',
    orthodoxRuler: 'Merkür (Eleştirel Ayrıştırma)',
    esotericRuler: 'Ay [Örtülü Vulkan/Neptün] (Madde İçinde Ruhsal Gebelik)',
    hierarchicalRuler: 'Jüpiter (Bolluk ve Hikmet Doğumu)',
    rayNumbers: [2, 6],
    personalityTrap: 'Kusur arama, mikro-kontrol kaygısı ve ruhu unutup kabukla aşırı uğraşma.',
    soulAwakeningKey: 'Maddeyi küçümsemeden onun içindeki Mesih/Nur bilincini büyütüp doğurma ustalığı: "Ben Anne’yim ve Çocuk’um; Ben Tanrı’yım, Ben Madde’yim."',
  },
  Terazi: {
    sign: 'Terazi',
    orthodoxRuler: 'Venüs (Sosyal Uyum & Onay)',
    esotericRuler: 'Uranüs (Yüksek Yasa & Bilinç Sıçraması)',
    hierarchicalRuler: 'Satürn (Karmik Terazinin Mutlak Hükmü)',
    rayNumbers: [3],
    personalityTrap: 'Çatışmadan kaçmak için kendi hakikatinden taviz verme ve yüzeysel diplomasi.',
    soulAwakeningKey: 'Ezoterik Uranüs ruh ile madde arasında şuurlu orta yolu seçtirir: "İkisi arasındaki yolu seçerim."',
  },
  Akrep: {
    sign: 'Akrep',
    orthodoxRuler: 'Mars / Plüton (Tutku, Güç & Kriz)',
    esotericRuler: 'Mars (İçsel Hidra ile Yüzleşen Ruh Savaşçısı)',
    hierarchicalRuler: 'Merkür (Sınavdan Doğan Saf İdrak)',
    rayNumbers: [4],
    personalityTrap: 'Kıskançlık, kontrol tutkusu, intikam ve karanlıkta boğulma.',
    soulAwakeningKey: 'Dokuz başlı Hidra’yı bastırarak değil hakikat ışığına kaldırarak yenen müritlik kapısı: "Savaşçıyım ve savaştan muzaffer çıkarım."',
  },
  Yay: {
    sign: 'Yay',
    orthodoxRuler: 'Jüpiter (Genişleme & İnanç)',
    esotericRuler: 'Dünya (Hedefe Odaklanmış Tek Noktalı Hizmet)',
    hierarchicalRuler: 'Mars (Hakikat Okunun İradesi)',
    rayNumbers: [4, 5, 6],
    personalityTrap: 'Fanatizm, abartı, sürekli ufuk ararken şimdiki sorumluluğu ıskalama.',
    soulAwakeningKey: 'Çoklu hedeflerden tek bir inisiyasyon dağına odaklanma: "Hedefi görürüm, o hedefe ulaşırım ve ardından bir sonrakini görürüm."',
  },
  Oğlak: {
    sign: 'Oğlak',
    orthodoxRuler: 'Satürn (Dünyevi Hırs & Kalıp)',
    esotericRuler: 'Satürn (İnisiyasyon Dağının Disiplini)',
    hierarchicalRuler: 'Venüs (Zirvede Açılan Saf Ruhsal Sevgi)',
    rayNumbers: [1, 3, 7],
    personalityTrap: 'Katı maddiyatçılık, statü hırsı, kalbi kapatan soğuk kontrolcülük.',
    soulAwakeningKey: 'Diz çökmüş ruhun dağın zirvesinde başkalaşımı (Transfigürasyon): "Üstün ışık içinde kaybolurum, yine de o ışığa sırtımı dönüp hizmet için aşağı inerim."',
  },
  Kova: {
    sign: 'Kova',
    orthodoxRuler: 'Uranüs / Satürn (Devrim & Bireysel Özgürlük)',
    esotericRuler: 'Jüpiter (İnsanlığa Dökülen Hayat Suyu)',
    hierarchicalRuler: 'Ay [Örtülü Uranüs] (Evrensel Kardeşlik Kabı)',
    rayNumbers: [5],
    personalityTrap: 'Soyut ideolojiler uğruna tekil insana yabancılaşma ve duygusal kopukluk.',
    soulAwakeningKey: 'Jüpiter ezoterik yöneticiliğinde testi dolup taşar; bireysel deha tüm insanlığın susuzluğuna adanır: "Susamış olanlar için tanıdığım yaşam suyuyum."',
  },
  Balık: {
    sign: 'Balık',
    orthodoxRuler: 'Jüpiter / Neptün (Teslimiyet & Çözülme)',
    esotericRuler: 'Plüton (Ego Ölümü & Dünya Kurtarıcılığı)',
    hierarchicalRuler: 'Plüton (Baba’nın Evine Dönüş)',
    rayNumbers: [2, 6],
    personalityTrap: 'Kurban bilinci, kaçış, sınır kaybı ve psişik sis içinde sürüklenme.',
    soulAwakeningKey: 'Ezoterik Plüton sahte bağları keser; ruh şuurlu bir şefkat elçisi olarak dünyaya iner: "Baba’nın evini terk ederim ve geri dönerken kurtarırım."',
  },
};

export interface SevenRayDefinition {
  ray: number;
  title: string;
  esotericName: string;
  quality: string;
  glamourTrap: string;
  virtue: string;
}

export const ALICE_BAILEY_SEVEN_RAYS: Record<number, SevenRayDefinition> = {
  1: {
    ray: 1,
    title: '1. Işın: İrade ve Güç Işını',
    esotericName: 'İlahi Maksat & Yıkıp Yeniden Kurma Kudreti',
    quality: 'Sarsılmaz yön tayini, öncülük, eskimiş formları kırma ve öz iradeyi uyandırma.',
    glamourTrap: 'Tahakküm, kibir, yalnızlaşma ve şefkatsiz güç kullanımı.',
    virtue: 'Alçakgönüllü metanet, koruyucu cesaret ve ilahi plana tam teslim olmuş irade.',
  },
  2: {
    ray: 2,
    title: '2. Işın: Sevgi ve Bilgelik Işını',
    esotericName: 'Şuurlu Birleştiricilik & Öğretmenlik Nuru',
    quality: 'Kalp ile zihni birleştiren derin kavrayış, şifacılık, kapsayıcılık ve rehberlik.',
    glamourTrap: 'Aşırı acıma, sevilme ihtiyacı ve bilgi biriktirip eylemden çekinme.',
    virtue: 'Koşulsuz basiret, sakin manyetizma ve hakikati sevgiyle öğretme kudreti.',
  },
  3: {
    ray: 3,
    title: '3. Işın: Aktif Zekâ ve Yaratıcı Uyum Işını',
    esotericName: 'Kozmik Strateji, Felsefe & Sistem Kuruculuk',
    quality: 'Soyut fikirleri karmaşık sistemlere ve pratik organizasyona dönüştürme dehası.',
    glamourTrap: 'Zihinsel manipülasyon, aşırı detayda boğulma ve eleştirel soğukluk.',
    virtue: 'Berrak sentez, doğru zamanlama ve hikmetli üretkenlik.',
  },
  4: {
    ray: 4,
    title: '4. Işın: Çatışma Yoluyla Uyum ve Güzellik Işını',
    esotericName: 'Sanat, Köprü Kurma & Zıtların Simyası',
    quality: 'Ruh ile madde arasındaki gerilimden yüksek estetik, sezgi ve barış doğurma (İnsanlık Işını).',
    glamourTrap: 'İçsel gelgitler, dramatik huzursuzluk ve kararsızlık yorgunluğu.',
    virtue: 'Sezgisel buddhi kavrayışı, arabuluculuk ve yaşayan güzellik yaratımı.',
  },
  5: {
    ray: 5,
    title: '5. Işın: Somut Bilim ve Bilgi Işını',
    esotericName: 'Hakikati Doğrulayan Keskin Mercek',
    quality: 'Araştırma, kanıtlama, yasaları keşfetme, teknik ustalık ve hurafeyi ayıklama.',
    glamourTrap: 'Kuru şüphecilik, kalpsiz rasyonalizm ve görünmeyeni reddeden dar bakış.',
    virtue: 'Bilim ile mistisizmi birleştiren şaşmaz doğruluk ve aydınlatıcı keşif.',
  },
  6: {
    ray: 6,
    title: '6. Işın: Adanmışlık ve İdealizm Işını',
    esotericName: 'Tek Noktalı Aşk, İman & Fedakârlık Ateşi',
    quality: 'Yüce bir ideale tüm kalbiyle bağlanma, ilham uyandırma ve mistik vecd.',
    glamourTrap: 'Fanatizm, siyah-beyaz kutuplaşma ve körü körüne tarafgirlik.',
    virtue: 'Hoşgörülü sadakat, kapsayıcı aşk ve temiz niyetli hizmet.',
  },
  7: {
    ray: 7,
    title: '7. Işın: Törensel Düzen, Ritüel ve Tezahür Işını',
    esotericName: 'Ruhu Maddeye İndiren Kova Çağı Simyası',
    quality: 'Yukarıdaki ilahi arketipi aşağıdaki fiziksel düzene, ritme, mimariye ve şifaya nakşetme.',
    glamourTrap: 'Şekilcilik, katı kuralcılık ve ritüelin kabuğuna takılıp özünü kaçırma.',
    virtue: 'Kutsal düzen, zarif disiplin ve göğü yerde görünür kılan beyaz simya.',
  },
};

export interface PlanetFourWorldsLayer {
  planetName: string;
  sign: ZodiacSign;
  degreeFormatted: string;
  house: number;
  sefirahCorrespondence: string;
  assiahPhysical: string;
  yetzirahPsychological: string;
  beriyahSoulIntent: string;
  atzilutArchetypal: string;
}

const PLANET_FOUR_WORLDS_META: Record<
  string,
  {
    sefirah: string;
    assiahVerb: string;
    yetzirahVerb: string;
    beriyahVerb: string;
    atzilutEssence: string;
  }
> = {
  Güneş: {
    sefirah: 'Tiferet (Güzellik & Kalp Merkezi)',
    assiahVerb: 'Fiziksel canlılık, görünür duruş ve günlük otorite kullanımı',
    yetzirahVerb: 'Benlik algısı, öz değer duygusu ve yaratıcı ifade coşkusu',
    beriyahVerb: 'Kişiliği aşan yüksek benlik (Neshamah) şahitliği ve ahlaki merkez',
    atzilutEssence: 'Bölünmemiş İlahi Nur’un bireysel kalp aynasındaki saf tecellisi',
  },
  Ay: {
    sefirah: 'Yesod (Temel & Astral Ayna)',
    assiahVerb: 'Bedensel ritimler, alışkanlıklar, beslenme ve barınma refleksi',
    yetzirahVerb: 'Bilinçdışı hafıza, duygusal güvenlik kalıpları ve rüya akışı',
    beriyahVerb: 'Ruhun geçmiş tortuları arıtarak saf alıcılık (kab) haline gelmesi',
    atzilutEssence: 'Shekhinah’ın şefkatli rahim ve yansıtıcı su sırrı',
  },
  Merkür: {
    sefirah: 'Hod (İhtişam, Dil & Akıl Formu)',
    assiahVerb: 'Konuşma, yazma, el becerisi ve günlük bilgi alışverişi',
    yetzirahVerb: 'Kavramlaştırma, mantıksal ilişki kurma ve içsel diyalog tarzı',
    beriyahVerb: 'Sembolleri ve evrensel yasaları okuyan hermetik idrak köprüsü',
    atzilutEssence: 'Logos / İlahi Kelâm’ın çokluk âlemindeki tercümanı',
  },
  Venüs: {
    sefirah: 'Netzach (Zafer, Ahenk & Cezbe)',
    assiahVerb: 'Estetik beğeni, maddi kaynak çekimi ve bedensel haz dengesi',
    yetzirahVerb: 'İlişki kurma dili, şefkat alışverişi ve duygusal çekim alanı',
    beriyahVerb: 'Parçaları güzellik ve muhabbet yasasıyla birleştiren ruhsal uyum',
    atzilutEssence: 'Yaratılışın özündeki İlahi Cemâl ve çekim sırrı',
  },
  Mars: {
    sefirah: 'Gevurah (Kudret, Sınır & Adalet Ateşi)',
    assiahVerb: 'Kas gücü, eylem hızı, savunma refleksi ve somut girişim',
    yetzirahVerb: 'Arzu şiddeti, öfke/cesaret yönetimi ve sınır çizme iradesi',
    beriyahVerb: 'Sahte olanı kesip atan ruhsal ayırt ediş (Teşhis Kılıcı)',
    atzilutEssence: 'İlahi Celâl ve form koruyucu mutlak kudret',
  },
  Jüpiter: {
    sefirah: 'Hesed (Merhamet, İhsan & Genişleme)',
    assiahVerb: 'Sosyal fırsatlar, bereket kanalları, yolculuk ve toplumsal itibar',
    yetzirahVerb: 'İyimserlik, anlam arayışı, inanç sistemi ve vicdani cömertlik',
    beriyahVerb: 'Evrensel hikmet (Hokmah’tan süzülen lütuf) ve rehberlik vazifesi',
    atzilutEssence: 'Koşulsuz taşan İlahi Rahmet ve Feyiz kaynağı',
  },
  Satürn: {
    sefirah: 'Binah (Anlayış, Zaman & Kutsal Form)',
    assiahVerb: 'Somut yapı, mesleki emek, kemik/omurga ve maddi sınavlar',
    yetzirahVerb: 'Korkuyla yüzleşme, öz disiplin, sabır ve olgunlaşma eşiği',
    beriyahVerb: 'Ruhun zaman-mekân kalıbına girerek ustalık kazanma kontratı',
    atzilutEssence: 'Sonsuz Işığı taşıyacak kutsal kabı (Keli) dokuyan İlahi Nizam',
  },
};

export interface EsotericSingleChartResult {
  personalInfo: {
    fullName: string;
    birthDate: string;
    birthTime: string;
    cityName: string;
  };
  coreBridge: {
    sunPersonality: {
      sign: ZodiacSign;
      house: number;
      rulership: SignEsotericRulership;
    };
    moonPastPrison: {
      sign: ZodiacSign;
      house: number;
      veilNote: string;
    };
    ascendantSoulPurpose: {
      sign: ZodiacSign;
      rulership: SignEsotericRulership;
    };
    haleviBaileySynthesis: string;
  };
  sevenRaysProfile: {
    soulRay: SevenRayDefinition;
    personalityRay: SevenRayDefinition;
    mindBodySupportRay: SevenRayDefinition;
    rayScores: { ray: number; score: number; title: string }[];
  };
  fourWorldsSingleWheel: PlanetFourWorldsLayer[];
}

export class EsotericSingleChartEngine {
  static async analyze(
    fullName: string,
    birthDate: string,
    birthTime: string,
    birthCity: AstroCity
  ): Promise<EsotericSingleChartResult> {
    const dt = moment.tz(
      `${birthDate} ${birthTime || '12:00'}`,
      'YYYY-MM-DD HH:mm',
      birthCity.tz || 'Europe/Istanbul'
    );
    const chart = await generateAstrologyChart(dt.toDate(), birthCity);

    const sun = chart.planets.find((p) => p.name === 'Güneş') || chart.ascendant;
    const moon = chart.planets.find((p) => p.name === 'Ay') || chart.ascendant;
    const mercury = chart.planets.find((p) => p.name === 'Merkür') || chart.ascendant;
    const asc = chart.ascendant;

    const sunRule = ESOTERIC_SIGN_RULERSHIPS[sun.sign];
    const ascRule = ESOTERIC_SIGN_RULERSHIPS[asc.sign];
    const moonRule = ESOTERIC_SIGN_RULERSHIPS[moon.sign];
    const mercRule = ESOTERIC_SIGN_RULERSHIPS[mercury.sign];

    // Compute 7 Rays weighting from Ascendant (Soul primary), Sun (Personality primary), Moon & Mercury
    const rayWeights: Record<number, number> = { 1: 8, 2: 8, 3: 8, 4: 8, 5: 8, 6: 8, 7: 8 };
    for (const r of ascRule.rayNumbers) rayWeights[r] += 34;
    for (const r of sunRule.rayNumbers) rayWeights[r] += 24;
    for (const r of mercRule.rayNumbers) rayWeights[r] += 14;
    for (const r of moonRule.rayNumbers) rayWeights[r] += 10;

    const sortedRays = Object.entries(rayWeights)
      .map(([k, v]) => ({
        ray: Number(k),
        score: v,
        title: ALICE_BAILEY_SEVEN_RAYS[Number(k)].title,
      }))
      .sort((a, b) => b.score - a.score);

    const soulRayId = ascRule.rayNumbers[0] || sortedRays[0].ray;
    const personalityRayId =
      sunRule.rayNumbers.find((r) => r !== soulRayId) || sunRule.rayNumbers[0] || sortedRays[1].ray;
    const supportRayId =
      sortedRays.find((x) => x.ray !== soulRayId && x.ray !== personalityRayId)?.ray || sortedRays[2].ray;

    // Single Natal Wheel read simultaneously across Halevi's 4 Worlds (Assiah, Yetzirah, Beriyah, Atzilut)
    const classicSeven = ['Güneş', 'Ay', 'Merkür', 'Venüs', 'Mars', 'Jüpiter', 'Satürn'];
    const fourWorldsSingleWheel: PlanetFourWorldsLayer[] = [];

    for (const pName of classicSeven) {
      const pt = chart.planets.find((x) => x.name === pName);
      if (!pt) continue;
      const meta = PLANET_FOUR_WORLDS_META[pName];
      const signRule = ESOTERIC_SIGN_RULERSHIPS[pt.sign];
      const degFmt = `${pt.degreeInSign}°${String(pt.minutes).padStart(2, '0')}'`;

      fourWorldsSingleWheel.push({
        planetName: pName,
        sign: pt.sign,
        degreeFormatted: degFmt,
        house: pt.house,
        sefirahCorrespondence: meta.sefirah,
        assiahPhysical: `${meta.assiahVerb}; ${pt.house}. Ev sahasında ${pt.sign} doğasıyla somut olaylar ve alışkanlıklar olarak görünür (${signRule.orthodoxRuler}).`,
        yetzirahPsychological: `${meta.yetzirahVerb}; ${pt.sign} burcunun duygusal-zihinsel kalıbında "${signRule.personalityTrap.replace(/\.$/, '')}" sınavıyla karşılaşır ve şuurlu farkındalıkla dengelenir.`,
        beriyahSoulIntent: `${meta.beriyahVerb}; ezoterik yönetici ${signRule.esotericRuler} aktive olduğunda ${pt.house}. Ev deneyimi ruhsal bir tekâmül okuluna dönüşür.`,
        atzilutArchetypal: `${meta.atzilutEssence} — Hiyerarşik yönetici ${signRule.hierarchicalRuler} frekansında saf ilahi irade ile hizalanır.`,
      });
    }

    const haleviBaileySynthesis =
      `Z’ev ben Shimon Halevi ve Alice Bailey ekolünde ayrı ayrı 4 çark açılmaz; tek doğum çarkınız bilincinizin dikey yükselişine göre 4 âlemde eşzamanlı okunur. ` +
      `Ay ${moon.sign} (${moon.house}. Ev) geçmişten getirdiğiniz otomatik kişilik kabuğunu ("Ruhun Hapishanesi" olan eski alışkanlıkları), ` +
      `Güneş ${sun.sign} (${sun.house}. Ev • Ortodoks Yönetici: ${sunRule.orthodoxRuler}) bu enkarnasyondaki kişilik aracınızı, ` +
      `Yükselen ${asc.sign} (Ezoterik Ruh Yöneticisi: ${ascRule.esotericRuler}) ise ruhunuzun bu hayatta varmak istediği gerçek kuzey yıldızını gösterir.`;

    return {
      personalInfo: {
        fullName,
        birthDate,
        birthTime: birthTime || '12:00',
        cityName: birthCity.name,
      },
      coreBridge: {
        sunPersonality: {
          sign: sun.sign,
          house: sun.house,
          rulership: sunRule,
        },
        moonPastPrison: {
          sign: moon.sign,
          house: moon.house,
          veilNote: `Alice Bailey’de Ay geçmişin tamamlanmış kalıbıdır: ${moon.sign} (${moon.house}. Ev) konfor alanına geri çekilmek yerine, burada örülü otomatik savunmayı aşıp Yükselen ${asc.sign} yönüne yürümeniz beklenir.`,
        },
        ascendantSoulPurpose: {
          sign: asc.sign,
          rulership: ascRule,
        },
        haleviBaileySynthesis,
      },
      sevenRaysProfile: {
        soulRay: ALICE_BAILEY_SEVEN_RAYS[soulRayId],
        personalityRay: ALICE_BAILEY_SEVEN_RAYS[personalityRayId],
        mindBodySupportRay: ALICE_BAILEY_SEVEN_RAYS[supportRayId],
        rayScores: sortedRays,
      },
      fourWorldsSingleWheel,
    };
  }
}

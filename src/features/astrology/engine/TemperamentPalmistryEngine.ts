import moment from 'moment-timezone';
import { generateAstrologyChart } from './AstrologyEngine';
import { AstroCity } from './AstrologyConstants';
import {
  PALM_ATLAS_FEATURES,
  PalmAtlasFeature,
  TemperamentCode,
  PalmElementShape,
  PlanetaryMountId,
  MajorPalmLineId,
  TemperamentQuestionnaire,
  TemperamentPalmistryResult,
} from './PalmAtlasData';

export {
  PALM_ATLAS_FEATURES,
  type PalmAtlasFeature,
  type TemperamentCode,
  type PalmElementShape,
  type PlanetaryMountId,
  type MajorPalmLineId,
  type TemperamentQuestionnaire,
  type TemperamentPalmistryResult,
};

interface TemperamentArchetype {
  code: TemperamentCode;
  title: string;
  ottomanTitle: string;
  qualities: string;
  element: string;
  ayurvedaDosha: string;
  summary: string;
  physicalSigns: string;
  psychologicalStrengths: string;
  imbalanceShadow: string;
  nutritionAndHerbs: string;
  breathAndSpiritualPractice: string;
}

const TEMPERAMENT_ARCHETYPES: Record<TemperamentCode, TemperamentArchetype> = {
  demevi: {
    code: 'demevi',
    title: 'Demevî Mizaç (Sıcak & Nemli • Hava)',
    ottomanTitle: 'Hılt-ı Dem • Bahar Tabiatı • Kalp ve Karaciğer Canlılığı',
    qualities: 'Harâret (Sıcaklık) + Rutûbet (Nem)',
    element: 'Hava',
    ayurvedaDosha: 'Kapha-Pitta / Prana-Vyana Dengesi',
    summary:
      'İbn Sînâ’nın El-Kânûn fi’t-Tıb tasnifinde yaşam neşesinin, hızlı kan dolaşımının, sosyal birleştiriciliğin ve üretken merhametin mizacıdır. Fıtratınız bahar mevsimi gibi filizlendirici, iyimser ve çok yönlüdür.',
    physicalSigns:
      'Canlı ve pembe-buğday cilt tonu, sıcak eller, esnek eklemler, dengeli kas-doku yapısı ve hızlı toparlanan metabolizma.',
    psychologicalStrengths:
      'Yüksek iletişim zekâsı, cömertlik, kolay affedebilme, ilham verici hitabet ve insanları ortak bir ideal etrafında toplama kabiliyeti.',
    imbalanceShadow:
      'Hılt-ı Dem fazlalaştığında odak dağılması, başladığı çok sayıdaki işi yarım bırakma, ağırlık/rehavet ve aşırı iyimserlikle sınır koyamama görülür.',
    nutritionAndHerbs:
      'Kanı berraklaştıran hafif serinletici ve dengeleyici gıdalar: Nar, sumak, karahindiba, yeşil yapraklılar, limonlu ılık su, ölçülü zeytinyağı. Aşırı şekerli, ağır hamurlu ve geç saat yemeklerinden kaçının.',
    breathAndSpiritualPractice:
      'Nadi Shodhana (Dönüşümlü Burun Nefesi) ile zihinsel rüzgârı merkeze toplamak; günlük tek bir ana niyete odaklanan tefekkür (Murâkabe) disiplini.',
  },
  safravi: {
    code: 'safravi',
    title: 'Safravî Mizaç (Sıcak & Kuru • Ateş)',
    ottomanTitle: 'Hılt-ı Safra • Yaz Tabiatı • İrade ve Dönüşüm Ateşi',
    qualities: 'Harâret (Sıcaklık) + Yubûset (Kuruluk)',
    element: 'Ateş',
    ayurvedaDosha: 'Pitta Dosha (Agni • Keskin İdrak Ateşi)',
    summary:
      'Klasik İslam tıbbında ve Hermetik fizyonomide keskin zekânın, öncü cesaretin, hızlı karar kudretinin ve simyasal dönüştürücülüğün mizacıdır. Zihniniz ve sindirim ateşiniz (Agni) yüksek devirde çalışır.',
    physicalSigns:
      'Çevik, atletik veya ince-kaslı gövde, sıcak cilt, keskin bakışlar, sıcağa karşı düşük tahammül, güçlü açlık hissi ve hafif/kısa uyku eğilimi.',
    psychologicalStrengths:
      'Kriz anında doğal komutanlık, adalet tutkusu, berrak stratejik vizyon, yüksek öz disiplin ve engelleri yakıp geçen irade.',
    imbalanceShadow:
      'Safra yükseldiğinde sabırsızlık, keskin dil, mükemmeliyetçi öfke, mide yanması, baş ağrısı ve kendine/çevresine aşırı yüklenme oluşur.',
    nutritionAndHerbs:
      'Harareti ve kuruluğu yatıştıran serin-nemlendirici besinler: Salatalık, semizotu, armut, tatlı badem, rezene, papatya, gül suyu, nane. Acı baharatlar, kızartmalar ve aşırı kahveden uzak durun.',
    breathAndSpiritualPractice:
      'Sheetali / Sitkari (Serinletici Nefes) ve Ay (Chandra Bhedana / Sol Burun) nefesi; seher vaktinde sükûnet ve teslimiyet odaklı kalp zikri.',
  },
  balgami: {
    code: 'balgami',
    title: 'Balgamî Mizaç (Soğuk & Nemli • Su)',
    ottomanTitle: 'Hılt-ı Balgam • Kış Tabiatı • Sekînet, Hafıza ve Şefkat',
    qualities: 'Burûdet (Soğukluk) + Rutûbet (Nem)',
    element: 'Su',
    ayurvedaDosha: 'Kapha Dosha (Soma • Koruyucu Öz Cevher)',
    summary:
      'İbn Sînâ ve Erzurumlu İbrahim Hakkı’nın Marifetnâme’sinde derin sükûnetin, sarsılmaz sabrın, uzun süreli hafızanın ve şefkatli kapsayıcılığın mizacıdır. Duygusal fırtınalarda liman olan su bilgeliğini taşırsınız.',
    physicalSigns:
      'Yumuşak ve serin cilt, sakin nabız, derin uyku ihtiyacı, soğuk-nemli havalarda hassasiyet ve enerjiyi yavaş ama çok dayanıklı kullanan bünye.',
    psychologicalStrengths:
      'Olağanüstü sabır, vefa, derin empati, krizde paniğe kapılmayan içsel dinginlik, rüya/sezgi alıcılığı ve barışçıl arabuluculuk.',
    imbalanceShadow:
      'Rutûbet ve soğukluk arttığında erteleme (atalet), sabah yorgunluğu, geçmişe aşırı tutunma, ödem ve duyguları içine gömme eğilimi belirir.',
    nutritionAndHerbs:
      'İç ateşi uyandıran ısıtıcı ve kurutucu-arındırıcı destekler: Zencefil, tarçın, zerdeçal, çörekotu, kekik çayı, ılık pişmiş sebzeler ve bal. Buzlu içecekler, aşırı süt ürünleri ve akşam geç öğünlerini azaltın.',
    breathAndSpiritualPractice:
      'Kapalabhati veya Surya Bhedana (Sağ Burun • Güneş Nefesi) ile iç ateşi uyandırmak; sabah erken saatte tempolu yürüyüş ve sesli esma/mantra pratiği.',
  },
  sevdavi: {
    code: 'sevdavi',
    title: 'Sevdavî Mizaç (Soğuk & Kuru • Toprak)',
    ottomanTitle: 'Hılt-ı Sevda • Sonbahar Tabiatı • Hikmet, Tefekkür ve Ustalık',
    qualities: 'Burûdet (Soğukluk) + Yubûset (Kuruluk)',
    element: 'Toprak',
    ayurvedaDosha: 'Vata Dosha (Derin İdrak & İnce Sinir Ağı)',
    summary:
      'Aristoteles’ten İbn Sînâ’ya kadar filozofların, mutasavvıfların, matematikçilerin ve derin araştırmacıların mizacı olarak anılır. Yüzeysel olanla yetinmeyen, hakikatin köküne inen analitik ve mistik derinlik taşır.',
    physicalSigns:
      'İnce veya belirgin kemik/eklem yapısı, kuru cilt eğilimi, soğuğa hassasiyet, uyanık ve aktif bir zihin nedeniyle hafif uyku ve seçici iştah.',
    psychologicalStrengths:
      'Kusursuz detay hakimiyeti, derin tefekkür, sadakat, kalite standartlarından ödün vermeyen ustalık, sezgi ile mantığı birleştiren basiret.',
    imbalanceShadow:
      'Sevda kuruluğu arttığında aşırı düşünme (vesvese/ruminasyon), karamsarlık, uykusuzluk, kuruluk kaynaklı gerginlik ve sosyal geri çekilme görülebilir.',
    nutritionAndHerbs:
      'Bedeni ılımlı ısıtan ve nemlendiren besleyici gıdalar: İlikli/sebzeli ılık çorbalar, zeytinyağı, incir, hurma, badem sütü, melisa, lavanta ve ıhlamur. Kuru-soğuk atıştırmalıklar ve aşırı kafeini sınırlayın.',
    breathAndSpiritualPractice:
      'Bhramari (Arı Nefesi) ile sinir sistemini yumuşatmak; çıplak ayakla topraklanma, ılık yağ masajı (Abhyanga) ve kalbi genişleten şükür/inşirah meditasyonu.',
  },
};

const PALM_ELEMENT_DESCRIPTIONS: Record<
  PalmElementShape,
  { title: string; classicName: string; element: string; morphology: string; gift: string; lesson: string }
> = {
  fire_hand: {
    title: 'Ateş Eli (Kare Avuç • Kısa/Dinamik Parmaklar)',
    classicName: 'Kef-i Nârî • Eylem ve İrade Eli',
    element: 'Ateş',
    morphology: 'Kare veya dikdörtgene yakın diri avuç içi, parmaklardan daha uzun avuç gövdesi ve belirgin ana çizgiler.',
    gift: 'Doğrudan eyleme geçme, yüksek yaşam coşkusu, karizma, cesur girişimcilik ve teoriyi anında pratiğe dökme kudreti.',
    lesson: 'Detayları atlamadan sabır geliştirmek ve içsel ateşi yakıcı değil aydınlatıcı tutmak.',
  },
  earth_hand: {
    title: 'Toprak Eli (Kare Avuç • Kısa/Sağlam Parmaklar)',
    classicName: 'Kef-i Türâbî • İnşa ve Emanet Eli',
    element: 'Toprak',
    morphology: 'Kare, geniş ve etli/sağlam avuç yapısı; az sayıda ama derin, berrak ve net kazınmış ana çizgiler.',
    gift: 'Sarsılmaz güvenilirlik, somut eser üretme, doğayla/maddeyle uyum, el becerisi ve uzun vadeli istikrar.',
    lesson: 'Değişime karşı esneklik kazanmak ve görünmeyen sezgisel katmanlara da alan açmak.',
  },
  air_hand: {
    title: 'Hava Eli (Kare Avuç • Uzun Parmaklar)',
    classicName: 'Kef-i Hevâî • İlim, Hitabet ve Analiz Eli',
    element: 'Hava',
    morphology: 'Kare avuç içi ile birleşen uzun, zarif ve boğumları duyarlı parmaklar; ince ve net dallanan çizgi ağı.',
    gift: 'Üstün kavrayış, sistem kurma, yazarlık/eğitmenlik, sembolleri çözme ve adil muhakeme yeteneği.',
    lesson: 'Zihinde kurgulanan fikirleri bedene ve toprağa indirip somutlaştırmak.',
  },
  water_hand: {
    title: 'Su Eli (Uzun/Oval Avuç • Uzun Parmaklar)',
    classicName: 'Kef-i Mâî • Keşif, Şifa ve Muhayyile Eli',
    element: 'Su',
    morphology: 'Dikdörtgen/oval ince avuç yapısı, uzun konik parmaklar ve ince, hassas pek çok tali sezgi çizgisi.',
    gift: 'Derin empati, psişik ve estetik duyarlılık, şifacılık, sanatsal incelik ve insanların söylemediklerini hissetme basireti.',
    lesson: 'Başkalarının duygusal yüklerini sünger gibi çekmemek için sağlıklı enerji sınırları korumak.',
  },
};

const SIGN_ELEMENTS: Record<string, string> = {
  Koç: 'Ateş', Aslan: 'Ateş', Yay: 'Ateş',
  Boğa: 'Toprak', Başak: 'Toprak', Oğlak: 'Toprak',
  İkizler: 'Hava', Terazi: 'Hava', Kova: 'Hava',
  Yengeç: 'Su', Akrep: 'Su', Balık: 'Su',
};

export class TemperamentPalmistryEngine {
  static async analyze(
    fullName: string,
    questionnaire: TemperamentQuestionnaire,
    birthDate?: string,
    birthTime?: string,
    birthCity?: AstroCity
  ): Promise<TemperamentPalmistryResult> {
    const rawScores: Record<TemperamentCode, number> = {
      demevi: 10,
      safravi: 10,
      balgami: 10,
      sevdavi: 10,
    };

    // 1. Body Frame
    if (questionnaire.bodyFrame === 'lean_dry') {
      rawScores.sevdavi += 24;
      rawScores.safravi += 10;
    } else if (questionnaire.bodyFrame === 'muscular_warm') {
      rawScores.safravi += 24;
      rawScores.demevi += 12;
    } else if (questionnaire.bodyFrame === 'broad_balanced') {
      rawScores.demevi += 25;
      rawScores.balgami += 8;
    } else {
      rawScores.balgami += 25;
      rawScores.demevi += 8;
    }

    // 2. Thermal & Moisture Tendency (İbn Sînâ Keyfiye-i Erbaa)
    if (questionnaire.thermalTendency === 'hot_dry') rawScores.safravi += 30;
    else if (questionnaire.thermalTendency === 'hot_moist') rawScores.demevi += 30;
    else if (questionnaire.thermalTendency === 'cold_moist') rawScores.balgami += 30;
    else rawScores.sevdavi += 30;

    // 3. Digestion, Sleep & Nerve Rhythm
    if (questionnaire.digestionSleep === 'fast_sharp_light') {
      rawScores.safravi += 22;
    } else if (questionnaire.digestionSleep === 'steady_warm_social') {
      rawScores.demevi += 22;
    } else if (questionnaire.digestionSleep === 'slow_deep_calm') {
      rawScores.balgami += 22;
    } else {
      rawScores.sevdavi += 22;
    }

    // 4. Palm Element Shape (İlm-i Kef)
    if (questionnaire.palmShape === 'fire_hand') rawScores.safravi += 18;
    else if (questionnaire.palmShape === 'air_hand') rawScores.demevi += 18;
    else if (questionnaire.palmShape === 'water_hand') rawScores.balgami += 18;
    else rawScores.sevdavi += 18;

    // 5. Dominant Mount Planetary Temperament
    if (questionnaire.dominantMount === 'jupiter' || questionnaire.dominantMount === 'venus') {
      rawScores.demevi += 10;
    } else if (questionnaire.dominantMount === 'apollo' || questionnaire.dominantMount === 'mars') {
      rawScores.safravi += 10;
    } else if (questionnaire.dominantMount === 'luna') {
      rawScores.balgami += 12;
    } else if (questionnaire.dominantMount === 'saturn' || questionnaire.dominantMount === 'mercury') {
      rawScores.sevdavi += 11;
    }

    const total = rawScores.demevi + rawScores.safravi + rawScores.balgami + rawScores.sevdavi;
    const pctScores: Record<TemperamentCode, number> = {
      demevi: Math.round((rawScores.demevi / total) * 100),
      safravi: Math.round((rawScores.safravi / total) * 100),
      balgami: Math.round((rawScores.balgami / total) * 100),
      sevdavi: 0,
    };
    pctScores.sevdavi = Math.max(0, 100 - (pctScores.demevi + pctScores.safravi + pctScores.balgami));

    const ordered = (Object.keys(pctScores) as TemperamentCode[]).sort((a, b) => pctScores[b] - pctScores[a]);
    const primaryArch = TEMPERAMENT_ARCHETYPES[ordered[0]];
    const secondaryArch = TEMPERAMENT_ARCHETYPES[ordered[1]];

    const handShape = PALM_ELEMENT_DESCRIPTIONS[questionnaire.palmShape] || PALM_ELEMENT_DESCRIPTIONS.air_hand;
    const domMount =
      PALM_ATLAS_FEATURES.find((f) => f.id === questionnaire.dominantMount) || PALM_ATLAS_FEATURES[0];
    const secMount = questionnaire.secondaryMount
      ? PALM_ATLAS_FEATURES.find((f) => f.id === questionnaire.secondaryMount && f.id !== domMount.id) || null
      : null;

    const lifeLineInterpretation =
      questionnaire.lifeLineStyle === 'wide_deep'
        ? 'Geniş ve net Hatt-ı Hayat: Venüs tepeniz güçlü bir kök vitaliteyle çevrelenmiş; bedensel dayanıklılığınız, sahada var olma gücünüz ve toparlanma kapasiteniz yüksektir.'
        : questionnaire.lifeLineStyle === 'close_cautious'
        ? 'Başparmağa yakın temkinli Hatt-ı Hayat: Enerjinizi savurganca harcamayan, güven halkasını özenle seçen, içsel koruma kalkanı yüksek bir mizaç yapısına işaret eder.'
        : 'İnce/zincirli duyarlı Hatt-ı Hayat: Sinir sisteminiz çevresel frekansları ve duygusal atmosferi çok hızlı algılar; düzenli topraklanma, nefes ve uyku ritmi sizin için hayati şifadır.';

    const headLineInterpretation =
      questionnaire.headLineStyle === 'straight_practical'
        ? 'Düz uzanan Hatt-ı Re’s: Somut kanıt, pratik çözüm, yapılandırılmış mantık ve doğrudan sonuç üreten berrak bir zihin ekseni taşırsınız.'
        : questionnaire.headLineStyle === 'curved_imaginative'
        ? 'Ay tepesine kavislendirilen Hatt-ı Re’s: Mantığınız muhayyile ve sezgiyle beslenir; sembol okuma, sanat, psikolojik derinlik ve ezoterik kavrayış doğal alanınızdır.'
        : 'Uzun ve derin analitik Hatt-ı Re’s: Çok katmanlı sistemleri çözebilen araştırmacı bir idrake sahipsiniz; ancak aşırı zihinsel yüklenmeye karşı tefekkür molaları vermelisiniz.';

    const heartLineInterpretation =
      questionnaire.heartLineStyle === 'high_expressive'
        ? 'Jüpiter tepesine yükselen Hatt-ı Kalb: Sevgi ve dostlukta yüksek idealizm, açık sözlü sıcaklık, cömert bağlılık ve onurlu ilişki arayışı baskındır.'
        : questionnaire.heartLineStyle === 'balanced_loyal'
        ? 'Jüpiter-Satürn arasına yerleşen dengeli Hatt-ı Kalb: Şefkat ile aklı uzlaştıran, hem sınırlarını bilen hem de derinden vefalı kalan olgun bir kalp terazisini gösterir.'
        : 'Sakin ve korunaklı Hatt-ı Kalb: Duygularınızı kolayca vitrine çıkarmayan, güven kazandıkça açılan, sevgisini sözden çok somut emek ve sadakatle gösteren bir kalp mizacıdır.';

    // Optional Natal Chart Cross-Check
    let natalCrossCheck: TemperamentPalmistryResult['natalCrossCheck'] = {
      hasBirthChart: false,
      harmonyVerdict:
        'Doğum tarihi girildiğinde fiziksel beden mizacınız ile göksel doğum haritanızın (Yükselen & Güneş elementi) çapraz uyumu da hesaplanır.',
      integrationAdvice: `${primaryArch.title} ile ${handShape.title} birleşimi, kararlarınızda ${primaryArch.element} ve ${handShape.element} niteliklerini dengede tutmanızı öğütler.`,
    };

    if (birthDate && birthDate.length >= 10 && birthCity) {
      try {
        const dt = moment.tz(
          `${birthDate} ${birthTime || '12:00'}`,
          'YYYY-MM-DD HH:mm',
          birthCity.tz || 'Europe/Istanbul'
        );
        if (dt.isValid()) {
          const chart = await generateAstrologyChart(dt.toDate(), birthCity);
          const sunSign = chart.planets.find((p) => p.name === 'Güneş')?.sign || 'Koç';
          const ascSign = chart.ascendant?.sign || 'Koç';

          const elCounts: Record<string, number> = { Ateş: 0, Toprak: 0, Hava: 0, Su: 0 };
          for (const p of chart.planets.slice(0, 7)) {
            const el = SIGN_ELEMENTS[p.sign];
            if (el) elCounts[el] += p.name === 'Güneş' || p.name === 'Ay' ? 2 : 1;
          }
          if (SIGN_ELEMENTS[ascSign]) elCounts[SIGN_ELEMENTS[ascSign]] += 2;

          const dominantChartElement = Object.entries(elCounts).sort((a, b) => b[1] - a[1])[0][0];
          const isSameElement = dominantChartElement === primaryArch.element;

          natalCrossCheck = {
            hasBirthChart: true,
            sunSign,
            ascendantSign: ascSign,
            dominantChartElement,
            harmonyVerdict: isSameElement
              ? `Tam Rezonans: Göksel doğum haritanızın baskın elementi (${dominantChartElement} • Güneş ${sunSign}, Yükselen ${ascSign}) ile fiziksel beden mizacınız (${primaryArch.title}) birebir aynı frekansta çalışıyor. Ruhsal niyetiniz bedeninize çok hızlı yansır; ancak ${dominantChartElement} aşırılığına karşı dengeleyici gıda ve nefes reçetesini ihmal etmemelisiniz.`
              : `Tamamlayıcı Simya Köprüsü: Göksel haritanızda ${dominantChartElement} elementi (Güneş ${sunSign}, Yükselen ${ascSign}) öne çıkarken, fiziksel beden kabınız ve el formunuz ${primaryArch.element} / ${handShape.element} mizacında tezahür etmiş. Ruhunuz ${dominantChartElement} vizyonunu dünyada deneyimlemek için kendisine dengeleyici bir ${primaryArch.element} bedeni seçmiştir.`,
            integrationAdvice: `Yükselen ${ascSign} kapınız dış dünyaya ilk izlenimi verirken, avucunuzdaki ${domMount.title} (${domMount.planetOrRuler}) mührü bu potansiyeli somut eyleme döken anahtarınızdır.`,
          };
        }
      } catch (e) {
        console.warn('Temperament natal cross-check skipped:', e);
      }
    }

    return {
      personalInfo: {
        fullName,
        birthDate,
        cityName: birthCity?.name,
      },
      scores: pctScores,
      primaryTemperament: primaryArch,
      secondaryTemperament: {
        code: secondaryArch.code,
        title: secondaryArch.title,
        element: secondaryArch.element,
        blendSynthesis: `Ana mizacınız ${primaryArch.title} (%${pctScores[primaryArch.code]}) iken, ikinci katmanda ${secondaryArch.title} (%${pctScores[secondaryArch.code]}) eşlik ediyor. Klasik tıpta bu terkip "${primaryArch.ottomanTitle.split('•')[0].trim()} üzerine ${secondaryArch.element} neşvesi" olarak okunur; tek kutuplu aşırılıklardan sizi koruyan zengin bir iç denge sunar.`,
      },
      palmReading: {
        handShape,
        dominantMount: domMount,
        secondaryMount: secMount,
        linesSynthesis: {
          lifeLineInterpretation,
          headLineInterpretation,
          heartLineInterpretation,
        },
      },
      natalCrossCheck,
      atlasFeatures: PALM_ATLAS_FEATURES,
      isUnlocked: true,
    };
  }
}

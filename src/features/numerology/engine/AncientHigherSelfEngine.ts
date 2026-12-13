/**
 * AncientHigherSelfEngine.ts
 * Birincil Kadim Astronomi ve Takvim Sistemlerine Dayalı,
 * Sade ve Anlaşılır Türkçe Üst Benlik Rehber Hayvanları & Kişisel Sayı İşaretleri Motoru.
 */

import { Ecliptic, GeoMoon, MakeTime } from 'astronomy-engine';

export type ClassicalPlanetTR =
  | 'Güneş'
  | 'Ay'
  | 'Merkür'
  | 'Venüs'
  | 'Mars'
  | 'Jüpiter'
  | 'Satürn';

export interface PlanetaryKameaSeal {
  planet: ClassicalPlanetTR;
  gridSize: string;
  cellCount: number;
  rowConstant: number;
  totalSum: number;
  plainMatrixTitle: string;
  primaryAnimals: string;
  messengerRole: string;
  encounterSignMeaning: string;
  shadowWarning: string;
  sourceCitation: string;
}

export interface AncientPowerAnimalItem {
  id: 'vedic-yoni' | 'turkic-ongun' | 'mayan-nagual' | 'hermetic-daimon';
  traditionBadge: string;
  systemTitle: string;
  animalName: string;
  secondaryDetail: string;
  cosmicCoordinate: string;
  realmOrElement: string;
  color: string;
  coreGift: string;
  whenYouEncounterIt: string;
  shadowTest: string;
  sourceCitation: string;
}

export interface PythagoreanMonadEntry {
  number: number;
  archetypeTitle: string;
  cosmicPrinciple: string;
  synchronicityMeaning: string;
}

export interface AncientHigherSelfReport {
  higherSelfIdentity: {
    primaryPlanet: ClassicalPlanetTR;
    pathPlanet: ClassicalPlanetTR;
    daimonTitle: string;
    philosophicalSummary: string;
  };
  primaryKamea: PlanetaryKameaSeal;
  secondaryKamea: PlanetaryKameaSeal | null;
  pythagoreanEssence: PythagoreanMonadEntry;
  sacredNumberSignatures: {
    code: string;
    label: string;
    subtitle: string;
    meaningWhenSeen: string;
  }[];
  powerAnimals: AncientPowerAnimalItem[];
}

// ============================================================================
// 1. 7 GEZEGENİN KADİM SAYI TABLOSU VE ELÇİ HAYVANLARI (SADE TÜRKÇE)
// ============================================================================
export const PLANETARY_KAMEA_CATALOG: Record<ClassicalPlanetTR, PlanetaryKameaSeal> = {
  Satürn: {
    planet: 'Satürn',
    gridSize: '3×3',
    cellCount: 9,
    rowConstant: 15,
    totalSum: 45,
    plainMatrixTitle: 'Satürn Sabır ve Sağlam Temel Sayısı',
    primaryAnimals: 'Kaplumbağa ve Kuzgun',
    messengerRole: 'Sabır, Köklenme ve Uzun Vadeli Güvence',
    encounterSignMeaning:
      'Beklenmedik bir anda Kaplumbağa veya Kuzgun gördüğünüzde, içsel rehberiniz size şunu hatırlatır: "Acele etme. Şu an yavaş ilerlemek bir kayıp değil, sağlam bir temel kurmaktır. Sınırlarını koru ve sabırla planına sadık kal."',
    shadowWarning:
      'Korku yüzünden adım atmaktan vazgeçmeyin ve geçmişteki pişmanlıklara takılıp kalmayın.',
    sourceCitation: 'İhvân-ı Safâ Risaleleri ve Klasik Gezegen Tabloları (3×3 Satürn Karesi)'
  },
  Jüpiter: {
    planet: 'Jüpiter',
    gridSize: '4×4',
    cellCount: 16,
    rowConstant: 34,
    totalSum: 136,
    plainMatrixTitle: 'Jüpiter Bereket ve Geniş Ufuk Sayısı',
    primaryAnimals: 'Kartal, Geyik ve Yunus',
    messengerRole: 'Geniş Vizyon, Manevi Koruma ve Bereket',
    encounterSignMeaning:
      'Gökyüzünde, rüyanızda veya gün içinde tekrarlayan görsellerde Kartal, Geyik ya da Yunus belirdiğinde mesaj şudur: "Küçük düşünmeyi bırak. İyi niyetle ve dürüstçe attığın bu adımda yolun açık, büyümekten korkma."',
    shadowWarning:
      'Aşırı rahatlıkla önemli detayları atlamaktan ve tutamayacağınız büyük sözler vermekten kaçının.',
    sourceCitation: 'Klasik Astroloji ve Gezegen Sembolizmi Kaynakları (4×4 Jüpiter Karesi)'
  },
  Mars: {
    planet: 'Mars',
    gridSize: '5×5',
    cellCount: 25,
    rowConstant: 65,
    totalSum: 325,
    plainMatrixTitle: 'Mars Cesaret ve Kararlılık Sayısı',
    primaryAnimals: 'Kurt, Pars ve At',
    messengerRole: 'Cesaret, Net Duruş ve Harekete Geçme Gücü',
    encounterSignMeaning:
      'Rüyada, doğada veya gün içinde üst üste Kurt, Pars ya da At sembolüyle karşılaştığınızda mesaj nettir: "Ertelediğin o kararı artık ver. Başkalarını memnun etmek için kendi hakkından vazgeçme; gücünü öfkeyle değil, sakin bir netlikle ortaya koy."',
    shadowWarning:
      'Anlık öfke patlamalarından, sert tartışmalardan ve aceleci tepkilerden uzak durun.',
    sourceCitation: 'Klasik Gezegen Sembolizmi ve 5×5 Mars Sayı Tablosu (65 / 325)'
  },
  Güneş: {
    planet: 'Güneş',
    gridSize: '6×6',
    cellCount: 36,
    rowConstant: 111,
    totalSum: 666,
    plainMatrixTitle: 'Güneş Öz Güven ve Yaşam Işığı Sayısı',
    primaryAnimals: 'Aslan, Şahin ve Kuğu',
    messengerRole: 'Özgün Kimlik, İçsel Işık ve Doğal Liderlik',
    encounterSignMeaning:
      'Aslan, Şahin veya Kuğu sembolüyle sık karşılaştığınızda içsel rehberiniz sesleniyor: "Başkalarının gölgesinde kalma ve kendini küçültme. Kalbinin sesine dön, kendi doğrunu öz güvenle ortaya koy."',
    shadowWarning:
      'Sürekli başkalarından takdir beklemekten ve her yükü tek başınıza taşımaya çalışmaktan kaçının.',
    sourceCitation: 'Klasik Güneş Sembolizmi ve 6×6 Güneş Sayı Tablosu (Satır Sabiti: 111)'
  },
  Venüs: {
    planet: 'Venüs',
    gridSize: '7×7',
    cellCount: 49,
    rowConstant: 175,
    totalSum: 1225,
    plainMatrixTitle: 'Venüs Sevgi, Uyum ve Huzur Sayısı',
    primaryAnimals: 'Güvercin, Kuğu ve Ceylan',
    messengerRole: 'Kalp Huzuru, Zarafet, Sevgi ve Uyum',
    encounterSignMeaning:
      'Yakınınıza konan bir Güvercin, Kuğu veya Ceylan sembolü belirdiğinde mesaj şudur: "Zorlayarak ve gerilerek değil, yumuşaklık ve uyumla çöz. Önce kendine şefkat göster; kalbin huzurlu olduğunda bereket kendiliğinden akar."',
    shadowWarning:
      'Huzur bozulmasın diye kendi sınırlarınızdan ödün vermeyin ve kimseye aşırı bağımlı olmayın.',
    sourceCitation: 'Klasik Venüs Sembolizmi ve 7×7 Venüs Sayı Tablosu (175 / 1225)'
  },
  Merkür: {
    planet: 'Merkür',
    gridSize: '8×8',
    cellCount: 64,
    rowConstant: 260,
    totalSum: 2080,
    plainMatrixTitle: 'Merkür Akıl, Haber ve Çözüm Sayısı',
    primaryAnimals: 'Leylek, Tilki ve Kırlangıç',
    messengerRole: 'Keskin Zekâ, Doğru İletişim ve Hızlı Çözüm',
    encounterSignMeaning:
      'Kırlangıç, Leylek veya Tilki sembolleri karşınıza çıktığında içsel rehberiniz diyor ki: "Şu an kulağına çalınan bir söze, okuduğun bir cümleye veya aklına gelen ani fikre dikkat et — aradığın çözüm tam gözünün önünde."',
    shadowWarning:
      'Aynı anda çok fazla işe dağılmaktan, aşırı düşünmekten ve kırıcı/sivri sözlerden uzak durun.',
    sourceCitation: 'Klasik Merkür Sembolizmi ve 8×8 Merkür Sayı Tablosu (64 / 260)'
  },
  Ay: {
    planet: 'Ay',
    gridSize: '9×9',
    cellCount: 81,
    rowConstant: 369,
    totalSum: 3321,
    plainMatrixTitle: 'Ay Sezgi, Rüya ve İçgörü Sayısı',
    primaryAnimals: 'Kedi, Baykuş ve Tavşan',
    messengerRole: 'Güçlü Sezgi, Rüya Rehberliği ve Duygusal Derinlik',
    encounterSignMeaning:
      'Size dikkatle bakan bir Kedi, Baykuş veya Tavşan sembolüyle karşılaştığınızda mesaj şudur: "Sadece mantığınla değil, iç sesinle karar ver. Bu günlerde gördüğün rüyalara ve ilk hissine özellikle güven."',
    shadowWarning:
      'Aşırı alınganlıktan, geçmiş korkuları büyütmekten ve başkalarının üzüntüsünü sünger gibi çekmekten korunun.',
    sourceCitation: 'Klasik Ay Sembolizmi ve 9×9 Ay Sayı Tablosu (Satır Sabiti: 369)'
  }
};

// ============================================================================
// 2. PİSAGOR 1–9 KÖK YAŞAM DENGESİ SAYILARI (SADE TÜRKÇE)
// ============================================================================
const PYTHAGOREAN_MONAD_CATALOG: Record<number, PythagoreanMonadEntry> = {
  1: {
    number: 1,
    archetypeTitle: 'Özgün Başlangıç ve Kendi Yolunu Açma',
    cosmicPrinciple: '1 sayısı dışarıdan onay beklemadan kendi kararını verebilme ve öncü olma gücünü temsil eder.',
    synchronicityMeaning: 'Gün içinde 1 rakamının sıkça karşınıza çıkması, ertelediğiniz yeni adımı kendi iradenizle başlatma çağrısıdır.'
  },
  2: {
    number: 2,
    archetypeTitle: 'İçsel Denge, Sabır ve İnce Sezgi',
    cosmicPrinciple: '2 sayısı acele etmeden dinlemeyi, empatiyi ve ilişkilerde karşılıklı uyumu temsil eder.',
    synchronicityMeaning: '2 rakamıyla sık karşılaşmanız, olayları zorlamak yerine biraz bekleyip iç sesinizi dinlemeniz gerektiğini hatırlatır.'
  },
  3: {
    number: 3,
    archetypeTitle: 'Yaratıcı İfade, Söz ve Üretim',
    cosmicPrinciple: '3 sayısı içte biriken duygu ve fikirleri sözle, yazıyla veya üretimle dışarı çıkarma enerjisidir.',
    synchronicityMeaning: '3 rakamının tekrarı, içinize attığınız düşünceleri açıkça ifade etmeniz ve üretkenliğinize güvenmeniz mesajıdır.'
  },
  4: {
    number: 4,
    archetypeTitle: 'Düzen, Güven ve Sağlam Yapı',
    cosmicPrinciple: '4 sayısı dağınıklığı toparlamayı, adım adım planlı gitmeyi ve kalıcı güven inşa etmeyi simgeler.',
    synchronicityMeaning: '4 rakamını sık görmeniz, fikirlerinizi somut bir plana ve günlük disipline dökme vaktinin geldiğini gösterir.'
  },
  5: {
    number: 5,
    archetypeTitle: 'Yenilenme, Esneklik ve Özgürlük',
    cosmicPrinciple: '5 sayısı sıkışmış alışkanlıkları kırıp yeni deneyimlere ve öğrenmeye açık olmayı anlatır.',
    synchronicityMeaning: '5 rakamının belirmesi, değişime direnmeyi bırakıp hayatınıza taze bir nefes katma işaretidir.'
  },
  6: {
    number: 6,
    archetypeTitle: 'Şefkat, Yuva Huzuru ve Onarım',
    cosmicPrinciple: '6 sayısı kalp dengesini, sevdiklerinizle kurduğunuz bağı ve bozulanı iyileştirme gücünü taşır.',
    synchronicityMeaning: '6 rakamını sık görmeniz, iş telaşı içinde kendi kalbinizi, sağlığınızı ve yakınlarınızı ihmal etmemeniz uyarısıdır.'
  },
  7: {
    number: 7,
    archetypeTitle: 'Derin Kavrayış, Sükûnet ve İçsel Bilgelik',
    cosmicPrinciple: '7 sayısı yüzeydeki gürültüden çekilip olayların gerçek sebebini sessizlikte görme yeteneğidir.',
    synchronicityMeaning: '7 rakamının tekrarı, biraz yalnız kalıp dinlenmeniz ve cevabı dışarıda değil kendi içinizde aramanız mesajıdır.'
  },
  8: {
    number: 8,
    archetypeTitle: 'Emek Hasadı, Adalet ve Maddi-Manevi Güç',
    cosmicPrinciple: '8 sayısı dürüstçe verilen emeğin karşılığını almayı, adil yönetimi ve bolluk dengesini simgeler.',
    synchronicityMeaning: '8 rakamıyla sık karşılaşmanız, sorumluluktan kaçmadığınız takdirde emeğinizin somut meyve vereceğini bildirir.'
  },
  9: {
    number: 9,
    archetypeTitle: 'Tamamlanma, Bağışlama ve Yeni Sayfa',
    cosmicPrinciple: '9 sayısı ömrünü doldurmuş yükleri sevgiyle bırakıp olgunlukla yeni bir döneme geçmeyi anlatır.',
    synchronicityMeaning: '9 rakamının belirmesi, artık size hizmet etmeyen eski bir kırgınlığı veya alışkanlığı geride bırakma çağrısıdır.'
  }
};

// ============================================================================
// 3. DOĞUM ANI AY KONUMU — 14 DUYGU VE İÇGÜDÜ HAYVANI (SADE TÜRKÇE)
// ============================================================================
interface YoniAnimalMeta {
  animalTr: string;
  natureSummary: string;
  coreGift: string;
  encounterMessage: string;
  shadowTest: string;
}

const VEDIC_14_YONI_ANIMALS: Record<string, YoniAnimalMeta> = {
  Ashwa: {
    animalTr: 'At',
    natureSummary: 'Özgür Hareket ve Hızlı Canlanma Doğası',
    coreGift: 'Zorluktan hızla toparlanma, özgür ruh, yüksek canlılık ve kriz anında anında harekete geçme yeteneği.',
    encounterMessage: 'Rüyada, yolda veya görsellerde At gördüğünüzde mesaj şudur: "Seni durduran korkuları bırak; çözüm beklemekte değil, yola çıkmakta."',
    shadowTest: 'Sabırsızlık ve aşırı hız yüzünden bedeni dinlendirmeyi unutmak.'
  },
  Gaja: {
    animalTr: 'Fil',
    natureSummary: 'Derin Hafıza ve Sarsılmaz Vakurluk Doğası',
    coreGift: 'Güçlü hafıza, sakin ve sarsılmaz kuvvet, büyük engelleri panik yapmadan kaldırma ve sevdiklerini koruma gücü.',
    encounterMessage: 'Fil sembolüyle karşılaştığınızda mesaj şudur: "Üzerindeki sorumluluğu taşıyacak güce sahipsin; acele etmeden, emin adımlarla ilerle."',
    shadowTest: 'Eski kırgınlıkları uzun yıllar unutmamak ve başkalarının yükünü fazlaca sırtlanmak.'
  },
  Mesha: {
    animalTr: 'Dağ Koçu',
    natureSummary: 'Zirve Azmi ve Arındırıcı Cesaret Doğası',
    coreGift: 'En dik yokuşlarda bile yol bulan azim, doğruyu yanlıştan hızla ayırma ve güçlü koruyuculuk.',
    encounterMessage: 'Koç veya Dağ Keçisi sembolü belirdiğinde mesaj şudur: "Önündeki yol dik görünse de senin adımların bu yola uygun; vazgeçmeden tırmanmaya devam et."',
    shadowTest: 'İnatlaşmak ve sert eleştirilerle gerilim yaşamak.'
  },
  Sarpa: {
    animalTr: 'Yılan',
    natureSummary: 'Derin Sezgi ve Yenilenme Doğası',
    coreGift: 'İnsanların niyetini sessizce okuyan derin sezgi, iyileştirici güç ve eski alışkanlıkları deri değiştirir gibi bırakıp yenilenme.',
    encounterMessage: 'Yılan sembolü rüyada veya gün içinde belirdiğinde mesaj şudur: "Artık sana dar gelen eski kalıbı geride bırakma ve yenilenme zamanın geldi."',
    shadowTest: 'Aşırı kuşkuculuk ve kırgınlığı içine atmak.'
  },
  Shvana: {
    animalTr: 'Sadık İz Sürücü Köpek',
    natureSummary: 'Güçlü Önseziler ve Vefa Doğası',
    coreGift: 'Görünmeyen riskleri önceden hissetme, sarsılmaz vefa, gerçeğin izini sürme ve zorluktan güçlenerek çıkma.',
    encounterMessage: 'Bir Köpek sıra dışı biçimde yanınıza geldiğinde veya sembol olarak belirdiğinde mesaj şudur: "İlk hissine güven; kimin samimi kimin mesafeli olduğunu zaten doğru hissediyorsun."',
    shadowTest: 'Vefasızlık karşısında aşırı öfkelenmek veya geçmiş konuları tekrar tekrar deşmek.'
  },
  Marjara: {
    animalTr: 'Kedi',
    natureSummary: 'Karanlıkta Gören Sezgi ve Bağımsızlık Doğası',
    coreGift: 'Belirsiz durumlarda bile gerçeği sezen içgörü, her düşüşten hızla toparlanma esnekliği ve kendi alanını koruma.',
    encounterMessage: 'Kedi sembolü veya beklenmedik bir kedi yakınlığı belirdiğinde mesaj şudur: "Kimseye kendini kanıtlamak zorunda değilsin; kendi huzur alanını koru ve doğru zamanı sakinlikle bekle."',
    shadowTest: 'Fazla içe kapanmak ve insanlara güvenmekte zorlanmak.'
  },
  Mooshaka: {
    animalTr: 'Kâşif Fare',
    natureSummary: 'İnce Detay Zekâsı ve Çözüm Buluculuk Doğası',
    coreGift: 'Kimsenin fark etmediği ince detayları yakalayarak en karışık düğümleri sessizce çözme ve birikim ustalığı.',
    encounterMessage: 'Bu sembol belirdiğinde mesaj şudur: "Büyük görünen sorunu güç gösterisiyle değil, küçük ama akıllıca bir detayı fark ederek çözeceksin."',
    shadowTest: 'Gelecek kaygısıyla fazla kuruntu yapmak ve küçük ayrıntılarda yorulmak.'
  },
  Go: {
    animalTr: 'Boğa',
    natureSummary: 'Bereket, Huzur ve Güvenilir İstikrar Doğası',
    coreGift: 'Bulunduğu ortama güven ve huzur verme, sadakat, sabırlı üretkenlik ve kalıcı bereket kurma.',
    encounterMessage: 'Boğa/İnek sembolü belirdiğinde mesaj şudur: "Şükürde ve sakinlikte kal; sabırla büyüttüğün emek çok yakında kalıcı meyvesini verecek."',
    shadowTest: 'Alışkanlıklara fazla tutunmak ve yeniliklere geç adapte olmak.'
  },
  Mahisha: {
    animalTr: 'Bufalo',
    natureSummary: 'Sarsılmaz Dayanıklılık ve Toprak Gücü Doğası',
    coreGift: 'En sert fırtınalarda bile yıkılmayan ruhsal ve bedensel dayanıklılık, üretken eller ve kendi yolunda sağlam yürüme.',
    encounterMessage: 'Bufalo sembolü karşınıza çıktığında mesaj şudur: "Zorluktan kaçma, sakinlikle içinden geç; senin dayanıklılığın bu süreci kolayca aşacak güçte."',
    shadowTest: 'Öfkeyi uzun süre içine atıp bir anda sert tepki vermek.'
  },
  Vyaghra: {
    animalTr: 'Kaplan',
    natureSummary: 'Güçlü Odaklanma ve Doğal Karizma Doğası',
    coreGift: 'Tek bir hedefe kilitlenen güçlü irade, estetik ustalık, cesur duruş ve yüksek yaşam enerjisi.',
    encounterMessage: 'Kaplan sembolü rüyada veya gün içinde belirdiğinde mesaj nettir: "Enerjini küçük işlere bölme; tek büyük hedefine odaklan ve kendi gücüne güven."',
    shadowTest: 'Sabırsızlık ve her şeyi tek başına kontrol etmeye çalışmak.'
  },
  Mriga: {
    animalTr: 'Geyik',
    natureSummary: 'Kalp Zarafeti ve İnce Duyarlılık Doğası',
    coreGift: 'Ortamın enerjisini anında okuyan ince duyarlılık, kalp temizliği, sadık dostluk ve zarif iletişim.',
    encounterMessage: 'Geyik sembolü karşınıza çıktığında mesaj şudur: "Sertlikle değil zarafet ve anlayışla yaklaş; kalbinin yumuşak sezgisi sana en güvenli yolu gösteriyor."',
    shadowTest: 'Aşırı hassasiyet veya kırılmamak için duyguları saklamak.'
  },
  Vanara: {
    animalTr: 'Çevik Maymun',
    natureSummary: 'Pratik Zekâ ve Neşeli Çözüm Doğası',
    coreGift: 'Çıkmaz görünen durumlarda bile pratik çare bulan kıvrak akıl, iyi dinleme yeteneği ve moral veren yaşama sevinci.',
    encounterMessage: 'Maymun sembolü belirdiğinde mesaj şudur: "Olayı gözünde büyütüp kilitlenme; merakını ve pratik zekânı kullandığında kapı kolayca açılacak."',
    shadowTest: 'Zihnin aynı anda birçok konuya atlayıp odak kaybetmesi.'
  },
  Nakula: {
    animalTr: 'Firavunfaresi',
    natureSummary: 'Olumsuz Enerjilere Karşı Doğal Bağışıklık Doğası',
    coreGift: 'En zehirli ortamları bile etkisiz kılan doğal ruhsal koruma, haklı mücadelede başarı ve dürüst duruş.',
    encounterMessage: 'Bu sembol belirdiğinde mesaj şudur: "Çevrendeki art niyetli veya yorucu kişilerden çekinme; senin yapında o olumsuzluğu etkisiz bırakacak doğal bir direnç var."',
    shadowTest: 'Her işi kendi başına çözmeye çalışıp yardım istememek.'
  },
  Simha: {
    animalTr: 'Aslan',
    natureSummary: 'Asil Duruş ve Cömert Yürek Doğası',
    coreGift: 'Doğal saygınlık, sevdiklerini koruyan cömert kalp ve zor zamanlarda çevresine cesaret veren liderlik.',
    encounterMessage: 'Aslan sembolü karşınıza çıktığında mesaj şudur: "Kendi değerini küçültme. Vakurluğunu koruduğunda çevrendeki karmaşa kendiliğinden düzene girer."',
    shadowTest: 'Gurur yüzünden esneyememek veya gereksiz güç çekişmesine girmek.'
  }
};

const VEDIC_27_NAKSHATRAS: { name: string; yoniKey: keyof typeof VEDIC_14_YONI_ANIMALS }[] = [
  { name: 'Ashwini', yoniKey: 'Ashwa' },
  { name: 'Bharani', yoniKey: 'Gaja' },
  { name: 'Krittika', yoniKey: 'Mesha' },
  { name: 'Rohini', yoniKey: 'Sarpa' },
  { name: 'Mrigashira', yoniKey: 'Sarpa' },
  { name: 'Ardra', yoniKey: 'Shvana' },
  { name: 'Punarvasu', yoniKey: 'Marjara' },
  { name: 'Pushya', yoniKey: 'Mesha' },
  { name: 'Ashlesha', yoniKey: 'Marjara' },
  { name: 'Magha', yoniKey: 'Mooshaka' },
  { name: 'Purva Phalguni', yoniKey: 'Mooshaka' },
  { name: 'Uttara Phalguni', yoniKey: 'Go' },
  { name: 'Hasta', yoniKey: 'Mahisha' },
  { name: 'Chitra', yoniKey: 'Vyaghra' },
  { name: 'Swati', yoniKey: 'Mahisha' },
  { name: 'Vishakha', yoniKey: 'Vyaghra' },
  { name: 'Anuradha', yoniKey: 'Mriga' },
  { name: 'Jyeshtha', yoniKey: 'Mriga' },
  { name: 'Mula', yoniKey: 'Shvana' },
  { name: 'Purva Ashadha', yoniKey: 'Vanara' },
  { name: 'Uttara Ashadha', yoniKey: 'Nakula' },
  { name: 'Shravana', yoniKey: 'Vanara' },
  { name: 'Dhanishta', yoniKey: 'Simha' },
  { name: 'Shatabhisha', yoniKey: 'Ashwa' },
  { name: 'Purva Bhadrapada', yoniKey: 'Simha' },
  { name: 'Uttara Bhadrapada', yoniKey: 'Go' },
  { name: 'Revati', yoniKey: 'Gaja' }
];

// ============================================================================
// 4. 12 HAYVANLI KADİM TÜRK TAKVİMİ — YAŞAM GÜCÜ HAYVANI (SADE TÜRKÇE)
// ============================================================================
interface TurkicOngunEntry {
  shortTrName: string;
  natureSummary: string;
  hourRange: string;
  coreGift: string;
  encounterMessage: string;
  shadowTest: string;
}

const TURKIC_12_ONGUNS: TurkicOngunEntry[] = [
  {
    shortTrName: 'Kâşif Sıçan',
    natureSummary: 'Keskin Zekâ ve Fırsat Sezgisi',
    hourRange: '23:00 – 01:00',
    coreGift: 'Zor şartlarda bile çıkış yolu bulan kıvrak akıl, fırsatları önceden sezme ve yeni başlangıç yapma becerisi.',
    encounterMessage: 'Bu sembol belirdiğinde mesaj şudur: "Küçük görünen ayrıntıyı gözden kaçırma; aradığın büyük çözüm o küçük detayın içinde saklı."',
    shadowTest: 'Fazla kaygılanmak ve her detayı tek başına kontrol etmeye çalışmak.'
  },
  {
    shortTrName: 'Boğa',
    natureSummary: 'Sarsılmaz Sabır ve Emek Bereketi',
    hourRange: '01:00 – 03:00',
    coreGift: 'Dağ gibi sağlam sabır, sözüne güvenilirlik ve adım adım verilen emekle kurulan kalıcı bolluk.',
    encounterMessage: 'Boğa sembolü karşınıza çıktığında mesaj şudur: "Sabrın boşa gitmiyor; attığın tohum kök saldı, istikrarını bozmadan yoluna devam et."',
    shadowTest: 'Aşırı inatçılık ve değişime kapalı kalmak.'
  },
  {
    shortTrName: 'Kar Parsı',
    natureSummary: 'Korkusuz Cesaret ve Kararlı Atılım',
    hourRange: '03:00 – 05:00',
    coreGift: 'Zorluktan çekinmeyen yüksek cesaret, güçlü duruş, doğru anda hızlı atılım yapma ve adaleti savunma gücü.',
    encounterMessage: 'Pars veya büyük kedi sembolü belirdiğinde mesaj şudur: "Kendi gücünden şüphe etmeyi bırak; doğru an geldi, hedefine kararlılıkla odaklan."',
    shadowTest: 'Aceleci öfke ve gereksiz risk almak.'
  },
  {
    shortTrName: 'Ak Tavşan',
    natureSummary: 'Barışçıl Diplomasi ve İnce Sezgi',
    hourRange: '05:00 – 07:00',
    coreGift: 'Riskleri erkenden hisseden güçlü önsezi, nazik iletişim ve tartışmaya girmeden uzlaşıyla kazanma ustalığı.',
    encounterMessage: 'Tavşan sembolü yolunuza çıktığında mesaj şudur: "Sert tartışmaya girme; nezaketin ve doğru zamanlaman sorunu zahmetsizce çözecek."',
    shadowTest: 'Gerilimden kaçmak için önemli kararları ertelemek.'
  },
  {
    shortTrName: 'Gök Ejderi',
    natureSummary: 'Büyük Vizyon ve Dönüştürücü Güç',
    hourRange: '07:00 – 09:00',
    coreGift: 'Geniş ufuklu düşünme, insanlara ilham veren güçlü çekim ve durgun işleri canlandırma enerjisi.',
    encounterMessage: 'Ejder sembolü belirdiğinde mesaj şudur: "Küçük kaygılara sıkışma; büyük hedefine sahip çık, destek rüzgârı arkanda."',
    shadowTest: 'Aşırı mükemmeliyetçilik ve gerçekçi adımları atlamak.'
  },
  {
    shortTrName: 'Bilge Yılan',
    natureSummary: 'Derin Gözlem ve İçsel Yenilenme',
    hourRange: '09:00 – 11:00',
    coreGift: 'Söylenmeyeni anlayan derin gözlem gücü, stratejik sabır ve zor dönemlerden yenilenerek çıkma yeteneği.',
    encounterMessage: 'Yılan sembolü rüyada veya doğada göründüğünde mesaj nettir: "Planını olgunlaşmadan herkese anlatma; hazırlığını sessizce tamamla."',
    shadowTest: 'Fazla kuşkuculuk ve duyguları tamamen içeri kapatmak.'
  },
  {
    shortTrName: 'Özgür At',
    natureSummary: 'Özgürlük, Canlılık ve Yol Açma',
    hourRange: '11:00 – 13:00',
    coreGift: 'Yüksek yaşam sevinci, bağımsız hareket gücü, hızlı ilerleme ve yeni ufuklara cesaretle açılma.',
    encounterMessage: 'At sembolü belirdiğinde mesaj şudur: "Durgunluk sana göre değil; harekete geç, adım attığın anda yol kendiliğinden açılacak."',
    shadowTest: 'Çabuk sıkılmak ve başlanan işi yarım bırakmak.'
  },
  {
    shortTrName: 'Kutlu Koyun / Koç',
    natureSummary: 'Gönül Sıcaklığı, Huzur ve Paylaşım',
    hourRange: '13:00 – 15:00',
    coreGift: 'İnsanları bir araya getiren gönül sıcaklığı, estetik duyarlılık, merhamet ve huzurlu yuva kurma.',
    encounterMessage: 'Koyun veya Koç sembolü belirdiğinde mesaj şudur: "Kalp kırmadan, birlik ve şefkatle hareket et; bereket huzurlu olduğun yerde çoğalacak."',
    shadowTest: 'Hayır diyememek ve başkalarının derdini fazlaca yüklenmek.'
  },
  {
    shortTrName: 'Çevik Maymun',
    natureSummary: 'Çare Bulucu Akıl ve Esneklik',
    hourRange: '15:00 – 17:00',
    coreGift: 'Çözülmez sanılan sorunlara pratik çare bulan hızlı zekâ, çok yönlü öğrenme ve yüksek uyum yeteneği.',
    encounterMessage: 'Maymun sembolü belirdiğinde mesaj şudur: "Tek bir yolda inat etme; esnek düşünerek farklı bir açıdan yaklaştığında kapı hemen açılacak."',
    shadowTest: 'Dikkatin aynı anda çok fazla konuya dağılması.'
  },
  {
    shortTrName: 'Şafak Kuşu (Horoz)',
    natureSummary: 'Uyanık Bilinç, Düzen ve Doğru Söz',
    hourRange: '17:00 – 19:00',
    coreGift: 'Karanlık dağılmadan yeni günü fark eden uyanık zihin, dakiklik, dürüst konuşma ve düzen kurma gücü.',
    encounterMessage: 'Horoz veya sabah kuşu işareti belirdiğinde mesaj şudur: "Ertelemeyi bırak; doğru bildiğin sözü ve adımı zamanında ortaya koy."',
    shadowTest: 'Kendine ve çevresine karşı fazla kusur arayıcı olmak.'
  },
  {
    shortTrName: 'Sadık Kurt / Muhafız',
    natureSummary: 'Vefa, Adalet ve Koruyucu Rehberlik',
    hourRange: '19:00 – 21:00',
    coreGift: 'Yolunu şaşırana kılavuzluk eden güçlü önsezi, sarsılmaz sadakat, doğruluk ve sevdiklerini koruma bilinci.',
    encounterMessage: 'Kurt veya Köpek sembolü karşınıza çıktığında mesaj nettir: "Değerlerine ve sözüne sadık kal; içindeki koruyucu his sana en doğru yönü gösteriyor."',
    shadowTest: 'Haksızlık karşısında aşırı sertleşmek ve sürekli tetikte kalmak.'
  },
  {
    shortTrName: 'Yaban Domuzu',
    natureSummary: 'Dobra Cesaret ve Toprak Bereketi',
    hourRange: '21:00 – 23:00',
    coreGift: 'Engelden geri dönmeyen açık sözlü cesaret, samimiyet ve toprağın bereketini ortaya çıkarma gücü.',
    encounterMessage: 'Bu sembol belirdiğinde mesaj şudur: "Dolambaçlı hesaplara girme; dürüst, net ve kararlı şekilde doğrudan hedefine yürü."',
    shadowTest: 'Herkesi kendisi gibi açık niyetli sanıp fazla çabuk güvenmek.'
  }
];

// ============================================================================
// 5. MAYA 260 GÜNLÜK DOĞUM TAKVİMİ — 20 RUHSAL İKİZ HAYVANI (SADE TÜRKÇE)
// ============================================================================
interface MayanNawalEntry {
  nagualAnimalTr: string;
  natureSummary: string;
  coreGift: string;
  encounterMessage: string;
  shadowTest: string;
}

const MAYAN_20_NAWALES: MayanNawalEntry[] = [
  {
    nagualAnimalTr: 'Timsah',
    natureSummary: 'Derin İçgüdü ve Yeni Başlangıç Gücü',
    coreGift: 'Güçlü rüya sezgisi, koruyucu sahiplenme ve sıfırdan yeni bir iş/düzen başlatma enerjisi.',
    encounterMessage: 'Su canlıları veya Timsah sembolü belirdiğinde mesaj şudur: "Aşırı mantık hesabını bırakıp iç sesine güven; yeni ve verimli bir dönem başlıyor."',
    shadowTest: 'Yersiz kaygılara kapılıp duygusal karmaşa yaşamak.'
  },
  {
    nagualAnimalTr: 'Sinekkuşu',
    natureSummary: 'İyileştirici Söz ve İlham Habercisi',
    coreGift: 'İnsana ferahlık veren iletişim, ince zekâ, neşe ve kalbe aniden doğan doğru fikirler.',
    encounterMessage: 'Sinekkuşu, kuş tüyü veya ani bir esinti işareti fark ettiğinizde mesaj şudur: "Derin bir nefes al; şu an aklına gelen o temiz fikir doğru yoldur."',
    shadowTest: 'Kararsızlık ve düşüncelerin kolay dağılması.'
  },
  {
    nagualAnimalTr: 'Şafak Yarasası',
    natureSummary: 'Belirsizlik İçinde Yolu Bulma Gücü',
    coreGift: 'Herkesin kararsız kaldığı belirsiz dönemlerde yönünü hissetme ve her zorluktan tazelenerek çıkma.',
    encounterMessage: 'Gece kuşları veya Yarasa sembolü belirdiğinde mesaj şudur: "Şu anki belirsizlik bir son değil, gün doğumundan hemen önceki hazırlık evresidir; umudunu koru."',
    shadowTest: 'Kötü ihtimalleri büyütmek ve içe kapanmak.'
  },
  {
    nagualAnimalTr: 'Altın Kertenkele',
    natureSummary: 'Bereket Tohumu ve Bağ Kurma Gücü',
    coreGift: 'Doğru insanları ve fırsatları bir araya getirme, sabırla tohum ekme ve hızlı yenilenme.',
    encounterMessage: 'Kertenkele sembolü gördüğünüzde mesaj şudur: "Geçmişin karışık düğümlerini sadeleştir; emek verdiğin tohum filizlenmek üzere."',
    shadowTest: 'Başkalarının sorunlarına fazla dolanıp kendi enerjini yormak.'
  },
  {
    nagualAnimalTr: 'Göksel Yılan',
    natureSummary: 'Canlı Yaşam Enerjisi ve Bedensel Sezgi',
    coreGift: 'Yüksek yaşam enerjisi, adalet duygusu ve doğruyla yanlışı bedensel hislerle anında ayırt etme.',
    encounterMessage: 'Yılan sembolü belirdiğinde mesaj nettir: "Bedeninin verdiği sinyali dinle; içinin ısındığı veya sıkıştığı yeri ciddiye al."',
    shadowTest: 'Gerginliği bedende biriktirmek ve çabuk sinirlenmek.'
  },
  {
    nagualAnimalTr: 'Beyaz Gece Baykuşu',
    natureSummary: 'Dönüşüm Bilgeliği ve İçsel Huzur',
    coreGift: 'Ömrünü tamamlamış süreçleri huzurla kapatabilme, derin bilgelik ve güçlü manevi koruma.',
    encounterMessage: 'Baykuş sesi veya sembolüyle karşılaştığınızda mesaj şudur: "Kapanan bir kapıya üzülme; çok daha olgun ve hayırlı bir sayfa açılıyor."',
    shadowTest: 'Değişimden korkup bitmiş olana tutunmak.'
  },
  {
    nagualAnimalTr: 'Orman Geyiği',
    natureSummary: 'Şifacı Eller ve Dört Yön Dengesi',
    coreGift: 'Doğayla güçlü bağ, el becerisi, iyileştirici yaklaşım ve kırmadan yön veren zarif liderlik.',
    encounterMessage: 'Geyik sembolü belirdiğinde mesaj şudur: "Biraz doğaya çık ve sakinleş; nezaketin ve üretken ellerin en büyük gücündür."',
    shadowTest: 'Herkese yetişmeye çalışırken kendi dinlenmeni unutmak.'
  },
  {
    nagualAnimalTr: 'Sabah Yıldızı Tavşanı',
    natureSummary: 'Estetik Uyum, Neşe ve Çoğalan Bereket',
    coreGift: 'Doğal çekicilik, sanatsal bakış, bulunduğu yeri güzelleştirme ve bereketi büyütme yeteneği.',
    encounterMessage: 'Tavşan veya parlak yıldız işareti gördüğünüzde mesaj şudur: "Verdiğin emek parlamaya hazır; işine neşeni ve kendi zevkini katmaktan çekinme."',
    shadowTest: 'Enerjiyi aynı anda çok fazla yere dağıtmak.'
  },
  {
    nagualAnimalTr: 'Su Puması',
    natureSummary: 'Duygusal Arınma ve Güçlü Empati',
    coreGift: 'Derin empati, şükürle açılan kısmet ve gergin ortamları yatıştırıp temizleme gücü.',
    encounterMessage: 'Su/yağmur eşzamanlılıkları veya Puma sembolü belirdiğinde mesaj şudur: "Duygularını bastırma, şükürde kal; su gibi esnek aktığında denge gelecek."',
    shadowTest: 'Duygusal iniş çıkışlar ve aşırı fedakârlık.'
  },
  {
    nagualAnimalTr: 'Kılavuz Köpek',
    natureSummary: 'Kalp Sadakati, Doğruluk ve Dostluk',
    coreGift: 'Sarsılmaz güvenilirlik, adalet bilinci ve zor zamanlarda çevresine doğru yolu gösteren kılavuzluk.',
    encounterMessage: 'Köpek sembolü karşınıza çıktığında mesaj şudur: "Doğruluktan ve kalbinin sadakatinden şaşma; doğru yoldasın ve yalnız değilsin."',
    shadowTest: 'İnsanları fazla katı yargılamak veya duygusal alınganlık.'
  },
  {
    nagualAnimalTr: 'Usta Maymun',
    natureSummary: 'Yaratıcı Zekâ, Sanat ve Çözüm Ustalığı',
    coreGift: 'Hayatı sanat, tasarım, mizah ve pratik zekâyla güzelleştirme; bozulan işleri ustalıkla toparlama.',
    encounterMessage: 'Maymun sembolü belirdiğinde mesaj şudur: "Ağır ciddiyeti ve stresi bırak; yaratıcı zekânı ve neşeni devreye soktuğunda sorun hızla çözülecek."',
    shadowTest: 'Başlanan işi sıkılıp yarım bırakmak ve ertelemek.'
  },
  {
    nagualAnimalTr: 'Dağ Vaşağı',
    natureSummary: 'Sabırlı Yolculuk ve Rehberlik',
    coreGift: 'Alçakgönüllü bilgelik, sağlam adımlarla hedefe yürüme ve başkalarına da yol açma becerisi.',
    encounterMessage: 'Vaşak/kedi sembolü belirdiğinde mesaj şudur: "Doğru yoldasın; sadece sonuca değil, bugün attığın adımın sağlamlığına odaklan."',
    shadowTest: 'Söylenmeyen kırgınlıkları içeride biriktirmek.'
  },
  {
    nagualAnimalTr: 'Armadillo',
    natureSummary: 'Sağlam Sınırlar, Yuva Direği ve Esnek Direnç',
    coreGift: 'Aileyi ve işini ayakta tutan güvenilir omurga, gerektiğinde kendini koruyan sağlıklı sınır bilinci.',
    encounterMessage: 'Bu sembol belirdiğinde mesaj şudur: "Fırtınada eğilip kırılmayan başak gibi hem sağlam hem esnek kal; duruşun çevrene güven veriyor."',
    shadowTest: 'Fazla katı kurallar koymak veya sorumluluk altında kendini ihmal etmek.'
  },
  {
    nagualAnimalTr: 'Jaguar',
    natureSummary: 'Sessiz Güç ve Perde Arkasını Görme',
    coreGift: 'Gösterişe ihtiyaç duymayan derin öz güven, güçlü sezgi ve olayların görünmeyen yüzünü anlama.',
    encounterMessage: 'Jaguar veya büyük kedi sembolü belirdiğinde mesaj şudur: "Sessiz gücüne güven. Kimseye açıklama yapmak zorunda değilsin; sezgilerin gerçeği doğru okuyor."',
    shadowTest: 'İnsanlardan fazla uzaklaşmak veya gizli kontrol arzusu.'
  },
  {
    nagualAnimalTr: 'Güneş Kartalı',
    natureSummary: 'Yüksek Bakış Açısı, Özgürlük ve Talih',
    coreGift: 'Günlük küçük tartışmaların üzerine çıkıp büyük resmi görebilme, uzak görüşlülük ve açık kısmet.',
    encounterMessage: 'Kartal veya yüksekten süzülen kuş gördüğünüzde mesaj şudur: "Küçük ayrıntılara boğulma; olaya yukarıdan ve geniş açıdan baktığında çözüm çok net."',
    shadowTest: 'Hayalleri somut adımlarla desteklemeyi unutmak.'
  },
  {
    nagualAnimalTr: 'Altın Arı',
    natureSummary: 'Deneyimi Bilgeliğe Dönüştürme ve Bağışlama',
    coreGift: 'Arının çiçekten bal yapması gibi geçmiş hatalardan değerli dersler çıkarma, üretkenlik ve gönül alma.',
    encounterMessage: 'Arı sembolü belirdiğinde mesaj şudur: "Geçmişteki hatadan dersini al ve artık kendini de karşı tarafı da bağışla; yükünü bıraktığında üretkenliğin artacak."',
    shadowTest: 'Eski hatalar yüzünden kendini veya başkalarını suçlamaya devam etmek.'
  },
  {
    nagualAnimalTr: 'Ağaçkakan ve Bilge Çakal',
    natureSummary: 'Doğru Zamanlama ve Yaratıcı Fikirler',
    coreGift: 'Doğru kapıyı doğru ritimle çalan stratejik akıl, tesadüf sanılan işaretleri okuma ve pratik çözüm.',
    encounterMessage: 'Ağaçkakan/kuş sesi veya Çakal sembolü belirdiğinde mesaj şudur: "Aklınla kalbini ortak noktada buluştur; karşına çıkan bu fırsat tesadüf değil."',
    shadowTest: 'Her şeyi sadece düşünerek çözmeye çalışıp zihni yormak.'
  },
  {
    nagualAnimalTr: 'Kılıçbalığı',
    natureSummary: 'Netlik, Doğruluk ve Yanılsamayı Bitirme',
    coreGift: 'Belirsizliği ve kararsızlığı tek hamlede bitiren berrak zihin, dürüstlük ve iyileştirici netlik.',
    encounterMessage: 'Ayna veya su/kılıçbalığı sembolü belirdiğinde mesaj şudur: "Seni yoran belirsizliği nazik ama net bir kararla sonlandır; rahatlama netlikten gelecek."',
    shadowTest: 'Doğruyu söylerken fazla sert bir dil kullanmak.'
  },
  {
    nagualAnimalTr: 'Kaplumbağa',
    natureSummary: 'Yuva Huzuru, Şifa ve Fırtınada Sakinlik',
    coreGift: 'Dışarıda ne kadar karmaşa olursa olsun kendi iç huzurunu koruyabilme, şefkatli yuva ve sabırlı güç.',
    encounterMessage: 'Kaplumbağa sembolü veya ani yağmur işareti belirdiğinde mesaj şudur: "Geçici gerginlikten korkma; tıpkı yağmurun havayı temizlemesi gibi bu süreç de ferahlıkla bitecek."',
    shadowTest: 'Başkalarının gerginliğini kendi evine ve zihnine taşımak.'
  },
  {
    nagualAnimalTr: 'Güneş Şahini',
    natureSummary: 'Berrak Niyet, Ustalık ve Aydınlık Duruş',
    coreGift: 'Zorlukları aşmış olgun cesaret, hedefi net görme, dürüst liderlik ve çevresini aydınlatan karakter.',
    encounterMessage: 'Şahin veya parlak Güneş işareti belirdiğinde mesaj şudur: "Yeteneklerini saklama; dürüst ve açık niyetle ortaya koyduğun her iş karşılık bulacak."',
    shadowTest: 'Sonucun hemen bugün çıkması için sabırsızlanmak.'
  }
];

const MAYAN_13_TONES: Record<number, string> = {
  1: '1. Derece • Yeni Başlangıç Enerjisi',
  2: '2. Derece • Denge ve Uyum Enerjisi',
  3: '3. Derece • Hareket ve Canlılık Enerjisi',
  4: '4. Derece • Sağlam Temel ve Düzen Enerjisi',
  5: '5. Derece • Öz Güç ve Merkezlenme Enerjisi',
  6: '6. Derece • Doğal Akış ve İç Huzur Enerjisi',
  7: '7. Derece • Güçlü Sezgi ve İlham Enerjisi',
  8: '8. Derece • Adalet ve Bütünlük Enerjisi',
  9: '9. Derece • Sabır ve Büyük Hedef Enerjisi',
  10: '10. Derece • Hayata Geçirme ve Sonuç Enerjisi',
  11: '11. Derece • Yenilenme ve Özgürleşme Enerjisi',
  12: '12. Derece • Paylaşım ve İşbirliği Enerjisi',
  13: '13. Derece • Olgunluk ve Bilgelik Enerjisi'
};

const DIGIT_TO_CLASSICAL_PLANET: Record<number, ClassicalPlanetTR> = {
  1: 'Güneş',
  2: 'Ay',
  3: 'Jüpiter',
  4: 'Satürn',
  5: 'Merkür',
  6: 'Venüs',
  7: 'Ay',
  8: 'Satürn',
  9: 'Mars'
};

function gregorianToJdn(year: number, month: number, day: number): number {
  const a = Math.floor((14 - month) / 12);
  const y = year + 4800 - a;
  const m = month + 12 * a - 3;
  return (
    day +
    Math.floor((153 * m + 2) / 5) +
    365 * y +
    Math.floor(y / 4) -
    Math.floor(y / 100) +
    Math.floor(y / 400) -
    32045
  );
}

function computeVedicMoonYoni(year: number, month: number, day: number, birthTime?: string) {
  let hour = 12;
  let minute = 0;
  let hasExactTime = false;
  if (birthTime && /^\d{1,2}:\d{2}/.test(birthTime.trim())) {
    const [hStr, mStr] = birthTime.trim().split(':');
    const h = parseInt(hStr, 10);
    const m = parseInt(mStr, 10);
    if (!isNaN(h) && !isNaN(m)) {
      hour = h;
      minute = m;
      hasExactTime = true;
    }
  }

  const birthLocal = new Date(year, month - 1, day, hour, minute, 0);
  const t = MakeTime(birthLocal);
  const tropicalMoonLon = Ecliptic(GeoMoon(t)).elon;

  const yearsFromJ2000 =
    (birthLocal.getTime() - Date.UTC(2000, 0, 1, 12, 0, 0)) / (365.25 * 86400 * 1000);
  const ayanamsa = 23.853056 + yearsFromJ2000 * 0.01396971;
  const siderealMoonLon = ((tropicalMoonLon - ayanamsa) % 360 + 360) % 360;

  const nakSpan = 360 / 27;
  const nakIdx = Math.min(26, Math.max(0, Math.floor(siderealMoonLon / nakSpan)));

  const nak = VEDIC_27_NAKSHATRAS[nakIdx];
  const yoni = VEDIC_14_YONI_ANIMALS[nak.yoniKey];

  return {
    nakshatraNumber: nakIdx + 1,
    hasExactTime,
    yoni
  };
}

function computeTurkicOngun(year: number, month: number, day: number, birthTime?: string) {
  const isBeforeEquinox = month < 3 || (month === 3 && day < 21);
  const effectiveTurkicYear = isBeforeEquinox ? year - 1 : year;
  const yearIdx = (((effectiveTurkicYear - 4) % 12) + 12) % 12;
  const yearOngun = TURKIC_12_ONGUNS[yearIdx];

  let hourOngun: TurkicOngunEntry | null = null;
  if (birthTime && /^\d{1,2}:\d{2}/.test(birthTime.trim())) {
    const h = parseInt(birthTime.trim().split(':')[0], 10);
    if (!isNaN(h) && h >= 0 && h <= 23) {
      const hourIdx = Math.floor(((h + 1) % 24) / 2);
      hourOngun = TURKIC_12_ONGUNS[hourIdx];
    }
  }

  return {
    effectiveTurkicYear,
    isBeforeEquinox,
    yearOngun,
    hourOngun
  };
}

function computeMayanTzolkinNagual(year: number, month: number, day: number) {
  const jdn = gregorianToJdn(year, month, day);
  const diff = jdn - 584283;
  const tone = ((((diff + 3) % 13) + 13) % 13) + 1;
  const nawalIdx = (((diff + 19) % 20) + 20) % 20;
  const nawal = MAYAN_20_NAWALES[nawalIdx];

  return {
    tone,
    toneLabel: MAYAN_13_TONES[tone] || `${tone}. Derece`,
    nawal
  };
}

export function computeAncientHigherSelfReport(params: {
  year: number;
  month: number;
  day: number;
  birthTime?: string;
  birthDaySingle: number;
  lifePathSingle: number;
  chaldeanCompoundNum: number;
  chaldeanHourPlanet?: string;
}): AncientHigherSelfReport {
  const {
    year,
    month,
    day,
    birthTime,
    birthDaySingle,
    lifePathSingle,
    chaldeanCompoundNum,
    chaldeanHourPlanet
  } = params;

  const validClassical = (p?: string): ClassicalPlanetTR | null => {
    if (
      p === 'Güneş' ||
      p === 'Ay' ||
      p === 'Merkür' ||
      p === 'Venüs' ||
      p === 'Mars' ||
      p === 'Jüpiter' ||
      p === 'Satürn'
    ) {
      return p;
    }
    return null;
  };

  const birthDayPlanet = DIGIT_TO_CLASSICAL_PLANET[birthDaySingle] || 'Güneş';
  const pathPlanet = DIGIT_TO_CLASSICAL_PLANET[lifePathSingle] || 'Güneş';
  const primaryPlanet: ClassicalPlanetTR = validClassical(chaldeanHourPlanet) || birthDayPlanet;

  const primaryKamea = PLANETARY_KAMEA_CATALOG[primaryPlanet];
  const secondaryKamea = pathPlanet !== primaryPlanet ? PLANETARY_KAMEA_CATALOG[pathPlanet] : null;
  const pythagoreanEssence =
    PYTHAGOREAN_MONAD_CATALOG[lifePathSingle] || PYTHAGOREAN_MONAD_CATALOG[1];

  const vedic = computeVedicMoonYoni(year, month, day, birthTime);
  const turkic = computeTurkicOngun(year, month, day, birthTime);
  const mayan = computeMayanTzolkinNagual(year, month, day);

  const powerAnimals: AncientPowerAnimalItem[] = [
    {
      id: 'vedic-yoni',
      traditionBadge: '1. Doğum Anı Ay Konumunuzdan',
      systemTitle: 'Duygu ve İçgüdü Hayvanınız',
      animalName: vedic.yoni.animalTr,
      secondaryDetail: vedic.yoni.natureSummary,
      cosmicCoordinate: vedic.hasExactTime
        ? `${vedic.nakshatraNumber}. Ay Durağı`
        : `${vedic.nakshatraNumber}. Ay Durağı (Tam saatle netleşir)`,
      realmOrElement: 'Duygusal Tepki ve Doğal İçgüdü Alanı',
      color: '#F59E0B',
      coreGift: vedic.yoni.coreGift,
      whenYouEncounterIt: vedic.yoni.encounterMessage,
      shadowTest: vedic.yoni.shadowTest,
      sourceCitation: 'Hint (Vedik) Astronomisi 27 Ay Konağı Sistemi'
    },
    {
      id: 'turkic-ongun',
      traditionBadge: '2. Kadim Türk Takviminden',
      systemTitle: 'Yaşam Gücü ve Yol Hayvanınız',
      animalName: turkic.yearOngun.shortTrName,
      secondaryDetail: turkic.hourOngun
        ? `Yıl Rehberi: ${turkic.yearOngun.shortTrName} • Doğum Saati Eşlikçisi: ${turkic.hourOngun.shortTrName}`
        : turkic.isBeforeEquinox
          ? `${turkic.yearOngun.natureSummary} (21 Mart öncesi doğum)`
          : turkic.yearOngun.natureSummary,
      cosmicCoordinate: `${turkic.effectiveTurkicYear} Döngüsü`,
      realmOrElement: 'Hayat Mücadelesi ve Dış Dünya Duruşu',
      color: '#38BDF8',
      coreGift: turkic.hourOngun
        ? `${turkic.yearOngun.coreGift} Doğum saatinizden gelen eşlikçi hayvanınız (${turkic.hourOngun.shortTrName}) ise size şu desteği katar: ${turkic.hourOngun.coreGift}`
        : turkic.yearOngun.coreGift,
      whenYouEncounterIt: turkic.yearOngun.encounterMessage,
      shadowTest: turkic.yearOngun.shadowTest,
      sourceCitation: '12 Hayvanlı Kadim Türk Takvimi (21 Mart Bahar Ekinoksu Esaslı)'
    },
    {
      id: 'mayan-nagual',
      traditionBadge: '3. Maya Doğum Takviminden',
      systemTitle: 'Ruhsal İkiz Hayvanınız',
      animalName: mayan.nawal.nagualAnimalTr,
      secondaryDetail: mayan.nawal.natureSummary,
      cosmicCoordinate: mayan.toneLabel,
      realmOrElement: 'Yaratıcı Yetenek ve Ruhsal Rehberlik Alanı',
      color: '#10B981',
      coreGift: mayan.nawal.coreGift,
      whenYouEncounterIt: mayan.nawal.encounterMessage,
      shadowTest: mayan.nawal.shadowTest,
      sourceCitation: '260 Günlük Maya Kutsal Doğum Takvimi'
    },
    {
      id: 'hermetic-daimon',
      traditionBadge: `4. Koruyucu Gezegeninizden (${primaryPlanet})`,
      systemTitle: 'Günlük Hayattaki Elçi Hayvanlarınız',
      animalName: primaryKamea.primaryAnimals,
      secondaryDetail: primaryKamea.messengerRole,
      cosmicCoordinate: chaldeanHourPlanet
        ? `Doğum Saati Gezegeni: ${primaryPlanet}`
        : `Doğum Günü Gezegeni: ${primaryPlanet}`,
      realmOrElement: 'Rüya ve Eşzamanlı İşaret Elçileri',
      color: '#C084FC',
      coreGift: `Koruyucu gezegeniniz ${primaryPlanet} olduğu için, üst benliğiniz günlük hayatta dikkat çekmek veya size "doğru yoldasın" demek istediğinde en sık bu hayvan sembollerini karşınıza çıkarır.`,
      whenYouEncounterIt: primaryKamea.encounterSignMeaning,
      shadowTest: primaryKamea.shadowWarning,
      sourceCitation: 'Klasik 7 Gezegen Doğa Sembolizmi'
    }
  ];

  const sacredNumberSignatures: AncientHigherSelfReport['sacredNumberSignatures'] = [
    {
      code: `${primaryKamea.rowConstant}`,
      label: `Ana Koruyucu Sayınız (${primaryPlanet})`,
      subtitle: `Tamamlayıcı Güç Sayısı: ${primaryKamea.totalSum}`,
      meaningWhenSeen: `Gün içinde bir kapı numarasında, saatte, fişte, plakada veya sıra numarasında ${primaryKamea.rowConstant} (ya da ${primaryKamea.totalSum}) sayısı dikkat çekecek şekilde karşınıza çıktığında; o an aklınızdan geçen niyetin desteklendiğini ve ${primaryPlanet} enerjisiyle koruma altında olduğunuzu hatırlatır.`
    },
    {
      code: `${pythagoreanEssence.number}`,
      label: `Yaşam Dengesi Sayınız: ${pythagoreanEssence.archetypeTitle}`,
      subtitle: 'Doğum Tarihinizin Öz Rakamı',
      meaningWhenSeen: `${pythagoreanEssence.cosmicPrinciple} ${pythagoreanEssence.synchronicityMeaning}`
    },
    {
      code: secondaryKamea ? `${secondaryKamea.rowConstant}` : `${chaldeanCompoundNum}`,
      label: secondaryKamea
        ? `Yol Gösterici İkinci Sayınız (${pathPlanet})`
        : `İsim ve Kader Sayınız (${chaldeanCompoundNum})`,
      subtitle: secondaryKamea
        ? `Tamamlayıcı Sayısı: ${secondaryKamea.totalSum}`
        : `Doğum Günü Öz Rakamı: ${birthDaySingle}`,
      meaningWhenSeen: secondaryKamea
        ? `Hayat yolu gezegeniniz ${pathPlanet}’e ait olan ${secondaryKamea.rowConstant} sayısını sık görmeniz, günlük telaşların arasında asıl büyük hedefinizi unutmamanız için nazik bir işarettir.`
        : `${chaldeanCompoundNum} veya ${birthDaySingle} sayılarıyla üst üste karşılaşmanız, içsel niyetinizle dış dünyadaki akışın aynı hizaya geldiğini gösterir.`
    }
  ];

  return {
    higherSelfIdentity: {
      primaryPlanet,
      pathPlanet,
      daimonTitle: `${vedic.yoni.animalTr} • ${turkic.yearOngun.shortTrName} • ${mayan.nawal.nagualAnimalTr}`,
      philosophicalSummary:
        'Kadim geleneklere göre üst benliğiniz sizinle kelimelerle değil; doğaya, rüyalara ve günlük hayata serpiştirilmiş tanıdık işaretlerle konuşur. Aşağıdaki hayvanlar ve sayılar rastgele seçilmemiştir; doğrudan doğduğunuz gün ve saatteki gökyüzü konumlarından hesaplanmıştır.'
    },
    primaryKamea,
    secondaryKamea,
    pythagoreanEssence,
    sacredNumberSignatures,
    powerAnimals
  };
}

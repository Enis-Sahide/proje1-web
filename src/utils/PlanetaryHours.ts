import SunCalc from 'suncalc';

export interface PlanetaryHour {
  index: number;
  isDay: boolean;
  planet: string;
  startTime: Date;
  endTime: Date;
}

const PLANETS = ['Saturn', 'Jupiter', 'Mars', 'Sun', 'Venus', 'Mercury', 'Moon'];

// Day of week index (0 = Sunday) to Planet index in PLANETS array
const DAY_RULERS: Record<number, number> = {
  0: 3, // Sunday -> Sun
  1: 6, // Monday -> Moon
  2: 2, // Tuesday -> Mars
  3: 5, // Wednesday -> Mercury
  4: 1, // Thursday -> Jupiter
  5: 4, // Friday -> Venus
  6: 0, // Saturday -> Saturn
};

const PLANET_TR_NAMES: Record<string, string> = {
  'Saturn': 'Satürn',
  'Jupiter': 'Jüpiter',
  'Mars': 'Mars',
  'Sun': 'Güneş',
  'Venus': 'Venüs',
  'Mercury': 'Merkür',
  'Moon': 'Ay'
};

const PLANET_COLORS: Record<string, string> = {
  'Saturn': '#A9A9A9', // Silver/Grey
  'Jupiter': '#8A2BE2', // Purple
  'Mars': '#FF3B30', // Red
  'Sun': '#FFCC00', // Gold/Yellow
  'Venus': '#34C759', // Green
  'Mercury': '#32ADE6', // Blue/Cyan
  'Moon': '#E6E6FA' // Pale Silver/White
};

const PLANET_SYMBOLS: Record<string, string> = {
  'Saturn': '♄',
  'Jupiter': '♃',
  'Mars': '♂',
  'Sun': '☉',
  'Venus': '♀',
  'Mercury': '☿',
  'Moon': '☽'
};

export const getPlanetaryHours = (date: Date, lat: number, lon: number) => {
  const times = SunCalc.getTimes(date, lat, lon);
  let sunriseDate = times.sunrise;
  let sunsetDate = times.sunset;

  // If the given time is before sunrise, we are technically in the previous astrological day
  if (date < sunriseDate) {
    const prevDay = new Date(date.getTime() - 24 * 60 * 60 * 1000);
    const prevTimes = SunCalc.getTimes(prevDay, lat, lon);
    sunriseDate = prevTimes.sunrise;
    sunsetDate = prevTimes.sunset;
  }

  // Get the next sunrise for the night hours
  const nextDay = new Date(sunriseDate.getTime() + 24 * 60 * 60 * 1000);
  const nextTimes = SunCalc.getTimes(nextDay, lat, lon);
  const nextSunriseDate = nextTimes.sunrise;

  const dayLengthMs = sunsetDate.getTime() - sunriseDate.getTime();
  const nightLengthMs = nextSunriseDate.getTime() - sunsetDate.getTime();

  const dayHourMs = dayLengthMs / 12;
  const nightHourMs = nightLengthMs / 12;

  const localSunriseTime = sunriseDate.getTime() + (lon / 15) * 3600 * 1000;
  const dayOfWeek = new Date(localSunriseTime).getUTCDay();
  let currentPlanetIndex = DAY_RULERS[dayOfWeek];

  const hours: PlanetaryHour[] = [];

  for (let i = 0; i < 12; i++) {
    const startTime = new Date(sunriseDate.getTime() + i * dayHourMs);
    const endTime = new Date(sunriseDate.getTime() + (i + 1) * dayHourMs);
    hours.push({
      index: i + 1,
      isDay: true,
      planet: PLANETS[currentPlanetIndex],
      startTime,
      endTime
    });
    currentPlanetIndex = (currentPlanetIndex + 1) % 7;
  }

  for (let i = 0; i < 12; i++) {
    const startTime = new Date(sunsetDate.getTime() + i * nightHourMs);
    const endTime = new Date(sunsetDate.getTime() + (i + 1) * nightHourMs);
    hours.push({
      index: i + 1,
      isDay: false,
      planet: PLANETS[currentPlanetIndex],
      startTime,
      endTime
    });
    currentPlanetIndex = (currentPlanetIndex + 1) % 7;
  }

  return {
    sunrise: sunriseDate,
    sunset: sunsetDate,
    nextSunrise: nextSunriseDate,
    dayRuler: PLANETS[DAY_RULERS[dayOfWeek]],
    hours,
  };
};

export interface PlanetDayGuideline {
  name: string;
  classicalName: string;
  dayName: string;
  title: string;
  temperament: string;
  sect: 'Gündüz (Nehârî)' | 'Gece (Leylî)' | 'Müşterek (Değişken)';
  symbol: string;
  color: string;
  overview: string;
  do: string;
  avoid: string;
}

export interface PlanetHourGuideline {
  planet: string;
  name: string;
  classicalName: string;
  title: string;
  temperament: string;
  naturalSect: 'day' | 'night' | 'common';
  sectTitle: string;
  coreMeaning: string;
  dayMeaning: string;
  nightMeaning: string;
  bestFor: string;
  avoid: string;
}

export interface HourDayHarmony {
  tier: 'esref' | 'oz_odak' | 'uyumlu' | 'dengeli' | 'ihtiyat';
  badge: string;
  color: string;
  sectBadge: string;
  sectIsOptimal: boolean;
  summary: string;
}

export const PLANET_DAY_GUIDELINES: Record<string, PlanetDayGuideline> = {
  'Sun': {
    name: 'Güneş',
    classicalName: 'Şems',
    dayName: 'Pazar',
    title: 'Sultanü’l-Kevâkib • Öz, İrade ve İtibar',
    temperament: 'Sıcak & Kuru • Ateş • Gündüz (Nehârî)',
    sect: 'Gündüz (Nehârî)',
    symbol: '☉',
    color: '#FFCC00',
    overview: 'Kadim saatnâmelerde Pazar günü, gün doğumundaki ilk saati yöneten Şems’in (Güneş) hâkimiyetindedir. Yaşam gücü, görünürlük, liderlik, yüksek makamlar ve kalbî merkezlenme günüdür.',
    do: 'Üst düzey yöneticiler ve otorite figürleriyle görüşmek, liderlik üstlenmek, terfi/itibar adımları atmak, yaratıcı projeleri görünür kılmak, yaşam enerjisi ve özgüven çalışmaları yapmak.',
    avoid: 'Gizli saklı veya perde arkası işler yürütmek (Güneş gizli olanı açığa çıkarır), kibir ve ego çatışmasına girmek, pasif ve kararsız kalmak.'
  },
  'Moon': {
    name: 'Ay',
    classicalName: 'Kamer',
    dayName: 'Pazartesi',
    title: 'Dünya Feleğinin Aynası • Akış, Sezgi ve Halk',
    temperament: 'Soğuk & Nemli • Su • Gece (Leylî)',
    sect: 'Gece (Leylî)',
    symbol: '☽',
    color: '#E6E6FA',
    overview: 'Pazartesi günü, gök katlarının yeryüzüne en yakın elçisi olan Kamer’in (Ay) yönetimindedir. Duygusal hafıza, ev-aile düzeni, halkla ilişkiler, yolculuklar ve sezgisel akış hızlanır.',
    do: 'Aile, ev, yuva ve beslenme düzeniyle ilgilenmek, halkla ilişkiler ve topluluk işleri yürütmek, seyahate çıkmak, sıvılar/denizle ilgili işler, rüya, sezgi ve bilinçaltı arınma çalışmaları yapmak.',
    avoid: 'Değişmesi istenmeyen çok uzun vadeli katı taahhütlere veya ağır gayrimenkul borçlarına girmek (Ay doğası gereği koşulları hızla değiştirir ve dönüştürür).'
  },
  'Mars': {
    name: 'Mars',
    classicalName: 'Merih',
    dayName: 'Salı',
    title: 'Nahs-ı Asgar • İrade, Cesaret ve Keskin Eylem',
    temperament: 'Sıcak & Kuru (Yakıcı) • Ateş • Gece (Leylî)',
    sect: 'Gece (Leylî)',
    symbol: '♂',
    color: '#FF3B30',
    overview: 'Salı günü, kadim kaynaklarda Merih (Mars) tarafından yönetilir. Hareketsiz kalan işleri yarmak, fiziksel güç, teknik müdahale, rekabet ve cesaret gerektiren adımlar için yüksek yakıt sağlar.',
    do: 'Fiziksel efor, spor, teknik/mekanik ve metal-ateş işleri, cerrahi veya tıbbi müdahaleler, hak savunmak, ertelenmiş zorlu engelleri kararlılıkla aşmak.',
    avoid: 'Nikâh kıymak, ilk romantik buluşma, hassas barış/uzlaşma görüşmeleri veya yumuşak diplomasi gerektiren ortaklıklar başlatmak (öfke ve münakaşayı tetikleyebilir).'
  },
  'Mercury': {
    name: 'Merkür',
    classicalName: 'Utarid',
    dayName: 'Çarşamba',
    title: 'Kâtib-i Felek • Akıl, Sözleşme ve Ticaret',
    temperament: 'Müşterek (Uyum Sağlayan) • Hava/Toprak • Değişken',
    sect: 'Müşterek (Değişken)',
    symbol: '☿',
    color: '#32ADE6',
    overview: 'Çarşamba günü, göğün kâtibi Utarid’in (Merkür) yönetimindedir. Zihinsel çeviklik, hesap-kitap, yazışma, ticaret, eğitim, dil ve teknik analiz gücü hafta içindeki en işlek seviyesine ulaşır.',
    do: 'Sözleşme imzalamak, ticari alım-satım ve pazarlık yapmak, eğitim/sınav/araştırma başlatmak, yazılım, muhasebe, yayıncılık, sunum ve kısa yolculuklar planlamak.',
    avoid: 'Detayları okumadan üstünkörü onay vermek, dedikodu veya aşırı zihinsel dağınıklığa kapılmak, salt duygusal empati beklenen konuşmaları kuru mantıkla yürütmek.'
  },
  'Jupiter': {
    name: 'Jüpiter',
    classicalName: 'Müşteri',
    dayName: 'Perşembe',
    title: 'Sa’d-ı Ekber (Büyük İyicil) • Bereket, Hukuk ve Hikmet',
    temperament: 'Sıcak & Nemli (Mutedil) • Hava/Ateş • Gündüz (Nehârî)',
    sect: 'Gündüz (Nehârî)',
    symbol: '♃',
    color: '#8A2BE2',
    overview: 'Perşembe günü, kadim ilm-i nücûmda "Sa’d-ı Ekber" (En Büyük İyicil / Saadet Yıldızı) unvanını taşıyan Müşteri’nin (Jüpiter) günüdür. Maddi-manevi genişleme, adalet, yüksek ilim ve meşru kazanç kapılarını destekler.',
    do: 'Şirket/iş açılışı, finansal yatırım, banka ve ortaklık adımları, hukuki başvurular, akademik ve felsefi çalışmalar, hayır/bağış işleri, bilge ve rehber kişilerden danışmanlık almak.',
    avoid: 'Küçülme veya kısıtlama hedeflenen işlere (örneğin sıkı diyete) başlamak — Jüpiter büyütücü olduğu için genişletir; ayrıca aşırı iyimserlikle bütçe sınırlarını aşmak.'
  },
  'Venus': {
    name: 'Venüs',
    classicalName: 'Zühre',
    dayName: 'Cuma',
    title: 'Sa’d-ı Asgar (Küçük İyicil) • Muhabbet, Sanat ve Uyum',
    temperament: 'Soğuk & Nemli (Lâtif) • Toprak/Su • Gece (Leylî)',
    sect: 'Gece (Leylî)',
    symbol: '♀',
    color: '#34C759',
    overview: 'Cuma günü, cemal, zarafet ve uyum yıldızı Zühre’nin (Venüs) hâkimiyetindedir. Kalpleri yumuşatmak, barış tesis etmek, estetik, sanat ve sosyal birliktelikler için haftanın en lâtif günüdür.',
    do: 'İlk randevu, söz/nişan/nikâh, kırgınlıkları giderip barışmak, sanat, müzik ve tasarım üretimi, estetik/kişisel bakım, davet vermek, hediyeleşmek ve diplomatik uzlaşı sağlamak.',
    avoid: 'Sert hesaplaşmalar, ayrılık konuşmaları, ağır ve yıpratıcı fiziksel angaryalar veya katı disiplin dayatmaları (Venüs konfor ve gönül rızasıyla çalışır).'
  },
  'Saturn': {
    name: 'Satürn',
    classicalName: 'Zühal',
    dayName: 'Cumartesi',
    title: 'Nahs-ı Ekber • Yapı, Sabır, Toprak ve Sınır',
    temperament: 'Soğuk & Kuru • Toprak • Gündüz (Nehârî)',
    sect: 'Gündüz (Nehârî)',
    symbol: '♄',
    color: '#A9A9A9',
    overview: 'Cumartesi günü, yedi klasik feleğin en dış ve en ağır küresi olan Zühal’in (Satürn) yönetimindedir. Zamanı yavaşlatır ancak kalıcılaştırır; ciddiyet, sabır, toprak ve yapı kurma enerjisi taşır.',
    do: 'Uzun vadeli strateji ve sistem kurmak, gayrimenkul/arsa/tarım/inşaat işleri, arşivleme, temizlik, sadeleşme, borç kapatma, yarım kalan zor görevleri bitirme ve yalnız tefekkür.',
    avoid: 'Hızlı kazanç beklenen ticari riskler, borç/kredi istemek (kısıtlama getirir), neşeli kutlama ve nikâh merasimleri, aceleci ve sabırsız girişimler.'
  }
};

export const PLANET_HOUR_GUIDELINES: Record<string, PlanetHourGuideline> = {
  'Sun': {
    planet: 'Sun',
    name: 'Güneş',
    classicalName: 'Şems',
    title: 'Sultanü’l-Kevâkib • Görünürlük ve Otorite Saati',
    temperament: 'Sıcak & Kuru • Gündüz (Nehârî) Gezegeni',
    naturalSect: 'day',
    sectTitle: 'Gündüz Tarafı (Nehârî)',
    coreMeaning: 'Resmî makamlar, yöneticilerle görüşme, itibar, liderlik, sahneye çıkma ve net irade beyanı vaktidir. Yapılan işi görünür kılar.',
    dayMeaning: 'Güneş kendi doğal gündüz (nehârî) iklimindedir ve tam güçle parlar. Devlet daireleri, üst yönetim görüşmeleri, terfi talebi, önemli sunumlar ve kamuya açık başlangıçlar için en açık ve tesirli vakittir.',
    nightMeaning: 'Ufuk altında olduğu için dışsal gösterişten ziyade içsel liderlik, ertesi günün stratejik kararlarını netleştirme, itibar planlaması, kalbî tefekkür ve yaşam enerjisini toplama yönüyle çalışır.',
    bestFor: 'Yönetici/otorite randevuları, resmi başvurular, sunum ve lansman, liderlik kararları, özgüven ve şifa pratikleri.',
    avoid: 'Gizli kalması gereken girişimler, üstlerle ego mücadelesi, tevazu gerektiren hassas özür konuşmaları.'
  },
  'Moon': {
    planet: 'Moon',
    name: 'Ay',
    classicalName: 'Kamer',
    title: 'Kamer • Akış, Halk, Yolculuk ve Sezgi Saati',
    temperament: 'Soğuk & Nemli • Gece (Leylî) Gezegeni',
    naturalSect: 'night',
    sectTitle: 'Gece Tarafı (Leylî)',
    coreMeaning: 'Yolculuk, taşınma, halkla temas, müşteri trafiği, ev-aile işleri, beslenme ve duygusal iletişim vaktidir. Durağan değil akışkan sonuç üretir.',
    dayMeaning: 'Gündüz Kamer saati; günlük alışveriş, müşteri ve halkla ilişkiler, kısa yolculuklar, taşınma, ev içi düzenlemeler ve hızlı değişen gündelik işleri pratikçe çözmek için canlı bir akış verir.',
    nightMeaning: 'Ay kendi doğal gece (leylî) tahtındadır; sezgisel derinliği zirveye çıkar. Aile içi samimi sohbetler, duygusal şifa, rüya/meditasyon çalışmaları, ilham gerektiren okumalar ve içsel rehberlik için en berrak vakittir.',
    bestFor: 'Yola çıkmak, aile ve ev konuları, halkla/müşterilerle buluşmak, bakım-beslenme, meditasyon ve rüya niyeti.',
    avoid: 'Yıllarca hiç değişmemesi gereken katı sözleşmeler, duygusal dalgalanmayla verilen ani ayrılık veya istifa kararları.'
  },
  'Mars': {
    planet: 'Mars',
    name: 'Mars',
    classicalName: 'Merih',
    title: 'Merih (Nahs-ı Asgar) • Mücadele, Teknik ve Cesaret Saati',
    temperament: 'Sıcak & Kuru • Gece (Leylî) Tarafında Dengelenir',
    naturalSect: 'night',
    sectTitle: 'Gece Tarafı (Leylî)',
    coreMeaning: 'Yüksek efor, teknik/mekanik müdahale, cerrahi/diş/tıbbi işlem, spor, savunma ve tıkanmış bir engeli kararlılıkla kesip atma vaktidir.',
    dayMeaning: 'Batlamyus ve Bîrûnî’nin Hayz kuralına göre aşırı sıcak olan Merih, gündüz sıcağında çok daha yakıcı, sabırsız ve çatışmaya açık çalışır. Fiziksel antrenman, teknik onarım ve hızlı icraat için güçlüdür; ancak trafikte, toplantıda ve ikili ilişkilerde öfkeye karşı ekstra dikkat ister.',
    nightMeaning: 'Gece serinliği ve nemi Merih’in yakıcı ateşini dengeler (kendi hayzındadır). Dürtüsel öfke yerine stratejik odak, disiplinli çalışma, kriz yönetimi, nöbet/güvenlik ve kararlı irade çalışmaları için çok daha kontrollü güç verir.',
    bestFor: 'Spor ve fiziksel güç işleri, teknik/tamirat/metal işleri, cerrahi ve tıbbi müdahaleler, zorlu bir işi bitirme cesareti.',
    avoid: 'Barışma konuşması, evlilik/ortaklık teklifi, hassas müzakereler, öfkeyle mesaj göndermek veya riskli finansal kumar.'
  },
  'Mercury': {
    planet: 'Mercury',
    name: 'Merkür',
    classicalName: 'Utarid',
    title: 'Utarid (Kâtib-i Felek) • İlim, İmza ve Ticaret Saati',
    temperament: 'Müşterek (Değişken) • Gündüz ve Geceye Uyum Sağlar',
    naturalSect: 'common',
    sectTitle: 'Müşterek (Her İki Vakit)',
    coreMeaning: 'Yazışma, sözleşme, alım-satım, muhasebe, yazılım, eğitim, sınav, danışmanlık ve her türlü iletişim/evrak işi için en işlek saattir.',
    dayMeaning: 'Gündüz ışığında dışa dönük ve hızlı çalışır: Noter, banka ve sözleşme imzaları, ticari pazarlıklar, müşteri görüşmeleri, resmi evrak teslimi, ders anlatımı ve kargo/ulaşım trafiği için idealdir.',
    nightMeaning: 'Gece sessizliğinde içe dönük analitik dehaya bürünür: Kitap okuma, makale/içerik yazma, kodlama, muhasebe ve veri analizi, sınav hazırlığı ve karmaşık bir problemi çözmek için zihni berraklaştırır.',
    bestFor: 'İmza ve sözleşmeler, ticari alım-satım, eğitim ve sınavlar, yazılım/teknoloji, e-posta, sunum ve araştırma.',
    avoid: 'Evrak maddelerini okumadan acele onaylamak, aynı anda çok fazla işe dağılmak, dedikodu ve sivri dilli eleştiri.'
  },
  'Jupiter': {
    planet: 'Jupiter',
    name: 'Jüpiter',
    classicalName: 'Müşteri',
    title: 'Müşteri (Sa’d-ı Ekber) • Bolluk, Adalet ve Eşref Saati',
    temperament: 'Sıcak & Nemli • Gündüz (Nehârî) Gezegeni',
    naturalSect: 'day',
    sectTitle: 'Gündüz Tarafı (Nehârî)',
    coreMeaning: 'Kadim saatnâmelerin bir numaralı "Eşref Saati" yöneticisidir. Finansal adımlar, hukuk, büyüyen projeler, önemli randevular ve hayırlı başlangıçları korur ve bereketlendirir.',
    dayMeaning: 'Müşteri kendi doğal gündüz (nehârî) ikliminde en cömert ve pürüzsüz halindedir. İş kurma, yatırım, kredi/finans görüşmesi, mahkeme ve hukuki başvuru, akademik görüşme ve üst düzey destek istemek için birinci sınıf eşref vaktidir.',
    nightMeaning: 'Gece Müşteri saati; manevi ferahlık, dua ve şükür, yüksek felsefe/ilim okumaları, aile büyükleriyle hayırlı istişareler, uzun vadeli vizyon kurma ve iyilik/yardım niyetleri için derin bir huzur ve bereket taşır.',
    bestFor: 'Finansal yatırım ve ticaret, hukuki işler, önemli iş/kariyer randevuları, eğitim, danışmanlık alma ve hayırlı açılışlar.',
    avoid: 'Savurganlık, aşırı özgüvenle detayı ihmal etmek, diyete veya küçülme odaklı kısıtlamalara başlamak.'
  },
  'Venus': {
    planet: 'Venus',
    name: 'Venüs',
    classicalName: 'Zühre',
    title: 'Zühre (Sa’d-ı Asgar) • Uyum, Muhabbet ve Estetik Saati',
    temperament: 'Soğuk & Nemli • Gece (Leylî) Gezegeni',
    naturalSect: 'night',
    sectTitle: 'Gece Tarafı (Leylî)',
    coreMeaning: 'İkinci büyük eşref yöneticisidir. İlişkiler, barışma, nikâh, estetik/bakım, sanat, sosyal kabul ve gönül alma işlerinde kapıları yumuşaklıkla açar.',
    dayMeaning: 'Gündüz Zühre saati; sosyal ilişkilerde sempati, diplomatik uzlaşma, kişisel bakım/estetik/giyim alışverişi, tasarım ve sanat çalışmaları ile gergin ortamları yumuşatmak için zarif bir uyum üretir.',
    nightMeaning: 'Zühre kendi doğal gece (leylî) ikliminde en manyetik ve kalbî gücüne ulaşır. Romantik buluşmalar, eşler arası muhabbet, kırgınlıkları onarma, müzik/sanat ilhamı, davetler ve huzurlu dinlenme için müstesna bir eşref vaktidir.',
    bestFor: 'Romantik randevu, söz/nikâh, küslerle barışma, estetik ve kişisel bakım, sanat/tasarım, hediyeleşme ve sosyal davet.',
    avoid: 'Sert disiplin ve çatışma gerektiren tahsilat/hesaplaşma işleri, ağır fiziksel angarya, üşengeçliğe kapılmak.'
  },
  'Saturn': {
    planet: 'Saturn',
    name: 'Satürn',
    classicalName: 'Zühal',
    title: 'Zühal (Nahs-ı Ekber) • Disiplin, Yapı ve Sabır Saati',
    temperament: 'Soğuk & Kuru • Gündüz (Nehârî) Tarafında Dengelenir',
    naturalSect: 'day',
    sectTitle: 'Gündüz Tarafı (Nehârî)',
    coreMeaning: 'Hızlı ve kolay sonuç vermez; ancak sabır, ciddiyet, kural, toprak/gayrimenkul ve kalıcı temel gerektiren işleri sağlamlaştırır.',
    dayMeaning: 'Hayz öğretisine göre aşırı soğuk olan Zühal, gündüzün ısısı ve ışığıyla dengelenir. Arsa/emlak/inşaat incelemesi, kurumsal denetim, arşiv ve düzen kurma, yaşlı/tecrübeli kişilerle ciddi istişare ve yarım kalmış ağır görevleri tamamlamak için yapıcıdır.',
    nightMeaning: 'Gece soğuğu Zühal’in soğuk-kuru tabiatını katladığı için kadim saatnâmelerde yeni dışsal başlangıçlar, yolculuk veya neşeli işler için en ağır ve geciktirici vakit sayılır. Buna karşılık inziva, nefis muhasebesi, sadeleşme, derin araştırma ve sınır çizmek için çok güçlüdür.',
    bestFor: 'Gayrimenkul/toprak/inşaat planı, uzun vadeli disiplin, arşiv ve temizlik, borç yapılandırma, derin tefekkür.',
    avoid: 'Yeni ortaklık/dükkan açılışı, nikâh ve kutlama, borç/kredi talebi, hızlı sonuç beklenen başvurular.'
  }
};

const PLANET_FRIENDSHIPS: Record<string, { friends: string[]; caution: string[] }> = {
  Sun: { friends: ['Jupiter', 'Mercury'], caution: ['Saturn'] },
  Moon: { friends: ['Jupiter', 'Venus', 'Mercury'], caution: ['Mars', 'Saturn'] },
  Mars: { friends: ['Venus', 'Sun', 'Jupiter'], caution: ['Saturn', 'Moon', 'Mercury'] },
  Mercury: { friends: ['Sun', 'Venus', 'Saturn', 'Moon'], caution: ['Mars'] },
  Jupiter: { friends: ['Sun', 'Moon', 'Venus', 'Saturn'], caution: [] },
  Venus: { friends: ['Jupiter', 'Moon', 'Mercury', 'Mars'], caution: ['Saturn'] },
  Saturn: { friends: ['Mercury', 'Jupiter'], caution: ['Mars', 'Venus', 'Sun', 'Moon'] },
};

export const getHourDayHarmony = (dayPlanet: string, hourPlanet: string, isDay: boolean): HourDayHarmony => {
  const dayInfo = PLANET_DAY_GUIDELINES[dayPlanet];
  const hourInfo = PLANET_HOUR_GUIDELINES[hourPlanet];
  const dayName = dayInfo ? `${dayInfo.dayName} (${dayInfo.name})` : dayPlanet;
  const hourName = hourInfo ? `${hourInfo.name} (${hourInfo.classicalName})` : hourPlanet;

  // Sect evaluation (Hayz / Gündüz-Gece uyumu)
  let sectBadge = '';
  let sectIsOptimal = true;
  if (hourPlanet === 'Mercury') {
    sectBadge = isDay ? 'Müşterek • Gündüz Dışsal & Ticari Akış' : 'Müşterek • Gece Derin Analiz & Tefekkür';
    sectIsOptimal = true;
  } else if (hourPlanet === 'Sun' || hourPlanet === 'Jupiter') {
    sectBadge = isDay ? 'Gündüz Hayzında (Tam Güçte)' : 'Gece Vaktinde (İçsel & Planlayıcı)';
    sectIsOptimal = isDay;
  } else if (hourPlanet === 'Saturn') {
    sectBadge = isDay ? 'Gündüz Hayzında (Sıcakla Dengelenmiş Yapı)' : 'Gece Vaktinde (Ağırlaşan Soğuk Mizaç)';
    sectIsOptimal = isDay;
  } else if (hourPlanet === 'Moon' || hourPlanet === 'Venus') {
    sectBadge = !isDay ? 'Gece Hayzında (Tam Doğal Gücünde)' : 'Gündüz Vaktinde (Sosyal & Görünür Akış)';
    sectIsOptimal = !isDay;
  } else if (hourPlanet === 'Mars') {
    sectBadge = !isDay ? 'Gece Hayzında (Serinlikle Dengelenmiş Güç)' : 'Gündüz Sıcağında (Keskin & Fevriliğe Açık)';
    sectIsOptimal = !isDay;
  }

  // Day Ruler x Hour Ruler evaluation
  const isBenefic = hourPlanet === 'Jupiter' || hourPlanet === 'Venus' || hourPlanet === 'Sun' || hourPlanet === 'Mercury' || hourPlanet === 'Moon';

  if (dayPlanet === hourPlanet) {
    if (hourPlanet === 'Jupiter' || hourPlanet === 'Venus' || hourPlanet === 'Sun') {
      return {
        tier: 'esref',
        badge: '✦ Tam Eşref Vakti (Gün × Saat Öz Birliği)',
        color: '#10B981',
        sectBadge,
        sectIsOptimal,
        summary: `${dayName} gününde ${hourName} saati: Gün yöneticisi ile saat yöneticisi birebir aynı olduğu için gezegenin iyicil hükmü %100 saf ve engelsiz çalışır.`,
      };
    }
    if (hourPlanet === 'Mercury' || hourPlanet === 'Moon') {
      return {
        tier: 'esref',
        badge: '✦ Öz Vakit & Akıcı Eşref',
        color: '#38BDF8',
        sectBadge,
        sectIsOptimal,
        summary: `${dayName} gününde ${hourName} saati: Günün ana frekansıyla saat yöneticisi birleştiği için iletişim, akış ve niyetler en doğal hızında sonuç verir.`,
      };
    }
    return {
      tier: 'oz_odak',
      badge: '◈ Saf Odak Vakti (Gün × Saat Birliği)',
      color: '#F59E0B',
      sectBadge,
      sectIsOptimal,
      summary: `${dayName} gününde ${hourName} saati: Gezegen kendi gününde saf gücündedir; yumuşak/neşeli işler yerine doğrudan bu gezegenin uzmanlık alanı (disiplin, teknik müdahale veya sınır çizme) için kullanılmalıdır.`,
    };
  }

  // Special classical pair: Sa'deyn (Jupiter + Venus)
  if ((dayPlanet === 'Jupiter' && hourPlanet === 'Venus') || (dayPlanet === 'Venus' && hourPlanet === 'Jupiter')) {
    return {
      tier: 'esref',
      badge: '✦ Sa’deyn Eşrefi (İki İyicil Buluşması)',
      color: '#10B981',
      sectBadge,
      sectIsOptimal,
      summary: `${dayName} gününde ${hourName} saati: Kadim kaynaklarda "Sa’deyn" (Büyük ve Küçük İyicil) birleşimi sayılır; randevu, uzlaşma, finans ve hayırlı başlangıçlar için en parlak vakitlerdendir.`,
    };
  }

  // Special classical pair: Nahseyn (Saturn + Mars)
  if ((dayPlanet === 'Saturn' && hourPlanet === 'Mars') || (dayPlanet === 'Mars' && hourPlanet === 'Saturn')) {
    return {
      tier: 'ihtiyat',
      badge: '⚠ Nahseyn • Yüksek İhtiyat Vakti',
      color: '#F43F5E',
      sectBadge,
      sectIsOptimal,
      summary: `${dayName} gününde ${hourName} saati: Kadim saatnâmelerde iki sert mizacın (ateş ile buzun) karşılaşması sayılır. Yeni sözleşme, kritik randevu veya tartışmalı görüşmeler için önerilmez; yarım işleri sessizce tamamlamak için kullanılır.`,
    };
  }

  const rel = PLANET_FRIENDSHIPS[dayPlanet];
  if (rel?.caution.includes(hourPlanet)) {
    return {
      tier: 'ihtiyat',
      badge: '⚠ Zıt Mizaç • İhtiyat Vakti',
      color: '#FB7185',
      sectBadge,
      sectIsOptimal,
      summary: `${dayName} gününün doğası ile ${hourName} saatinin tabiatı zıt kutuplardadır. Acele karar ve gerilimden kaçınıp saatin kendi kurallarına uygun, kontrollü adımlar atılmalıdır.`,
    };
  }

  if (rel?.friends.includes(hourPlanet)) {
    return {
      tier: isBenefic && (dayPlanet === 'Jupiter' || dayPlanet === 'Venus' || dayPlanet === 'Sun') ? 'esref' : 'uyumlu',
      badge:
        (hourPlanet === 'Jupiter' || hourPlanet === 'Venus') && (dayPlanet === 'Sun' || dayPlanet === 'Moon')
          ? '✦ Dost Eşref Vakti'
          : '✓ Dost & Destekleyici İmtizaç',
      color: '#34D399',
      sectBadge,
      sectIsOptimal,
      summary: `${dayName} yöneticisi ile ${hourName} saati kadim dostluk (muvafakat) içindedir; bu saatin desteklediği girişimler günün genel akışından güçlü arka rüzgâr alır.`,
    };
  }

  return {
    tier: 'dengeli',
    badge: '○ Dengeli / Nötr İmtizaç',
    color: '#E5C158',
    sectBadge,
    sectIsOptimal,
    summary: `${dayName} gününde ${hourName} saati dengeli çalışır; yapılacak işin niteliği doğrudan bu saatin gündüz/gece rehberine uygun seçildiğinde verimli sonuç üretir.`,
  };
};

export const getPlanetInfo = (planet: string) => {
  const hourGuide = PLANET_HOUR_GUIDELINES[planet];
  return {
    name: PLANET_TR_NAMES[planet] || planet,
    classicalName: hourGuide?.classicalName || '',
    title: hourGuide?.title || '',
    temperament: hourGuide?.temperament || '',
    color: PLANET_COLORS[planet] || '#FFFFFF',
    symbol: PLANET_SYMBOLS[planet] || '?',
    description: hourGuide?.coreMeaning || ''
  };
};

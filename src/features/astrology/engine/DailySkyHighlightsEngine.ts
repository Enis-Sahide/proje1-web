import moment from 'moment-timezone';
import { Body, Ecliptic, GeoMoon, GeoVector, MakeTime } from 'astronomy-engine';

export type SkyDayCategory = 'FAVORABLE' | 'VIBRATION' | 'CAUTION' | 'NORMAL';

export interface SkyHighlightBullet {
  kind: 'STATION' | 'INGRESS' | 'LUNATION' | 'ASPECT' | 'VOC' | 'RETRO_LIST';
  icon: string;
  label: string;
  detail: string;
  tone: 'emerald' | 'purple' | 'rose' | 'amber' | 'sky';
}

export interface SkyVibrationGuide {
  triggerLabel: string;
  highVibration: string;
  lowVibration: string;
}

export interface DailySkyHighlightsReport {
  dateStr: string;
  dayShortTr: string; // "14 Aralık"
  dayFullTr: string; // "14 Aralık Pazartesi"
  weekdayTr: string; // "Pazartesi"
  category: SkyDayCategory;
  categoryBadge: string;
  categoryShortBadge: string;
  score: number; // 1.0 .. 10.0
  moonSignTr: string;
  moonDignityNote: string | null;
  moonIngressText: string | null;
  voidOfCourseText: string | null;
  wakingVocHours: number;
  activeRetrogrades: string[];
  stationsToday: Array<{
    planet: string;
    sign: string;
    direction: 'DIRECT' | 'RETROGRADE';
    timeStr: string;
    summary: string;
  }>;
  planetIngressesToday: Array<{
    planet: string;
    toSign: string;
    timeStr: string;
    specialLabel?: string;
    summary: string;
  }>;
  primaryTag: string; // Kısa özet satırı (1. slayt ve rozet için, örn. "Güneş △ Jüpiter Tam Pik • Ay Koç")
  bottomAstroLine: string; // Kart alt şeridi (saatli teknik gökyüzü kanıtı)
  eventSummary: string; // Tekrarsız, o günün gerçek gökyüzü olayı (1-2 net cümle)
  keyActionLine: string; // Destekleyici / Dikkat günleri için net eylem anahtarı
  timingLine: string; // Saat aralığı / Ay boşlukta / verimli pencere notu
  vibrationGuide: SkyVibrationGuide | null; // Titreşime göre (veya üst oktav kareli) günler için çift kutup pusulası
  bullets: SkyHighlightBullet[]; // Anlık Gökyüzü "Derli Toplu Önemli Noktalar" kutusu için maddeler
}

const ZODIAC_TR = [
  'Koç',
  'Boğa',
  'İkizler',
  'Yengeç',
  'Aslan',
  'Başak',
  'Terazi',
  'Akrep',
  'Yay',
  'Oğlak',
  'Kova',
  'Balık',
] as const;

const MONTHS_TR = [
  'Ocak',
  'Şubat',
  'Mart',
  'Nisan',
  'Mayıs',
  'Haziran',
  'Temmuz',
  'Ağustos',
  'Eylül',
  'Ekim',
  'Kasım',
  'Aralık',
] as const;

const WEEKDAYS_TR = [
  'Pazar',
  'Pazartesi',
  'Salı',
  'Çarşamba',
  'Perşembe',
  'Cuma',
  'Cumartesi',
] as const;

const TRACKED_PLANETS: Array<{ name: string; body: Body; isFast: boolean; isOuter: boolean }> = [
  { name: 'Güneş', body: Body.Sun, isFast: true, isOuter: false },
  { name: 'Merkür', body: Body.Mercury, isFast: true, isOuter: false },
  { name: 'Venüs', body: Body.Venus, isFast: true, isOuter: false },
  { name: 'Mars', body: Body.Mars, isFast: true, isOuter: false },
  { name: 'Jüpiter', body: Body.Jupiter, isFast: false, isOuter: false },
  { name: 'Satürn', body: Body.Saturn, isFast: false, isOuter: false },
  { name: 'Uranüs', body: Body.Uranus, isFast: false, isOuter: true },
  { name: 'Neptün', body: Body.Neptune, isFast: false, isOuter: true },
  { name: 'Plüton', body: Body.Pluto, isFast: false, isOuter: true },
];

const MAJOR_ASPECTS: Array<{
  name: 'Kavuşum' | 'Sekstil' | 'Kare' | 'Üçgen' | 'Karşıt';
  symbol: string;
  angle: number;
}> = [
  { name: 'Kavuşum', symbol: '☌', angle: 0 },
  { name: 'Sekstil', symbol: '✱', angle: 60 },
  { name: 'Kare', symbol: '□', angle: 90 },
  { name: 'Üçgen', symbol: '△', angle: 120 },
  { name: 'Karşıt', symbol: '☍', angle: 180 },
];

function norm360(deg: number): number {
  const r = deg % 360;
  return r < 0 ? r + 360 : r;
}

function signedAngleDiff(diffDeg: number, targetDeg: number): number {
  let d = (diffDeg - targetDeg) % 360;
  if (d < -180) d += 360;
  if (d > 180) d -= 360;
  return d;
}

function shortestAbsDiff(lon1: number, lon2: number): number {
  const d = Math.abs(norm360(lon1) - norm360(lon2)) % 360;
  return d > 180 ? 360 - d : d;
}

function getBodyLonMs(body: Body | 'Moon', utcMs: number): number {
  const t = MakeTime(new Date(utcMs));
  if (body === 'Moon') {
    return norm360(Ecliptic(GeoMoon(t)).elon);
  }
  return norm360(Ecliptic(GeoVector(body, t, true)).elon);
}

function getPlanetSpeedDegPerDay(body: Body, utcMs: number): number {
  const spanHours = 4;
  const l1 = getBodyLonMs(body, utcMs - spanHours * 3600000);
  const l2 = getBodyLonMs(body, utcMs + spanHours * 3600000);
  let d = l2 - l1;
  if (d > 180) d -= 360;
  if (d < -180) d += 360;
  return d * (24 / (2 * spanHours));
}

function formatLocalHM(utcMs: number, tz: string): string {
  return moment(Math.round(utcMs / 60000) * 60000)
    .tz(tz)
    .format('HH:mm');
}

function formatLocalHMWithAtTr(utcMs: number, tz: string): string {
  const hm = formatLocalHM(utcMs, tz);
  const [hStr, mStr] = hm.split(':');
  const h = Number(hStr) || 0;
  const m = Number(mStr) || 0;
  const numSuffix = (n: number): string => {
    const unitMap: Record<number, string> = {
      1: "'de",
      2: "'de",
      3: "'te",
      4: "'te",
      5: "'te",
      6: "'da",
      7: "'de",
      8: "'de",
      9: "'da",
    };
    if (n === 0) return "'da";
    const u = n % 10;
    if (u !== 0) return unitMap[u] || "'de";
    const tensMap: Record<number, string> = {
      10: "'da",
      20: "'de",
      30: "'da",
      40: "'ta",
      50: "'de",
    };
    return tensMap[n] || "'da";
  };
  return `${hm}${m === 0 ? numSuffix(h) : numSuffix(m)}`;
}

function refineExactAspectMs(
  bodyA: Body | 'Moon',
  bodyB: Body,
  targetDeg: number,
  loMs: number,
  hiMs: number,
  eLo: number
): number {
  let lo = loMs;
  let hi = hiMs;
  for (let it = 0; it < 10; it++) {
    const mid = 0.5 * (lo + hi);
    const em = signedAngleDiff(getBodyLonMs(bodyA, mid) - getBodyLonMs(bodyB, mid), targetDeg);
    if ((eLo <= 0 && em <= 0) || (eLo >= 0 && em >= 0)) {
      lo = mid;
    } else {
      hi = mid;
    }
  }
  return Math.round(0.5 * (lo + hi));
}

function refineExactIngressMs(
  body: Body | 'Moon',
  fromSignIdx: number,
  loMs: number,
  hiMs: number
): number {
  let lo = loMs;
  let hi = hiMs;
  for (let it = 0; it < 10; it++) {
    const mid = 0.5 * (lo + hi);
    const sm = Math.floor(getBodyLonMs(body, mid) / 30) % 12;
    if (sm === fromSignIdx) lo = mid;
    else hi = mid;
  }
  return Math.round(hi);
}

function isBeneficConjunction(p1: string, p2: string): boolean {
  const pair = new Set([p1, p2]);
  if (pair.has('Satürn') || pair.has('Mars') || pair.has('Plüton') || pair.has('Uranüs') || pair.has('Neptün')) {
    return false;
  }
  return pair.has('Jüpiter') || pair.has('Venüs') || (pair.has('Güneş') && pair.has('Merkür'));
}

function isAspectHarmonious(
  aspect: 'Kavuşum' | 'Sekstil' | 'Kare' | 'Üçgen' | 'Karşıt',
  p1: string,
  p2: string
): boolean {
  if (aspect === 'Üçgen' || aspect === 'Sekstil') return true;
  if (aspect === 'Kare' || aspect === 'Karşıt') return false;
  return isBeneficConjunction(p1, p2);
}

interface PairNarrativeTemplate {
  harmoniousSummary: string;
  harmoniousAction: string;
  challengingSummary: string;
  challengingAction: string;
  highVib?: string;
  lowVib?: string;
}

function getPairSpecificNarrative(
  p1: string,
  p2: string,
  aspect: string,
  isHarm: boolean
): PairNarrativeTemplate {
  const key = [p1, p2].sort().join('-');
  const catalog: Record<string, PairNarrativeTemplate> = {
    'Güneş-Jüpiter': {
      harmoniousSummary:
        'Güneş ile Jüpiter arasındaki kraliyet uyumu özgüveni, görünürlüğü, hukuki/eğitsel fırsatları ve bereket akışını zirveye taşıyor.',
      harmoniousAction:
        'Önemli başvurular, liderlik adımları, lansman, eğitim ve vizyon büyüten kararlar için haftanın en açık kapısı.',
      challengingSummary:
        'Güneş–Jüpiter gerilimi aşırı özgüven, abartılı vaatler ve bütçeyi aşan harcama dürtüsünü tetikleyebilir.',
      challengingAction:
        'Büyük sözler vermeden önce rakamları ve sınırları iki kez doğrulayın; ölçülü büyümeyi seçin.',
    },
    'Jüpiter-Merkür': {
      harmoniousSummary:
        'Merkür–Jüpiter uyumu ticari anlaşmaları, beklenen güzel haberleri, stratejik planları ve akademik/hukuki yazışmaları parlatıyor.',
      harmoniousAction:
        'Sözleşme hazırlamak, sunum yapmak, eğitim başlatmak ve uzun vadeli yol haritası çizmek için değerlendirin.',
      challengingSummary:
        'Merkür–Jüpiter karesi detayları atlayıp büyük konuşmaya, bilgi kirliliğine ve tutulamayacak sözlere zemin hazırlayabilir.',
      challengingAction:
        'İmza ve taahhütlerde küçük maddeleri mutlaka okuyun; abartıdan uzak, kanıta dayalı konuşun.',
    },
    'Merkür-Satürn': {
      harmoniousSummary:
        'Merkür–Satürn uyumu zihni berraklaştırıp kalıcı kararlar, resmi imzalar ve kurumsal yapılandırma için sağlam bir zemin kuruyor.',
      harmoniousAction:
        'Ciddi görüşmeler, resmi başvurular, finansal planlama ve yarım kalan işleri mühürlemek için çok elverişli.',
      challengingSummary:
        'Merkür–Satürn karesi iletişimde soğukluk, bürokratik gecikme, karamsar iç konuşma veya otorite engeli doğurabilir.',
      challengingAction:
        'Eleştiriyi kişiselleştirmeyin; evrak ve hesapları sabırla kontrol edip acele kararları erteleyin.',
      highVib:
        'Dağınık zihni tek hedefte toplayan sarsılmaz ustalık, gerçekçi strateji ve kalıcı disiplin inşa etme gücü.',
      lowVib:
        'Zihinsel tıkanma, karamsarlık, yetersizlik hissi ve iletişimi tamamen kapatma eğilimi.',
    },
    'Güneş-Satürn': {
      harmoniousSummary:
        'Güneş–Satürn desteği öz disiplini, saygınlığı ve uzun ömürlü sorumluluk projelerini zahmetsizce köklendiriyor.',
      harmoniousAction:
        'Uzun vadeli taahhütler, otorite figürleriyle görüşmeler ve temel atma adımları için güvenle ilerleyin.',
      challengingSummary:
        'Güneş–Satürn karesi yaşam enerjisinde ağırlık, resmi/bürokratik duvarlar ve sorumluluk baskısını belirginleştiriyor.',
      challengingAction:
        'Duvara zorla yüklenmek yerine eksikleri onarın, dinlenmeye alan açın ve sabırla zamanlamayı bekleyin.',
    },
    'Merkür-Uranüs': {
      harmoniousSummary:
        'Merkür–Uranüs akışı ezber bozan çözümler, teknolojik hız, yaratıcı buluşlar ve sürpriz olumlu haberler getiriyor.',
      harmoniousAction:
        'Beyin fırtınası, dijital projeler, yazılım/teknik işler ve yeni yöntemler denemek için ideal.',
      challengingSummary:
        'Merkür ile yüksek oktavı Uranüs arasındaki yüksek voltaj zihni hızlandırırken ani plan değişimleri ve sert tartışmalar tetikleyebilir.',
      challengingAction:
        'Fevri cevap vermeden önce duraksayın; dijital yedeklerinizi alın ve trafikte/iletişimde esnek kalın.',
      highVib:
        'Alt zihnin sınırlarını aşan deha parlaması (Eureka), sezgi indirimi ve haftalar sürecek bir sorunu saniyede çözme sıçraması.',
      lowVib:
        'Zihinsel aşırı yüklenme, sinirsel tahammülsüzlük, uyku düzensizliği ve keskin sözlerle köprüleri yakma.',
    },
    'Mars-Uranüs': {
      harmoniousSummary:
        'Mars–Uranüs uyumu cesur yenilikleri, hızlı eylem kabiliyetini ve pratik özgürleşme hamlelerini destekliyor.',
      harmoniousAction:
        'Sıkışmış rutinleri yenilemek ve cesaret isteyen teknik/fiziksel adımları hızla tamamlamak için kullanın.',
      challengingSummary:
        'Mars–Uranüs karesi ani gerilim, sakarlık/kaza riski, elektrik-dijital aksaklıklar ve kontrolsüz öfke patlaması taşır.',
      challengingAction:
        'Aceleci manevralardan, riskli fiziksel/finansal hamlelerden ve dürtüsel tepkilerden bilinçle uzak durun.',
      highVib:
        'Yıllardır ertelenen ataleti ve korku zincirini tek bir bilinçli hamleyle kıran kuantum cesaret ve özgürleşme.',
      lowVib:
        'Fevri isyan, fiziksel sakarlık/kaza, elektronik arızalar ve geri dönüşü zor öfke patlamaları.',
    },
    'Plüton-Venüs': {
      harmoniousSummary:
        'Venüs–Plüton uyumu ilişkilerde derin sadakati, manyetik çekimi ve finansal kaynakları güçlendiren stratejik adımları destekliyor.',
      harmoniousAction:
        'Derin gönül bağlarını onarmak, yatırım/ortak kaynak stratejisi kurmak ve sanatsal üretim için güçlü.',
      challengingSummary:
        'Venüs–Plüton karesi ilişkilerde ve para konularında kıskançlık, kontrol tutkusu ve gizli güç savaşlarını yüzeye çıkarabilir.',
      challengingAction:
        ' Duygusal veya finansal manipülasyona girmeyin; toksik tutunmaları fark edip öz değerinizde merkezlenin.',
      highVib:
        'Sahte bağları ve yüzeysel beklentileri yakarak hakiki öz-değere ve derin ruhsal simyaya uyanış.',
      lowVib:
        'Saplantı, kıskançlık krizleri, duygusal şantaj ve kaybetme korkusuyla yıkıcı kontrol çabası.',
    },
    'Merkür-Plüton': {
      harmoniousSummary:
        'Merkür–Plüton uyumu yüzeyin altındaki gerçeği görme, derin araştırma ve ikna edici stratejik konuşma gücü veriyor.',
      harmoniousAction:
        'Araştırma, analiz, psikolojik şifa ve kök neden çözen kritik görüşmeler için değerlendirin.',
      challengingSummary:
        'Merkür–Plüton gerilimi zihinsel takıntı, şüphe ve sözlü güç mücadelesi eğilimini keskinleştirebilir.',
      challengingAction:
        'Sorgulayıcı veya iğneleyici dil yerine sessiz gözlemi seçin; zihni tek bir kuşkuya kilitlemeyin.',
      highVib:
        'Gizli kök nedenleri tek bakışta çözen derin idrak, zihinsel simya ve dönüştürücü söz gücü.',
      lowVib:
        'Zihinsel obsesyon, komplo/kuşku döngüsü ve tartışmada ezici üstünlük kurma hırsı.',
    },
    'Güneş-Neptün': {
      harmoniousSummary:
        'Güneş–Neptün uyumu şefkati, rüya berraklığını, sanatsal ilhamı ve ruhsal teslimiyet akışını güçlendiriyor.',
      harmoniousAction:
        'Meditasyon, yaratıcı tasarım, şifa çalışmaları ve sezgisel rehberlik için çok berrak bir kanal.',
      challengingSummary:
        'Güneş–Neptün karesi enerji düşüklüğü, yönsüzlük hissi, gerçekçi olmayan vaatler ve sınır erimesi yaratabilir.',
      challengingAction:
        'Belirsiz kişilere ve bulanık tekliflere hemen güvenmeyin; beden dinlenmesine ve net sınırlara öncelik verin.',
      highVib:
        'Ego katılığının erimesi, yüksek sezgi, ilahi ilham ve şefkat merkezli birlik bilinci.',
      lowVib:
        'Kurban psikolojisi, gerçeklerden kaçış, aldanma/hayal kırıklığı ve yaşam enerjisi dağılması.',
    },
    'Merkür-Neptün': {
      harmoniousSummary:
        'Merkür–Neptün üçgeni sezgisel zekâyı, şiirsel ifadeyi, empatik iletişimi ve yaratıcı vizyonu zahmetsizce açıyor.',
      harmoniousAction:
        'Yazarlık, tasarım, rüya/sembol okuma, terapi ve gönülden ikna gerektiren görüşmeler için harika.',
      challengingSummary:
        'Merkür–Neptün karesi unutkanlık, dalgınlık, yanlış anlaşılma ve sözleşme/hesap yanılgılarına açık bir sis perdesi indirir.',
      challengingAction:
        'Resmi imza, şifre/para transferi ve önemli taahhütlerde tüm rakam ve detayları yazılı olarak teyit edin.',
    },
    'Güneş-Mars': {
      harmoniousSummary:
        'Güneş–Mars üçgeni fiziksel canlılığı, kararlı iradeyi, özgüveni ve sonuç alıcı liderlik cesaretini ateşliyor.',
      harmoniousAction:
        'Efor isteyen işleri bitirmek, spor/beden aktivitesi ve cesur girişimler başlatmak için yüksek yakıt.',
      challengingSummary:
        'Güneş–Mars karesi sabırsızlık, ego çatışması ve aceleyle yakılan enerji yüzünden gerilim doğurabilir.',
      challengingAction:
        'Rekabet ve tartışma yerine yüksek enerjinizi tek bir somut üretime veya fiziksel harekete yönlendirin.',
    },
    'Mars-Venüs': {
      harmoniousSummary:
        'Venüs–Mars uyumu ilişkilerde sıcaklığı, sosyal çekimi, yaratıcı tutkuyu ve eril–dişil enerji dengesini canlandırıyor.',
      harmoniousAction:
        'İkili ilişkiler, sanatsal üretim, sosyal buluşmalar ve kazan-kazan iş birlikleri için değerlendirin.',
      challengingSummary:
        'Venüs–Mars gerilimi ilişkilerde sabırsızlık, beklenti uyuşmazlığı ve dürtüsel harcamaları tetikleyebilir.',
      challengingAction:
        'İlişkide anlık alınganlıkla tepki vermeyin; keyfi harcamalarda dengeyi koruyun.',
      highVib:
        'Kalp ile iradenin (eril ve dişil kutupların) tek merkezde birleştiği yüksek yaratım ve çekim gücü.',
      lowVib:
        'Arzu–beklenti çatışması, ilişkide sabırsız sitem ve anlık dürtüsel harcama.',
    },
    'Mars-Merkür': {
      harmoniousSummary:
        'Merkür–Mars uyumu hızlı karar alma, net ifade ve zihinsel projeleri anında eyleme dökme çevikliği veriyor.',
      harmoniousAction:
        'Teknik sorun çözmek, net müzakere yürütmek ve bekleyen yazışmaları hızla eritmek için ideal.',
      challengingSummary:
        'Merkür–Mars karesi dilin kemiğini sertleştirir; aceleci yargılar, söz kesme ve gereksiz tartışma kıvılcımı taşır.',
      challengingAction:
        'Mesaj veya yanıt göndermeden önce 10 saniye bekleyin; hız yerine sakin doğruluk seçin.',
      highVib:
        'Zihinsel netlik, korkusuz hakikat ifadesi ve karmaşık sorunları bıçak gibi kesip çözen pratik zekâ.',
      lowVib:
        'İğneleyici/yaralayıcı dil, trafikte ve iletişimde acelecilik, haklı çıkma kavgası.',
    },
    'Güneş-Venüs': {
      harmoniousSummary:
        'Güneş–Venüs uyumu zarafeti, diplomasiyi, estetik uyumu ve gönül ferahlığını öne çıkarıyor.',
      harmoniousAction:
        'Barışma, sosyal davet, kişisel bakım/estetik ve finansal uzlaşı adımları için destekleyici.',
      challengingSummary:
        'Güneş–Venüs yarı-karesi içsel memnuniyetsizlik, takdir görmeme alınganlığı ve keyfi harcama eğilimi yaratabilir.',
      challengingAction:
        'Onayı dışarıda aramayın; alınganlıkla ilişki sınavına girmekten ve gereksiz lüks harcamadan kaçının.',
    },
  };

  const found = catalog[key];
  if (found) return found;

  return {
    harmoniousSummary: `${p1} ile ${p2} arasındaki ${aspect.toLowerCase()} açısı günün akışına dengeli bir destek ve kolaylık katıyor.`,
    harmoniousAction: 'Planlı adımları ilerletmek, iletişim kurmak ve dengeli iş birlikleri geliştirmek için uygun.',
    challengingSummary: `${p1} ile ${p2} arasındaki ${aspect.toLowerCase()} açısı bilinçli tempo, esneklik ve öz denetim gerektiriyor.`,
    challengingAction: 'Acele kararlar yerine gözlemde kalın; gerilim anında tepkiyi yavaşlatıp merkezinizi koruyun.',
  };
}

const STATION_MESSAGES: Record<
  string,
  { direct: string; retro: string; directAction: string; retroAction: string }
> = {
  Merkür: {
    direct: 'Merkür durağanlıktan çıkıp ileri (düz) harekete dönüyor; iletişim, evrak ve karar tıkanıklıkları çözülmeye başlıyor.',
    retro: 'Merkür durağanlaşıp retro (geri) harekete başlıyor; zihin dış hızdan içsel gözden geçirmeye dönüyor.',
    directAction: 'Bekleyen yazışmaları ve ertelenmiş anlaşmaları netleştirip adım adım devreye alın.',
    retroAction: 'Yeni imza ve elektronik alımlarda acele etmeyin; yedekleme, düzeltme ve yarım işleri tamamlamaya odaklanın.',
  },
  Venüs: {
    direct: 'Venüs ileri harekete geçiyor; ilişkilerde ve özdeğer/finans alanında netleşme kapısı açılıyor.',
    retro: 'Venüs durağanlaşıp retroya başlıyor; ilişkiler, geçmiş bağlar ve harcama değerleri derin bir muhasebeye giriyor.',
    directAction: 'İlişkilerde samimi uzlaşı ve dengeli finansal adımlar için yeni sayfa açabilirsiniz.',
    retroAction: 'Radikal estetik operasyonlardan ve fevri ilişki/yatırım kararlarından kaçınıp kalbinizi dinleyin.',
  },
  Mars: {
    direct: 'Mars ileri harekete dönüyor; aylardır içerde biriken eylem enerjisi yeniden doğrudan hedefe akmaya başlıyor.',
    retro: 'Mars durağanlaşıp retroya başlıyor; dışsal zorlama ve çatışma yerine strateji ve enerji tasarrufu dönemi.',
    directAction: 'Beklemeye aldığınız girişim ve fiziksel hedefleri planlı biçimde harekete geçirin.',
    retroAction: 'Yeni bir cephe veya kavga başlatmayın; gücünüzü içsel dayanıklılık ve strateji onarımına yönlendirin.',
  },
  Jüpiter: {
    direct: 'Jüpiter ileri harekete geçiyor; büyüme, hukuk, eğitim ve bolluk projelerinde dışsal akış yeniden hızlanıyor.',
    retro: 'Jüpiter durağanlaşıp retro (geri) harekete başlıyor; kontrolsüz büyüme yerine içsel bilgelik ve bütçe muhasebesi eşiği.',
    directAction: 'Genişleme, yayıncılık, yurt dışı ve eğitim hedeflerinizi görünür kılın.',
    retroAction: 'Abartılı harcama ve aşırı vaatlerden kaçının; geçmişte yarım kalmış değerli fırsatları yeniden değerlendirin.',
  },
  Satürn: {
    direct: 'Satürn durağanlıktan çıkıp ileri (düz) harekete geçiyor; aylardır süren yapısal gecikmeler ve blokajlar kalkmaya başlıyor.',
    retro: 'Satürn retro harekete dönüyor; dışsal kurallardan önce kendi iç disiplinimizi ve sorumluluk sınırlarımızı onarma vakti.',
    directAction: 'Uzun vadeli yapılandırma, kariyer taahhüdü ve kalıcı düzen kurma adımları için güçlü yeşil ışık.',
    retroAction: 'Eksik temelleri sağlamlaştırın; kestirme yol aramak yerine yarım kalan sorumlulukları tamamlayın.',
  },
  Uranüs: {
    direct: 'Uranüs ileri harekete dönüyor; içsel uyanışlar somut yenilik ve özgürleşme adımlarına dönüşüyor.',
    retro: 'Uranüs retroya dönüyor; dışsal başkaldırıdan önce zihinsel kalıpları içeriden özgürleştirme süreci.',
    directAction: 'Teknolojik ve yenilikçi projelerde ertelediğiniz reformları devreye alın.',
    retroAction: 'Ani kopuşlar yerine hayatınızda gerçekten nelerin değişmesi gerektiğini sakince gözlemleyin.',
  },
  Neptün: {
    direct: 'Neptün ileri harekete geçiyor; aylardır süren sis perdesi aralanırken ruhsal vizyon ve ilham berraklaşıyor.',
    retro: 'Neptün retroya dönüyor; dışsal illüzyonlardan sıyrılıp saf içsel sezgiye ve rüya rehberliğine dönme eşiği.',
    directAction: 'Sanatsal üretim, şifa ve manevi niyetlerinizi somut alışkanlıklara bağlayın.',
    retroAction: 'Pembe gözlükleri çıkarıp gerçeklerle yüzleşin; ruhsal arınma ve meditasyona alan açın.',
  },
  Plüton: {
    direct: 'Plüton ileri harekete geçiyor; derin içsel arınma ve dönüşüm süreci dış dünyada somut güçlenmeye evriliyor.',
    retro: 'Plüton retroya dönüyor; bilinçaltı gölge kayıtları ve güç tutunmalarını içeriden dönüştürme dönemi.',
    directAction: 'Küllerinden doğan yeni stratejinizi kararlılıkla uygulamaya koyun.',
    retroAction: 'Kontrol edemediğiniz konuları serbest bırakıp içsel simya ve arınmaya odaklanın.',
  },
};

const MOON_DIGNITY: Record<string, { scoreDelta: number; label: string }> = {
  Boğa: { scoreDelta: 0.55, label: 'Ay Boğa burcunda yücelimde (huzur, bereket ve somutlaşma desteği)' },
  Yengeç: { scoreDelta: 0.45, label: 'Ay Yengeç burcunda kendi evinde (güçlü sezgi ve duygusal koruma)' },
  Akrep: { scoreDelta: -0.35, label: 'Ay Akrep burcunda düşüşte (duygusal uçlara ve kuşkuya dikkat)' },
  Oğlak: { scoreDelta: -0.25, label: 'Ay Oğlak burcunda zararda (duygusal katılık yerine planlı ciddiyet)' },
};

/**
 * Verilen tarih (YYYY-MM-DD) ve saat dilimi (varsayılan Europe/Istanbul) için
 * tüm 24 saati 15 dakikalık adımlarla tarayarak dünya geneli astrolojik gündemi
 * (burç geçişleri, retro/ileri hareketler, Ay boşlukta, tam pik açılar ve 3 kategorili titreşim sınıfı) üretir.
 */
export function computeDailySkyHighlights(
  dateStr: string,
  tz = 'Europe/Istanbul'
): DailySkyHighlightsReport {
  const dayStartM = moment.tz(`${dateStr} 00:00:00`, 'YYYY-MM-DD HH:mm:ss', tz);
  const dayStartMs = dayStartM.valueOf();
  const dayEndMs = dayStartMs + 24 * 3600000;
  const noonMs = dayStartMs + 12 * 3600000;

  const [, mmNum, ddNum] = dateStr.split('-').map(Number);
  const dayShortTr = `${ddNum} ${MONTHS_TR[(mmNum || 1) - 1]}`;
  const weekdayTr = WEEKDAYS_TR[dayStartM.day()];
  const dayFullTr = `${dayShortTr} ${weekdayTr}`;

  // 1) Aktif Retro Gezegenler & Bugünkü Durağanlık / Yön Değişimleri (Station Direct / Retrograde)
  const activeRetrogrades: string[] = [];
  const stationsToday: DailySkyHighlightsReport['stationsToday'] = [];

  for (const p of TRACKED_PLANETS) {
    if (p.name === 'Güneş') continue;
    const vStart = getPlanetSpeedDegPerDay(p.body, dayStartMs);
    const vEnd = getPlanetSpeedDegPerDay(p.body, dayEndMs);
    const vNoon = getPlanetSpeedDegPerDay(p.body, noonMs);
    const signNoon = ZODIAC_TR[Math.floor(getBodyLonMs(p.body, noonMs) / 30) % 12];

    if (vNoon < 0) {
      activeRetrogrades.push(`${p.name} (${signNoon})`);
    }

    if ((vStart <= 0 && vEnd > 0) || (vStart >= 0 && vEnd < 0)) {
      // Binary search exact zero-velocity crossing
      let lo = dayStartMs;
      let hi = dayEndMs;
      for (let it = 0; it < 14; it++) {
        const mid = Math.floor((lo + hi) / 2);
        const vm = getPlanetSpeedDegPerDay(p.body, mid);
        if ((vStart <= 0 && vm <= 0) || (vStart >= 0 && vm >= 0)) {
          lo = mid;
        } else {
          hi = mid;
        }
      }
      const direction: 'DIRECT' | 'RETROGRADE' = vEnd > 0 ? 'DIRECT' : 'RETROGRADE';
      const stMeta = STATION_MESSAGES[p.name];
      stationsToday.push({
        planet: p.name,
        sign: signNoon,
        direction,
        timeStr: formatLocalHM(hi, tz),
        summary:
          direction === 'DIRECT'
            ? stMeta?.direct || `${p.name} ${signNoon} burcunda ileri (düz) harekete geçiyor.`
            : stMeta?.retro || `${p.name} ${signNoon} burcunda retro (geri) harekete başlıyor.`,
      });
    }
  }

  // 2) Gezegen Burç Geçişleri (Sign Ingresses)
  const planetIngressesToday: DailySkyHighlightsReport['planetIngressesToday'] = [];
  for (const p of TRACKED_PLANETS) {
    const lStart = getBodyLonMs(p.body, dayStartMs);
    const lEnd = getBodyLonMs(p.body, dayEndMs);
    const s1 = Math.floor(lStart / 30) % 12;
    const s2 = Math.floor(lEnd / 30) % 12;
    if (s1 !== s2) {
      let lo = dayStartMs;
      let hi = dayEndMs;
      for (let it = 0; it < 14; it++) {
        const mid = Math.floor((lo + hi) / 2);
        const sm = Math.floor(getBodyLonMs(p.body, mid) / 30) % 12;
        if (sm === s1) lo = mid;
        else hi = mid;
      }
      const toSign = ZODIAC_TR[s2];
      let specialLabel: string | undefined;
      if (p.name === 'Güneş') {
        if (toSign === 'Koç') specialLabel = 'İlkbahar Ekinoksu';
        else if (toSign === 'Yengeç') specialLabel = 'Yaz Gündönümü';
        else if (toSign === 'Terazi') specialLabel = 'Sonbahar Ekinoksu';
        else if (toSign === 'Oğlak') specialLabel = 'Kış Gündönümü';
      }
      planetIngressesToday.push({
        planet: p.name,
        toSign,
        timeStr: formatLocalHM(hi, tz),
        specialLabel,
        summary: specialLabel
          ? `${p.name} saat ${formatLocalHMWithAtTr(hi, tz)} ${toSign} burcuna geçiyor (${specialLabel} Kapısı).`
          : `${p.name} saat ${formatLocalHMWithAtTr(hi, tz)} ${toSign} burcuna geçerek kolektif odağı yeniliyor.`,
      });
    }
  }

  // 3) Ay Burcu, Ay Burç Geçişi & Ay Boşlukta (Void of Course) Hesabı (±66 saatlik pencere, 15 dk adım)
  const STEP_MS = 15 * 60000;
  const BACK_STEPS = 12 * 11; // -33h
  const FWD_STEPS = 12 * 19; // +47.5h (toplam ~80 saat)
  const scanOriginMs = dayStartMs - BACK_STEPS * STEP_MS;
  const totalScanSteps = BACK_STEPS + 96 + FWD_STEPS;

  const moonTrack = new Float64Array(totalScanSteps + 1);
  const planetTracks: Record<string, Float64Array> = {};
  for (const p of TRACKED_PLANETS) {
    planetTracks[p.name] = new Float64Array(totalScanSteps + 1);
  }

  for (let i = 0; i <= totalScanSteps; i++) {
    const ms = scanOriginMs + i * STEP_MS;
    moonTrack[i] = getBodyLonMs('Moon', ms);
    for (const p of TRACKED_PLANETS) {
      planetTracks[p.name][i] = getBodyLonMs(p.body, ms);
    }
  }

  const dayOffsetStep = BACK_STEPS; // step index of 00:00 local
  const dayEndStep = BACK_STEPS + 96; // step index of 24:00 local

  const moonIngressesScan: Array<{ step: number; utcMs: number; toSign: string }> = [];
  const moonExactScan: Array<{
    step: number;
    utcMs: number;
    planet: string;
    aspect: 'Kavuşum' | 'Sekstil' | 'Kare' | 'Üçgen' | 'Karşıt';
    symbol: string;
    moonSign: string;
    isHarmonious: boolean;
  }> = [];

  for (let i = 0; i < totalScanSteps; i++) {
    const s1 = Math.floor(moonTrack[i] / 30) % 12;
    const s2 = Math.floor(moonTrack[i + 1] / 30) % 12;
    if (s1 !== s2) {
      const exactIngMs = refineExactIngressMs(
        'Moon',
        s1,
        scanOriginMs + i * STEP_MS,
        scanOriginMs + (i + 1) * STEP_MS
      );
      moonIngressesScan.push({
        step: i + 1,
        utcMs: exactIngMs,
        toSign: ZODIAC_TR[s2],
      });
    }

    for (const p of TRACKED_PLANETS) {
      for (const asp of MAJOR_ASPECTS) {
        const targets = asp.angle === 0 || asp.angle === 180 ? [asp.angle] : [asp.angle, -asp.angle];
        for (const target of targets) {
          const e1 = signedAngleDiff(moonTrack[i] - planetTracks[p.name][i], target);
          const e2 = signedAngleDiff(moonTrack[i + 1] - planetTracks[p.name][i + 1], target);
          if (Math.abs(e1) < 9 && Math.abs(e2) < 9 && ((e1 <= 0 && e2 > 0) || (e1 >= 0 && e2 < 0))) {
            const hitMs = refineExactAspectMs(
              'Moon',
              p.body,
              target,
              scanOriginMs + i * STEP_MS,
              scanOriginMs + (i + 1) * STEP_MS,
              e1
            );
            moonExactScan.push({
              step: i,
              utcMs: hitMs,
              planet: p.name,
              aspect: asp.name,
              symbol: asp.symbol,
              moonSign: ZODIAC_TR[s1],
              isHarmonious: isAspectHarmonious(asp.name, 'Ay', p.name),
            });
          }
        }
      }
    }
  }

  // Ay boşlukta pencereleri: burçtaki son temel açıdan bir sonraki burç girişine kadar
  const vocOverlaps: Array<{ startMs: number; endMs: number; toSign: string }> = [];
  for (let k = 0; k < moonIngressesScan.length; k++) {
    const ing = moonIngressesScan[k];
    const prevIngStep = k > 0 ? moonIngressesScan[k - 1].step : 0;
    const hitsInSign = moonExactScan.filter((h) => h.step >= prevIngStep && h.step < ing.step);
    const vocStartMs =
      hitsInSign.length > 0 ? hitsInSign[hitsInSign.length - 1].utcMs : scanOriginMs + prevIngStep * STEP_MS;
    const vocEndMs = ing.utcMs;
    const ovStart = Math.max(vocStartMs, dayStartMs);
    const ovEnd = Math.min(vocEndMs, dayEndMs);
    if (ovEnd - ovStart >= 25 * 60000) {
      vocOverlaps.push({ startMs: ovStart, endMs: ovEnd, toSign: ing.toSign });
    }
  }

  // Eğer tüm gün aynı burçta ve gün sonundan sonra burç değiştirecekse son açı bugün veya dün olmuş olabilir (yukarıdaki FWD_STEPS +47.5h bunu zaten yakalar)
  let wakingVocMs = 0;
  const wakingStartMs = dayStartMs + 8 * 3600000; // 08:00
  const wakingEndMs = dayStartMs + 21 * 3600000; // 21:00
  for (const v of vocOverlaps) {
    const ws = Math.max(v.startMs, wakingStartMs);
    const we = Math.min(v.endMs, wakingEndMs);
    if (we > ws) wakingVocMs += we - ws;
  }
  const wakingVocHours = Math.round((wakingVocMs / 3600000) * 10) / 10;

  const voidOfCourseText =
    vocOverlaps.length > 0
      ? vocOverlaps
          .map((v) => {
            const sStr = v.startMs <= dayStartMs + 60000 ? '00:00' : formatLocalHM(v.startMs, tz);
            const eStr = v.endMs >= dayEndMs - 60000 ? '24:00' : formatLocalHM(v.endMs, tz);
            return sStr === '00:00' && eStr === '24:00'
              ? 'Tüm gün (00:00–24:00) Ay Boşlukta'
              : `${sStr}–${eStr} arası Ay Boşlukta`;
          })
          .join(', ')
      : null;

  const moonIngressesToday = moonIngressesScan.filter(
    (g) => g.step >= dayOffsetStep && g.step <= dayEndStep
  );
  const moonIngressText =
    moonIngressesToday.length > 0
      ? `Ay saat ${formatLocalHMWithAtTr(moonIngressesToday[0].utcMs, tz)} ${moonIngressesToday[0].toSign} burcuna geçiyor`
      : null;

  const moonSignTr = ZODIAC_TR[Math.floor(getBodyLonMs('Moon', noonMs) / 30) % 12];
  const dignityObj = MOON_DIGNITY[moonSignTr] || null;

  // Bugün kesinleşen Ay temel açıları
  const moonExactToday = moonExactScan
    .filter((h) => h.utcMs >= dayStartMs && h.utcMs < dayEndMs)
    .sort((a, b) => a.utcMs - b.utcMs);

  // Yeniay / Dolunay / İlk Dördün / Son Dördün kontrolü (Ay - Güneş)
  const sunHitsToday = moonExactToday.filter((h) => h.planet === 'Güneş');
  let lunarPhaseHit: {
    kind: 'NEW_MOON' | 'FULL_MOON' | 'QUARTER';
    label: string;
    timeStr: string;
    sign: string;
  } | null = null;
  for (const sh of sunHitsToday) {
    if (sh.aspect === 'Kavuşum') {
      lunarPhaseHit = {
        kind: 'NEW_MOON',
        label: `${sh.moonSign} Yeniayı`,
        timeStr: formatLocalHM(sh.utcMs, tz),
        sign: sh.moonSign,
      };
    } else if (sh.aspect === 'Karşıt') {
      lunarPhaseHit = {
        kind: 'FULL_MOON',
        label: `${sh.moonSign} Dolunayı`,
        timeStr: formatLocalHM(sh.utcMs, tz),
        sign: sh.moonSign,
      };
    } else if (sh.aspect === 'Kare') {
      const mLon = getBodyLonMs('Moon', sh.utcMs);
      const sLon = getBodyLonMs(Body.Sun, sh.utcMs);
      const phaseAngle = norm360(mLon - sLon);
      lunarPhaseHit = {
        kind: 'QUARTER',
        label: phaseAngle < 180 ? `${sh.moonSign} İlk Dördün Fazı` : `${sh.moonSign} Son Dördün Fazı`,
        timeStr: formatLocalHM(sh.utcMs, tz),
        sign: sh.moonSign,
      };
    }
  }

  // 4) Ana Gezegen–Gezegen Tam Pik (Exact) ve Yaklaşan (Applying <= 0.65°) Temel Açıları + Yarı-Kare (45°)
  interface PlanetAspectHit {
    p1: string;
    p2: string;
    aspect: 'Kavuşum' | 'Sekstil' | 'Kare' | 'Üçgen' | 'Karşıt' | 'Yarı-Kare';
    symbol: string;
    isExactToday: boolean;
    timeStr?: string;
    minOrb: number;
    isHarmonious: boolean;
    hasOuterAwakener: boolean; // Uranüs veya Plüton içeriyor mu
  }

  const planetHits: PlanetAspectHit[] = [];
  for (let i = 0; i < TRACKED_PLANETS.length; i++) {
    for (let j = i + 1; j < TRACKED_PLANETS.length; j++) {
      const b1 = TRACKED_PLANETS[i];
      const b2 = TRACKED_PLANETS[j];
      // Aylarca süren iki ağır dış gezegen (Uranüs-Neptün-Plüton) açısını günlük belirleyici yapma
      if (b1.isOuter && b2.isOuter) continue;

      const tr1 = planetTracks[b1.name];
      const tr2 = planetTracks[b2.name];

      for (const asp of MAJOR_ASPECTS) {
        const targets = asp.angle === 0 || asp.angle === 180 ? [asp.angle] : [asp.angle, -asp.angle];
        let exactMs: number | null = null;
        let minOrb = 999;

        for (let s = dayOffsetStep; s < dayEndStep; s++) {
          for (const target of targets) {
            const e1 = signedAngleDiff(tr1[s] - tr2[s], target);
            const e2 = signedAngleDiff(tr1[s + 1] - tr2[s + 1], target);
            minOrb = Math.min(minOrb, Math.abs(e1), Math.abs(e2));
            if (Math.abs(e1) < 6 && Math.abs(e2) < 6 && ((e1 <= 0 && e2 > 0) || (e1 >= 0 && e2 < 0))) {
              exactMs = refineExactAspectMs(
                b1.body,
                b2.body,
                target,
                scanOriginMs + s * STEP_MS,
                scanOriginMs + (s + 1) * STEP_MS,
                e1
              );
            }
          }
        }

        // Yaklaşan (applying) kontrolü: gün sonunda orb gün başından daha küçük ve <= 0.65° ise (örn. 18 Aralık Güneş △ Jüpiter gece yarısı kesinleşirken tüm Cuma günü aktif)
        const orbStart = Math.abs(shortestAbsDiff(tr1[dayOffsetStep], tr2[dayOffsetStep]) - asp.angle);
        const orbEnd = Math.abs(shortestAbsDiff(tr1[dayEndStep], tr2[dayEndStep]) - asp.angle);
        const isTightApplying = !exactMs && orbEnd < orbStart && minOrb <= 0.65 && (b1.isFast || b2.isFast);

        if (exactMs !== null || isTightApplying) {
          const isHarm = isAspectHarmonious(asp.name, b1.name, b2.name);
          const hasOuterAwakener =
            b1.name === 'Uranüs' ||
            b2.name === 'Uranüs' ||
            b1.name === 'Plüton' ||
            b2.name === 'Plüton';
          planetHits.push({
            p1: b1.name,
            p2: b2.name,
            aspect: asp.name,
            symbol: asp.symbol,
            isExactToday: exactMs !== null,
            timeStr: exactMs !== null ? formatLocalHM(exactMs, tz) : undefined,
            minOrb: exactMs !== null ? 0 : Math.round(minOrb * 100) / 100,
            isHarmonious: isHarm,
            hasOuterAwakener,
          });
        }
      }

      // Kişisel gezegenler + Plüton için 45° Yarı-Kare tam pik (örn. 14 Aralık Güneş ∠ Venüs, 18 Aralık Merkür ∠ Plüton)
      if (b1.isFast && (b2.isFast || b2.name === 'Plüton')) {
        for (const target of [45, -45]) {
          for (let s = dayOffsetStep; s < dayEndStep; s++) {
            const e1 = signedAngleDiff(tr1[s] - tr2[s], target);
            const e2 = signedAngleDiff(tr1[s + 1] - tr2[s + 1], target);
            if (Math.abs(e1) < 4 && Math.abs(e2) < 4 && ((e1 <= 0 && e2 > 0) || (e1 >= 0 && e2 < 0))) {
              const exactMs = refineExactAspectMs(
                b1.body,
                b2.body,
                target,
                scanOriginMs + s * STEP_MS,
                scanOriginMs + (s + 1) * STEP_MS,
                e1
              );
              planetHits.push({
                p1: b1.name,
                p2: b2.name,
                aspect: 'Yarı-Kare',
                symbol: '∠',
                isExactToday: true,
                timeStr: formatLocalHM(exactMs, tz),
                minOrb: 0,
                isHarmonious: false,
                hasOuterAwakener: b2.name === 'Plüton',
              });
              break;
            }
          }
        }
      }
    }
  }

  // Sıralama: Tam pik temel açılar önce, sonra yaklaşan dar açılar, en son yarı-kare
  planetHits.sort((a, b) => {
    const aMajor = a.aspect !== 'Yarı-Kare' ? 0 : 1;
    const bMajor = b.aspect !== 'Yarı-Kare' ? 0 : 1;
    if (aMajor !== bMajor) return aMajor - bMajor;
    if (a.isExactToday !== b.isExactToday) return a.isExactToday ? -1 : 1;
    return a.minOrb - b.minOrb;
  });

  // 5) Puanlama & 3 Kategorili Sınıflandırma (%70 Ana Gezegen/Faz/Durağanlık, %30 Günlük Ay & Ay Boşlukta)
  let score = 6.0;

  for (const st of stationsToday) {
    if (st.direction === 'DIRECT') score += 1.25;
    else score -= 1.05;
  }

  for (const ing of planetIngressesToday) {
    if (ing.specialLabel) score += 0.9;
    else score += 0.25;
  }

  const majorPlanetHarm = planetHits.filter((h) => h.isHarmonious && h.aspect !== 'Yarı-Kare');
  const majorPlanetHard = planetHits.filter((h) => !h.isHarmonious && h.aspect !== 'Yarı-Kare');
  const semiSquareHits = planetHits.filter((h) => h.aspect === 'Yarı-Kare');

  for (const h of majorPlanetHarm) {
    const weight =
      (h.p1 === 'Güneş' && h.p2 === 'Jüpiter') || (h.p1 === 'Jüpiter' && h.p2 === 'Güneş')
        ? 1.85
        : h.aspect === 'Üçgen'
        ? 1.35
        : 0.95;
    score += h.isExactToday ? weight : weight * 0.8;
  }

  for (const h of majorPlanetHard) {
    const weight =
      h.p1 === 'Satürn' || h.p2 === 'Satürn' || h.p1 === 'Mars' || h.p2 === 'Mars'
        ? 1.45
        : 1.2;
    score -= h.isExactToday ? weight : weight * 0.8;
  }

  for (const sq of semiSquareHits) {
    score -= sq.hasOuterAwakener ? 0.25 : 0.25;
  }

  if (lunarPhaseHit) {
    if (lunarPhaseHit.kind === 'NEW_MOON') {
      score += majorPlanetHard.length > 0 ? 0.2 : 0.75;
    } else if (lunarPhaseHit.kind === 'FULL_MOON') {
      score -= 1.05;
    } else if (lunarPhaseHit.kind === 'QUARTER') {
      score -= 0.85;
    }
  }

  // Aktif yaşam saatlerindeki (07:30 - 22:30) Ay temel açıları (%30 ağırlık)
  const wakingMoonHits = moonExactToday.filter((m) => {
    const [hh, mm] = formatLocalHM(m.utcMs, tz).split(':').map(Number);
    const minOfDay = hh * 60 + mm;
    return minOfDay >= 450 && minOfDay <= 1350 && m.planet !== 'Güneş';
  });
  const wakingMoonHarm = wakingMoonHits.filter((m) => m.isHarmonious);
  const wakingMoonHard = wakingMoonHits.filter((m) => !m.isHarmonious);

  // Ana gezegen olayı yoksa günlük Ay açıları belirleyici; ana gezegen olayı varsa %30 tamamlayıcı
  const moonScale = majorPlanetHarm.length + majorPlanetHard.length + stationsToday.length > 0 ? 0.35 : 0.65;
  for (const mh of wakingMoonHarm) {
    score += (mh.planet === 'Jüpiter' || mh.planet === 'Venüs' ? 0.75 : 0.55) * moonScale;
  }
  for (const mc of wakingMoonHard) {
    score -= (mc.planet === 'Mars' || mc.planet === 'Satürn' || mc.planet === 'Uranüs' ? 0.95 : 0.7) * moonScale;
  }
  // Güneş-Ay uyumlu açıları (Üçgen / Sekstil) her zaman güçlü günlük akış verir
  for (const sh of sunHitsToday) {
    if (sh.isHarmonious) score += 0.75;
  }

  if (dignityObj) {
    score += dignityObj.scoreDelta;
  }

  // Ay boşlukta cezası: Ana gezegen üçgeni/ileri hareketi yoksa gündüz uzun Ay boşlukta puanı düşürür; varsa sadece saat uyarısı olarak hafif etkiler
  if (wakingVocHours >= 4) {
    const hasMajorPositiveAnchor =
      majorPlanetHarm.length > 0 ||
      stationsToday.some((s) => s.direction === 'DIRECT') ||
      planetIngressesToday.some((g) => Boolean(g.specialLabel));
    score -= hasMajorPositiveAnchor ? 0.25 : 0.75;
  }

  score = Math.max(2.8, Math.min(9.6, Math.round(score * 10) / 10));

  // 3 Kategori Kararı: FAVORABLE | VIBRATION | CAUTION
  const exactMajorHarm = majorPlanetHarm.filter((h) => h.isExactToday);
  const exactMajorHard = majorPlanetHard.filter((h) => h.isExactToday);
  const hasAwakenerHard =
    exactMajorHard.some((h) => h.hasOuterAwakener) ||
    semiSquareHits.some((h) => h.hasOuterAwakener);
  const hasDualMajorClash = exactMajorHarm.length > 0 && exactMajorHard.length > 0;
  const hasDoubleUnmitigatedHard =
    exactMajorHard.length >= 2 && exactMajorHarm.length === 0 && lunarPhaseHit?.kind !== 'NEW_MOON';
  const hasRetroStation = stationsToday.some((s) => s.direction === 'RETROGRADE');
  const hasDirectStation = stationsToday.some((s) => s.direction === 'DIRECT');

  // Ertesi gün gezegen durağanlığı (Station) eşiği + bugün kesinleşen Venüs-Mars (örn. 12 Aralık)
  let hasStationTomorrow = false;
  for (const p of TRACKED_PLANETS) {
    if (p.name === 'Güneş') continue;
    const v1 = getPlanetSpeedDegPerDay(p.body, dayEndMs);
    const v2 = getPlanetSpeedDegPerDay(p.body, dayEndMs + 24 * 3600000);
    if ((v1 <= 0 && v2 > 0) || (v1 >= 0 && v2 < 0)) {
      hasStationTomorrow = true;
      break;
    }
  }

  let category: SkyDayCategory;
  if (hasDirectStation && exactMajorHard.length === 0 && !hasRetroStation) {
    category = 'FAVORABLE';
  } else if (hasRetroStation && (hasDirectStation || score >= 5.8)) {
    // 13 Aralık gibi aynı gün hem İleri hem Retro dönüşü olan veya destekli durağanlık günleri çift yönlü eşiktir
    category = 'VIBRATION';
  } else if (hasDoubleUnmitigatedHard && score <= 4.3) {
    // 4 Aralık gibi çift sert kare (Mars □ Uranüs + Merkür □ Jüpiter): Öncelikli uyarı CAUTION, ama Uranüs olduğu için vibrationGuide da dolu döner!
    category = 'CAUTION';
  } else if (
    hasDualMajorClash ||
    (lunarPhaseHit?.kind === 'NEW_MOON' && hasAwakenerHard) ||
    (hasAwakenerHard && (majorPlanetHarm.length > 0 || score >= 4.5)) ||
    (exactMajorHarm.some((h) => [h.p1, h.p2].includes('Venüs') && [h.p1, h.p2].includes('Mars')) &&
      hasStationTomorrow)
  ) {
    category = 'VIBRATION';
  } else if (
    hasRetroStation ||
    (exactMajorHard.length > 0 && exactMajorHarm.length === 0) ||
    (majorPlanetHard.length > 0 && majorPlanetHarm.length === 0 && score <= 4.6) ||
    lunarPhaseHit?.kind === 'FULL_MOON' ||
    lunarPhaseHit?.kind === 'QUARTER' ||
    (wakingMoonHard.length >= 2 && wakingMoonHarm.length === 0) ||
    score <= 4.85
  ) {
    category = 'CAUTION';
  } else if (
    exactMajorHarm.length > 0 ||
    planetIngressesToday.some((g) => Boolean(g.specialLabel)) ||
    (dignityObj &&
      dignityObj.scoreDelta > 0 &&
      wakingMoonHarm.length > 0 &&
      wakingVocHours < 4 &&
      exactMajorHard.length === 0) ||
    score >= 6.85
  ) {
    category = 'FAVORABLE';
  } else {
    // Ana gezegen piki, yön değişimi, faz krizi veya çift sert Ay çarpışması olmayan hafif/olağan günler
    category = 'NORMAL';
  }

  const categoryBadge =
    category === 'FAVORABLE'
      ? '★ DESTEKLEYİCİ AKIŞ'
      : category === 'VIBRATION'
      ? '⚡ TİTREŞİME GÖRE • ÇİFT YÖNLÜ EŞİK'
      : category === 'CAUTION'
      ? '! SABIR & TEDBİR GÜNÜ'
      : '• NORMAL AKIŞ';

  const categoryShortBadge =
    category === 'FAVORABLE'
      ? 'Destekleyici Akış'
      : category === 'VIBRATION'
      ? 'Titreşime Göre'
      : category === 'CAUTION'
      ? 'Sabır & Tedbir'
      : 'Normal Akış';

  // 6) Titreşim Çift Kutup Pusulası (Yüksek vs Düşük Titreşim)
  let vibrationGuide: SkyVibrationGuide | null = null;
  if (hasDualMajorClash) {
    const hardTop = exactMajorHard[0];
    const harmTop = exactMajorHarm[0];
    const hardTpl = getPairSpecificNarrative(hardTop.p1, hardTop.p2, hardTop.aspect, false);
    vibrationGuide = {
      triggerLabel: `${harmTop.p1} ${harmTop.symbol} ${harmTop.p2} & ${hardTop.p1} ${hardTop.symbol} ${hardTop.p2} Çift Kutup Eşiği`,
      highVibration:
        hardTpl.highVib ||
        `${harmTop.p1}–${harmTop.p2} uyumuna hizalanıp yüksek farkındalıkla büyük vizyon ve kararlı sonuç alma fırsatı.`,
      lowVibration:
        hardTpl.lowVib ||
        `${hardTop.p1}–${hardTop.p2} gerilimine çekilip dalgınlık, karamsarlık veya tepkisel zorlamaya düşme riski.`,
    };
  } else if (hasAwakenerHard) {
    const aw =
      exactMajorHard.find((h) => h.hasOuterAwakener) ||
      semiSquareHits.find((h) => h.hasOuterAwakener)!;
    const tpl = getPairSpecificNarrative(aw.p1, aw.p2, aw.aspect, false);
    vibrationGuide = {
      triggerLabel: `${aw.p1} ${aw.symbol} ${aw.p2} Üst Oktav Uyanış Açısı`,
      highVibration:
        tpl.highVib ||
        'Eski zihinsel kalıbı kırıp üst benlikten ani idrak, yaratıcı çözüm ve bilinç sıçraması indirme kapısı.',
      lowVibration:
        tpl.lowVib ||
        'Sinirsel gerginlik, sabırsız kontrol çabası ve ani fevri tepkilerle enerjiyi dağıtma tuzağı.',
    };
  } else if (category === 'VIBRATION' && hasRetroStation) {
    const rSt = stationsToday.find((s) => s.direction === 'RETROGRADE')!;
    const dSt = stationsToday.find((s) => s.direction === 'DIRECT');
    vibrationGuide = {
      triggerLabel: dSt
        ? `℞ ${rSt.planet} Retro Başlangıcı & ↻ ${dSt.planet} İleri Hareket Eşiği`
        : `℞ ${rSt.planet} Durağan & Retroya Dönüş Eşiği`,
      highVibration: dSt
        ? `${dSt.planet} ileri hareketiyle berraklaşan sezgiyi, ${rSt.planet} retrosunun içsel muhasebe ve bütçe/plan olgunlaştırma bilgeliğiyle birleştirme.`
        : `${rSt.planet} retrosunu acele dışsal büyüme yerine geçmiş fırsatları tamamlama ve içsel ustalık için kullanma.`,
      lowVibration:
        'Aşırı risk alma, abartılı söz/harcama yapma veya işlerin hızı değişti diye sabırsızlıkla şartları zorlama.',
    };
  } else if (category === 'VIBRATION') {
    const topP = planetHits[0];
    if (topP) {
      const tpl = getPairSpecificNarrative(topP.p1, topP.p2, topP.aspect, topP.isHarmonious);
      vibrationGuide = {
        triggerLabel: `${topP.p1} ${topP.symbol} ${topP.p2} Frekans Eşiği`,
        highVibration:
          tpl.highVib ||
          'Merkezde ve şahit bilinçte kalarak günün yüksek yaratım ve sezgi dalgasını somut fırsata çevirme.',
        lowVibration:
          tpl.lowVib ||
          'Beklenti çatışması, sabırsızlık ve anlık duygusal dalgalanmayla akışı zorlama.',
      };
    } else {
      vibrationGuide = {
        triggerLabel: `Ay ${moonSignTr} Geçişi & Karşıt Kutup Dengesi`,
        highVibration:
          'İçsel dengeyi koruyup gün içindeki hız değişimlerini esnek ve yaratıcı biçimde yönetme.',
        lowVibration:
          'Sabırsızlık ve anlık alınganlıkla gereksiz tartışmalara çekilme.',
      };
    }
  }

  // 7) Tekrarsız Özgün Gün Özeti (eventSummary), Günün Anahtarı (keyActionLine), Zamanlama (timingLine) ve Alt Etiketler
  let primaryTag = '';
  let eventSummary = '';
  let keyActionLine = '';

  const directSt = stationsToday.find((s) => s.direction === 'DIRECT');
  const retroSt = stationsToday.find((s) => s.direction === 'RETROGRADE');
  const cardinalIngress = planetIngressesToday.find((g) => Boolean(g.specialLabel));
  const topMajorPlanet = planetHits.find((h) => h.aspect !== 'Yarı-Kare') || planetHits[0] || null;

  if (directSt && topMajorPlanet) {
    const stMeta = STATION_MESSAGES[directSt.planet];
    const pTpl = getPairSpecificNarrative(
      topMajorPlanet.p1,
      topMajorPlanet.p2,
      topMajorPlanet.aspect,
      topMajorPlanet.isHarmonious
    );
    primaryTag = `${directSt.planet} İleri Hareket • ${topMajorPlanet.p1} ${topMajorPlanet.symbol} ${topMajorPlanet.p2}`;
    eventSummary = `${directSt.summary} Aynı gün ${topMajorPlanet.p1}–${topMajorPlanet.p2} ${topMajorPlanet.aspect.toLowerCase()} açısı da kesinleşiyor.`;
    keyActionLine = topMajorPlanet.isHarmonious
      ? pTpl.harmoniousAction
      : stMeta?.directAction || pTpl.challengingAction;
  } else if (retroSt) {
    const stMeta = STATION_MESSAGES[retroSt.planet];
    const extraDirect = directSt ? ` (${directSt.planet} ise ileri harekete dönüyor)` : '';
    primaryTag = `℞ ${retroSt.planet} Retro Başlangıcı (${retroSt.sign})${directSt ? ` • ↻ ${directSt.planet} İleri` : ''}`;
    eventSummary = `${retroSt.summary}${extraDirect}`;
    keyActionLine = stMeta?.retroAction || 'Büyük risk ve acele taahhüt yerine içsel değerlendirme ve bütçe kontrolü yapın.';
  } else if (directSt) {
    const stMeta = STATION_MESSAGES[directSt.planet];
    primaryTag = `↻ ${directSt.planet} İleri Hareket (${directSt.sign}) • Ay ${moonSignTr}`;
    eventSummary = directSt.summary;
    keyActionLine = stMeta?.directAction || 'Askıda kalan planları yapılandırıp sağlam adımlarla ilerletin.';
  } else if (hasDualMajorClash) {
    const harmTop = exactMajorHarm[0];
    const hardTop = exactMajorHard[0];
    primaryTag = `${harmTop.p1} ${harmTop.symbol} ${harmTop.p2} & ${hardTop.p1} ${hardTop.symbol} ${hardTop.p2}`;
    eventSummary = `Gökyüzünde çift kutuplu yüksek eşik: ${harmTop.p1}–${harmTop.p2} ${harmTop.aspect.toLowerCase()} açısı fırsat kapısı açarken, ${hardTop.p1}–${hardTop.p2} ${hardTop.aspect.toLowerCase()} açısı bilinç ve netlik sınavı veriyor.`;
    keyActionLine =
      'Hangi frekansı beslerseniz o büyür: korku ve aceleden çıkıp berrak planla uyumlu açının desteğini kullanın.';
  } else if (lunarPhaseHit && (lunarPhaseHit.kind === 'NEW_MOON' || lunarPhaseHit.kind === 'FULL_MOON')) {
    if (lunarPhaseHit.kind === 'NEW_MOON') {
      const hardNote =
        majorPlanetHard.length > 0
          ? ` Ancak eşlik eden ${majorPlanetHard.map((x) => `${x.p1}–${x.p2}`).join(' ve ')} karesi nedeniyle tepkisel güç savaşından uzak durmak şart.`
          : ' Yeni tohumlar, vizyon ve niyet belirlemek için taze bir başlangıç kapısı açılıyor.';
      primaryTag = `${lunarPhaseHit.label} (${lunarPhaseHit.timeStr})${
        majorPlanetHard[0] ? ` • ${majorPlanetHard[0].p1} ${majorPlanetHard[0].symbol} ${majorPlanetHard[0].p2}` : ''
      }`;
      eventSummary = `Saat ${lunarPhaseHit.timeStr}'te ${lunarPhaseHit.label} doğuyor.${hardNote}`;
      keyActionLine =
        'Dışsal tartışmalara çekilmeden niyetinizi yazın; eski kalıpları bırakıp sade ve dürüst hedefler belirleyin.';
    } else {
      primaryTag = `${lunarPhaseHit.label} (${lunarPhaseHit.timeStr}) • Ay ${moonSignTr}`;
      eventSummary = `Saat ${lunarPhaseHit.timeStr}'te gerçekleşen ${lunarPhaseHit.label} duygusal hassasiyeti yükseltirken gizli kalan konuları görünür kılıyor.`;
      keyActionLine =
        'Duygusal taşkınlık veya alınganlıkla kesin karar almayın; tamamlanan süreçleri şefkatle uğurlayın.';
    }
  } else if (cardinalIngress) {
    primaryTag = `${cardinalIngress.planet} → ${cardinalIngress.toSign} (${cardinalIngress.specialLabel}) • Ay ${moonSignTr}`;
    eventSummary = `${cardinalIngress.summary}${
      dignityObj ? ` ${dignityObj.label}.` : ''
    }`;
    keyActionLine =
      'Yeni mevsim döngüsünün tohumlarını somut hedeflerle topraklayın; uzun vadeli düzen ve niyet kurun.';
  } else if (topMajorPlanet && !topMajorPlanet.isExactToday && semiSquareHits.some((s) => s.hasOuterAwakener)) {
    const sq = semiSquareHits.find((s) => s.hasOuterAwakener)!;
    const morningSat = wakingMoonHard.find((m) => m.planet === 'Satürn');
    primaryTag = `${sq.p1} ∠ ${sq.p2} • ${topMajorPlanet.p1} ${topMajorPlanet.symbol} ${topMajorPlanet.p2} Yaklaşıyor`;
    eventSummary = `${
      morningSat ? `Sabah ${formatLocalHM(morningSat.utcMs, tz)} Ay–Satürn kavuşumu ciddiyet isterken, ` : ''
    }${sq.p1}–${sq.p2} derin dönüşüm eşiği gün sonunda yaklaşan ${topMajorPlanet.p1}–${topMajorPlanet.p2} şans üçgenine bağlanıyor.`;
    keyActionLine =
      'Sabah saatlerinde zorlama ve kuşkudan uzak durun; öğleden sonra açılan yüksek vizyon ve fırsat dalgasını değerlendirin.';
  } else if (topMajorPlanet && topMajorPlanet.aspect === 'Yarı-Kare' && sunHitsToday.some((s) => s.isHarmonious)) {
    const sh = sunHitsToday.find((s) => s.isHarmonious)!;
    primaryTag = `Ay ${sh.symbol} Güneş (${formatLocalHM(sh.utcMs, tz)}) • Ay ${moonSignTr}`;
    eventSummary = `Saat ${formatLocalHM(sh.utcMs, tz)}'teki Ay–Güneş uyumu görüşmelere ve kararlara akıcılık verirken, arka plandaki ${topMajorPlanet.p1}–${topMajorPlanet.p2} hassasiyeti ilişkide gereksiz alınganlıktan kaçınmayı hatırlatıyor.`;
    keyActionLine =
      'Sosyal bağlantılar, net planlama ve ekip çalışmaları için akıcı; ikili ilişkide ufak sitemleri büyütmeyin.';
  } else if (topMajorPlanet) {
    const tpl = getPairSpecificNarrative(
      topMajorPlanet.p1,
      topMajorPlanet.p2,
      topMajorPlanet.aspect,
      topMajorPlanet.isHarmonious
    );
    const secondHit = planetHits.find((h) => h !== topMajorPlanet && h.aspect !== 'Yarı-Kare');
    primaryTag = secondHit
      ? `${topMajorPlanet.p1} ${topMajorPlanet.symbol} ${topMajorPlanet.p2} • ${secondHit.p1} ${secondHit.symbol} ${secondHit.p2}`
      : `${topMajorPlanet.p1} ${topMajorPlanet.symbol} ${topMajorPlanet.p2}${
          topMajorPlanet.isExactToday ? '' : ' (Yaklaşan)'
        } • Ay ${moonSignTr}`;
    eventSummary = topMajorPlanet.isHarmonious ? tpl.harmoniousSummary : tpl.challengingSummary;
    if (secondHit) {
      eventSummary += ` Eş zamanlı ${secondHit.p1}–${secondHit.p2} ${secondHit.aspect.toLowerCase()} açısı günün temposunu büyütüyor.`;
    }
    keyActionLine = topMajorPlanet.isHarmonious ? tpl.harmoniousAction : tpl.challengingAction;
  } else if (lunarPhaseHit?.kind === 'QUARTER') {
    primaryTag = `${lunarPhaseHit.label} (${lunarPhaseHit.timeStr})${
      wakingVocHours >= 3 ? ' • Ay Boşlukta' : ` • Ay ${moonSignTr}`
    }`;
    eventSummary = `Saat ${lunarPhaseHit.timeStr}'teki ${lunarPhaseHit.label} eski planlarla mevcut gerçeklik arasında yol ayrımı ve sadeleşme istiyor.`;
    keyActionLine =
      'Zorlama başlangıçlar yerine yürüyen işlerdeki pürüzleri ayıklayın ve duygusal dengeyi koruyun.';
  } else {
    // Günlük Ay açıları ve burç asaleti başrolde
    const rawMoonPool = wakingMoonHits.length > 0 ? wakingMoonHits : moonExactToday;
    const topMoonHits =
      category === 'FAVORABLE'
        ? [...rawMoonPool].sort((a, b) => Number(b.isHarmonious) - Number(a.isHarmonious))
        : category === 'CAUTION'
        ? [...rawMoonPool].sort((a, b) => Number(a.isHarmonious) - Number(b.isHarmonious))
        : rawMoonPool;
    if (topMoonHits.length > 0) {
      const m1 = topMoonHits[0];
      const m2 = topMoonHits[1];
      const tag1 = `Ay ${m1.symbol} ${m1.planet} (${formatLocalHM(m1.utcMs, tz)})`;
      primaryTag = m2
        ? `${tag1} • Ay ${m2.symbol} ${m2.planet}`
        : `${tag1} • Ay ${moonSignTr}`;

      const pairTpl = getPairSpecificNarrative(
        m1.planet === 'Güneş' ? 'Güneş' : m1.planet,
        m1.planet === 'Güneş' ? 'Venüs' : 'Merkür',
        m1.aspect,
        m1.isHarmonious
      );
      if (wakingMoonHard.length > 0 && wakingMoonHarm.length === 0) {
        const hardNames = wakingMoonHard
          .slice(0, 2)
          .map((x) => `${formatLocalHM(x.utcMs, tz)} Ay–${x.planet} ${x.aspect.toLowerCase()}`)
          .join(' ve ');
        eventSummary = `Ay ${moonSignTr} burcunda ilerlerken ${hardNames} açısı duygusal tepkiselliği ve ani plan değişimlerini tetikleyebilir.`;
        keyActionLine =
          'İletişimde ve trafikte acele etmeyin; hassas görüşmeleri yumuşak bir dille ve esnek planla yönetin.';
      } else if (wakingMoonHarm.length > 0 && wakingMoonHard.length === 0) {
        const harmNames = wakingMoonHarm
          .slice(0, 2)
          .map((x) => `${formatLocalHM(x.utcMs, tz)} Ay–${x.planet} ${x.aspect.toLowerCase()}`)
          .join(' ve ');
        eventSummary = `Ay ${moonSignTr} burcunda ${harmNames} uyumuyla ilişkilerde, görüşmelerde ve günlük işlerde akıcı bir destek sunuyor.${
          dignityObj && dignityObj.scoreDelta > 0 ? ` (${dignityObj.label}.)` : ''
        }`;
        keyActionLine =
          'Önemli görüşmeleri, iş birliklerini ve odak gerektiren adımları bu uyumlu pencerede rahatça ilerletin.';
      } else {
        // Gün içinde hem uyumlu hem sert Ay açısı var (örn. 20 Aralık öğlen Ay △ Mars, akşam 21:00 Ay 180° Venüs)
        const bestM = wakingMoonHarm[0] || topMoonHits[0];
        const warnM = wakingMoonHard[0];
        const dignityPhrase =
          moonSignTr === 'Boğa'
            ? ' yücelimde'
            : moonSignTr === 'Yengeç'
            ? ' kendi evinde'
            : '';
        eventSummary = `Ay ${moonSignTr} burcunda${dignityPhrase}; saat ${formatLocalHM(bestM.utcMs, tz)} Ay–${bestM.planet} uyumu verimli eylem gücü verirken${
          warnM
            ? `, ${formatLocalHM(warnM.utcMs, tz)} Ay–${warnM.planet} açısı abartı ve alınganlığa karşı ölçülü olmayı hatırlatıyor.`
            : ' gün dengeli ilerliyor.'
        }${pairTpl ? '' : ''}`;
        keyActionLine = warnM
          ? `Ana adımlarınızı ${formatLocalHM(bestM.utcMs, tz)} civarındaki uyumlu akışta tamamlayın; ${formatLocalHM(
              warnM.utcMs,
              tz
            )} civarında harcama ve sitemde dengeyi koruyun.`
          : 'Günün doğal ve dengeli ritmini somut üretim için değerlendirin.';
      }
    } else {
      primaryTag = voidOfCourseText
        ? `Ay ${moonSignTr} • ${voidOfCourseText}`
        : `Ay ${moonSignTr} Doğal Akışı`;
      eventSummary = voidOfCourseText
        ? `Ay ${moonSignTr} burcunda yeni bir temel açı yapmadan ilerliyor (${voidOfCourseText}); dışsal hız yerine içsel toparlanma ön planda.`
        : `Gökyüzünde keskin bir çarpışma yok; Ay ${moonSignTr} burcunda sakin, dengeli ve içsel odaklanmaya elverişli bir ritim sunuyor.`;
      keyActionLine = voidOfCourseText
        ? 'Sıfırdan resmi bir iş başlatmak yerine yarım kalan işleri tamamlayın, düzen kurun ve dinlenin.'
        : 'Rutinlerinizi sakin bir tempoyla ilerletin ve içsel hazırlığa zaman ayırın.';
    }
  }

  // Diğer gezegen burç geçişi aynı gün varsa (ekinoks dışı, örn. Venüs -> Akrep, Merkür -> Yay) özete ekle
  const nonCardinalIng = planetIngressesToday.filter((g) => !g.specialLabel);
  if (nonCardinalIng.length > 0 && !eventSummary.includes('burcuna geç')) {
    const g = nonCardinalIng[0];
    eventSummary += ` (${g.planet} ${g.timeStr}'te ${g.toSign} burcuna geçiyor.)`;
  }

  // Zamanlama & Ay Boşlukta satırı
  const timingParts: string[] = [];
  if (voidOfCourseText) {
    timingParts.push(`${voidOfCourseText} (yeni başlangıç yerine rutin tamamlayın)`);
  } else {
    timingParts.push('Gündüz Ay boşlukta değil (akış açık)');
  }
  if (moonIngressText) {
    timingParts.push(moonIngressText);
  } else if (wakingMoonHarm.length > 0) {
    const hm = formatLocalHM(wakingMoonHarm[0].utcMs, tz);
    timingParts.push(`Destek penceresi: ~${hm} TSİ (Ay ${wakingMoonHarm[0].symbol} ${wakingMoonHarm[0].planet})`);
  }
  const timingLine = timingParts.join(' • ');

  // Alt teknik şerit
  const astroStripParts: string[] = [];
  for (const st of stationsToday) {
    astroStripParts.push(
      `${st.direction === 'DIRECT' ? '↻' : '℞'} ${st.planet} ${
        st.direction === 'DIRECT' ? 'İleri' : 'Retro'
      } (${st.timeStr})`
    );
  }
  for (const ing of planetIngressesToday) {
    astroStripParts.push(`${ing.planet} → ${ing.toSign} (${ing.timeStr})`);
  }
  for (const ph of planetHits.slice(0, 2)) {
    astroStripParts.push(
      `${ph.p1} ${ph.symbol} ${ph.p2}${ph.timeStr ? ` (${ph.timeStr})` : ''}`
    );
  }
  if (astroStripParts.length < 2 && moonExactToday.length > 0) {
    for (const mh of moonExactToday.slice(0, 2)) {
      astroStripParts.push(`Ay ${mh.symbol} ${mh.planet} (${formatLocalHM(mh.utcMs, tz)})`);
    }
  }
  astroStripParts.push(`Ay ${moonSignTr}`);
  const bottomAstroLine = astroStripParts.slice(0, 3).join('  •  ');

  // 8) Anlık Gökyüzü Analizi İçin Derli Toplu "Günün Önemli Noktaları" Maddeleri
  const bullets: SkyHighlightBullet[] = [];

  for (const st of stationsToday) {
    bullets.push({
      kind: 'STATION',
      icon: st.direction === 'DIRECT' ? '↻' : '℞',
      label:
        st.direction === 'DIRECT'
          ? `${st.planet} İleri (Düz) Harekete Geçiyor (${st.sign} • ${st.timeStr} TSİ)`
          : `${st.planet} Retro (Geri) Harekete Başlıyor (${st.sign} • ${st.timeStr} TSİ)`,
      detail: st.summary,
      tone: st.direction === 'DIRECT' ? 'emerald' : 'amber',
    });
  }

  for (const ing of planetIngressesToday) {
    bullets.push({
      kind: 'INGRESS',
      icon: '⚡',
      label: `${ing.planet} → ${ing.toSign} Burcu Geçişi (${ing.timeStr} TSİ${
        ing.specialLabel ? ` • ${ing.specialLabel}` : ''
      })`,
      detail: ing.summary,
      tone: 'sky',
    });
  }

  if (lunarPhaseHit) {
    bullets.push({
      kind: 'LUNATION',
      icon: lunarPhaseHit.kind === 'NEW_MOON' ? '🌑' : lunarPhaseHit.kind === 'FULL_MOON' ? '🌕' : '🌓',
      label: `${lunarPhaseHit.label} (${lunarPhaseHit.timeStr} TSİ)`,
      detail:
        lunarPhaseHit.kind === 'NEW_MOON'
          ? 'Yeni tohum ve niyet belirleme eşiği.'
          : lunarPhaseHit.kind === 'FULL_MOON'
          ? 'Farkındalık zirvesi, görünür olma ve duygusal tamamlanma eşiği.'
          : 'Yol ayrımı, sadeleşme ve pürüzleri ayıklama fazı.',
      tone: lunarPhaseHit.kind === 'NEW_MOON' ? 'amber' : 'rose',
    });
  }

  if (topMajorPlanet) {
    const tpl = getPairSpecificNarrative(
      topMajorPlanet.p1,
      topMajorPlanet.p2,
      topMajorPlanet.aspect,
      topMajorPlanet.isHarmonious
    );
    bullets.push({
      kind: 'ASPECT',
      icon: topMajorPlanet.isHarmonious ? '✦' : '⚡',
      label: `Günün Ana Gezegen Açısı: ${topMajorPlanet.p1} ${topMajorPlanet.symbol} ${topMajorPlanet.p2} (${
        topMajorPlanet.timeStr ? `${topMajorPlanet.timeStr} TSİ Tam Pik` : `${topMajorPlanet.minOrb}° Yaklaşan`
      })`,
      detail: topMajorPlanet.isHarmonious ? tpl.harmoniousSummary : tpl.challengingSummary,
      tone: topMajorPlanet.isHarmonious
        ? 'emerald'
        : topMajorPlanet.hasOuterAwakener
        ? 'purple'
        : 'rose',
    });
  } else if (moonExactToday.length > 0) {
    const moonSummaryLine = moonExactToday
      .map((m) => `${formatLocalHM(m.utcMs, tz)} Ay ${m.symbol} ${m.planet}`)
      .join(' • ');
    bullets.push({
      kind: 'ASPECT',
      icon: '☽',
      label: `Gün İçi Kesinleşen Ay Açıları (${moonSignTr})`,
      detail: moonSummaryLine,
      tone:
        wakingMoonHard.length > wakingMoonHarm.length
          ? 'rose'
          : wakingMoonHarm.length > 0 && wakingMoonHard.length === 0
          ? 'emerald'
          : 'sky',
    });
  }

  bullets.push({
    kind: 'VOC',
    icon: '☽',
    label: voidOfCourseText
      ? `Ay Boşlukta Takvimi: ${voidOfCourseText}`
      : `Ay Akışı: Ay ${moonSignTr} Burcunda (Gündüz Boşlukta Değil)`,
    detail: moonIngressText
      ? `${moonIngressText}.${
          voidOfCourseText ? ' Boşluk saatlerinde sıfırdan imza yerine rutin işleri tamamlayın.' : ''
        }`
      : dignityObj
      ? `${dignityObj.label}.`
      : voidOfCourseText
      ? 'Yeni ve resmi başlangıçları Ay yeni burca geçtikten sonraya bırakmak verimi artırır.'
      : 'Gün içi girişim ve görüşmeler için Ay akışı açık.',
    tone: wakingVocHours >= 3 ? 'amber' : 'emerald',
  });

  bullets.push({
    kind: 'RETRO_LIST',
    icon: '℞',
    label:
      activeRetrogrades.length > 0
        ? `Gökyüzündeki Aktif Retrolar: ${activeRetrogrades.join(', ')}`
        : 'Gökyüzünde Şu An Retro Gezegen Bulunmuyor',
    detail:
      activeRetrogrades.length > 0
        ? 'Retro gezegenlerin temsil ettiği alanlarda acele dışsal büyüme yerine gözden geçirme ve içsel olgunlaştırma desteklenir.'
        : 'Tüm gezegenler ileri harekette; dışsal adımlar doğrudan hız kazanır.',
    tone: 'purple',
  });

  return {
    dateStr,
    dayShortTr,
    dayFullTr,
    weekdayTr,
    category,
    categoryBadge,
    categoryShortBadge,
    score,
    moonSignTr,
    moonDignityNote: dignityObj?.label || null,
    moonIngressText,
    voidOfCourseText,
    wakingVocHours,
    activeRetrogrades,
    stationsToday,
    planetIngressesToday,
    primaryTag,
    bottomAstroLine,
    eventSummary,
    keyActionLine,
    timingLine,
    vibrationGuide,
    bullets,
  };
}

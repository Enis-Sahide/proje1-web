import { Body, Ecliptic, GeoMoon, GeoVector, MakeTime, SiderealTime } from 'astronomy-engine';
import { AstroPoint } from './AstrologyConstants';
import { GATE_TITLES } from './AstroHumanDesignSynthesis';

export type ClassicalPlanetKey =
  | 'Saturn'
  | 'Jupiter'
  | 'Mars'
  | 'Sun'
  | 'Venus'
  | 'Mercury'
  | 'Moon';

export interface KabbalahDailySeal {
  sefirahNo: number;
  sefirahName: string;
  sefirahTitleTr: string;
  hebrewLetter: string;
  hebrewName: string;
  moonSignPath: string;
  shortTag: string;
  colorHex: string;
  lightLesson: string;
  shadowAlert: string;
  dailyIntention: string;
}

export interface TarotDecanDailySeal {
  decanIndex: number; // 0..35
  cardName: string;
  suitSymbol: string;
  decanSourceLabel: string;
  solarDecanBadge: string;
  shortTag: string;
  colorHex: string;
  lightLesson: string;
  shadowAlert: string;
  dailyIntention: string;
}

export interface RuneDailySeal {
  runeIndex: number; // 0..23
  glyph: string;
  name: string;
  phonetic: string;
  sourceLabel: string;
  solarRuneBadge: string;
  shortTag: string;
  colorHex: string;
  lightLesson: string;
  shadowAlert: string;
  dailyIntention: string;
}

export interface HumanDesignDailySeal {
  sunGate: number;
  sunLine: number;
  sunTitle: string;
  earthGate: number;
  earthLine: number;
  earthTitle: string;
  moonGate: number;
  moonLine: number;
  localHorizonGate: number;
  localHorizonLine: number;
  localHorizonTitle: string;
  cityName: string;
  activationMode: 'CHANNEL_COMPLETED' | 'OWN_GATE_REINFORCED' | 'OPEN_FIELD_WISDOM';
  sourceLabel: string;
  personalStatusBadge: string;
  shortTag: string;
  colorHex: string;
  lightLesson: string;
  shadowAlert: string;
  dailyIntention: string;
}

export interface HermeticDailySeal {
  kabbalah: KabbalahDailySeal;
  tarotDecan: TarotDecanDailySeal;
  rune: RuneDailySeal;
  humanDesign: HumanDesignDailySeal;
  synthesisLine: string;
}

// ── 1. KABALA: 7 KLASİK GEZEGEN → SEFİROT & SEFER YETZİRAH 7 ÇİFT HARF ──────
const PLANET_SEFIRAH_MAP: Record<
  ClassicalPlanetKey,
  Omit<KabbalahDailySeal, 'moonSignPath'>
> = {
  Saturn: {
    sefirahNo: 3,
    sefirahName: 'Binah',
    sefirahTitleTr: 'Anlayış & Sınır',
    hebrewLetter: 'ת',
    hebrewName: 'Tav (Mühür)',
    shortTag: 'Sabır & Yapı',
    colorHex: '#A78BFA',
    lightLesson: 'Dağınık olanı sadeleştirmek, net sınır çizmek ve kalıcı olanı inşa etmek.',
    shadowAlert: 'Katılık, gereksiz endişe veya geçmiş yüküne tutunma eğilimi.',
    dailyIntention: '“Zamanı zorlamıyorum; sadece öz ve kalıcı olana alan açıyorum.”',
  },
  Jupiter: {
    sefirahNo: 4,
    sefirahName: 'Hesed',
    sefirahTitleTr: 'Merhamet & Bolluk',
    hebrewLetter: 'כ',
    hebrewName: 'Kaf (Avuç)',
    shortTag: 'Genişleme & Lütuf',
    colorHex: '#60A5FA',
    lightLesson: 'Cömertlik, büyük resmi görmek ve güvenle yeni bir kapı aralamak.',
    shadowAlert: 'Ölçüsüzlük, dağılma veya sınır koymadan her şeye evet demek.',
    dailyIntention: '“Bolluğu ve bilgeliği dengeli bir kapla kabul ediyorum.”',
  },
  Mars: {
    sefirahNo: 5,
    sefirahName: 'Gevurah',
    sefirahTitleTr: 'Kudret & Disiplin',
    hebrewLetter: 'פ',
    hebrewName: 'Pe (Keskin İrade)',
    shortTag: 'Cesaret & Arınma',
    colorHex: '#F87171',
    lightLesson: 'Ertelenen kararı netleştirmek, gereksiz yükü kesip atmak ve odaklanmak.',
    shadowAlert: 'Ani öfke, sabırsızlık veya gücü tartışmada harcamak.',
    dailyIntention: '“Ateşimi kırmak için değil, netleştirmek ve arınmak için kullanıyorum.”',
  },
  Sun: {
    sefirahNo: 6,
    sefirahName: 'Tiferet',
    sefirahTitleTr: 'Güzellik & Merkez',
    hebrewLetter: 'ר',
    hebrewName: 'Reş (Işık Merkezi)',
    shortTag: 'Kalp & Denge',
    colorHex: '#FBBF24',
    lightLesson: 'Zıtlıkları kalpte birleştirmek, sahici duruş sergilemek ve berraklaşmak.',
    shadowAlert: 'Onay arayışı veya merkezin dışındaki gürültüye kapılmak.',
    dailyIntention: '“Kendi iç merkezimde dengedeyim; varlığım sade ve berrak.”',
  },
  Venus: {
    sefirahNo: 7,
    sefirahName: 'Netzah',
    sefirahTitleTr: 'Zafer & Ahenk',
    hebrewLetter: 'ד',
    hebrewName: 'Dalet (Kapı)',
    shortTag: 'Uyum & Estetik',
    colorHex: '#34D399',
    lightLesson: 'Güzelliği fark etmek, ilişkilerde yumuşak güç kullanmak ve akışta kalmak.',
    shadowAlert: 'Duygusal bağımlılık, erteleme veya haz uğruna odaktan kopmak.',
    dailyIntention: '“Hayatla kavga etmeden, uyum ve zarafet içinde ilerliyorum.”',
  },
  Mercury: {
    sefirahNo: 8,
    sefirahName: 'Hod',
    sefirahTitleTr: 'İhtişam & İdrak',
    hebrewLetter: 'ב',
    hebrewName: 'Bet (Bilgelik Evi)',
    shortTag: 'Berrak Zihin',
    colorHex: '#38BDF8',
    lightLesson: 'Karmaşık bilgiyi sadeleştirmek, doğru kelimeyi seçmek ve dikkatle dinlemek.',
    shadowAlert: 'Aşırı analiz, zihinsel yorgunluk veya detaylarda boğulmak.',
    dailyIntention: '“Zihnim sakin ve duru; gerçeği karmaşadan ayırabiliyorum.”',
  },
  Moon: {
    sefirahNo: 9,
    sefirahName: 'Yesod',
    sefirahTitleTr: 'Temel & Ayna',
    hebrewLetter: 'ג',
    hebrewName: 'Gimel (Köprü)',
    shortTag: 'Sezgi & Yansıma',
    colorHex: '#C084FC',
    lightLesson: 'Rüyaları, sezgileri ve bedenin sessiz sinyallerini berrakça okumak.',
    shadowAlert: 'Başkalarının duygu dalgasını kendi yükün sanmak veya kararsızlık.',
    dailyIntention: '“İçsel aynam duru; sezgimle gerçeği sakinlikle ayırt ediyorum.”',
  },
};

// Sefer Yetzirah 12 Basit Harf (Ay'ın Zodyak Geçiş Yolu)
const ZODIAC_HEBREW_PATH: Array<{ signTr: string; letter: string; name: string }> = [
  { signTr: 'Koç', letter: 'ה', name: 'He (Nefes & Görüş)' },
  { signTr: 'Boğa', letter: 'ו', name: 'Vav (Bağ & İşitme)' },
  { signTr: 'İkizler', letter: 'ז', name: 'Zayin (Kılıç & Ayırt Etme)' },
  { signTr: 'Yengeç', letter: 'ח', name: 'Het (Çit & Koruma)' },
  { signTr: 'Aslan', letter: 'ט', name: 'Tet (Gizli Işık)' },
  { signTr: 'Başak', letter: 'י', name: 'Yod (Tohum & İnce İşçilik)' },
  { signTr: 'Terazi', letter: 'ל', name: 'Lamed (Terazi & Öğrenme)' },
  { signTr: 'Akrep', letter: 'נ', name: 'Nun (Dönüşüm & Derinlik)' },
  { signTr: 'Yay', letter: 'ס', name: 'Sameh (Destek & Yay)' },
  { signTr: 'Oğlak', letter: 'ע', name: 'Ayin (Göz & İdrak)' },
  { signTr: 'Kova', letter: 'צ', name: 'Tsadi (Doğruluk & Akış)' },
  { signTr: 'Balık', letter: 'ק', name: 'Kof (Ufuk & Rüyalar)' },
];

// ── 2. GOLDEN DAWN (BOOK T) 36 ZODYAK DEKANI → 36 KÜÇÜK ARKANA TAROT ────────
export interface DecanCatalogItem {
  cardName: string;
  suitSymbol: string;
  shortTag: string;
  colorHex: string;
  lightLesson: string;
  shadowAlert: string;
  dailyIntention: string;
}

export const GOLDEN_DAWN_36_DECANS: DecanCatalogItem[] = [
  // Koç (0°-30°)
  { cardName: 'Değnek İkilisi', suitSymbol: '🔥', shortTag: 'Vizyon & Karar', colorHex: '#F97316', lightLesson: 'Ufka bakıp yönünü cesurca belirlemek.', shadowAlert: 'Kararsız bekleyiş veya kontrol takıntısı.', dailyIntention: '“İlk adımı net bir vizyonla atıyorum.”' },
  { cardName: 'Değnek Üçlüsü', suitSymbol: '🔥', shortTag: 'İlk Erdem', colorHex: '#FB923C', lightLesson: 'Attığın tohumların karşılığını güvenle izlemek.', shadowAlert: 'Sabırsızlanıp süreci erken bozmak.', dailyIntention: '“Emeğimin olgunlaşmasına güvenle alan tanıyorum.”' },
  { cardName: 'Değnek Dörtlüsü', suitSymbol: '🔥', shortTag: 'Tamamlanma', colorHex: '#F59E0B', lightLesson: 'Küçük kazanımları kutlamak ve huzurlu temel kurmak.', shadowAlert: 'Hiçbir başarıyı yeterli görmemek.', dailyIntention: '“Bugün ulaştığım dengeye şükrediyorum.”' },
  // Boğa (30°-60°)
  { cardName: 'Tılsım Beşlisi', suitSymbol: '🌿', shortTag: 'Dayanışma', colorHex: '#10B981', lightLesson: 'Eksiklik hissini bırakıp mevcut desteğe gözünü açmak.', shadowAlert: 'Yalnızlık veya kıtlık bilincine kapılmak.', dailyIntention: '“İhtiyacım olan destek şu an erişebileceğim yerde.”' },
  { cardName: 'Tılsım Altılısı', suitSymbol: '🌿', shortTag: 'Alma-Verme', colorHex: '#34D399', lightLesson: 'Adil paylaşım ve dengeli alışveriş kurmak.', shadowAlert: 'Karşılık bekleyerek vermek ya da almayı reddetmek.', dailyIntention: '“Verirken de alırken de kalbim dengede.”' },
  { cardName: 'Tılsım Yedilisi', suitSymbol: '🌿', shortTag: 'Sabırlı Hasat', colorHex: '#059669', lightLesson: 'Durup emeğini değerlendirmek ve akıllıca budamak.', shadowAlert: 'Sonuç gecikti diye vazgeçmek.', dailyIntention: '“Sabrım, kalıcı meyvelerin toprağıdır.”' },
  // İkizler (60°-90°)
  { cardName: 'Kılıç Sekizlisi', suitSymbol: '🌬️', shortTag: 'Zihin Kilidi', colorHex: '#38BDF8', lightLesson: 'Kendi kurduğun kısıtlayıcı düşünceleri fark edip çözmek.', shadowAlert: '“Çaresizim” hikâyesine inanmak.', dailyIntention: '“Zihnimin bağlarını farkındalıkla çözüyorum.”' },
  { cardName: 'Kılıç Dokuzlusu', suitSymbol: '🌬️', shortTag: 'Kaygıdan Uyanış', colorHex: '#60A5FA', lightLesson: 'Gece büyüyen endişeleri gün ışığında gerçekle sınamak.', shadowAlert: 'Olmamış senaryolarla kendini yormak.', dailyIntention: '“Düşüncelerim gerçek değil; şimdi ve güvendeyim.”' },
  { cardName: 'Kılıç Onlusu', suitSymbol: '🌬️', shortTag: 'Eski Döngü Sonu', colorHex: '#818CF8', lightLesson: 'Biten bir zihinsel alışkanlığı tamamen geride bırakmak.', shadowAlert: 'Kapanmış bir defteri yeniden kanatmak.', dailyIntention: '“Eskiyi bırakıyorum; şafak zaten söktü.”' },
  // Yengeç (90°-120°)
  { cardName: 'Kupa İkilisi', suitSymbol: '💧', shortTag: 'Kalp Rezonansı', colorHex: '#2DD4BF', lightLesson: 'Samimi bağ kurmak ve karşılıklı anlayışı beslemek.', shadowAlert: 'Kendi sınırını unutup fazla uyarlanmak.', dailyIntention: '“İçimdeki ve dışımdaki uyumla buluşuyorum.”' },
  { cardName: 'Kupa Üçlüsü', suitSymbol: '💧', shortTag: 'Neşe & Bereket', colorHex: '#22D3EE', lightLesson: 'Paylaşılan sevinci ve gönül dostluğunu beslemek.', shadowAlert: 'Yüzeysel dağılma veya duygusal kaçış.', dailyIntention: '“Hayatın hafifliğini ve paylaşımını kucaklıyorum.”' },
  { cardName: 'Kupa Dörtlüsü', suitSymbol: '💧', shortTag: 'İçsel Durgunluk', colorHex: '#06B6D4', lightLesson: 'Dış gürültüden çekilip gerçekte ne istediğini duymak.', shadowAlert: 'Önündeki yeni fırsatı bıkkınlıkla görmezden gelmek.', dailyIntention: '“Durgunluğumda yeni bir kapıyı fark ediyorum.”' },
  // Aslan (120°-150°)
  { cardName: 'Değnek Beşlisi', suitSymbol: '🔥', shortTag: 'Yapıcı Mücadele', colorHex: '#F97316', lightLesson: 'Sürtünmeyi ego savaşına değil ustalığa çevirmek.', shadowAlert: 'Haklı çıkmak için enerji tüketmek.', dailyIntention: '“Rekabeti değil, kendi ustalığımı büyütüyorum.”' },
  { cardName: 'Değnek Altılısı', suitSymbol: '🔥', shortTag: 'Görünür Başarı', colorHex: '#FBBF24', lightLesson: 'Özgüvenle öne çıkmak ve emeğinin karşılığını sahiplenmek.', shadowAlert: 'Kibir veya dış alkışa bağımlılık.', dailyIntention: '“Işığımı tevazu ve özgüvenle taşıyorum.”' },
  { cardName: 'Değnek Yedilisi', suitSymbol: '🔥', shortTag: 'Duruş & Cesaret', colorHex: '#EA580C', lightLesson: 'Değerlerini baskı altında bile sakinlikle savunmak.', shadowAlert: 'Sürekli savunma modunda gergin kalmak.', dailyIntention: '“Hakikatimde sakin ve sarsılmaz duruyorum.”' },
  // Başak (150°-180°)
  { cardName: 'Tılsım Sekizlisi', suitSymbol: '🌿', shortTag: 'Ustalık & Özen', colorHex: '#10B981', lightLesson: 'Küçük bir işi tam dikkat ve zanaat özeniyle yapmak.', shadowAlert: 'Mükemmeliyetçilik yüzünden işi bitirememek.', dailyIntention: '“Bugünkü emeğimi sade bir ustalıkla işliyorum.”' },
  { cardName: 'Tılsım Dokuzlusu', suitSymbol: '🌿', shortTag: 'Öz Yeterlilik', colorHex: '#34D399', lightLesson: 'Kendi emeğinle kurduğun dinginliğin tadını çıkarmak.', shadowAlert: 'Kendini yalnızlaştırıp paylaşımı unutmak.', dailyIntention: '“Kendi köklerimde huzurlu ve yeterliyim.”' },
  { cardName: 'Tılsım Onlusu', suitSymbol: '🌿', shortTag: 'Kalıcı Miras', colorHex: '#059669', lightLesson: 'Büyük tabloyu, kökleri ve uzun vadeli sağlamlığı gözetmek.', shadowAlert: 'Sadece maddi güvenceye sıkışmak.', dailyIntention: '“Bugün attığım adım uzun vadeli bir bereket taşıyor.”' },
  // Terazi (180°-210°)
  { cardName: 'Kılıç İkilisi', suitSymbol: '🌬️', shortTag: 'Dengeli Seçim', colorHex: '#38BDF8', lightLesson: 'Zihin ve kalbi susturup net bir karara varmak.', shadowAlert: 'Görmezden gelerek kararı süresiz ertelemek.', dailyIntention: '“Gerçeği sakince görüp net seçim yapıyorum.”' },
  { cardName: 'Kılıç Üçlüsü', suitSymbol: '🌬️', shortTag: 'Acıtan Gerçek', colorHex: '#60A5FA', lightLesson: 'İllüzyonu bırakıp kalbi hakikatle arındırmak.', shadowAlert: 'Kırgınlığı büyütüp kabuk bağlamasını engellemek.', dailyIntention: '“Hakikat beni yaralamak için değil, özgürleştirmek için gelir.”' },
  { cardName: 'Kılıç Dörtlüsü', suitSymbol: '🌬️', shortTag: 'Zihinsel Sükûnet', colorHex: '#818CF8', lightLesson: 'Bilinçli bir mola verip sinir sistemini onarmak.', shadowAlert: 'Dinlenmeyi suçluluk gibi görmek.', dailyIntention: '“Sessizlikte zihnim ve enerjim yenileniyor.”' },
  // Akrep (210°-240°)
  { cardName: 'Kupa Beşlisi', suitSymbol: '💧', shortTag: 'Yas & Dönüşüm', colorHex: '#A855F7', lightLesson: 'Dökülenin yasını kısa tutup ayakta kalanlara dönmek.', shadowAlert: 'Sadece kayba bakıp eldekini unutmak.', dailyIntention: '“Geçmişi sevgiyle bırakıp hâlâ dolu olan kadehlere dönüyorum.”' },
  { cardName: 'Kupa Altılısı', suitSymbol: '💧', shortTag: 'Saf Hatıra', colorHex: '#C084FC', lightLesson: 'Çocuksu saflığı ve şifalı anıları bugüne taşımak.', shadowAlert: 'Nostaljiye sığınıp şimdiden kaçmak.', dailyIntention: '“Geçmişin bilgeliğini alıp bugünün kalbine yerleşiyorum.”' },
  { cardName: 'Kupa Yedilisi', suitSymbol: '💧', shortTag: 'Berrak Seçim', colorHex: '#E879F9', lightLesson: 'Hayal gücünü somut tek bir hedefe indirgemek.', shadowAlert: 'Çok fazla seçenek içinde dağılmak.', dailyIntention: '“Hayallerim arasından bugün somut olan tek adımı seçiyorum.”' },
  // Yay (240°-270°)
  { cardName: 'Değnek Sekizlisi', suitSymbol: '🔥', shortTag: 'Hızlı Akış', colorHex: '#F97316', lightLesson: 'Açılan ivmeyi yakalayıp net ve hızlı iletişim kurmak.', shadowAlert: 'Aceleyle dikkatsiz karar vermek.', dailyIntention: '“Akışın hızını berrak bir odakla yönlendiriyorum.”' },
  { cardName: 'Değnek Dokuzlusu', suitSymbol: '🔥', shortTag: 'Son Dayanıklılık', colorHex: '#FB923C', lightLesson: 'Tecrübenle sınırını koruyup son düzlüğü tamamlamak.', shadowAlert: 'Eski yaralar yüzünden herkese karşı tetikte olmak.', dailyIntention: '“Tecrübem kalkanım; yorgunluğum değil gücüm rehberim.”' },
  { cardName: 'Değnek Onlusu', suitSymbol: '🔥', shortTag: 'Yük Hafifletme', colorHex: '#EA580C', lightLesson: 'Sana ait olmayan sorumlulukları fark edip bırakmak.', shadowAlert: 'Her şeyi tek başına sırtlanmaya çalışmak.', dailyIntention: '“Sadece bana ait olan öz sorumluluğu taşıyorum.”' },
  // Oğlak (270°-300°)
  { cardName: 'Tılsım İkilisi', suitSymbol: '🌿', shortTag: 'Esnek Denge', colorHex: '#10B981', lightLesson: 'Değişen koşullar arasında ritmini kaybetmeden denge kurmak.', shadowAlert: 'Aynı anda çok fazla işe bölünüp yorulmak.', dailyIntention: '“Değişimin içinde esnek ve dengedeyim.”' },
  { cardName: 'Tılsım Üçlüsü', suitSymbol: '🌿', shortTag: 'Ortak İnşa', colorHex: '#34D399', lightLesson: 'Bilgiyi paylaşmak ve kaliteli bir temel örmek.', shadowAlert: 'Destek istemekten çekinmek.', dailyIntention: '“Özenli emek ve doğru iş birliğiyle kalıcı değer üretiyorum.”' },
  { cardName: 'Tılsım Dörtlüsü', suitSymbol: '🌿', shortTag: 'Sağlam Kök', colorHex: '#059669', lightLesson: 'Kaynaklarını akıllıca korumak ve düzenli tutmak.', shadowAlert: 'Kaybetme korkusuyla aşırı tutuculuk.', dailyIntention: '“Güvendeyim; korurken de akışa açık kalıyorum.”' },
  // Kova (300°-330°)
  { cardName: 'Kılıç Beşlisi', suitSymbol: '🌬️', shortTag: 'Akıllı Çekilme', colorHex: '#38BDF8', lightLesson: 'Kazananı olmayan tartışmadan zarafetle çekilmek.', shadowAlert: 'Sırf üstün gelmek için kalp kırmak.', dailyIntention: '“Haklı olmayı değil, huzuru ve bilgeliği seçiyorum.”' },
  { cardName: 'Kılıç Altılısı', suitSymbol: '🌬️', shortTag: 'Sakin Geçiş', colorHex: '#60A5FA', lightLesson: 'Fırtınalı bir düşünceden daha sakin sulara geçmek.', shadowAlert: 'Geçiş anında geriye dönüp şüpheye düşmek.', dailyIntention: '“Daha duru bir bilinç kıyısına güvenle geçiyorum.”' },
  { cardName: 'Kılıç Yedilisi', suitSymbol: '🌬️', shortTag: 'Stratejik Zekâ', colorHex: '#818CF8', lightLesson: 'Alışılmış yol yerine yaratıcı ve sade bir çözüm bulmak.', shadowAlert: 'Kendine karşı dürüst olmamak veya kaçamak davranmak.', dailyIntention: '“Açık kalple ve kıvrak zekâyla en temiz yolu buluyorum.”' },
  // Balık (330°-360°)
  { cardName: 'Kupa Sekizlisi', suitSymbol: '💧', shortTag: 'Derine Yolculuk', colorHex: '#A855F7', lightLesson: 'Artık ruhunu beslemeyen yüzeysel uğraşı geride bırakmak.', shadowAlert: 'Alışkanlık yüzünden boşalan kapta oyalanmak.', dailyIntention: '“Ruhumun gerçek derinliğine doğru cesurca yürüyorum.”' },
  { cardName: 'Kupa Dokuzlusu', suitSymbol: '💧', shortTag: 'Gönül Doyumu', colorHex: '#2DD4BF', lightLesson: 'Şükranla dolmak ve içsel tatmini hissetmek.', shadowAlert: 'Dış konforu gerçek huzurla karıştırmak.', dailyIntention: '“İçsel şükranım bugünün bereketini çoğaltıyor.”' },
  { cardName: 'Kupa Onlusu', suitSymbol: '💧', shortTag: 'Bütünlük & Huzur', colorHex: '#22D3EE', lightLesson: 'Gönül bağlarını, aile/topluluk sıcaklığını ve barışı beslemek.', shadowAlert: 'Kusursuz tablo beklerken anın güzelliğini kaçırmak.', dailyIntention: '“Kalbimde barış, hayatımda bütünlük hâkim.”' },
];

// ── 3. ELDER FUTHARK 24 RUNE (YAZ DÖNÜMÜ 0° YENGEÇ = FEHU, HER 15° = 1 RUNE) ──
export interface RuneCatalogItem {
  glyph: string;
  name: string;
  phonetic: string;
  shortTag: string;
  colorHex: string;
  lightLesson: string;
  shadowAlert: string;
  dailyIntention: string;
}

export const ELDER_FUTHARK_24: RuneCatalogItem[] = [
  { glyph: 'ᚠ', name: 'Fehu', phonetic: 'F', shortTag: 'Akışkan Bereket', colorHex: '#F59E0B', lightLesson: 'Enerjini ve kaynaklarını dolaşımda tutarak çoğaltmak.', shadowAlert: 'Kıtlık korkusuyla sıkı sıkıya tutmak.', dailyIntention: '“Enerjim ve bereketim canlı bir akış içinde.”' },
  { glyph: 'ᚢ', name: 'Uruz', phonetic: 'U', shortTag: 'Ham Yaşam Gücü', colorHex: '#EF4444', lightLesson: 'Bedensel canlılığı ve içsel dayanıklılığı uyandırmak.', shadowAlert: 'Gücü kontrolsüz savurmak veya ihmal etmek.', dailyIntention: '“Bedenimdeki kadim yaşam gücü uyanık ve dengede.”' },
  { glyph: 'ᚦ', name: 'Thurisaz', phonetic: 'Th', shortTag: 'Eşik & Koruma', colorHex: '#F97316', lightLesson: 'Tepki vermeden önce durup bilinçli sınır çizmek.', shadowAlert: 'Düşünmeden sert karşılık vermek.', dailyIntention: '“Eşikte bir nefes duruyor, bilinçle hareket ediyorum.”' },
  { glyph: 'ᚨ', name: 'Ansuz', phonetic: 'A', shortTag: 'İlham & Söz', colorHex: '#38BDF8', lightLesson: 'İşaretleri okumak, doğru sözü söylemek ve ilhama açılmak.', shadowAlert: 'Dinlemeden konuşmak veya zihinsel gürültü.', dailyIntention: '“Sözüm berrak, sezgim ilahi ilhama açık.”' },
  { glyph: 'ᚱ', name: 'Raidho', phonetic: 'R', shortTag: 'Doğru Ritim', colorHex: '#FBBF24', lightLesson: 'Hayatın ritmiyle uyumlu adım atmak ve yola koyulmak.', shadowAlert: 'Süreci aceleye getirip ritmi bozmak.', dailyIntention: '“Doğru zamanda, doğru ritimle yolumda ilerliyorum.”' },
  { glyph: 'ᚲ', name: 'Kenaz', phonetic: 'K', shortTag: 'İçsel Meşale', colorHex: '#FB923C', lightLesson: 'Karanlıkta kalan bir konuyu berrak farkındalıkla aydınlatmak.', shadowAlert: 'Yaratıcı kıvılcımı şüpheyle söndürmek.', dailyIntention: '“İçimdeki meşale bugün önümü netçe aydınlatıyor.”' },
  { glyph: 'ᚷ', name: 'Gebo', phonetic: 'G', shortTag: 'Kutsal Denge', colorHex: '#34D399', lightLesson: 'İlişkilerde ve paylaşımlarda eşit, zarif bir denge kurmak.', shadowAlert: 'Kendinden aşırı ödün vermek.', dailyIntention: '“Alma ve verme dengem sevgiyle mühürlü.”' },
  { glyph: 'ᚹ', name: 'Wunjo', phonetic: 'W', shortTag: 'Duru Sevinç', colorHex: '#FDE047', lightLesson: 'Uyumun getirdiği hafifliği ve içsel neşeyi fark etmek.', shadowAlert: 'Sevinci ertelemek veya küçük pürüzlere takılmak.', dailyIntention: '“Bugünün sade neşesine kalbimi açıyorum.”' },
  { glyph: 'ᚺ', name: 'Hagalaz', phonetic: 'H', shortTag: 'Arındıran Kırılma', colorHex: '#818CF8', lightLesson: 'Plan dışı gelişmeleri eski kabuğu kıran bir arınma olarak görmek.', shadowAlert: 'Değişime direnip gerilmek.', dailyIntention: '“Beklenmedik olanın içindeki arınmayı kabul ediyorum.”' },
  { glyph: 'ᚾ', name: 'Nauthiz', phonetic: 'N', shortTag: 'Öz İhtiyaç', colorHex: '#94A3B8', lightLesson: 'Gerçek ihtiyaç ile geçici arzuyu ayırıp sabırla güçlenmek.', shadowAlert: 'Sıkışıklık hissiyle sabırsızca hareket etmek.', dailyIntention: '“Sadelik ve sabır içinde gerçek gücümü buluyorum.”' },
  { glyph: 'ᛁ', name: 'Isa', phonetic: 'I', shortTag: 'Berrak Durak', colorHex: '#67E8F9', lightLesson: 'Zorlamayı bırakıp buz gibi berrak bir dinginlikte beklemek.', shadowAlert: 'Duygusal donukluk veya inatçı durgunluk.', dailyIntention: '“Durduğum yerde berraklaşıyor ve güç topluyorum.”' },
  { glyph: 'ᛃ', name: 'Jera', phonetic: 'J', shortTag: 'Zamanında Hasat', colorHex: '#10B981', lightLesson: 'Döngünün olgunlaşmasına güvenmek ve emeğin karşılığını toplamak.', shadowAlert: 'Mevsimi gelmeden meyve koparmaya çalışmak.', dailyIntention: '“Her şey tam vaktinde ve bereketle olgunlaşıyor.”' },
  { glyph: 'ᛇ', name: 'Eihwaz', phonetic: 'Ei', shortTag: 'Omurga & Kök', colorHex: '#A78BFA', lightLesson: 'Köklerle gökyüzü arasında esnek ama sarsılmaz bir eksen olmak.', shadowAlert: 'Değişim korkusuyla sıkışmak.', dailyIntention: '“Köklerim derin, eksenim sarsılmaz ve esnek.”' },
  { glyph: 'ᛈ', name: 'Perthro', phonetic: 'P', shortTag: 'Gizli Sır', colorHex: '#C084FC', lightLesson: 'Bilinmeyene güvenmek ve kaderin sürprizli akışına açık kalmak.', shadowAlert: 'Her detayı kontrol etmeye çalışmak.', dailyIntention: '“Bilinmeyenin içindeki bilgeliğe güvenle açığım.”' },
  { glyph: 'ᛉ', name: 'Algiz', phonetic: 'Z', shortTag: 'Yüksek Kalkan', colorHex: '#2DD4BF', lightLesson: 'Enerji alanını korumak ve yüksek rehberlikle bağlantıda kalmak.', shadowAlert: 'Sınır ihlallerine göz yummak.', dailyIntention: '“Enerji alanım berrak, korunmuş ve uyanık.”' },
  { glyph: 'ᛊ', name: 'Sowilo', phonetic: 'S', shortTag: 'Güneş Zaferi', colorHex: '#FBBF24', lightLesson: 'Şüpheyi dağıtıp netlik, canlılık ve bütünlükle parlamak.', shadowAlert: 'Aşırı eforla kendini tüketmek.', dailyIntention: '“İçsel güneşim yolumu ve zihnimi aydınlatıyor.”' },
  { glyph: 'ᛏ', name: 'Tiwaz', phonetic: 'T', shortTag: 'Onurlu Odak', colorHex: '#F87171', lightLesson: 'Adalet, doğruluk ve tek bir hedefe yönelmiş sarsılmaz irade.', shadowAlert: 'İnatçılık veya ölçüsüz fedakârlık.', dailyIntention: '“Hakikat ve disiplinle hedefime yöneliyorum.”' },
  { glyph: 'ᛒ', name: 'Berkano', phonetic: 'B', shortTag: 'Şifalı Filiz', colorHex: '#4ADE80', lightLesson: 'Yeni bir fikri, alışkanlığı veya kendini şefkatle büyütmek.', shadowAlert: 'Kendine karşı aşırı eleştirel olmak.', dailyIntention: '“Kendime şefkatle alan açıyor, taze bir başlangıcı besliyorum.”' },
  { glyph: 'ᛖ', name: 'Ehwaz', phonetic: 'E', shortTag: 'Uyumlu İlerleme', colorHex: '#38BDF8', lightLesson: 'Güven, iş birliği ve akıcı hareketle mesafe katetmek.', shadowAlert: 'Huzursuzluktan sık yön değiştirmek.', dailyIntention: '“Zihnim ve bedenim aynı yönde uyumla ilerliyor.”' },
  { glyph: 'ᛗ', name: 'Mannaz', phonetic: 'M', shortTag: 'Öz Farkındalık', colorHex: '#60A5FA', lightLesson: 'Kendini dürüstçe gözlemlemek ve insan bağıyla olgunlaşmak.', shadowAlert: 'Ego kıyaslamasına kapılmak.', dailyIntention: '“Kendimi berrak bir aynada, yargısızca tanıyorum.”' },
  { glyph: 'ᛚ', name: 'Laguz', phonetic: 'L', shortTag: 'Sezgisel Akış', colorHex: '#22D3EE', lightLesson: 'Suyun bilgeliğiyle akmak ve sezgisel dalgaya güvenmek.', shadowAlert: 'Duygu karmaşasında yönü kaybetmek.', dailyIntention: '“Sezgimin duru akışına güvenle teslim oluyorum.”' },
  { glyph: 'ᛜ', name: 'Ingwaz', phonetic: 'Ng', shortTag: 'İçsel Tohum', colorHex: '#A3E635', lightLesson: 'Sessiz bir odakla içeride güçlü bir tohumu olgunlaştırmak.', shadowAlert: 'Hazır olmadan dışa saçılmak.', dailyIntention: '“İçimde olgunlaşan yeni potansiyeli huzurla koruyorum.”' },
  { glyph: 'ᛞ', name: 'Dagaz', phonetic: 'D', shortTag: 'Şafak Sıçraması', colorHex: '#FDE047', lightLesson: 'Eski bakış açısını bir anda dönüştüren berrak uyanış anı.', shadowAlert: 'Aydınlığı görüp eski alışkanlığa dönmek.', dailyIntention: '“Yeni bir farkındalık şafağına uyanıyorum.”' },
  { glyph: 'ᛟ', name: 'Othala', phonetic: 'O', shortTag: 'Kadim Kök & Ev', colorHex: '#D97706', lightLesson: 'Öz değerlerine, kök bilgeliğine ve içsel yuvana yerleşmek.', shadowAlert: 'Eski kalıplara yeniliğe kapalı şekilde tutunmak.', dailyIntention: '“Köklerimin bilgeliği bana sağlam bir yuva sunuyor.”' },
];

function normalizeDeg(deg: number): number {
  const n = deg % 360;
  return n < 0 ? n + 360 : n;
}

function findPointLongitude(planets: AstroPoint[], keys: string[], fallbackDeg: number): number {
  const found = planets.find((p) => {
    const n = (p.name || '').toLowerCase();
    const tr = ((p as unknown as { trName?: string }).trName || '').toLowerCase();
    return keys.some((k) => n === k || tr === k || n.includes(k) || tr.includes(k));
  });
  return typeof found?.longitude === 'number' && !Number.isNaN(found.longitude)
    ? normalizeDeg(found.longitude)
    : fallbackDeg;
}

const NATAL_HOUSE_THEMES: Record<number, string> = {
  1: 'Benlik & Duruş',
  2: 'Değer & Kaynaklar',
  3: 'Zihin & İletişim',
  4: 'Kökler & İçsel Yuva',
  5: 'Yaratıcılık & Kalp',
  6: 'Düzen & Sağlık',
  7: 'İlişkiler & Ayna',
  8: 'Dönüşüm & Derinlik',
  9: 'Bilgelik & Ufuk',
  10: 'Kariyer & İdeal',
  11: 'Topluluk & Vizyon',
  12: 'İnziva & Bilinçaltı',
};

const PLANET_NAME_ALIASES: Record<string, string[]> = {
  güneş: ['sun', 'güneş', 'gunes'],
  gunes: ['sun', 'güneş', 'gunes'],
  sun: ['sun', 'güneş', 'gunes'],
  ay: ['moon', 'ay'],
  moon: ['moon', 'ay'],
  merkür: ['mercury', 'merkür', 'merkur'],
  merkur: ['mercury', 'merkür', 'merkur'],
  mercury: ['mercury', 'merkür', 'merkur'],
  venüs: ['venus', 'venüs', 'venus'],
  venus: ['venus', 'venüs', 'venus'],
  mars: ['mars'],
  jüpiter: ['jupiter', 'jüpiter', 'jupiter'],
  jupiter: ['jupiter', 'jüpiter', 'jupiter'],
  satürn: ['saturn', 'satürn', 'saturn'],
  saturn: ['saturn', 'satürn', 'saturn'],
  uranüs: ['uranus', 'uranüs', 'uranus'],
  uranus: ['uranus', 'uranüs', 'uranus'],
  neptün: ['neptune', 'neptün', 'neptune'],
  neptune: ['neptune', 'neptün', 'neptune'],
  plüton: ['pluto', 'plüton', 'pluton'],
  pluton: ['pluto', 'plüton', 'pluton'],
  pluto: ['pluto', 'plüton', 'pluton'],
  kiron: ['chiron', 'kiron'],
  chiron: ['chiron', 'kiron'],
};

function findNatalHouseNumber(pointLon: number, natalHouses?: AstroPoint[]): number | null {
  if (!natalHouses || natalHouses.length < 12) return null;
  const cusps = natalHouses.slice(0, 12).map((h) => normalizeDeg(h.longitude));
  const lon = normalizeDeg(pointLon);
  for (let i = 0; i < 12; i++) {
    const start = cusps[i];
    const end = cusps[(i + 1) % 12];
    if (start <= end) {
      if (lon >= start && lon < end) return i + 1;
    } else {
      // Wrap around 360° -> 0°
      if (lon >= start || lon < end) return i + 1;
    }
  }
  return null;
}

export function getRuneAettInfo(runeIndex: number): { name: string; theme: string } {
  if (runeIndex < 8) return { name: "Freyr'in Aett'i", theme: 'İnşa & Bereket' };
  if (runeIndex < 16) return { name: "Heimdall'ın Aett'i", theme: 'Dönüşüm & Sınav' };
  return { name: "Tyr'in Aett'i", theme: 'Ustalık & Bilinç' };
}

// ── 4. HUMAN DESIGN 64 I-CHING KAPISI, 36 KANAL & BULUNDUĞU İL YEREL UFUK MOTORU ──
const HD_GATES_SEQUENCE = [
  41, 19, 13, 49, 30, 55, 37, 63, 22, 36, 25, 17, 21, 51, 42, 3,
  27, 24, 2, 23, 8, 20, 16, 35, 45, 12, 15, 52, 39, 53, 62, 56,
  31, 33, 7, 4, 29, 59, 40, 64, 47, 6, 46, 18, 48, 57, 32, 50,
  28, 44, 1, 43, 14, 34, 9, 5, 26, 11, 10, 58, 38, 54, 61, 60,
] as const;

const HD_CHANNELS: Array<{ gates: [number, number]; centersTr: [string, string] }> = [
  { gates: [1, 8], centersTr: ['Kimlik (G)', 'Boğaz'] },
  { gates: [2, 14], centersTr: ['Kimlik (G)', 'Sakral'] },
  { gates: [3, 60], centersTr: ['Sakral', 'Kök'] },
  { gates: [4, 63], centersTr: ['Zihin (Ajna)', 'Taç'] },
  { gates: [5, 15], centersTr: ['Sakral', 'Kimlik (G)'] },
  { gates: [6, 59], centersTr: ['Duygu (Solar Pleksus)', 'Sakral'] },
  { gates: [7, 31], centersTr: ['Kimlik (G)', 'Boğaz'] },
  { gates: [9, 52], centersTr: ['Sakral', 'Kök'] },
  { gates: [10, 20], centersTr: ['Kimlik (G)', 'Boğaz'] },
  { gates: [10, 34], centersTr: ['Kimlik (G)', 'Sakral'] },
  { gates: [10, 57], centersTr: ['Kimlik (G)', 'Dalak (Sezgi)'] },
  { gates: [11, 56], centersTr: ['Zihin (Ajna)', 'Boğaz'] },
  { gates: [12, 22], centersTr: ['Boğaz', 'Duygu (Solar Pleksus)'] },
  { gates: [13, 33], centersTr: ['Kimlik (G)', 'Boğaz'] },
  { gates: [16, 48], centersTr: ['Boğaz', 'Dalak (Sezgi)'] },
  { gates: [17, 62], centersTr: ['Zihin (Ajna)', 'Boğaz'] },
  { gates: [18, 58], centersTr: ['Dalak (Sezgi)', 'Kök'] },
  { gates: [19, 49], centersTr: ['Kök', 'Duygu (Solar Pleksus)'] },
  { gates: [20, 34], centersTr: ['Boğaz', 'Sakral'] },
  { gates: [20, 57], centersTr: ['Boğaz', 'Dalak (Sezgi)'] },
  { gates: [21, 45], centersTr: ['Kalp (İrade)', 'Boğaz'] },
  { gates: [23, 43], centersTr: ['Boğaz', 'Zihin (Ajna)'] },
  { gates: [24, 61], centersTr: ['Zihin (Ajna)', 'Taç'] },
  { gates: [25, 51], centersTr: ['Kimlik (G)', 'Kalp (İrade)'] },
  { gates: [26, 44], centersTr: ['Kalp (İrade)', 'Dalak (Sezgi)'] },
  { gates: [27, 50], centersTr: ['Sakral', 'Dalak (Sezgi)'] },
  { gates: [28, 38], centersTr: ['Dalak (Sezgi)', 'Kök'] },
  { gates: [29, 46], centersTr: ['Sakral', 'Kimlik (G)'] },
  { gates: [30, 41], centersTr: ['Duygu (Solar Pleksus)', 'Kök'] },
  { gates: [32, 54], centersTr: ['Dalak (Sezgi)', 'Kök'] },
  { gates: [34, 57], centersTr: ['Sakral', 'Dalak (Sezgi)'] },
  { gates: [35, 36], centersTr: ['Boğaz', 'Duygu (Solar Pleksus)'] },
  { gates: [37, 40], centersTr: ['Duygu (Solar Pleksus)', 'Kalp (İrade)'] },
  { gates: [39, 55], centersTr: ['Kök', 'Duygu (Solar Pleksus)'] },
  { gates: [42, 53], centersTr: ['Sakral', 'Kök'] },
  { gates: [47, 64], centersTr: ['Zihin (Ajna)', 'Taç'] },
];

function computeHdGateAndLine(longitude: number): { gate: number; line: number } {
  let offsetLon = normalizeDeg(longitude) - 302.0;
  if (offsetLon < 0) offsetLon += 360;
  const degPerGate = 360 / 64;
  const degPerLine = degPerGate / 6;
  const totalLines = Math.floor(offsetLon / degPerLine);
  const gateIdx = Math.min(63, Math.max(0, Math.floor(totalLines / 6)));
  const lineIdx = Math.min(5, Math.max(0, totalLines % 6));
  return {
    gate: HD_GATES_SEQUENCE[gateIdx],
    line: lineIdx + 1,
  };
}

function computeDesignUtcDate88Deg(birthUtc: Date): Date {
  const birthTime = MakeTime(birthUtc);
  const birthSunLon = Ecliptic(GeoVector(Body.Sun, birthTime, true)).elon;
  const targetLon = normalizeDeg(birthSunLon - 88.0);

  let bestTimeMs = birthUtc.getTime() - 88.15 * 24 * 3600 * 1000;
  for (let i = 0; i < 18; i++) {
    const t = MakeTime(new Date(bestTimeMs));
    const lon = Ecliptic(GeoVector(Body.Sun, t, true)).elon;
    let diff = lon - targetLon;
    while (diff > 180) diff -= 360;
    while (diff < -180) diff += 360;
    bestTimeMs -= (diff / 360) * 365.25 * 24 * 3600 * 1000;
    if (Math.abs(diff) < 0.0001) break;
  }
  return new Date(bestTimeMs);
}

function compute13BodyGatesAtUtc(utcDate: Date): number[] {
  const gates: number[] = [];
  try {
    const t = MakeTime(utcDate);
    const sunLon = Ecliptic(GeoVector(Body.Sun, t, true)).elon;
    const earthLon = normalizeDeg(sunLon + 180);
    gates.push(computeHdGateAndLine(sunLon).gate);
    gates.push(computeHdGateAndLine(earthLon).gate);

    const moonVec = GeoMoon(t);
    const moonLon = Ecliptic(moonVec).elon;
    gates.push(computeHdGateAndLine(moonLon).gate);

    const jd = utcDate.getTime() / 86400000 + 2440587.5;
    const jc = (jd - 2451545.0) / 36525.0;
    const northNodeLon = normalizeDeg(125.04452 - 1934.136261 * jc);
    const southNodeLon = normalizeDeg(northNodeLon + 180);
    gates.push(computeHdGateAndLine(northNodeLon).gate);
    gates.push(computeHdGateAndLine(southNodeLon).gate);

    const planets: Body[] = [
      Body.Mercury,
      Body.Venus,
      Body.Mars,
      Body.Jupiter,
      Body.Saturn,
      Body.Uranus,
      Body.Neptune,
      Body.Pluto,
    ];
    for (const body of planets) {
      const lon = Ecliptic(GeoVector(body, t, true)).elon;
      gates.push(computeHdGateAndLine(lon).gate);
    }
  } catch {
    // fallback handled by caller
  }
  return gates;
}

function computeLocalAscendantLon(utcDate: Date, lat: number, lon: number): number {
  try {
    const gastHours = SiderealTime(MakeTime(utcDate));
    const ramcDeg = normalizeDeg(gastHours * 15 + lon);
    const ramcRad = (ramcDeg * Math.PI) / 180;
    const latRad = (Math.max(-66, Math.min(66, lat)) * Math.PI) / 180;
    const epsRad = (23.4392911 * Math.PI) / 180;
    const y = Math.cos(ramcRad);
    const x = -(Math.sin(ramcRad) * Math.cos(epsRad) + Math.tan(latRad) * Math.sin(epsRad));
    return normalizeDeg((Math.atan2(y, x) * 180) / Math.PI);
  } catch {
    return 0;
  }
}

export function generateHermeticDailySeal(params: {
  transitPlanets: AstroPoint[];
  natalPlanets?: AstroPoint[];
  natalHouses?: AstroPoint[];
  transitHouses?: AstroPoint[];
  triggeredNatalPlanetTr?: string;
  activePlanetEn: ClassicalPlanetKey;
  targetDate: Date;
  lat?: number;
  lon?: number;
  cityName?: string;
  natalBirthDate?: Date | string;
  natalUtcIso?: string;
  transitUtcIso?: string;
}): HermeticDailySeal {
  const {
    transitPlanets,
    natalPlanets = [],
    natalHouses = [],
    transitHouses = [],
    triggeredNatalPlanetTr,
    activePlanetEn,
    targetDate,
    lat = 41.0082,
    lon = 28.9784,
    cityName = 'İstanbul',
    natalBirthDate,
    natalUtcIso,
    transitUtcIso,
  } = params;

  const dayOfYear = Math.floor(
    (targetDate.getTime() - new Date(targetDate.getFullYear(), 0, 0).getTime()) / 86400000
  );
  const fallbackSunLon = normalizeDeg((dayOfYear - 80) * (360 / 365.25));
  const fallbackMoonLon = normalizeDeg(fallbackSunLon + (dayOfYear % 29.53) * 12.19);

  const sunLon = findPointLongitude(transitPlanets, ['sun', 'güneş', 'gunes'], fallbackSunLon);
  const moonLon = findPointLongitude(transitPlanets, ['moon', 'ay'], fallbackMoonLon);
  const natalSunLon = findPointLongitude(natalPlanets, ['sun', 'güneş', 'gunes'], sunLon);

  // Transit Ay'ın kişinin doğum haritasındaki gerçek evi (1.-12. Ev)
  const moonNatalHouseNo = findNatalHouseNumber(moonLon, natalHouses);
  const moonHouseSuffix = moonNatalHouseNo
    ? ` • Senin ${moonNatalHouseNo}. Evinde (${NATAL_HOUSE_THEMES[moonNatalHouseNo]})`
    : '';

  // 1. KABALA: Kişinin o gün tetiklenen gezegen Sefirası + Transit Ay'ın kişisel ev/burç yolu
  const baseSefirah = PLANET_SEFIRAH_MAP[activePlanetEn] || PLANET_SEFIRAH_MAP.Sun;
  const moonSignIdx = Math.floor(moonLon / 30) % 12;
  const moonPath = ZODIAC_HEBREW_PATH[moonSignIdx] || ZODIAC_HEBREW_PATH[0];

  const kabbalah: KabbalahDailySeal = {
    ...baseSefirah,
    moonSignPath: `Ay ${moonPath.signTr} (${moonPath.letter})${moonHouseSuffix}`,
  };

  // 2. GOLDEN DAWN 36 DEKAN TAROT (BOOK T — SIFIR UYDURMA, %100 OTANTİK):
  // Aktif 0°00' günlerinde o gün tetiklenen Natal gezegenin gerçek 10° Dekanı;
  // Doğal Akış günlerinde Transit Ay Dekanı × Kişinin Natal Evi + Öz Doğum Güneş Dekanı.
  let triggeredNatalLon: number | null = null;
  if (triggeredNatalPlanetTr) {
    const normKey = triggeredNatalPlanetTr.trim().toLowerCase();
    const aliases = PLANET_NAME_ALIASES[normKey] || [normKey];
    const foundNatal = natalPlanets.find((p) => {
      const n = (p.name || '').toLowerCase();
      const tr = ((p as unknown as { trName?: string }).trName || '').toLowerCase();
      return aliases.some((k) => n === k || tr === k || n.includes(k) || tr.includes(k));
    });
    if (typeof foundNatal?.longitude === 'number' && !Number.isNaN(foundNatal.longitude)) {
      triggeredNatalLon = normalizeDeg(foundNatal.longitude);
    }
  }

  const natalSunDecanIdx = Math.floor(natalSunLon / 10) % 36;
  const natalSunDecanCard = GOLDEN_DAWN_36_DECANS[natalSunDecanIdx] || GOLDEN_DAWN_36_DECANS[0];

  let activeDecanIdx: number;
  let decanSourceLabel: string;
  if (triggeredNatalLon !== null && triggeredNatalPlanetTr) {
    activeDecanIdx = Math.floor(triggeredNatalLon / 10) % 36;
    const natalSignIdx = Math.floor(triggeredNatalLon / 30) % 12;
    const natalSignTr = (ZODIAC_HEBREW_PATH[natalSignIdx] || ZODIAC_HEBREW_PATH[0]).signTr;
    const natalDecanNo = (activeDecanIdx % 3) + 1;
    decanSourceLabel = `Natal ${triggeredNatalPlanetTr} Tetiklendi • ${natalSignTr} ${natalDecanNo}. Dekan`;
  } else {
    activeDecanIdx = Math.floor(moonLon / 10) % 36;
    const moonDecanNo = (activeDecanIdx % 3) + 1;
    decanSourceLabel = `Ay ${moonPath.signTr} ${moonDecanNo}. Dekan${moonNatalHouseNo ? ` • ${moonNatalHouseNo}. Evinde` : ''}`;
  }
  const activeDecanCard = GOLDEN_DAWN_36_DECANS[activeDecanIdx] || GOLDEN_DAWN_36_DECANS[0];

  const tarotDecan: TarotDecanDailySeal = {
    decanIndex: activeDecanIdx,
    cardName: activeDecanCard.cardName,
    suitSymbol: activeDecanCard.suitSymbol,
    decanSourceLabel,
    solarDecanBadge: `Doğum Güneş Dekanın: ${natalSunDecanCard.cardName}`,
    shortTag: activeDecanCard.shortTag,
    colorHex: activeDecanCard.colorHex,
    lightLesson: activeDecanCard.lightLesson,
    shadowAlert: activeDecanCard.shadowAlert,
    dailyIntention: activeDecanCard.dailyIntention,
  };

  // 3. ELDER FUTHARK 24 RUNE (GELENEKSEL 15° GÜNEŞ / HALF-MONTH TAKVİMİ × DOĞUM RUNEN & 3 AETT — SIFIR UYDURMA)
  const solarRuneIdx = Math.floor(normalizeDeg(sunLon - 90) / 15) % 24;
  const birthRuneIdx = Math.floor(normalizeDeg(natalSunLon - 90) / 15) % 24;
  const solarRune = ELDER_FUTHARK_24[solarRuneIdx] || ELDER_FUTHARK_24[0];
  const birthRune = ELDER_FUTHARK_24[birthRuneIdx] || ELDER_FUTHARK_24[0];
  const solarAett = getRuneAettInfo(solarRuneIdx);
  const birthAett = getRuneAettInfo(birthRuneIdx);

  const aettResonanceNote =
    solarAett.name === birthAett.name
      ? ` Bu 15 günlük dönem, senin Doğum Runen (${birthRune.glyph} ${birthRune.name}) ile aynı ${solarAett.name} (${solarAett.theme}) ailesinde buluşuyor.`
      : ` Bu dönem ${solarAett.name} (${solarAett.theme}) enerjisini taşırken, Doğum Runen (${birthRune.glyph} ${birthRune.name}) sana ${birthAett.name} (${birthAett.theme}) desteği verir.`;

  const rune: RuneDailySeal = {
    runeIndex: solarRuneIdx,
    glyph: solarRune.glyph,
    name: solarRune.name,
    phonetic: solarRune.phonetic,
    sourceLabel: `15 Günlük Güneş Runesi • ${solarAett.name}`,
    solarRuneBadge: `Doğum Runen: ${birthRune.glyph} ${birthRune.name} (${birthAett.name})`,
    shortTag: solarRune.shortTag,
    colorHex: solarRune.colorHex,
    lightLesson: `${solarRune.lightLesson}${aettResonanceNote}`,
    shadowAlert: solarRune.shadowAlert,
    dailyIntention: solarRune.dailyIntention,
  };

  // 4. HUMAN DESIGN NÖTRİNO KAPISI & BULUNDUĞU İL YEREL UFUK / KİŞİSEL KANAL ETKİSİ
  const resolvedCity = (cityName || 'İstanbul').split(',')[0].trim() || 'İstanbul';
  const transitUtcDate =
    transitUtcIso && !Number.isNaN(new Date(transitUtcIso).getTime())
      ? new Date(transitUtcIso)
      : targetDate;

  const earthLon = normalizeDeg(sunLon + 180);
  const localHorizonLon =
    transitHouses.length > 0 && typeof transitHouses[0]?.longitude === 'number'
      ? normalizeDeg(transitHouses[0].longitude)
      : computeLocalAscendantLon(transitUtcDate, lat, lon);

  const sunGL = computeHdGateAndLine(sunLon);
  const earthGL = computeHdGateAndLine(earthLon);
  const moonGL = computeHdGateAndLine(moonLon);
  const horizonGL = computeHdGateAndLine(localHorizonLon);

  const sunMeta = GATE_TITLES[sunGL.gate] || {
    title: `${sunGL.gate}. Kapı Bilinci`,
    gift: 'Berrak Farkındalık',
    shadow: 'Tepkisellik',
  };
  const earthMeta = GATE_TITLES[earthGL.gate] || {
    title: `${earthGL.gate}. Kapı Topraklanması`,
    gift: 'İçsel Denge',
    shadow: 'Dengesizlik',
  };
  const horizonMeta = GATE_TITLES[horizonGL.gate] || {
    title: `${horizonGL.gate}. Kapı Çevre Alanı`,
    gift: 'Uyumlu Akış',
    shadow: 'Acelecilik',
  };

  const natalGateSet = new Set<number>();
  for (const np of natalPlanets) {
    if (typeof np?.longitude === 'number' && !Number.isNaN(np.longitude)) {
      const g = computeHdGateAndLine(np.longitude).gate;
      natalGateSet.add(g);
      if ((np.name || '').toLowerCase().includes('güneş') || (np.name || '').toLowerCase() === 'sun') {
        natalGateSet.add(computeHdGateAndLine(np.longitude + 180).gate);
      }
    }
  }

  let parsedBirthUtc: Date | null = null;
  if (natalUtcIso && !Number.isNaN(new Date(natalUtcIso).getTime())) {
    parsedBirthUtc = new Date(natalUtcIso);
  } else if (natalBirthDate) {
    const cand = natalBirthDate instanceof Date ? natalBirthDate : new Date(natalBirthDate);
    if (!Number.isNaN(cand.getTime())) parsedBirthUtc = cand;
  }

  if (parsedBirthUtc) {
    for (const g of compute13BodyGatesAtUtc(parsedBirthUtc)) natalGateSet.add(g);
    const designUtc = computeDesignUtcDate88Deg(parsedBirthUtc);
    for (const g of compute13BodyGatesAtUtc(designUtc)) natalGateSet.add(g);
  }

  const todayGateTriggers: Array<{ gate: number; labelTr: string }> = [
    { gate: sunGL.gate, labelTr: `Güneş (${sunGL.gate}.${sunGL.line})` },
    { gate: earthGL.gate, labelTr: `Dünya (${earthGL.gate}.${earthGL.line})` },
    { gate: horizonGL.gate, labelTr: `${resolvedCity} Yerel Ufku (${horizonGL.gate}.${horizonGL.line})` },
    { gate: moonGL.gate, labelTr: `Ay (${moonGL.gate}.${moonGL.line})` },
  ];

  let completedChannelMatch: {
    triggerGate: number;
    triggerLabelTr: string;
    partnerNatalGate: number;
    centersTr: [string, string];
  } | null = null;

  for (const trig of todayGateTriggers) {
    for (const ch of HD_CHANNELS) {
      const [g1, g2] = ch.gates;
      const alreadyFullyNatal = natalGateSet.has(g1) && natalGateSet.has(g2);
      if (alreadyFullyNatal) continue;
      if (trig.gate === g1 && natalGateSet.has(g2)) {
        completedChannelMatch = {
          triggerGate: g1,
          triggerLabelTr: trig.labelTr,
          partnerNatalGate: g2,
          centersTr: ch.centersTr,
        };
        break;
      }
      if (trig.gate === g2 && natalGateSet.has(g1)) {
        completedChannelMatch = {
          triggerGate: g2,
          triggerLabelTr: trig.labelTr,
          partnerNatalGate: g1,
          centersTr: ch.centersTr,
        };
        break;
      }
    }
    if (completedChannelMatch) break;
  }

  const ownReinforcedTrigger = !completedChannelMatch
    ? todayGateTriggers.find((t) => natalGateSet.has(t.gate)) || null
    : null;

  let hdActivationMode: HumanDesignDailySeal['activationMode'] = 'OPEN_FIELD_WISDOM';
  let hdShortTag = `🌿 ${sunGL.gate}. Kapı Gözlemi`;
  let hdStatusBadge = `🌿 ${resolvedCity} Konumunda Açık Kapı Farkındalığı`;
  let hdLightLesson = `Bugün Güneş ${sunGL.gate}. Kapıdan (${sunMeta.title}) geçerken Dünya ${earthGL.gate}. Kapı (${earthMeta.title}) ile denge kuruyor; ${resolvedCity} yerel ufkunuzda ise ${horizonGL.gate}. Kapı (${horizonMeta.title}) çalışıyor. Bu kapı haritanızda açık olduğu için çevrenizdeki enerjiyi kendi üstünüze almadan "${sunMeta.gift}" armağanını sakin bir gözlemci olarak deneyimleyin.`;
  let hdShadowAlert = `Açık kapı koşullamasıyla çevrenizdeki "${sunMeta.shadow}" veya "${horizonMeta.shadow}" telaşını kendi iç baskınız sanmamaya dikkat edin.`;

  if (completedChannelMatch) {
    hdActivationMode = 'CHANNEL_COMPLETED';
    const lo = Math.min(completedChannelMatch.triggerGate, completedChannelMatch.partnerNatalGate);
    const hi = Math.max(completedChannelMatch.triggerGate, completedChannelMatch.partnerNatalGate);
    hdShortTag = `⚡ ${lo}–${hi} Kanalı Açık`;
    hdStatusBadge = `⚡ Geçici Kanal: ${lo}–${hi} (${completedChannelMatch.centersTr[0]} ↔ ${completedChannelMatch.centersTr[1]})`;
    hdLightLesson = `Bugün ${resolvedCity} gökyüzündeki ${completedChannelMatch.triggerLabelTr} geçişi, doğum tasarımınızdaki ${completedChannelMatch.partnerNatalGate}. Kapı ile birleşerek ${lo}–${hi} Kanalını ve [${completedChannelMatch.centersTr[0]} – ${completedChannelMatch.centersTr[1]}] merkezlerinizi bugün için aktif hale getiriyor. Günün "${sunMeta.gift}" armağanını bu birleşik akışla somut üretime ve net ifadeye dönüştürebilirsiniz.`;
    hdShadowAlert = `Geçici kanalın verdiği ani enerji artışıyla acele söz vermeyin; "${sunMeta.shadow}" gölgesine düşmeden kendi iç otoritenizi dinleyin.`;
  } else if (ownReinforcedTrigger) {
    hdActivationMode = 'OWN_GATE_REINFORCED';
    const ownMeta = GATE_TITLES[ownReinforcedTrigger.gate] || sunMeta;
    hdShortTag = `✦ ${ownReinforcedTrigger.gate}. Öz Kapın Aktif`;
    hdStatusBadge = `✦ Doğum Tasarımındaki ${ownReinforcedTrigger.gate}. Kapı Güçleniyor (${resolvedCity})`;
    hdLightLesson = `Bugün ${resolvedCity} konumuna göre aktif olan ${ownReinforcedTrigger.labelTr} geçişi zaten sizin doğum tasarımınızda tanımlı! Doğuştan taşıdığınız "${ownMeta.title}" kapasitesi ve "${ownMeta.gift}" armağanı bugün çok daha akıcı ve görünür çalışır; aynı zamanda ${resolvedCity} yerel ufkundaki ${horizonGL.gate}. Kapı (${horizonMeta.title}) çevreyle uyumunuzu destekliyor.`;
    hdShadowAlert = `Alışık olduğunuz bu güçlü enerjiyi aşırı zorlamaya çevirmeyin; "${ownMeta.shadow}" gölgesine kaydığınızı fark ettiğiniz an nefesinize dönün.`;
  }

  const humanDesign: HumanDesignDailySeal = {
    sunGate: sunGL.gate,
    sunLine: sunGL.line,
    sunTitle: sunMeta.title,
    earthGate: earthGL.gate,
    earthLine: earthGL.line,
    earthTitle: earthMeta.title,
    moonGate: moonGL.gate,
    moonLine: moonGL.line,
    localHorizonGate: horizonGL.gate,
    localHorizonLine: horizonGL.line,
    localHorizonTitle: horizonMeta.title,
    cityName: resolvedCity,
    activationMode: hdActivationMode,
    sourceLabel: `☉ Güneş ${sunGL.gate}.${sunGL.line} • ⊕ Dünya ${earthGL.gate}.${earthGL.line} • 📍 ${resolvedCity} Ufku ${horizonGL.gate}.${horizonGL.line}`,
    personalStatusBadge: hdStatusBadge,
    shortTag: hdShortTag,
    colorHex: '#34D399',
    lightLesson: hdLightLesson,
    shadowAlert: hdShadowAlert,
    dailyIntention: `“Bugün ${sunGL.gate}. Kapının '${sunMeta.shadow}' gölgesini bırakıyor, '${sunMeta.gift}' armağanını kendi merkezimde dinginlikle yaşıyorum.”`,
  };

  const synthesisLine = `${kabbalah.sefirahName} (${kabbalah.shortTag}) • ${tarotDecan.cardName} • ${rune.glyph} ${rune.name} • HD ${sunGL.gate}.${sunGL.line} (${hdShortTag})`;

  return {
    kabbalah,
    tarotDecan,
    rune,
    humanDesign,
    synthesisLine,
  };
}

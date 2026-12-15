import { calculateNameAnalysis, calculateLifePath } from '@/utils/numerologyCalculator';

export type ArcanaSlotRole = 'personality' | 'soul' | 'shadow' | 'name' | 'annual';

export interface MajorArcanaCard {
  number: number; // 0..21
  roman: string;
  name: string;
  subtitle: string;
  hebrewLetter: string;
  treeOfLifePath: string;
  astroCorrespondence: string;
  element: string;
  color: string;
  essence: string;
  lightGift: string;
  shadowTrap: string;
  spiritualPractice: string;
  // Position-contextual fields so every slot renders a distinct, role-specific interpretation
  slotRole?: ArcanaSlotRole;
  slotBadgeLabel?: string;
  calculationNote?: string;
  resonanceNote?: string;
  positionSummary?: string;
  primaryBoxTitle?: string;
  primaryBoxTone?: 'emerald' | 'rose' | 'indigo' | 'amber';
  primaryBoxText?: string;
  secondaryBoxTitle?: string;
  secondaryBoxTone?: 'rose' | 'emerald' | 'amber' | 'slate';
  secondaryBoxText?: string;
  practiceTitle?: string;
  practiceText?: string;
}

export interface AnnualArcanaTimelineItem {
  year: number;
  offset: -1 | 0 | 1;
  periodLabel: string;
  arcana: MajorArcanaCard;
}

export interface TarotArcanaAnalysisResult {
  personalInfo: {
    fullName: string;
    givenName?: string;
    surname?: string;
    birthDate: string;
    targetYear: number;
  };
  personalityArcana: MajorArcanaCard;
  soulArcana: MajorArcanaCard | null;
  shadowArcana: MajorArcanaCard | null;
  nameArcana: MajorArcanaCard | null;
  annualArcana: MajorArcanaCard | null;
  annualTimeline?: AnnualArcanaTimelineItem[] | null;
  trinitySynthesis: string;
  actionGuidance: string[];
  isUnlocked: boolean;
}

export const MAJOR_ARCANA_DATA: Record<number, MajorArcanaCard> = {
  0: {
    number: 0,
    roman: '0 / XXII',
    name: 'Mecnun (Saf Ruh & Özgür Yolcu)',
    subtitle: 'Sıfır Noktası, Koşulsuz Güven ve Yeni Döngü',
    hebrewLetter: 'İbrani Harfi: Alef (א • Yaşam Soluğu)',
    treeOfLifePath: 'Hayat Ağacı 11. Patika (Taç [Keter] – Bilgelik [Hokmah])',
    astroCorrespondence: 'Hava Elementi • Uranüs',
    element: 'Hava',
    color: '#38BDF8',
    essence:
      'Kalıpların dışına çıkabilen, bilinmeyene güvenle adım atan özgür ve saf yaratıcı potansiyeli temsil eder.',
    lightGift: 'Korkusuz yenilikçilik, yüksek sezgi, sıfırdan başlama cesareti ve doğaçlama bilgeliği.',
    shadowTrap: 'Köksüzlük, başladığı işi yarım bırakma, sorumluluktan kaçış veya plansız savrulma.',
    spiritualPractice:
      'Özgürlüğünüzü küçük ama düzenli günlük adımlarla toprağa bağlayın; sezginizi somut bir plana dökün.',
  },
  1: {
    number: 1,
    roman: 'I',
    name: 'Büyücü (İrade & Yaratıcı Kanal)',
    subtitle: 'Düşünceyi Maddeye İndiren Bilinçli Odak',
    hebrewLetter: 'İbrani Harfi: Bet (ב • Tapınak / Ev)',
    treeOfLifePath: 'Hayat Ağacı 12. Patika (Taç [Keter] – İdrak [Binah])',
    astroCorrespondence: 'Merkür',
    element: 'Hava',
    color: '#F59E0B',
    essence:
      'Dört elementi (düşünce, duygu, irade ve madde) tek bir niyet etrafında toplayıp gerçeğe dönüştürme ustalığıdır.',
    lightGift: 'Keskin zekâ, güçlü hitabet, hızlı çözüm üretme, öncü inisiyatif ve yüksek odaklanma.',
    shadowTrap: 'Zihinsel kurnazlık, enerjiyi aynı anda çok fazla projeye dağıtma veya kendi gücünden şüphe etme.',
    spiritualPractice:
      'Aynı anda tek bir ana esere odaklanın; sözünüzün ve niyetinizin kurucu gücünü bilinçle kullanın.',
  },
  2: {
    number: 2,
    roman: 'II',
    name: 'Azize (Sırların Bekçisi & Derin Sezgi)',
    subtitle: 'Perdenin Ardındaki Bilgelik ve Sessiz İdrak',
    hebrewLetter: 'İbrani Harfi: Gimel (ג • Hafıza Köprüsü)',
    treeOfLifePath: 'Hayat Ağacı 13. Patika (Taç [Keter] – Kalp [Tiferet])',
    astroCorrespondence: 'Ay',
    element: 'Su',
    color: '#818CF8',
    essence:
      'Görünmeyeni okuyan, rüyalar, semboller ve kalp sessizliği üzerinden hakikate ulaşan içsel bilgedir.',
    lightGift: 'Kusursuz sezgi, derin psikolojik kavrayış, sırdaşlık ve kadim ilimlere doğal yatkınlık.',
    shadowTrap: 'Aşırı içe kapanma, bildiğini ifade etmekten çekinme, duygusal mesafe veya pasif bekleme.',
    spiritualPractice:
      'İçsel sezgilerinizi rüya ve tefekkür günlüğüne kaydedin; doğru zamanda bilginizi dünyayla paylaşın.',
  },
  3: {
    number: 3,
    roman: 'III',
    name: 'İmparatoriçe (Bereket, Doğurganlık & Estetik)',
    subtitle: 'Yaşamı Besleyen, Büyüten ve Güzelleştiren Doğa',
    hebrewLetter: 'İbrani Harfi: Dalet (ד • Bereket Kapısı)',
    treeOfLifePath: 'Hayat Ağacı 14. Patika (Bilgelik [Hokmah] – İdrak [Binah])',
    astroCorrespondence: 'Venüs',
    element: 'Toprak',
    color: '#34D399',
    essence:
      'Dokunduğu her fikri, bahçeyi, projeyi ve ilişkiyi besleyip meyveye dönüştüren bereketli üretim gücüdür.',
    lightGift: 'Yaratıcı üretkenlik, sanatsal zarafet, şefkatli kapsayıcılık ve maddi-manevi bolluk çekimi.',
    shadowTrap: 'Aşırı korumacılıkla boğma, konfor alanına hapsolma veya kendi bakımını ihmal edip tükenme.',
    spiritualPractice:
      'Doğayla, sanatla ve somut üretimle bağınızı canlı tutun; verirken almayı da gönül rahatlığıyla kabul edin.',
  },
  4: {
    number: 4,
    roman: 'IV',
    name: 'İmparator (Nizam, Otorite & Kurucu Mimari)',
    subtitle: 'Kaosu Düzene Çeviren Sarsılmaz Çatı',
    hebrewLetter: 'İbrani Harfi: He (ה • Görüş Penceresi)',
    treeOfLifePath: 'Hayat Ağacı 15. Patika (Bilgelik [Hokmah] – Kalp [Tiferet])',
    astroCorrespondence: 'Koç Burcu',
    element: 'Ateş',
    color: '#EF4444',
    essence:
      'Sınır çizen, koruyan, kurum ve sistem inşa eden, kriz anında sorumluluk alan kurucu iradedir.',
    lightGift: 'Stratejik liderlik, kararlılık, güven veren otorite, disiplin ve kalıcı yapı kurma kudreti.',
    shadowTrap: 'Katılık, aşırı kontrol takıntısı, duyguları bastırma veya her yükü tek başına sırtlanmaya çalışma.',
    spiritualPractice:
      'Gücünüzü baskıyla değil adalet ve esneklikle yönetin; güvenip görev devretmeyi öğrenin.',
  },
  5: {
    number: 5,
    roman: 'V',
    name: 'Aziz (Kadim Öğretmen & Manevi Köprü)',
    subtitle: 'Hikmet Geleneği, Etik ve Rehberlik',
    hebrewLetter: 'İbrani Harfi: Vav (ו • Gök-Yer Bağlantısı)',
    treeOfLifePath: 'Hayat Ağacı 16. Patika (Bilgelik [Hokmah] – Merhamet [Hesed])',
    astroCorrespondence: 'Boğa Burcu',
    element: 'Toprak',
    color: '#D4AF37',
    essence:
      'Yüksek hakikatleri insanların anlayabileceği dile tercüme eden öğretmen, danışman ve ahlaki pusuladır.',
    lightGift: 'Derin öğreticilik, güvenilir danışmanlık, kök değerlere bağlılık ve insanları ortak ilkede birleştirme.',
    shadowTrap: 'Kalıplara aşırı sıkışma, yeniliğe direnç, katı yargılayıcılık veya toplum onayına bağımlılık.',
    spiritualPractice:
      'Öğrendiğiniz her bilgiyi kendi deneyiminizle sınayın; yargılamadan yol gösterin.',
  },
  6: {
    number: 6,
    roman: 'VI',
    name: 'Âşıklar (Kutsal Seçim & İkiliklerin Birliği)',
    subtitle: 'Kalp Hizalanması, Değerler ve İlişki Aynası',
    hebrewLetter: 'İbrani Harfi: Zayin (ז • Ayırt Ediş Kılıcı)',
    treeOfLifePath: 'Hayat Ağacı 17. Patika (İdrak [Binah] – Kalp [Tiferet])',
    astroCorrespondence: 'İkizler Burcu',
    element: 'Hava',
    color: '#F472B6',
    essence:
      'Zihin ile kalbi, eril ile dişili uzlaştıran; hayat yolculuğunu bilinçli ve bütünlüklü seçimlerle şekillendiren arketiptir.',
    lightGift: 'Yüksek uyum ve diplomasi, samimi bağ kurma, estetik duyarlılık ve kalpten gelen doğru seçimler.',
    shadowTrap: 'Kronik kararsızlık, iki seçenek arasında uzun süre asılı kalma veya kendini ilişkide unutma.',
    spiritualPractice:
      'Kararlarınızı kaybetme korkusuyla değil, öz değerlerinizle tam uyumlu olup olmadığına bakarak netleştirin.',
  },
  7: {
    number: 7,
    roman: 'VII',
    name: 'Savaş Arabası (Muzaffer İrade & Yönelim)',
    subtitle: 'Zıt Güçleri Tek Hedefe Süren Öz-Denetim',
    hebrewLetter: 'İbrani Harfi: Het (ח • Koruyucu Zırh)',
    treeOfLifePath: 'Hayat Ağacı 18. Patika (İdrak [Binah] – Kudret [Gevurah])',
    astroCorrespondence: 'Yengeç Burcu',
    element: 'Su',
    color: '#06B6D4',
    essence:
      'Duygusal dalgaları ve zıt dürtüleri dizginleyip hedefe doğru kararlılıkla ilerleyen zafer bilincidir.',
    lightGift: 'Yüksek odak, engelleri aşma azmi, bağımsız hareket yeteneği ve kararlı ilerleme.',
    shadowTrap: 'Aşırı hırsla tükenme, dinlenmeyi unutma, duygusal zırhın içine kapanma veya yönsüz hız.',
    spiritualPractice:
      'Hız kadar rotanın doğruluğunu da kontrol edin; bedeninize ve kalbinize bilinçli mola hakkı tanıyın.',
  },
  8: {
    number: 8,
    roman: 'VIII',
    name: 'Güç (İçsel Simya & Şefkatli Kudret)',
    subtitle: 'Nefsi Zorla Değil Sevgi ve Sabırla Ehlileştirmek',
    hebrewLetter: 'İbrani Harfi: Tet (ט • Yaşam Kudreti)',
    treeOfLifePath: 'Hayat Ağacı 19. Patika (Merhamet [Hesed] – Kudret [Gevurah])',
    astroCorrespondence: 'Aslan Burcu',
    element: 'Ateş',
    color: '#FB923C',
    essence:
      'Kaba kuvvet yerine sükûnet, öz-şefkat ve sarsılmaz içsel cesaretle en sert fırtınaları yatıştıran olgunluktur.',
    lightGift: 'Sakin karizma, yüksek dayanıklılık, öfkeyi yaratıcı tutkuya dönüştürme ve şefkatli liderlik.',
    shadowTrap: 'Bastırılmış öfke patlamaları, gurur yüzünden destek istememe veya öz-değer dalgalanması.',
    spiritualPractice:
      'İçinizdeki tutkulu ateşi bastırmak yerine hareket, sanat ve cesur üretimle sağlıklı kanallara akıtın.',
  },
  9: {
    number: 9,
    roman: 'IX',
    name: 'Ermiş (İçsel Fener & Hikmet Yalnızlığı)',
    subtitle: 'Kalabalığın Ötesindeki Hakikat Arayışı',
    hebrewLetter: 'İbrani Harfi: Yod (י • İlahi Kıvılcım)',
    treeOfLifePath: 'Hayat Ağacı 20. Patika (Merhamet [Hesed] – Kalp [Tiferet])',
    astroCorrespondence: 'Başak Burcu',
    element: 'Toprak',
    color: '#A78BFA',
    essence:
      'Dış gürültüden çekilip kendi iç fenerini yakan, derin araştırma ve tefekkürle yolu aydınlatan bilgedir.',
    lightGift: 'Derin uzmanlık, analitik berraklık, içsel tamlık, ağırbaşlı rehberlik ve hakikat sadakati.',
    shadowTrap: 'Aşırı izolasyon, insanlardan uzaklaşma, kusur arayıcı eleştiri veya aşırı kuşkuculuk.',
    spiritualPractice:
      'Verimli yalnızlık zamanlarınızı koruyun ancak iç fenerinizi yol arayanlarla paylaşmaktan geri durmayın.',
  },
  10: {
    number: 10,
    roman: 'X',
    name: 'Kader Çarkı (Döngülerin Efendisi & Fırsat)',
    subtitle: 'Değişimin Merkezindeki Dingin Nokta',
    hebrewLetter: 'İbrani Harfi: Kaf (כ • Nasip Avucu)',
    treeOfLifePath: 'Hayat Ağacı 21. Patika (Merhamet [Hesed] – Zafer [Netzach])',
    astroCorrespondence: 'Jüpiter',
    element: 'Ateş',
    color: '#A855F7',
    essence:
      'Yaşamın iniş ve çıkışlarını büyük kozmik ritim içinde okuyan, doğru zamanlamayı yakalayan dönüşüm kapısıdır.',
    lightGift: 'Yüksek esneklik, eşzamanlılıkları yakalama, krizleri fırsata çevirme ve geniş vizyon.',
    shadowTrap: 'Kadercilikle sorumluluğu bırakma, değişime direnme veya hazırlığı ihmal edip şansa sığınma.',
    spiritualPractice:
      'Çark dönerken kenarına tutunup savrulmak yerine merkezdeki dingin gözlemci konumunda kalın.',
  },
  11: {
    number: 11,
    roman: 'XI',
    name: 'Adalet (Kozmik Denge & Hakikat Terazisi)',
    subtitle: 'Sebep-Sonuç Yasası, Dürüstlük ve Berrak Karar',
    hebrewLetter: 'İbrani Harfi: Lamed (ל • Denge Öğretisi)',
    treeOfLifePath: 'Hayat Ağacı 22. Patika (Kudret [Gevurah] – Kalp [Tiferet])',
    astroCorrespondence: 'Terazi Burcu',
    element: 'Hava',
    color: '#10B981',
    essence:
      'Her eylemin karşılığını tartarak tam denge kuran, tarafsız vicdan ve keskin hakikat bilincidir.',
    lightGift: 'Adil muhakeme, dürüstlük, hukuki ve stratejik denge, karmik berraklık ve netlik.',
    shadowTrap: 'Kendine ve başkalarına karşı acımasız yargıçlık veya aşırı tartmaktan doğan karar felci.',
    spiritualPractice:
      'Adaleti merhametle birleştirin; kendinize karşı da başkalarına olduğunuz kadar adil olun.',
  },
  12: {
    number: 12,
    roman: 'XII',
    name: 'Asılan Adam (Teslimiyet & Farklı Bakış)',
    subtitle: 'Eski Kalıbı Bırakarak Gelen Aydınlanma',
    hebrewLetter: 'İbrani Harfi: Mem (מ • İlksel Sular)',
    treeOfLifePath: 'Hayat Ağacı 23. Patika (Kudret [Gevurah] – Zihin [Hod])',
    astroCorrespondence: 'Su Elementi • Neptün',
    element: 'Su',
    color: '#3B82F6',
    essence:
      'Zorlamayı bıraktığı anda herkesin baktığından farklı bir açıdan hakikati gören derin kavrayış arketipidir.',
    lightGift: 'Özgün perspektif, derin empati, ego direncini bırakma ve ruhsal kavrayış.',
    shadowTrap: 'Kurban psikolojisi, kronik erteleme, gereksiz öz-feda veya hareketsiz asılı kalma.',
    spiritualPractice:
      'Duraksama dönemlerini ceza değil, bakış açınızı yenileyen bir kuluçka evresi olarak değerlendirin.',
  },
  13: {
    number: 13,
    roman: 'XIII',
    name: 'Ölüm / Dönüşüm (Simyasal Yeniden Doğuş)',
    subtitle: 'Ömrünü Tamamlamış Olanı Bırakıp Yeniye Yer Açmak',
    hebrewLetter: 'İbrani Harfi: Nun (נ • Yenilenen Tohum)',
    treeOfLifePath: 'Hayat Ağacı 24. Patika (Kalp [Tiferet] – Zafer [Netzach])',
    astroCorrespondence: 'Akrep Burcu',
    element: 'Su',
    color: '#6366F1',
    essence:
      'Sahte kabukları soyup özü serbest bırakan, bitişlerin içinden en güçlü başlangıçları doğuran simyacıdır.',
    lightGift: 'Köklü yenilenme gücü, krizlerden güçlenerek çıkma, derin şifacılık ve cesaret.',
    shadowTrap: 'Biten ilişki veya kimliklere tutunma, değişim korkusu ya da öfkeyle köprüleri yakma.',
    spiritualPractice:
      'Size artık hizmet etmeyen alışkanlık ve yükleri şükranla uğurlayın; boşalan alan yeni filiz içindir.',
  },
  14: {
    number: 14,
    roman: 'XIV',
    name: 'Denge (Simyasal Ölçü & Şifalı Sentez)',
    subtitle: 'Ateş ile Suyu Aynı Kadehte Buluşturan Uyum',
    hebrewLetter: 'İbrani Harfi: Samekh (ס • Koruyucu Dayanak)',
    treeOfLifePath: 'Hayat Ağacı 25. Patika (Kalp [Tiferet] – Temel [Yesod])',
    astroCorrespondence: 'Yay Burcu',
    element: 'Ateş',
    color: '#14B8A6',
    essence:
      'Aşırılıkları orta yolda buluşturan, farklı disiplinleri ve duyguları tek bir şifalı sentezde birleştiren ustalıktır.',
    lightGift: 'İçsel huzur, şifalı arabuluculuk, sabırlı sentez yeteneği ve sürdürülebilir yaşam ritmi.',
    shadowTrap: 'Uyum adına kendi sınırını silikleştirme, iki uç arasında savrulma veya sabırsızlık.',
    spiritualPractice:
      'Yaşamınızda çalışma, dinlenme, madde ve mana arasındaki altın ölçüyü bilinçle koruyun.',
  },
  15: {
    number: 15,
    roman: 'XV',
    name: 'Şeytan / Gölge (Madde Sınavı & Özgürleşme)',
    subtitle: 'Bağımlılıkları ve Korkuları Fark Ederek Zincir Kırmak',
    hebrewLetter: 'İbrani Harfi: Ayin (ע • Gölgeyi Gören Göz)',
    treeOfLifePath: 'Hayat Ağacı 26. Patika (Kalp [Tiferet] – Zihin [Hod])',
    astroCorrespondence: 'Oğlak Burcu',
    element: 'Toprak',
    color: '#DC2626',
    essence:
      'Maddi dünyanın çekim gücünü, hırsı ve insanın kendi boynuna geçirdiği görünmez zincirleri gösteren uyanış aynasıdır.',
    lightGift: 'Güçlü maddi inşa kudreti, insan psikolojisini okuma, yüksek çekim gücü ve bağlardan özgürleşme.',
    shadowTrap: 'Takıntı, güç/para/onay bağımlılığı, manipülasyon veya kaybetme korkusuna teslim olma.',
    spiritualPractice:
      'Sizi yöneten arzu ve korkulara dürüstçe bakın; fark edilen hiçbir zincir sizi tutsak edemez.',
  },
  16: {
    number: 16,
    roman: 'XVI',
    name: 'Yıkılan Kule (Hakikat Şimşeği & Özgürleşme)',
    subtitle: 'Sahte Yapıları Yıkıp Öz Hakikati Açığa Çıkarmak',
    hebrewLetter: 'İbrani Harfi: Pe (פ • Hakikat Sözü)',
    treeOfLifePath: 'Hayat Ağacı 27. Patika (Zafer [Netzach] – Zihin [Hod])',
    astroCorrespondence: 'Mars',
    element: 'Ateş',
    color: '#F97316',
    essence:
      'Eğreti temeller üzerine kurulu yanılsamaları tek bir aydınlanma şimşeğiyle dağıtan radikal uyanış gücüdür.',
    lightGift: 'Cesur atılım, sahteliğe tahammülsüzlük, kriz anında hızlı uyanış ve yeniden inşa kudreti.',
    shadowTrap: 'Kaos döngüsü, ani öfkeyle yıkıcılık veya kaçınılmaz yenilenmeye inatla direnme.',
    spiritualPractice:
      'Hayatınızda zamanında bilinçli yenilenmeler yaparak enerjinin sıkışıp patlamasını önleyin.',
  },
  17: {
    number: 17,
    roman: 'XVII',
    name: 'Yıldız (Kutsal Umut, İlham & Kozmik Rehberlik)',
    subtitle: 'Fırtına Sonrası Berrak Gökyüzü ve Saf Akış',
    hebrewLetter: 'İbrani Harfi: Tzadi (צ • Tefekkür & Meditasyon)',
    treeOfLifePath: 'Hayat Ağacı 28. Patika (Zafer [Netzach] – Temel [Yesod])',
    astroCorrespondence: 'Kova Burcu',
    element: 'Hava',
    color: '#38BDF8',
    essence:
      'İlahi ilham kanallarını açan, çevresine umut, vizyon ve ruhsal yenilenme suyu taşıyan kutup yıldızıdır.',
    lightGift: 'Vizyoner ilham, şifa verici iyimserlik, özgün yaratıcılık ve topluma ışık tutma.',
    shadowTrap: 'Ayakları yere basmayan hayalcilik, ani umutsuzluk dalgası veya kendi değerini küçümseme.',
    spiritualPractice:
      'Gelecek vizyonunuzu somut adımlarla birleştirin; özgün yeteneğinizi saklamadan paylaşın.',
  },
  18: {
    number: 18,
    roman: 'XVIII',
    name: 'Ay (Bilinçdışı Okyanus & Sezgi Eşiği)',
    subtitle: 'Yanılsama Sislerinin İçinden Sezgiyle Geçmek',
    hebrewLetter: 'İbrani Harfi: Kof (ק • Rüya Kapısı)',
    treeOfLifePath: 'Hayat Ağacı 29. Patika (Zafer [Netzach] – Dünya [Malkuth])',
    astroCorrespondence: 'Balık Burcu',
    element: 'Su',
    color: '#C084FC',
    essence:
      'Rüyaların, atalardan gelen hafızanın, derin hayal gücünün ve korkuların ardındaki gizli hazinenin kapısıdır.',
    lightGift: 'Derin sanatsal ve sezgisel hayal gücü, rüya okuma, güçlü empati ve görünmeyeni hissetme.',
    shadowTrap: 'Evham, kuruntu, aldanma sisi veya geçmiş korkuların bugünkü kararları gölgelemesi.',
    spiritualPractice:
      'Gece yükselen korku ve kuruntularla hüküm vermeyin; sabah berraklığını ve somut doğrulamayı bekleyin.',
  },
  19: {
    number: 19,
    roman: 'XIX',
    name: 'Güneş (Berrak Bilinç, Neşe & Yaşam Zaferi)',
    subtitle: 'Gölgeleri Dağıtan Saf Işık ve Üretken Neşe',
    hebrewLetter: 'İbrani Harfi: Reş (ר • Aydınlık Zihin)',
    treeOfLifePath: 'Hayat Ağacı 30. Patika (Zihin [Hod] – Temel [Yesod])',
    astroCorrespondence: 'Güneş',
    element: 'Ateş',
    color: '#FACC15',
    essence:
      'Samimiyet, canlılık, görünür başarı ve bulunduğu her ortamı ısıtan cömert kalp ışığıdır.',
    lightGift: 'Doğal sıcaklık, yüksek başarı ve görünürlük, berrak iletişim ve yaşama sevinci.',
    shadowTrap: 'Alkış ve onay bağımlılığı, benmerkezcilik veya her zaman güçlü görünme baskısı.',
    spiritualPractice:
      'İçinizdeki doğal neşeyi ve üretkenliği paylaşın; kırılganlığınızı saklamadan bütünlüğünüzle parlayın.',
  },
  20: {
    number: 20,
    roman: 'XX',
    name: 'Mahkeme / Uyanış (Üst Çağrı & Yeniden Doğuş)',
    subtitle: 'Ruhun Asıl Görev Çağrısını Duyup Ayağa Kalkması',
    hebrewLetter: 'İbrani Harfi: Şin (ש • Kutsal Ruh Ateşi)',
    treeOfLifePath: 'Hayat Ağacı 31. Patika (Zihin [Hod] – Dünya [Malkuth])',
    astroCorrespondence: 'Ateş & Ruh • Plüton',
    element: 'Ateş',
    color: '#F43F5E',
    essence:
      'Geçmiş deneyimlerin muhasebesini tamamlayıp affedişle özgürleşen ve daha yüksek bir yaşam misyonuna uyanan bilinçtir.',
    lightGift: 'Güçlü içsel görev bilinci, geçmişi şifalandırma, insanları uyandırma ve ikinci bahar yenilenmesi.',
    shadowTrap: 'Geçmiş hatalar için bitmeyen suçluluk, içsel çağrıyı erteleme veya sert öz-eleştiri.',
    spiritualPractice:
      'Geçmiş benliğinizi affedin; içinizde uzun süredir seslenen asıl mesleki ve ruhsal çağrıya adım atın.',
  },
  21: {
    number: 21,
    roman: 'XXI',
    name: 'Dünya (Kozmik Bütünlük & Üstatlık Tacı)',
    subtitle: 'Dört Elementin Uyumlu Dansı ve Tamamlanma',
    hebrewLetter: 'İbrani Harfi: Tav (ת • Kozmik Mühür)',
    treeOfLifePath: 'Hayat Ağacı 32. Patika (Temel [Yesod] – Dünya [Malkuth])',
    astroCorrespondence: 'Satürn • Toprak',
    element: 'Toprak',
    color: '#2DD4BF',
    essence:
      'Ruhsal vizyonu fiziksel dünyada somut bir esere dönüştürüp döngüyü başarıyla tamamlayan bütünlük kartıdır.',
    lightGift: 'Evrensel vizyon, başladığı büyük döngüleri taçlandırma, geniş ufuk ve içsel tamlık.',
    shadowTrap: 'Tamamlamaktan çekinip son adımda oyalanma veya yeni döngüye geçmekte isteksizlik.',
    spiritualPractice:
      'Yarım kalan döngüleri tamamlayıp onurlandırın; ustalığınızı sınırların ötesine taşıyın.',
  },
};

function sumDigits(n: number): number {
  return String(Math.abs(Math.round(n)))
    .split('')
    .reduce((acc, d) => acc + (parseInt(d, 10) || 0), 0);
}

function reduceToArcana(n: number): number {
  let val = Math.abs(Math.round(n));
  if (val === 22 || val === 0) return 0;
  while (val > 22) {
    val = sumDigits(val);
    if (val === 22) return 0;
  }
  return val;
}

/**
 * Authentic Mary K. Greer Tarot Birth & Growth Number Reduction (Tarot for Your Self, 1984 / Tarot Constellations, 1987):
 * 1. Format date as 4 two-digit parts: MM + DD + CC + YY = S0
 * 2. If S0 >= 100 (3-digit total), take the FIRST TWO digits + LAST digit (e.g. 134 -> 13 + 4 = 17; 128 -> 12 + 8 = 20).
 * 3. If still > 22 (e.g. 23..99), sum its two digits (e.g. 99 -> 9 + 9 = 18; 23 -> 2 + 3 = 5).
 * Returns primary number in 1..22 (where 22 corresponds to Major Arcana 0 / XXII The Fool) and exact pen-and-paper trace.
 */
function computeGreerDateReduction(
  month: number,
  day: number,
  fourDigitYear: number
): { primaryNum: number; cardIdx: number; trace: string } {
  const cc = Math.floor(fourDigitYear / 100);
  const yy = fourDigitYear % 100;
  const s0 = month + day + cc + yy;

  const steps: string[] = [
    `${String(month).padStart(2, '0')} + ${String(day).padStart(2, '0')} + ${String(cc).padStart(2, '0')} + ${String(yy).padStart(2, '0')} = ${s0}`,
  ];

  let cur = s0;
  if (cur >= 100) {
    const firstTwo = Math.floor(cur / 10);
    const lastDigit = cur % 10;
    const next = firstTwo + lastDigit;
    steps.push(`${firstTwo} + ${lastDigit} = ${next}`);
    cur = next;
  }
  while (cur > 22) {
    const d1 = Math.floor(cur / 10);
    const d2 = cur % 10;
    const next = d1 + d2;
    steps.push(`${d1} + ${d2} = ${next}`);
    cur = next;
  }

  const cardIdx = cur === 22 ? 0 : cur;
  return {
    primaryNum: cur, // 1..22
    cardIdx, // 0..21
    trace: steps.join(' → '),
  };
}

/**
 * 9 Tarot Constellations (Mary K. Greer — Tarot Constellations):
 * Groups all 22 Major Arcana by their single-digit Soul Root (1..9).
 * Roots 1..4 have 3 cards each; Roots 5..9 have 2 cards each (14..18 are the "Nighttime Cards").
 */
const TAROT_CONSTELLATIONS: Record<number, number[]> = {
  1: [1, 10, 19],
  2: [2, 11, 20],
  3: [3, 12, 21],
  4: [4, 13, 0], // 0 = 22 (Mecnun)
  5: [5, 14],
  6: [6, 15],
  7: [7, 16],
  8: [8, 17],
  9: [9, 18],
};

function getSoulRootFromPrimary(primaryNum: number): { soulRoot: number; soulStepNote: string } {
  if (primaryNum === 22) {
    return { soulRoot: 4, soulStepNote: '22 → 2 + 2 = 4 (IV. İmparator Kök Ailesi)' };
  }
  if (primaryNum === 19) {
    return {
      soulRoot: 1,
      soulStepNote: '19 → 1 + 9 = 10 → 1 + 0 = 1 (Özel 19/10/1 Güneş–Çark–Büyücü Üçlüsü)',
    };
  }
  if (primaryNum >= 10 && primaryNum <= 21) {
    const d1 = Math.floor(primaryNum / 10);
    const d2 = primaryNum % 10;
    const root = d1 + d2;
    return {
      soulRoot: root,
      soulStepNote: `${primaryNum} → ${d1} + ${d2} = ${root}`,
    };
  }
  // primaryNum is already a single digit 1..9
  return {
    soulRoot: primaryNum,
    soulStepNote: `Doğrudan Tek Basamak Öz Kök (${primaryNum}) — Birleşik Kişilik & Ruh Arkanası`,
  };
}

function buildNighttimeIntegratedShadowCard(
  personalityBase: MajorArcanaCard,
  soulBase: MajorArcanaCard,
  primaryNum: number,
  soulRoot: number
): MajorArcanaCard {
  const pShort = personalityBase.name.split(' (')[0];
  const sShort = soulBase.name.split(' (')[0];
  return {
    number: personalityBase.number,
    roman: `${personalityBase.roman}/${soulBase.roman}`,
    name: `Gece Kuşağı İçselleştirilmiş Gölgesi (${pShort} & ${sShort})`,
    subtitle: 'XIV–XVIII Gece Kartları Yasası • Dışsal Değil Doğuştan Bütünleşik Gölge',
    hebrewLetter: `${personalityBase.hebrewLetter.replace('İbrani Harfi: ', '')} & ${soulBase.hebrewLetter.replace('İbrani Harfi: ', '')}`,
    treeOfLifePath: `${soulRoot}. Takımyıldız Ailesi (${soulBase.roman} – ${personalityBase.roman} İkili Kuşağı)`,
    astroCorrespondence: `${personalityBase.astroCorrespondence} ⇄ ${soulBase.astroCorrespondence}`,
    element: `${personalityBase.element} & ${soulBase.element}`,
    color: '#F43F5E',
    essence: '',
    lightGift: '',
    shadowTrap: `${personalityBase.shadowTrap} / ${soulBase.shadowTrap}`,
    spiritualPractice: personalityBase.spiritualPractice,
    slotRole: 'shadow',
    slotBadgeLabel: '3. Gece Kuşağı (XIV–XVIII) • İçselleştirilmiş Gölge Dinamiği',
    calculationNote: `${soulRoot}. Takımyıldız Ailesi yalnızca 2 karttan (${soulBase.roman} ve ${personalityBase.roman}) oluşur; ikisi de doğum çiftinizde aktiftir`,
    positionSummary: `Kadim Tarot Takımyıldızları (Tarot Constellations) sisteminde 14 (Denge) ile 18 (Ay) arasındaki 5 karta "Gece Kartları" denir; Güneş sembolik olarak 14'te batar, bilinçdışı gece kuşağından geçip 19'da yeniden doğar. ${soulRoot} kök ailesinde 22 Büyük Arkana içinde üçüncü bir gizli kart bulunmadığı için ayrı bir dışsal gölge kartınız yoktur; gölge sınavınız dışarıya bastırılmak yerine doğrudan ${personalityBase.roman} ${pShort} ve ${soulBase.roman} ${sShort} çiftinizin içinde doğuştan bütünleşik çalışır. Bu yapı size insan psikolojisinin derinliklerine ve yaşamın gizemli yönlerine karşı doğal bir aşinalık verir.`,
    primaryBoxTitle: `⚠️ Çift Kutuplu İçsel Gölge Eşiği (${personalityBase.roman} & ${soulBase.roman})`,
    primaryBoxTone: 'rose',
    primaryBoxText: `Stres ve yorgunluk anlarında dış dünyadaki ${pShort} kutbunda "${personalityBase.shadowTrap.toLowerCase().replace(/\.$/, '')}", iç dünyadaki ${sShort} kutbunda ise "${soulBase.shadowTrap.toLowerCase().replace(/\.$/, '')}" eğilimi aynı anda tetiklenebilir.`,
    secondaryBoxTitle: '⚡ Gece Kuşağının Simyasal Ustalık Hediyesi',
    secondaryBoxTone: 'emerald',
    secondaryBoxText: `Gölgenizden kaçmak yerine onu tanıdığınızda; ${pShort} kartının vizyonu (${personalityBase.lightGift.toLowerCase().replace(/\.$/, '')}) ile ${sShort} kartının kök kudreti (${soulBase.lightGift.toLowerCase().replace(/\.$/, '')}) tek bir sarsılmaz bilgelikte birleşir.`,
    practiceTitle: 'Gece Kuşağı Dengeleme Anahtarı',
    practiceText: `${personalityBase.spiritualPractice} Aynı zamanda kök gücünüzü korumak için: ${soulBase.spiritualPractice}`,
  };
}

function buildContextualSlotCard(
  base: MajorArcanaCard,
  role: ArcanaSlotRole,
  calculationNote: string,
  opts: {
    targetYear?: number;
    yearOffset?: -1 | 0 | 1;
    resonanceNote?: string;
  } = {}
): MajorArcanaCard {
  const shortName = base.name.split(' (')[0];

  if (role === 'personality') {
    return {
      ...base,
      slotRole: role,
      calculationNote,
      positionSummary: `1. Doğum & Dış Kişilik Arkananız olarak ${base.roman} – ${shortName}; hayata adım attığınız ilk anda çevrenize yaydığınız doğal karakter imzasını, karar alma tarzınızı ve dünyadaki görünür yetenek sahnenizi temsil eder. ${base.essence}`,
      primaryBoxTitle: '✓ Dış Karakter & Doğal Yetenek Sahneniz',
      primaryBoxTone: 'emerald',
      primaryBoxText: `Sosyal ve mesleki hayatta sizi öne çıkaran temel güç: ${base.lightGift}`,
      secondaryBoxTitle: '⚖️ Karakterde Aşırılık Uyarısı',
      secondaryBoxTone: 'amber',
      secondaryBoxText: `Dış kimlikte aşırıya kaçıldığında dikkat edilmesi gereken nokta: ${base.shadowTrap}`,
      practiceTitle: 'Günlük Kişilik Pusulası',
      practiceText: base.spiritualPractice,
    };
  }

  if (role === 'soul') {
    return {
      ...base,
      slotRole: role,
      calculationNote,
      positionSummary: `2. Öz Ruh Arkananız olarak ${base.roman} – ${shortName}; toplumsal rollerin ve günlük koşturmacanın ötesinde kalbinizin derinliklerinde aradığınız hakiki anlamı, içsel huzur kaynağınızı ve ruhsal tekâmül yönünüzü gösterir. Dış kişiliğiniz ne kadar aktif olursa olsun ruhunuz asıl besini bu kapıdan alır.`,
      primaryBoxTitle: '✦ Ruhsal Tatmin & İçsel Üstatlık Kaynağınız',
      primaryBoxTone: 'indigo',
      primaryBoxText: `Kalbinizi besleyen ve size "doğru yoldayım" hissi veren öz nitelik: ${base.lightGift} (${base.subtitle}).`,
      secondaryBoxTitle: '🕯️ Ruhsal İhmal İşareti',
      secondaryBoxTone: 'amber',
      secondaryBoxText: `Ruhsal ihtiyacınızı ertelediğinizde iç dünyanızda belirebilecek sinyal: ${base.shadowTrap}`,
      practiceTitle: 'İçsel Merkezlenme Pratiği',
      practiceText: `Kalp pusulanızı canlı tutmak için: ${base.spiritualPractice}`,
    };
  }

  if (role === 'shadow') {
    return {
      ...base,
      slotRole: role,
      slotBadgeLabel: opts.resonanceNote || '3. Gizli Faktör • Gölge Öğretmen Arkanası',
      calculationNote,
      positionSummary: `3. Gizli Faktör (Gölge Öğretmen) Arkananız olan ${base.roman} – ${shortName}; kendi doğum takımyıldız ailenizde yer aldığı halde birincil Kişilik/Ruh hesabınızda görünmeyen üçüncü arketiptir. Jungcu Tarot geleneğinde bu kart, ilk başta kendinizde görmekte zorlandığınız veya dış dünyadaki insanlara yansıttığınız kör noktayı; fakat kucakladığınız anda en büyük öğretmeninize dönüşen gizli gücü temsil eder.`,
      primaryBoxTitle: '⚠️ Kör Nokta & Gölge Projeksiyon Sınavı',
      primaryBoxTone: 'rose',
      primaryBoxText: `Farkındalık dışı kaldığında başkalarında sizi en çok tetikleyen veya stres anında düşülen gölge kalıp: ${base.shadowTrap}`,
      secondaryBoxTitle: '⚡ Gizli Öğretmenin Ustalık Hediyesi',
      secondaryBoxTone: 'emerald',
      secondaryBoxText: `Takımyıldız ailenizin bu görünmeyen halkasını sahiplendiğinizde açılan yüksek kapasite: ${base.lightGift}`,
      practiceTitle: 'Gölge Öğretmenle Bütünleşme Pratiği',
      practiceText: base.spiritualPractice,
    };
  }

  if (role === 'name') {
    return {
      ...base,
      slotRole: role,
      calculationNote,
      resonanceNote: opts.resonanceNote,
      positionSummary: `4. İsim İfade Arkananız olan ${base.roman} – ${shortName}; adınızın ve soyadınızın harf titreşimleriyle seslendirildiği her anda auranızda çalışan iletişim, üretim ve mesleki temsil frekansıdır.${
        opts.resonanceNote ? ` ${opts.resonanceNote}` : ''
      }`,
      primaryBoxTitle: '✒️ Mesleki İmza & İfade Kanalınız',
      primaryBoxTone: 'amber',
      primaryBoxText: `İnsanlarla kurduğunuz iletişimde ve ürettiğiniz eserlerde parlayan doğal üslubunuz: ${base.lightGift}`,
      secondaryBoxTitle: '🎯 İletişimde Hassas Denge',
      secondaryBoxTone: 'slate',
      secondaryBoxText: `Kendinizi ifade ederken kaçınmanız gereken gölge ton: ${base.shadowTrap}`,
      practiceTitle: 'İsim Frekansını Parlatma Önerisi',
      practiceText: base.spiritualPractice,
    };
  }

  // role === 'annual'
  const yr = opts.targetYear || new Date().getFullYear();
  const offset = opts.yearOffset ?? 0;

  if (offset === -1) {
    return {
      ...base,
      slotRole: 'annual',
      slotBadgeLabel: `5A. ${yr} Geçen Yılın Devir & Kapanış Arkanası`,
      calculationNote,
      resonanceNote: opts.resonanceNote,
      positionSummary: `Geride bıraktığınız ${yr} yılının Büyüme Arkanası olan ${base.roman} – ${shortName}; bugünkü halinize hangi deneyimlerden geçerek geldiğinizi, geçen yıldan bu yıla devreden ruhsal mirası ve artık tamamlamanız gereken açık dosyaları gösterir.${
        opts.resonanceNote ? ` ${opts.resonanceNote}` : ''
      }`,
      primaryBoxTitle: `✓ ${yr} Yılından Devraldığınız Kazanım & Miras`,
      primaryBoxTone: 'indigo',
      primaryBoxText: `Geçen yıl "${base.subtitle}" dersinden kazandığınız ve bu yıl yanınızda taşıdığınız güç: ${base.lightGift}`,
      secondaryBoxTitle: `🕯️ Geçen Yıldan Taşınmaması Gereken Yük`,
      secondaryBoxTone: 'amber',
      secondaryBoxText: `${yr} döngüsünü sağlıklı kapatmak için geride bırakmanız gereken yorgunluk/tuzak: ${base.shadowTrap}`,
      practiceTitle: `${yr} → ${yr + 1} Devir & Kapanış Anahtarı`,
      practiceText: `Geçen yılın muhasebesini şükürle kapatmak için: ${base.spiritualPractice}`,
    };
  }

  if (offset === 1) {
    return {
      ...base,
      slotRole: 'annual',
      slotBadgeLabel: `5C. ${yr} Gelecek Yılın Hazırlık & Tohum Arkanası`,
      calculationNote,
      resonanceNote: opts.resonanceNote,
      positionSummary: `Önümüzdeki ${yr} yılında açılacak Büyüme Arkananız olan ${base.roman} – ${shortName}; şimdiden hangi becerileri güçlendirmeniz, hangi tohumları ekmeniz ve gelecek yılın ana dalgasına nasıl hazırlıklı girmeniz gerektiğini haber verir.${
        opts.resonanceNote ? ` ${opts.resonanceNote}` : ''
      }`,
      primaryBoxTitle: `🌱 ${yr} Yılında Açılacak Yeni Ufuk & Fırsat`,
      primaryBoxTone: 'emerald',
      primaryBoxText: `Gelecek yıl hayatınızda büyüyecek ana alan (${base.subtitle}): ${base.lightGift}`,
      secondaryBoxTitle: `🧭 Şimdiden Tedbir Alınacak Hassas Nokta`,
      secondaryBoxTone: 'amber',
      secondaryBoxText: `${yr} kapısına girerken hazırlıksız yakalanmamak için dikkat edilecek gölge eğilim: ${base.shadowTrap}`,
      practiceTitle: `${yr} Yılına Şimdiden Hazırlık Önerisi`,
      practiceText: base.spiritualPractice,
    };
  }

  return {
    ...base,
    slotRole: 'annual',
    slotBadgeLabel: `5B. ${yr} İçinde Bulunduğunuz Aktif Yıl Arkanası`,
    calculationNote,
    resonanceNote: opts.resonanceNote,
    positionSummary: `İçinde bulunduğunuz ${yr} yılının Aktif Dönüşüm Arkanası olan ${base.roman} – ${shortName}; şu an hayatınızın merkezinde çalışan ana sınavları, büyüme fırsatlarını ve bu yılı en yüksek verimle geçirmek için odaklanmanız gereken kapıyı gösterir.${
      opts.resonanceNote ? ` ${opts.resonanceNote}` : ''
    }`,
    primaryBoxTitle: `🌟 ${yr} Aktif Yıl Fırsat Penceresi & Ana Tema`,
    primaryBoxTone: 'emerald',
    primaryBoxText: `Bu yıl desteklenen büyüme alanı (${base.subtitle}): ${base.lightGift}`,
    secondaryBoxTitle: `🧭 ${yr} Yılında Kaçınılması Gereken Tuzak`,
    secondaryBoxTone: 'rose',
    secondaryBoxText: `Bu yıl enerjinizi tüketebilecek dikkat noktası: ${base.shadowTrap}`,
    practiceTitle: `${yr} Aktif Yıl Somut Eylem Ödevi`,
    practiceText: base.spiritualPractice,
  };
}

export class TarotArcanaEngine {
  public static analyze(
    fullName: string,
    birthDate: string,
    targetYear: number = new Date().getFullYear(),
    explicitSurname?: string
  ): Omit<TarotArcanaAnalysisResult, 'isUnlocked'> {
    const parts = birthDate.split('-');
    const year = parseInt(parts[0] || '1990', 10);
    const month = parseInt(parts[1] || '1', 10);
    const day = parseInt(parts[2] || '1', 10);

    // 1. Authentic Mary K. Greer Birth Reduction (MM + DD + CC + YY, 3-digit -> firstTwo + lastOne)
    const birthRed = computeGreerDateReduction(month, day, year);
    const personalityIdx = birthRed.cardIdx;
    const personalityBase = MAJOR_ARCANA_DATA[personalityIdx];
    const isSingleDigitBirth = birthRed.primaryNum >= 1 && birthRed.primaryNum <= 9;

    const personalityArcana = buildContextualSlotCard(
      personalityBase,
      'personality',
      `Doğum Hesabı (AA + GG + Yüzyıl + YY): ${birthRed.trace} (${personalityBase.roman})`
    );

    // 2. Authentic Soul Card (Single-digit root 1..9 of the primary birth number)
    const { soulRoot, soulStepNote } = getSoulRootFromPrimary(birthRed.primaryNum);
    const soulBase = MAJOR_ARCANA_DATA[soulRoot];
    const soulArcana: MajorArcanaCard = isSingleDigitBirth
      ? {
          ...buildContextualSlotCard(soulBase, 'soul', soulStepNote),
          slotBadgeLabel: '2. Öz Ruh Arkanası (Saf Tek Basamaklı Birleşik Öz Kök)',
          positionSummary: `Doğum toplamınız doğrudan tek basamaklı ${soulBase.roman} – ${soulBase.name.split(' (')[0]} köküne indiği için, klasik Tarot sisteminde Kişilik ve Öz Ruh kartınız aynı saf çekirdekte birleşir. Bu nadir yapı, dışarıya gösterdiğiniz kimlik ile ruhunuzun en derin amacı arasında hiçbir bölünme olmadığını; hayat boyu tek ve yoğunlaştırılmış bir arketipsel uzmanlık üzerinde yürüdüğünüzü gösterir.`,
        }
      : buildContextualSlotCard(soulBase, 'soul', `Öz Ruh Kök İndirgemesi: ${soulStepNote} (${soulBase.roman})`);

    // 3. Authentic Hidden Factor / Shadow Teacher OR Nighttime Integrated Shadow (14..18)
    const constellation = TAROT_CONSTELLATIONS[soulRoot] || [soulRoot];
    const unseenInConstellation = constellation.filter(
      (cIdx) => cIdx !== personalityIdx && cIdx !== soulRoot
    );

    let shadowArcana: MajorArcanaCard;
    if (birthRed.primaryNum === 19) {
      // Famous 19 / 10 / 1 Trio: 10 (Wheel of Fortune) is the middle catalyst & cyclical shadow/teacher factor
      const wheelBase = MAJOR_ARCANA_DATA[10];
      shadowArcana = buildContextualSlotCard(
        wheelBase,
        'shadow',
        'Özel 19 / 10 / 1 Üçlüsü Ara Basamağı: 1 + 9 = 10 (X. Kader Çarkı)',
        { resonanceNote: '3. Ara Köprü & Döngüsel Öğretmen Arkanası (19 / 10 / 1 Üçlüsü)' }
      );
    } else if (unseenInConstellation.length > 0) {
      // Standard Hidden Factor / Shadow Teacher: the unseen card(s) of your Soul Constellation!
      // (For double-digit 10..13 & 20..22 there is exactly 1 unseen card; for single-digit 1..4 there are 2 unseen cards, primary hidden factor is the mid-octave P+9 with upper octave noted)
      const hiddenIdx = unseenInConstellation[0];
      const hiddenBase = MAJOR_ARCANA_DATA[hiddenIdx];
      const extraNote =
        unseenInConstellation.length > 1
          ? ` (Ailenin üst oktav tamamlayıcısı: ${MAJOR_ARCANA_DATA[unseenInConstellation[1]].roman} ${MAJOR_ARCANA_DATA[unseenInConstellation[1]].name.split(' (')[0]})`
          : '';
      const famLabels = constellation.map((id) => MAJOR_ARCANA_DATA[id].roman).join(' – ');
      shadowArcana = buildContextualSlotCard(
        hiddenBase,
        'shadow',
        `${soulRoot}. Takımyıldız Ailesi [${famLabels}] içinde görünmeyen kart: ${hiddenBase.roman}${extraNote}`
      );
    } else {
      // Primary is 14, 15, 16, 17, or 18 ("Nighttime Cards"): 2-card constellation is already 100% present!
      shadowArcana = buildNighttimeIntegratedShadowCard(
        personalityBase,
        soulBase,
        birthRed.primaryNum,
        soulRoot
      );
    }

    // 4. Name Expression Arcana (Pythagorean given names + surname vibration)
    const lp = calculateLifePath(birthDate);
    const nameMetrics = calculateNameAnalysis(fullName, lp.number, explicitSurname);
    const rawNameSum = nameMetrics.rawAllSum || nameMetrics.destinySum || nameMetrics.destiny;
    const nameIdx = reduceToArcana(rawNameSum);
    const nameBase = MAJOR_ARCANA_DATA[nameIdx];

    const givenWordsFmt = nameMetrics.givenWordsBreakdown
      .map((w) => `${w.word} (${w.rawSum})`)
      .join(' + ');
    const surnameWordsFmt = nameMetrics.surnameWordsBreakdown
      .map((w) => `${w.word} (${w.rawSum})`)
      .join(' + ');
    const namePartsLabel = [
      givenWordsFmt ? `Öz Ad: ${givenWordsFmt}` : '',
      surnameWordsFmt ? `Soyad: ${surnameWordsFmt}` : '',
    ]
      .filter(Boolean)
      .join(' • ');

    let reductionTrace = '';
    let tempVal = rawNameSum;
    while (tempVal > 22) {
      const digits = String(tempVal).split('');
      const nextVal = digits.reduce((acc, d) => acc + parseInt(d, 10), 0);
      reductionTrace += ` → ${digits.join(' + ')} = ${nextVal}`;
      tempVal = nextVal;
    }

    let nameResonance: string | undefined;
    if (nameIdx === personalityIdx) {
      nameResonance =
        'Özel Çift Mühür Rezonansı: İsim frekansınız doğrudan Doğum Kişilik Arkananızla aynı kapıyı paylaşıyor; dış kimliğiniz ile isminizin ses titreşimi tam bir bütünlük içinde çalışır.';
    } else if (nameIdx === soulRoot) {
      nameResonance =
        'Özel Ruhsal İsim Rezonansı: İsim frekansınız doğrudan Öz Ruh Arkananızla aynı kapıyı açıyor; mesleğiniz ve sözünüz kalbinizin en derin ruhsal misyonuna doğrudan kanal olur.';
    } else if (unseenInConstellation.includes(nameIdx)) {
      nameResonance =
        'Özel Takımyıldız Tamamlaması: İsminizin frekansı, doğum hesabınızda gizli kalan Gölge Öğretmen kartınızı açığa çıkararak takımyıldız ailenizin tüm halkalarını tamamlıyor!';
    }
    const nameCalcTrace = namePartsLabel
      ? `${namePartsLabel} → Toplam: ${rawNameSum}${reductionTrace} (${nameBase.roman})`
      : `Pisagor Harf Toplamı: ${rawNameSum}${reductionTrace} (${nameBase.roman})`;
    const nameArcana = buildContextualSlotCard(
      nameBase,
      'name',
      nameCalcTrace,
      { resonanceNote: nameResonance }
    );

    // 5. Authentic 3-Year Annual Growth Trilogy: Previous (-1), Current Active (0), Next (+1)
    const buildYearCard = (yr: number, offset: -1 | 0 | 1): MajorArcanaCard => {
      const yrRed = computeGreerDateReduction(month, day, yr);
      const annualIdx = yrRed.cardIdx;
      const annualBase = MAJOR_ARCANA_DATA[annualIdx];
      let yrResonance: string | undefined;
      if (annualIdx === personalityIdx) {
        yrResonance = `Büyük Öz-Arkana Kavşak Yılı: ${yr} yılı doğrudan kendi Doğum Kişilik Arkananızla birleşiyor; kendi öz kimliğinizi yenilediğiniz kurucu bir eşik yılıdır.`;
      } else if (annualIdx === soulRoot) {
        yrResonance = `Ruhsal Kök Yılı: ${yr} yılı doğrudan Öz Ruh Arkananızla aynı frekansta çalışıyor; kalbinizin asıl çağrısına yönelmek için çok güçlü bir içsel hizalanma dönemidir.`;
      } else if (unseenInConstellation.includes(annualIdx)) {
        yrResonance = `Gizli Öğretmen Yılı: ${yr} yılı doğum ailenizin görünmeyen halkası olan Gölge Öğretmen kartınızı aktive ediyor; kör noktalarınızı ustalığa çevireceğiniz özel bir sıçrama dönemidir.`;
      }
      return buildContextualSlotCard(
        annualBase,
        'annual',
        `Yıllık Büyüme Hesabı (AA + GG + Yüzyıl + YY): ${yrRed.trace} (${annualBase.roman})`,
        { targetYear: yr, yearOffset: offset, resonanceNote: yrResonance }
      );
    };

    const trilogyDefs: Array<{ year: number; offset: -1 | 0 | 1; periodLabel: string }> = [
      { year: targetYear - 1, offset: -1, periodLabel: 'Geçen Yıl • Devir' },
      { year: targetYear, offset: 0, periodLabel: 'Bu Yıl • Aktif Kapı' },
      { year: targetYear + 1, offset: 1, periodLabel: 'Gelecek Yıl • Hazırlık' },
    ];
    const annualTimeline: AnnualArcanaTimelineItem[] = trilogyDefs.map((d) => ({
      year: d.year,
      offset: d.offset,
      periodLabel: d.periodLabel,
      arcana: buildYearCard(d.year, d.offset),
    }));
    const annualArcana = annualTimeline[1].arcana;

    const shadowSynthesisPhrase =
      unseenInConstellation.length === 0 && birthRed.primaryNum >= 14 && birthRed.primaryNum <= 18
        ? `Doğum toplamınız Gece Kartları kuşağında (${personalityArcana.roman}/${soulArcana.roman}) yer aldığı için gölge öğretmeniniz dışarıda değil, bu iki kartın içsel dengesinde doğuştan bütünleşik çalışıyor.`
        : `Takımyıldız ailenizin gizli halkası olan ${shadowArcana.roman} – ${shadowArcana.name.split(' (')[0]} öğretisini farkındalıkla kucakladığınızda kör noktalarınız en büyük ustalığınıza dönüşür.`;

    const prevArcana = annualTimeline[0].arcana;
    const nextArcana = annualTimeline[2].arcana;
    const trinitySynthesis = `Klasik Tarot Takımyıldızları hesabına (${birthRed.trace}) göre dış dünyaya ${personalityArcana.roman} – ${personalityArcana.name} (${personalityArcana.treeOfLifePath}) kapısından adım atarken, içsel kökünüzde ${soulArcana.roman} – ${soulArcana.name} bilgeliği çalışıyor. ${shadowSynthesisPhrase} İsim titreşiminiz bu yürüyüşe ${nameArcana.roman} – ${nameArcana.name} imzasıyla eşlik ederken; 3 yıllık dönüşüm üçlemeniz ${targetYear - 1} devir kapısından (${prevArcana.roman} ${prevArcana.name.split(' (')[0]}), ${targetYear} aktif büyüme eşiğine (${annualArcana.roman} ${annualArcana.name.split(' (')[0]}) ve ${targetYear + 1} hazırlık ufkuna (${nextArcana.roman} ${nextArcana.name.split(' (')[0]}) kesintisiz bir tekamül yayı çiziyor.`;

    const actionGuidance = [
      `1. Kişilik Pusulası (${personalityArcana.roman} ${personalityArcana.name.split(' (')[0]}): ${personalityArcana.spiritualPractice}`,
      `2. Öz Ruh Besini (${soulArcana.roman} ${soulArcana.name.split(' (')[0]}): ${soulArcana.lightGift} niteliğinizi günlük kararlarınızın merkezinde tutun.`,
      `3. Gölge Dönüşümü (${shadowArcana.roman} ${shadowArcana.name.split(' (')[0]}): "${shadowArcana.shadowTrap}" eğilimi belirdiğinde durup nefes alın; ${shadowArcana.spiritualPractice}`,
      `4. 3 Yıllık Geçiş Ödevi (${targetYear - 1} ${prevArcana.roman} → ${targetYear} ${annualArcana.roman} → ${targetYear + 1} ${nextArcana.roman}): Geçen yıldan devraldığınız deneyimi bu yıl "${annualArcana.subtitle}" odağında somutlaştırarak gelecek yılın kapısına hazırlanın.`,
    ];

    return {
      personalInfo: {
        fullName: nameMetrics.fullCombined || fullName,
        givenName: nameMetrics.givenNames,
        surname: nameMetrics.surname,
        birthDate,
        targetYear,
      },
      personalityArcana,
      soulArcana,
      shadowArcana,
      nameArcana,
      annualArcana,
      annualTimeline,
      trinitySynthesis,
      actionGuidance,
    };
  }
}

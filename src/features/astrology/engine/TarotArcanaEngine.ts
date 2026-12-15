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
  arcana: MajorArcanaCard;
}

export interface TarotArcanaAnalysisResult {
  personalInfo: {
    fullName: string;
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
 * Authentic Golden Dawn & Mary K. Greer / Angeles Arrien Tarot Soul Octave Pair:
 * Guarantees Soul Arcana is ALWAYS the distinct inner octave partner of Personality Arcana.
 */
function computeSoulOctaveIdx(personalityIdx: number): { soulIdx: number; note: string } {
  if (personalityIdx === 0) {
    return {
      soulIdx: 4,
      note: 'XXII (22) Doğum Sayısının İç Oktav Kökü: 2 + 2 = 4 (IV. İmparator)',
    };
  }
  if (personalityIdx >= 10 && personalityIdx <= 21) {
    const reduced = personalityIdx === 19 ? 10 : sumDigits(personalityIdx);
    return {
      soulIdx: reduced,
      note: `${personalityIdx} Doğum Arkanasının İç Öz İndirgemesi: ${String(personalityIdx).split('').join(' + ')} = ${reduced}`,
    };
  }
  // 1..9 -> Upper Soul Octave (+9: 1->10, 2->11, 3->12, 4->13, 5->14, 6->15, 7->16, 8->17, 9->18)
  const upper = personalityIdx + 9;
  return {
    soulIdx: upper,
    note: `${personalityIdx} Doğum Arkanasının Golden Dawn Üst Oktav Ruh Eşi: ${personalityIdx} + 9 = ${upper}`,
  };
}

/**
 * Hermetic 22-Arcana Complementary Shadow Mirror (L'Ombre Hermétique):
 * 22 - Personality Arcana, with deterministic non-collision against both Personality and Soul cards.
 */
function computeHermeticShadowIdx(
  personalityIdx: number,
  soulIdx: number,
  day: number,
  month: number
): { shadowIdx: number; note: string } {
  const pVal = personalityIdx === 0 ? 22 : personalityIdx;
  let candidate = pVal === 22 ? 15 : 22 - pVal;
  let note =
    pVal === 22
      ? 'XXII Özgür Ruhun Hermetik Madde Sınavı Aynası (XV. Arkana)'
      : `22 Büyük Arkana Tamamlayıcı Gölge Aynası: 22 − ${pVal} = ${candidate}`;

  if (candidate === personalityIdx || candidate === soulIdx) {
    // Occurs only at p=11 (22-11=11) or p=20 (22-20=2=soulIdx)
    const dayMonthNode = reduceToArcana(day + month + 7);
    if (dayMonthNode !== personalityIdx && dayMonthNode !== soulIdx) {
      candidate = dayMonthNode;
      note = `Hermetik Eşik & Gün-Ay Karmik Düğümü (${day} + ${month} ekseni → ${candidate})`;
    } else {
      candidate = pVal === 11 ? 18 : 11;
      note = `Hermetik Zıt Kutup Gölge Eşiği (${candidate}. Arkana)`;
    }
  }

  return { shadowIdx: candidate, note };
}

function buildContextualSlotCard(
  base: MajorArcanaCard,
  role: ArcanaSlotRole,
  calculationNote: string,
  opts: {
    targetYear?: number;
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
      calculationNote,
      positionSummary: `3. Gölge & Karmik Eşik Arkananız olan ${base.roman} – ${shortName}; yorgunluk, kaygı, belirsizlik veya duygusal baskı anlarında bilinçdışı olarak devreye giren savunma mekanizmanızı gösterir. Bu kart bir kusur değil; fark edildiği anda en büyük ruhsal dayanıklılığınıza dönüşen simyasal eşik kapınızdır.`,
      primaryBoxTitle: '⚠️ Stres Altında Tetiklenen Gölge Tuzak',
      primaryBoxTone: 'rose',
      primaryBoxText: `Zorlayıcı dönemlerde otomatikleşebilen karmik sınav kalıbı: ${base.shadowTrap}`,
      secondaryBoxTitle: '⚡ Gölgeyi Simyasal Güce Çevirme Anahtarı',
      secondaryBoxTone: 'emerald',
      secondaryBoxText: `Bu gölgeyle savaşmak yerine onu bilinçle yönettiğinizde açığa çıkan gizli hazine: ${base.lightGift}`,
      practiceTitle: 'Kriz & Eşik Anı Uygulaması',
      practiceText: `Bu tetiklenme belirdiğinde durup nefes alın ve şu denge anahtarını uygulayın: ${base.spiritualPractice}`,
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
  return {
    ...base,
    slotRole: 'annual',
    calculationNote,
    resonanceNote: opts.resonanceNote,
    positionSummary: `${yr} Yıllık Dönüşüm Arkananız olarak ${base.roman} – ${shortName}; bu yıl boyunca karşınıza çıkacak ana dersleri, büyüme fırsatlarını ve hayatın sizi hangi tema üzerinden olgunlaştıracağını gösterir.${
      opts.resonanceNote ? ` ${opts.resonanceNote}` : ''
    }`,
    primaryBoxTitle: `🌟 ${yr} Yılı Fırsat Penceresi & Ana Tema`,
    primaryBoxTone: 'emerald',
    primaryBoxText: `${yr} yılında desteklenen büyüme alanı (${base.subtitle}): ${base.lightGift}`,
    secondaryBoxTitle: `🧭 ${yr} Yılında Kaçınılması Gereken Tuzak`,
    secondaryBoxTone: 'rose',
    secondaryBoxText: `Bu yıl enerjinizi tüketebilecek dikkat noktası: ${base.shadowTrap}`,
    practiceTitle: `${yr} Yılı Somut Eylem Ödevi`,
    practiceText: base.spiritualPractice,
  };
}

export class TarotArcanaEngine {
  public static analyze(
    fullName: string,
    birthDate: string,
    targetYear: number = new Date().getFullYear()
  ): Omit<TarotArcanaAnalysisResult, 'isUnlocked'> {
    const parts = birthDate.split('-');
    const year = parseInt(parts[0] || '1990', 10);
    const month = parseInt(parts[1] || '1', 10);
    const day = parseInt(parts[2] || '1', 10);

    // 1. Personality (Outer Birth) Arcana
    const lp = calculateLifePath(birthDate);
    const personalityIdx = reduceToArcana(lp.rawSum);
    const personalityBase = MAJOR_ARCANA_DATA[personalityIdx];
    const personalityArcana = buildContextualSlotCard(
      personalityBase,
      'personality',
      `Doğum Tarihi Rakam Toplamı: ${lp.rawSum} → ${personalityBase.roman}`
    );

    // 2. Soul (Inner Essence) Arcana — Guaranteed distinct Golden Dawn Octave Pair
    const { soulIdx, note: soulCalcNote } = computeSoulOctaveIdx(personalityIdx);
    const soulBase = MAJOR_ARCANA_DATA[soulIdx];
    const soulArcana = buildContextualSlotCard(soulBase, 'soul', soulCalcNote);

    // 3. Shadow / Threshold Arcana — Guaranteed distinct Hermetic 22 Complementary Mirror
    const { shadowIdx, note: shadowCalcNote } = computeHermeticShadowIdx(
      personalityIdx,
      soulIdx,
      day,
      month
    );
    const shadowBase = MAJOR_ARCANA_DATA[shadowIdx];
    const shadowArcana = buildContextualSlotCard(shadowBase, 'shadow', shadowCalcNote);

    // 4. Name Expression Arcana (with resonance detection if matching Birth/Soul/Shadow)
    const nameMetrics = calculateNameAnalysis(fullName, lp.number);
    const rawNameSum = nameMetrics.destinySum || nameMetrics.destiny;
    const nameIdx = reduceToArcana(rawNameSum);
    const nameBase = MAJOR_ARCANA_DATA[nameIdx];
    let nameResonance: string | undefined;
    if (nameIdx === personalityIdx) {
      nameResonance =
        'Özel Çift Mühür Rezonansı: İsim frekansınız doğrudan Doğum Kişilik Arkananızla aynı kapıyı paylaşıyor; dış kimliğiniz ile isminizin ses titreşimi tam bir bütünlük içinde çalışır.';
    } else if (nameIdx === soulIdx) {
      nameResonance =
        'Özel Ruhsal İsim Rezonansı: İsim frekansınız doğrudan Öz Ruh Arkananızla aynı kapıyı açıyor; mesleğiniz ve sözünüz kalbinizin en derin ruhsal misyonuna doğrudan kanal olur.';
    } else if (nameIdx === shadowIdx) {
      nameResonance =
        'Özel Simyasal İsim Rezonansı: İsim frekansınız Gölge Eşik Arkananızla birleşiyor; iletişim ve meslek hayatınız karmik eşiğinizi ustalığa dönüştüren en güçlü çalışma alanınızdır.';
    }
    const nameArcana = buildContextualSlotCard(
      nameBase,
      'name',
      `Ad Soyad Pisagor Harf Toplamı: ${rawNameSum} → ${nameBase.roman}`,
      { resonanceNote: nameResonance }
    );

    // 5. Build 6-Year Instant Annual Timeline [targetYear - 1 .. targetYear + 4]
    const buildYearCard = (yr: number): MajorArcanaCard => {
      const annualRaw = sumDigits(day) + sumDigits(month) + sumDigits(yr);
      const annualIdx = reduceToArcana(annualRaw);
      const annualBase = MAJOR_ARCANA_DATA[annualIdx];
      let yrResonance: string | undefined;
      if (annualIdx === personalityIdx) {
        yrResonance = `Büyük Öz-Arkana Kavşak Yılı: ${yr} yılı doğrudan kendi Doğum Kişilik Arkananızla birleşiyor; 9 yıllık yeni bir yaşam döngüsünün kurucu başlangıç eşiğindesiniz.`;
      } else if (annualIdx === soulIdx) {
        yrResonance = `Ruhsal Uyanış Kavşağı: ${yr} yılı doğrudan kendi Öz Ruh Arkananızla aynı frekansta çalışıyor; kalbinizin asıl çağrısına yönelmek için çok güçlü bir içsel hizalanma yılıdır.`;
      } else if (annualIdx === shadowIdx) {
        yrResonance = `Karmik Ustalık Sınavı Yılı: ${yr} yılı Gölge Eşik Arkananızı aktive ediyor; eski savunma kalıplarını bırakıp kalıcı özgürleşme kazanacağınız dönüştürücü bir yıldasınız.`;
      }
      return buildContextualSlotCard(
        annualBase,
        'annual',
        `Gün + Ay + ${yr} Rakam Toplamı: ${annualRaw} → ${annualBase.roman}`,
        { targetYear: yr, resonanceNote: yrResonance }
      );
    };

    const timelineYears = [
      targetYear - 1,
      targetYear,
      targetYear + 1,
      targetYear + 2,
      targetYear + 3,
      targetYear + 4,
    ];
    const annualTimeline: AnnualArcanaTimelineItem[] = timelineYears.map((yr) => ({
      year: yr,
      arcana: buildYearCard(yr),
    }));
    const annualArcana =
      annualTimeline.find((item) => item.year === targetYear)?.arcana || buildYearCard(targetYear);

    const trinitySynthesis = `Doğum kodunuzda dış dünyaya ${personalityArcana.roman} – ${personalityArcana.name} (${personalityArcana.treeOfLifePath}) kapısından adım atarken, kalbinizin içsel oktavında ${soulArcana.roman} – ${soulArcana.name} bilgeliği çalışıyor. İsim titreşiminiz bu yürüyüşe ${nameArcana.roman} – ${nameArcana.name} imzasıyla eşlik ediyor. Zorlanma anlarında tetiklenen tamamlayıcı ayna eşiğiniz ${shadowArcana.roman} – ${shadowArcana.name} gölgesini bilinçli farkındalığa çevirdiğinizde; ${targetYear} yılının aktif kapısı olan ${annualArcana.roman} – ${annualArcana.name} döngüsünü en yüksek ustalıkla yönetebilirsiniz.`;

    const actionGuidance = [
      `1. Kişilik Pusulası (${personalityArcana.roman} ${personalityArcana.name.split(' (')[0]}): ${personalityArcana.spiritualPractice}`,
      `2. Öz Ruh Besini (${soulArcana.roman} ${soulArcana.name.split(' (')[0]}): ${soulArcana.lightGift} niteliğinizi günlük kararlarınızın merkezinde tutun.`,
      `3. Gölge Dönüşümü (${shadowArcana.roman} ${shadowArcana.name.split(' (')[0]}): "${shadowArcana.shadowTrap}" eğilimi belirdiğinde durup nefes alın; ${shadowArcana.spiritualPractice}`,
      `4. ${targetYear} Yılı Ödevi (${annualArcana.roman} ${annualArcana.name.split(' (')[0]}): Bu yıl "${annualArcana.subtitle}" temasına somut adımlarla öncelik verin.`,
    ];

    return {
      personalInfo: {
        fullName,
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

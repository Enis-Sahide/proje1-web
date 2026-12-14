import { calculateNameAnalysis, calculateLifePath } from '@/utils/numerologyCalculator';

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
  trinitySynthesis: string;
  actionGuidance: string[];
  isUnlocked: boolean;
}

export const MAJOR_ARCANA_DATA: Record<number, MajorArcanaCard> = {
  0: {
    number: 0,
    roman: '0 / XXII',
    name: 'Mecnun (Saf Ruh & Kozmik Yolcu)',
    subtitle: 'Sıfır Noktası, Koşulsuz Güven ve Yeni Döngü',
    hebrewLetter: 'Alef (א • Soluk / Ruh)',
    treeOfLifePath: '11. Patika (Keter – Hokmah Arası)',
    astroCorrespondence: 'Hava Elementi • Uranüs',
    element: 'Hava',
    color: '#38BDF8',
    essence: 'Kalıpların dışına çıkabilen, bilinmeyene güvenle adım atan özgür ve saf yaratıcı potansiyeli temsil eder.',
    lightGift: 'Korkusuz yenilikçilik, yüksek sezgi, sıfırdan başlama cesareti ve spontane bilgelik.',
    shadowTrap: 'Köksüzlük, başladığı işi yarım bırakma, sorumluluktan kaçış veya plansız savrulma.',
    spiritualPractice: 'Özgürlüğünüzü küçük ama düzenli günlük adımlarla toprağa bağlayın; sezginizi somut bir plana dökün.',
  },
  1: {
    number: 1,
    roman: 'I',
    name: 'Büyücü (İrade & Yaratıcı Kanal)',
    subtitle: 'Yukarıdakiyle Aşağıdakini Birleştiren Bilinçli Odak',
    hebrewLetter: 'Bet (ב • Ev / Tapınak)',
    treeOfLifePath: '12. Patika (Keter – Binah Arası)',
    astroCorrespondence: 'Merkür',
    element: 'Hava',
    color: '#F59E0B',
    essence: 'Dört elementi (düşünce, duygu, irade ve madde) tek bir niyet etrafında toplayıp gerçeğe dönüştürme ustalığıdır.',
    lightGift: 'Keskin zekâ, güçlü hitabet, hızlı çözüm üretme, lider inisiyatifi ve yüksek odaklanma.',
    shadowTrap: 'Zihinsel kurnazlık, enerjiyi on farklı projeye dağıtma veya kendi gücünden şüphe etme.',
    spiritualPractice: 'Aynı anda tek bir ana esere odaklanın; sözünüzün ve niyetinizin yaratıcı gücünü bilinçle kullanın.',
  },
  2: {
    number: 2,
    roman: 'II',
    name: 'Azize (Sırların Bekçisi & Derin Sezgi)',
    subtitle: 'Perdenin Ardındaki Bilgelik ve Sessiz İdrak',
    hebrewLetter: 'Gimel (ג • Köprü)',
    treeOfLifePath: '13. Patika (Keter – Tiferet Arası)',
    astroCorrespondence: 'Ay',
    element: 'Su',
    color: '#818CF8',
    essence: 'Görünmeyeni okuyan, rüyalar, semboller ve kalp sessizliği üzerinden hakikate ulaşan içsel bilgedir.',
    lightGift: 'Kusursuz sezgi, derin psikolojik kavrayış, sırdaşlık ve ezoterik ilimlere doğal yatkınlık.',
    shadowTrap: 'Aşırı içe kapanma, bildiğini ifade etmekten çekinme, duygusal soğukluk veya pasif bekleme.',
    spiritualPractice: 'İçsel sezgilerinizi rüya ve tefekkür günlüğüne kaydedin; doğru zamanda bilginizi dünyayla paylaşın.',
  },
  3: {
    number: 3,
    roman: 'III',
    name: 'İmparatoriçe (Bereket, Doğurganlık & Estetik)',
    subtitle: 'Yaşamı Besleyen, Büyüten ve Güzelleştiren Doğa',
    hebrewLetter: 'Dalet (ד • Kapı)',
    treeOfLifePath: '14. Patika (Hokmah – Binah Arası)',
    astroCorrespondence: 'Venüs',
    element: 'Toprak',
    color: '#34D399',
    essence: 'Dokunduğu her fikri, bahçeyi, projeyi ve ilişkiyi besleyip meyveye dönüştüren bereketli üretim gücüdür.',
    lightGift: 'Yaratıcı üretkenlik, sanatsal zarafet, şefkatli kapsayıcılık ve maddi-manevi bolluk çekimi.',
    shadowTrap: 'Aşırı korumacılıkla boğma, konfor alanına hapsolma veya kendi bakımını ihmal edip tükenme.',
    spiritualPractice: 'Doğayla, sanatla ve bedensel üretimle bağınızı canlı tutun; verirken almayı da kabul edin.',
  },
  4: {
    number: 4,
    roman: 'IV',
    name: 'İmparator (Nizam, Otorite & Kurucu Mimari)',
    subtitle: 'Kaosu Düzene Çeviren Sarsılmaz Çatı',
    hebrewLetter: 'He (ה • Pencere)',
    treeOfLifePath: '15. Patika (Hokmah – Tiferet Arası)',
    astroCorrespondence: 'Koç Burcu',
    element: 'Ateş',
    color: '#EF4444',
    essence: 'Sınır çizen, koruyan, kurum ve sistem inşa eden, kriz anında sorumluluk alan kurucu iradedir.',
    lightGift: 'Stratejik liderlik, kararlılık, güven veren otorite, disiplin ve kalıcı yapı kurma kudreti.',
    shadowTrap: 'Katılık, kontrol takıntısı, duyguları bastırma veya her yükü tek başına sırtlanmaya çalışma.',
    spiritualPractice: 'Gücünüzü tahakkümle değil adalet ve esneklikle yönetin; görev devretmeyi öğrenin.',
  },
  5: {
    number: 5,
    roman: 'V',
    name: 'Aziz (Kadim Öğretmen & Manevi Köprü)',
    subtitle: 'Hikmet Geleneği, Etik ve Rehberlik',
    hebrewLetter: 'Vav (ו • Çivi / Bağlantı)',
    treeOfLifePath: '16. Patika (Hokmah – Hesed Arası)',
    astroCorrespondence: 'Boğa Burcu',
    element: 'Toprak',
    color: '#D4AF37',
    essence: 'Yüksek hakikatleri insanların anlayabileceği dile tercüme eden öğretmen, danışman ve ahlaki pusuladır.',
    lightGift: 'Derin öğreticilik, güvenilir danışmanlık, kadim bilgilere bağlılık ve toplulukları birleştirme.',
    shadowTrap: 'Dogmatizm, yeniliğe direnç, aşırı yargılayıcılık veya başkalarının onayına bağımlılık.',
    spiritualPractice: 'Öğrendiğiniz her hakikati kendi deneyiminizle sınayın; yargılamadan rehberlik edin.',
  },
  6: {
    number: 6,
    roman: 'VI',
    name: 'Âşıklar (Kutsal Seçim & İkiliklerin Birliği)',
    subtitle: 'Kalp Hizalanması, Değerler ve İlişki Aynası',
    hebrewLetter: 'Zayin (ז • Kılıç / Ayırt Ediş)',
    treeOfLifePath: '17. Patika (Binah – Tiferet Arası)',
    astroCorrespondence: 'İkizler Burcu',
    element: 'Hava',
    color: '#F472B6',
    essence: 'Zihin ile kalbi, eril ile dişili uzlaştıran; hayat yolculuğunu bilinçli ve bütünlüklü seçimlerle şekillendiren arketiptir.',
    lightGift: 'Yüksek uyum ve diplomasi, samimi bağ kurma, estetik duyarlılık ve kalpten gelen doğru seçimler.',
    shadowTrap: 'Kronik kararsızlık, iki seçenek arasında sıkışma veya kendini ilişkide kaybetme.',
    spiritualPractice: 'Kararlarınızı korkuyla değil öz değerlerinizle uyumlu olup olmadığına bakarak netleştirin.',
  },
  7: {
    number: 7,
    roman: 'VII',
    name: 'Savaş Arabası (Muzaffer İrade & Yönelim)',
    subtitle: 'Zıt Güçleri Tek Hedefe Süren Öz-Denetim',
    hebrewLetter: 'Het (ח • Çit / Koruyucu Zırh)',
    treeOfLifePath: '18. Patika (Binah – Gevurah Arası)',
    astroCorrespondence: 'Yengeç Burcu',
    element: 'Su',
    color: '#06B6D4',
    essence: 'Duygusal dalgaları ve zıt dürtüleri dizginleyip hedefe doğru kararlılıkla ilerleyen zafer bilincidir.',
    lightGift: 'Yüksek odak, engelleri aşma azmi, bağımsız hareket yeteneği ve hızlı ilerleme.',
    shadowTrap: 'Aşırı hırsla tükenme, dinlenmeyi unutma, duygusal zırhın içine hapsolma veya yönsüz hız.',
    spiritualPractice: 'Hız kadar yönün de doğruluğunu kontrol edin; bedeninize ve kalbinize mola hakkı tanıyın.',
  },
  8: {
    number: 8,
    roman: 'VIII',
    name: 'Güç (İçsel Simya & Şefkatli Kudret)',
    subtitle: 'Nefsi Zorla Değil Sevgi ve Sabırla Ehlileştirmek',
    hebrewLetter: 'Tet (ט • Yılan / Yaşam Kundalinisi)',
    treeOfLifePath: '19. Patika (Hesed – Gevurah Arası)',
    astroCorrespondence: 'Aslan Burcu',
    element: 'Ateş',
    color: '#FB923C',
    essence: 'Kaba kuvvet yerine sükûnet, öz-şefkat ve sarsılmaz içsel cesaretle en sert fırtınaları yatıştıran olgunluktur.',
    lightGift: 'Sakin karizma, yüksek dayanıklılık, öfkeyi yaratıcı tutkuya dönüştürme ve şefkatli liderlik.',
    shadowTrap: 'Bastırılmış öfke patlamaları, gurur yüzünden yardım istememe veya öz-değer dalgalanması.',
    spiritualPractice: 'İçinizdeki tutkulu ateşi bastırmak yerine spor, sanat ve cesur üretimle akıtın.',
  },
  9: {
    number: 9,
    roman: 'IX',
    name: 'Ermiş (İçsel Fener & Hikmet Yalnızlığı)',
    subtitle: 'Kalabalığın Ötesindeki Hakikat Arayışı',
    hebrewLetter: 'Yod (י • İlahi Kıvılcım / El)',
    treeOfLifePath: '20. Patika (Hesed – Tiferet Arası)',
    astroCorrespondence: 'Başak Burcu',
    element: 'Toprak',
    color: '#A78BFA',
    essence: 'Dış gürültüden çekilip kendi iç fenerini yakan, derin araştırma ve tefekkürle yolu aydınlatan bilgedir.',
    lightGift: 'Derin uzmanlık, analitik berraklık, içsel tamlık, ağırbaşlı rehberlik ve hakikat sadakati.',
    shadowTrap: 'Aşırı izolasyon, insanlardan soğuma, mükemmeliyetçi eleştiri veya aşırı kuşkuculuk.',
    spiritualPractice: 'Verimli yalnızlık zamanlarınızı koruyun ancak fenerinizi yol arayanlarla paylaşmaktan kaçınmayın.',
  },
  10: {
    number: 10,
    roman: 'X',
    name: 'Kader Çarkı (Döngülerin Efendisi & Fırsat)',
    subtitle: 'Değişimin Merkezindeki Dingin Nokta',
    hebrewLetter: 'Kaf (כ • Avuç İçi)',
    treeOfLifePath: '21. Patika (Hesed – Netzach Arası)',
    astroCorrespondence: 'Jüpiter',
    element: 'Ateş',
    color: '#A855F7',
    essence: 'Yaşamın iniş ve çıkışlarını büyük kozmik ritim içinde okuyan, doğru zamanlamayı yakalayan talih ve dönüşüm kapısıdır.',
    lightGift: 'Esneklik, eşzamanlılıkları yakalama, krizleri fırsata çevirme ve geniş vizyon.',
    shadowTrap: 'Kadercilikle sorumluluğu bırakma, değişime direnme veya şansa aşırı güvenip hazırlığı ihmal etme.',
    spiritualPractice: 'Çark dönerken kenarına tutunup savrulmak yerine merkezdeki dingin gözlemci konumunda kalın.',
  },
  11: {
    number: 11,
    roman: 'XI',
    name: 'Adalet (Kozmik Denge & Hakikat Terazisi)',
    subtitle: 'Sebep-Sonuç Yasası, Dürüstlük ve Berrak Karar',
    hebrewLetter: 'Lamed (ל • Öğreti İğnesi)',
    treeOfLifePath: '22. Patika (Gevurah – Tiferet Arası)',
    astroCorrespondence: 'Terazi Burcu',
    element: 'Hava',
    color: '#10B981',
    essence: 'Her eylemin karşılığını tartarak tam denge kuran, tarafsız vicdan ve keskin hakikat bilincidir.',
    lightGift: 'Adil muhakeme, dürüstlük, hukuki ve stratejik denge, karmik temizlik ve netlik.',
    shadowTrap: 'Kendine ve başkalarına karşı acımasız yargıçlık, aşırı analizden doğan karar felci.',
    spiritualPractice: 'Adaleti şefkatle birleştirin; kendinize karşı da başkalarına olduğunuz kadar adil olun.',
  },
  12: {
    number: 12,
    roman: 'XII',
    name: 'Asılan Adam (Teslimiyet & Tersinden Bakış)',
    subtitle: 'Eski Bakış Açısını Feda Ederek Gelen Aydınlanma',
    hebrewLetter: 'Mem (מ • İlksel Sular)',
    treeOfLifePath: '23. Patika (Gevurah – Hod Arası)',
    astroCorrespondence: 'Su Elementi • Neptün',
    element: 'Su',
    color: '#3B82F6',
    essence: 'Zorlamayı bıraktığı anda herkesin baktığından farklı bir açıdan hakikati gören mistik uyanış arketipidir.',
    lightGift: 'Sıra dışı perspektif, derin empati, ego teslimiyeti ve ruhsal kavrayış.',
    shadowTrap: 'Kurban psikolojisi, erteleme bataklığı, gereksiz öz-feda veya hareketsiz asılı kalma.',
    spiritualPractice: 'Duraksama dönemlerini ceza değil bakış açınızı yenileyen bir kuluçka evresi olarak değerlendirin.',
  },
  13: {
    number: 13,
    roman: 'XIII',
    name: 'Ölüm / Dönüşüm (Simyasal Yeniden Doğuş)',
    subtitle: 'Ömrünü Tamamlamış Olanı Bırakıp Yeniye Yer Açmak',
    hebrewLetter: 'Nun (נ • Tohum / Balık)',
    treeOfLifePath: '24. Patika (Tiferet – Netzach Arası)',
    astroCorrespondence: 'Akrep Burcu',
    element: 'Su',
    color: '#6366F1',
    essence: 'Sahte kabukları soyup özü serbest bırakan, bitişlerin içinden en güçlü başlangıçları doğuran simyacıdır.',
    lightGift: 'Köklü yenilenme gücü, krizlerden küllerinden doğarak çıkma, derin şifacılık ve korkusuzluk.',
    shadowTrap: 'Biten ilişki veya kimliklere tutunma, değişim korkusu ya da her şeyi yakıp yıkma dürtüsü.',
    spiritualPractice: 'Size artık hizmet etmeyen alışkanlık ve yükleri şükranla uğurlayın; boşalan yer yeni filiz içindir.',
  },
  14: {
    number: 14,
    roman: 'XIV',
    name: 'Denge (Simyasal İmtizaç & Şifa Ölçüsü)',
    subtitle: 'Ateş ile Suyu Aynı Kadehte Buluşturan Uyum',
    hebrewLetter: 'Samekh (ס • Dayanak / Çember)',
    treeOfLifePath: '25. Patika (Tiferet – Yesod Arası)',
    astroCorrespondence: 'Yay Burcu',
    element: 'Ateş',
    color: '#14B8A6',
    essence: 'Aşırılıkları orta yolda buluşturan, farklı disiplinleri ve duyguları tek bir şifalı sentezde birleştiren ustalıktır.',
    lightGift: 'İçsel huzur, şifalı arabuluculuk, sabırlı sentez yeteneği ve sürdürülebilir ritim.',
    shadowTrap: 'Uyum adına kendi rengini silikleştirme, uçlar arasında savrulma veya sabırsızlık.',
    spiritualPractice: 'Yaşamınızda çalışma, dinlenme, madde ve mana arasındaki altın oranı bilinçle koruyun.',
  },
  15: {
    number: 15,
    roman: 'XV',
    name: 'Şeytan / Gölge (Madde Sınavı & Zincirleri Kırmak)',
    subtitle: 'Bağımlılıkları ve Korkuları Fark Ederek Özgürleşmek',
    hebrewLetter: 'Ayin (ע • Göz / Derin Görüş)',
    treeOfLifePath: '26. Patika (Tiferet – Hod Arası)',
    astroCorrespondence: 'Oğlak Burcu',
    element: 'Toprak',
    color: '#DC2626',
    essence: 'Maddi dünyanın çekim gücünü, hırsı ve insanın kendi boynuna geçirdiği görünmez zincirleri gösteren uyanış aynasıdır.',
    lightGift: 'Muazzam maddi inşa gücü, gölge psikolojisini okuma, karizma ve bağımlılıklardan özgürleşme.',
    shadowTrap: 'Takıntı, güç/para/onay bağımlılığı, manipülasyon veya korkuya teslim olma.',
    spiritualPractice: 'Sizi yöneten arzu ve korkulara dürüstçe bakın; fark edilen hiçbir zincir sizi tutamaz.',
  },
  16: {
    number: 16,
    roman: 'XVI',
    name: 'Yıkılan Kule (Hakikat Şimşeği & Özgürleşme)',
    subtitle: 'Sahte Yapıları Yıkıp Öz Hakikati Açığa Çıkarmak',
    hebrewLetter: 'Pe (פ • Ağız / Söz)',
    treeOfLifePath: '27. Patika (Netzach – Hod Arası)',
    astroCorrespondence: 'Mars',
    element: 'Ateş',
    color: '#F97316',
    essence: 'Çürük temeller üzerine kurulu yanılsamaları tek bir aydınlanma şimşeğiyle dağıtan radikal uyanış gücüdür.',
    lightGift: 'Devrimci atılım, sahteliğe tahammülsüzlük, kriz anında hızlı uyanış ve yeniden inşa cesareti.',
    shadowTrap: 'Kaos bağımlılığı, ani öfkeyle köprüleri yakma veya kaçınılmaz değişime inatla direnme.',
    spiritualPractice: 'Hayatınızda küçük ve bilinçli yenilenmeler yaparak enerjinin birikip patlamasını önleyin.',
  },
  17: {
    number: 17,
    roman: 'XVII',
    name: 'Yıldız (Kutsal Umut, İlham & Kozmik Rehberlik)',
    subtitle: 'Fırtına Sonrası Berrak Gökyüzü ve Saf Akış',
    hebrewLetter: 'Tzadi (צ • Olta / Meditasyon)',
    treeOfLifePath: '28. Patika (Netzach – Yesod Arası)',
    astroCorrespondence: 'Kova Burcu',
    element: 'Hava',
    color: '#38BDF8',
    essence: 'İlahi ilham kanallarını açan, çevresine umut, vizyon ve ruhsal yenilenme suyu taşıyan parlak kutup yıldızıdır.',
    lightGift: 'Vizyoner ilham, şifa verici iyimserlik, özgün yaratıcılık ve kolektife ışık tutma.',
    shadowTrap: 'Gerçeklikten kopuk hayalcilik, umutsuzluk dalgası veya kendi değerini küçümseme.',
    spiritualPractice: 'Gelecek vizyonunuzu canlı tutun; özgün yeteneğinizi saklamadan insanlığın faydasına sunun.',
  },
  18: {
    number: 18,
    roman: 'XVIII',
    name: 'Ay (Bilinçdışı Okyanus & Eşik Sınavı)',
    subtitle: 'Yanılsama Sislerinin İçinden Sezgiyle Geçmek',
    hebrewLetter: 'Kof (ק • Başın Arkası / Rüya Kapısı)',
    treeOfLifePath: '29. Patika (Netzach – Malkuth Arası)',
    astroCorrespondence: 'Balık Burcu',
    element: 'Su',
    color: '#C084FC',
    essence: 'Rüyaların, atalardan gelen hafızanın, derin hayal gücünün ve korkuların ardındaki gizli hazinenin kapısıdır.',
    lightGift: 'Derin sanatsal ve mistik hayal gücü, rüya okuma, empati ve görünmeyeni sezme.',
    shadowTrap: 'Evham, kuruntu, aldanma/aldatılma sisi veya geçmiş korkuların bugünü gölgelemesi.',
    spiritualPractice: 'Gece gelen korku ve kuruntularla karar vermeyin; sabah ışığını ve somut doğrulamayı bekleyin.',
  },
  19: {
    number: 19,
    roman: 'XIX',
    name: 'Güneş (Berrak Bilinç, Neşe & Yaşam Zaferi)',
    subtitle: 'Gölgeleri Dağıtan Saf Işık ve İçsel Çocuk',
    hebrewLetter: 'Reş (ר • Baş / Aydınlık Zihin)',
    treeOfLifePath: '30. Patika (Hod – Yesod Arası)',
    astroCorrespondence: 'Güneş',
    element: 'Ateş',
    color: '#FACC15',
    essence: 'Samimiyet, canlılık, görünür başarı ve bulunduğu her ortamı ısıtan cömert kalp ışığıdır.',
    lightGift: 'Doğal sıcaklık, yüksek başarı ve görünürlük, berrak iletişim ve yaşama sevinci.',
    shadowTrap: 'Alkış ve ilgi bağımlılığı, aşırı benmerkezcilik veya her şeyin kusursuz görünmesi baskısı.',
    spiritualPractice: 'İçinizdeki doğal neşeyi ve üretkenliği paylaşın; gölgelerinizi saklamadan bütünlüğünüzle parlayın.',
  },
  20: {
    number: 20,
    roman: 'XX',
    name: 'Mahkeme / Uyanış (Üst Çağrı & Diriliş)',
    subtitle: 'Ruhun Asıl Görev Çağrısını Duyup Ayağa Kalkması',
    hebrewLetter: 'Şin (ש • Kutsal Ateş)',
    treeOfLifePath: '31. Patika (Hod – Malkuth Arası)',
    astroCorrespondence: 'Ateş & Ruh • Plüton',
    element: 'Ateş',
    color: '#F43F5E',
    essence: 'Geçmiş deneyimlerin hesabını kapatıp affedişle özgürleşen ve daha yüksek bir yaşam misyonuna uyanan bilinçtir.',
    lightGift: 'Güçlü içsel çağrı, geçmişi şifalandırma, kitleleri uyandırma ve ikinci bahar yenilenmesi.',
    shadowTrap: 'Geçmiş hatalar için sonsuz suçluluk, içsel çağrıyı erteleme veya sert öz-eleştiri.',
    spiritualPractice: 'Geçmiş benliğinizi affedin; içinizde uzun süredir seslenen asıl mesleki/ruhsal çağrıya kulak verin.',
  },
  21: {
    number: 21,
    roman: 'XXI',
    name: 'Dünya (Kozmik Bütünlük & Üstatlık Tacı)',
    subtitle: 'Dört Elementin Uyumlu Dansı ve Tamamlanma',
    hebrewLetter: 'Tav (ת • Kozmik Mühür)',
    treeOfLifePath: '32. Patika (Yesod – Malkuth Arası)',
    astroCorrespondence: 'Satürn • Toprak',
    element: 'Toprak',
    color: '#2DD4BF',
    essence: 'Ruhsal vizyonu fiziksel dünyada somut bir esere dönüştürüp döngüyü başarıyla tamamlayan bütünlük kartıdır.',
    lightGift: 'Evrensel vizyon, başladığı büyük döngüleri taçlandırma, uluslararası/geniş ufuk ve içsel tamlık.',
    shadowTrap: 'Tamamlamaktan korkup son adımda oyalanma veya yeni döngüye geçmekte isteksizlik.',
    spiritualPractice: 'Yarım kalan döngüleri tamamlayıp kutlayın; ustalığınızı sınırların ötesine taşıyın.',
  },
};

function reduceToArcana(n: number): number {
  let val = Math.abs(Math.round(n));
  if (val === 22 || val === 0) return 0;
  while (val > 22) {
    val = String(val)
      .split('')
      .reduce((acc, d) => acc + parseInt(d, 10), 0);
    if (val === 22) return 0;
  }
  return val;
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

    // 1. Personality (Outer Birth) Arcana: Digit sum of YYYY + MM + DD reduced into 0..21 cycle
    const lp = calculateLifePath(birthDate);
    const personalityIdx = reduceToArcana(lp.rawSum);
    const personalityArcana = MAJOR_ARCANA_DATA[personalityIdx];

    // 2. Soul (Inner Essence) Arcana
    let soulIdx: number;
    if (personalityIdx >= 10) {
      soulIdx = String(personalityIdx)
        .split('')
        .reduce((a, b) => a + parseInt(b, 10), 0);
    } else if (personalityIdx === 0) {
      soulIdx = 4; // 22 -> 2+2 = 4 (İmparator yapı köklenmesi)
    } else {
      soulIdx = personalityIdx + 9 <= 21 ? personalityIdx + 9 : reduceToArcana(personalityIdx + 9);
    }
    const soulArcana = MAJOR_ARCANA_DATA[soulIdx];

    // 3. Shadow / Threshold Arcana (Day-Month karmic tension + year reduction)
    const dayArc = reduceToArcana(day);
    const monthArc = reduceToArcana(month);
    const yearArc = reduceToArcana(
      String(year)
        .split('')
        .reduce((a, b) => a + parseInt(b, 10), 0)
    );
    let shadowIdx = Math.abs(dayArc - monthArc) + Math.abs(monthArc - yearArc);
    shadowIdx = reduceToArcana(shadowIdx === 0 ? 15 : shadowIdx);
    if (shadowIdx === personalityIdx) {
      shadowIdx = (shadowIdx + 12) % 22;
    }
    const shadowArcana = MAJOR_ARCANA_DATA[shadowIdx];

    // 4. Name Expression Arcana
    const nameMetrics = calculateNameAnalysis(fullName, lp.number);
    const nameIdx = reduceToArcana(nameMetrics.destinySum || nameMetrics.destiny);
    const nameArcana = MAJOR_ARCANA_DATA[nameIdx];

    // 5. Annual Transformation Arcana (Day + Month + Target Year digits)
    const annualRaw =
      String(day).split('').reduce((a, b) => a + parseInt(b, 10), 0) +
      String(month).split('').reduce((a, b) => a + parseInt(b, 10), 0) +
      String(targetYear).split('').reduce((a, b) => a + parseInt(b, 10), 0);
    const annualIdx = reduceToArcana(annualRaw);
    const annualArcana = MAJOR_ARCANA_DATA[annualIdx];

    const trinitySynthesis = `Doğum kodunuzda dış dünyaya **${personalityArcana.roman} – ${personalityArcana.name}** (${personalityArcana.treeOfLifePath}) kapısından adım atarken, kalbinizin derinliğinde **${soulArcana.roman} – ${soulArcana.name}** bilgeliği çalışıyor. İsim titreşiminiz bu yürüyüşe **${nameArcana.roman} – ${nameArcana.name}** frekansıyla güç katıyor. Kriz ve yorgunluk anlarında tetiklenen eşik sınavınız **${shadowArcana.roman} – ${shadowArcana.name}** gölgesini farkındalığa çevirdiğinizde; **${targetYear}** yılının aktif kapısı olan **${annualArcana.roman} – ${annualArcana.name}** enerjisini en yüksek üstatlıkla yaşayabilirsiniz.`;

    const actionGuidance = [
      `Kişilik Pusulası (${personalityArcana.name}): ${personalityArcana.spiritualPractice}`,
      `Ruhsal Merkezlenme (${soulArcana.name}): ${soulArcana.lightGift} niteliğinizi günlük kararlarınızın merkezinde tutun.`,
      `Gölge Dönüşümü (${shadowArcana.name}): "${shadowArcana.shadowTrap}" eğilimi belirdiğinde derin bir nefes alıp ${shadowArcana.spiritualPractice.toLowerCase()}`,
      `${targetYear} Yılı Ödevi (${annualArcana.name}): Bu yıl ${annualArcana.subtitle.toLowerCase()} temasına öncelik verin.`,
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
      trinitySynthesis,
      actionGuidance,
    };
  }
}

/**
 * AncientHigherSelfEngine.ts
 * Birincil Kadim Kaynaklara Dayalı Üst Benlik (Fravaşi / Oikeios Daimon / Tabâ'at-ı Tâmme)
 * Sayı, Kamea (Vefk) ve 4 Kadim Kültür Erk Hayvanı (Yoni • Ongun • Nagual • Synthemata) Hesaplama Motoru.
 *
 * Kaynaklar:
 * 1. İamblikhos, De Mysteriis (Mısır Gizemleri Üzerine, Kitap IX — Oikeios Daimon & Synthemata)
 * 2. Gâyetü'l-Hakîm (Picatrix, Kitap III.6) & Sühreverdî (Tabâ'at-ı Tâmme / Kâmil Doğa)
 * 3. İhvân-ı Safâ (Resâil) & H. C. Agrippa (De Occulta Philosophia, Kitap II — 7 Gezegen Kamea & Hayvan Sempatileri)
 * 4. Nikomakhos & İamblikhos (Theologoumena Arithmeticae — Pisagorcu Monad–Dekad Aritmetik Teolojisi)
 * 5. Brihat Parashara Hora Shastra & Muhurta Chintamani (27 Vedik Ay Nakşatrası & 14 Kutsal Yoni Hayvanı)
 * 6. Kaşgarlı Mahmud (Dîvânu Lugâti't-Türk) & Yusuf Has Hâcib (Kutadgu Bilig) — 12 Hayvanlı Türk Takvimi & 3 Âlem Ongun
 * 7. Maya Kutsal Tzolk'in Takvimi & Popol Vuh (GMT 584283 Korelasyonu — 20 Nawal / Nagual Hayvan İkizi)
 * 8. Plotinos (Enneadlar — Sympatheia) & C. G. Jung / W. Pauli (Synchronicity, 1952)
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
  rowConstant: number; // Günlük hayatta en sık beliren çekirdek Kamea kodu (örn: 111, 369, 136, 175...)
  totalSum: number;
  hebrewDivineIntelligence: string;
  arabicVefkName: string;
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
  greekName: string;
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
    originTradition: string;
    meaningWhenSeen: string;
  }[];
  powerAnimals: AncientPowerAnimalItem[];
}

// ============================================================================
// 1. HERMETİK & İHVÂN-I SAFÂ 7 GEZEGEN KAMEA (VEFK) VE SYNTHEMATA ELÇİ HAYVANLARI
// ============================================================================
export const PLANETARY_KAMEA_CATALOG: Record<ClassicalPlanetTR, PlanetaryKameaSeal> = {
  Satürn: {
    planet: 'Satürn',
    gridSize: '3×3',
    cellCount: 9,
    rowConstant: 15,
    totalSum: 45,
    hebrewDivineIntelligence: 'Agiel (Zuhal Aklı • Binah Sefirası)',
    arabicVefkName: 'Müselles Vefk (3’lü Kudret Karesi — İhvân-ı Safâ)',
    primaryAnimals: 'Kaplumbağa, Kuzgun, İbibik (Hüdhüd) ve Bilge Yılan',
    messengerRole: 'Zamanın Efendisi, Köklenme, Sabır ve Karmik Sınır Muhafızı',
    encounterSignMeaning:
      'Yolunuza beklenmedik bir anda Kaplumbağa, Kuzgun veya Hüdhüd çıktığında ya da 15 / 45 sayı imzaları tekrarladığında Kişisel Daimon’unuz sesleniyor: "Acele etme! Şu an yavaşlamak bir kayıp değil, kalıcı temel kurmaktır. Sınırlarını koru ve uzun vadeli plana sadık kal."',
    shadowWarning:
      'Korku kaynaklı erteleme, karamsarlık veya geçmiş pişmanlıklara saplanıp kalma tuzağına düşmeyin.',
    sourceCitation:
      'İhvân-ı Safâ, Resâil (Matematiksel Risaleler); H. C. Agrippa, De Occulta Philosophia Kitap II, Böl. 22'
  },
  Jüpiter: {
    planet: 'Jüpiter',
    gridSize: '4×4',
    cellCount: 16,
    rowConstant: 34,
    totalSum: 136,
    hebrewDivineIntelligence: 'Yophiel (Müşteri Aklı • Hesed Sefirası)',
    arabicVefkName: 'Murabba Vefk (4’lü Bereket Karesi)',
    primaryAnimals: 'Kraliyet Kartalı, Ulu Geyik (Sığın), Yunus ve Beyaz Fil',
    messengerRole: 'Yüksek Vizyon, İlahi Koruma, Adalet ve Bereket Rehberi',
    encounterSignMeaning:
      'Gökyüzünde süzülen bir Kartal, rüyada/sembolde Geyik veya Yunus belirdiğinde ya da 34 / 136 sayı mühürleri karşınıza çıktığında Üst Benliğiniz onay veriyor: "Küçük düşünmeyi bırak; yüksek etik ve cömert niyetle attığın bu adımda ilahi koruma ve genişleme kapısı açık."',
    shadowWarning:
      'Aşırı özgüvenle detayları atlamaktan, abartılı vaatlerden ve haklılık kibrinden uzak durun.',
    sourceCitation:
      'H. C. Agrippa, De Occulta Philosophia Kitap I–II; Gâyetü’l-Hakîm (Picatrix) Gezegen Sempatileri'
  },
  Mars: {
    planet: 'Mars',
    gridSize: '5×5',
    cellCount: 25,
    rowConstant: 65,
    totalSum: 325,
    hebrewDivineIntelligence: 'Graphiel (Merih Aklı • Gevurah Sefirası)',
    arabicVefkName: 'Muhammes Vefk (5’li İrade Karesi)',
    primaryAnimals: 'Kurt (Börü), Panter/Pars, Savaş Atı ve Şahin/Akbaba',
    messengerRole: 'Korkusuz İrade, Kalkan, Net Sınır ve Yol Açıcı Kuvvet',
    encounterSignMeaning:
      'Rüyada, doğada veya eşzamanlı sembollerde Kurt, Panter ya da At belirdiğinde veya 25 / 65 / 325 sayıları dikkat çektiğinde Daimon’unuz uyarıyor: "Ertelediğin o cesur kararı artık ver! Başkalarını memnun etmek için kendi hakkından vazgeçme; gücünü öfkeyle değil netlikle ortaya koy."',
    shadowWarning:
      'Fevri öfke patlaması, yakıp yıkan tartışmalar ve sabırsız dürtüsellik kendi enerjinizi tüketir.',
    sourceCitation:
      'İamblikhos, De Mysteriis IX; Agrippa, De Occulta Philosophia Kitap II, Böl. 22 (Mars Kameası: 65/325)'
  },
  Güneş: {
    planet: 'Güneş',
    gridSize: '6×6',
    cellCount: 36,
    rowConstant: 111,
    totalSum: 666,
    hebrewDivineIntelligence: 'Nakhiel (Şems Aklı • Tiferet Kalp Merkezi)',
    arabicVefkName: 'Müseddes Vefk (6’lı Şems / Kalp Karesi — 111 Satır Sabiti)',
    primaryAnimals: 'Altın Aslan, Güneş Şahini (Horus), Beyaz Kuğu ve Horoz',
    messengerRole: 'Öz Kimlik, Kalp Frekansı, Yaşam Işığı ve Doğal Liderlik',
    encounterSignMeaning:
      'Aslan, Şahin veya Kuğu sembolüyle üst üste karşılaştığınızda ya da Güneş Kameası’nın kadim satır sabiti olan 111 (veya 36) sayısını gördüğünüzde Üst Benliğiniz hatırlatıyor: "Başkasının gölgesinde kalma! Kalp merkezine (Tiferet) dön ve kendi özgün hakikatini görünür kıl."',
    shadowWarning:
      'Takdir bekleme bağımlılığı, gurur kırılganlığı veya her yükü tek başına sırtlanma kibrinden kaçının.',
    sourceCitation:
      'Agrippa, De Occulta Philosophia Kitap II, Böl. 22 (Sol Kameası: Satır=111, Toplam=666); Corpus Hermeticum'
  },
  Venüs: {
    planet: 'Venüs',
    gridSize: '7×7',
    cellCount: 49,
    rowConstant: 175,
    totalSum: 1225,
    hebrewDivineIntelligence: 'Hagiel (Zühre Aklı • Netzach Sefirası)',
    arabicVefkName: 'Müsebbâ Vefk (7’li Uyum ve Cemâl Karesi)',
    primaryAnimals: 'Beyaz Güvercin, Kuğu, Ceylan ve Arı/Kelebek',
    messengerRole: 'Kalp Şifası, Zarafet, Sevgi Uyumu ve Estetik Yaratım',
    encounterSignMeaning:
      'Pencerenize/yolunuza konan bir Güvercin, Kuğu ya da Ceylan sembolü ve Venüs Kameası’nın 49 / 175 sayı imzaları belirdiğinde Daimon’unuz fısıldıyor: "Zorlayarak değil, uyum ve zarafetle çöz! Kendine şefkat göster; kalbini kapattığın yerde bereket akışı da tıkanır."',
    shadowWarning:
      'Uyum bozulmasın diye kendi sınırlarınızı feda etmekten ve aşırı duygusal bağımlılıktan sakının.',
    sourceCitation:
      'Agrippa, De Occulta Philosophia Kitap I–II (Venüs Kameası: Satır=175, Toplam=1225); Picatrix III'
  },
  Merkür: {
    planet: 'Merkür',
    gridSize: '8×8',
    cellCount: 64,
    rowConstant: 260,
    totalSum: 2080,
    hebrewDivineIntelligence: 'Tiriel (Utarid / Hermes Aklı • Hod Sefirası)',
    arabicVefkName: 'Müsemmen Vefk (8’li Hikmet ve Kalem Karesi)',
    primaryAnimals: 'İbis / Leylek, Kızıl Tilki, Kırlangıç ve Zeki Maymun',
    messengerRole: 'Âlemler Arası Haberci, Keskin İdrak, Söz ve Strateji Rehberi',
    encounterSignMeaning:
      'Kırlangıç, Leylek, Tilki sembolleri veya Merkür Kameası’nın 64 / 260 sayı kodları belirdiğinde Üst Benliğiniz mesaj gönderiyor: "Şu an duyduğun bir cümleye, okuduğun bir satıra veya aklına düşen ani fikre dikkat et — aradığın çözüm tam gözünün önünde!"',
    shadowWarning:
      'Zihinsel aşırı analiz, aynı anda on işe dağılma ve kurnazlığa kaçan sivri dilden uzak durun.',
    sourceCitation:
      'Agrippa, De Occulta Philosophia Kitap II, Böl. 22 (Merkür Kameası: 64 Hücre, Satır=260); Hermetik Külliyat'
  },
  Ay: {
    planet: 'Ay',
    gridSize: '9×9',
    cellCount: 81,
    rowConstant: 369,
    totalSum: 3321,
    hebrewDivineIntelligence: 'Malkah be-Tarshishim ve-ad Ruachoth Schechalim (Kamer • Yesod)',
    arabicVefkName: 'Mütessâ Vefk (9’lu Kamer / Rüya Karesi — 369 Satır Sabiti)',
    primaryAnimals: 'Kedi, Gece Baykuşu, Beyaz Tavşan ve Su/Deniz Canlıları',
    messengerRole: 'Bilinçaltı Aynası, Rüya Kapısı, Sezgi ve Rahim Hafızası',
    encounterSignMeaning:
      'Sıradışı bir anda size dikkatle bakan bir Kedi, Baykuş veya Tavşan sembolüyle karşılaştığınızda ya da Ay Kameası’nın kadim satır sabiti olan 369 (veya 81) sayısını gördüğünüzde Daimon’unuz diyor ki: "Mantığınla değil sezgisel karnınla karar ver ve bu geceki rüyalarını mutlaka not et!"',
    shadowWarning:
      'Duygusal alınganlık, geçmiş korkuların illüzyonu ve başkalarının ruh halini sünger gibi çekmekten korunun.',
    sourceCitation:
      'Agrippa, De Occulta Philosophia Kitap II, Böl. 22 (Luna Kameası: 9×9=81, Satır=369, Toplam=3321)'
  }
};

// ============================================================================
// 2. PİSAGORCU ARİTMETİK TEOLOJİSİ (MONAD – DEKAD ARKETİPLERİ — İAMBLİKHOS)
// ============================================================================
const PYTHAGOREAN_MONAD_CATALOG: Record<number, PythagoreanMonadEntry> = {
  1: {
    number: 1,
    greekName: 'Monad (Μονάς)',
    archetypeTitle: 'Bölünmez İlk Kaynak & Öz-İrade Noktası',
    cosmicPrinciple: 'Pisagorcu teolojide 1 bir sayı değil, tüm sayıların kendisinden doğduğu merkez noktadır (Güneş / Apollon ilkesi).',
    synchronicityMeaning: '1 arketipinin tekrarı, dış onay aramayı bırakıp kendi içsel merkezinizden yeni bir başlangıç yapma çağrısıdır.'
  },
  2: {
    number: 2,
    greekName: 'Dyad (Δυάς)',
    archetypeTitle: 'Kutsal Ayna, İkilik ve Rahim Bilinci',
    cosmicPrinciple: 'Birliğin kendini görebilmek için aynaya yansımasıdır; sezgi, şefkat ve iki kutup arasındaki köprüdür.',
    synchronicityMeaning: '2 arketipinin belirmesi, aceleci baskıyı bırakıp karşı tarafı ve içsel sezgilerinizi dinleme zamanını bildirir.'
  },
  3: {
    number: 3,
    greekName: 'Triad (Τριάς)',
    archetypeTitle: 'İlk Kutsal Sentez, Söz ve Yaratıcı İfade',
    cosmicPrinciple: 'Monad (1) ve Dyad’ın (2) evliliğinden doğan ilk gerçek yüzeydir (Üçgen); başlangıç, orta ve sonucu birleştirir.',
    synchronicityMeaning: '3 arketipi, sıkışmış iki seçenek arasında üçüncü bir yaratıcı sentez yolu açıldığını ve kendinizi ifade etmeniz gerektiğini gösterir.'
  },
  4: {
    number: 4,
    greekName: 'Tetrad (Τετράς)',
    archetypeTitle: 'Dört Element, Kozmik Düzen ve Sarsılmaz Temel',
    cosmicPrinciple: '1+2+3+4=10 (Tetraktys) yemininin temelidir; ruhun fiziksel dünyada dört yöne kök salıp yapıya kavuşmasıdır.',
    synchronicityMeaning: '4 arketipinin tekrarı, dağınık fikirleri somut bir takvim, disiplin ve sağlam bir yapı içine oturtma uyarısıdır.'
  },
  5: {
    number: 5,
    greekName: 'Pentad (Πεντάς)',
    archetypeTitle: 'Hieros Gamos (Kutsal Evlilik), Nefes ve Özgür İnsan',
    cosmicPrinciple: 'İlk dişil sayı (2) ile ilk eril sayının (3) birleşimi ve 1–9 dizisinin tam kalbidir; beş duyu ve yaşam nefesidir.',
    synchronicityMeaning: '5 arketipi, katılaşmış kalıpları kırıp değişime, öğrenmeye ve yeni bir deneyime esneklikle açılma işaretidir.'
  },
  6: {
    number: 6,
    greekName: 'Hexad (Ἑξάς)',
    archetypeTitle: 'İlk Kusursuz Sayı (1+2+3 = 1×2×3), Şifa ve Kozmik Uyum',
    cosmicPrinciple: 'Bölenlerinin toplamına eşit ilk "Kusursuz Sayı"dır; ruh ve bedenin kalp merkezinde şifalı dengesini simgeler.',
    synchronicityMeaning: '6 arketipinin belirmesi, aile, ilişkiler ve kendi bedeninizde bozulan dengeyi şefkatle onarma çağrısıdır.'
  },
  7: {
    number: 7,
    greekName: 'Heptad (Ἑπτάς)',
    archetypeTitle: 'Bakire Bilgelik (Athena), Kutsal Zaman ve İçsel Sır',
    cosmicPrinciple: 'Dekad içinde ne başka bir sayıdan doğar ne de başka sayı doğurur; 7 gök küresi ve 7 çakra döngüsünün bekçisidir.',
    synchronicityMeaning: '7 arketipi, dış gürültüden çekilip tefekkür, araştırma ve içsel sessizlikte hakikati duyma vaktidir.'
  },
  8: {
    number: 8,
    greekName: 'Ogdoad (Ὀγδοάς)',
    archetypeTitle: 'İlk Küp (2³), Kozmik Adalet ve Karmik Hasat',
    cosmicPrinciple: 'Üç boyutlu ilk kübik sayıdır; ne ekildiyse onun eksiksiz biçildiği ilahi terazi ve maddi-manevi kudret yasasıdır.',
    synchronicityMeaning: '8 arketipi, güç, finans ve sorumluluk alanında dürüst liderlik gösterdiğinizde büyük bir hasadın yaklaştığını bildirir.'
  },
  9: {
    number: 9,
    greekName: 'Ennead (Ἐννεάς)',
    archetypeTitle: 'Ufuk Çemberi (3²), Tamamlanma ve Evrensel Şefkat',
    cosmicPrinciple: 'Tek basamaklı sayıların son sınırı (Okeanos ufku); tüm deneyimlerin bilgeliğe dönüşüp yeni bir döngüye devredilmesidir.',
    synchronicityMeaning: '9 arketipi, ömrünü tamamlamış bir yükü veya kırgınlığı sevgiyle bırakıp yeni döngüye yer açma mesajıdır.'
  }
};

// ============================================================================
// 3. VEDİK JYOTISH — 27 AY NAKŞATRASI VE 14 KUTSAL YONİ (RUH HAYVANI) KATALOĞU
// ============================================================================
interface YoniAnimalMeta {
  animalTr: string;
  sanskrit: string;
  realm: string;
  coreGift: string;
  encounterMessage: string;
  shadowTest: string;
}

const VEDIC_14_YONI_ANIMALS: Record<string, YoniAnimalMeta> = {
  Ashwa: {
    animalTr: 'Kutsal At (Ashwa)',
    sanskrit: 'Aśva Yoni',
    realm: 'Rüzgar & Özgür Hareket Ruhu (Ashwini / Shatabhisha)',
    coreGift: 'Hızlı şifa gücü, bağımsız ruh, yüksek yaşam enerjisi (Prana) ve kriz anında anında harekete geçme yeteneği.',
    encounterMessage: 'Rüyada, yolda veya sembollerde At gördüğünüzde Üst Benliğiniz diyor ki: "Seni kısıtlayan korku dizginlerini bırak; şifa ve çözüm harekete geçtiğin anda açılacak."',
    shadowTest: 'Sabırsızlık, tek bir yerde köklenmekten kaçma ve aşırı hız yüzünden bedeni yorma.'
  },
  Gaja: {
    animalTr: 'Kraliyet Fili (Gaja)',
    sanskrit: 'Gaja Yoni',
    realm: 'Kök Hafıza & Sarsılmaz Bilgelik (Bharani / Revati)',
    coreGift: 'Derin ruhsal hafıza, sarsılmaz vakur güç, engelleri sakinlikle kaldırma (Ganesha arketipi) ve koruyucu şefkat.',
    encounterMessage: 'Fil sembolüyle karşılaştığınızda mesaj nettir: "Üzerindeki yükü taşıyacak kadim güce sahipsin; panik yapmadan, ağır ve emin adımlarla engeli aş."',
    shadowTest: 'Geçmiş kırgınlıkları yıllarca unutmamak ve başkalarının sorumluluğunu sırtlanıp ağırlaşmak.'
  },
  Mesha: {
    animalTr: 'Dağ Koçu / Keçisi (Mesha)',
    sanskrit: 'Meṣa Yoni',
    realm: 'Kutsal Ateş (Agni) & Zirve Tırmanışı (Krittika / Pushya)',
    coreGift: 'Sarp kayalıklarda bile yol bulan azim, gerçeği sahteden ayıran arındırıcı ateş ve besleyici koruyuculuk.',
    encounterMessage: 'Koç/Dağ Keçisi sembolü belirdiğinde Üst Benliğiniz sesleniyor: "Zirveye giden patika dik görünse de ayakların o zemine göre yaratıldı; kararlılıkla tırmanmaya devam et."',
    shadowTest: 'İnatlaşma, sert eleştirellik ve kafa kafaya çarpışma dürtüsü.'
  },
  Sarpa: {
    animalTr: 'Kundalini Yılanı (Sarpa / Naga)',
    sanskrit: 'Sarpa Yoni',
    realm: 'Yaşam Özü, Deri Değiştirme & Gizli Hazine (Rohini / Mrigashira)',
    coreGift: 'Manyetik çekim, derin sezgi, psikolojik simya ve eski kimliği deri değiştirir gibi geride bırakıp yenilenme gücü.',
    encounterMessage: 'Yılan sembolü rüyada veya eşzamanlılıkta belirdiğinde mesaj şudur: "Artık dar gelen eski kabuğunu bırakma ve şifa enerjini (Kundalini) uyandırma vaktin geldi."',
    shadowTest: 'Kuşkuculuk, duygusal kıskançlık veya gücü manipülatif kullanma sınavı.'
  },
  Shvana: {
    animalTr: 'Sadık İz Sürücü Köpek (Shvana)',
    sanskrit: 'Śvāna Yoni',
    realm: 'Eşik Bekçisi & Hakikat İz Sürücüsü (Ardra / Mula)',
    coreGift: 'Görünmeyen tehlikeyi önceden sezme, sarsılmaz sadakat, kök gerçeği kazıp çıkarma ve fırtınadan güçlenerek çıkma.',
    encounterMessage: 'Bir Köpek sıra dışı biçimde yanınıza geldiğinde veya sembol olarak belirdiğinde Üst Benliğiniz diyor ki: "İçgüdüsel koku alma/sezme duyuna güven; kimin dost kimin sahte olduğunu zaten hissediyorsun."',
    shadowTest: 'Vefasızlık gördüğünde aşırı öfkelenme veya geçmiş travmaları sürekli eşeleme.'
  },
  Marjara: {
    animalTr: 'Mistik Kedi (Marjara)',
    sanskrit: 'Mārjāra Yoni',
    realm: 'Gece Görüşü & Eterik Alan Koruyucusu (Punarvasu / Ashlesha)',
    coreGift: 'Karanlıkta bile gerçeği gören psişik sezgi, her düşüşten dört ayak üstüne kalkma esnekliği ve güçlü kişisel sınır.',
    encounterMessage: 'Kedi sembolü veya beklenmedik bir kedi teması belirdiğinde mesaj şudur: "Kimseye kendini ispatlamak zorunda değilsin; kendi enerjini koru, acele etme ve doğru anı sessizce gözlemle."',
    shadowTest: 'Aşırı içe kapanma, duygusal mesafe ve kolay güvenememe.'
  },
  Mooshaka: {
    animalTr: 'Hazine Kâşifi Fare (Mooshaka)',
    sanskrit: 'Mūṣaka Yoni',
    realm: 'Atasal Taht & İnce Çözüm Zekâsı (Magha / Purva Phalguni)',
    coreGift: 'Ganesha’nın bineği olarak en karmaşık düğümleri sessizce kemirip çözme, detay zekâsı ve bolluk biriktirme ustalığı.',
    encounterMessage: 'Bu sembol belirdiğinde Üst Benliğiniz hatırlatıyor: "Büyük sorunu kaba kuvvetle değil, kimsenin görmediği küçük ve akıllıca bir detayı çözerek aşacaksın."',
    shadowTest: 'Gelecek kaygısıyla aşırı biriktirme, kuruntu ve küçük detaylarda boğulma.'
  },
  Go: {
    animalTr: 'Kutsal Boğa / Bereket İneği (Go / Kamadhenu)',
    sanskrit: 'Go Yoni',
    realm: 'Yeryüzü Bereketi & Şefkatli İstikrar (Uttara Phalguni / Uttara Bhadrapada)',
    coreGift: 'Bulunduğu her ortama huzur ve bereket taşıma, sarsılmaz sadakat, derin bilgelik ve üretkenlik.',
    encounterMessage: 'Boğa/İnek sembolü belirdiğinde mesaj şudur: "Topraklan, şükürde kal; sabırla beslediğin emek çok yakında kalıcı ve bereketli meyvesini verecek."',
    shadowTest: 'Alışkanlıklara aşırı bağlılık ve değişim karşısında ağır hareket etme.'
  },
  Mahisha: {
    animalTr: 'Kutsal Bufalo (Mahisha)',
    sanskrit: 'Mahiṣa Yoni',
    realm: 'Dayanıklılık & Toprak Kudreti (Hasta / Swati)',
    coreGift: 'En ağır fırtınalarda bile devrilmeyen fiziksel/ruhsal dayanıklılık, el becerisi ve kendi yolunda bağımsız ilerleme.',
    encounterMessage: 'Bufalo sembolü belirdiğinde Üst Benliğiniz diyor ki: "Fırtınadan kaçma, başını eğip doğrudan içinden geç; dayanıklılığın seni düzlüğe çıkaracak."',
    shadowTest: 'Öfkeyi uzun süre içeride biriktirip birden patlama veya uzlaşmazlık.'
  },
  Vyaghra: {
    animalTr: 'Kutsal Kaplan (Vyaghra)',
    sanskrit: 'Vyāghra Yoni',
    realm: 'Shakti Kudreti & Kusursuz Odak (Chitra / Vishakha)',
    coreGift: 'Tek bir hedefe kilitlenen karizmatik irade, estetik ustalık, korkusuz liderlik ve yüksek yaşam tutkusu.',
    encounterMessage: 'Kaplan sembolü rüyada veya eşzamanlılıkta belirdiğinde mesaj nettir: "Enerjini küçük avlara dağıtma; tek büyük hedefine odaklan ve kendi gücünden çekinme."',
    shadowTest: 'Sabırsız hırs, tahammülsüzlük ve her şeyi tek başına kontrol etme arzusu.'
  },
  Mriga: {
    animalTr: 'Altın Geyik (Mriga)',
    sanskrit: 'Mṛga Yoni',
    realm: 'Kalp Zarafeti & Ruhsal Anten (Anuradha / Jyeshtha)',
    coreGift: 'Boynuzları gökyüzü anteni gibi çalışan yüksek sezgi, kalp asaleti, dostluk sadakati ve koruyucu bilgelik.',
    encounterMessage: 'Geyik sembolü karşınıza çıktığında Üst Benliğiniz fısıldıyor: "Sertlikle değil zarafet ve şefkatle yaklaş; kalbinin ince sezgisi sana en güvenli patikayı gösteriyor."',
    shadowTest: 'Aşırı hassasiyet, tehlike anında donakalma veya kırılganlığı zırh arkasına saklama.'
  },
  Vanara: {
    animalTr: 'Bilge Maymun / Hanuman (Vanara)',
    sanskrit: 'Vānara Yoni',
    realm: 'Adanmış Zekâ & Dinamik Çözüm (Purva Ashadha / Shravana)',
    coreGift: 'Hanuman arketipinde olduğu gibi imkânsız görünen uçurumları aşan çevik zekâ, derin dinleme (Shravana) ve yenilmez iyimserlik.',
    encounterMessage: 'Maymun sembolü belirdiğinde mesaj şudur: "Konuyu fazla ciddiye alıp kilitlenme; merakını, mizahı ve yaratıcı çevikliğini kullandığında kapı kolayca açılacak."',
    shadowTest: 'Zihnin daldan dala atlaması (maymun zihin) ve odak kaybı.'
  },
  Nakula: {
    animalTr: 'Zehir Avcısı Firavunfaresi (Nakula)',
    sanskrit: 'Nakula Yoni',
    realm: 'Mutlak Zafer & Negatif Enerji Bağışıklığı (Uttara Ashadha — Tekil Yoni)',
    coreGift: '27 Nakşatra içinde eşi olmayan tekil Yoni’dir: en zehirli yılanları bile etkisiz kılan doğal ruhsal bağışıklık, dürüst zafer ve sarsılmaz hakikat.',
    encounterMessage: 'Bu arketip aktifleştiğinde Üst Benliğiniz diyor ki: "Çevrendeki toksik veya manipülatif enerjilerden korkma; senin doğanda o zehri etkisiz kılacak doğal bağışıklık var."',
    shadowTest: 'Yalnızlaşma eğilimi ve yardım istemekte zorlanma.'
  },
  Simha: {
    animalTr: 'Güneş Aslanı (Simha)',
    sanskrit: 'Siṃha Yoni',
    realm: 'Egemen Ruh, Ritim & Asil Yürek (Dhanishta / Purva Bhadrapada)',
    coreGift: 'Doğal asalet, cömert koruyuculuk, yüksek ritim/frekans uyumu ve karanlığı aydınlatan ruhsal cesaret.',
    encounterMessage: 'Aslan sembolü karşınıza çıktığında Üst Benliğiniz sesleniyor: "Kendi değerini küçültme! Kalbindeki asaletle dik durduğunda çevrendeki kaos kendiliğinden hizaya girer."',
    shadowTest: 'Gurur yüzünden geri adım atamama veya otorite çatışması.'
  }
};

const VEDIC_27_NAKSHATRAS: { name: string; yoniKey: keyof typeof VEDIC_14_YONI_ANIMALS; polarity: 'Eril' | 'Dişil' }[] = [
  { name: 'Ashwini', yoniKey: 'Ashwa', polarity: 'Eril' },
  { name: 'Bharani', yoniKey: 'Gaja', polarity: 'Eril' },
  { name: 'Krittika', yoniKey: 'Mesha', polarity: 'Dişil' },
  { name: 'Rohini', yoniKey: 'Sarpa', polarity: 'Eril' },
  { name: 'Mrigashira', yoniKey: 'Sarpa', polarity: 'Dişil' },
  { name: 'Ardra', yoniKey: 'Shvana', polarity: 'Dişil' },
  { name: 'Punarvasu', yoniKey: 'Marjara', polarity: 'Dişil' },
  { name: 'Pushya', yoniKey: 'Mesha', polarity: 'Eril' },
  { name: 'Ashlesha', yoniKey: 'Marjara', polarity: 'Eril' },
  { name: 'Magha', yoniKey: 'Mooshaka', polarity: 'Eril' },
  { name: 'Purva Phalguni', yoniKey: 'Mooshaka', polarity: 'Dişil' },
  { name: 'Uttara Phalguni', yoniKey: 'Go', polarity: 'Eril' },
  { name: 'Hasta', yoniKey: 'Mahisha', polarity: 'Dişil' },
  { name: 'Chitra', yoniKey: 'Vyaghra', polarity: 'Dişil' },
  { name: 'Swati', yoniKey: 'Mahisha', polarity: 'Eril' },
  { name: 'Vishakha', yoniKey: 'Vyaghra', polarity: 'Eril' },
  { name: 'Anuradha', yoniKey: 'Mriga', polarity: 'Dişil' },
  { name: 'Jyeshtha', yoniKey: 'Mriga', polarity: 'Eril' },
  { name: 'Mula', yoniKey: 'Shvana', polarity: 'Eril' },
  { name: 'Purva Ashadha', yoniKey: 'Vanara', polarity: 'Eril' },
  { name: 'Uttara Ashadha', yoniKey: 'Nakula', polarity: 'Eril' },
  { name: 'Shravana', yoniKey: 'Vanara', polarity: 'Dişil' },
  { name: 'Dhanishta', yoniKey: 'Simha', polarity: 'Dişil' },
  { name: 'Shatabhisha', yoniKey: 'Ashwa', polarity: 'Dişil' },
  { name: 'Purva Bhadrapada', yoniKey: 'Simha', polarity: 'Eril' },
  { name: 'Uttara Bhadrapada', yoniKey: 'Go', polarity: 'Dişil' },
  { name: 'Revati', yoniKey: 'Gaja', polarity: 'Dişil' }
];

// ============================================================================
// 4. 12 HAYVANLI KADİM TÜRK TAKVİMİ & KAMLIK 3 ÂLEM ONGUN / TÖS SİSTEMİ
// (Kaşgarlı Mahmud — Dîvânu Lugâti't-Türk: 1074 M. = Bars Yılı doğrulamasıyla)
// ============================================================================
interface TurkicOngunEntry {
  oldTurkicName: string;
  modernTrName: string;
  shamanicRealm: string;
  hourRange: string;
  coreGift: string;
  encounterMessage: string;
  shadowTest: string;
}

const TURKIC_12_ONGUNS: TurkicOngunEntry[] = [
  {
    oldTurkicName: 'Sıçgan',
    modernTrName: 'Bilge Sıçan / Kâşif Ongunu',
    shamanicRealm: 'Alt-Orta Âlem Eşiği • Kök Sezgi ve Rızık Bekçisi',
    hourRange: '23:00 – 01:00 (Gece Yarısı Eşiği)',
    coreGift: 'Kıtlıkta bile çıkış yolu bulan keskin zekâ, gizli fırsatları sezme ve yeni döngüyü başlatma gücü.',
    encounterMessage: 'Bu ongun belirdiğinde Gök-Yer töresi hatırlatır: "Küçük görünen ayrıntıyı küçümseme; aradığın büyük kapının anahtarı o küçük detayda saklı."',
    shadowTest: 'Aşırı kaygı, kuşkuculuk ve her şeyi tek başına kontrol altında tutma yorgunluğu.'
  },
  {
    oldTurkicName: 'Ud',
    modernTrName: 'Kutsal Boğa (Ud) Ongunu',
    shamanicRealm: 'Orta Âlem (Yer-Su) • Toprak Kudreti ve Sarsılmaz Töre',
    hourRange: '01:00 – 03:00',
    coreGift: 'Dağ gibi sarsılmaz sabır, sözüne sadakat, alın teriyle kurulan büyük bereket ve koruyucu güç.',
    encounterMessage: 'Boğa ongunu karşınıza çıktığında mesaj şudur: "Sabrın boşa gitmiyor; toprağa attığın tohum kök saldı, istikrarını bozmadan devam et."',
    shadowTest: 'Ağır inatçılık ve eski alışkanlığı değiştirmeye direnç.'
  },
  {
    oldTurkicName: 'Bars',
    modernTrName: 'Kar Parsı (Bars / İrbis) Ongunu',
    shamanicRealm: 'Orta-Üst Âlem (Kutsal Dağ Doruğu) • Alp Cesaret ve Hükümranlık',
    hourRange: '03:00 – 05:00 (Tan Öncesi)',
    coreGift: 'Zirvelerin yalnız ve korkusuz avcısı; yüksek karizma, ani sıçrama gücü ve adaletsizliğe boyun eğmeyen alp ruhu.',
    encounterMessage: 'Pars/Büyük Kedi sembolü belirdiğinde Tös ruhunuz sesleniyor: "Zamanı geldi! Kendi gücünden şüphe etmeyi bırak ve hedefe tek, net bir sıçrayışla odaklan."',
    shadowTest: 'Sabırsız öfke, aşırı risk alma ve otorite çatışmaları.'
  },
  {
    oldTurkicName: 'Tabışgan',
    modernTrName: 'Ak Tavşan (Tabışgan) Ongunu',
    shamanicRealm: 'Orta Âlem (Ay Işığı Bozkırı) • Kut, Barış ve Çevik Sezgi',
    hourRange: '05:00 – 07:00 (Gün Doğumu)',
    coreGift: 'Tehlikeyi rüzgârdan önce duyan ince sezgi, diplomasi, şifa, bereket ve kavga etmeden kazanma ustalığı.',
    encounterMessage: 'Tavşan ongunu yolunuza çıktığında mesaj şudur: "Sert çarpışmaya girme; çevikliğin, nezaketin ve sezgisel zamanlaman seni tereyağından kıl çeker gibi başarıya ulaştıracak."',
    shadowTest: 'Çatışmadan kaçmak için kararları erteleme veya aşırı çekingenlik.'
  },
  {
    oldTurkicName: 'Lu (Evren)',
    modernTrName: 'Gök Ejderi (Lu / Evren) Ongunu',
    shamanicRealm: 'Üst Âlem (Gök Çarkı) • Yağmur, Kut ve Kozmik Dönüşüm',
    hourRange: '07:00 – 09:00',
    coreGift: 'Türk kozmolojisinde zaman çarkını çeviren "Evren" ruhu; yüksek vizyon, ruhsal karizma ve kuraklığı berekete çeviren kudret.',
    encounterMessage: 'Ejder/Evren sembolü belirdiğinde Üst Âlem mesaj veriyor: "Küçük hesapların insanı değilsin; büyük vizyonuna sahip çık, göğün kutu (desteği) arkanda."',
    shadowTest: 'Mükemmeliyetçi beklenti, kibir veya ayakların yerden kesilmesi.'
  },
  {
    oldTurkicName: 'Yılan',
    modernTrName: 'Bilge Yılan (Erlik/Şifa) Ongunu',
    shamanicRealm: 'Alt Âlem (Kök Şifa & Yeraltı Hazinesi) • Derin Hikmet ve Simya',
    hourRange: '09:00 – 11:00',
    coreGift: 'Sırları okuyan derin gözlem, şifacılık, stratejik sabır ve krizlerden deri değiştirip gençleşerek çıkma.',
    encounterMessage: 'Yılan ongunu rüyada veya doğada göründüğünde mesaj nettir: "Sırrını herkese açma; sessizce hazırlığını tamamla ve eski yükünü deri gibi geride bırak."',
    shadowTest: 'Aşırı kuşkuculuk, içe kapanma ve kırgınlığı içeride tutma.'
  },
  {
    oldTurkicName: 'Yunt',
    modernTrName: 'Gök Yeleli At (Yunt / Tulpar) Ongunu',
    shamanicRealm: 'Üst & Orta Âlem Köprüsü • Şamanın Göğe Yükseliş Bineği',
    hourRange: '11:00 – 13:00 (Öğle Güneşi)',
    coreGift: 'Kamların gök katlarına çıkarken bindiği Tulpar ruhu; sınırsız özgürlük, hız, coşku ve uzak ufuklara ulaşma.',
    encounterMessage: 'At/Tulpar sembolü belirdiğinde Ongun’unuz diyor ki: "Durgunluk sana göre değil! Yola çık, hareket et, yeni ufka doğru adım attığın anda rüzgâr arkandan esecek."',
    shadowTest: 'Çabuk sıkılma, sabırsızlık ve başladığı işi yarım bırakma.'
  },
  {
    oldTurkicName: 'Koy',
    modernTrName: 'Kutlu Koyun / Koç (Koy) Ongunu',
    shamanicRealm: 'Orta Âlem (Kutsal Yayla) • Huzur, Şefkat ve Bolluk Ocağı',
    hourRange: '13:00 – 15:00',
    coreGift: 'Topluluğu bir arada tutan gönül sıcaklığı, sanatsal duyarlılık, merhamet ve bereketli yuva enerjisi.',
    encounterMessage: 'Koyun/Koç sembolü belirdiğinde mesaj şudur: "Gönül kırmadan, şefkat ve birlik ruhuyla hareket et; aradığın bereket paylaşım ve huzur alanında açılacak."',
    shadowTest: 'Başkalarının üzüntüsünü fazlaca yüklenmek ve hayır diyememek.'
  },
  {
    oldTurkicName: 'Biçin',
    modernTrName: 'Çevik Biçin (Bilge Maymun) Ongunu',
    shamanicRealm: 'Orta Âlem (Orman Zekâsı) • Çare Bulucu Kıvrak Akıl',
    hourRange: '15:00 – 17:00',
    coreGift: 'Çözülemez denilen düğümleri çözen pratik deha, çok yönlü öğrenme yeteneği ve neşeli esneklik.',
    encounterMessage: 'Bu ongun aktifleştiğinde mesaj şudur: "Tek bir yönteme saplanma; zekânı ve esnekliğini kullanarak etrafından dolaş, kapı kendiliğinden açılacak."',
    shadowTest: 'Kurnazlığa kaçma veya dikkatin çok fazla konuya dağılması.'
  },
  {
    oldTurkicName: 'Takagu',
    modernTrName: 'Şafak Horozu / Altın Kuş (Takagu) Ongunu',
    shamanicRealm: 'Üst Âlem Habercisi • Karanlığı Yırtan Şafak Çağrısı',
    hourRange: '17:00 – 19:00 (Gün Batımı)',
    coreGift: 'Karanlık bitmeden şafağı haber veren uyanık bilinç, dakiklik, dürüst söz ve düzen kurucu titizlik.',
    encounterMessage: 'Horoz/Kuş sembolü veya şafak işareti belirdiğinde Ongun’unuz sesleniyor: "Uyan ve ertelemeyi bırak! Doğru sözü doğru zamanda söylemekten çekinme."',
    shadowTest: 'Aşırı kusur arama, sert eleştiri ve detaycılıkla kendini yorma.'
  },
  {
    oldTurkicName: 'İt (Börü Soyu)',
    modernTrName: 'Sadık Kurt-Köpek (İt / Börü Muhafızı) Ongunu',
    shamanicRealm: 'Orta & Alt Âlem Eşik Muhafızı • Vefa, Adalet ve Kılavuzluk',
    hourRange: '19:00 – 21:00',
    coreGift: 'Bozkırda yolunu kaybedene kılavuzluk eden Börü/İt ruhu; sarsılmaz vefa, adalet duygusu ve tehlikeyi önceden sezme.',
    encounterMessage: 'Kurt veya Köpek sembolü karşınıza çıktığında mesaj nettir: "Törene ve değerlerine sadık kal; içindeki koruyucu sezgi şu an sana en doğru yönü işaret ediyor."',
    shadowTest: 'Haksızlık karşısında aşırı öfke veya dünyaya karşı savunmada kalma.'
  },
  {
    oldTurkicName: 'Tonguz',
    modernTrName: 'Yaban Domuzu (Tonguz) Ongunu',
    shamanicRealm: 'Orta Âlem (Kök Orman) • Gözüpek Doğruluk ve Bolluk Gücü',
    hourRange: '21:00 – 23:00',
    coreGift: 'Hiçbir engelden geri dönmeyen dobra cesaret, toprağın altındaki kök besini bulup çıkarma ve cömert yaşam gücü.',
    encounterMessage: 'Bu ongun belirdiğinde mesaj şudur: "Dolambaçlı yollara sapma; dürüst, net ve kararlı biçimde doğrudan hedefinin üzerine yürü."',
    shadowTest: 'Sağı solu görmeden tek yöne aşırı yüklenme veya fazlaca iyi niyetli güvenme.'
  }
];

// ============================================================================
// 5. MAYA KUTSAL TZOLK'İN TAKVİMİ — 20 NAWAL / NAGUAL (ÜST BENLİK HAYVAN İKİZİ)
// (GMT 584283 Korelasyonu • Popol Vuh Geleneği)
// ============================================================================
interface MayanNawalEntry {
  yucatecName: string;
  kicheName: string;
  nagualAnimalTr: string;
  directionColor: string;
  coreGift: string;
  encounterMessage: string;
  shadowTest: string;
}

const MAYAN_20_NAWALES: MayanNawalEntry[] = [
  {
    yucatecName: 'Imix',
    kicheName: 'Imox',
    nagualAnimalTr: 'Kozmik Timsah & Nilüfer Ejderi',
    directionColor: 'Doğu (Kırmızı • İlk Yaratılış Suları)',
    coreGift: 'Kolektif bilinçdışı okyanusundan beslenen derin telepatik sezgi, rüya gücü ve ilksel yaratıcılık.',
    encounterMessage: 'Su canlıları/Timsah sembolü belirdiğinde Nagual ikiziniz diyor ki: "Zihinsel mantığın ötesindeki rüya ve sezgi sularına güven; yeni bir yaratım doğuyor."',
    shadowTest: 'Duygusal karmaşa veya gerçeklikten kopuk kaygılar.'
  },
  {
    yucatecName: 'Ik’',
    kicheName: 'Iq’',
    nagualAnimalTr: 'Zümrüt Sinekkuşu & Kutsal Rüzgâr',
    directionColor: 'Kuzey (Beyaz • Ruh Nefesi)',
    coreGift: 'İlahi nefesle gelen ilham, iyileştirici söz, zihinsel çeviklik ve görünmez ruhsal mesajları taşıma.',
    encounterMessage: 'Sinekkuşu veya ani bir rüzgâr/tüy işareti belirdiğinde Nagual’iniz fısıldıyor: "Derin bir nefes al; kalbine gelen o ince fikir doğrudan Ruh’un mesajıdır."',
    shadowTest: 'Kararsızlık ve düşüncelerin rüzgâr gibi dağılması.'
  },
  {
    yucatecName: 'Ak’b’al',
    kicheName: 'Aq’ab’al',
    nagualAnimalTr: 'Şafak Yarasası & Gece Tapınağı Muhafızı',
    directionColor: 'Batı (Mavi/Siyah • Karanlıktan Doğan Şafak)',
    coreGift: 'Belirsizlik ve karanlığın içindeki gizli ışığı görme, içsel sığınak ve şafak vakti yenilenme.',
    encounterMessage: 'Gece kuşları/Yarasa sembolü belirdiğinde mesaj şudur: "İçinden geçtiğin belirsizlik bir son değil, şafaktan hemen önceki rahim karanlığıdır; umudunu koru."',
    shadowTest: 'Karanlık senaryolar üretme ve saklanma eğilimi.'
  },
  {
    yucatecName: 'K’an',
    kicheName: 'K’at',
    nagualAnimalTr: 'Altın Kertenkele & Yaşam Ağı Örücüsü',
    directionColor: 'Güney (Sarı • Olgunlaşan Tohum)',
    coreGift: 'İnsanları ve fırsatları bir ağ gibi birleştirme, bereket tohumu ekme ve kundalini canlılığı.',
    encounterMessage: 'Kertenkele veya örümcek ağı sembolü gördüğünüzde Nagual’iniz diyor ki: "Geçmişin dolaşık düğümlerini çöz; ektiğin tohum filizlenmek üzere."',
    shadowTest: 'Başkalarının sorun ağına dolanıp kendi enerjisini bağlama.'
  },
  {
    yucatecName: 'Chicchan',
    kicheName: 'Kan',
    nagualAnimalTr: 'Tüylü Göksel Yılan (Kukulkan / Quetzalcoatl)',
    directionColor: 'Doğu (Kırmızı • Yaşam Ateşi)',
    coreGift: 'Omurgada yükselen kutsal yaşam enerjisi, bedensel bilgelik, adalet ve yüksek şifa elektriği.',
    encounterMessage: 'Tüylü Yılan / Yılan sembolü belirdiğinde mesaj nettir: "Bedeninin verdiği sinyali dinle! Gerçekle yalanı omurgandaki ürpertiden anında ayırt edebilirsin."',
    shadowTest: 'Öfke gerilimi veya enerjisini dünyevi hırslarda yakma.'
  },
  {
    yucatecName: 'Kimi',
    kicheName: 'Kame',
    nagualAnimalTr: 'Beyaz Gece Baykuşu (Atasal Dönüşüm Elçisi)',
    directionColor: 'Kuzey (Beyaz • Yeniden Doğuş Kapısı)',
    coreGift: 'Ataların koruması, bitmesi gerekeni huzurla uğurlama ve her kapanıştan yeni bir yaşam doğurma bilgeliği.',
    encounterMessage: 'Baykuş sesi veya sembolüyle karşılaştığınızda Nagual ikiziniz diyor ki: "Biten bir döngüye yas tutma; atalarının duası seninle ve çok daha yüksek bir sayfa açılıyor."',
    shadowTest: 'Değişim korkusu ve bitmiş olana tutunma.'
  },
  {
    yucatecName: 'Manik’',
    kicheName: 'Kej',
    nagualAnimalTr: 'Dört Sütunlu Kutsal Geyik (Orman Koruyucusu)',
    directionColor: 'Batı (Mavi • Şifa Eli ve Dört Yön)',
    coreGift: 'Dört elementi dengede tutan şifacı eller, doğayla derin bağ, zarif güç ve ruhsal rehberlik.',
    encounterMessage: 'Geyik sembolü belirdiğinde Nagual’iniz sesleniyor: "Doğaya çık ve ellerindeki şifa/üretim gücünü hatırla; zarafetin senin en büyük kuvvetindir."',
    shadowTest: 'Herkesin yükünü taşımaya çalışırken kendi dengesini yorma.'
  },
  {
    yucatecName: 'Lamat',
    kicheName: 'Q’anil',
    nagualAnimalTr: 'Venüs Tavşanı & Sabah Yıldızı Habercisi',
    directionColor: 'Güney (Sarı • Bereket Yıldızı)',
    coreGift: 'Venüs yıldızı gibi parlayan doğal çekim, sanatsal uyum, çoğalan bereket ve neşeli doğurganlık.',
    encounterMessage: 'Tavşan veya parlak Çoban Yıldızı işareti gördüğünüzde mesaj şudur: "Ektiğin emek yıldız gibi parlamaya hazır; neşeni ve estetik dokunuşunu esirgeme."',
    shadowTest: 'Dağınıklık veya aşırılıklara kaçma.'
  },
  {
    yucatecName: 'Muluk',
    kicheName: 'Toj',
    nagualAnimalTr: 'Su Puması & Kutsal Yağmur Ruhu',
    directionColor: 'Doğu (Kırmızı • Karmik Şükür ve Arınma)',
    coreGift: 'Duygusal şelaleleri arındırma, şükürle karmik borçları kapatma ve derin empatik duyarlılık.',
    encounterMessage: 'Su/Yağmur eşzamanlılıkları veya Puma/Balık sembolü belirdiğinde Nagual’iniz diyor ki: "Şükürde kal ve duygularını bastırma; su gibi akıp arındığında denge gelecek."',
    shadowTest: 'Duygusal gelgitler ve aşırı suçluluk/fedakârlık.'
  },
  {
    yucatecName: 'Ok',
    kicheName: 'Tz’i’',
    nagualAnimalTr: 'Beyaz Kılavuz Köpek (İlahi Yasa & Sadakat Bekçisi)',
    directionColor: 'Kuzey (Beyaz • Kalp Sadakati ve Adalet)',
    coreGift: 'Koşulsuz sevgi, ruhsal yasa koruyuculuğu, karanlık dar geçitlerde şaşmaz kılavuzluk ve dostluk.',
    encounterMessage: 'Köpek sembolü karşınıza çıktığında Nagual’iniz hatırlatıyor: "Kalbinin sadakatinden ve adaletten şaşma; koruyucu rehberlerin her adımında yanında."',
    shadowTest: 'Duygusal bağımlılık veya katı yargılayıcılık.'
  },
  {
    yucatecName: 'Chuwen',
    kicheName: 'B’atz’',
    nagualAnimalTr: 'Zaman İpliğini Dokuyan Usta Maymun',
    directionColor: 'Batı (Mavi • Sanat ve Yaşam Dokumacısı)',
    coreGift: 'Zamanın ipliğini sanat, müzik, tasarım ve neşeyle dokuyan yaratıcı deha; kırılanı onarma ustalığı.',
    encounterMessage: 'Maymun veya düğüm/örgü sembolü belirdiğinde mesaj şudur: "Hayatını bir sanat eseri gibi yeniden dokuyabilirsin; ağır ciddiyeti bırak, yaratıcı oyun sevincine dön!"',
    shadowTest: 'Başladığı dokumayı yarım bırakma ve erteleme.'
  },
  {
    yucatecName: 'Eb’',
    kicheName: 'E',
    nagualAnimalTr: 'Dağ Vaşağı (Yaban Kedisi) & Kader Patikası Yolcusu',
    directionColor: 'Güney (Sarı • Kutsal Yaşam Yolu)',
    coreGift: 'Alçakgönüllü bilgelik, başkalarına yol açan rehberlik, dayanıklılık ve kader basamaklarını adım adım çıkma.',
    encounterMessage: 'Vaşak/Kedi sembolü veya yol/merdiven işaretleri belirdiğinde Nagual’iniz diyor ki: "Doğru patikadasın; varacağın zirveye değil, şu an attığın adımın sağlamlığına odaklan."',
    shadowTest: 'Söylenmeyen öfke veya kendi yolunu bırakıp başkalarının yoluna takılma.'
  },
  {
    yucatecName: 'B’en',
    kicheName: 'Aj',
    nagualAnimalTr: 'Zırhlı Armadillo & Göğü Tutan Yaşam Kamışı',
    directionColor: 'Doğu (Kırmızı • Yuva Sütunu ve Doğal Otorite)',
    coreGift: 'Gökyüzü ile yeryüzünü birbirine bağlayan omurga direği; aileyi/toplumu ayakta tutan bilge otorite ve esnek direnç.',
    encounterMessage: 'Bu sembol belirdiğinde Nagual’iniz sesleniyor: "Fırtınada kırılmayan kamış gibi hem dik hem esnek dur; senin duruşun çevrendekilere güven veriyor."',
    shadowTest: 'Katı otoriterlik veya ev/iş sorumluluğu altında kendini unutma.'
  },
  {
    yucatecName: 'Ix',
    kicheName: 'I’x',
    nagualAnimalTr: 'Gece Güneşi Jaguar (Balam — Şamanların Baş Muhafızı)',
    directionColor: 'Kuzey (Beyaz • Yeryüzü Sihri ve Görünmeyeni Görme)',
    coreGift: 'Maya geleneğinin en kutsal şaman hayvanı: karanlıkta gören gözler, sessiz kudret, doğa ruhlarıyla bağ ve yüksek sezgi.',
    encounterMessage: 'Jaguar/Büyük Kedi sembolü rüyada veya sembolde belirdiğinde Balam ruhunuz diyor ki: "Sessiz gücüne dön! Gösterişe ihtiyacın yok; sezgisel gözlerin perde arkasındaki gerçeği zaten görüyor."',
    shadowTest: 'Gücü gizli kontrol için kullanma veya dünyadan aşırı soyutlanma.'
  },
  {
    yucatecName: 'Men',
    kicheName: 'Tz’ikin',
    nagualAnimalTr: 'Güneş Kartalı / Quetzal Kuşu (En Yüksek Gök Elçisi)',
    directionColor: 'Batı (Mavi • Özgür Vizyon ve Bolluk Kanadı)',
    coreGift: 'Yeryüzündeki karmaşanın çok üzerinden büyük resmi gören panoramik vizyon, özgürlük ve maddi-manevi talih.',
    encounterMessage: 'Kartal veya yüksekten uçan kuş işareti gördüğünüzde Nagual’iniz sesleniyor: "Detayların bataklığından yüksel! Yukarıdan baktığında çözümün ne kadar açık olduğunu göreceksin."',
    shadowTest: 'Gerçeklerden kopuk hayalcilik veya sabırsız kaçış.'
  },
  {
    yucatecName: 'Kib’',
    kicheName: 'Ajmaq',
    nagualAnimalTr: 'Altın Arı & Bilge Akbaba (Karmik Bağışlama Simyacısı)',
    directionColor: 'Güney (Sarı • Atasal Hikmet ve Arınma)',
    coreGift: 'Akbabanın ölü enerjiyi doğaya geri kazandırması ve arının bal üretmesi gibi; geçmiş hataları bilgeliğe ve şefkate dönüştürme.',
    encounterMessage: 'Arı veya Akbaba/Baykuş sembolü belirdiğinde mesaj şudur: "Hem kendini hem geçmişi bağışla; o eski hatanın içindeki balı (dersi) aldığın anda yükün bitecek."',
    shadowTest: 'Suçluluk duygusu veya başkalarının kusurlarına odaklanma.'
  },
  {
    yucatecName: 'Kab’an',
    kicheName: 'No’j',
    nagualAnimalTr: 'Ağaçkakan & Bilge Çakal (Yeryüzü Kalp Atışı ve Üst Akıl)',
    directionColor: 'Doğu (Kırmızı • Eşzamanlılık ve Bilge Düşünce)',
    coreGift: 'Dünyanın kalp ritmiyle (Schumann) senkronize çalışan yaratıcı zekâ, eşzamanlılıkları okuma ve doğru strateji.',
    encounterMessage: 'Ağaçkakan/kuş tıklaması veya Çakal sembolü belirdiğinde Nagual’iniz diyor ki: "Zihnini kalbinin ritmiyle birleştir; şu an yaşadığın tesadüf değil, doğrudan kozmik eşzamanlılıktır."',
    shadowTest: 'Zihinsel aşırı yorgunluk ve her şeyi sadece mantıkla çözmeye çalışma.'
  },
  {
    yucatecName: 'Etz’nab’',
    kicheName: 'Tijax',
    nagualAnimalTr: 'Obsidyen Ayna & Kılıçbalığı (Yanılsamayı Kesen Şifacı)',
    directionColor: 'Kuzey (Beyaz • Net Hakikat ve Ruhsal Cerrahi)',
    coreGift: 'Sahte bağları ve illüzyonları tek hamlede kesip atan şifacı obsidyen bıçak; kristal berraklığında hakikat.',
    encounterMessage: 'Ayna veya keskin ışık sembolü belirdiğinde Nagual’iniz uyarıyor: "Sana zarar veren alışkanlığı veya yanılsamayı şefkatle ama net biçimde kesip at; şifa netliktedir."',
    shadowTest: 'Sözleriyle istemeden yaralama veya katı siyah-beyaz bakış.'
  },
  {
    yucatecName: 'Kawak',
    kicheName: 'Kawoq',
    nagualAnimalTr: 'Fırtına Kaplumbağası (Şimşek Arınması ve Yuva Şifası)',
    directionColor: 'Batı (Mavi • Kolektif Şifa ve Bereket Yağmuru)',
    coreGift: 'Sıkışmış havayı yıldırım gibi temizleyip toprağa can veren şifa gücü, sıcak yuva koruyuculuğu ve ebelik/rehberlik.',
    encounterMessage: 'Kaplumbağa sembolü veya ani gök gürültüsü/yağmur eşzamanlılığında mesaj şudur: "Krizden korkma; o fırtına havayı temizlemek için geldi, kendi kabuğunun huzurunda merkezde kal."',
    shadowTest: 'Başkalarının dramalarını kendi evine taşıma.'
  },
  {
    yucatecName: 'Ajaw',
    kicheName: 'Ajpu',
    nagualAnimalTr: 'Altın Güneş Şahini (Işık Savaşçısı & Tam Bütünlük)',
    directionColor: 'Güney (Sarı • Merkez Güneş ve Aydınlanma)',
    coreGift: 'Tzolk’in çarkının 20. taç mührü: karanlık sınavları aşmış Güneş kahramanı, berrak niyet ve ruhsal ustalık.',
    encounterMessage: 'Şahin veya tam Güneş halesi işareti belirdiğinde Nagual ikiziniz onaylıyor: "Işığını saklama! Karanlığı korkuyla değil, kendi iç güneşini yakarak dağıtacaksın."',
    shadowTest: 'Sabırsız beklenti veya onaylanma arzusu.'
  }
];

const MAYAN_13_TONES: Record<number, string> = {
  1: '1 (Manyetik Birlik & Başlangıç Tonu)',
  2: '2 (Kutupluluk & Denge Tonu)',
  3: '3 (Ritim & Hareket Tonu)',
  4: '4 (Biçim & Dört Köşe Temel Tonu)',
  5: '5 (Merkez Güçlenme & Işıma Tonu)',
  6: '6 (Organik Akış & Eşitlik Tonu)',
  7: '7 (Mistik Rezonans & Kanal Tonu — Sütun Merkezi)',
  8: '8 (Bütünlük & Uyumlama Tonu)',
  9: '9 (Büyük Niyet & Sabırlı Olgunlaşma Tonu)',
  10: '10 (Tezahür & Somutlaştırma Tonu)',
  11: '11 (Çözülme & Özgürleşme Tonu)',
  12: '12 (Kristal İşbirliği & Anlayış Tonu)',
  13: '13 (Kozmik Yükseliş & Üst Boyut Tonu)'
};

const DIGIT_TO_CLASSICAL_PLANET: Record<number, ClassicalPlanetTR> = {
  1: 'Güneş',
  2: 'Ay',
  3: 'Jüpiter',
  4: 'Satürn', // Klasik 7 gezegen sisteminde yapı/toprak yöneticisi (Vedik Rahu -> Satürn gölgesi)
  5: 'Merkür',
  6: 'Venüs',
  7: 'Ay',     // Klasik sistemde üst sezgi / Ketu-Ay düğümü kanalı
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

  // Lahiri (Chitrapaksha) Ayanamsa: J2000 = 23.853056°, yıllık presesyon = 50.290966"/yıl
  const yearsFromJ2000 =
    (birthLocal.getTime() - Date.UTC(2000, 0, 1, 12, 0, 0)) / (365.25 * 86400 * 1000);
  const ayanamsa = 23.853056 + yearsFromJ2000 * 0.01396971;
  const siderealMoonLon = ((tropicalMoonLon - ayanamsa) % 360 + 360) % 360;

  const nakSpan = 360 / 27; // 13.3333333° (13°20')
  const nakIdx = Math.min(26, Math.max(0, Math.floor(siderealMoonLon / nakSpan)));
  const pada = Math.min(4, Math.max(1, Math.floor((siderealMoonLon % nakSpan) / (nakSpan / 4)) + 1));

  const nak = VEDIC_27_NAKSHATRAS[nakIdx];
  const yoni = VEDIC_14_YONI_ANIMALS[nak.yoniKey];

  return {
    nakshatraNumber: nakIdx + 1,
    nakshatraName: nak.name,
    pada,
    polarity: nak.polarity,
    siderealDegreeFormatted: `${siderealMoonLon.toFixed(1)}° Sidereal`,
    hasExactTime,
    yoni
  };
}

function computeTurkicOngun(year: number, month: number, day: number, birthTime?: string) {
  // 12 Hayvanlı Kadim Türk Takviminde yılbaşı Bahar Ekinoksudur (Yengi Kün / Nevruz ~ 21 Mart)
  const isBeforeEquinox = month < 3 || (month === 3 && day < 21);
  const effectiveTurkicYear = isBeforeEquinox ? year - 1 : year;
  // Doğrulama: 1074 M. -> (1074 - 4) % 12 = 2 -> Bars (Kaşgarlı Mahmud, Dîvânu Lugâti't-Türk)
  const yearIdx = (((effectiveTurkicYear - 4) % 12) + 12) % 12;
  const yearOngun = TURKIC_12_ONGUNS[yearIdx];

  let hourOngun: TurkicOngunEntry | null = null;
  if (birthTime && /^\d{1,2}:\d{2}/.test(birthTime.trim())) {
    const h = parseInt(birthTime.trim().split(':')[0], 10);
    if (!isNaN(h) && h >= 0 && h <= 23) {
      // 23:00-00:59 -> 0 (Sıçgan), 01:00-02:59 -> 1 (Ud), ...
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
  // GMT 584283 Korelasyonu (0.0.0.0.0 = 4 Ajaw; 2012-12-21 = JDN 2456283 = 4 Ajaw)
  const jdn = gregorianToJdn(year, month, day);
  const diff = jdn - 584283;
  const tone = ((((diff + 3) % 13) + 13) % 13) + 1; // 1..13
  const nawalIdx = (((diff + 19) % 20) + 20) % 20;  // 0..19 (19 = Ajaw)
  const nawal = MAYAN_20_NAWALES[nawalIdx];
  const kinNumber = ((((diff + 159) % 260) + 260) % 260) + 1; // 1..260 (4 Ajaw = Kin 260)

  return {
    tone,
    toneLabel: MAYAN_13_TONES[tone] || `${tone}. Galaktik Ton`,
    kinNumber,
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
      traditionBadge: 'Vedik Jyotish • 27 Ay Nakşatrası',
      systemTitle: 'Vedik Yoni (İçgüdü & Ruh Hayvanınız)',
      animalName: vedic.yoni.animalTr,
      secondaryDetail: `${vedic.nakshatraNumber}. Nakşatra: ${vedic.nakshatraName} (${vedic.pada}. Pada • ${vedic.polarity})`,
      cosmicCoordinate: vedic.hasExactTime
        ? `Ay Konumu: ${vedic.siderealDegreeFormatted} (Lahiri)`
        : `Ay Konumu: ${vedic.siderealDegreeFormatted} (12:00 referansı — tam saatle netleşir)`,
      realmOrElement: vedic.yoni.realm,
      color: '#F59E0B',
      coreGift: vedic.yoni.coreGift,
      whenYouEncounterIt: vedic.yoni.encounterMessage,
      shadowTest: vedic.yoni.shadowTest,
      sourceCitation: 'Brihat Parashara Hora Shastra & Muhurta Chintamani — 27 Nakşatra 14 Yoni Sistemi'
    },
    {
      id: 'turkic-ongun',
      traditionBadge: 'Orta Asya Türk Kozmolojisi • 12 Hayvanlı Takvim',
      systemTitle: 'Kadim Türk Ongun / Tös Hayvanınız',
      animalName: `${turkic.yearOngun.modernTrName} (${turkic.yearOngun.oldTurkicName})`,
      secondaryDetail: turkic.hourOngun
        ? `Yıl Ongunu: ${turkic.yearOngun.oldTurkicName} • İlk Nefes Çağ Ongunu: ${turkic.hourOngun.oldTurkicName} (${turkic.hourOngun.hourRange})`
        : `Yıl Ongunu: ${turkic.yearOngun.oldTurkicName} Yılı${turkic.isBeforeEquinox ? ' (21 Mart Nevruz öncesi olduğu için bir önceki Türk takvim yılı)' : ''}`,
      cosmicCoordinate: `${turkic.effectiveTurkicYear} Türk Güneş-Jüpiter Döngüsü`,
      realmOrElement: turkic.yearOngun.shamanicRealm,
      color: '#38BDF8',
      coreGift: turkic.hourOngun
        ? `${turkic.yearOngun.coreGift} Ayrıca doğum saatinizden gelen İçsel Çağ Ongununuz (${turkic.hourOngun.oldTurkicName}): ${turkic.hourOngun.coreGift}`
        : turkic.yearOngun.coreGift,
      whenYouEncounterIt: turkic.yearOngun.encounterMessage,
      shadowTest: turkic.yearOngun.shadowTest,
      sourceCitation: 'Kaşgarlı Mahmud, Dîvânu Lugâti’t-Türk (1074) & Yusuf Has Hâcib, Kutadgu Bilig'
    },
    {
      id: 'mayan-nagual',
      traditionBadge: 'Maya Tzolk’in 260 Günlük Kutsal Takvim',
      systemTitle: 'Maya Nagual / Nawal (Üst Benlik Hayvan İkiziniz)',
      animalName: mayan.nawal.nagualAnimalTr,
      secondaryDetail: `${mayan.tone} ${mayan.nawal.yucatecName} (K’iche’: ${mayan.nawal.kicheName}) • Kin ${mayan.kinNumber}/260`,
      cosmicCoordinate: mayan.toneLabel,
      realmOrElement: mayan.nawal.directionColor,
      color: '#10B981',
      coreGift: mayan.nawal.coreGift,
      whenYouEncounterIt: mayan.nawal.encounterMessage,
      shadowTest: mayan.nawal.shadowTest,
      sourceCitation: 'Popol Vuh & Klasik Maya Tzolk’in Takvimi (Goodman–Martínez–Thompson 584283 Korelasyonu)'
    },
    {
      id: 'hermetic-daimon',
      traditionBadge: 'Hermetik & Neoplatonik Teürji • Synthemata',
      systemTitle: `Kişisel Daimon (${primaryPlanet}) Elçi Hayvanlarınız`,
      animalName: primaryKamea.primaryAnimals,
      secondaryDetail: chaldeanHourPlanet
        ? `İlk Nefes Keldani Nöbetçisi: ${primaryPlanet} • Yaşam Yolu Yöneticisi: ${pathPlanet}`
        : `Doğum Özü Yöneticisi: ${primaryPlanet} • Yaşam Yolu Yöneticisi: ${pathPlanet}`,
      cosmicCoordinate: `${primaryKamea.gridSize} Kamea • ${primaryKamea.hebrewDivineIntelligence}`,
      realmOrElement: primaryKamea.messengerRole,
      color: '#C084FC',
      coreGift: `İamblikhos ve Sühreverdî’nin "Kâmil Doğa / Kişisel Daimon" öğretisine göre ${primaryPlanet} kanalı üzerinden çalışan Üst Benlik rehberiniz, fiziksel dünyada bu hayvan elçileri (Synthemata) üzerinden sizinle temas kurar.`,
      whenYouEncounterIt: primaryKamea.encounterSignMeaning,
      shadowTest: primaryKamea.shadowWarning,
      sourceCitation:
        'İamblikhos, De Mysteriis IX; Gâyetü’l-Hakîm (Picatrix) III.6; Agrippa, De Occulta Philosophia II'
    }
  ];

  const sacredNumberSignatures: AncientHigherSelfReport['sacredNumberSignatures'] = [
    {
      code: `${primaryKamea.rowConstant} • ${primaryKamea.totalSum} (${primaryKamea.cellCount})`,
      label: `${primaryPlanet} Kamea (Vefk) Kutsal Matris Sabiti`,
      originTradition: `İhvân-ı Safâ & Agrippa (${primaryKamea.gridSize} ${primaryKamea.arabicVefkName})`,
      meaningWhenSeen: `Uydurma modern sayı fallarının aksine, ${primaryKamea.rowConstant} ve ${primaryKamea.totalSum} sayıları ${primaryPlanet} gezegeninin yüzyıllardır kullanılan gerçek matematiksel mühür sabitleridir. Plakalarda, belgelerde, kapı/sıra numaralarında veya tutarlarda ${primaryKamea.rowConstant} sayısının karşınıza çıkması, Kişisel Daimon’unuzun (${primaryPlanet}) o anki kararınızı koruma ve hizalama altına aldığının kadim imzasıdır.`
    },
    {
      code: `${pythagoreanEssence.number} (${pythagoreanEssence.greekName})`,
      label: `Pisagorcu Yaşam Yasası: ${pythagoreanEssence.archetypeTitle}`,
      originTradition: 'İamblikhos & Nikomakhos — Theologoumena Arithmeticae',
      meaningWhenSeen: `${pythagoreanEssence.cosmicPrinciple} ${pythagoreanEssence.synchronicityMeaning}`
    },
    {
      code: secondaryKamea
        ? `${secondaryKamea.rowConstant} • ${secondaryKamea.totalSum}`
        : `${birthDaySingle} • ${chaldeanCompoundNum}`,
      label: secondaryKamea
        ? `${pathPlanet} Kader Yolu Kamea Sabiti`
        : `Vedik Mulank (${birthDaySingle}) & Kalde İsim Bileşiği (${chaldeanCompoundNum})`,
      originTradition: secondaryKamea
        ? `Agrippa Kitap II (${secondaryKamea.gridSize} ${pathPlanet} Karesi)`
        : 'Vedik Ank Jyotish & Babil/Kalde Ses Tablosu',
      meaningWhenSeen: secondaryKamea
        ? `Yaşam yolu gezegeniniz ${pathPlanet}’in kutsal satır toplamı olan ${secondaryKamea.rowConstant} sayısı belirdiğinde; günlük telaştan çıkıp ana yaşam misyonunuza dönmeniz hatırlatılır.`
        : `Doğum gününüzün Vedik Ruh sayısı (${birthDaySingle}) ile Kalde bileşik mührünüz (${chaldeanCompoundNum}) yan yana veya tekrarlı belirdiğinde, içsel niyetinizle dışsal kader akışınızın eşzamanlı (Jungcu Synchronicity) kilitlendiğini gösterir.`
    }
  ];

  return {
    higherSelfIdentity: {
      primaryPlanet,
      pathPlanet,
      daimonTitle: `${primaryPlanet} Daimon’u & ${vedic.yoni.animalTr.split(' (')[0]} – ${mayan.nawal.yucatecName} Mührü`,
      philosophicalSummary:
        'Avesta’da "Fravaşi", Platon ve İamblikhos’ta "Oikeios Daimon", Sühreverdî ve Hermetik metinlerde "Tabâ’at-ı Tâmme (Kâmil Doğa)" olarak anılan Üst Benliğiniz; insan diliyle değil, kozmik sempati (Sympatheia) yasası gereği kendi gezegen matrisinizin (Kamea) kutsal sayıları ve doğum anınıza mühürlü kutsal hayvan elçileri (Synthemata) üzerinden sizinle konuşur.'
    },
    primaryKamea,
    secondaryKamea,
    pythagoreanEssence,
    sacredNumberSignatures,
    powerAnimals
  };
}

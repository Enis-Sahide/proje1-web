export interface AncientBreathGuide {
  origin: string;
  postureAndMudra: string;
  steps: string[];
  durationTip: string;
  caution: string;
}

export const ANCIENT_BREATH_GUIDES: Record<string, AncientBreathGuide> = {
  nadishodhan: {
    origin:
      'Hatha Yoga Pradipika (2. Bölüm) & Gheranda Samhita. Sol kanal (İda • Ay • Dişil/Sakinleştirici) ile sağ kanalı (Pingala • Güneş • Eril/Canlandırıcı) eşitleyerek 72.000 enerji hattını (nadi) temizler.',
    postureAndMudra:
      'Dik oturun. Sağ elinizle "Vishnu Mudra" yapın: İşaret ve orta parmağınızı avuç içine bükün (veya iki kaş arasına hafifçe koyun). Sağ başparmağınız sağ burun deliğini, sağ yüzük parmağınız ise sol burun deliğini kapatmak için kullanılır. Sol eliniz diz üzerinde avuç yukarı açık kalır.',
    steps: [
      '1. Sağ burun deliğini başparmağınızla nazikçe kapatın ve SOL burun deliğinden 4 saniye çiçek koklar gibi sessizce nefes alın.',
      '2. Sol deliği yüzük parmağınızla kapatıp başparmağınızı kaldırın; SAĞ burun deliğinden 6 saniye boyunca yavaşça verin.',
      '3. El pozisyonunu bozmadan hemen açık olan SAĞ delikten 4 saniye nefes alın.',
      '4. Sağ deliği başparmakla kapatıp SOL delikten 6 saniye boyunca verin. (Bu 4 adım 1 tam turdur.)',
    ],
    durationTip: 'Sabah veya meditasyon öncesi 9 ila 12 tam tur (yaklaşık 3–4 dakika) idealdir.',
    caution:
      'Grip veya ciddi burun tıkanıklığı varsa zorlamayın. Nefes sesi duyulmayacak kadar yumuşak ve pürüzsüz olmalıdır.',
  },
  '448': {
    origin:
      'Yogik Langhana (Yatıştırıcı) Rechaka Pranayama geleneği. Nefes verme süresini (8 sn) alma süresinin (4 sn) iki katına çıkarmak beyin sapındaki Vagus sinirini doğrudan uyararak "savaş ya da kaç" stresini kapatır.',
    postureAndMudra:
      'Sandalyede ayak tabanları yere düz basarak veya bağdaş kurarak omurganız dik oturun; omuzlarınızı ve çenenizi serbest bırakın.',
    steps: [
      '1. Burnunuzdan karnınızı (diyaframınızı) yumuşakça şişirerek 4 saniye nefes alın.',
      '2. Boğazınızı veya boynunuzu kasmadan nefesi içeride 4 saniye dinginlikle tutun.',
      '3. Dudaklarınızı çok hafif aralayarak veya burnunuzdan 8 saniye boyunca ince bir iplik gibi kesintisiz ve yavaşça boşaltın.',
    ],
    durationTip: 'Gün içi gerginlikte 6–10 tur (yaklaşık 2–3 dakika) sinir sistemini dengelemek için yeterlidir.',
    caution:
      '8 saniyelik verişte son saniyelerde nefesiniz yetmiyorsa ilk saniyelerde havayı çok hızlı kaçırmamaya dikkat edin.',
  },
  '478': {
    origin:
      'Kadim Pranayama Kumbhaka (Nefes Tutma) oranlarından uyarlanan derin sinir sistemi mührü. Uykuya geçişi hızlandırır ve çarpıntı/kaygı dalgasını hızla düşürür.',
    postureAndMudra:
      'Oturarak veya uykuya geçecekseniz sırtüstü uzanarak uygulayın. Çalışma boyunca DİLİNİZİN UCUNU üst ön dişlerinizin hemen arkasındaki damağa hafifçe değdirin.',
    steps: [
      '1. Başlamadan önce akciğerlerinizdeki tüm havayı ağzınızdan tamamen boşaltın.',
      '2. Ağzınızı kapatıp burnunuzdan sessizce 4 saniye diyafram nefesi alın.',
      '3. Nefesinizi 7 saniye boyunca içeride sakin şekilde tutun (oksijenin dokulara tam geçiş süresi).',
      '4. Diliniz damakta kalmaya devam ederken, havayı dilinizin iki yanından geçirip ağzınızdan duyulabilir bir "hıııış" sesiyle 8 saniyede tamamen verin.',
    ],
    durationTip: 'İlk bir ay boyunca tek oturuşta 4 tam turu geçmeyin; beden alıştıkça 8 tura çıkabilirsiniz.',
    caution:
      'Kandaki karbondioksit dengesini hızla değiştirdiği için ilk birkaç turda tatlı bir baş dönmesi yapabilir; ayakta uygulamayın.',
  },
  box: {
    origin:
      'Klasik Yoga "Chaturanga Sama Vritti" (4 Eşit Köşeli Kumbhaka: Puraka • Antara Kumbhaka • Rechaka • Bahya Kumbhaka). Hem zihni keskinleştirir hem de duygusal dalgalanmayı sıfırlar.',
    postureAndMudra:
      'Omurga dik, çene yere paralel, eller dizlerin üzerinde rahat. Zihninizde her 4 saniyede bir karenin bir kenarını çizdiğinizi hayal edin.',
    steps: [
      '1. Karenin sol kenarı yukarı: Burnunuzdan 4 saniye eşit hızda nefes alın.',
      '2. Üst kenar: Akciğerler doluyken omuzları kaldırmadan 4 saniye tutun.',
      '3. Sağ kenar aşağı: Burnunuzdan 4 saniyede tüm havayı sakin şekilde boşaltın.',
      '4. Alt kenar: Akciğerler boşken yeni nefes için acele etmeden 4 saniye huzurla bekleyin.',
    ],
    durationTip: 'Sınav, önemli görüşme veya odak gerektiren çalışmalar öncesi 5–8 tur (2–3 dakika) önerilir.',
    caution:
      'Hamileler veya tansiyon düşüklüğü yaşayanlar 4. aşamadaki "boş bekleme" kısmında zorlanırsa beklemeyi atlayıp Sama Vritti (6-6) tekniğini seçmelidir.',
  },
  ujjayi: {
    origin:
      'Hatha Yoga Pradipika (2:59–65) — "Bhastrika Pranayama" (Demirci Körüğü / Ateş Nefesi). Göbek merkezindeki yaşam ateşini (Agni) harlar, lenf akışını hızlandırır ve zihinsel uyuşukluğu anında açar.',
    postureAndMudra:
      'Mutlaka dik oturun, ellerinizi dizlerinize koyun. Göğüs kafesiniz ve omuzlarınız neredeyse hiç oynamamalı; yalnızca göbek bölgeniz bir körük gibi ileri-geri çalışmalıdır.',
    steps: [
      '1. Burnunuzdan karnınızı dışarı doğru şişirerek 2 saniye güçlü ve canlı nefes alın.',
      '2. Beklemeden karın kaslarınızı omurgaya doğru güçlüce içeri çekerek havayı burnunuzdan 2 saniyede dışarı pompalayın.',
      '3. Ritmik olarak 10–15 tur tamamladıktan sonra durdurun, gözleriniz kapalı halde 30–60 saniye doğal nefesinizi ve avuçlarınızdaki enerji karıncalanmasını izleyin.',
    ],
    durationTip: 'Sabahları aç karnına 10–15 nefeslik 1 ila 3 set yeterlidir; gece yatmadan önce yapılmaz (uyku açar).',
    caution:
      'Hamileler, yüksek tansiyon, kalp hastalığı, fıtık, mide ülseri, göz tansiyonu veya epilepsisi olanlar UYGULAMAMALIDIR. Baş dönmesi hissederseniz anında durup doğal nefese dönün.',
  },
  relax: {
    origin:
      'Yogik yavaş boşaltım ve solunum yolu pozitif basınç (Pursed-Lip) tekniği. Hava yollarını açık tutar, göğüs sıkışmasını çözer ve akut kaygıyı yatıştırır.',
    postureAndMudra:
      'Oturarak veya hafif arkaya yaslanarak omuzlarınızı kulaklarınızdan aşağı bırakın; bir elinizi karnınızın üzerine koyarak diyafram hareketini hissedin.',
    steps: [
      '1. Ağzınız kapalı, burnunuzdan çiçek koklar gibi 4 saniye derin diyafram nefesi alın.',
      '2. Nefesi kasmadan 4 saniye yumuşakça tutun.',
      '3. Dudaklarınızı 20 cm ötedeki bir mum alevini söndürmeden hafifçe titretecekmiş gibi büzün ve havayı 6 saniye boyunca yavaşça üfleyerek bırakın.',
      '4. Yeni nefese geçmeden önce 2 saniye doğal dinginlikte dinlenin.',
    ],
    durationTip: 'Stres ve panik anlarında 5–10 tur uygulandığında kalp atış hızını belirgin biçimde düşürür.',
    caution:
      'Üflerken yanaklarınızı aşırı şişirmeyin veya havayı zorla itmeyin; dudak aralığından kendiliğinden süzülmesine izin verin.',
  },
  bhramari: {
    origin:
      'Hatha Yoga Pradipika (2:68) — "Bhramari Pranayama" (Siyah Hint Arısı Nefesi). Kafatasında oluşan akustik titreşim sinüslerde nitrik oksit üretimini katlar, epifiz bezini uyarır ve iç konuşmayı susturur.',
    postureAndMudra:
      'Dik oturun. Başparmaklarınızla kulak önündeki küçük kıkırdağı (tragus) nazikçe bastırıp dış sesleri kapatın; diğer parmaklarınız kapalı gözlerinizin üzerinde hafifçe dinlensin (Shanmukhi Mudra). Dil ucu üst damakta, üst ve alt dişler birbirine değmeden hafif aralık olsun.',
    steps: [
      '1. Her iki burun deliğinden 4 saniye derin ve sakin nefes alın.',
      '2. Ağzınız kapalı kalırken geniz ve burun boşluğunuzda tatlı bir arı vızıltısı gibi kesintisiz "Mmmmmmm..." sesi çıkararak 8 saniye boyunca verin.',
      '3. Ses titreşiminin beyninizin ortasında, alnınızda ve kalbinizde yarattığı mikro masajı hissedin.',
    ],
    durationTip: 'Gece yatmadan veya derin meditasyon öncesi 7 ila 11 tur harika sonuç verir.',
    caution:
      'Yatarak yapılmaz; mutlaka dik oturarak uygulayın. Akut kulak iltihabı varsa kulak kıkırdağına bastırmadan yalnızca gözler kapalı mırıldanın.',
  },
  sama: {
    origin:
      'Patanjali Yoga Sutraları — "Sama Vritti" (Eşit Dalga Nefesi) ve modern nörokardiyolojideki 0.1 Hz Kalp-Beyin Koheransı (dakikada 5 tam nefes).',
    postureAndMudra:
      'Dik ve rahat oturun. Sağ elinizi kalp merkezinizin (göğüs ortası) üzerine koyun, dilinizin ucunu üst damağa hafifçe değdirin.',
    steps: [
      '1. Burnunuzdan 6 saniye boyunca kesintisiz, eşit hızda nefes alın.',
      '2. Zirvede hiç tutmadan, bir sarkaç gibi yumuşakça dönüş yaparak burnunuzdan 6 saniye boyunca aynı hızda verin.',
      '3. Nefes kalbinizden girip kalbinizden çıkıyormuş gibi hayal edin ve kalbinizde sakin bir şükür duygusu tutun.',
    ],
    durationTip: 'En az 3–5 dakika (15–25 tur) sürdürüldüğünde sağ-sol beyin lobları ve kalp ritim değişkenliği (HRV) tam uyuma girer.',
    caution:
      'Hiçbir nefes tutma içermediği için her yaş ve seviyede günün her saati güvenle uygulanabilir.',
  },
  tummo: {
    origin:
      'Tibet Vajrayana "gtum-mo" (İçsel Ateş) öğretisinin Kalfa seviyesi temel günlük hazırlık formu. (15 körük + 45 sn Vazo Nefesli tam laboratuvar için Kadim Uygulamalar → Tummo ekranını kullanabilirsiniz.)',
    postureAndMudra:
      'Omurga dik, omuzlar geride, eller dizlerin üzerinde. Odak noktanız göbek deliğinin 4 parmak altındaki ısı merkezidir (Alt Dantian).',
    steps: [
      '1. Burnunuzdan karnınızın alt kısmına doğru 4 saniye derin nefes alın.',
      '2. Nefesi 4 saniye içeride tutarken pelvik taban kaslarınızı yukarı çekin (Mula Bandha / Kök Kilidi) ve göbek altınızda kor bir ateş küresinin parladığını imgeleyin.',
      '3. Kök kilidini yumuşakça gevşetin; 8 saniye boyunca burnunuzdan yavaşça nefes verirken bu sıcak altın ışığın tüm damarlarınıza yayıldığını hissedin.',
    ],
    durationTip: 'Soğuk havalarda, düşük enerjide veya sabah pratiklerinde 7–10 tur önerilir.',
    caution:
      'Hamileler, yüksek tansiyon veya kalp-damar rahatsızlığı olanlar nefes tutma ve pelvik sıkıştırma uygulamamalıdır.',
  },
};

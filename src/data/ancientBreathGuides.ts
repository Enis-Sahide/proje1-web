export interface AncientBreathGuide {
  origin: string;
  postureAndMudra: string;
  steps: string[];
  durationTip: string;
  caution: string;
}

export const ANCIENT_BREATH_GUIDES: Record<string, AncientBreathGuide> = {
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
  relax: {
    origin:
      'Yogik yavaş boşaltım ve solunum yolu pozitif basınç (Pursed-Lip) tekniği. Hava yollarını açık tutar, göğüs sıkışmasını çözer ve akut kaygıyı yatıştırır.',
    postureAndMudra:
      'Oturarak veya hafif arkaya yaslanarak omuzlarınızı kulaklarınızdan aşağı bırakın; bir elinizi karnınızın üzerine koyarak diyafram hareketini hissedin.',
    steps: [
      '1. Ağzınız kapalı, burnunuzdan 4 saniye derin diyafram nefesi alın.',
      '2. Nefesi kasmadan 4 saniye yumuşakça tutun.',
      '3. Dudaklarınızı 20 cm ötedeki bir mum alevini söndürmeden hafifçe titretecekmiş gibi büzün ve havayı 6 saniye boyunca yavaşça üfleyerek bırakın.',
      '4. Yeni nefese geçmeden önce 2 saniye doğal dinginlikte dinlenin.',
    ],
    durationTip: 'Stres ve panik anlarında 5–10 tur uygulandığında kalp atış hızını belirgin biçimde düşürür.',
    caution:
      'Üflerken yanaklarınızı aşırı şişirmeyin veya havayı zorla itmeyin; dudak aralığından kendiliğinden süzülmesine izin verin.',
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
  ujjayi_ocean: {
    origin:
      'Hatha Yoga Pradipika (2:51–53) — "Ujjayi Pranayama" (Muzaffer / Okyanus Nefesi). Boğaz kapısının hafif daraltılmasıyla oluşan akustik sürtünme tiroid-boğaz çakrasını (5. Katman) ve şahdamarı üzerindeki Vagus reseptörlerini dengeler.',
    postureAndMudra:
      'Dik oturun, çenenizi çok hafif içeri alın, elleriniz Gyan Mudra (başparmak + işaret parmağı birleşik) halinde dizlerde olsun.',
    steps: [
      '1. Önce mantığını hissetmek için ağzınızı açıp bir gözlük camını buğulandırır gibi boğazınızdan "Haaaa" fısıltısı çıkarın; boğazınızın arkasındaki o hafif daralmayı fark edin.',
      '2. Şimdi ağzınızı kapatın ama boğazınızdaki o hafif daralmayı koruyarak burnunuzdan 5 saniye boyunca derin nefes alın (kıyıya vuran yumuşak bir deniz dalgası sesi çıkmalıdır).',
      '3. Aynı boğaz fısıltısını koruyarak burnunuzdan 5 saniye boyunca pürüzsüzce nefes verin.',
    ],
    durationTip: '10–15 tur (yaklaşık 2–3 dakika) zihni meditasyon ve çakra çalışmalarına mükemmel şekilde kilitler.',
    caution:
      'Boğazınızı aşırı sıkarak sert horlama sesi çıkarmayın; ses yalnızca sizin duyabileceğiniz kadar ipeksi bir okyanus fısıltısı olmalıdır.',
  },
  nadishodhan: {
    origin:
      'Hatha Yoga Pradipika (2. Bölüm, 7–10) & Gheranda Samhita. Sol kanal (İda • Ay • Dişil/Sakinleştirici) ile sağ kanalı (Pingala • Güneş • Eril/Canlandırıcı) eşitleyerek 72.000 enerji hattını (nadi) temizler.',
    postureAndMudra:
      'Dik oturun. Sağ elinizle "Vishnu Mudra" yapın: İşaret ve orta parmağınızı avuç içine bükün (veya iki kaş arasına hafifçe koyun). Sağ başparmağınız sağ burun deliğini, sağ yüzük parmağınız ise sol burun deliğini kapatmak için kullanılır. Sol eliniz diz üzerinde avuç yukarı açık kalır.',
    steps: [
      '1. Sağ burun deliğini başparmağınızla nazikçe kapatın ve SOL burun deliğinden 4 saniye tüyü bile kıpırdatmayacak kadar sessizce nefes alın.',
      '2. Sol deliği yüzük parmağınızla kapatıp başparmağınızı kaldırın; SAĞ burun deliğinden 6 saniye boyunca yavaşça verin.',
      '3. El pozisyonunu bozmadan hemen açık olan SAĞ delikten 4 saniye nefes alın.',
      '4. Sağ deliği başparmakla kapatıp SOL delikten 6 saniye boyunca verin. (Bu 4 adım 1 tam turdur.)',
    ],
    durationTip: 'İleri enerji çalışmalarından önce 9 ila 12 tam tur (yaklaşık 3–4 dakika) zorunlu kanal hazırlığıdır.',
    caution:
      'Grip veya ciddi burun tıkanıklığı varsa zorlamayın. Nefes sesi duyulmayacak kadar yumuşak ve pürüzsüz olmalıdır.',
  },
  sitali: {
    origin:
      'Hatha Yoga Pradipika (2:57–58) — "Sitali / Sitkari Pranayama" (Serinletici Ay İksiri Nefesi). Kadim metinlerde aşırı içsel harareti, öfkeyi (karaciğer/safra ateşini), açlık-susuzluk stresini ve enerji yükselmesi yanmasını yatıştıran baş panzehirdir.',
    postureAndMudra:
      'Dik oturun. Dilinizi dudaklarınızın arasından hafifçe çıkarıp iki yanını yukarı kıvırarak bir "oluk / pipet" yapın. (Genetik olarak diliniz oluk şeklinde kıvrılmıyorsa dişlerinizi hafifçe birleştirip dudaklarınızı aralayarak "Sitkari" tutuşu yapın; etkisi birebir aynıdır.)',
    steps: [
      '1. Islak dil oluğunuzdan (veya dişlerinizin arasından) serin bir rüzgar çeker gibi 5 saniye boyunca ağızdan nefes alın; dilinizdeki ve boğazınızdaki serinliği hissedin.',
      '2. Dilinizi içeri çekip ucunu üst damağa değdirin, ağzınızı kapatın ve serin prana iksirini 2 saniye tutun.',
      '3. Her iki burun deliğinizden 7 saniye boyunca sakin ve uzun şekilde nefes verin.',
    ],
    durationTip: 'Sıcak havalarda, öfke/gerginlik anlarında veya ateşli pratiklerden sonra 9–12 tur uygulayın.',
    caution:
      'Çok soğuk/kirli dış ortam havasında, akut astım/bronşit krizinde veya kronik düşük tansiyonda uygulanmamalıdır.',
  },
  bhramari: {
    origin:
      'Hatha Yoga Pradipika (2:68) — "Bhramari Pranayama" (Siyah Hint Arısı Nefesi). Kafatasında oluşan akustik titreşim sinüslerde nitrik oksit üretimini katlar, epifiz bezini uyarır ve iç konuşmayı susturur.',
    postureAndMudra:
      'Dik oturun. Başparmaklarınızla kulak önündeki küçük kıkırdağı (tragus) nazikçe bastırıp dış sesleri kapatın; diğer parmaklarınız kapalı gözlerinizin üzerinde hafifçe dinlensin (Shanmukhi Mudra). Dil ucu üst damakta, üst ve alt dişler birbirine değmeden hafif aralık olsun.',
    steps: [
      '1. Her iki burun deliğinden 4 saniye derin ve sakin nefes alın.',
      '2. Ağzınız kapalı kalırken geniz ve burun boşluğunuzda tatlı bir arı vızıltısı gibi kesintisiz "Mmmmmmm..." sesi çıkararak 8 saniye boyunca verin.',
      '3. Ses titreşiminin beyninizin ortasında (epifiz merkezinde), alnınızda ve kalbinizde yarattığı mikro masajı hissedin.',
    ],
    durationTip: 'Gece yatmadan veya derin meditasyon öncesi 7 ila 11 tur harika sonuç verir.',
    caution:
      'Yatarak yapılmaz; mutlaka dik oturarak uygulayın. Akut kulak iltihabı varsa kulak kıkırdağına bastırmadan yalnızca gözler kapalı mırıldanın.',
  },
  surya_bhedana: {
    origin:
      'Hatha Yoga Pradipika (2:48–50) — "Surya Bhedana Kumbhaka" (Güneş Delici Kanal Nefesi). Sağ burun kanalını (Pingala / Güneş / Sempatik Yaşam Gücü) seçici olarak ateşleyerek uyuşukluğu, zihinsel sisi, üşümeyi ve erteleme ataletini deler.',
    postureAndMudra:
      'Dik oturun, sağ elinizle Vishnu Mudra yapın (başparmak sağ delikte, yüzük parmağı sol delikte). Nadi Shodhana’dan farkı: Nefes HER TURDA SADECE SAĞDAN alınır ve SADECE SOLDAN verilir!',
    steps: [
      '1. Sol burun deliğinizi yüzük parmağınızla kapatın ve yalnızca SAĞ (Güneş) delikten 4 saniye derin nefes alın.',
      '2. Her iki burun deliğini kapatıp çenenizi hafifçe eğin ve güneş enerjisini 4 saniye içeride tutun.',
      '3. Sağ deliği kapalı tutarak yalnızca SOL (Ay) delikten 6 saniye boyunca yavaşça boşaltın.',
      '4. Tekrar solu kapatıp yine SAĞDAN alarak yeni tura başlayın.',
    ],
    durationTip: 'Sabah veya öğle saatlerinde düşük enerjide 7–10 tur önerilir; gece geç saatte yapılmaz (uyku kaçırır).',
    caution:
      'Yüksek tansiyon, ateşli hastalık, kalp ritim bozukluğu veya aşırı öfke/anksiyete anında uygulanmamalıdır (böyle anlarda Sitali veya Nadi Shodhana seçin).',
  },
  bhastrika: {
    origin:
      'Hatha Yoga Pradipika (2:59–65) — "Bhastrika Pranayama" (Demirci Körüğü / Ateş Nefesi). Göbek merkezindeki yaşam ateşini (Agni) harlar, Tummo çalışmasına zemin hazırlar ve merkez kanalın girişindeki düğümleri çözer.',
    postureAndMudra:
      'Mutlaka dik oturun, ellerinizi dizlerinize koyun. Göğüs kafesiniz ve omuzlarınız sabit kalmalı; yalnızca göbek bölgeniz bir demirci körüğü gibi güçlüce ileri-geri çalışmalıdır.',
    steps: [
      '1. Burnunuzdan karnınızı dışarı doğru şişirerek 2 saniye güçlü ve canlı nefes alın.',
      '2. Beklemeden karın kaslarınızı omurgaya doğru güçlüce içeri çekerek havayı burnunuzdan 2 saniyede dışarı pompalayın.',
      '3. Ritmik olarak 10–15 tur tamamladıktan sonra durdurun, gözleriniz kapalı halde 30–60 saniye doğal nefesinizi ve omurganızdaki sıcaklık yükselişini izleyin.',
    ],
    durationTip: 'Sabahları aç karnına 10–15 nefeslik 1 ila 3 set yeterlidir; Tummo laboratuvarı öncesi mükemmel bir ısınmadır.',
    caution:
      'Hamileler, yüksek tansiyon, kalp hastalığı, fıtık, mide ülseri, göz tansiyonu veya epilepsisi olanlar UYGULAMAMALIDIR. Baş dönmesi hissederseniz anında durup doğal nefese dönün.',
  },
  cift_ic_cekis: {
    origin:
      'İnsan solunum sisteminin doğuştan gelen alveol açma refleksi ("Fizyolojik İç Çekiş / Prana Kurtarma Nefesi"). Stres altında büzüşen mikroskobik akciğer keseciklerini (alveolleri) çift alışla yeniden şişirir ve uzun verişle fazla karbondioksiti atarak otonom sinir sistemini 30 saniyede sıfırlar.',
    postureAndMudra:
      'Oturarak, ayakta veya uzanarak her konumda uygulanabilir. Omuzlarınızı gevşetin; ilk nefesi diyaframa, ikinci kısa ek nefesi göğüs üstüne çekin.',
    steps: [
      '1. Burnunuzdan 3 saniye boyunca akciğerlerinizin %80’ini dolduracak şekilde derin bir nefes alın.',
      '2. Nefesi hiç vermeden, hemen üstüne burnunuzdan 1 saniyelik ikinci kısa ve keskin bir "tepe nefesi" daha ekleyip akciğerleri tam kapasite açın.',
      '3. Dudaklarınızı hafifçe aralayarak ağzınızdan rahatlatıcı, uzun bir iç çekişle 7 saniye boyunca tüm havayı sonuna kadar boşaltın.',
    ],
    durationTip: 'Akut kaygı, çarpıntı veya zihinsel bunalma anında yalnızca 3 ila 5 tekrar bile kalp ritmini anında düşürür.',
    caution:
      'Hiçbir nefes tutma içermediği için tamamen güvenlidir; arka arkaya 10 turdan fazla hızlı yapmak yerine 3–5 sakin tur halinde uygulayın.',
  },
  kapalabhati: {
    origin:
      'Hatha Yoga Pradipika (2:35) & Gheranda Samhita — "Kapalabhati" (Kapala: Kafatası, Bhati: Parlayan/Aydınlanan). 6 büyük yogik arınma tekniğinden (Shatkarma) biridir; ön beyin loblarındaki uyuşukluğu ve sinüs kanallarını temizler.',
    postureAndMudra:
      'Omurga dimdik oturun, eller dizlerde Gyan Mudra’da olsun. Bhastrika’dan temel farkı: Kapalabhati’de YALNIZCA nefes veriş aktiftir; nefes alış %100 pasif ve kendiliğinden gerçekleşir!',
    steps: [
      '1. Göğüs ve omuzlar tamamen sabit kalırken, alt karnınızı omurgaya doğru keskin bir darbeyle içeri çekerek havayı burnunuzdan 1 saniyede "Hıf!" gibi dışarı atın.',
      '2. Hemen ardından karın kaslarınızı tamamen serbest bırakın; akciğerleriniz vakum etkisiyle 2 saniye içinde kendiliğinden sessizce dolacaktır (zorla hava çekmeyin).',
      '3. 20 ila 30 ritmik pompa tamamladığınızda durun ve gözler kapalı 30 saniye alnınızdaki berraklığı ve sessizliği izleyin.',
    ],
    durationTip: 'Sabahları aç karnına veya zihin sisi çöktüğünde 20–30 pompalık 2 set idealdir.',
    caution:
      'Hamilelik, regl dönemi ilk günleri, yüksek tansiyon, kalp rahatsızlığı, karın fıtığı, ülser, glokom veya epilepsi durumunda UYGULANMAMALIDIR.',
  },
  chandra_bhedana: {
    origin:
      'Hatha Yoga Pradipika & Swara Yoga — "Chandra Bhedana Kumbhaka" (Ay Delici Kanal Nefesi). Surya Bhedana’nın dişil/serinletici ikiz kutbudur; sol burun kanalını (İda Nadi • Ay • Parasempatik Yin İksiri) seçici olarak açar.',
    postureAndMudra:
      'Dik oturun, sağ elinizle Vishnu Mudra yapın (başparmak sağ delikte, yüzük parmağı sol delikte). Kural: Her turda nefes YALNIZCA SOLDAN alınır ve YALNIZCA SAĞDAN verilir!',
    steps: [
      '1. Sağ burun deliğinizi başparmağınızla kapatın ve yalnızca SOL (Ay / İda) delikten 4 saniye serin, sessiz bir nefes alın.',
      '2. Her iki deliği nazikçe kapatıp ay serinliğini 4 saniye içeride dinginlikle tutun.',
      '3. Sol deliği kapalı tutarak yalnızca SAĞ (Güneş) delikten 6 saniye boyunca içsel harareti dışarı boşaltın.',
      '4. Tekrar sağı kapatıp yine SOLDAN alarak yeni tura geçin.',
    ],
    durationTip: 'Tummo/Bhastrika gibi ateş çalışmalarından sonra aşırı ısınmayı dengelemek veya gece uykusuzlukta 7–12 tur mükemmeldir.',
    caution:
      'Aşırı düşük tansiyon, ağır depresif uyuşukluk, üşüme veya soğuk algınlığı/balgam tıkanıklığı varken uygulanmamalıdır (o durumlarda Surya Bhedana seçilir).',
  },
  taoist_ters_nefes: {
    origin:
      'Taoist Nei Kung & Dantian İç Simyası — "Ni Huxi" (Ters / Embriyonik Doğum Öncesi Nefes). Normal diyafram nefesinin tersine çalışarak dağılan yaşam enerjisini (Qi) göbek altındaki Alt Dantian kazanına presler ve bedenin etrafında koruyucu Wei Qi (aura kalkanı) örer.',
    postureAndMudra:
      'Dik oturun veya At Duruşunda (Zhan Zhuang) durun. Dilinizin ucu üst damakta olsun; ellerinizi göbek deliğinizin 3 parmak altındaki Alt Dantian üzerinde üst üste koyabilirsiniz.',
    steps: [
      '1. Burnunuzdan 5 saniye nefes ALIRKEN diyafram aşağı inerken alt karnınızı hafifçe (%30–40 tonusla) içeri-yukarı çekin ve pelvik tabanı (Huiyin) nazikçe vakumlayın; enerjinin göbek altındaki bir enerji topuna sıkıştığını hissedin.',
      '2. Nefesi kasmadan 3 saniye boyunca bu sıkışmış sıcak Dantian küresinde tutun.',
      '3. Burnunuzdan 6 saniye nefes VERİRKEN alt karnınızı yumuşakça dışarı doğru genişletin ve sıkışan enerjinin kemiklerinizden cildinizin dışına doğru koruyucu altın bir kalkan (Wei Qi) olarak yayıldığını imgeleyin.',
    ],
    durationTip: 'Mikrokozmik Yörünge veya Kemik İliği Nefesi öncesi 9–12 tur uygulandığında içsel pil hızla şarj olur.',
    caution:
      'Yemekten hemen sonra dolu mideyle yapılmaz. Karın vakumu yumuşak ve elastik olmalıdır; yüzünüzü kızartacak şekilde sert ıkınma yapmayın. Hamilelik, yüksek tansiyon ve fıtıkta uygulanmaz.',
  },
  tsa_lung_9: {
    origin:
      'Tibet Vajrayana & Bön Geleneği — "Lung Ro Salwa" (9 Arındırıcı Nefes / Bayat Psişik Rüzgarları Atma). Kadim Tibet manastırlarında Tummo (İçsel Ateş) çalışmasına başlamadan önce 3 ana kanalı (Roma, Kyangma, Uma) açmak için zorunlu ön arınmadır.',
    postureAndMudra:
      'Bağdaş kurarak veya dik oturarak omurgayı ok gibi doğrultun. Sağ ve sol burun deliklerini sırayla kapatmak için yüzük parmağınızı kullanın.',
    steps: [
      '1. İlk 3 Nefes (Eril/Öfke Kanalı Arınması): Sol deliği kapatıp SAĞDAN 4 sn saf beyaz ışık alın, 2 sn tutun; sağı kapatıp SOLDAN 6 sn duman renginde bastırılmış öfke ve nefreti sonuna kadar üfleyerek atın (3 kez).',
      '2. İkinci 3 Nefes (Dişil/Bağımlılık Kanalı Arınması): Sağ deliği kapatıp SOLDAN 4 sn saf ışık alın, 2 sn tutun; solu kapatıp SAĞDAN 6 sn kızıl duman halinde takıntı, arzu ve kaygıyı dışarı atın (3 kez).',
      '3. Son 3 Nefes (Merkez/Cehalet Kanalı Arınması): Eller dizlerde, HER İKİ DELİKTEN 4 sn ışığı merkez kanala çekin, 2 sn tutun ve her iki delikten 6 sn koyu sis halindeki zihin bulanıklığını tamamen boşaltın (3 kez = toplam 9 nefes).',
    ],
    durationTip: 'Her enerji veya meditasyon seansının başında tam 9 nefeslik (3+3+3) tek bir seri halinde uygulanır.',
    caution:
      'Son saniyede bayat havayı boşaltırken zorlanmadan ama kararlı şekilde akciğer diplerini temizleyin; baş dönmesi olursa daha yumuşak ritme geçin.',
  },
  kriya_sushumna: {
    origin:
      'Mahavatar Babaji & Lahiri Mahasaya — "Kriya Kundalini Pranayama" (Omurga Merkez Kanalı Manyetik Nefesi, Bhagavad Gita 4:29). Mikrokozmik Yörünge dış meridyen halkasını çalıştırırken, Kriya Nefesi doğrudan omurganın en içindeki kutsal Sushumna kanalını mıknatıslandırır.',
    postureAndMudra:
      'Omurga tamamen dik, çene yere paralel, gözler kapalı ve bakış hafifçe iki kaş arasındaki ruhsal göze (Kutastha / Ajna) yönelmiş olsun; dil ucu üst damakta dinlenir.',
    steps: [
      '1. Çok ince bir Ujjayi boğaz fısıltısıyla burnunuzdan 6 saniye nefes alırken, dikkatinizi kuyruk sokumundan (Muladhara) başlatıp omurganın tam ortasındaki içi boş ışık tüpünden yukarıya (Sakral → Göbek → Kalp → Boğaz → Medulla & Epifiz) serin bir akım halinde çekin.',
      '2. Nefesi ve bilincinizi iki kaşın gerisindeki Kristal Merkezde (Ajna / Epifiz) kasmadan 2 saniye dinlendirin.',
      '3. Aynı yumuşak Ujjayi fısıltısıyla 6 saniye nefes verirken, ılık ve şifalı ışık akımını omurga tüpünün içinden yukarıdan aşağıya tüm çakraları yıkayarak tekrar kök çakraya indirin.',
    ],
    durationTip: 'Sabah ve akşam 12 ila 24 omurga turu (yaklaşık 3–6 dakika) Usta seviyesindeki Epifiz Pompası ve Merkaba’ya en güçlü köprüyü kurar.',
    caution:
      'Fiziksel zorlama veya sert nefes tutma yoktur; omurgada aşırı ısınma hissederseniz bitişte birkaç tur Sitali veya Chandra Bhedana ile serinletin.',
  },
};

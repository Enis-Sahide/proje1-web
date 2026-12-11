"use client";

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowLeft, CheckCircle2, Loader2, Zap, Search, X, Download, AlertCircle, Lock, Sparkles, Compass, ShieldAlert, Award, Layers } from 'lucide-react';
import moment from 'moment-timezone';
import { generateChart, HumanDesignChart, CenterCode, PLANET_SYMBOLS, CHANNELS, PlanetCode } from '@/utils/HumanDesignEngine';
import { useContent } from '@/lib/useContent';
import LocationAutocomplete from '@/components/LocationAutocomplete';
import { AstroCity } from '@/features/astrology/engine/AstrologyConstants';
import { useAuth } from '@/context/AuthContext';
import { downloadHumanDesignPDF } from '@/utils/humanDesignPdfGenerator';
import AuthPromptModal from '@/components/AuthPromptModal';
import SafeTimePicker from '@/components/ui/SafeTimePicker';
import AnalysisBackButton from '@/components/ui/AnalysisBackButton';
import { synthesizeAstroHumanDesign, AstroHDSynthesisReport } from '@/features/astrology/engine/AstroHumanDesignSynthesis';

interface ActiveActivationInfo {
  side: 'design' | 'personality';
  planet: PlanetCode;
  gate: number;
  line: number;
  fixation: 'exalted' | 'detriment' | 'none';
  isRetrograde?: boolean;
}

const PLANET_METADATA: Record<PlanetCode, { name: string; role: string; desc: string }> = {
  Sun: {
    name: 'Güneş (Sun)',
    role: 'Bilinç Işığı & Hayat Amacı',
    desc: 'Haritanızın %70’ini oluşturan ana enerjidir. Bu dünyada parladığınız, kimliğinizi ve varoluş amacınızı ortaya koyduğunuz temel ışıltı kaynağıdır.'
  },
  Earth: {
    name: 'Dünya (Earth)',
    role: 'Topraklanma & Denge',
    desc: 'Güneş enerjisini maddeye ve beden formuna demirleyen topraklanma noktasıdır. Fiziksel dünyada ayaklarınızın yere basmasını sağlar.'
  },
  NorthNode: {
    name: 'Kuzey Ay Düğümü',
    role: 'Evrimsel Yön & Gelecek Çevre',
    desc: 'Ruhunuzun olgunlaşmak üzere yöneldiği yaşam teması, geleceğiniz ve bu enkarnasyonda sizi çevreleyen insan/olay koşullarıdır.'
  },
  SouthNode: {
    name: 'Güney Ay Düğümü',
    role: 'Doğal Aşinalık & Geçmiş Deneyim',
    desc: 'Bu dünyaya gelirken zaten usta olduğunuz, konfor alanınızı oluşturan ve geride bırakıp aşmanız gereken geçmiş yaşam hafızasıdır.'
  },
  Moon: {
    name: 'Ay (Moon)',
    role: 'İçsel İtici Motor & Duygusal Güç',
    desc: 'Sizi eyleme geçiren derin duygusal yakıtınızdır. İç dünyanızda sizi neyin motive ettiğini ve harekete geçirdiğini belirler.'
  },
  Mercury: {
    name: 'Merkür (Mercury)',
    role: 'İletişim & Hakikat Mesajı',
    desc: 'Zihinsel ifadeniz, düşünce biçiminiz ve bu dünyaya aktarmakla yükümlü olduğunuz temel mesajınızdır.'
  },
  Venus: {
    name: 'Venüs (Venus)',
    role: 'Değerler & Ahlaki Standartlar',
    desc: 'Neyi değerli bulduğunuzu, ahlaki pusulanızı, estetik algınızı ve ilişkilerdeki derin bağ dinamiğinizi temsil eder.'
  },
  Mars: {
    name: 'Mars (Mars)',
    role: 'Mücadele Gücü & Ham Eylem',
    desc: 'Dış dünyada sınır çizme, harekete geçme, arzu duyma ve tutkuyla mücadele etme potansiyelinizdir.'
  },
  Jupiter: {
    name: 'Jüpiter (Jupiter)',
    role: 'Yüksek Yasa & Kişisel Genişleme',
    desc: 'Kişisel felsefeniz, bolluk ve bereket kapınızdır. Evrensel yasalara uygun davrandığınızda hayatın sunduğu koruma kalkanıdır.'
  },
  Saturn: {
    name: 'Satürn (Saturn)',
    role: 'Disiplin, Sınırlar & Karmik Bedel',
    desc: 'Yaşamın size koyduğu sınırlar, sorumluluklar ve öğrenmeniz gereken en ağır olgunlaşma sınavlarıdır.'
  },
  Uranus: {
    name: 'Uranüs (Uranus)',
    role: 'Bireysellik & Özgün Uyanış',
    desc: 'Alışılagelmiş kalıpları yıkan sıradışı tarafınız, özgürleşme arzunuz ve aniden tetiklenen devrimci içgörülerdir.'
  },
  Neptune: {
    name: 'Neptün (Neptune)',
    role: 'Mistik Teslimiyet & Sezgi',
    desc: 'Ruhsal teslimiyet, ilahi ilham, derin sezgiler ve yanılsamalardan uyanarak evrensel birliğe ulaşma kapınızdır.'
  },
  Pluto: {
    name: 'Plüton (Pluto)',
    role: 'Ruhsal Dönüşüm & Gölge Arınması',
    desc: 'En derin korkularınız, bilinçaltı güç mücadeleleriniz ve eski kimliğinizi yakıp küllerinizden yeniden doğma alanınızdır.'
  },
};

const LINE_DETAILS: Record<number, { name: string; keyword: string; explanation: string }> = {
  1: {
    name: '1. Çizgi: Araştırmacı (The Investigator)',
    keyword: 'Temel Kurma & Güvenlik Arayışı',
    explanation: 'Bu kapının enerjisini sağlam bir temel oluşturarak deneyimlersiniz. Güvende hissetmek için derinlemesine araştırma yapma, konunun kaynağına inme ve sağlam zemin inşa etme ihtiyacı duyarsınız.'
  },
  2: {
    name: '2. Çizgi: Münzevi (The Hermit)',
    keyword: 'Doğal Yetenek & Doğru Çağrı',
    explanation: 'Bu kapının frekansı sizde son derece doğal, çabasız ve doğuştan gelir. Kendi başınıza kalıp üretmeyi seversiniz; dışarıdan doğru bir çağrı veya talep geldiğinde potansiyeliniz aniden parlar.'
  },
  3: {
    name: '3. Çizgi: Deneyimci / Adaptör (The Martyr)',
    keyword: 'Deneme-Yanılma & Mutasyon',
    explanation: 'Bu enerjiyi hayatın içinde bizzat deneyerek öğrenirsiniz. Neyin çalışıp neyin çalışmadığını pratikle keşfedersiniz. Yapılan "hatalar" aslında sistemi dönüştüren ve adaptasyon sağlayan en büyük keşiflerinizdir.'
  },
  4: {
    name: '4. Çizgi: Fırsatçı (The Opportunist)',
    keyword: 'Dostluk, Güven & Sosyal Ağlar',
    explanation: 'Bu kapının etkisi en güçlü şekilde yakın çevreniz, güvendiğiniz dostluklar ve kurduğunuz sosyal bağlar üzerinden açığa çıkar. Fırsatlar yabancılardan değil, kalp bağı kurduğunuz kişilerden gelir.'
  },
  5: {
    name: '5. Çizgi: Kafir / Pratik Rehber (The Heretic)',
    keyword: 'Evrensel Çözüm & Projeksiyon',
    explanation: 'İnsanlar bu kapı enerjisinde sizden pratik, kriz çözücü ve kurtarıcı çözümler bekler. Geniş kitlelere hitap eden, ezber bozan ve doğrudan sonuca götüren evrensel bir pratiklik taşır.'
  },
  6: {
    name: '6. Çizgi: Rol Modeli (The Role Model)',
    keyword: 'Bilgelik & Yaşayan Örnek',
    explanation: 'Üç aşamalı bir tekamül sürecidir: İlk 30 yıl deneyimci (3. çizgi gibi), 30-50 yaş arası çatıya çekilip tarafsız gözlemci, 50 yaştan sonra ise kendi hakikatini yaşayan bilge bir ilham kaynağına dönüşme.'
  }
};

const COLORS = {
  background: '#0F172A',
  primary: '#32D74B',
  accent: '#E63946',
  conscious: '#FFFFFF',
  text: '#E0E0E0',
  textMuted: '#9CA3AF',
  cardBg: 'rgba(15, 23, 42, 0.8)',
};

const CENTER_COORDS: Record<CenterCode, { x: number, y: number, shape: string, color: string, s: number }> = {
  Head: { x: 200, y: 45, shape: 'triangle', color: '#F4D03F', s: 28 },
  Ajna: { x: 200, y: 115, shape: 'triangle-down', color: '#A8D5BA', s: 28 },
  Throat: { x: 200, y: 190, shape: 'square', color: '#D2B48C', s: 25 },
  G: { x: 200, y: 300, shape: 'diamond', color: '#F4D03F', s: 35 },
  Heart: { x: 255, y: 340, shape: 'triangle', color: '#FFF', s: 24 },
  Sacral: { x: 200, y: 400, shape: 'square', color: '#E1464F', s: 25 },
  Root: { x: 200, y: 480, shape: 'square', color: '#FFF', s: 25 },
  Spleen: { x: 90, y: 390, shape: 'triangle-right', color: '#FFF', s: 30 },
  SolarPlexus: { x: 310, y: 390, shape: 'triangle-left', color: '#D2B48C', s: 30 },
};

const GATE_COORDS: Record<number, { x: number, y: number }> = {
  // Head
  64: { x: 183, y: 70 }, 61: { x: 200, y: 70 }, 63: { x: 217, y: 70 },
  // Ajna
  47: { x: 183, y: 90 }, 24: { x: 200, y: 90 }, 4: { x: 217, y: 90 },
  17: { x: 183, y: 109 }, 43: { x: 200, y: 136 }, 11: { x: 217, y: 109 },
  // Throat
  62: { x: 183, y: 168 }, 23: { x: 200, y: 168 }, 56: { x: 217, y: 168 },
  16: { x: 178, y: 176 }, 35: { x: 222, y: 176 },
  20: { x: 178, y: 190 }, 12: { x: 222, y: 190 },
  45: { x: 222, y: 204 },
  31: { x: 186, y: 212 }, 8: { x: 200, y: 212 }, 33: { x: 214, y: 212 },
  // G
  7: { x: 186, y: 279 }, 1: { x: 200, y: 272 }, 13: { x: 214, y: 279 },
  10: { x: 172, y: 300 }, 25: { x: 228, y: 300 },
  15: { x: 186, y: 321 }, 2: { x: 200, y: 328 }, 46: { x: 214, y: 321 },
  // Heart
  21: { x: 255, y: 322 }, 51: { x: 240, y: 350 },
  26: { x: 240, y: 360 }, 40: { x: 270, y: 360 },
  // Sacral
  5: { x: 186, y: 378 }, 14: { x: 200, y: 378 }, 29: { x: 214, y: 378 },
  34: { x: 178, y: 386 }, 27: { x: 178, y: 414 },
  59: { x: 222, y: 400 },
  42: { x: 186, y: 422 }, 3: { x: 200, y: 422 }, 9: { x: 214, y: 422 },
  // Root
  53: { x: 186, y: 458 }, 60: { x: 200, y: 458 }, 52: { x: 214, y: 458 },
  54: { x: 178, y: 468 }, 19: { x: 222, y: 468 },
  38: { x: 178, y: 480 }, 39: { x: 222, y: 480 },
  58: { x: 178, y: 492 }, 41: { x: 222, y: 492 },
  // Spleen
  48: { x: 65, y: 362 }, 57: { x: 85, y: 372 }, 44: { x: 115, y: 387 },
  50: { x: 105, y: 398 }, 32: { x: 85, y: 408 }, 28: { x: 75, y: 412 }, 18: { x: 65, y: 418 },
  // Solar Plexus
  36: { x: 335, y: 362 }, 22: { x: 315, y: 372 }, 37: { x: 295, y: 382 },
  6: { x: 285, y: 387 }, 49: { x: 295, y: 398 }, 55: { x: 315, y: 408 }, 30: { x: 335, y: 418 },
};

const normalizeHDKey = (key: string, type?: string): string => {
  if (!key) return "";
  const k = key.trim();
  if (k === "Memnuniyet") return "Tatmin";
  if (k === "Tepki Vermek") return "Yanıt Vermek";
  if (k === "Duygusal (Solar Pleksus)") return "Duygusal";
  if (k === "Reflektör") return "Yansıtıcı";
  if (k === "Manifesting Jeneratör") return "Manifesting Generator";
  if (k === "Ay Otoritesi (Reflektör)") return "Ay Döngüsü";
  if (k === "Ego (Kalp)") return "Ego";
  if (k === "Kendinden Gelen (G Merkezi)") return "Benlik";
  if (k === "Çevresel (Zihinsel)") return "Zihinsel";
  if (k === "Bir Ay Döngüsü Beklemek") return "28 Gün Beklemek";
  if (k === "Hayal Kırıklığı" && (type === "Reflektör" || type === "Yansıtıcı")) {
    return "Hayal Kırıklığı (Yansıtıcı)";
  }
  return k;
};

const HD_DETAILS_MAP: Record<string, { subtitle: string; description: string }> = {
  "Projektör": {
    subtitle: "Tür / Tip",
    description: "Projektörler, dünya nüfusunun yaklaşık %20'sini oluşturur. Enerjiyi başlatmak veya üretmek için değil, diğer tiplerin enerjisini yönlendirmek, rehberlik etmek ve yönetmek için buradadırlar. Doğal bir liderlik, rehberlik ve sezgisel gözlem yeteneğine sahiptirler. En büyük başarıları, davet edildikleri ortamlarda takdir görmek ve başkalarına en verimli yolları göstermektir."
  },
  "Jeneratör": {
    subtitle: "Tür / Tip",
    description: "Jeneratörler, nüfusun yaklaşık %37'sini oluşturur ve dünyanın birincil yaşam enerjisi motorudur. Tanımlı Sakral merkezleri sayesinde sürekli ve sürdürülebilir bir üretici güce sahiptirler. Yaşamlarındaki anahtar, dış dünyadan gelen uyarılara/fırsatlara yanıt vermek (cevap vermek) ve sevdikleri işlerde bu muazzam enerjiyi harcayarak derin bir tatmine ulaşmaktır."
  },
  "Manifesting Generator": {
    subtitle: "Tür / Tip",
    description: "Manifesting Generator'lar (M.G.), nüfusun yaklaşık %33'ünü oluşturur. Hem Jeneratörlerin sürdürülebilir yaşam enerjisine, hem de Manifestörlerin hızlı eyleme geçme ve başlatma gücüne sahiptirler. Çok yönlüdürler, aynı anda birden fazla işi yapabilirler. Stratejileri, yanıt vermek, harekete geçmeden önce bilgilendirmek ve süreci takip etmektir."
  },
  "Manifestör": {
    subtitle: "Tür / Tip",
    description: "Manifestörler, nüfusun yaklaşık %9'unu oluşturur. Saf bir başlatıcı ve etki yaratıcı güçtürler. Kendi başlarına hareket edebilir, kararlar alabilir ve başkalarını harekete geçirebilirler. İlişkilerinde dirençle karşılaşmamak ve çevrelerine huzur vermek için harekete geçmeden önce mutlaka başkalarını bilgilendirmeleri gerekir."
  },
  "Yansıtıcı": {
    subtitle: "Tür / Tip",
    description: "Yansıtıcılar (Reflector), dünya nüfusunun sadece %1'ini oluşturan en nadir tiptir. Tüm 9 enerji merkezleri tamamen açıktır. Yaşadıkları ortamın, topluluğun ve ilişkide oldukları kişilerin sağlık ve refah düzeyini bir ayna gibi yansıtırlar. Yaşamlarındaki en büyük güç, bilgece bir gözlemci olmak ve doğru kararlar için 28 günlük Ay döngüsünü beklemektir."
  },
  "Dalak": {
    subtitle: "İç Otorite",
    description: "Dalak Otoritesi, anlık sezgilere, hayatta kalma reflekslerine ve içgüdülere dayanır. Vücudunuz size anında, sadece bir kez ve çok sessizce fısıldar (bir yere girmek veya girmemek, biriyle konuşmak veya konuşmamak gibi). Zihninizi susturup, o anlık 'güvenli/güvensiz' refleksine sadık kalmayı öğrenmelisiniz."
  },
  "Duygusal": {
    subtitle: "İç Otorite",
    description: "Duygusal Otorite, hislerinizin netleşmesini beklemeyi gerektirir. Sizin için 'anlık' bir evet veya hayır yoktur. Duygusal dalgalanmalarınızın (heyecan ve hüzün dalgalarının) yatışmasını beklemeli ve ancak dalga nötr bir noktaya ulaştığında karar vermelisiniz. 'Üzerine bir gece uyumak' sizin en büyük dostunuzdur."
  },
  "Sakral": {
    subtitle: "İç Otorite",
    description: "Sakral Otorite, karnınızdan (gut feeling) gelen anlık tepkilere dayanır. Bir soru sorulduğunda vücudunuzun çıkardığı 'hı-hı' (evet) veya 'ıh-ıh' (hayır) gibi sesler veya karın bölgesindeki büzülme/rahatlama hissi en doğru rehberinizdir. Zihinsel mantık yürütmeler yerine vücudunuzun bu fiziksel tepkilerine güvenin."
  },
  "Benlik": {
    subtitle: "İç Otorite",
    description: "Benlik (Self-Projected) Otoritesi, kalbinizin ve kimliğinizin sesini duymakla ilgilidir. Sizin için en doğru karar, başkalarıyla konuşurken ağzınızdan filtresizce çıkan kendi sözlerinizde gizlidir. Karar almadan önce güvendiğiniz dostlarınızla sohbet edin ve ne söylediğinizi, sesinizin tonunu dinleyin; gerçeğiniz orada belirecektir."
  },
  "Zihinsel": {
    subtitle: "İç Otorite",
    description: "Zihinsel Otorite (Mental/Soundboard), çevrenizdeki insanları birer yankı tahtası (soundboard) olarak kullanmanızı gerektirir. Kararınızı dışarıya sesli olarak aktarırken kendi sesinizin frekansını ve ne hissettiğinizi dinleyerek netliğe ulaşırsınız. Karar anında zihinsel mantık kuralları yerine kendi sesinizin tınısına güvenin."
  },
  "Ego": {
    subtitle: "İç Otorite",
    description: "Ego (Yürek) Otoritesi, kalbinizin gerçekten neyi arzuladığına ve neye irade göstermek istediğine dayanır. Karar anında kendinize sormanız gereken soru: 'Ben bunu gerçekten istiyor muyum ve bunun için taahhüt vermeye hazır mıyım?' sorusudur. Kendi isteklerinizi dürüstçe kabul etmeniz en doğru yoldur."
  },
  "Ay Döngüsü": {
    subtitle: "İç Otorite",
    description: "Ay Döngüsü Otoritesi, sadece Yansıtıcı (Reflector) tipine özeldir. Tüm merkezleriniz açık olduğu için acele karar vermemeli, Ay'ın 28 günlük döngüsünü tamamlamasını beklemelisiniz. Bu süreç boyunca farklı günlerde konuyu değerlendirip içinizde biriken netliğe göre hareket etmelisiniz."
  },
  "Davet Beklemek": {
    subtitle: "Strateji",
    description: "Projektörler için geçerli stratejidir. İş, ilişkiler, kariyer veya ev gibi büyük yaşam adımlarında başkaları tarafından fark edilmeyi ve resmi/gayriresmi olarak davet edilmeyi beklemelisiniz. Davet edilmeden girdiğiniz durumlarda enerjiniz doğru algılanmaz ve burukluk yaşarsınız."
  },
  "Yanıt Vermek": {
    subtitle: "Strateji",
    description: "Jeneratörler için geçerli stratejidir. Hayatı sıfırdan başlatmaya (initiate) çalışmak yerine, önünüze çıkan fırsatlara, sorulara ve olaylara vücudunuzun (Sakral) verdiği yanıtı izlemelisiniz. Hayat size gelir, siz sadece yanıt verirsiniz."
  },
  "Bilgilendirmek ve Yanıt Vermek": {
    subtitle: "Strateji",
    description: "Manifesting Generator'lar için geçerli stratejidir. Eyleme geçmeden önce etrafınızdaki insanları bilgilendirerek dirençle karşılaşmayı engeller ve eylemi Sakral merkezinizin verdiği yanıta göre şekillendirirsiniz."
  },
  "Bilgilendirmek": {
    subtitle: "Strateji",
    description: "Manifestörler için geçerli stratejidir. Büyük bir eylem başlatmadan veya karar almadan önce, bu durumdan etkilenecek kişileri önceden bilgilendirmelisiniz. Bu, etrafınızdaki direnç duvarlarını yıkar ve önünüzü açar."
  },
  "28 Gün Beklemek": {
    subtitle: "Strateji",
    description: "Yansıtıcılar (Reflector) için geçerli stratejidir. Kararlarınızın netleşmesi için Ay'ın 28 günlük geçiş döngüsünü beklemeli, bu sürede farklı ortamlarda konuyu gözlemlemelisiniz."
  },
  "Başarı": {
    subtitle: "İmza (Hizalanma Ödülü)",
    description: "Projektörlerin doğru stratejiyle (davet bekleyerek) hareket ettiklerinde hissettikleri tatmin ve takdir edilme duygusudur. Kendinizi başarılı, görülmüş ve bilgece yönlendirmiş hissettiğinizde doğru yoldasınız demektir."
  },
  "Tatmin": {
    subtitle: "İmza (Hizalanma Ödülü)",
    description: "Jeneratör ve Manifesting Generator'ların enerjilerini sevdikleri işlerde doğru şekilde tükettiklerinde hissettikleri derin içsel doyumdur. Akşam yatağa yorgun ama mutlu girmek tatmin imzanızdır."
  },
  "Huzur": {
    subtitle: "İmza (Hizalanma Ödülü)",
    description: "Manifestörlerin kararlarını alıp etrafı bilgilendirdikten sonra, hiç kimsenin direnciyle karşılaşmadan eylemlerini özgürce tamamladıklarında hissettikleri içsel dinginlik ve özgürlük hissidir."
  },
  "Sürpriz": {
    subtitle: "İmza (Hizalanma Ödülü)",
    description: "Yansıtıcıların (Reflector) yaşamın ve insanların beklenmedik güzelliklerine, mucizelerine ve farklılıklarına tanık olduklarında hissettikleri çocuksu hayranlık ve keyif alma duygusudur."
  },
  "Acı / Burukluk": {
    subtitle: "Benlik Olmayan Tema (Hizalanma Uyarısı)",
    description: "Projektörlerin davet edilmeden harekete geçtiklerinde veya başkaları tarafından görülmediklerini, takdir edilmediklerini hissettiklerinde yaşadıkları kırgınlık ve hayal kırıklığı hissidir."
  },
  "Hayal Kırıklığı": {
    subtitle: "Benlik Olmayan Tema (Hizalanma Uyarısı)",
    description: "Jeneratörlerin yanıt vermek yerine zihinsel kararlarla eyleme geçip engellerle karşılaştıklarında veya enerjilerini istemedikleri işlerde tükettiklerinde hissettikleri tıkanma ve bıkkınlık hissidir."
  },
  "Öfke": {
    subtitle: "Benlik Olmayan Tema (Hizalanma Uyarısı)",
    description: "Manifestörlerin eyleme geçmeden önce çevrelerini bilgilendirmedikleri için karşılaştıkları engeller, kontrol edilme çabaları veya kısıtlamalar karşısında hissettikleri patlama ve öfke duygusudur."
  },
  "Hayal Kırıklığı ve Öfke": {
    subtitle: "Benlik Olmayan Tema (Hizalanma Uyarısı)",
    description: "Manifesting Generator'ların hem hizalanmadıklarında hissettikleri tıkanıklık (hayal kırıklığı) hem de engellendiklerinde dışa vurdukları sabırsızlık ve kızgınlık (öfke) halidir."
  },
  "Hayal Kırıklığı (Yansıtıcı)": {
    subtitle: "Benlik Olmayan Tema (Hizalanma Uyarısı)",
    description: "Yansıtıcıların (Reflector) yanlış ortamlarda kalarak başkalarının olumsuz enerjilerini emdiklerinde veya hayatta hiç heyecan verici bir sürpriz kalmadığını düşündüklerinde hissettikleri donukluk halidir."
  }
};

const CENTER_NAMES: Record<CenterCode, string> = {
  Head: "Tepe (Taç) Merkezi",
  Ajna: "Zihin (Ajna) Merkezi",
  Throat: "Boğaz Merkezi",
  G: "Benlik (G) Merkezi",
  Heart: "Yürek (Ego/Kalp) Merkezi",
  Sacral: "Sakral Merkez",
  Root: "Kök Merkez",
  Spleen: "Dalak Merkezi",
  SolarPlexus: "Duygusal Solar Plexus Merkezi"
};

const CENTER_DESCRIPTIONS: Record<CenterCode, { defined: string; undefined: string }> = {
  Head: {
    defined: "İlham ve fikirlerin sabit bir kaynaktan aktığı anlamına gelir. Düşünceleriniz üzerinde derin bir odaklanma ve zihinsel baskı hissedebilirsiniz. Kendi ilham kaynağınız kendi içinizdedir.",
    undefined: "Zihniniz dışarıdan gelen her türlü fikre ve ilhama açıktır. Başkalarının sorularını çözmekle uğraşabilir veya kendi üzerinizde gereksiz zihinsel baskı hissedebilirsiniz. Kendi düşüncelerinizi filtrelemeyi öğrenmek bilgeliğinizdir."
  },
  Ajna: {
    defined: "Bilgiyi işleme, analiz etme ve yapılandırma şekliniz sabittir. Görüşlerinize ve fikirlerinize sıkı sıkıya bağlı olabilirsiniz. Kararlı ve tutarlı bir düşünce sistemine sahipsinizdir.",
    undefined: "Sabit bir düşünme kalıbınız yoktur. Olaylara çok farklı açılardan bakabilirsiniz. Fikirlerinize tutunup insanları ikna etmeye çalışmaktan kaçındığınızda zihinsel bir deha ve bilgelik kazanırsınız."
  },
  Throat: {
    defined: "Kendinizi ifade etme, konuşma ve eyleme geçme tarzınız sabittir. Ses tonunuz ve iletişim şekliniz tutarlıdır. Kendi özgün sesinize sahipsiniz.",
    undefined: "İfade ve iletişiminiz çevrenizdeki insanlara göre şekillenir. Bazen dikkat çekmek için gereksizce konuşabilirsiniz. Sessiz kalıp davet edilmeyi beklediğinizde sözleriniz büyük bir etki ve bilgelik taşır."
  },
  G: {
    defined: "Kimliğiniz, hayat yönünüz ve sevgi anlayışınız sabittir. Nereye gittiğinizi ve kim olduğunuzu içsel olarak bilirsiniz. İçsel pusulanız son derece güçlüdür.",
    undefined: "Sabit bir yön veya kimlik arayışınız yoktur. Birlikte olduğunuz insanlara göre kimliğiniz ve yönünüz şekillenir. Doğru ortamlarda bulunmak yönünüzü ve sevginizi bulmanızı sağlar."
  },
  Heart: {
    defined: "İrade gücünüz, özgüveniniz ve taahhüt verme kapasiteniz sabittir. Verdiğiniz sözleri tutmakta kararlısınızdır. İradenize güvenebilirsiniz.",
    undefined: "İrade gücünüz ve özdeğeriniz değişkendir. Başkalarına kendi değerinizi kanıtlamaya çalışabilirsiniz. Kimseye söz vermek veya bir şey kanıtlamak zorunda olmadığınızı anlamak en büyük özgürlüğünüzdir."
  },
  Sacral: {
    defined: "Sürdürülebilir bir yaşam enerjisine, iş gücüne ve üreme enerjisine sahipsiniz. Çalışmaktan ve üretmekten haz alırsınız. Büyük bir yaşam gücü motoruna sahipsiniz.",
    undefined: "Kendi enerjiniz sınırlıdır ve çabuk yorulabilirsiniz. Başkalarının enerjisini emip aşırı koşturabilir ve ne zaman durmanız gerektiğini bilemeyebilirsiniz. Dinlenmeyi öğrenmek ve hayata yanıt vermek sağlığınızın anahtarıdır."
  },
  Root: {
    defined: "Stres ve adrenalin baskısıyla başa çıkma şekliniz sabittir. Baskı altında soğukkanlılıkla çalışabilirsiniz. Doğal bir baskı yönetim sisteminiz vardır.",
    undefined: "Dışarıdan gelen stres ve baskıyı çok yoğun hissedersiniz. Bu baskıdan kurtulmak için aceleyle hareket edebilirsiniz. Stresin size ait olmadığını fark edip, hayatın doğal hızına teslim olmayı öğrenmelisiniz."
  },
  Spleen: {
    defined: "Güçlü bir bağışıklık sistemine, anlık sezgilere ve hayatta kalma içgüdüsüne sahipsiniz. Fiziksel olarak kendinizi güvende hissedersiniz. Güçlü bir sağlık korumanız vardır.",
    undefined: "Çevrenizdeki insanların sağlık ve güvenlik enerjilerini emersiniz. Size iyi gelmeyen ilişki veya alışkanlıklara (sırf güvende hissetmek için) tutunabilirsiniz. Korkularınızla yüzleşip, tutunmayı bırakmak bilgeliğinizdir."
  },
  SolarPlexus: {
    defined: "Kendi duygusal dalgalanmalarınız (inişler-çıkışlar) vardır. Kararlarınızı duygusal netliğe ulaştıktan sonra almalısınız. Duygusal derinliğiniz çok fazladır.",
    undefined: "Çevrenizdeki insanların tüm duygularını (öfke, üzüntü vb.) sünger gibi emip büyütürsünüz. Tartışmalardan ve çatışmalardan kaçınmak için kendinizi bastırabilirsiniz. Duyguların size ait olmadığını fark edip nötr kalmayı öğrenmelisiniz."
  }
};

const getProfileDetails = (profile: string) => {
  const profilesMap: Record<string, string> = {
    "1/3": "Araştırmacı / Deneyimci. Temel atmak, araştırmak ve deneme-yanılma yoluyla öğrenmek için buradasınız. Güvenli bir temel oluşturmak hayatınızın anahtarıdır.",
    "1/4": "Araştırmacı / Fırsatçı. Bilgiyi derinlemesine araştırıp, bu bilgiyi yakın dostlarınız ve sosyal çevreniz (network) aracılığıyla yaymak ve fırsatlara dönüştürmek için buradasınız.",
    "2/4": "Münzevi / Fırsatçı. Kendi başınıza kalıp yeteneklerinizi geliştirmek istersiniz. Doğru fırsatlar ve teklifler size her zaman yakın sosyal çevrenizden gelir.",
    "2/5": "Münzevi / Kurtarıcı. Doğal bir yeteneğe sahipsiniz ve kendi alanınızda kalmayı seversiniz. İnsanlar zor anlarında sizden pratik çözümler ve kurtarıcılık beklerler.",
    "3/5": "Deneyimci / Kurtarıcı. Hayatı deneme-yanılma ve hatalardan öğrenerek yaşarsınız. Kazandığınız bu pratik tecrübelerle başkalarının sorunlarına en gerçekçi çözümleri sunarsınız.",
    "3/6": "Deneyimci / Rol Modeli. Hayatınızın ilk yarısında yoğun deneyimler yaşayıp hatalardan öğrenir, olgunlaştıkça çevreniz için bilge bir izleyici ve rol modeli haline gelirsiniz.",
    "4/6": "Fırsatçı / Rol Modeli. Sosyal çevrenizle kurduğunuz köprüler ve dostluklar hayatınızın yönünü belirler. Yaşınız ilerledikçe tarafsız, bilge bir rol modeline dönüşürsünüz.",
    "4/1": "Fırsatçı / Araştırmacı. Kendi sabit inançlarınız ve araştırma temelleriniz üzerinde durursunuz. Bu temel bilgiyi yakın çevrenize aktararak hayatınızı kurarsınız.",
    "5/1": "Kurtarıcı / Araştırmacı. İnsanların sizden büyük beklentileri vardır. Bilgiyi derinlemesine araştırıp, kriz anlarında pratik ve evrensel çözümler üreterek liderlik edersiniz.",
    "5/2": "Kurtarıcı / Münzevi. Kendi köşenizde kalıp yeteneklerinizi geliştirmeyi seversiniz. İhtiyaç anında çağrıldığınızda, o pratik dehanızla krizleri çözersiniz.",
    "6/2": "Rol Modeli / Münzevi. Hayatınız 3 aşamalıdır (30 yaşına kadar deneme, 50 yaşına kadar izleme, 50'den sonra rol modeli). Kendi alanınızda kalıp bilgeliğinizi olgunlaştırırsınız.",
    "6/3": "Rol Modeli / Deneyimci. Hayat boyu denemekten ve öğrenmekten vazgeçmeyen, dinamik ve tecrübeli bir rol modelisiniz. Hayatın içinde aktif birer rehbersiniz."
  };
  return {
    subtitle: "Profil Yapısı",
    description: profilesMap[profile] || `${profile} profili, hayattaki temel duruşunuzu, öğrenme ve etkileşim kurma modelinizi simgeler.`
  };
};

const GATE_NAMES: Record<number, string> = {
  1: "Kendini İfade Etme / Yaratıcılık",
  2: "Alıcılık / Yön",
  3: "Düzen / Yeni Başlangıçlar",
  4: "Formüller / Zihinsel Cevaplar",
  5: "Ritim / Kalıplar",
  6: "Sürtüşme / Uyum ve Çatışma",
  7: "Rol / Liderlik",
  8: "Katkı / Bireysel İfade",
  9: "Odak / Detaylar",
  10: "Kendini Sevme / Davranış",
  11: "Fikirler / Uyum",
  12: "Çekingenlik / İfade",
  13: "Dinleyici / Sırdaş",
  14: "Güç / Kaynak Yönetimi",
  15: "Uçlar / Evrensel Sevgi ve Ritim",
  16: "Beceri / Yetenek",
  17: "Görüşler / Gelecek Planlama",
  18: "Düzeltme / Kusursuzlaştırma",
  19: "İhtiyaçlar / Bağlantı",
  20: "Şimdi / Anlık Farkındalık",
  21: "Kontrol / Hazine",
  22: "Zarafet / Duygusal Derinlik",
  23: "Basitlik / Bireysel Bilgelik",
  24: "Rasyonalizasyon / Geri Dönüş",
  25: "Koşulsuz Sevgi / Masumiyet",
  26: "Bencillik / Pazarlamacı (Ego)",
  27: "Bakım / Besleme",
  28: "Mücadele / Yaşam Amacı",
  29: "Bağlılık / Kararlılık (Evet Demek)",
  30: "Arzular / Ateşli Duygular",
  31: "Etki / Demokratik Liderlik",
  32: "Süreklilik / Uyum Sağlama",
  33: "Geri Çekilme / Mahremiyet",
  34: "Güç / Saf Yaşam Gücü",
  35: "Değişim / Deneyim Arayışı",
  36: "Kriz / Duygusal Deneyim",
  37: "Dostluk / Aile ve Anlaşmalar",
  38: "Savaşçı / Anlam Arayışı",
  39: "Provokasyon / Enerjisel Tetikleme",
  40: "Yalnızlık / Teslimiyet (Topluluk)",
  41: "Hayal Gücü / Kaynak İstekleri",
  42: "Büyüme / Bitirme ve Olgunlaşma",
  43: "İçgörü / Bireysel Deha",
  44: "Uyanıklık / Geçmiş Deneyimler",
  45: "Hükümdar / Dağıtıcı (Topluluk)",
  46: "Beden Sevgisi / Doğru Yerde Olma",
  47: "Fikir Dünyası / Gerçekleşme",
  48: "Derinlik / Kuyu (Çözüm Arayışı)",
  49: "Devrim / İlkeler ve Reddetme",
  50: "Değerler / Koruma ve Kanunlar",
  51: "Şok / Uyanış ve Rekabet",
  52: "Durgunluk / Dağ (Odaklanma)",
  53: "Başlangıçlar / Tohum",
  54: "Hırs / Yükselme",
  55: "Ruh / Bereket ve Duygusal Bolluk",
  56: "Gezgin / Hikaye Anlatıcı",
  57: "Sezgi / Anlık Güvenlik",
  58: "Yaşam Sevinci / Canlılık",
  59: "Cinsellik / Yakınlık",
  60: "Sınırlar / Kabul ve Mutasyon",
  61: "Gizem / İçsel Gerçeklik",
  62: "Detaylar / Pratik Zihin",
  63: "Şüphe / Mantıksal Sorgulama",
  64: "Kafa Karışıklığı / Geçmişi Değerlendirme"
};

const getIncarnationCrossDetails = (cross: string) => {
  const match = cross.match(/\((\d+)\/(\d+)\s*\|\s*(\d+)\/(\d+)\)/);
  let gateDetails = "";
  
  if (match) {
    const pSun = parseInt(match[1]);
    const pEarth = parseInt(match[2]);
    const dSun = parseInt(match[3]);
    const dEarth = parseInt(match[4]);
    
    const nameSun = GATE_NAMES[pSun] || "Bilinmiyor";
    const nameEarth = GATE_NAMES[pEarth] || "Bilinmiyor";
    const nameDSun = GATE_NAMES[dSun] || "Bilinmiyor";
    const nameDEarth = GATE_NAMES[dEarth] || "Bilinmiyor";
    
    gateDetails = `\n\nBu özel Enkarnasyon Haçı, hayatınızdaki en büyük yaşam amacınızı temsil eder ve şu 4 kapının enerjisinin sentezinden oluşur:\n\n` +
      `• Kişilik Güneşi (Güneş - ${pSun}. Kapı): ${nameSun} - Hayattaki temel ifadeniz ve parladığınız ana alan.\n\n` +
      `• Kişilik Dünyası (Dünya - ${pEarth}. Kapı): ${nameEarth} - Sizi bu dünyada topraklayan ve dengeleyen kökler.\n\n` +
      `• Tasarım Güneşi (Güneş - ${dSun}. Kapı): ${nameDSun} - Bilinçdışı düzeydeki biyolojik/bedensel itici gücünüz.\n\n` +
      `• Tasarım Dünyası (Dünya - ${dEarth}. Kapı): ${nameDEarth} - Bilinçdışı düzeydeki fiziksel dengeniz.\n\n` +
      `Bu kapıların birleşimi, sizin hayattaki zorlukları, ilişkileri ve kendi özgün benliğinizi bulma yolculuğunuzu şekillendirir.`;
  }

  return {
    subtitle: "Enkarnasyon Haçı",
    description: `${cross} Enkarnasyon Haçı, yaşam amacınızı ve bu dünyaya getirdiğiniz temel enerjisel misyonu temsil eder. Dört ana kapınızın (Kişilik ve Tasarım Güneş/Dünya) birleşimiyle oluşur.${gateDetails}`
  };
};

const getHolisticSynthesisText = (type: string) => {
  if (type === "Yansıtıcı" || type === "Reflector") {
    return {
      title: "Ruhsal ve Yaşamsal Sentez Analiziniz",
      text1: "Siz dünya nüfusunun sadece %1'ini oluşturan en nadir tiplerden birisiniz. Enerji merkezlerinizin tamamı açık olduğu için, adeta yaşayan bir ayna gibi çevrenizin enerjisini yansıtırsınız. Bu alıcı/yansıtıcı (dişil/yin) ve sezgisel gücünüz -ki bu durum biyolojik cinsiyetten tamamen bağımsız, enerjisel bir açık olma ve dinleme halidir- çevrenizdeki insanların ve bulunduğunuz mekanların sağlık ve dengesini anında ölçebilmenizi sağlar.",
      text2: "Yaşamdaki en önemli rehberiniz doğru ortamlarda bulunmaktır. Eğer bulunduğunuz yerdeki insanlar sağlıksız veya huzursuzsa, siz de fiziksel olarak hastalanabilirsiniz. Çevrenizi son derece seçici oluşturmalısınız. Kararlarınızı aceleye getirmemeli, içinizdeki netliğin olgunlaşması için 28 günlük Ay döngüsünü beklemelisiniz."
    };
  }
  if (type === "Projektör" || type === "Projector") {
    return {
      title: "Ruhsal ve Yaşamsal Sentez Analiziniz",
      text1: "Siz diğer insanların enerjisini okumak, yönetmek ve onlara rehberlik etmek için buradasınız. Doğal bir sezgisel anlayışa ve liderlik gücüne sahipsiniz. Ancak bu gücün doğru çalışabilmesi için davet edilmeyi beklemelisiniz. Bu alıcı (dişil/yin) duruşunuz -ki bu durum biyolojik cinsiyetten bağımsız, enerjisel bir açık olma, sabır ve dinleme halidir- sizi doğru insanlarla buluşturacak anahtardır.",
      text2: "Eğer davet edilmeden kendinizi ve fikirlerinizi öne sürerseniz, enerjiniz görülmeyecek ve burukluk (bitterness) hissedeceksiniz. Kendi değerinizi bilin, doğru insanların sizi keşfetmesini bekleyin. Dinlenmek, yalnız kalmak ve enerjinizi korumak en büyük gücünüzdür."
    };
  }
  if (type === "Jeneratör" || type === "Generator") {
    return {
      title: "Ruhsal ve Yaşamsal Sentez Analiziniz",
      text1: "Siz hayatın ve üretkenliğin sürdürülebilir yaşam enerjisi kaynağısınız. Tanımlı Sakral merkezlerinizle durmaksızın çalışabilir, üretebilir ve inşa edebilirsiniz. Ancak bu eril/hareket enerjisini doğru yerlerde harcamak hayattaki en büyük sınavınızdır.",
      text2: "Kararlarınızı mantıkla almak yerine, hayatın size sunduğu uyarılara Sakral merkezinizin verdiği anlık 'gut feeling' (karın tepkisi) yanıtına göre şekillendirmelisiniz. Sevdiğiniz işleri yaptığınızda hissettiğiniz tatmin duygusu sizin doğru yolda olduğunuzun kanıtıdır."
    };
  }
  if (type === "Manifesting Generator") {
    return {
      title: "Ruhsal ve Yaşamsal Sentez Analiziniz",
      text1: "Siz hem Jeneratörün sınırsız yaşam enerjisine hem de Manifestörün hızlı eyleme geçme yeteneğine sahipsiniz. Aynı anda birden fazla kulvarda koşabilir, çok yönlü projeleri yönetebilirsiniz. Ancak bu eril hızınız bazen detayları atlamanıza veya sabırsızlık yaşamanıza yol açabilir.",
      text2: "Eyleme geçmeden önce etrafınızı bilgilendirmeli ve Sakral merkezinizin yanıt vermesini beklemelisiniz. Bu, hayatınızdaki dirençleri ortadan kaldırır ve sizi derin bir tatmine ulaştırır."
    };
  }
  // Manifestör
  return {
    title: "Ruhsal ve Yaşamsal Sentez Analiziniz",
    text1: "Siz saf bir eylem başlatıcı ve etki yaratıcısınız. Kimseden izin almadan, kendi başınıza kararlar alıp büyük projeleri ve süreçleri tetikleyebilirsiniz (saf eril yang güç). Ancak bu bağımsız auranız çevrenizde bazen direnç yaratabilir.",
    text2: "Eylemlerinizin önünü açmak ve ilişkilerinizde huzuru yakalamak için harekete geçmeden önce mutlaka çevrenizdeki insanları bilgilendirmelisiniz. Bu, dirençleri kırar ve eylemlerinizi huzur içinde tamamlamanızı sağlar."
  };
};

import { useAnalysisAccess } from '@/hooks/useAnalysisAccess';

export default function HumanDesignPage() {
  const router = useRouter();
  const { role, user, birthProfile } = useAuth();
  const { isUnlocked: isPurchasedOrAdmin } = useAnalysisAccess('human-design');
  const isApprenticeOrAbove = isPurchasedOrAdmin;
  const isMasterOrAdmin = role === 'master' || role === 'admin' || isPurchasedOrAdmin;
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [showResult, setShowResult] = useState(false);
  const [showLockModal, setShowLockModal] = useState(false);
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [authModalIntent, setAuthModalIntent] = useState<'preview' | 'checkout'>('preview');
  
  const [name, setName] = useState('');
  const [dateStr, setDateStr] = useState('');
  const [timeStr, setTimeStr] = useState('12:00');
  const [error, setError] = useState<string | null>(null);
  
  const [city, setCity] = useState<AstroCity | null>(null);
  const profilePrefillRef = React.useRef(false);

  React.useEffect(() => {
    if (!birthProfile || profilePrefillRef.current) return;
    if (!name && birthProfile.fullName) setName(birthProfile.fullName);
    if (!dateStr && birthProfile.birthDate) setDateStr(birthProfile.birthDate);
    if (birthProfile.birthTime) setTimeStr(birthProfile.birthTime);
    if (!city && birthProfile.birthCity) setCity(birthProfile.birthCity as AstroCity);
    profilePrefillRef.current = true;
  }, [birthProfile]);
  const [activeGateId, setActiveGateId] = useState<number | null>(null);
  const [activeActivation, setActiveActivation] = useState<ActiveActivationInfo | null>(null);
  const [activeDetail, setActiveDetail] = useState<{ title: string; subtitle?: string; badge?: string; description: string } | null>(null);

  const { data: gatesData } = useContent<any[]>('/api/content/hd-gates');
  const activeGateData =
    activeGateId && gatesData ? gatesData.find((g: any) => g.id === activeGateId) : null;
  
  const [chart, setChart] = useState<HumanDesignChart | null>(null);
  const [activeTab, setActiveTab] = useState<'bodygraph' | 'synthesis'>('bodygraph');
  const [synthesisReport, setSynthesisReport] = useState<AstroHDSynthesisReport | null>(null);

  const saveDraftAndPromptAuth = (intent: 'preview' | 'checkout') => {
    try {
      if (typeof window !== 'undefined' && dateStr && city) {
        window.sessionStorage.setItem(
          '@7layers_hd_draft',
          JSON.stringify({ name, dateStr, timeStr: timeStr || '12:00', city })
        );
      }
    } catch {
      // ignore
    }
    setAuthModalIntent(intent);
    setShowAuthModal(true);
  };

  const guardDeepAccess = (onAllowed: () => void) => {
    if (!user) {
      saveDraftAndPromptAuth('preview');
      return;
    }
    if (!isApprenticeOrAbove) {
      setShowLockModal(true);
      return;
    }
    onAllowed();
  };

  const guardBasicSummaryAccess = (onAllowed: () => void) => {
    if (!user) {
      saveDraftAndPromptAuth('preview');
      return;
    }
    onAllowed();
  };

  React.useEffect(() => {
    if (typeof window === 'undefined' || chart) return;
    try {
      const raw = window.sessionStorage.getItem('@7layers_hd_draft');
      if (!raw) return;
      const draft = JSON.parse(raw);
      if (draft?.dateStr && draft?.city?.tz) {
        window.sessionStorage.removeItem('@7layers_hd_draft');
        if (draft.name) setName(draft.name);
        setDateStr(draft.dateStr);
        setTimeStr(draft.timeStr || '12:00');
        setCity(draft.city);
        const m = moment.tz(`${draft.dateStr} ${draft.timeStr || '12:00'}`, 'YYYY-MM-DD HH:mm', draft.city.tz);
        if (m.isValid()) {
          const hdResult = generateChart(m.toDate());
          setChart(hdResult);
          setShowResult(true);
        }
      }
    } catch {
      // ignore
    }
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!dateStr) {
      setError("Lütfen doğum tarihinizi giriniz.");
      return;
    }
    const finalTime = timeStr || '12:00';
    if (!city) {
      setError("Lütfen doğum şehrinizi arama kutusuna yazarak açılan listeden tıklayıp seçiniz.");
      return;
    }
    setIsAnalyzing(true);
    
    try {
      const dateTimeString = `${dateStr} ${finalTime}`;
      const m = moment.tz(dateTimeString, "YYYY-MM-DD HH:mm", city.tz);
      
      if (!m.isValid()) {
        setError("Girilen tarih veya saat geçerli bir zaman dilimi oluşturamadı.");
        setIsAnalyzing(false);
        return;
      }

      const hdResult = generateChart(m.toDate());
      setChart(hdResult);

      // Astroloji verilerini hesapla ve sentezle
      try {
        const astroRes = await fetch('/api/astrology/calculate', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            localDate: dateStr,
            localTime: finalTime,
            cityData: city
          })
        });
        const astroJson = await astroRes.json();
        if (astroJson.success && astroJson.data) {
          const report = synthesizeAstroHumanDesign(
            astroJson.data.planets,
            astroJson.data.aspects,
            hdResult
          );
          setSynthesisReport(report);
        }
      } catch (astroErr) {
        console.warn("Astroloji sentezi hesaplanırken hata oluştu:", astroErr);
      }

      setShowResult(true);
    } catch (err: any) {
      console.error(err);
      setError(err?.message || "Hesaplama sırasında bir hata oluştu.");
    } finally {
      setIsAnalyzing(false);
    }
  };

  const drawChannels = () => {
    if (!chart) return null;
    const elements: React.ReactNode[] = [];

    // 16-48 is a long straight channel that crosses the Integration curves. 
    // Render it last so it appears on top as a bridge.
    const sortedChannels = [...CHANNELS].sort((a, b) => {
      if (a.id === 1648) return 1;
      if (b.id === 1648) return -1;
      return 0;
    });

    // 1. Arka plan çizgileri (gri zemin)
    sortedChannels.forEach(ch => {
       const g1 = ch.gates[0];
       const g2 = ch.gates[1];
       const c1 = GATE_COORDS[g1];
       const c2 = GATE_COORDS[g2];
       let p0x = c1.x, p0y = c1.y;
       let p2x = c2.x, p2y = c2.y;

       let bgPathD = `M ${p0x} ${p0y} L ${p2x} ${p2y}`;
       
       // Curved Integration Paths
       if ([1020, 1034, 2034, 2057, 1648].includes(ch.id)) {
         let cx = 0, cy = 0;
         if (ch.id === 1020) { cx = 120; cy = p2y; } // matches 20
         else if (ch.id === 1034) { cx = 60; cy = p0y; } // matches 10
         else if (ch.id === 2034) { cx = 80; cy = p0y; } // matches 20
         else if (ch.id === 2057) { cx = 40; cy = p0y; } // matches 20
         else if (ch.id === 1648) { cx = 0; cy = Math.min(p0y, p2y); } // wide outer curve
         bgPathD = `M ${p0x} ${p0y} Q ${cx} ${cy} ${p2x} ${p2y}`;
       }

       elements.push(<path d={bgPathD} stroke="#94A3B8" strokeWidth="8" strokeLinecap="round" strokeLinejoin="round" fill="none" key={`bg-out-${ch.id}`} />);
       elements.push(<path d={bgPathD} stroke="#FFFFFF" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" fill="none" key={`bg-${ch.id}`} />);
    });
    
    // 2. Aktif kanallar (yarım/tam)
    sortedChannels.forEach(ch => {
       const g1 = ch.gates[0];
       const g2 = ch.gates[1];
       const c1 = GATE_COORDS[g1];
       const c2 = GATE_COORDS[g2];
       if (!c1 || !c2) return;
       let p0x = c1.x, p0y = c1.y;
       let p2x = c2.x, p2y = c2.y;

       const mx = (p0x + p2x) / 2;
       const my = (p0y + p2y) / 2;
       let g1Path = `M ${p0x} ${p0y} L ${mx} ${my}`;
       let g2Path = `M ${p2x} ${p2y} L ${mx} ${my}`;

       // Curved Integration Paths (dynamic bezier midpoints)
       if ([1020, 1034, 2034, 2057, 1648].includes(ch.id)) {
         let cx = 0, cy = 0;
         if (ch.id === 1020) { cx = 120; cy = p2y; }
         else if (ch.id === 1034) { cx = 60; cy = p0y; }
         else if (ch.id === 2034) { cx = 80; cy = p0y; }
         else if (ch.id === 2057) { cx = 40; cy = p0y; }
         else if (ch.id === 1648) { cx = 0; cy = Math.min(p0y, p2y); }
         
         const pmx = 0.25 * p0x + 0.5 * cx + 0.25 * p2x;
         const pmy = 0.25 * p0y + 0.5 * cy + 0.25 * p2y;
         
         const c1x = 0.5 * (p0x + cx), c1y = 0.5 * (p0y + cy);
         const c2x = 0.5 * (cx + p2x), c2y = 0.5 * (cy + p2y);

         g1Path = `M ${p0x} ${p0y} Q ${c1x} ${c1y} ${pmx} ${pmy}`;
         g2Path = `M ${p2x} ${p2y} Q ${c2x} ${c2y} ${pmx} ${pmy}`;
       }

       const g1Cons = chart.conscious.some(p => p.gate === g1);
       const g1Unc = chart.unconscious.some(p => p.gate === g1);
       const g2Cons = chart.conscious.some(p => p.gate === g2);
       const g2Unc = chart.unconscious.some(p => p.gate === g2);

       const drawHalf = (pathD: string, isConscious: boolean, isUnconscious: boolean, keyPrefix: string) => {
          if (!isConscious && !isUnconscious) return;
          
          elements.push(<path d={pathD} stroke="#000" strokeWidth="8" strokeLinecap="butt" strokeLinejoin="round" fill="none" key={`${keyPrefix}-outline`} />);
          
          if (isConscious && isUnconscious) {
            elements.push(<path d={pathD} stroke="#111" strokeWidth="6" strokeLinecap="butt" strokeLinejoin="round" fill="none" key={`${keyPrefix}-b`} />);
            elements.push(<path d={pathD} stroke={COLORS.accent} strokeWidth="6" strokeLinecap="butt" strokeLinejoin="round" strokeDasharray="3 3" fill="none" key={`${keyPrefix}-r`} />);
          } else if (isConscious) {
            elements.push(<path d={pathD} stroke="#111" strokeWidth="6" strokeLinecap="butt" strokeLinejoin="round" fill="none" key={`${keyPrefix}-con`} />);
          } else if (isUnconscious) {
            elements.push(<path d={pathD} stroke={COLORS.accent} strokeWidth="6" strokeLinecap="butt" strokeLinejoin="round" fill="none" key={`${keyPrefix}-unc`} />);
          }
       };

       drawHalf(g1Path, g1Cons, g1Unc, `g1-${ch.id}`);
       drawHalf(g2Path, g2Cons, g2Unc, `g2-${ch.id}`);
    });
    
    return elements;
  };

  const drawCenters = () => {
    if (!chart) return null;
    return Object.entries(CENTER_COORDS).map(([center, def]) => {
      const isDefined = chart.definedCenters.includes(center as CenterCode);
      
      const fill = isDefined ? def.color : '#FFFFFF';
      const stroke = isDefined ? 'none' : '#94A3B8';
      const s = def.s;
      
      const drawShape = () => {
        const sw = isDefined ? "0" : "1";
        if (def.shape === 'square') {
          return <rect x={def.x - s} y={def.y - s} width={s*2} height={s*2} fill={fill} stroke={stroke} strokeWidth={sw} key="mg" />;
        } else if (def.shape === 'diamond') {
          return <polygon points={`${def.x},${def.y-s-2} ${def.x+s+2},${def.y} ${def.x},${def.y+s+2} ${def.x-s-2},${def.y}`} fill={fill} stroke={stroke} strokeWidth={sw} strokeLinejoin="round" key="mg" />;
        } else if (def.shape === 'triangle') {
          return <polygon points={`${def.x},${def.y-s} ${def.x+s},${def.y+s} ${def.x-s},${def.y+s}`} fill={fill} stroke={stroke} strokeWidth={sw} strokeLinejoin="round" key="mg" />;
        } else if (def.shape === 'triangle-down') {
          return <polygon points={`${def.x-s},${def.y-s} ${def.x+s},${def.y-s} ${def.x},${def.y+s}`} fill={fill} stroke={stroke} strokeWidth={sw} strokeLinejoin="round" key="mg" />;
        } else if (def.shape === 'triangle-left') {
          return <polygon points={`${def.x+s},${def.y-s} ${def.x+s},${def.y+s} ${def.x-s},${def.y}`} fill={fill} stroke={stroke} strokeWidth={sw} strokeLinejoin="round" key="mg" />;
        } else if (def.shape === 'triangle-right') {
          return <polygon points={`${def.x-s},${def.y-s} ${def.x+s},${def.y} ${def.x-s},${def.y+s}`} fill={fill} stroke={stroke} strokeWidth={sw} strokeLinejoin="round" key="mg" />;
        }
        return null;
      };

      return (
        <g 
          key={center} 
          className="cursor-pointer hover:opacity-85 transition-opacity"
          onClick={() => {
            guardDeepAccess(() => {
              setActiveGateId(null);
              const isDefined = chart.definedCenters.includes(center as CenterCode);
              const centerName = CENTER_NAMES[center as CenterCode];
              const desc = CENTER_DESCRIPTIONS[center as CenterCode][isDefined ? 'defined' : 'undefined'];
              setActiveDetail({
                title: centerName,
                subtitle: "Enerji Merkezi",
                badge: isDefined ? "Tanımlı (Renkli)" : "Tanımsız (Beyaz)",
                description: `Bu merkez haritanızda ${isDefined ? 'TANIMLI' : 'TANIMSIZ'} durumdadır.\n\n${desc}`
              });
            });
          }}
        >
          {drawShape()}
        </g>
      );
    });
  }

  const drawGates = () => {
    if (!chart) return null;
    return Object.entries(GATE_COORDS).map(([gateId, coords]) => {
      const gNum = parseInt(gateId);
      const isCons = chart.conscious.some(p => p.gate === gNum);
      const isUnc = chart.unconscious.some(p => p.gate === gNum);
      const isActive = isCons || isUnc;
      
      const textX = coords.x;
      const textY = coords.y;

      return (
        <g 
          key={`glabel-${gateId}`} 
          className="cursor-pointer hover:opacity-80 transition-opacity"
          onClick={() => {
            guardDeepAccess(() => {
              setActiveDetail(null);
              setActiveActivation(null);
              setActiveGateId(gNum);
            });
          }}
        >
          {isActive && <circle cx={textX} cy={textY} r={5.5} fill="#000" stroke="none" />}
          <text x={textX} y={textY} dominantBaseline="central" fontSize="8" fill={isActive ? "#FFF" : "#64748B"} stroke={isActive ? "none" : "#FFF"} strokeWidth={isActive ? "0" : "2"} paintOrder="stroke fill" fontWeight={isActive ? "900" : "bold"} textAnchor="middle">{gNum}</text>
        </g>
      );
    });
  };

  return (
    <div className="min-h-screen pt-24 pb-24 px-6 relative">
      
      

      <div className="max-w-6xl mx-auto">
        <AnalysisBackButton hasActiveResult={!!chart} />

        <div className="flex flex-col md:flex-row items-center justify-between mb-8">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-full bg-[#32D74B]/10 border border-[#32D74B]/30 flex items-center justify-center text-[#32D74B]">
              <Zap size={32} />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-white">İnsan Tasarımı Haritası</h1>
            </div>
          </div>
        </div>

        {(!showResult || !chart) ? (
          <div className="bg-black/50 backdrop-blur-md border border-white/10 p-8 rounded-3xl shadow-2xl relative overflow-hidden max-w-2xl mx-auto">
            {isAnalyzing && (
              <div className="absolute inset-0 bg-black/80 backdrop-blur-sm z-10 flex flex-col items-center justify-center text-[#32D74B]">
                <Loader2 size={48} className="animate-spin mb-4" />
                <h3 className="text-xl font-bold mb-2 animate-pulse">Vücut Grafiğiniz Çıkarılıyor...</h3>
                <p className="text-sm text-white/60">Gezegen konumları ve enerji merkezleri hesaplanıyor</p>
              </div>
            )}
            
            {error && (
              <div className="mb-6 p-4 rounded-xl bg-red-500/10 border border-red-500/30 text-red-400 text-sm flex items-center gap-3 animate-in fade-in duration-200">
                <AlertCircle size={20} className="shrink-0" />
                <span>{error}</span>
              </div>
            )}
            
            <form onSubmit={handleSubmit} className="space-y-6">

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-mystic-text-muted mb-2">Doğum Tarihi *</label>
                  <input 
                    required 
                    type="date" 
                    min="1900-01-01"
                    max="2100-12-31"
                    value={dateStr}
                    onChange={(e) => {
                      setDateStr(e.target.value);
                      setError(null);
                    }}
                    className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-base text-white focus:outline-none focus:border-[#32D74B] transition-colors touch-manipulation" 
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-mystic-text-muted mb-2">Doğum Saati *</label>
                  <SafeTimePicker value={timeStr} onChange={(val) => { setTimeStr(val); setError(null); }} required />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-mystic-text-muted mb-2">Doğduğunuz Şehir *</label>
                <LocationAutocomplete
                  onSelect={(c) => {
                    setCity(c);
                    setError(null);
                  }}
                  defaultDisplay={city ? city.name : ''}
                  className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-[#32D74B] transition-colors"
                />
              </div>

              <button type="submit" className="w-full bg-[#32D74B] hover:bg-[#16a34a] text-white font-bold text-lg py-4 rounded-xl transition-all shadow-[0_0_20px_rgba(50,215,75,0.3)] mt-4 cursor-pointer">
                Haritayı Hesapla
              </button>
            </form>
          </div>
        ) : chart && (
          <div className="space-y-8 animate-in fade-in slide-in-from-bottom-8 duration-700">
            <div className="bg-black/50 backdrop-blur-md border border-white/10 p-8 rounded-3xl shadow-2xl">
              
               <div className="flex flex-col items-center justify-center mb-10">
                  <h2 className="text-3xl font-serif text-white mb-2">Kişisel Haritanız</h2>
                  <p className="text-mystic-text-muted mb-4">{dateStr} • {timeStr} • {city ? city.name : ''}</p>
                  <div className="flex flex-wrap items-center gap-3">
                    {isApprenticeOrAbove ? (
                      <button 
                        onClick={async () => {
                          await downloadHumanDesignPDF(
                            chart,
                            city ? city.name : '',
                            `${dateStr.split('-').reverse().join('.')} ${timeStr}`,
                            gatesData || undefined
                          );
                        }}
                        className="text-xs sm:text-sm px-5 py-2.5 bg-gradient-to-r from-[#D4AF37] to-[#B8860B] hover:from-[#E5C158] hover:to-[#D4AF37] rounded-full text-black font-bold transition-all whitespace-nowrap flex items-center justify-center gap-2"
                      >
                        <Download size={16} />
                        PDF Raporu İndir
                      </button>
                    ) : (
                      <button 
                        onClick={() => {
                          const query = new URLSearchParams({
                            type: 'human-design',
                            date: dateStr,
                            time: timeStr,
                            city: city?.name || '',
                            lat: (city?.lat || '').toString(),
                            lon: (city?.lon || '').toString(),
                            tz: city?.tz || '',
                            email: user?.email || ''
                          }).toString();

                          if (!user) {
                            saveDraftAndPromptAuth('checkout');
                            return;
                          }
                          router.push(`/checkout/guest?${query}`);
                        }}
                        className="text-xs sm:text-sm px-5 py-2.5 bg-gradient-to-r from-[#D4AF37] to-[#B8860B] hover:from-[#E5C158] hover:to-[#D4AF37] rounded-full text-black font-bold transition-all whitespace-nowrap flex items-center justify-center gap-2 shadow-lg shadow-[#D4AF37]/20 cursor-pointer"
                      >
                        <Lock size={14} />
                        Kapsamlı Raporu Aç (555 TL • 24 Saat + PDF)
                      </button>
                    )}
                    <button 
                      onClick={() => {
                        setChart(null);
                        setSynthesisReport(null);
                        setActiveTab('bodygraph');
                        setShowResult(false);
                      }} 
                      className="text-xs sm:text-sm px-5 py-2.5 bg-white/5 hover:bg-white/10 rounded-full text-white transition-colors border border-white/10 whitespace-nowrap text-center"
                    >
                      Yeni Hesaplama
                    </button>
                  </div>
               </div>

              {/* Tab Switcher - Yalnızca Usta / Admin seviyesinde görünür */}
              {isMasterOrAdmin && (
                <div className="flex items-center justify-center gap-3 mb-8 bg-white/5 p-1.5 rounded-2xl border border-white/10 max-w-md mx-auto">
                  <button
                    type="button"
                    onClick={() => setActiveTab('bodygraph')}
                    className={`flex-1 py-2.5 px-4 rounded-xl font-medium text-sm transition-all flex items-center justify-center gap-2 ${
                      activeTab === 'bodygraph'
                        ? 'bg-[#32D74B] text-black font-bold shadow-lg shadow-[#32D74B]/20'
                        : 'text-gray-400 hover:text-white hover:bg-white/5'
                    }`}
                  >
                    <Zap size={16} />
                    Tasarım Şeması
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveTab('synthesis')}
                    className={`flex-1 py-2.5 px-4 rounded-xl font-medium text-sm transition-all flex items-center justify-center gap-2 relative ${
                      activeTab === 'synthesis'
                        ? 'bg-gradient-to-r from-amber-400 via-emerald-400 to-teal-400 text-black font-bold shadow-lg shadow-amber-400/20'
                        : 'text-gray-400 hover:text-white hover:bg-white/5'
                    }`}
                  >
                    <Sparkles size={16} />
                    Kozmik Sentez (Astro-HD)
                    <span className="absolute -top-1 -right-1 flex h-2.5 w-2.5">
                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-75"></span>
                      <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-amber-500"></span>
                    </span>
                  </button>
                </div>
              )}

              {(!isMasterOrAdmin || activeTab === 'bodygraph') && (
                <div className="space-y-8 animate-in fade-in duration-500">
                  <div className="flex flex-col lg:flex-row justify-center items-start gap-8 mb-10">
                    {/* Left Column - Design */}
                    {/* Left Column - Design */}
                    <div className="w-full lg:w-48 bg-black/40 border border-white/5 rounded-2xl p-4 flex flex-col gap-2">
                      <h3 className="text-center font-bold uppercase tracking-wider text-[#E63946] mb-2 text-sm">Design</h3>
                      {chart.unconscious.map((p, i) => (
                        <div 
                          key={`unc-${i}`} 
                          className="flex items-center justify-between px-2 py-1 bg-white/5 rounded border border-white/5 cursor-pointer hover:bg-white/10 hover:border-[#E63946]/30 transition-all"
                          onClick={() => {
                            guardDeepAccess(() => {
                              setActiveDetail(null);
                              setActiveGateId(p.gate);
                              setActiveActivation({
                                side: 'design',
                                planet: p.planet,
                                gate: p.gate,
                                line: p.line,
                                fixation: p.fixation,
                                isRetrograde: p.isRetrograde
                              });
                            });
                          }}
                        >
                          <div className="flex items-center gap-1.5">
                            <span className="text-xl font-bold text-[#E63946]">{PLANET_SYMBOLS[p.planet]}</span>
                            {p.isRetrograde && (
                              <span className="text-[10px] font-extrabold px-1 py-0.2 bg-amber-500/20 text-amber-300 rounded border border-amber-500/30" title="Retrograd (Geri Hareket)">
                                R
                              </span>
                            )}
                          </div>
                          <div className="flex items-center gap-1.5">
                            <span className="text-sm font-bold text-[#E63946]">{p.gate}.{p.line}</span>
                            {p.fixation === 'exalted' && (
                              <span className="text-xs font-bold text-emerald-400" title="Yücelim (Exaltation ▲)">▲</span>
                            )}
                            {p.fixation === 'detriment' && (
                              <span className="text-xs font-bold text-rose-400" title="Düşüş (Detriment ▼)">▼</span>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>

                    {/* Center SVG BodyGraph */}
                    <div className="w-full max-w-md aspect-[320/540] bg-gradient-to-b from-[#e6c27a] to-[#c59b3f] rounded-3xl border border-white/10 shadow-2xl overflow-hidden relative">
                      <svg width="100%" height="100%" viewBox="40 10 320 540" className="absolute inset-0">
                        {drawChannels()}
                        {drawCenters()}
                        {drawGates()}
                      </svg>
                    </div>

                    {/* Right Column - Personality */}
                    <div className="w-full lg:w-48 bg-black/40 border border-white/5 rounded-2xl p-4 flex flex-col gap-2">
                      <h3 className="text-center font-bold uppercase tracking-wider text-white mb-2 text-sm">Personality</h3>
                      {chart.conscious.map((p, i) => (
                        <div 
                          key={`con-${i}`} 
                          className="flex items-center justify-between px-2 py-1 bg-white/5 rounded border border-white/5 cursor-pointer hover:bg-white/10 hover:border-white/20 transition-all"
                          onClick={() => {
                            guardDeepAccess(() => {
                              setActiveDetail(null);
                              setActiveGateId(p.gate);
                              setActiveActivation({
                                side: 'personality',
                                planet: p.planet,
                                gate: p.gate,
                                line: p.line,
                                fixation: p.fixation,
                                isRetrograde: p.isRetrograde
                              });
                            });
                          }}
                        >
                          <div className="flex items-center gap-1.5">
                            {p.fixation === 'exalted' && (
                              <span className="text-xs font-bold text-emerald-400" title="Yücelim (Exaltation ▲)">▲</span>
                            )}
                            {p.fixation === 'detriment' && (
                              <span className="text-xs font-bold text-rose-400" title="Düşüş (Detriment ▼)">▼</span>
                            )}
                            <span className="text-sm font-bold text-white">{p.gate}.{p.line}</span>
                          </div>
                          <div className="flex items-center gap-1.5">
                            {p.isRetrograde && (
                              <span className="text-[10px] font-extrabold px-1 py-0.2 bg-amber-500/20 text-amber-300 rounded border border-amber-500/30" title="Retrograd (Geri Hareket)">
                                R
                              </span>
                            )}
                            <span className="text-xl font-bold text-white">{PLANET_SYMBOLS[p.planet]}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Rave I'Ching Çizgi Fiksasyonları Açıklama Rehberi (Dünya Standardı) */}
                  <div className="max-w-2xl mx-auto mb-10 p-4 bg-gradient-to-r from-emerald-500/10 via-black/40 to-rose-500/10 border border-white/10 rounded-2xl">
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center gap-2 text-amber-300 font-semibold text-sm">
                        <span>✦</span>
                        <h4>Rave I&apos;Ching Çizgi Fiksasyonları Rehberi (Resmi Standart)</h4>
                      </div>
                      <span className="text-[11px] text-stone-400 bg-white/5 px-2 py-0.5 rounded border border-white/10">384 Çizgi Rezonansı</span>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs text-stone-300">
                      <div className="flex items-start gap-2 bg-black/40 p-2.5 rounded-xl border border-emerald-500/20">
                        <span className="text-emerald-400 font-bold text-sm">▲</span>
                        <div>
                          <span className="font-bold text-emerald-300">Yücelim (Exaltation):</span>
                          <p className="mt-0.5 text-stone-400 leading-relaxed text-[11px]">
                            Gezegen, bu çizginin en saf, yapıcı ve yüksek titreşimli potansiyelini aktive eder.
                          </p>
                        </div>
                      </div>
                      <div className="flex items-start gap-2 bg-black/40 p-2.5 rounded-xl border border-rose-500/20">
                        <span className="text-rose-400 font-bold text-sm">▼</span>
                        <div>
                          <span className="font-bold text-rose-300">Düşüş (Detriment):</span>
                          <p className="mt-0.5 text-stone-400 leading-relaxed text-[11px]">
                            Gezegen, bu çizginin gölge, içsel sınav ve deneyimsel arınma gerektiren tarafını çalıştırır.
                          </p>
                        </div>
                      </div>
                      <div className="flex items-start gap-2 bg-black/40 p-2.5 rounded-xl border border-amber-500/20">
                        <span className="text-amber-400 font-bold text-xs bg-amber-500/20 px-1.5 py-0.5 rounded">R</span>
                        <div>
                          <span className="font-bold text-amber-300">Retrograd (Geri):</span>
                          <p className="mt-0.5 text-stone-400 leading-relaxed text-[11px]">
                            Gezegen gökyüzünde geri harekettedir; enerjisi içe dönük ve derin karmik süreçleri temsil eder.
                          </p>
                        </div>
                      </div>
                    </div>
                    <p className="mt-2 text-[10px] text-stone-400 italic text-center">
                      * Yanında ok bulunmayan kapılar bu çizginin fiksasyonuna tabi değildir; temel potansiyeli nötr ve dengelidir.
                    </p>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
                    <div 
                      className="bg-white/5 p-4 rounded-2xl border border-white/10 cursor-pointer hover:bg-white/10 transition-colors relative"
                      onClick={() => {
                        guardBasicSummaryAccess(() => {
                          setActiveGateId(null);
                          const match = HD_DETAILS_MAP[normalizeHDKey(chart.type)];
                          setActiveDetail({
                            title: chart.type,
                            subtitle: match?.subtitle || "Tür / Tip (Ücretsiz Özet)",
                            description: match?.description || ""
                          });
                        });
                      }}
                    >
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-mystic-text-muted text-sm">Tür</span>
                        {!user ? (
                          <Lock size={12} className="text-amber-400/80" />
                        ) : (
                          <span className="text-[10px] px-1.5 py-0.5 rounded bg-emerald-500/15 text-emerald-400 font-bold">Ücretsiz Özet</span>
                        )}
                      </div>
                      <span className="text-lg font-bold text-white">{chart.type}</span>
                    </div>
                    <div 
                      className="bg-white/5 p-4 rounded-2xl border border-white/10 cursor-pointer hover:bg-white/10 transition-colors relative"
                      onClick={() => {
                        guardDeepAccess(() => {
                          setActiveGateId(null);
                          const match = HD_DETAILS_MAP[normalizeHDKey(chart.authority)];
                          setActiveDetail({
                            title: chart.authority,
                            subtitle: match?.subtitle || "İç Otorite",
                            description: match?.description || ""
                          });
                        });
                      }}
                    >
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-mystic-text-muted text-sm">İç Otorite</span>
                        {!isApprenticeOrAbove && <Lock size={12} className="text-amber-400/80" />}
                      </div>
                      <span className="text-lg font-bold text-white">{chart.authority}</span>
                    </div>
                    <div 
                      className="bg-white/5 p-4 rounded-2xl border border-white/10 cursor-pointer hover:bg-white/10 transition-colors relative"
                      onClick={() => {
                        guardDeepAccess(() => {
                          setActiveGateId(null);
                          const match = HD_DETAILS_MAP[normalizeHDKey(chart.strategy)];
                          setActiveDetail({
                            title: chart.strategy,
                            subtitle: match?.subtitle || "Strateji",
                            description: match?.description || ""
                          });
                        });
                      }}
                    >
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-mystic-text-muted text-sm">Strateji</span>
                        {!isApprenticeOrAbove && <Lock size={12} className="text-amber-400/80" />}
                      </div>
                      <span className="text-lg font-bold text-white">{chart.strategy}</span>
                    </div>
                    <div 
                      className="bg-white/5 p-4 rounded-2xl border border-white/10 cursor-pointer hover:bg-white/10 transition-colors relative"
                      onClick={() => {
                        guardDeepAccess(() => {
                          setActiveGateId(null);
                          const match = getProfileDetails(chart.profile);
                          setActiveDetail({
                            title: `Profil ${chart.profile}`,
                            subtitle: match.subtitle,
                            description: match.description
                          });
                        });
                      }}
                    >
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-mystic-text-muted text-sm">Profil</span>
                        {!isApprenticeOrAbove && <Lock size={12} className="text-amber-400/80" />}
                      </div>
                      <span className="text-lg font-bold text-white">{chart.profile}</span>
                    </div>
                    <div 
                      className="bg-white/5 p-4 rounded-2xl border border-white/10 cursor-pointer hover:bg-white/10 transition-colors relative"
                      onClick={() => {
                        guardDeepAccess(() => {
                          setActiveGateId(null);
                          const match = HD_DETAILS_MAP[normalizeHDKey(chart.signature)];
                          setActiveDetail({
                            title: chart.signature,
                            subtitle: match?.subtitle || "İmza (Hizalanma Ödülü)",
                            description: match?.description || ""
                          });
                        });
                      }}
                    >
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-mystic-text-muted text-sm">İmza</span>
                        {!isApprenticeOrAbove && <Lock size={12} className="text-amber-400/80" />}
                      </div>
                      <span className="text-lg font-bold text-white">{chart.signature}</span>
                    </div>
                    <div 
                      className="bg-white/5 p-4 rounded-2xl border border-white/10 cursor-pointer hover:bg-white/10 transition-colors relative"
                      onClick={() => {
                        guardDeepAccess(() => {
                          setActiveGateId(null);
                          const match = HD_DETAILS_MAP[normalizeHDKey(chart.notSelfTheme, chart.type)];
                          setActiveDetail({
                            title: chart.notSelfTheme,
                            subtitle: match?.subtitle || "Benlik Olmayan Tema",
                            description: match?.description || ""
                          });
                        });
                      }}
                    >
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-mystic-text-muted text-sm">Benlik Olmayan Tema</span>
                        {!isApprenticeOrAbove && <Lock size={12} className="text-amber-400/80" />}
                      </div>
                      <span className="text-lg font-bold text-white">{chart.notSelfTheme}</span>
                    </div>
                    <div 
                      className="bg-white/5 p-4 rounded-2xl border border-white/10 lg:col-span-2 cursor-pointer hover:bg-white/10 transition-colors relative"
                      onClick={() => {
                        guardDeepAccess(() => {
                          setActiveGateId(null);
                          const match = getIncarnationCrossDetails(chart.incarnationCross);
                          setActiveDetail({
                            title: chart.incarnationCross,
                            subtitle: match.subtitle,
                            description: match.description
                          });
                        });
                      }}
                    >
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-mystic-text-muted text-sm">Enkarnasyon Haçı</span>
                        {!isApprenticeOrAbove && <Lock size={12} className="text-amber-400/80" />}
                      </div>
                      <span className="text-lg font-bold text-white">{chart.incarnationCross}</span>
                    </div>
                  </div>

                  {/* Bütünsel Yorum (Holistic Synthesis) - Model A 3 Katmanlı Huni */}
                  {(() => {
                    const synthesis = getHolisticSynthesisText(chart.type);
                    if (!user) {
                      return (
                        <div className="bg-gradient-to-r from-amber-950/25 via-black/50 to-emerald-950/25 rounded-3xl border border-[#D4AF37]/30 p-6 md:p-8 text-center mb-8">
                          <div className="w-12 h-12 rounded-2xl bg-[#D4AF37]/15 border border-[#D4AF37]/35 flex items-center justify-center text-[#D4AF37] mx-auto mb-3">
                            <Lock size={22} />
                          </div>
                          <h3 className="text-xl md:text-2xl font-serif text-white font-bold mb-2">
                            Temel Tip Özetinizi Görmek İçin Giriş Yapın
                          </h3>
                          <p className="text-sm text-mystic-text-muted max-w-xl mx-auto mb-5 leading-relaxed">
                            Harita şemanız hesaplandı. Enerji tipinizin temel özetini ücretsiz okumak ve kapsamlı kapı/çizgi analizlerine erişmek için ücretsiz üye olun veya giriş yapın.
                          </p>
                          <button
                            type="button"
                            onClick={() => saveDraftAndPromptAuth('preview')}
                            className="px-6 py-3 rounded-xl bg-gradient-to-r from-[#D4AF37] to-[#B8860B] hover:brightness-110 text-black font-bold text-sm shadow-lg shadow-[#D4AF37]/20 cursor-pointer"
                          >
                            Ücretsiz Giriş Yap / Üye Ol
                          </button>
                        </div>
                      );
                    }
                    return (
                      <div className="bg-gradient-to-r from-emerald-950/20 to-teal-950/20 rounded-3xl border border-emerald-500/10 p-6 md:p-8 space-y-6 mb-8 text-left">
                        <div className="flex items-center justify-between gap-3 flex-wrap">
                          <div className="flex items-center gap-3">
                            <div className="w-2 h-8 rounded-full bg-[#32D74B]" />
                            <h3 className="text-2xl font-serif text-white font-bold">{synthesis.title}</h3>
                          </div>
                          {!isApprenticeOrAbove && (
                            <span className="text-xs px-3 py-1 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 font-semibold">
                              Ücretsiz Temel Özet
                            </span>
                          )}
                        </div>
                        <div className="space-y-4 text-gray-300 leading-relaxed text-[15px] md:text-base">
                          <p>{synthesis.text1}</p>
                          {isApprenticeOrAbove ? (
                            <p>{synthesis.text2}</p>
                          ) : (
                            <div className="mt-4 pt-5 border-t border-white/10 bg-black/35 rounded-2xl p-5 flex flex-col md:flex-row items-center justify-between gap-4">
                              <div>
                                <h4 className="text-white font-bold text-base flex items-center gap-2 mb-1">
                                  <Lock size={16} className="text-[#D4AF37]" />
                                  <span>26 Gezegen/Kapı Aktivasyonu, 9 Enerji Merkezi &amp; Astro-HD Sentezi Kilitli</span>
                                </h4>
                                <p className="text-xs text-mystic-text-muted leading-relaxed">
                                  Haritanızdaki tüm kapı ve çizgi fiksasyonlarını (Yücelim/Düşüş sınavları), otorite-profil-enkarnasyon haçı detaylarını ve indirilebilir PDF raporunu 24 saat sınırsız açın.
                                </p>
                              </div>
                              <button
                                type="button"
                                onClick={() => setShowLockModal(true)}
                                className="shrink-0 px-5 py-3 rounded-xl bg-gradient-to-r from-[#D4AF37] to-[#B8860B] hover:brightness-110 text-black font-bold text-xs sm:text-sm shadow-lg shadow-[#D4AF37]/20 cursor-pointer"
                              >
                                Kapsamlı Raporu Aç (555 TL)
                              </button>
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  })()}
                </div>
              )}

              {isMasterOrAdmin && activeTab === 'synthesis' && (
                <div className="space-y-8 animate-in fade-in duration-500 text-left">
                  {/* Hero Introduction */}
                  <div className="bg-gradient-to-r from-amber-500/10 via-emerald-500/10 to-teal-500/10 rounded-3xl border border-white/10 p-6 md:p-8">
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-4">
                      <div>
                        <div className="flex items-center gap-2 text-amber-400 font-semibold text-sm mb-1">
                          <Sparkles size={18} />
                          <span>Kozmik Sentez & Entegrasyon</span>
                        </div>
                        <h2 className="text-2xl md:text-3xl font-serif font-bold text-white">
                          Astroloji Evleri × Human Design Kapıları
                        </h2>
                      </div>
                      <div className="px-4 py-2 bg-white/5 border border-white/10 rounded-full text-xs text-gray-300 self-start md:self-auto">
                        64 Genetik Kod × 12 Yaşam Arenası
                      </div>
                    </div>
                    <p className="text-gray-300 leading-relaxed text-sm md:text-base">
                      Human Design’daki 64 Kapı, Tropical Zodyak’ın 360 derecesiyle matematiksel olarak birebir örtüşür. 
                      Astrolojik <strong className="text-white">Evler</strong> enerjinizin <em>hangi somut hayat sahnesinde</em> oynandığını gösterirken, 
                      Human Design <strong className="text-white">Kapıları</strong> bu enerjinin <em>hangi genetik işletim sistemiyle</em> aktığını ifade eder. 
                      Gezegen açıları (kareler, üçgenler) ise bu kapıların armağan mı yoksa gölge frekansından mı tetiklendiğini belirler.
                    </p>
                  </div>

                  {synthesisReport ? (
                    <>
                      {/* 3 Sentez Özet Kartı */}
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        {/* Dominant Ev */}
                        <div className="bg-white/5 border border-amber-500/20 rounded-2xl p-6 relative overflow-hidden">
                          <div className="w-10 h-10 rounded-xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-400 mb-4">
                            <Compass size={20} />
                          </div>
                          <span className="text-xs font-bold uppercase tracking-widest text-amber-400 block mb-1">
                            Ana Yaşam Sahnesi
                          </span>
                          <h3 className="text-lg font-bold text-white mb-2">
                            {synthesisReport.dominantLifeArea.title}
                          </h3>
                          <p className="text-gray-300 text-sm leading-relaxed">
                            {synthesisReport.dominantLifeArea.description}
                          </p>
                        </div>

                        {/* En Yüksek Armağan */}
                        <div className="bg-white/5 border border-emerald-500/20 rounded-2xl p-6 relative overflow-hidden">
                          <div className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400 mb-4">
                            <Award size={20} />
                          </div>
                          <span className="text-xs font-bold uppercase tracking-widest text-emerald-400 block mb-1">
                            En Yüksek Armağan Kapısı
                          </span>
                          <h3 className="text-lg font-bold text-white mb-2">
                            {synthesisReport.highestGiftGate.gate}. Kapı - {synthesisReport.highestGiftGate.gateName}
                          </h3>
                          <p className="text-gray-300 text-sm leading-relaxed">
                            {synthesisReport.highestGiftGate.description}
                          </p>
                        </div>

                        {/* Büyük Tekamül Sınavı */}
                        <div className="bg-white/5 border border-rose-500/20 rounded-2xl p-6 relative overflow-hidden">
                          <div className="w-10 h-10 rounded-xl bg-rose-500/10 border border-rose-500/30 flex items-center justify-center text-rose-400 mb-4">
                            <ShieldAlert size={20} />
                          </div>
                          <span className="text-xs font-bold uppercase tracking-widest text-rose-400 block mb-1">
                            Büyük Tekamül Sınavı
                          </span>
                          <h3 className="text-lg font-bold text-white mb-2">
                            {synthesisReport.majorGrowthChallengeGate.gate}. Kapı - {synthesisReport.majorGrowthChallengeGate.gateName}
                          </h3>
                          <p className="text-gray-300 text-sm leading-relaxed">
                            {synthesisReport.majorGrowthChallengeGate.description}
                          </p>
                        </div>
                      </div>

                      {/* 🎯 KÖK DAVRANIŞ TEŞHİSİ (Doğrudan Çizgi Davranış Mekanizması & Çıkış Reçetesi) */}
                      {synthesisReport.keyBehavioralDiagnoses && synthesisReport.keyBehavioralDiagnoses.length > 0 && (
                        <div className="space-y-4">
                          <div className="flex flex-col md:flex-row md:items-center justify-between gap-2">
                            <div>
                              <div className="flex items-center gap-2 text-rose-400 font-bold text-xs uppercase tracking-wider mb-1">
                                <ShieldAlert size={16} />
                                <span>Kişiselleştirilmiş Davranış & Kök Teşhis</span>
                              </div>
                              <h3 className="text-xl md:text-2xl font-serif font-bold text-white">
                                Sende Geçerli Olan Davranış Mekanizması
                              </h3>
                            </div>
                            <p className="text-xs text-gray-400 max-w-md">
                              Genel olasılıklar yerine, Human Design çizginizin belirlediği somut reaktif davranışınız ve çıkış reçetesi:
                            </p>
                          </div>

                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            {synthesisReport.keyBehavioralDiagnoses.map((diag, dIdx) => (
                              <div
                                key={`diag-${diag.planetKey}-${dIdx}`}
                                className="bg-gradient-to-b from-white/[0.07] to-white/[0.02] border border-white/10 rounded-2xl p-5 space-y-3.5 hover:border-amber-400/30 transition-all"
                              >
                                <div className="flex items-start justify-between gap-3 pb-3 border-b border-white/10">
                                  <div className="flex items-center gap-3">
                                    <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-amber-500/20 to-rose-500/20 border border-white/10 flex items-center justify-center text-2xl text-white">
                                      {diag.symbol}
                                    </div>
                                    <div>
                                      <h4 className="font-bold text-white text-base flex items-center gap-2">
                                        {diag.planetName}
                                        <span className="text-xs px-2 py-0.5 rounded-full bg-white/10 text-amber-300 font-medium">
                                          {diag.house}. Ev ({diag.houseTheme})
                                        </span>
                                      </h4>
                                      <span className="text-xs text-gray-400 font-medium">
                                        Kapı {diag.gate} ({diag.gateName})
                                      </span>
                                    </div>
                                  </div>
                                  <div className="text-right">
                                    <span className="inline-block px-2.5 py-1 rounded-lg bg-amber-400/15 border border-amber-400/30 text-amber-300 text-xs font-bold">
                                      {diag.lineArchetype}
                                    </span>
                                  </div>
                                </div>

                                {/* 🎯 Doğrudan Teşhis (Gereksiz açılar ve genel ihtimaller kaldırıldı) */}
                                <div className="bg-rose-950/25 rounded-xl p-4 border border-rose-500/30 space-y-2">
                                  <div className="flex items-center justify-between">
                                    <span className="text-xs font-bold uppercase tracking-wider text-rose-400 flex items-center gap-1.5">
                                      <span>🎯 Sende Çalışan Davranış Refleksi</span>
                                    </span>
                                    <span className="text-[10px] bg-rose-500/20 text-rose-300 px-2.5 py-0.5 rounded-full border border-rose-500/30 font-semibold">
                                      Kök Korku: {diag.rootFear.split(',')[0]}
                                    </span>
                                  </div>
                                  <p className="text-sm text-rose-100 leading-relaxed font-medium">
                                    {diag.preciseBehavioralDiagnosis}
                                  </p>
                                </div>

                                <div className="bg-emerald-950/20 rounded-xl p-3.5 border border-emerald-500/30 flex items-start gap-2.5">
                                  <span className="text-emerald-400 text-base mt-0.5">💡</span>
                                  <div>
                                    <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-400 block mb-0.5">
                                      Çıkış Yolu & Hizalanma Reçetesi
                                    </span>
                                    <p className="text-xs text-emerald-100/90 leading-relaxed">
                                      {diag.actionableRemedy}
                                    </p>
                                  </div>
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* Gezegen Çapraz Okuma Matrisi */}
                      <div className="space-y-4">
                        <div className="flex items-center justify-between">
                          <h3 className="text-xl font-serif font-bold text-white flex items-center gap-2">
                            <Layers size={20} className="text-[#32D74B]" />
                            Gezegen Bazlı Çapraz Okuma Matrisi (Tüm Kapı & Çizgiler)
                          </h3>
                          <span className="text-xs text-gray-400">Detaylar için kapı kartlarına tıklayın</span>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          {synthesisReport.items.map((item, idx) => (
                            <div
                              key={`synth-${item.planetKey}-${idx}`}
                              onClick={() => {
                                setActiveDetail(null);
                                setActiveGateId(item.gate);
                              }}
                              className="bg-black/40 border border-white/10 hover:border-white/20 rounded-2xl p-5 cursor-pointer transition-all hover:bg-white/5 group"
                            >
                              <div className="flex items-start justify-between gap-3 mb-3">
                                <div className="flex items-center gap-3">
                                  <div className="w-10 h-10 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center text-xl text-white group-hover:scale-105 transition-transform">
                                    {item.symbol}
                                  </div>
                                  <div>
                                    <h4 className="font-bold text-white text-base flex items-center gap-2">
                                      {item.planetName}
                                      {item.sign && (
                                        <span className="text-xs px-2 py-0.5 rounded-full bg-white/10 text-gray-300 font-normal">
                                          {item.sign}
                                        </span>
                                      )}
                                    </h4>
                                    <span className="text-xs text-amber-300/80 font-medium">
                                      {item.house}. Ev ({item.houseTheme})
                                    </span>
                                  </div>
                                </div>

                                <div className="text-right">
                                  <span className="inline-block px-2.5 py-1 rounded-lg bg-[#32D74B]/15 border border-[#32D74B]/30 text-[#32D74B] text-xs font-bold">
                                    Kapı {item.gate}.{item.line}
                                  </span>
                                  <span className="block text-[11px] text-gray-400 mt-1">
                                    {item.center}
                                  </span>
                                </div>
                              </div>

                              <div className="bg-black/30 rounded-xl p-3.5 mb-3 border border-white/5 space-y-1.5">
                                <div className="flex items-center justify-between text-[11px]">
                                  <span className="text-amber-300 font-semibold">{item.lineArchetype}</span>
                                  <span className="text-rose-400/90 text-[10px] font-medium">Kök Korku: {item.rootFear.split(',')[0]}</span>
                                </div>
                                <p className="text-xs text-gray-200 leading-relaxed font-medium">
                                  {item.preciseBehavioralDiagnosis}
                                </p>
                              </div>

                              <div className="flex items-center justify-between text-[11px] pt-1 border-t border-white/5">
                                <div className="text-emerald-400/90 truncate max-w-[48%]">
                                  <span className="text-gray-500">Armağan:</span> {item.giftPotential}
                                </div>
                                <div className="text-rose-400/90 truncate max-w-[48%] text-right">
                                  <span className="text-gray-500">Gölge:</span> {item.shadowWarning}
                                </div>
                              </div>

                              {item.aspects.length > 0 && (
                                <div className="mt-2.5 pt-2 border-t border-white/5 flex flex-wrap gap-1.5">
                                  {item.aspects.map((asp, aIdx) => (
                                    <span
                                      key={`asp-${aIdx}`}
                                      className={`text-[10px] px-2 py-0.5 rounded-md border ${
                                        asp.nature === 'harmonious'
                                          ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300'
                                          : asp.nature === 'challenging'
                                          ? 'bg-rose-500/10 border-rose-500/30 text-rose-300'
                                          : 'bg-white/5 border-white/10 text-gray-300'
                                      }`}
                                    >
                                      {asp.targetPlanet} ile {asp.type}
                                    </span>
                                  ))}
                                </div>
                              )}
                            </div>
                          ))}
                        </div>
                      </div>
                    </>
                  ) : (
                    <div className="flex flex-col items-center justify-center p-12 bg-black/30 rounded-2xl border border-white/10">
                      <Loader2 size={32} className="animate-spin text-[#32D74B] mb-3" />
                      <p className="text-sm text-gray-300">Kozmik sentez verileri hesaplanıyor...</p>
                    </div>
                  )}
                </div>
              )}
              
              <div className="flex justify-center mt-8">
                <button 
                  onClick={() => {
                    setShowResult(false);
                    setActiveDetail(null);
                    setActiveGateId(null);
                    setActiveActivation(null);
                    setSynthesisReport(null);
                    setActiveTab('bodygraph');
                  }} 
                  className="text-[#32D74B] hover:text-white transition-colors underline text-sm"
                >
                  Yeni Bir Harita Hesapla
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* SIDEBAR for Details */}
      <div 
        className={`fixed inset-y-0 right-0 w-full md:w-[420px] bg-[#0F172A]/95 backdrop-blur-xl border-l border-white/10 shadow-2xl z-50 transform transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${(activeGateId || activeDetail) ? 'translate-x-0' : 'translate-x-full'}`}
      >
        {activeGateId && (
          <div className="h-full flex flex-col p-6 overflow-y-auto custom-scrollbar">
            <div className="flex justify-between items-center mb-6">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-2xl bg-[#32D74B]/20 flex items-center justify-center border border-[#32D74B]/30 shrink-0">
                  <span className="text-[#32D74B] font-bold text-lg font-mono">
                    {activeActivation ? `${activeActivation.gate}.${activeActivation.line}` : activeGateId}
                  </span>
                </div>
                {activeActivation ? (
                  <div>
                    <span className="text-[11px] uppercase tracking-wider text-stone-400 font-semibold block">
                      Kişisel Aktivasyon Detayı
                    </span>
                    <h3 className="text-base font-bold text-white flex items-center gap-1.5 leading-tight">
                      <span className={activeActivation.side === 'design' ? 'text-[#E63946]' : 'text-white'}>
                        {PLANET_SYMBOLS[activeActivation.planet]}
                      </span>
                      {PLANET_METADATA[activeActivation.planet]?.name || activeActivation.planet}
                    </h3>
                  </div>
                ) : (
                  <div>
                    <span className="text-[11px] uppercase tracking-wider text-stone-400 font-semibold block">
                      Human Design Kapısı
                    </span>
                    <h3 className="text-base font-bold text-white">
                      Kapı {activeGateId}
                    </h3>
                  </div>
                )}
              </div>
              <button 
                onClick={() => {
                  setActiveGateId(null);
                  setActiveActivation(null);
                }}
                className="p-2 bg-white/5 hover:bg-white/10 rounded-full text-white/60 hover:text-white transition-colors"
              >
                <X size={20} />
              </button>
            </div>
            
            {activeGateData ? (
              <div className="space-y-6 animate-in fade-in slide-in-from-right-4 duration-500 delay-150 fill-mode-both text-left">
                {/* 1. ÖZEL GEZEGEN & ÇİZGİ AKTİVASYON BÖLÜMÜ (Eğer sütundan tıklandıysa) */}
                {activeActivation && (
                  <div className="space-y-4">
                    {/* Kart 1: Gezegen & Çizgi Başlığı + Rozetler */}
                    <div className="bg-gradient-to-br from-white/10 via-black/40 to-white/5 rounded-2xl p-4 border border-white/10">
                      <div className="flex flex-wrap items-center gap-1.5 mb-3">
                        {/* Sütun Rozeti */}
                        <span className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full border ${activeActivation.side === 'design' ? 'bg-[#E63946]/15 text-[#E63946] border-[#E63946]/30' : 'bg-white/10 text-stone-200 border-white/20'}`}>
                          {activeActivation.side === 'design' ? '🔴 Tasarım (Design) • Bilinçdışı Beden' : '⚪ Kişilik (Personality) • Bilinçli Zihin'}
                        </span>

                        {/* Fiksasyon Rozeti */}
                        {activeActivation.fixation === 'exalted' && (
                          <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 flex items-center gap-1">
                            <span>▲</span> Yücelim (Exaltation)
                          </span>
                        )}
                        {activeActivation.fixation === 'detriment' && (
                          <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-rose-500/15 text-rose-400 border border-rose-500/30 flex items-center gap-1">
                            <span>▼</span> Düşüş (Detriment)
                          </span>
                        )}
                        {activeActivation.fixation === 'none' && (
                          <span className="text-[11px] font-medium px-2 py-0.5 rounded-full bg-white/5 text-stone-400 border border-white/10">
                            Dengeli / Nötr Akış
                          </span>
                        )}

                        {/* Retrograd Rozeti */}
                        {activeActivation.isRetrograde && (
                          <span className="text-[11px] font-extrabold px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-300 border border-amber-500/30 flex items-center gap-1">
                            <span>⟲ R</span> Retrograd (Geri)
                          </span>
                        )}
                      </div>

                      <p className="text-xs text-stone-300 leading-relaxed">
                        Bu aktivasyon, doğum haritanızda <strong className="text-white">{PLANET_METADATA[activeActivation.planet]?.name}</strong> enerjisinin <strong className="text-white">{activeActivation.gate}. Kapı</strong> ve <strong className="text-white">{activeActivation.line}. Çizgi</strong> üzerinden tezahür ettiğini gösterir.
                      </p>
                    </div>

                    {/* Bilinç Katmanı (Tasarım vs Kişilik Derin Yorumu) */}
                    <div className={`p-4 rounded-xl border ${activeActivation.side === 'design' ? 'bg-[#E63946]/10 border-[#E63946]/20' : 'bg-white/5 border-white/10'}`}>
                      <h4 className="text-xs font-bold uppercase tracking-wider mb-1 flex items-center gap-1.5 text-stone-200">
                        <span>✦</span> {activeActivation.side === 'design' ? 'Bilinçdışı Beden Düzlemi (Tasarım / Kırmızı)' : 'Bilinçli Zihin Düzlemi (Kişilik / Siyah)'}
                      </h4>
                      <p className="text-xs text-stone-300 leading-relaxed">
                        {activeActivation.side === 'design'
                          ? 'Bu frekans doğumunuzdan yaklaşık 88 gün önce kodlanmış genetik ve hücresel beden hafızanızdır. Zihninizin kontrolünde değildir; bedeniniz bu potansiyeli otomatik bir refleks olarak yaşar. Çevrenizdekiler bu enerjinizi sizden daha net ve doğrudan hisseder.'
                          : 'Bu frekans doğum anınızdaki nötrino akışıyla mühürlenmiş bilinçli zihninizdir. "Ben böyleyim" diyerek tanımladığınız, farkındalık alanınızda doğrudan algıladığınız ve kimliğinize ait hissettiğiniz potansiyeldir.'}
                      </p>
                    </div>

                    {/* Gezegen Misyonu */}
                    <div className="bg-black/30 rounded-xl p-4 border border-white/5">
                      <div className="flex items-center justify-between mb-1">
                        <h4 className="text-xs font-bold uppercase tracking-wider text-amber-300 flex items-center gap-1.5">
                          <span>{PLANET_SYMBOLS[activeActivation.planet]}</span> {PLANET_METADATA[activeActivation.planet]?.name}
                        </h4>
                        <span className="text-[10px] text-stone-400 italic">
                          {PLANET_METADATA[activeActivation.planet]?.role}
                        </span>
                      </div>
                      <p className="text-xs text-stone-300 leading-relaxed">
                        {PLANET_METADATA[activeActivation.planet]?.desc}
                      </p>
                    </div>

                    {/* Çizgi Arketipi */}
                    {LINE_DETAILS[activeActivation.line] && (
                      <div className="bg-black/30 rounded-xl p-4 border border-white/5">
                        <div className="flex items-center justify-between mb-1.5">
                          <h4 className="text-xs font-bold uppercase tracking-wider text-[#32D74B] flex items-center gap-1.5">
                            <span>●</span> {LINE_DETAILS[activeActivation.line].name}
                          </h4>
                          <span className="text-[10px] text-stone-400 bg-white/5 px-2 py-0.5 rounded border border-white/5">
                            {LINE_DETAILS[activeActivation.line].keyword}
                          </span>
                        </div>
                        <p className="text-xs text-stone-300 leading-relaxed">
                          {LINE_DETAILS[activeActivation.line].explanation}
                        </p>
                      </div>
                    )}

                    {/* Fiksasyon Mekaniği Yorumu */}
                    <div className={`p-4 rounded-xl border ${
                      activeActivation.fixation === 'exalted'
                        ? 'bg-emerald-500/10 border-emerald-500/25'
                        : activeActivation.fixation === 'detriment'
                        ? 'bg-rose-500/10 border-rose-500/25'
                        : 'bg-white/5 border-white/10'
                    }`}>
                      <h4 className="text-xs font-bold uppercase tracking-wider mb-1 flex items-center gap-1.5">
                        {activeActivation.fixation === 'exalted' && (
                          <span className="text-emerald-400">▲ Yücelim (Exaltation) Mekaniği</span>
                        )}
                        {activeActivation.fixation === 'detriment' && (
                          <span className="text-rose-400">▼ Düşüş (Detriment) Tekamül Sınavı</span>
                        )}
                        {activeActivation.fixation === 'none' && (
                          <span className="text-stone-300">Dengeli / Nötr Çizgi Akışı</span>
                        )}
                      </h4>
                      <p className="text-xs text-stone-300 leading-relaxed">
                        {activeActivation.fixation === 'exalted' && (
                          <>
                            <strong className="text-white">{PLANET_METADATA[activeActivation.planet]?.name}</strong>, bu kapının {activeActivation.line}. çizgisinde Yücelimdedir. Gezegen nötrino akışı, bu çizginin en yapıcı, saf ve yüksek titreşimli potansiyelini zahmetsizce açığa çıkarır.
                          </>
                        )}
                        {activeActivation.fixation === 'detriment' && (
                          <>
                            <strong className="text-white">{PLANET_METADATA[activeActivation.planet]?.name}</strong>, bu kapının {activeActivation.line}. çizgisinde Düşüştetir. Gezegen enerjisi bu çizgide içsel bir sürtünme veya gölge deneyimi yaratır. Bu durum bir eksiklik veya ceza değildir; ruhun bu yaşamda bizzat tecrübe ederek dönüştürmesi gereken kilit olgunlaşma sahasıdır.
                          </>
                        )}
                        {activeActivation.fixation === 'none' && (
                          <>
                            Bu gezegen söz konusu çizgide belirli bir kutba kilitlenmemiştir; çizginin temel potansiyeli nötr, dengeli ve esnek bir şekilde akar.
                          </>
                        )}
                      </p>
                    </div>

                    {/* Retrograd Yorumu (Eğer varsa) */}
                    {activeActivation.isRetrograde && (
                      <div className="bg-amber-500/10 border border-amber-500/25 p-4 rounded-xl">
                        <h4 className="text-xs font-bold uppercase tracking-wider text-amber-300 mb-1 flex items-center gap-1.5">
                          <span>⟲</span> Retrograd (R) İçe Dönük & Karmik Etki
                        </h4>
                        <p className="text-xs text-stone-300 leading-relaxed">
                          Gezegen doğum anınızda gökyüzünde geri hareketteydi. Bu durum kapının enerjisinin dış dünyada pervasızca fırlatılması yerine, içsel bir sindirme, geçmiş deneyimleri gözden geçirme ve derin muhakeme sağlama gücü verir.
                        </p>
                      </div>
                    )}

                    {/* Ayraç */}
                    <div className="relative py-2">
                      <div className="w-full h-px bg-white/10" />
                      <span className="absolute left-1/2 -translate-x-1/2 top-0 bg-[#0F172A] px-2 text-[10px] uppercase tracking-widest text-stone-400 font-semibold">
                        Kapı {activeGateId} Temel Arketipi
                      </span>
                    </div>
                  </div>
                )}

                {/* 2. GENEL KAPI BİLGİSİ */}
                <div>
                  <h2 className="text-2xl font-serif font-bold text-white leading-tight mb-4">
                    {activeGateData.title}
                  </h2>
                  
                  <div className="bg-black/30 rounded-2xl p-5 border border-white/5 space-y-4 mb-5">
                    <div className="flex flex-col gap-1">
                      <div className="flex items-start gap-3">
                        <span className="text-xs font-bold uppercase tracking-widest text-[#32D74B] w-20 shrink-0 pt-0.5">I Ching</span>
                        <span className="text-sm text-gray-300 font-medium">{activeGateData.iching}</span>
                      </div>
                      <span className="text-[10px] text-gray-500 italic pl-[92px] -mt-1 leading-normal">Bu kapının felsefi sembol ismi ve arketipi</span>
                    </div>
                    <div className="w-full h-px bg-white/5" />
                    <div className="flex flex-col gap-1">
                      <div className="flex items-start gap-3">
                        <span className="text-xs font-bold uppercase tracking-widest text-[#E63946] w-20 shrink-0 pt-0.5">Astroloji</span>
                        <span className="text-sm text-gray-300 font-medium">{activeGateData.astrology}</span>
                      </div>
                      <span className="text-[10px] text-gray-500 italic pl-[92px] -mt-1 leading-normal">Bu kapının gökyüzündeki burç koordinatı</span>
                    </div>
                    <div className="w-full h-px bg-white/5" />
                    <div className="flex flex-col gap-1">
                      <div className="flex items-start gap-3">
                        <span className="text-xs font-bold uppercase tracking-widest text-[#F4D03F] w-20 shrink-0 pt-0.5">Biyoloji</span>
                        <span className="text-sm text-gray-300 font-medium">{activeGateData.biology}</span>
                      </div>
                      <span className="text-[10px] text-gray-500 italic pl-[92px] -mt-1 leading-normal">Bu kapının vücutta etkilediği organ veya salgı bezi</span>
                    </div>
                  </div>

                  <div className="prose prose-invert prose-p:text-gray-300 prose-p:leading-relaxed prose-p:text-[15px]">
                    <p>{activeGateData.description}</p>
                  </div>
                </div>
              </div>
            ) : (
              <div className="flex-1 flex flex-col items-center justify-center text-center opacity-50">
                <Loader2 size={32} className="animate-spin text-white mb-4" />
                <p className="text-sm text-white">Kapı verisi yükleniyor...</p>
              </div>
            )}
          </div>
        )}

        {activeDetail && (
          <div className="h-full flex flex-col p-6 overflow-y-auto custom-scrollbar text-left">
            <div className="flex justify-between items-center mb-8">
              <span className="text-xs font-bold uppercase tracking-widest text-[#32D74B]">
                {activeDetail.subtitle || "Human Design Bilgisi"}
              </span>
              <button 
                onClick={() => setActiveDetail(null)}
                className="p-2 bg-white/5 hover:bg-white/10 rounded-full text-white/60 hover:text-white transition-colors"
              >
                <X size={20} />
              </button>
            </div>

            <div className="space-y-6 animate-in fade-in slide-in-from-right-4 duration-500 delay-150 fill-mode-both">
              <div className="flex items-baseline justify-between gap-4">
                <h2 className="text-2xl font-serif font-bold text-white leading-tight">
                  {activeDetail.title}
                </h2>
                {activeDetail.badge && (
                  <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-[#32D74B]/20 text-[#32D74B] border border-[#32D74B]/30 shrink-0">
                    {activeDetail.badge}
                  </span>
                )}
              </div>

              <div className="w-full h-px bg-white/5" />

              <div className="prose prose-invert prose-p:text-gray-300 prose-p:leading-relaxed prose-p:text-[15px] whitespace-pre-wrap">
                <p>{activeDetail.description}</p>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Premium Lock Modal */}
      {showLockModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm" onClick={() => setShowLockModal(false)}>
          <div 
            className="bg-[#111] border border-[#32D74B]/30 rounded-2xl max-w-md w-full p-6 text-center shadow-2xl relative animate-in fade-in zoom-in duration-300"
            onClick={e => e.stopPropagation()}
          >
            <div className="text-[#32D74B] mx-auto mb-4 flex justify-center"><AlertCircle size={48} /></div>
            <h3 className="text-xl font-bold text-white mb-2">Kapsamlı Rapor Gereklidir</h3>
            <p className="text-mystic-text-muted text-sm mb-6 leading-relaxed">
              Human Design haritanızdaki kapılar, enerji merkezleri, tip, otorite ve profil yorumlarının derin detayları Kapsamlı Human Design Raporuna özeldir. Satın aldığınız andan itibaren 24 saat boyunca sınırsız sorgulama yapabilir ve PDF indirebilirsiniz.
            </p>
            <div className="flex flex-col gap-3">
              <button 
                onClick={() => {
                  setShowLockModal(false);
                  const query = new URLSearchParams({
                    type: 'human-design',
                    date: dateStr,
                    time: timeStr,
                    city: city?.name || '',
                    lat: (city?.lat || '').toString(),
                    lon: (city?.lon || '').toString(),
                    tz: city?.tz || '',
                    email: user?.email || ''
                  }).toString();
                  if (!user) {
                    saveDraftAndPromptAuth('checkout');
                    return;
                  }
                  router.push(`/checkout/guest?${query}`);
                }}
                className="w-full bg-[#32D74B] hover:bg-[#28B83E] text-black font-bold py-3 px-4 rounded-xl transition-all cursor-pointer shadow-lg shadow-[#32D74B]/10"
              >
                Raporu Satın Al (555 TL • 24 Saat Sınırsız Erişim)
              </button>
            </div>
          </div>
        </div>
      )}

      <AuthPromptModal
        isOpen={showAuthModal}
        onClose={() => setShowAuthModal(false)}
        title={
          authModalIntent === 'preview'
            ? 'Temel Özetinizi Açmak İçin Giriş Yapın'
            : 'Ücretsiz Üyelik Gerekli'
        }
        description={
          authModalIntent === 'preview'
            ? 'Harita şemanız hesaplandı! Kişisel Tip özetinizi ücretsiz okumak ve kapsamlı kapı/çizgi analizlerine devam etmek için ücretsiz giriş yapın veya 30 saniyede hesabınızı oluşturun.'
            : 'Satın aldığınız Human Design raporunuza 24 saat boyunca kesintisiz erişmek için lütfen ücretsiz giriş yapın veya hesabınızı oluşturun.'
        }
        redirectUrl={
          authModalIntent === 'preview'
            ? '/analysis/human-design'
            : `/checkout/guest?type=human-design&date=${dateStr}&time=${timeStr}&city=${encodeURIComponent(city?.name || '')}&lat=${city?.lat || ''}&lon=${city?.lon || ''}&tz=${city?.tz || ''}`
        }
      />
    </div>
  );
}

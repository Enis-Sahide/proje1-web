"use client";

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { 
  ArrowLeft, Hexagon, Loader2, Calendar, User, ArrowRight, Target, Heart, 
  Sparkles, Info, AlertCircle, Zap, Briefcase, Award, ShieldCheck, 
  CheckCircle2, TrendingUp, Compass, Flame, Droplets, Wind, Mountain,
  Brain, MessageSquare, Lock, LogIn, UserPlus
} from 'lucide-react';
import { calculateLifePath, calculatePersonalYear, calculateArrows, getBirthdayNumber, calculateNameAnalysis, reduceToSingleDigit } from '@/utils/numerologyCalculator';
import { lifePathData, birthdayData, arrowsData, emptyArrowsData, personalYearData, numerologyData } from '@/utils/numerologyData';
import { useAuth } from '@/context/AuthContext';
import { 
  PhoneticChakraEngine, 
  CHAKRA_METADATA, 
  BODY_CENTERS_METADATA,
  TargetGoal, 
  SimulationComparison, 
  BrandAnalysisResult, 
  SuggestedNameItem,
  BodyCenter
} from '@/features/numerology/engine/PhoneticChakraEngine';
import { numerologyInputSchema, birthDataSchema, formatZodError } from '@/lib/validation';
import AnalysisBackButton from '@/components/ui/AnalysisBackButton';
import { analyzePersonalSymbolCodes, SourceTraditionType } from '@/features/numerology/engine/SymbolCodeEngine';
import { useAnalysisAccess } from '@/hooks/useAnalysisAccess';
import AuthPromptModal from '@/components/AuthPromptModal';

const SOURCE_BADGE_STYLES: Record<SourceTraditionType, { color: string; bg: string; border: string }> = {
  'Kadim Kaynak': { color: '#34D399', bg: 'rgba(52,211,153,0.12)', border: 'rgba(52,211,153,0.4)' },
  'Erken 20. yy Klasik': { color: '#D4AF37', bg: 'rgba(212,175,55,0.12)', border: 'rgba(212,175,55,0.4)' },
  '20. yy Batı Numerolojisi': { color: '#38BDF8', bg: 'rgba(56,189,248,0.12)', border: 'rgba(56,189,248,0.4)' },
  'Modern Sentez': { color: '#C084FC', bg: 'rgba(192,132,252,0.12)', border: 'rgba(192,132,252,0.4)' }
};

const isMaster = (num: number) => num === 11 || num === 22 || num === 33;

const reduceNumber = (num: number): number => {
  if (isMaster(num)) return num;
  let sum = num;
  while (sum > 9 && !isMaster(sum)) {
    sum = sum.toString().split('').reduce((a, b) => a + parseInt(b), 0);
  }
  return sum;
};

export default function NumerologyPage() {
  const router = useRouter();
  const { role, user, birthProfile } = useAuth();
  const isLoggedIn = !!user;
  const { isUnlocked: isPurchasedOrAdmin } = useAnalysisAccess('numerology');
  const isApprenticeOrAbove = isPurchasedOrAdmin;
  const isAdmin = role === 'admin';
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [authModalIntent, setAuthModalIntent] = useState<'preview' | 'checkout'>('preview');

  const [showResult, setShowResult] = useState(false);
  const [activeTab, setActiveTab] = useState<'name' | 'date' | 'brand'>('name');
  
  // Inputs
  const [name, setName] = useState('');
  const [birthDate, setBirthDate] = useState('');
  const profilePrefillRef = React.useRef(false);

  useEffect(() => {
    if (!birthProfile || profilePrefillRef.current) return;
    if (!name && birthProfile.fullName) setName(birthProfile.fullName);
    if (!birthDate && birthProfile.birthDate) setBirthDate(birthProfile.birthDate);
    profilePrefillRef.current = true;
  }, [birthProfile]);
  const [brandName, setBrandName] = useState('');
  const [brandSlogan, setBrandSlogan] = useState('');

  // Simulator Inputs in Name Tab
  const [additionalNameInput, setAdditionalNameInput] = useState('');
  const [selectedGoal, setSelectedGoal] = useState<TargetGoal>('wealth');

  // Computed Data for Date
  const [lifePath, setLifePath] = useState<{ number: number; calculationString: string } | null>(null);
  const [birthday, setBirthday] = useState<number | null>(null);
  const [arrows, setArrows] = useState<{ arrowKeys: string[]; emptyArrowKeys: string[]; visualString: string } | null>(null);
  const [personalYear, setPersonalYear] = useState<{ number: number; calculationString: string } | null>(null);

  // Computed Data for Name
  const [nameResults, setNameResults] = useState<{
    lifePathRaw: string;
    lifePath: number;
    destiny: number;
    soulUrge: number;
    personality: number;
    purpose: number;
    challenges: string;
    chakraMatrix: number[];
  } | null>(null);

  // Simulation Data (Name + Additional Name)
  const [simulationData, setSimulationData] = useState<SimulationComparison | null>(null);

  // Brand Analysis Data
  const [brandResult, setBrandResult] = useState<BrandAnalysisResult | null>(null);
  const [formError, setFormError] = useState('');
  const [selectedPersonalBoxId, setSelectedPersonalBoxId] = useState<string>('karmic-debt');

  // Form Submit
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');

    if (activeTab === 'date') {
      const parsed = birthDataSchema.shape.date.safeParse(birthDate);
      if (!parsed.success) {
        setFormError(formatZodError(parsed.error));
        return;
      }
    } else if (activeTab === 'name') {
      const parsed = numerologyInputSchema.safeParse({ fullName: name, birthDate });
      if (!parsed.success) {
        setFormError(formatZodError(parsed.error));
        return;
      }
    } else if (activeTab === 'brand') {
      if (!brandName.trim()) {
        setFormError('Lütfen marka adını girin.');
        return;
      }
    }

    setIsAnalyzing(true);
    
    if (activeTab === 'brand') {
      const fullBrand = brandSlogan.trim() ? `${brandName.trim()} ${brandSlogan.trim()}` : brandName.trim();
      const res = PhoneticChakraEngine.analyzeBrand(fullBrand);
      setBrandResult(res);
    } else if (activeTab === 'date') {
      if (typeof window !== 'undefined') localStorage.setItem('7layers_last_numerology_birthdate', birthDate);
      setLifePath(calculateLifePath(birthDate));
      setBirthday(getBirthdayNumber(birthDate));
      setArrows(calculateArrows(birthDate));
      setPersonalYear(calculatePersonalYear(birthDate));
      setNameResults(null);
      setSimulationData(null);
    } else {
      // Name tab
      const lp = calculateLifePath(birthDate);
      const nameRes = calculateNameAnalysis(name, lp.number);
      
      const lifePathRaw = lp.lifePathRaw || `${lp.rawSum}/${lp.number}`;
      if (typeof window !== 'undefined') {
        localStorage.setItem('7layers_last_numerology_name', name);
        localStorage.setItem('7layers_last_numerology_birthdate', birthDate);
      }

      setLifePath(lp);
      setBirthday(getBirthdayNumber(birthDate));
      setArrows(calculateArrows(birthDate));
      setPersonalYear(calculatePersonalYear(birthDate));
      
      setNameResults({
        lifePathRaw,
        lifePath: lp.number,
        destiny: nameRes.destiny,
        soulUrge: nameRes.soulUrge,
        personality: nameRes.personality,
        purpose: nameRes.purpose,
        challenges: nameRes.challenges,
        chakraMatrix: nameRes.chakraMatrix
      });

      // Initial simulation with no additional name
      const sim = PhoneticChakraEngine.simulatePersonalName(name, additionalNameInput);
      setSimulationData(sim);
    }

    setTimeout(() => {
      setIsAnalyzing(false);
      setShowResult(true);
    }, 1500);
  };

  const saveNumDraftAndPromptAuth = (intent: 'preview' | 'checkout') => {
    try {
      if (typeof window !== 'undefined') {
        window.sessionStorage.setItem(
          '@7layers_num_draft',
          JSON.stringify({ activeTab, name, birthDate, brandName, brandSlogan })
        );
      }
    } catch {
      // ignore
    }
    setAuthModalIntent(intent);
    setShowAuthModal(true);
  };

  const handlePurchaseNumerology = () => {
    const query = new URLSearchParams({
      type: 'numerology',
      fullName: name || brandName || '',
      date: birthDate || '',
      email: user?.email || '',
    }).toString();

    if (!isLoggedIn) {
      saveNumDraftAndPromptAuth('checkout');
      return;
    }
    router.push(`/checkout/guest?${query}`);
  };

  useEffect(() => {
    if (typeof window === 'undefined' || showResult) return;
    try {
      const raw = window.sessionStorage.getItem('@7layers_num_draft');
      if (!raw) return;
      const draft = JSON.parse(raw);
      window.sessionStorage.removeItem('@7layers_num_draft');
      if (draft?.activeTab) setActiveTab(draft.activeTab);
      if (draft?.name) setName(draft.name);
      if (draft?.birthDate) setBirthDate(draft.birthDate);
      if (draft?.brandName) setBrandName(draft.brandName);
      if (draft?.brandSlogan) setBrandSlogan(draft.brandSlogan);
      if (draft?.activeTab === 'name' && draft?.name && draft?.birthDate) {
        const lp = calculateLifePath(draft.birthDate);
        const nameRes = calculateNameAnalysis(draft.name, lp.number);
        const lifePathRaw = lp.lifePathRaw || `${lp.rawSum}/${lp.number}`;
        setLifePath(lp);
        setBirthday(getBirthdayNumber(draft.birthDate));
        setArrows(calculateArrows(draft.birthDate));
        setPersonalYear(calculatePersonalYear(draft.birthDate));
        setNameResults({
          lifePathRaw,
          lifePath: lp.number,
          destiny: nameRes.destiny,
          soulUrge: nameRes.soulUrge,
          personality: nameRes.personality,
          purpose: nameRes.purpose,
          challenges: nameRes.challenges,
          chakraMatrix: nameRes.chakraMatrix,
        });
        setSimulationData(PhoneticChakraEngine.simulatePersonalName(draft.name, ''));
        setShowResult(true);
      } else if (draft?.activeTab === 'date' && draft?.birthDate) {
        setLifePath(calculateLifePath(draft.birthDate));
        setBirthday(getBirthdayNumber(draft.birthDate));
        setArrows(calculateArrows(draft.birthDate));
        setPersonalYear(calculatePersonalYear(draft.birthDate));
        setShowResult(true);
      }
    } catch {
      // ignore
    }
  }, []);

  // Re-run simulation when user types an additional name or clicks a recommendation
  const handleAdditionalNameChange = (newAddName: string) => {
    setAdditionalNameInput(newAddName);
    if (name) {
      const sim = PhoneticChakraEngine.simulatePersonalName(name, newAddName);
      setSimulationData(sim);
    }
  };

  const lpData = lifePath ? lifePathData[lifePath.number] || lifePathData[1] : null;
  const bdData = birthday ? birthdayData[birthday] || birthdayData[1] : null;
  const pyData = personalYear ? personalYearData[personalYear.number] || personalYearData[1] : null;

  // Format date for display: YYYY-MM-DD -> DD Mart YYYY (UTC kayması olmadan yerel tarih)
  const formatDate = (dateStr: string) => {
    if (!dateStr) return '';
    const parts = dateStr.split('-');
    if (parts.length === 3) {
      const y = parseInt(parts[0], 10);
      const m = parseInt(parts[1], 10);
      const d = parseInt(parts[2], 10);
      if (!isNaN(y) && !isNaN(m) && !isNaN(d)) {
        return new Date(y, m - 1, d).toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', year: 'numeric' });
      }
    }
    const date = new Date(dateStr);
    return date.toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', year: 'numeric' });
  };

  const getMatrixText = (count: number) => {
    if (count === 0) return 'Eksik';
    if (count === 1) return '1 Harf';
    return `${count} Harf`;
  };

  // Analysis card for traditional numerology numbers
  const renderAnalysisCard = (
    title: string, 
    num: number, 
    dataKey: 'lifePathDetails' | 'destinyDetails' | 'soulUrgeDetails' | 'personalityDetails' | 'description'
  ) => {
    const data = numerologyData[num] || numerologyData[reduceNumber(num)];
    if (!data) return null;

    return (
      <div key={title} className="bg-black/40 border border-white/10 rounded-3xl p-6 md:p-8 relative overflow-hidden group hover:border-[#AF52DE]/40 transition-colors">
        <div className="absolute top-0 right-0 w-64 h-64 bg-[#AF52DE]/5 rounded-full blur-3xl -z-10 group-hover:bg-[#AF52DE]/10 transition-colors"></div>
        
        <div className="flex flex-col md:flex-row gap-6 md:gap-8">
          <div className="flex flex-col items-center justify-start shrink-0">
            <div className="text-xs text-mystic-text-muted mb-2 uppercase tracking-wider font-semibold">Titreşim</div>
            <div className="w-24 h-24 rounded-2xl bg-gradient-to-br from-[#AF52DE]/20 to-transparent border border-[#AF52DE]/30 flex items-center justify-center shadow-lg">
              <span className="text-4xl font-light text-white font-serif">{num}</span>
            </div>
          </div>
          
          <div className="flex-1 space-y-4">
            <div className="border-b border-white/5 pb-4">
              <h3 className="text-xl font-bold text-white mb-1">{title}</h3>
              <span className="text-xs font-semibold uppercase tracking-wider text-[#AF52DE] bg-[#AF52DE]/10 px-2.5 py-1 rounded-full">{data.typology}</span>
            </div>
            
            <div>
              <h4 className="text-sm font-semibold text-white mb-1.5 flex items-center gap-2">
                <Target size={16} className="text-[#AF52DE]" /> Analiz Raporu:
              </h4>
              <p className="text-gray-300 leading-relaxed text-sm">
                {dataKey === 'description' ? data.description : data[dataKey]}
              </p>
            </div>

            {dataKey === 'description' && (
              <div className="space-y-3 pt-2 border-t border-white/5">
                {data.constructivePotentials && (
                  <div>
                    <h4 className="text-sm font-semibold text-green-400 mb-1 flex items-center gap-1.5">
                      <Sparkles size={14} className="text-green-400" /> Güçlü Potansiyeller & Yetenekler:
                    </h4>
                    <p className="text-gray-300 leading-relaxed text-xs">{data.constructivePotentials}</p>
                  </div>
                )}
                {data.negativePotentials && (
                  <div>
                    <h4 className="text-sm font-semibold text-red-400 mb-1 flex items-center gap-1.5">
                      <AlertCircle size={14} className="text-red-400" /> Gölge Yönler & Dikkat Edilmesi Gerekenler:
                    </h4>
                    <p className="text-gray-300 leading-relaxed text-xs">{data.negativePotentials}</p>
                  </div>
                )}
                {data.relationships && (
                  <div>
                    <h4 className="text-sm font-semibold text-[#4285F4] mb-1 flex items-center gap-1.5">
                      <Heart size={14} className="text-[#4285F4]" /> İlişkiler ve Aşk Dinamiği:
                    </h4>
                    <p className="text-gray-300 leading-relaxed text-xs">{data.relationships}</p>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    );
  };

  const renderDisclaimer = () => (
    <div className="bg-[#D4AF37]/5 border border-[#D4AF37]/25 rounded-2xl p-4 flex gap-3 items-start mt-6">
      <Info size={18} className="text-[#D4AF37] shrink-0 mt-0.5" />
      <div className="text-xs text-mystic-text-muted leading-relaxed space-y-1">
        <p>
          <strong className="text-gray-200">Kaynak & Metodoloji Şeffaflığı:</strong> Yaşam Yolu, İsim Kaderi, Ruh Güdüsü, Dış Kişilik, Karmik Borç (13/14/16/19), Pisagor Okları ve Kişisel Yıl hesapları <strong>20. yüzyıl Batı Pisagor numerolojisi</strong> (<em>L. Dow Balliett, Juno Jordan, Matthew O. Goodwin, David A. Phillips</em>) formüllerine dayanır.
        </p>
        <p>
          9 Çakra harf matrisi, 4 Bedensel Rezonans Merkezi, Ouroboros Marka Akustiği ve Doğum Matrisi Sınır Alanı okumaları ise kişisel farkındalık ve kurumsal iletişim odaklı <strong>modern fonetik/numerolojik sentez</strong> modelleridir; antik el yazmalarında bu adlarla yer almaz.
        </p>
      </div>
    </div>
  );

  const renderBarcodeWarnings = (
    lifePathNum: number,
    birthdayNum: number,
    destiny?: number,
    soulUrge?: number,
    personality?: number,
    chakraMatrix?: number[]
  ) => {
    if (!isApprenticeOrAbove) {
      return (
        <div className="bg-[#D4AF37]/5 border border-[#D4AF37]/25 rounded-3xl p-6 md:p-8 mt-6 text-center">
          <div className="w-12 h-12 rounded-full bg-[#D4AF37]/10 border border-[#D4AF37]/30 text-[#D4AF37] mx-auto mb-3 flex items-center justify-center">
            <Lock size={22} />
          </div>
          <h3 className="text-lg font-bold text-white mb-2">Astro-Numerolojik Kişisel Kodlarınız</h3>
          <p className="text-xs text-mystic-text-muted mb-5 max-w-md mx-auto leading-relaxed">
            Kozmik evren giriş kodlarınız, karmik borç kodu ve aura koruma titreşimlerinizi görüntülemek için ücretsiz üye olun veya giriş yapın.
          </p>
          <button
            onClick={() => {
              router.push('/auth/login?redirect=/analysis/numerology');
            }}
            className="bg-[#D4AF37] hover:bg-[#E5C158] text-black font-bold py-2.5 px-6 rounded-xl transition-all text-xs shadow-lg shadow-[#D4AF37]/10 cursor-pointer inline-flex items-center gap-2"
          >
            <LogIn size={14} />
            <span>Giriş Yap / Üye Ol</span>
          </button>
        </div>
      );
    }

    const birthCityObj = birthProfile?.birthCity;
    const birthCoords =
      birthCityObj &&
      typeof (birthCityObj.lat ?? birthCityObj.latitude) === 'number' &&
      typeof (birthCityObj.lon ?? birthCityObj.longitude) === 'number'
        ? {
            lat: (birthCityObj.lat ?? birthCityObj.latitude) as number,
            lon: (birthCityObj.lon ?? birthCityObj.longitude) as number,
            name: birthCityObj.name
          }
        : undefined;
    const symbolAnalysis = analyzePersonalSymbolCodes(
      name || "Misafir",
      birthDate || "1990-05-15",
      birthProfile?.birthTime || undefined,
      birthCoords
    );
    const m = symbolAnalysis.summaryMetrics;
    const karmicCode = m.primaryKarmicCode;
    const soulCodeItem = symbolAnalysis.codes.find((c) => c.id === "soul-urge");
    const birthCodeItem = symbolAnalysis.codes.find((c) => c.id === "birth-code");
    const planetDisplay =
      m.birthPlanetName === m.lifePathPlanetName
        ? m.birthPlanetName
        : `${m.birthPlanetName} (Beden) • ${m.lifePathPlanetName} (Yol)`;

    const activeBoxDetail =
      symbolAnalysis.codes.find((item) => item.id === selectedPersonalBoxId) || symbolAnalysis.codes[0];

    return (
      <div className="bg-[#D4AF37]/5 border border-[#D4AF37]/25 rounded-3xl p-6 md:p-8 mt-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
          <div>
            <h3 className="text-lg font-bold text-[#D4AF37] mb-1">Astro-Numerolojik Kişisel Kodlarınız</h3>
            <p className="text-xs text-mystic-text-muted leading-relaxed">
              Kutulara tıklayarak her kodun hangi haritaya ait olduğunu ve derin ezoterik açıklamasını hemen aşağıda okuyabilirsiniz.
            </p>
          </div>
          <Link
            href={`/analysis/symbol-codes?name=${encodeURIComponent(name || "")}&birthDate=${encodeURIComponent(birthDate || "")}`}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-[#D4AF37] to-[#B8860B] text-black font-extrabold text-xs shrink-0 shadow-lg shadow-[#D4AF37]/20 hover:opacity-95 transition"
          >
            <Sparkles size={14} />
            Üst Benlik Sembol & Kişisel Kod Analizine Git
            <ArrowRight size={14} />
          </Link>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-5">
          {[
            {
              id: "karmic-debt",
              label: "Karmik Borç Kodu",
              value: karmicCode,
              valClass: "text-xl font-bold text-red-500 font-serif",
              badge: "Beden Haritası • Karmik Kilit"
            },
            {
              id: "body-karmic-soul",
              label: "Ruh / Benlik Kodu",
              value: m.primaryKarmicCode !== "Yok" ? `${m.embeddedRuhKodu} (${m.primaryKarmicCode})` : String(m.embeddedRuhKodu),
              valClass: "text-xl font-bold text-white font-serif",
              badge: "Beden Haritası • Ruh Özü"
            },
            {
              id: "body-field-code",
              label: "Matris Alan Kodu",
              value: String(m.birthMatrixFieldCode),
              sub: "(Lo Shu / Sınır Alanı)",
              valClass: "text-xl font-bold text-yellow-400 font-serif",
              badge: "Doğum Matrisi • Modern Sentez"
            },
            {
              id: "birth-code",
              label: "Doğum Kodu",
              value: `${m.birthDaySingle}`,
              sub: birthCodeItem ? `(${birthCodeItem.codeValue})` : undefined,
              valClass: "text-xl font-bold text-white font-serif",
              badge: "Beden Haritası • Doğum Gücü"
            },
            {
              id: "planet-ruler",
              label: "Gezegen Yöneticisi",
              value: planetDisplay,
              valClass: "text-xs sm:text-sm font-bold text-[#E0B0FF] block mt-1.5",
              badge: "Beden Haritası • Yönetici",
              spanCols: true
            }
          ].map((box) => {
            const isSelected = selectedPersonalBoxId === box.id;
            return (
              <button
                key={box.id}
                type="button"
                onClick={() => setSelectedPersonalBoxId(box.id)}
                className={`bg-black/50 border rounded-2xl p-4 text-center transition-all cursor-pointer flex flex-col items-center justify-between ${
                  box.spanCols ? "col-span-2 md:col-span-1" : ""
                } ${
                  isSelected
                    ? "border-[#D4AF37] bg-[#D4AF37]/10 shadow-[0_0_20px_rgba(212,175,55,0.2)] scale-[1.02]"
                    : "border-white/10 hover:border-[#D4AF37]/40"
                }`}
              >
                <span className="text-[9px] font-bold uppercase tracking-wider text-[#D4AF37]/80 mb-1">{box.badge}</span>
                <span className="text-[10px] uppercase tracking-wider text-mystic-text-muted block mb-1">{box.label}</span>
                <span className={box.valClass}>
                  {box.value}
                  {box.sub && <span className="text-[9px] block text-mystic-text-muted font-sans font-normal mt-0.5">{box.sub}</span>}
                </span>
                <span className="text-[9px] text-gray-400 mt-2 underline decoration-dotted">
                  {isSelected ? "Açık Analiz" : "Detayı Oku"}
                </span>
              </button>
            );
          })}
        </div>

        {activeBoxDetail && (
          <div className="mb-8 p-5 md:p-6 rounded-2xl bg-black/60 border border-[#D4AF37]/35 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-3">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-[10px] font-extrabold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-[#D4AF37]/15 text-[#D4AF37] border border-[#D4AF37]/30">
                    {activeBoxDetail.layerBadge}
                  </span>
                  {activeBoxDetail.sourceOrigin && (() => {
                    const bStyle = SOURCE_BADGE_STYLES[activeBoxDetail.sourceOrigin.tradition] || SOURCE_BADGE_STYLES['Modern Sentez'];
                    return (
                      <span
                        className="text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full border"
                        style={{ color: bStyle.color, backgroundColor: bStyle.bg, borderColor: bStyle.border }}
                      >
                        {activeBoxDetail.sourceOrigin.tradition}
                      </span>
                    );
                  })()}
                </div>
                <h4 className="text-base md:text-lg font-extrabold text-white mt-1.5">
                  {activeBoxDetail.title}: <span className="text-[#D4AF37]">{activeBoxDetail.codeValue}</span> — {activeBoxDetail.archetypeTitle}
                </h4>
              </div>
              <span className="text-xs text-gray-400">Sembol: <strong className="text-white">{activeBoxDetail.higherSelfTrigger.totemSymbol}</strong></span>
            </div>

            <p className="text-xs md:text-sm text-gray-200 leading-relaxed">{activeBoxDetail.summary}</p>

            <div className="p-3 rounded-xl bg-black/50 border border-white/10 space-y-1 text-[11px] leading-relaxed">
              <div className="text-gray-300">
                <strong className="text-gray-100">Hesaplama: </strong>
                {activeBoxDetail.calculationFormula}
              </div>
              {activeBoxDetail.sourceOrigin && (
                <div className="text-gray-400">
                  <strong className="text-gray-200">Kaynak ({activeBoxDetail.sourceOrigin.tradition}): </strong>
                  {activeBoxDetail.sourceOrigin.citation}
                </div>
              )}
            </div>


            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {activeBoxDetail.sections.map((sec, sIdx) => (
                <div key={sIdx} className="p-3.5 rounded-xl bg-white/[0.03] border border-white/10 space-y-1">
                  <div className="text-xs font-bold text-[#D4AF37]">{sec.heading}</div>
                  <p className="text-xs text-gray-300 leading-relaxed whitespace-pre-line">{sec.content}</p>
                </div>
              ))}
            </div>

            <div className="p-3.5 rounded-xl bg-[#D4AF37]/10 border border-[#D4AF37]/30 text-xs text-amber-100 leading-relaxed">
              <strong className="text-[#D4AF37]">Üst Benlik Sembol & Saat Mesajı ({activeBoxDetail.higherSelfTrigger.clockCodes.join(" / ")}): </strong>
              {activeBoxDetail.higherSelfTrigger.instantMessage}
            </div>
          </div>
        )}

        <h4 className="text-sm font-bold text-[#D4AF37] mb-3 border-t border-white/5 pt-4">Kozmik Eşzamanlılık Uyarıları</h4>
        <div className="space-y-4">
          {symbolAnalysis.synchronicitySignals.map((sig, idx) => (
            <div key={idx} className="bg-black/30 border border-white/5 rounded-2xl p-5 space-y-3">
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div
                    className="p-2 rounded-lg border flex items-center justify-center shrink-0"
                    style={{ borderColor: `${sig.color}44`, backgroundColor: `${sig.color}15`, color: sig.color }}
                  >
                    <Zap size={16} />
                  </div>
                  <div>
                    <h4 className="font-bold text-white text-sm">{sig.title}</h4>
                    <span className="text-[10px] uppercase font-bold tracking-wider text-mystic-text-muted">
                      {sig.sourceCodeName} • Sembol: {sig.symbolArchetype}
                    </span>
                  </div>
                </div>
                <span
                  className="px-2.5 py-1 rounded-lg font-mono text-xs font-bold border shrink-0"
                  style={{ color: sig.color, borderColor: `${sig.color}44`, backgroundColor: `${sig.color}12` }}
                >
                  {sig.code}
                </span>
              </div>
              <p className="text-gray-300 text-xs leading-relaxed">{sig.whenYouSeeIt}</p>
              <p className="text-emerald-300 text-xs leading-relaxed bg-emerald-500/10 border border-emerald-500/20 rounded-xl p-2.5">
                <strong>Uygulama: </strong>{sig.actionStep}
              </p>
            </div>
          ))}
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-screen pt-24 pb-24 px-4 md:px-6 relative">
      <div className="max-w-4xl mx-auto">
        <AnalysisBackButton
          hasActiveResult={showResult}
          onResetResult={() => setShowResult(false)}
          label={showResult ? 'Sorgulama Ekranına Dön' : 'Geri Dön'}
        />

        <div className="flex items-center gap-4 mb-8">
          <div className="w-16 h-16 rounded-full bg-[#AF52DE]/10 border border-[#AF52DE]/30 flex items-center justify-center text-[#AF52DE]">
            <Hexagon size={32} />
          </div>
          <div>
            <h1 className="text-3xl font-bold text-white">Numeroloji & Harf Akustiği</h1>
            <p className="text-mystic-text-muted">Pisagor, Kabala & Beden Rezonans Merkezlerine Göre Titreşimsel Analiz</p>
          </div>
        </div>

        {/* Tab Selection (Sonuç ekranında da görünür; tıklandığında ilgili sorgulama sekmesine döner) */}
        <div className="grid grid-cols-3 border border-white/10 bg-black/40 rounded-2xl p-1 max-w-xl mx-auto mb-8">
          <button 
            type="button"
            onClick={() => {
              setActiveTab('name');
              setShowResult(false);
            }}
            className={`flex items-center justify-center gap-2 py-3 px-2 rounded-xl text-xs md:text-sm font-semibold transition-all cursor-pointer ${
              activeTab === 'name' ? 'bg-[#AF52DE] text-white shadow-lg' : 'text-mystic-text-muted hover:text-white'
            }`}
          >
            <User size={16} />
            <span>İsim & Ek İsim</span>
          </button>
          <button 
            type="button"
            onClick={() => {
              setActiveTab('brand');
              setShowResult(false);
            }}
            className={`flex items-center justify-center gap-2 py-3 px-2 rounded-xl text-xs md:text-sm font-semibold transition-all cursor-pointer ${
              activeTab === 'brand' ? 'bg-[#D4AF37] text-black font-bold shadow-lg' : 'text-mystic-text-muted hover:text-white'
            }`}
          >
            <Briefcase size={16} />
            <span>Marka & Şirket</span>
          </button>
          <button 
            type="button"
            onClick={() => {
              setActiveTab('date');
              setShowResult(false);
            }}
            className={`flex items-center justify-center gap-2 py-3 px-2 rounded-xl text-xs md:text-sm font-semibold transition-all cursor-pointer ${
              activeTab === 'date' ? 'bg-[#AF52DE] text-white shadow-lg' : 'text-mystic-text-muted hover:text-white'
            }`}
          >
            <Calendar size={16} />
            <span>Doğum Tarihi</span>
          </button>
        </div>

        {/* INPUT FORMS */}
        {!showResult ? (
          <div className="bg-black/50 backdrop-blur-md border border-white/10 p-6 md:p-8 rounded-3xl shadow-2xl relative overflow-hidden">
            {isAnalyzing && (
              <div className="absolute inset-0 bg-black/80 backdrop-blur-sm z-10 flex flex-col items-center justify-center text-[#AF52DE]">
                <Loader2 size={48} className="animate-spin mb-4" />
                <h3 className="text-xl font-bold mb-2 animate-pulse">Kozmik Ses ve Beden Rezonansları Titreşiyor...</h3>
                <p className="text-sm text-white/60">Kalp, Karın, Boğaz ve Zihin merkezleri taranıyor</p>
              </div>
            )}
            
            {formError && (
              <div className="bg-red-500/10 border border-red-500/20 text-red-400 p-3.5 rounded-xl text-xs leading-relaxed mb-6">
                {formError}
              </div>
            )}
            
            <form onSubmit={handleSubmit} className="space-y-6">
              {activeTab === 'name' && (
                <>
                  <div>
                    <label className="block text-sm font-medium text-mystic-text-muted mb-2">Nüfus Cüzdanındaki Tam Adınız ve Soyadınız *</label>
                    <div className="relative">
                      <User size={20} className="absolute left-4 top-1/2 -translate-y-1/2 text-white/40" />
                      <input 
                        required 
                        type="text" 
                        placeholder="Örn: Ayşe Yılmaz"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        className="w-full bg-white/5 border border-white/10 rounded-xl pl-12 pr-4 py-3 text-white focus:outline-none focus:border-[#AF52DE] transition-colors" 
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-mystic-text-muted mb-2">Doğum Tarihi *</label>
                    <div className="relative">
                      <Calendar size={20} className="absolute left-4 top-1/2 -translate-y-1/2 text-white/40" />
                      <input 
                        required 
                        type="date" 
                        min="1900-01-01"
                        max="2100-12-31"
                        value={birthDate}
                        onChange={(e) => setBirthDate(e.target.value)}
                        className="w-full bg-white/5 border border-white/10 rounded-xl pl-12 pr-4 py-3 text-white focus:outline-none focus:border-[#AF52DE] transition-colors" 
                      />
                    </div>
                  </div>

                  <div className="p-4 bg-white/5 border border-white/10 rounded-2xl text-xs text-mystic-text-muted space-y-1">
                    <p className="font-semibold text-white flex items-center gap-1.5">
                      <Sparkles size={14} className="text-[#AF52DE]" /> Ek İsim Simülasyonu & Beden Rezonansı
                    </p>
                    <p>
                      Mevcut isminizi analiz ettikten sonra raporda açılacak <strong>Simülatör</strong> ile düşündüğünüz ek isimleri deneyebilir, Kalp, Karın, Boğaz veya Zihin merkezlerinizin nasıl güçlendiğini canlı görebilirsiniz.
                    </p>
                  </div>

                  <button type="submit" className="w-full bg-[#AF52DE] hover:bg-[#8e3ec2] text-white font-bold text-lg py-4 rounded-xl transition-all shadow-[0_0_20px_rgba(175,82,222,0.3)]">
                    İsim & Çakra Profilimi Çıkar
                  </button>
                </>
              )}

              {activeTab === 'brand' && !isPurchasedOrAdmin && (
                <div className="bg-gradient-to-br from-[#D4AF37]/15 via-black/70 to-black/90 border border-[#D4AF37]/40 rounded-3xl p-6 md:p-8 text-center space-y-5 shadow-2xl relative overflow-hidden">
                  <div className="w-16 h-16 rounded-2xl bg-[#D4AF37]/15 border border-[#D4AF37]/30 flex items-center justify-center mx-auto shadow-[0_0_20px_rgba(212,175,55,0.2)]">
                    <Lock className="text-[#D4AF37]" size={32} />
                  </div>
                  <div>
                    <span className="text-[10px] uppercase font-bold tracking-widest text-[#D4AF37] block mb-1">
                      Özel Kariyer & Şirket Aracı
                    </span>
                    <h3 className="text-xl md:text-2xl font-bold text-white">
                      Marka & Şirket Akustiği Analizi
                    </h3>
                    <p className="text-xs md:text-sm text-mystic-text-muted mt-2 max-w-lg mx-auto leading-relaxed">
                      Firma, şirket ve proje isimlerinizin <strong>akustik gücünü (0-100)</strong>, <strong>Ouroboros aura kalkanını</strong>, <strong>4 bedensel rezonans merkezini</strong> ve <strong>4 sektörel başarı puanını</strong> analiz etmek Kapsamlı Numeroloji Raporu paketine (24 saat sınırsız erişim) dahildir.
                    </p>
                  </div>

                  <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
                    {!isLoggedIn ? (
                      <button
                        type="button"
                        onClick={() => saveNumDraftAndPromptAuth('preview')}
                        className="w-full sm:w-auto px-8 py-3 rounded-xl bg-[#D4AF37] hover:bg-[#b8972e] text-black font-bold text-sm transition-all shadow-[0_0_20px_rgba(212,175,55,0.3)] flex items-center justify-center gap-2 cursor-pointer"
                      >
                        <LogIn size={16} />
                        <span>Ücretsiz Giriş Yap / Üye Ol</span>
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={handlePurchaseNumerology}
                        className="w-full sm:w-auto px-8 py-3 rounded-xl bg-[#D4AF37] hover:bg-[#b8972e] text-black font-bold text-sm transition-all shadow-[0_0_20px_rgba(212,175,55,0.3)] flex items-center justify-center gap-2 cursor-pointer"
                      >
                        <Lock size={16} />
                        <span>Kapsamlı Raporu Aç (444 TL • 24 Saat Sınırsız)</span>
                      </button>
                    )}
                  </div>
                </div>
              )}

              {activeTab === 'brand' && isPurchasedOrAdmin && (
                <>
                  <div>
                    <label className="block text-sm font-medium text-mystic-text-muted mb-2">Firma, Şirket veya Proje İsmi *</label>
                    <div className="relative">
                      <Briefcase size={20} className="absolute left-4 top-1/2 -translate-y-1/2 text-white/40" />
                      <input 
                        required 
                        type="text" 
                        placeholder="Örn: 7Layers, Omnia Studio, Arcana Digital"
                        value={brandName}
                        onChange={(e) => setBrandName(e.target.value)}
                        className="w-full bg-white/5 border border-white/10 rounded-xl pl-12 pr-4 py-3 text-white focus:outline-none focus:border-[#D4AF37] transition-colors" 
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-mystic-text-muted mb-2">Slogan veya Ek Unvan (İsteğe Bağlı)</label>
                    <input 
                      type="text" 
                      placeholder="Örn: Ancient Knowledge Realm, Kadim Bilgiler Alanı, Creative Labs"
                      value={brandSlogan}
                      onChange={(e) => setBrandSlogan(e.target.value)}
                      className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-[#D4AF37] transition-colors" 
                    />
                  </div>

                  <div className="p-4 bg-[#D4AF37]/5 border border-[#D4AF37]/20 rounded-2xl text-xs text-mystic-text-muted space-y-1">
                    <p className="font-semibold text-[#D4AF37] flex items-center gap-1.5">
                      <Award size={14} /> Şirket İsmi Akustiği Neler Sağlar?
                    </p>
                    <p>
                      • <strong>Beden Rezonans Merkezleri:</strong> İsmin Kalp (Güven/Mülk), Karın (İrade/Satış), Boğaz (Yayılım) veya Zihin (Strateji) dengesi.<br />
                      • <strong>Ouroboros Geometrisi:</strong> İsmin ilk ve son harfinin parayı içeride tutma kabiliyeti.<br />
                      • <strong>Sektörel Başarı Puanları:</strong> Finans, Görsel Sanat, Akademi veya Teknoloji uyumu.
                    </p>
                  </div>

                  <button type="submit" className="w-full bg-[#D4AF37] hover:bg-[#b8972e] text-black font-bold text-lg py-4 rounded-xl transition-all shadow-[0_0_25px_rgba(212,175,55,0.4)]">
                    Marka Akustiğini Analiz Et
                  </button>
                </>
              )}

              {activeTab === 'date' && (
                <>
                  <div>
                    <label className="block text-sm font-medium text-mystic-text-muted mb-2">Doğum Tarihi *</label>
                    <div className="relative">
                      <Calendar size={20} className="absolute left-4 top-1/2 -translate-y-1/2 text-white/40" />
                      <input 
                        required 
                        type="date" 
                        min="1900-01-01"
                        max="2100-12-31"
                        value={birthDate}
                        onChange={(e) => setBirthDate(e.target.value)}
                        className="w-full bg-white/5 border border-white/10 rounded-xl pl-12 pr-4 py-3 text-white focus:outline-none focus:border-[#AF52DE] transition-colors" 
                      />
                    </div>
                  </div>
                  
                  <button type="submit" className="w-full bg-[#AF52DE] hover:bg-[#8e3ec2] text-white font-bold text-lg py-4 rounded-xl transition-all shadow-[0_0_20px_rgba(175,82,222,0.3)]">
                    Yaşam Yolu Raporumu Getir
                  </button>
                </>
              )}
            </form>
          </div>
        ) : (
          /* RESULTS VIEW */
          <div className="space-y-8 animate-in fade-in slide-in-from-bottom-8 duration-700">
            
            {/* BRAND RESULTS */}
            {activeTab === 'brand' && brandResult && isPurchasedOrAdmin && (
              <div className="space-y-8">
                {/* Brand Header & Score */}
                <div className="bg-gradient-to-br from-[#D4AF37]/15 via-black/50 to-black/80 border border-[#D4AF37]/40 rounded-3xl p-6 md:p-8 relative overflow-hidden shadow-2xl">
                  <div className="flex flex-col md:flex-row items-center justify-between gap-6">
                    <div>
                      <span className="text-xs uppercase tracking-widest text-[#D4AF37] font-bold block mb-1">
                        Kurumsal Akustik & Rezonans Raporu
                      </span>
                      <h2 className="text-3xl md:text-4xl font-extrabold text-white">
                        {brandResult.brandName}
                      </h2>
                      <p className="text-sm text-mystic-text-muted mt-2">
                        {brandResult.cleanLetters.length} Harf • {9 - brandResult.missingChakras.length}/9 Çakra Rezonansı
                      </p>
                    </div>

                    <div className="flex items-center gap-4 bg-black/60 border border-[#D4AF37]/30 rounded-2xl p-4 shrink-0">
                      <div className="w-20 h-20 rounded-full border-2 border-[#D4AF37] flex flex-col items-center justify-center shadow-[0_0_20px_rgba(212,175,55,0.2)]">
                        <span className="text-2xl font-bold text-[#D4AF37]">{brandResult.acousticScore}</span>
                        <span className="text-[9px] uppercase tracking-wider text-white/60">/ 100</span>
                      </div>
                      <div>
                        <span className="text-xs font-bold text-white block">Rezonans Skoru</span>
                        <span className="text-xs text-green-400 font-semibold">
                          {brandResult.acousticScore >= 80 ? '👑 Zirve Titreşim' : brandResult.acousticScore >= 60 ? '⚡ Güçlü Rezonans' : '🌱 Geliştirilebilir'}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Dominant Body Center Banner */}
                <div className="bg-[#D4AF37]/10 border border-[#D4AF37]/30 p-5 rounded-3xl flex items-start gap-3">
                  <Sparkles className="text-[#D4AF37] shrink-0 mt-0.5" size={22} />
                  <div>
                    <h4 className="text-sm font-bold text-[#D4AF37] mb-1">İsmin Bedensel Konuşma Tarzı:</h4>
                    <p className="text-xs md:text-sm text-gray-200 leading-relaxed font-medium">
                      {brandResult.dominantBodyVerdict}
                    </p>
                  </div>
                </div>

                {/* 4 BÜYÜK BEDENSEL REZONANS MERKEZİ (Sesin Doğduğu Beden Organları) */}
                <div>
                  <h3 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
                    <Compass size={20} className="text-[#D4AF37]" />
                    <span>Bedensel Rezonans Merkezleri (Sesin Doğduğu Organlar)</span>
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {/* 1. Kalp & Göğüs */}
                    <div className="bg-black/40 border border-green-500/20 rounded-2xl p-5 space-y-3">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <div className="p-2 rounded-xl bg-green-500/10 text-green-400">
                            <Heart size={20} />
                          </div>
                          <div>
                            <h4 className="font-bold text-white text-sm">Kalp & Göğüs Rezonansı</h4>
                            <span className="text-[10px] text-green-400 font-semibold">Sevgi, Güven & Bereket (Mülk)</span>
                          </div>
                        </div>
                        <span className="text-xl font-bold text-green-400">
                          %{brandResult.bodyResonance.heart.percentage}
                        </span>
                      </div>
                      <div className="h-2 bg-white/5 rounded-full overflow-hidden">
                        <div 
                          className="h-full bg-green-500 transition-all duration-500 rounded-full" 
                          style={{ width: `${brandResult.bodyResonance.heart.percentage}%` }}
                        />
                      </div>
                      <p className="text-xs text-gray-300 leading-relaxed">
                        Harfler: <strong>A, M, L, D, V</strong>. Göğüs kafesini titreterek müşteride sarsılmaz güven, aidiyet ve kalıcı mülk hissi uyandırır.
                      </p>
                    </div>

                    {/* 2. Karın & Mide */}
                    <div className="bg-black/40 border border-yellow-500/20 rounded-2xl p-5 space-y-3">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <div className="p-2 rounded-xl bg-yellow-500/10 text-yellow-400">
                            <Flame size={20} />
                          </div>
                          <div>
                            <h4 className="font-bold text-white text-sm">Karın & Mide Rezonansı</h4>
                            <span className="text-[10px] text-yellow-400 font-semibold">Solar Pleksus İradesi & Eylem</span>
                          </div>
                        </div>
                        <span className="text-xl font-bold text-yellow-400">
                          %{brandResult.bodyResonance.stomach.percentage}
                        </span>
                      </div>
                      <div className="h-2 bg-white/5 rounded-full overflow-hidden">
                        <div 
                          className="h-full bg-yellow-500 transition-all duration-500 rounded-full" 
                          style={{ width: `${brandResult.bodyResonance.stomach.percentage}%` }}
                        />
                      </div>
                      <p className="text-xs text-gray-300 leading-relaxed">
                        Harfler: <strong>U, Ü, O, Ö, K, Ç, C, T</strong>. Diyaframdan patlayan bu sesler satın alma eylemini, cesareti ve ticari iradeyi tetikler.
                      </p>
                    </div>

                    {/* 3. Boğaz & İfade */}
                    <div className="bg-black/40 border border-cyan-500/20 rounded-2xl p-5 space-y-3">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <div className="p-2 rounded-xl bg-cyan-500/10 text-cyan-400">
                            <MessageSquare size={20} />
                          </div>
                          <div>
                            <h4 className="font-bold text-white text-sm">Boğaz & İfade Rezonansı</h4>
                            <span className="text-[10px] text-cyan-400 font-semibold">İfade Köprüsü & Görünürlük</span>
                          </div>
                        </div>
                        <span className="text-xl font-bold text-cyan-400">
                          %{brandResult.bodyResonance.throat.percentage}
                        </span>
                      </div>
                      <div className="h-2 bg-white/5 rounded-full overflow-hidden">
                        <div 
                          className="h-full bg-cyan-500 transition-all duration-500 rounded-full" 
                          style={{ width: `${brandResult.bodyResonance.throat.percentage}%` }}
                        />
                      </div>
                      <p className="text-xs text-gray-300 leading-relaxed">
                        Harfler: <strong>E, H, N, B, P</strong>. Ses tellerinden kitlelere uzanan ifade köprüsüdür; ağızdan ağıza ve dijitalde hızlı yayılım sağlar.
                      </p>
                    </div>

                    {/* 4. Kafa & Zihin */}
                    <div className="bg-black/40 border border-purple-500/20 rounded-2xl p-5 space-y-3">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <div className="p-2 rounded-xl bg-purple-500/10 text-purple-400">
                            <Brain size={20} />
                          </div>
                          <div>
                            <h4 className="font-bold text-white text-sm">Kafa & Zihin Rezonansı</h4>
                            <span className="text-[10px] text-purple-400 font-semibold">Sezgi, Epifiz & Manyetik Kalkan</span>
                          </div>
                        </div>
                        <span className="text-xl font-bold text-purple-400">
                          %{brandResult.bodyResonance.head.percentage}
                        </span>
                      </div>
                      <div className="h-2 bg-white/5 rounded-full overflow-hidden">
                        <div 
                          className="h-full bg-purple-500 transition-all duration-500 rounded-full" 
                          style={{ width: `${brandResult.bodyResonance.head.percentage}%` }}
                        />
                      </div>
                      <p className="text-xs text-gray-300 leading-relaxed">
                        Harfler: <strong>I, İ, Y, S, Ş, Z, F, J, R</strong>. Sinüslerde ve epifiz bezinde çınlayarak markaya zihinsel prestij, strateji ve koruma aurası verir.
                      </p>
                    </div>
                  </div>
                </div>

                {/* Ouroboros Aura Rozeti */}
                <div className={`p-6 rounded-3xl border ${
                  brandResult.ouroboros.isClosed 
                    ? 'bg-gradient-to-r from-green-500/10 via-black/40 to-transparent border-green-500/30' 
                    : 'bg-black/40 border-white/10'
                }`}>
                  <div className="flex items-start gap-4">
                    <div className={`p-3 rounded-2xl shrink-0 ${
                      brandResult.ouroboros.isClosed ? 'bg-green-500/20 text-green-400' : 'bg-white/10 text-white/60'
                    }`}>
                      <ShieldCheck size={28} />
                    </div>
                    <div>
                      <div className="flex flex-wrap items-center gap-2 mb-2">
                        <h3 className="text-lg font-bold text-white">{brandResult.ouroboros.badge}</h3>
                        <span className={`text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full ${
                          brandResult.ouroboros.isClosed ? 'bg-green-500/20 text-green-400 border border-green-500/40' : 'bg-white/10 text-white/60'
                        }`}>
                          {brandResult.ouroboros.isClosed ? 'Kapalı Aura Kalkanı' : 'Açık Enerji Hattı'}
                        </span>
                      </div>
                      <p className="text-sm text-gray-300 leading-relaxed mb-4">
                        {brandResult.ouroboros.description}
                      </p>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs bg-black/40 p-3 rounded-xl border border-white/5 font-mono">
                        <div>
                          <strong className="text-mystic-primary">Temel Taşı (İlk Harf):</strong> {brandResult.cornerstone.char} ({brandResult.cornerstone.bodyCenterName} - {brandResult.cornerstone.element})
                        </div>
                        <div>
                          <strong className="text-mystic-primary">Zirve Taşı (Son Harf):</strong> {brandResult.capstone.char} ({brandResult.capstone.bodyCenterName} - {brandResult.capstone.element})
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Sektörel Uyumluluk Kartları */}
                <div>
                  <h3 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
                    <TrendingUp size={20} className="text-green-400" />
                    <span>Sektörel Başarı & Çekim Endeksi</span>
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="bg-black/40 border border-white/10 rounded-2xl p-5 space-y-3">
                      <div className="flex items-center justify-between">
                        <h4 className="font-bold text-white text-base">💰 Finans, E-Ticaret & Satış</h4>
                        <span className={`text-xs font-bold px-2.5 py-1 rounded-full ${
                          brandResult.industryScores.finance.level === 'high' ? 'bg-green-500/20 text-green-400 border border-green-500/30' :
                          brandResult.industryScores.finance.level === 'medium' ? 'bg-yellow-500/20 text-yellow-400' : 'bg-white/10 text-white/50'
                        }`}>
                          %{brandResult.industryScores.finance.score} Uyum
                        </span>
                      </div>
                      <p className="text-xs text-gray-300 leading-relaxed">
                        {brandResult.industryScores.finance.verdict}
                      </p>
                    </div>

                    <div className="bg-black/40 border border-white/10 rounded-2xl p-5 space-y-3">
                      <div className="flex items-center justify-between">
                        <h4 className="font-bold text-white text-base">🎨 Sanat, Görsel Tasarım & AI</h4>
                        <span className={`text-xs font-bold px-2.5 py-1 rounded-full ${
                          brandResult.industryScores.creative.level === 'high' ? 'bg-green-500/20 text-green-400 border border-green-500/30' :
                          brandResult.industryScores.creative.level === 'medium' ? 'bg-yellow-500/20 text-yellow-400' : 'bg-white/10 text-white/50'
                        }`}>
                          %{brandResult.industryScores.creative.score} Uyum
                        </span>
                      </div>
                      <p className="text-xs text-gray-300 leading-relaxed">
                        {brandResult.industryScores.creative.verdict}
                      </p>
                    </div>

                    <div className="bg-black/40 border border-white/10 rounded-2xl p-5 space-y-3">
                      <div className="flex items-center justify-between">
                        <h4 className="font-bold text-white text-base">📚 Eğitim, Akademi & Ruhsal Danışmanlık</h4>
                        <span className={`text-xs font-bold px-2.5 py-1 rounded-full ${
                          brandResult.industryScores.educationSpiritual.level === 'high' ? 'bg-green-500/20 text-green-400 border border-green-500/30' :
                          brandResult.industryScores.educationSpiritual.level === 'medium' ? 'bg-yellow-500/20 text-yellow-400' : 'bg-white/10 text-white/50'
                        }`}>
                          %{brandResult.industryScores.educationSpiritual.score} Uyum
                        </span>
                      </div>
                      <p className="text-xs text-gray-300 leading-relaxed">
                        {brandResult.industryScores.educationSpiritual.verdict}
                      </p>
                    </div>

                    <div className="bg-black/40 border border-white/10 rounded-2xl p-5 space-y-3">
                      <div className="flex items-center justify-between">
                        <h4 className="font-bold text-white text-base">⚡ Teknoloji, Yazılım & İnovasyon</h4>
                        <span className={`text-xs font-bold px-2.5 py-1 rounded-full ${
                          brandResult.industryScores.technology.level === 'high' ? 'bg-green-500/20 text-green-400 border border-green-500/30' :
                          brandResult.industryScores.technology.level === 'medium' ? 'bg-yellow-500/20 text-yellow-400' : 'bg-white/10 text-white/50'
                        }`}>
                          %{brandResult.industryScores.technology.score} Uyum
                        </span>
                      </div>
                      <p className="text-xs text-gray-300 leading-relaxed">
                        {brandResult.industryScores.technology.verdict}
                      </p>
                    </div>
                  </div>
                </div>

                {/* 9 Çakra Güç Barları */}
                <div className="bg-black/40 border border-white/10 rounded-3xl p-6">
                  <h3 className="text-lg font-bold text-white mb-4">9 Çakra Frekans Dağılımı</h3>
                  <div className="space-y-3">
                    {[1, 2, 3, 4, 5, 6, 7, 8, 9].map(chNum => {
                      const count = brandResult.matrix[chNum - 1];
                      const meta = CHAKRA_METADATA[chNum];
                      return (
                        <div key={chNum} className="flex items-center gap-3 text-xs">
                          <span className="w-6 font-bold text-white font-mono">{chNum}.</span>
                          <span className="w-24 md:w-32 text-gray-300 truncate">{meta.name}</span>
                          <div className="flex-1 h-3 bg-white/5 rounded-full overflow-hidden border border-white/5">
                            <div 
                              className="h-full rounded-full transition-all duration-500" 
                              style={{ 
                                width: count === 0 ? '0%' : `${Math.min(100, count * 33)}%`,
                                backgroundColor: meta.color 
                              }}
                            />
                          </div>
                          <span className={`w-16 text-right font-semibold ${count === 0 ? 'text-red-400' : 'text-green-400'}`}>
                            {count === 0 ? 'Eksik' : `${count} Harf`}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Güçlü Yönler & Tavsiyeler */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="bg-green-500/5 border border-green-500/20 rounded-2xl p-5 space-y-3">
                    <h4 className="font-bold text-green-400 text-sm flex items-center gap-2">
                      <CheckCircle2 size={16} /> Markanın Güçlü Frekansları
                    </h4>
                    <ul className="space-y-2 text-xs text-gray-300">
                      {brandResult.strengths.map((str, idx) => (
                        <li key={idx} className="flex items-start gap-2">
                          <span className="text-green-400 mt-0.5">•</span>
                          <span>{str}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="bg-[#D4AF37]/5 border border-[#D4AF37]/20 rounded-2xl p-5 space-y-3">
                    <h4 className="font-bold text-[#D4AF37] text-sm flex items-center gap-2">
                      <Sparkles size={16} /> Büyüme & Optimizasyon İpuçları
                    </h4>
                    <ul className="space-y-2 text-xs text-gray-300">
                      {brandResult.recommendations.map((rec, idx) => (
                        <li key={idx} className="flex items-start gap-2">
                          <span className="text-[#D4AF37] mt-0.5">•</span>
                          <span>{rec}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                {renderDisclaimer()}
              </div>
            )}

            {/* PERSONAL NAME & SIMULATOR RESULTS */}
            {activeTab === 'name' && nameResults && (
              <>
                {/* Report Header */}
                <div className="bg-[#D4AF37]/10 border border-[#D4AF37]/30 rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3">
                  <h2 className="text-xl font-bold text-[#D4AF37]">
                    {name.toLocaleUpperCase('tr-TR')} ÖZEL ANALİZİ
                  </h2>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-white font-medium bg-black/40 px-4 py-1.5 rounded-full border border-white/10 text-sm">
                      {formatDate(birthDate)}
                    </span>
                    {!isPurchasedOrAdmin && (
                      <button
                        type="button"
                        onClick={handlePurchaseNumerology}
                        className="text-xs px-4 py-2 rounded-full bg-gradient-to-r from-[#D4AF37] to-[#B8860B] hover:brightness-110 text-black font-bold flex items-center gap-1.5 shadow-lg shadow-[#D4AF37]/20 cursor-pointer"
                      >
                        <Lock size={13} />
                        <span>Kapsamlı Raporu Aç (444 TL • 24 Saat)</span>
                      </button>
                    )}
                  </div>
                </div>

                {/* Özet Tablosu (1. Katman Görsel Kanca: Tüm ziyaretçilere açık) */}
                <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                  <div className="bg-black/40 border border-white/10 rounded-2xl p-4 text-center">
                    <span className="text-xs uppercase tracking-wider text-mystic-text-muted block mb-1">Hayat Kulvarı</span>
                    <span className="text-2xl font-bold text-white font-serif">{nameResults.lifePathRaw}</span>
                  </div>
                  <div className="bg-black/40 border border-white/10 rounded-2xl p-4 text-center">
                    <span className="text-xs uppercase tracking-wider text-mystic-text-muted block mb-1">Kişilik Rakamı</span>
                    <span className="text-2xl font-bold text-white font-serif">{nameResults.personality}</span>
                  </div>
                  <div className="bg-black/40 border border-white/10 rounded-2xl p-4 text-center">
                    <span className="text-xs uppercase tracking-wider text-mystic-text-muted block mb-1">İsim Numarası</span>
                    <span className="text-2xl font-bold text-white font-serif">{nameResults.destiny}</span>
                  </div>
                  <div className="bg-black/40 border border-white/10 rounded-2xl p-4 text-center">
                    <span className="text-xs uppercase tracking-wider text-mystic-text-muted block mb-1">En Büyük Sınav</span>
                    <span className="text-2xl font-bold text-red-500 font-serif">{nameResults.challenges}</span>
                  </div>
                  <div className="bg-black/40 border border-white/10 rounded-2xl p-4 text-center">
                    <span className="text-xs uppercase tracking-wider text-mystic-text-muted block mb-1">Ruhunu Tanımlama</span>
                    <span className="text-2xl font-bold text-white font-serif">{nameResults.soulUrge}</span>
                  </div>
                  <div className="bg-black/40 border border-white/10 rounded-2xl p-4 text-center">
                    <span className="text-xs uppercase tracking-wider text-mystic-text-muted block mb-1">Varoluş Amacı</span>
                    <span className="text-2xl font-bold text-white font-serif">{nameResults.purpose}</span>
                  </div>
                </div>

                {!isLoggedIn ? (
                  <div className="bg-gradient-to-br from-[#AF52DE]/15 via-black/70 to-black/90 border border-[#D4AF37]/35 rounded-3xl p-6 md:p-8 text-center space-y-4 shadow-2xl mt-4">
                    <div className="w-14 h-14 rounded-2xl bg-[#D4AF37]/15 border border-[#D4AF37]/35 flex items-center justify-center mx-auto text-[#D4AF37]">
                      <Lock size={26} />
                    </div>
                    <h3 className="text-xl md:text-2xl font-bold text-white">
                      Temel Hayat Kulvarı Özetinizi Açmak İçin Giriş Yapın
                    </h3>
                    <p className="text-xs md:text-sm text-mystic-text-muted max-w-lg mx-auto leading-relaxed">
                      Sayısal matrisiniz hesaplandı! Ana Hayat Kulvarı (Yaşam Yolu) yorumunuzu ücretsiz okumak ve kapsamlı çakra/isim rezonans analizlerine devam etmek için ücretsiz giriş yapın veya üye olun.
                    </p>
                    <button
                      type="button"
                      onClick={() => saveNumDraftAndPromptAuth('preview')}
                      className="px-7 py-3 rounded-xl bg-gradient-to-r from-[#D4AF37] to-[#B8860B] hover:brightness-110 text-black font-bold text-sm shadow-lg shadow-[#D4AF37]/20 cursor-pointer"
                    >
                      Ücretsiz Giriş Yap / Üye Ol
                    </button>
                  </div>
                ) : (
                  <>
                    {/* 2. Katman (Ücretsiz Üye): Yalnızca Hayat Kulvarı Temel Özeti Açık */}
                    {!isPurchasedOrAdmin && (
                      <div className="space-y-6 pt-4">
                        <div className="flex items-center justify-between border-b border-white/5 pb-2 flex-wrap gap-2">
                          <h3 className="text-xl font-bold text-white tracking-wide">Hayat Kulvarı Temel Özeti</h3>
                          <span className="text-xs px-3 py-1 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 font-semibold">
                            Ücretsiz Temel Özet
                          </span>
                        </div>
                        {renderAnalysisCard("Hayat Kulvarı (Yaşam Yolu)", nameResults.lifePath, "lifePathDetails")}

                        <div className="bg-gradient-to-br from-[#AF52DE]/15 via-black/75 to-black/95 border border-[#D4AF37]/40 rounded-3xl p-6 md:p-8 text-center space-y-4 shadow-2xl">
                          <div className="w-14 h-14 rounded-2xl bg-[#D4AF37]/15 border border-[#D4AF37]/35 flex items-center justify-center mx-auto text-[#D4AF37]">
                            <Lock size={26} />
                          </div>
                          <h3 className="text-xl md:text-2xl font-bold text-white">
                            9 Çakra Harf Matrisi, Kader &amp; Ruh Güdüsü + Ek İsim Simülatörü Kilitli
                          </h3>
                          <p className="text-xs md:text-sm text-mystic-text-muted max-w-xl mx-auto leading-relaxed">
                            İsminizdeki eksik karmik çakraları, Kişilik-Kader-Ruh Güdüsü derin raporlarını, Ek İsim Frekans Simülatörünü ve Şirket/Marka Akustiği analizini 24 saat boyunca sınırsız kullanmak için kapsamlı raporu açın.
                          </p>
                          <button
                            type="button"
                            onClick={handlePurchaseNumerology}
                            className="px-7 py-3.5 rounded-xl bg-gradient-to-r from-[#D4AF37] to-[#B8860B] hover:brightness-110 text-black font-bold text-sm shadow-lg shadow-[#D4AF37]/20 cursor-pointer inline-flex items-center gap-2"
                          >
                            <Lock size={15} />
                            <span>Kapsamlı Numeroloji Raporunu Aç (444 TL • 24 Saat Sınırsız)</span>
                          </button>
                        </div>
                      </div>
                    )}

                    {isPurchasedOrAdmin && (
                      <>
                        {/* Çakra Sütunu Ve Açıklaması */}
                        <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-start mt-4">
                          <div className="md:col-span-5 border border-white/10 bg-black/30 rounded-2xl overflow-hidden">
                            <div className="bg-white/5 py-3 text-center border-b border-white/10">
                              <span className="text-sm font-bold text-[#AF52DE]">Çakra Sütunu</span>
                            </div>
                            <div className="divide-y divide-white/5">
                              {[9, 8, 7, 6, 5, 4, 3, 2, 1].map((c) => {
                                const count = nameResults.chakraMatrix[c - 1];
                                return (
                                  <div key={c} className="flex items-center justify-between px-4 py-2.5 text-sm">
                                    <span className="text-mystic-text-muted">{c}. Çakra</span>
                                    <span className={`font-semibold ${
                                      count === 0 ? 'text-red-500' : 
                                      count === 2 ? 'text-green-400' :
                                      count === 3 ? 'text-yellow-400' :
                                      count >= 4 ? 'text-[#AF52DE]' : 'text-white'
                                    }`}>
                                      {getMatrixText(count)}
                                    </span>
                                  </div>
                                );
                              })}
                            </div>
                          </div>

                          <div className="md:col-span-7 space-y-4">
                            <div className="bg-[#AF52DE]/10 border border-[#AF52DE]/20 px-3 py-1.5 rounded-lg inline-flex items-center gap-2 text-xs font-bold text-[#AF52DE]">
                              <Sparkles size={14} />
                              <span>Enerji Meridyenleri</span>
                            </div>
                            <p className="text-sm text-mystic-text-muted leading-relaxed">
                              Bu tablo, isminizi oluşturan harflerin 9 temel çakranıza ne kadar enerji (frekans) gönderdiğini gösterir. Bu dağılım, doğuştan gelen ruhsal yeteneklerinizi ve bu hayatta öğrenmeniz gereken karmik dersleri belirler.
                            </p>
                            <div className="space-y-2.5 pt-2">
                              <div className="flex items-start gap-3 text-xs leading-relaxed text-mystic-text-muted">
                                <span className="w-3 h-3 rounded-full bg-red-500 shrink-0 mt-0.5"></span>
                                <p><strong className="text-red-500">Eksik:</strong> Bu yaşamdaki karmik sınavınızdır. Ek isim simülasyonu ile bu frekansı dengeleyebilirsiniz.</p>
                              </div>
                              <div className="flex items-start gap-3 text-xs leading-relaxed text-mystic-text-muted">
                                <span className="w-3 h-3 rounded-full bg-white/40 shrink-0 mt-0.5"></span>
                                <p><strong className="text-white">1 Harf:</strong> Doğal ve dengeli bir enerji akışı vardır.</p>
                              </div>
                              <div className="flex items-start gap-3 text-xs leading-relaxed text-mystic-text-muted">
                                <span className="w-3 h-3 rounded-full bg-green-400 shrink-0 mt-0.5"></span>
                                <p><strong className="text-green-400">2 Harf:</strong> Güçlü ve verimli bir enerji hattıdır.</p>
                              </div>
                              <div className="flex items-start gap-3 text-xs leading-relaxed text-mystic-text-muted">
                                <span className="w-3 h-3 rounded-full bg-yellow-400 shrink-0 mt-0.5"></span>
                                <p><strong className="text-yellow-400">3 Harf:</strong> Baskın güçtür. Seçimlerinizi güçlü bir şekilde yönlendirir.</p>
                              </div>
                              <div className="flex items-start gap-3 text-xs leading-relaxed text-mystic-text-muted">
                                <span className="w-3 h-3 rounded-full bg-[#AF52DE] shrink-0 mt-0.5"></span>
                                <p><strong className="text-[#AF52DE]">4+ Harf:</strong> Ana taşıyıcı kolonunuz olan yeteneğinizdir.</p>
                              </div>
                            </div>
                          </div>
                        </div>

                        {/* Detaylı Analizler */}
                        <div className="space-y-6 pt-4">
                          <h3 className="text-xl font-bold text-white tracking-wide border-b border-white/5 pb-2">Detaylı Analiz Raporları</h3>
                          {renderAnalysisCard("Hayat Kulvarı (Yaşam Yolu)", nameResults.lifePath, "lifePathDetails")}
                          {renderAnalysisCard("En Ön Plandaki Kişilik", nameResults.personality, "personalityDetails")}
                          {renderAnalysisCard("İsim Numaranız (Kader Sayısı)", nameResults.destiny, "description")}
                          {renderAnalysisCard("Ruhunuzu Tanımlama (Ruh Güdüsü)", nameResults.soulUrge, "soulUrgeDetails")}
                        </div>

                        {isAdmin && renderBarcodeWarnings(nameResults.lifePath, parseInt(birthDate.split('-')[2]), nameResults.destiny, nameResults.soulUrge, nameResults.personality, nameResults.chakraMatrix)}
                      </>
                    )}
                  </>
                )}

                {/* INTERACTIVE ADDITIONAL NAME SIMULATOR */}
                {isPurchasedOrAdmin && (
                  <div className="bg-gradient-to-br from-[#AF52DE]/15 via-black/60 to-black/90 border border-[#AF52DE]/40 rounded-3xl p-6 md:p-8 shadow-2xl space-y-6 mt-6">
                  <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 border-b border-white/10 pb-4">
                    <div>
                      <span className="text-xs uppercase tracking-widest text-[#AF52DE] font-bold block mb-1">
                        Özel Laboratuvar
                      </span>
                      <h3 className="text-2xl font-extrabold text-white flex items-center gap-2">
                        <Sparkles className="text-[#AF52DE]" /> Ek İsim Simülatörü & Çakra Tamamlama
                      </h3>
                      <p className="text-xs text-mystic-text-muted mt-1">
                        İsminize ikinci bir isim eklediğinizde eksik çakralarınızın ve beden merkezlerinizin nasıl güçlendiğini canlı test edin.
                      </p>
                    </div>

                    {simulationData && (
                      <div className="flex items-center gap-3 bg-black/60 border border-white/10 rounded-2xl px-4 py-3 shrink-0">
                        <div className="text-center">
                          <span className="text-[10px] text-mystic-text-muted uppercase block">Önceki Puan</span>
                          <span className="text-lg font-bold text-white">{simulationData.scoreChange.originalScore}</span>
                        </div>
                        <ArrowRight size={16} className="text-[#AF52DE]" />
                        <div className="text-center">
                          <span className="text-[10px] text-green-400 uppercase block">Simülasyon</span>
                          <span className="text-2xl font-bold text-green-400">{simulationData.scoreChange.simulatedScore}</span>
                        </div>
                        {simulationData.scoreChange.difference > 0 && (
                          <span className="text-xs font-bold text-green-400 bg-green-500/10 px-2 py-1 rounded-full border border-green-500/30">
                            +{simulationData.scoreChange.difference}
                          </span>
                        )}
                      </div>
                    )}
                  </div>

                  {/* Simulator Input Bar */}
                  <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
                    <div className="md:col-span-8">
                      <label className="block text-xs font-semibold text-mystic-text-muted mb-1.5">
                        Test Etmek İstediğiniz Ek İsim:
                      </label>
                      <input 
                        type="text" 
                        placeholder="Örn: Melis, Berk, Defne, Arya, Gizem..."
                        value={additionalNameInput}
                        onChange={(e) => handleAdditionalNameChange(e.target.value)}
                        className="w-full bg-white/5 border border-[#AF52DE]/50 focus:border-[#AF52DE] rounded-xl px-4 py-3 text-white text-base focus:outline-none transition-all shadow-inner"
                      />
                    </div>
                    <div className="md:col-span-4 flex items-end">
                      {additionalNameInput.trim() && (
                        <button 
                          onClick={() => handleAdditionalNameChange('')}
                          className="w-full py-3 px-4 rounded-xl text-xs font-semibold bg-white/10 hover:bg-white/20 text-white transition-colors"
                        >
                          Simülasyonu Sıfırla
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Simulation Comparative Status */}
                  {simulationData && (
                    <div className="space-y-4">
                      {/* Dominant Body Center Verdict */}
                      <div className="p-4 rounded-2xl bg-[#AF52DE]/10 border border-[#AF52DE]/30 flex items-center gap-3 text-xs">
                        <Sparkles size={20} className="text-[#AF52DE] shrink-0" />
                        <div>
                          <span className="font-bold text-white block mb-0.5">
                            İsminizin Beden Rezonansı: {simulationData.dominantBodyVerdict}
                          </span>
                        </div>
                      </div>

                      {/* Body Center Gains Badges */}
                      {simulationData.bodyCenterGains.length > 0 && (
                        <div className="flex flex-wrap gap-2">
                          {simulationData.bodyCenterGains.map((gain, gIdx) => (
                            <span key={gIdx} className="text-xs font-bold bg-green-500/15 text-green-400 border border-green-500/30 px-3 py-1 rounded-full flex items-center gap-1.5">
                              <CheckCircle2 size={14} />
                              {gain}
                            </span>
                          ))}
                        </div>
                      )}

                      {/* 4 Bedensel Rezonans Merkezi Barları */}
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                        <div className="bg-black/40 border border-green-500/20 p-3 rounded-xl">
                          <div className="flex items-center justify-between text-xs mb-1">
                            <span className="text-green-400 font-bold flex items-center gap-1"><Heart size={14} /> Kalp & Göğüs</span>
                            <span className="text-white font-bold">%{simulationData.simulatedBodyResonance.heart.percentage}</span>
                          </div>
                          <div className="h-1.5 bg-white/5 rounded-full overflow-hidden">
                            <div className="h-full bg-green-500 rounded-full" style={{ width: `${simulationData.simulatedBodyResonance.heart.percentage}%` }} />
                          </div>
                          <span className="text-[10px] text-gray-400 block mt-1">A, M, L, D, V</span>
                        </div>

                        <div className="bg-black/40 border border-yellow-500/20 p-3 rounded-xl">
                          <div className="flex items-center justify-between text-xs mb-1">
                            <span className="text-yellow-400 font-bold flex items-center gap-1"><Flame size={14} /> Karın & Mide</span>
                            <span className="text-white font-bold">%{simulationData.simulatedBodyResonance.stomach.percentage}</span>
                          </div>
                          <div className="h-1.5 bg-white/5 rounded-full overflow-hidden">
                            <div className="h-full bg-yellow-500 rounded-full" style={{ width: `${simulationData.simulatedBodyResonance.stomach.percentage}%` }} />
                          </div>
                          <span className="text-[10px] text-gray-400 block mt-1">U, Ü, O, K, Ç, C, T</span>
                        </div>

                        <div className="bg-black/40 border border-cyan-500/20 p-3 rounded-xl">
                          <div className="flex items-center justify-between text-xs mb-1">
                            <span className="text-cyan-400 font-bold flex items-center gap-1"><MessageSquare size={14} /> Boğaz & İfade</span>
                            <span className="text-white font-bold">%{simulationData.simulatedBodyResonance.throat.percentage}</span>
                          </div>
                          <div className="h-1.5 bg-white/5 rounded-full overflow-hidden">
                            <div className="h-full bg-cyan-500 rounded-full" style={{ width: `${simulationData.simulatedBodyResonance.throat.percentage}%` }} />
                          </div>
                          <span className="text-[10px] text-gray-400 block mt-1">E, H, N, B, P</span>
                        </div>

                        <div className="bg-black/40 border border-purple-500/20 p-3 rounded-xl">
                          <div className="flex items-center justify-between text-xs mb-1">
                            <span className="text-purple-400 font-bold flex items-center gap-1"><Brain size={14} /> Kafa & Zihin</span>
                            <span className="text-white font-bold">%{simulationData.simulatedBodyResonance.head.percentage}</span>
                          </div>
                          <div className="h-1.5 bg-white/5 rounded-full overflow-hidden">
                            <div className="h-full bg-purple-500 rounded-full" style={{ width: `${simulationData.simulatedBodyResonance.head.percentage}%` }} />
                          </div>
                          <span className="text-[10px] text-gray-400 block mt-1">I, İ, Y, S, Ş, Z, F, J, R</span>
                        </div>
                      </div>

                      {/* Newly Filled Badges */}
                      {simulationData.newlyFilledChakras.length > 0 && (
                        <div className="p-4 rounded-2xl bg-green-500/10 border border-green-500/30 flex items-center gap-3">
                          <CheckCircle2 size={20} className="text-green-400 shrink-0" />
                          <div className="text-xs">
                            <span className="font-bold text-green-400 block mb-0.5">
                              Tebrikler! Ek İsim ile Yeni Kapanan Karmik Çakralar:
                            </span>
                            <span className="text-white">
                              {simulationData.newlyFilledChakras.map(ch => `${ch}. Çakra (${CHAKRA_METADATA[ch].name})`).join(', ')}
                            </span>
                          </div>
                        </div>
                      )}

                      {/* 9-Chakra Live Matrix Comparison */}
                      <div className="grid grid-cols-3 md:grid-cols-9 gap-2 text-center pt-2">
                        {[1, 2, 3, 4, 5, 6, 7, 8, 9].map(c => {
                          const origCount = simulationData.originalMatrix[c - 1];
                          const simCount = simulationData.simulatedMatrix[c - 1];
                          const isNewlyFilled = origCount === 0 && simCount > 0;
                          const isStillEmpty = simCount === 0;

                          return (
                            <div 
                              key={c} 
                              className={`p-2.5 rounded-xl border transition-all ${
                                isNewlyFilled 
                                  ? 'bg-green-500/20 border-green-400 ring-2 ring-green-400/30' 
                                  : isStillEmpty 
                                  ? 'bg-red-500/10 border-red-500/30 opacity-70' 
                                  : 'bg-black/40 border-white/10'
                              }`}
                            >
                              <span className="text-[10px] text-mystic-text-muted block">{c}. Çakra</span>
                              <span className="text-base font-bold text-white block mt-0.5">{simCount}</span>
                              <span className="text-[9px] block uppercase font-bold tracking-wider mt-0.5">
                                {isNewlyFilled ? (
                                  <span className="text-green-400">Yeni Doldu!</span>
                                ) : isStillEmpty ? (
                                  <span className="text-red-400">Eksik</span>
                                ) : (
                                  <span className="text-white/60">Aktif</span>
                                )}
                              </span>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {/* SMART RECOMMENDATIONS BY GOAL */}
                  <div className="border-t border-white/10 pt-6 space-y-4">
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
                      <div>
                        <h4 className="text-sm font-bold text-white flex items-center gap-2">
                          <Award size={16} className="text-[#D4AF37]" /> Hedefinize Göre Tavsiye Edilen Ek İsimler:
                        </h4>
                        <p className="text-xs text-mystic-text-muted">
                          Hangi enerjiyi hayatınıza çekmek istiyorsanız seçin; sistem eksik çakralarınızı kapatan isimleri önersin:
                        </p>
                      </div>

                      {/* Goal Selector Buttons */}
                      <div className="flex flex-wrap gap-1.5 bg-black/50 p-1 rounded-xl border border-white/10">
                        <button
                          onClick={() => setSelectedGoal('wealth')}
                          className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                            selectedGoal === 'wealth' ? 'bg-[#D4AF37] text-black shadow' : 'text-gray-400 hover:text-white'
                          }`}
                        >
                          💰 Bolluk & Para
                        </button>
                        <button
                          onClick={() => setSelectedGoal('fame')}
                          className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                            selectedGoal === 'fame' ? 'bg-[#AF52DE] text-white shadow' : 'text-gray-400 hover:text-white'
                          }`}
                        >
                          🌟 Görünürlük
                        </button>
                        <button
                          onClick={() => setSelectedGoal('love')}
                          className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                            selectedGoal === 'love' ? 'bg-pink-500 text-white shadow' : 'text-gray-400 hover:text-white'
                          }`}
                        >
                          💖 Aşk & Çekim
                        </button>
                        <button
                          onClick={() => setSelectedGoal('spiritual')}
                          className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                            selectedGoal === 'spiritual' ? 'bg-blue-500 text-white shadow' : 'text-gray-400 hover:text-white'
                          }`}
                        >
                          🧘 Ruhsal Sezgi
                        </button>
                      </div>
                    </div>

                    {/* Filtered Recommended Names Grid */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-3 pt-2">
                      {simulationData && PhoneticChakraEngine.getRecommendedNamesForMissingChakras(
                        simulationData.originalMissing, 
                        selectedGoal
                      ).slice(0, 6).map((item, idx) => (
                        <div 
                          key={idx} 
                          className="bg-black/50 border border-white/10 hover:border-[#AF52DE]/50 p-4 rounded-2xl transition-all flex flex-col justify-between group"
                        >
                          <div>
                            <div className="flex items-center justify-between mb-2">
                              <h5 className="text-lg font-bold text-white group-hover:text-[#AF52DE] transition-colors">{item.name}</h5>
                              <span className={`text-[10px] uppercase font-bold px-2 py-0.5 rounded-md ${
                                item.bodyCenter === 'heart' ? 'bg-green-500/20 text-green-400' :
                                item.bodyCenter === 'stomach' ? 'bg-yellow-500/20 text-yellow-400' :
                                item.bodyCenter === 'throat' ? 'bg-cyan-500/20 text-cyan-400' : 'bg-purple-500/20 text-purple-400'
                              }`}>
                                {item.bodyCenter === 'heart' ? 'Kalp' : item.bodyCenter === 'stomach' ? 'Karın' : item.bodyCenter === 'throat' ? 'Boğaz' : 'Zihin'}
                              </span>
                            </div>
                            <p className="text-xs text-gray-300 leading-relaxed mb-3">
                              {item.reason}
                            </p>
                          </div>
                          
                          <button
                            onClick={() => handleAdditionalNameChange(item.name)}
                            className="w-full py-2 bg-white/5 hover:bg-[#AF52DE] text-white text-xs font-bold rounded-xl transition-all border border-white/10 hover:border-transparent flex items-center justify-center gap-1.5"
                          >
                            <span>Bu İsmi Simüle Et</span>
                            <ArrowRight size={14} />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}

                {renderDisclaimer()}
              </>
            )}

            {/* DATE ONLY RESULTS */}
            {activeTab === 'date' && lifePath && (
              <>
                <div className="bg-[#D4AF37]/10 border border-[#D4AF37]/30 rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3">
                  <h2 className="text-xl font-bold text-[#D4AF37]">
                    Doğum Tarihi Sayısal Analizi
                  </h2>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-white font-medium bg-black/40 px-4 py-1.5 rounded-full border border-white/10 text-sm">
                      {formatDate(birthDate)}
                    </span>
                    {!isPurchasedOrAdmin && (
                      <button
                        type="button"
                        onClick={handlePurchaseNumerology}
                        className="text-xs px-4 py-2 rounded-full bg-gradient-to-r from-[#D4AF37] to-[#B8860B] hover:brightness-110 text-black font-bold flex items-center gap-1.5 shadow-lg shadow-[#D4AF37]/20 cursor-pointer"
                      >
                        <Lock size={13} />
                        <span>Kapsamlı Raporu Aç (444 TL • 24 Saat)</span>
                      </button>
                    )}
                  </div>
                </div>

                {/* Life Path Number (1. Katman Rakam Görsel Kanca, 2. Katman Ücretsiz Üye Temel Özet) */}
                <div className="bg-black/40 border border-white/10 rounded-3xl p-6 md:p-8 relative overflow-hidden group hover:border-[#AF52DE]/40 transition-colors">
                  <div className="absolute top-0 right-0 w-64 h-64 bg-[#AF52DE]/5 rounded-full blur-3xl -z-10 group-hover:bg-[#AF52DE]/10 transition-colors"></div>
                  
                  <div className="flex flex-col md:flex-row gap-6 md:gap-10">
                    <div className="flex flex-col items-center justify-start shrink-0">
                      <div className="text-sm text-mystic-text-muted mb-3 uppercase tracking-wider font-semibold">Yaşam Yolu</div>
                      <div className="w-32 h-32 rounded-2xl bg-gradient-to-br from-[#AF52DE]/20 to-transparent border border-[#AF52DE]/30 flex flex-col items-center justify-center shadow-lg">
                        <span className="text-5xl font-light text-white font-serif">{lifePath?.number}</span>
                      </div>
                    </div>
                    
                    <div className="flex-1 space-y-4">
                      <div className="border-b border-white/5 pb-4 flex items-center justify-between flex-wrap gap-2">
                        <div>
                          <h3 className="text-2xl font-bold text-[#AF52DE] mb-2">Yaşam Yolu Numarası - {lifePath?.number}</h3>
                          <p className="text-sm text-gray-400 font-mono bg-black/30 p-2 rounded-lg inline-block border border-white/5">
                            {lifePath?.calculationString}
                          </p>
                        </div>
                        {isLoggedIn && !isPurchasedOrAdmin && (
                          <span className="text-xs px-3 py-1 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 font-semibold">
                            Ücretsiz Temel Özet
                          </span>
                        )}
                      </div>

                      {!isLoggedIn ? (
                        <div className="bg-black/35 border border-[#D4AF37]/30 rounded-2xl p-5 text-center space-y-3">
                          <p className="text-xs md:text-sm text-mystic-text-muted leading-relaxed">
                            Yaşam Yolu numaranız hesaplandı! Karakter özetinizi ücretsiz okumak için lütfen giriş yapın veya ücretsiz hesabınızı oluşturun.
                          </p>
                          <button
                            type="button"
                            onClick={() => saveNumDraftAndPromptAuth('preview')}
                            className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-[#D4AF37] to-[#B8860B] hover:brightness-110 text-black font-bold text-xs sm:text-sm cursor-pointer"
                          >
                            Ücretsiz Giriş Yap / Üye Ol
                          </button>
                        </div>
                      ) : (
                        <>
                          <div>
                            <h4 className="text-white font-semibold mb-2 flex items-center gap-2">
                              <Target size={18} className="text-[#AF52DE]" /> Karakter, olasılıklar:
                            </h4>
                            <p className="text-gray-300 leading-relaxed text-sm">
                              {lpData?.character}
                            </p>
                          </div>
                          {isPurchasedOrAdmin && (
                            <div className="pt-2">
                              <h4 className="text-white font-semibold mb-2 flex items-center gap-2">
                                <ArrowRight size={18} className="text-[#AF52DE]" /> Zayıf yönler, öğrenilmesi gerekenler:
                              </h4>
                              <p className="text-gray-300 leading-relaxed text-sm">
                                {lpData?.weakness}
                              </p>
                            </div>
                          )}
                        </>
                      )}
                    </div>
                  </div>
                </div>

                {isLoggedIn && !isPurchasedOrAdmin && (
                  <div className="bg-gradient-to-br from-[#AF52DE]/15 via-black/75 to-black/95 border border-[#D4AF37]/40 rounded-3xl p-6 md:p-8 text-center space-y-4 shadow-2xl">
                    <div className="w-14 h-14 rounded-2xl bg-[#D4AF37]/15 border border-[#D4AF37]/35 flex items-center justify-center mx-auto text-[#D4AF37]">
                      <Lock size={26} />
                    </div>
                    <h3 className="text-xl md:text-2xl font-bold text-white">
                      Doğum Günü Yeteneği, Pisagor Okları &amp; Kişisel Yıl Döngüsü Kilitli
                    </h3>
                    <p className="text-xs md:text-sm text-mystic-text-muted max-w-xl mx-auto leading-relaxed">
                      Zayıf yönler ve karmik öğrenme alanlarınızı, tam/boş Pisagor oklarınızı, mevcut Kişisel Yıl öngörünüzü ve İsim/Çakra simülatörünü 24 saat sınırsız açmak için kapsamlı raporu edinin.
                    </p>
                    <button
                      type="button"
                      onClick={handlePurchaseNumerology}
                      className="px-7 py-3.5 rounded-xl bg-gradient-to-r from-[#D4AF37] to-[#B8860B] hover:brightness-110 text-black font-bold text-sm shadow-lg shadow-[#D4AF37]/20 cursor-pointer inline-flex items-center gap-2"
                    >
                      <Lock size={15} />
                      <span>Kapsamlı Numeroloji Raporunu Aç (444 TL • 24 Saat Sınırsız)</span>
                    </button>
                  </div>
                )}

                {isPurchasedOrAdmin && (
                  <>
                    {/* Birthday Number */}
                    <div className="bg-black/40 border border-white/10 rounded-3xl p-6 md:p-8 relative overflow-hidden group hover:border-[#4285F4]/40 transition-colors">
                      <div className="absolute top-0 right-0 w-64 h-64 bg-[#4285F4]/5 rounded-full blur-3xl -z-10 group-hover:bg-[#4285F4]/10 transition-colors"></div>
                      
                      <div className="flex flex-col md:flex-row gap-6 md:gap-10">
                        <div className="flex flex-col items-center justify-start shrink-0">
                          <div className="text-sm text-mystic-text-muted mb-3 uppercase tracking-wider font-semibold">Doğum Günü</div>
                          <div className="w-32 h-32 rounded-2xl bg-gradient-to-br from-[#4285F4]/20 to-transparent border border-[#4285F4]/30 flex flex-col items-center justify-center shadow-lg">
                            <span className="text-5xl font-light text-white font-serif">{birthday}</span>
                          </div>
                        </div>
                        
                        <div className="flex-1 space-y-4">
                          <div className="border-b border-white/5 pb-4">
                            <h3 className="text-2xl font-bold text-[#4285F4] mb-2">Doğum Günü Numarası - {birthday} - Yetenek</h3>
                            <p className="text-sm text-gray-400 font-mono bg-black/30 p-2 rounded-lg inline-block border border-white/5">
                              {birthDate.split('-').reverse().join('.')}
                            </p>
                          </div>
                          
                          <div>
                            <h4 className="text-white font-semibold mb-2 flex items-center gap-2">
                              <Heart size={18} className="text-[#4285F4]" /> Karakter, potansiyeller:
                            </h4>
                            <p className="text-gray-300 leading-relaxed text-sm">
                              {bdData?.character}
                            </p>
                          </div>
                          
                          <div className="pt-2">
                            <h4 className="text-white font-semibold mb-2 flex items-center gap-2">
                              <ArrowRight size={18} className="text-[#4285F4]" /> Zayıf yönler, öğrenilmesi gerekenler:
                            </h4>
                            <p className="text-gray-300 leading-relaxed text-sm">
                              {bdData?.weakness}
                            </p>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Pythagorean Arrows */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      {arrows?.arrowKeys.map(arrowKey => {
                        const arrowData = arrowsData[arrowKey];
                        return (
                          <div key={arrowKey} className="bg-black/30 border border-white/5 rounded-2xl p-6">
                            <h3 className="text-lg font-bold text-white mb-1">{arrowData.name}</h3>
                            <p className="text-sm text-[#D4AF37] mb-3 font-mono">Tam Ok {arrowKey}</p>
                            <div className="bg-black/50 py-2 px-4 rounded-lg mb-4 text-center font-mono tracking-widest text-gray-300 border border-white/5">
                              {arrows.visualString}
                            </div>
                            <p className="text-gray-400 text-sm leading-relaxed">
                              {arrowData.description}
                            </p>
                          </div>
                        );
                      })}
                      
                      {arrows?.emptyArrowKeys?.map(arrowKey => {
                        const arrowData = emptyArrowsData[arrowKey];
                        return (
                          <div key={`empty-${arrowKey}`} className="bg-black/30 border border-white/5 rounded-2xl p-6">
                            <h3 className="text-lg font-bold text-white mb-1">{arrowData.name}</h3>
                            <p className="text-sm text-gray-400 mb-3 font-mono">Boş Ok {arrowKey}</p>
                            <div className="bg-black/50 py-2 px-4 rounded-lg mb-4 text-center font-mono tracking-widest text-gray-300 border border-white/5 opacity-50">
                              {arrows.visualString}
                            </div>
                            <p className="text-gray-400 text-sm leading-relaxed">
                              {arrowData.description}
                            </p>
                          </div>
                        );
                      })}
                      
                      {(!arrows?.arrowKeys || arrows.arrowKeys.length === 0) && (!arrows?.emptyArrowKeys || arrows.emptyArrowKeys.length === 0) && (
                        <div className="col-span-1 md:col-span-2 bg-black/30 border border-white/5 rounded-2xl p-6 text-center">
                          <p className="text-gray-400">Haritanızda tam oluşmuş veya tamamen boş bir Pisagor Oku bulunmamaktadır. Bu durum esnekliğinizi ve farklı enerjilere açık olduğunuzu gösterir.</p>
                        </div>
                      )}
                    </div>

                    {/* Personal Year */}
                    <div className="bg-gradient-to-br from-[#32D74B]/10 to-transparent border border-[#32D74B]/30 rounded-3xl p-6 md:p-8">
                      <h2 className="text-xl font-bold text-[#32D74B] mb-2 border-b border-[#32D74B]/20 pb-4">
                        Mevcut Döneme İlişkin Rapor
                      </h2>
                      
                      <div className="mt-6 flex flex-col md:flex-row gap-6">
                        <div className="w-24 h-24 shrink-0 rounded-2xl bg-black/40 border border-[#32D74B]/30 flex flex-col items-center justify-center shadow-lg">
                          <span className="text-4xl font-light text-[#32D74B] font-serif">{personalYear?.number}</span>
                        </div>
                        
                        <div className="flex-1">
                          <h3 className="text-lg font-bold text-white mb-2">Kişisel Yıl {personalYear?.number} - {pyData?.title}</h3>
                          <p className="text-xs text-gray-400 mb-4 font-mono">
                            Bir sonraki doğum gününe kadar (Son tarih: {formatDate(`${new Date().getFullYear() + 1}-${birthDate.split('-')[1]}-${birthDate.split('-')[2]}`)}):<br/>
                            {personalYear?.calculationString}
                          </p>
                          <p className="text-gray-300 text-sm leading-relaxed">
                            {pyData?.description}
                          </p>
                        </div>
                      </div>
                    </div>

                    {isAdmin && renderBarcodeWarnings(
                      lifePath!.number,
                      birthday!
                    )}
                  </>
                )}

                {renderDisclaimer()}
              </>
            )}

            <button onClick={() => setShowResult(false)} className="mt-8 text-[#AF52DE] hover:text-white transition-colors underline text-sm w-full text-center">
              Yeni Bir Hesaplama Yap
            </button>
          </div>
        )}
      </div>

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
            ? 'Sayısal matrisiniz oluşturuldu! Ana Hayat Kulvarı (Yaşam Yolu) özetinizi ücretsiz okumak için giriş yapın veya 30 saniyede hesabınızı oluşturun.'
            : 'Satın aldığınız Numeroloji raporunuza 24 saat boyunca kesintisiz erişmek için lütfen ücretsiz giriş yapın veya hesabınızı oluşturun.'
        }
        redirectUrl={
          authModalIntent === 'preview'
            ? '/analysis/numerology'
            : `/checkout/guest?type=numerology&fullName=${encodeURIComponent(name || brandName || '')}&date=${encodeURIComponent(birthDate || '')}`
        }
      />
    </div>
  );
}

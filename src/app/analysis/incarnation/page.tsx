"use client";

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { 
  ArrowLeft, 
  Sparkles, 
  Moon, 
  Sun, 
  Compass, 
  Scroll, 
  ShieldAlert, 
  HeartHandshake, 
  Flame, 
  Layers, 
  Download, 
  Loader2, 
  AlertCircle, 
  CheckCircle2, 
  Star,
  Activity,
  Lock,
  X,
  Key,
  Clock,
  Unlock,
  History
} from 'lucide-react';
import LocationAutocomplete from '@/components/LocationAutocomplete';
import type { AstroCity } from '@/features/astrology/engine/AstrologyConstants';
import type { IncarnationAnalysisResult } from '@/features/astrology/engine/IncarnationEngine';
import type { StarAlignment } from '@/features/astrology/engine/IncarnationHistoricalCosmic';
import { downloadIncarnationPDF } from '@/utils/incarnationPdfGenerator';
import { useAuth } from '@/context/AuthContext';
import AuthPromptModal from '@/components/AuthPromptModal';
import SafeTimePicker from '@/components/ui/SafeTimePicker';

const ZODIAC_SYMBOLS: Record<string, string> = {
  'Koç': '♈', 'Boğa': '♉', 'İkizler': '♊', 'Yengeç': '♋', 
  'Aslan': '♌', 'Başak': '♍', 'Terazi': '♎', 'Akrep': '♏', 
  'Yay': '♐', 'Oğlak': '♑', 'Kova': '♒', 'Balık': '♓'
};

const ZODIAC_COLORS: Record<string, string> = {
  'Koç': '#FF453A', 'Aslan': '#FF453A', 'Yay': '#FF453A',
  'Boğa': '#32D74B', 'Başak': '#32D74B', 'Oğlak': '#32D74B',
  'İkizler': '#FFD60A', 'Terazi': '#FFD60A', 'Kova': '#FFD60A',
  'Yengeç': '#0A84FF', 'Akrep': '#0A84FF', 'Balık': '#0A84FF',
};

import { useAnalysisAccess } from '@/hooks/useAnalysisAccess';

export default function IncarnationAnalysisPage() {
  const router = useRouter();
  const { role, user, birthProfile } = useAuth();
  const { isUnlocked: isPurchasedOrAdmin } = useAnalysisAccess('incarnation');
  const isMasterOrAdmin = role === 'master' || role === 'admin' || isPurchasedOrAdmin;

  // Form states
  const [dateStr, setDateStr] = useState('');
  const [timeStr, setTimeStr] = useState('12:00');
  const [cityKey, setCityKey] = useState<AstroCity | null>(null);
  const profilePrefillRef = React.useRef(false);

  useEffect(() => {
    if (!birthProfile || profilePrefillRef.current) return;
    if (!dateStr && birthProfile.birthDate) setDateStr(birthProfile.birthDate);
    if (birthProfile.birthTime) setTimeStr(birthProfile.birthTime);
    if (!cityKey && birthProfile.birthCity) setCityKey(birthProfile.birthCity as AstroCity);
    profilePrefillRef.current = true;
  }, [birthProfile]);

  // Status & Data
  const [isLoading, setIsLoading] = useState(false);
  const [isPdfLoading, setIsPdfLoading] = useState(false);
  const [errorStr, setErrorStr] = useState('');
  const [resultData, setResultData] = useState<IncarnationAnalysisResult | null>(null);
  const [birthInfo, setBirthInfo] = useState<{ localDate: string; localTime: string; cityName: string; country: string } | null>(null);

  // Modals
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [showLockModal, setShowLockModal] = useState(false);
  const [selectedStarAlignment, setSelectedStarAlignment] = useState<StarAlignment | null>(null);

  // Active Tab
  const [activeTab, setActiveTab] = useState<'past_life' | 'cosmic_origin' | 'karmic_debts' | 'draconic' | 'progressed' | 'next_life'>('past_life');

  useEffect(() => {
    if (resultData && activeTab === 'progressed' && !resultData.progressedEvolution?.hasSpecialLocks) {
      setActiveTab('past_life');
    }
  }, [resultData, activeTab]);

  const handleCalculate = async () => {
    try {
      setIsLoading(true);
      setErrorStr('');

      if (!dateStr || !timeStr || !cityKey) {
        throw new Error("Lütfen doğum tarihi, saati ve şehri eksiksiz doldurunuz.");
      }

      const res = await fetch('/api/astrology/incarnation', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          localDate: dateStr,
          localTime: timeStr,
          cityData: cityKey
        })
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || "Hesaplama yapılırken bir hata oluştu.");
      }

      setResultData(data.data.incarnation);
      setBirthInfo(data.data.birthInfo);
      setActiveTab('past_life');
    } catch (err: any) {
      console.error("Enkarnasyon analizi hatası:", err);
      setErrorStr(err.message || "Bilinmeyen bir hata oluştu.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleDownloadPdf = async () => {
    if (!resultData || !birthInfo) return;
    try {
      setIsPdfLoading(true);
      await downloadIncarnationPDF(resultData, birthInfo);
    } catch (err) {
      console.error("PDF oluşturma hatası:", err);
    } finally {
      setIsPdfLoading(false);
    }
  };

  const handlePurchaseReport = () => {
    if (!user) {
      setShowAuthModal(true);
      return;
    }
    const query = new URLSearchParams({
      type: 'incarnation',
      date: dateStr,
      time: timeStr,
      city: cityKey?.name || '',
      lat: (cityKey?.lat || '').toString(),
      lon: (cityKey?.lon || '').toString(),
      tz: cityKey?.tz || '',
      email: user?.email || ''
    }).toString();
    router.push(`/checkout/guest?${query}`);
  };

  // Reusable locked overlay banner inside tabs
  const renderLockedSectionNotice = () => (
    <div className="mt-6 p-6 rounded-2xl bg-gradient-to-r from-amber-500/10 via-[#D4AF37]/10 to-transparent border border-[#D4AF37]/30 flex flex-col sm:flex-row items-center justify-between gap-4 text-center sm:text-left">
      <div className="flex items-center gap-4">
        <div className="p-3 rounded-full bg-[#D4AF37]/20 text-[#D4AF37] shrink-0">
          <Lock size={24} />
        </div>
        <div>
          <h4 className="text-base font-bold text-white">Detaylı Analizler Kapsamlı Rapora Özeldir</h4>
          <p className="text-xs sm:text-sm text-mystic-text-muted mt-1 max-w-xl">
            Bu bölümdeki derin karmik nedenleri, dharma reçetelerini ve ezoterik ruh haritanızı görmek için Kapsamlı Enkarnasyon & Ruh Dosyasını (Özel PDF) satın alarak 24 saat boyunca kendiniz ve yakınlarınız için sınırsız erişebilirsiniz.
          </p>
        </div>
      </div>
      <button
        onClick={handlePurchaseReport}
        className="shrink-0 flex items-center gap-2 bg-gradient-to-r from-[#D4AF37] to-[#B8860B] hover:from-[#E5C158] hover:to-[#D4AF37] text-black font-bold py-2.5 px-5 rounded-xl transition-all shadow-md shadow-[#D4AF37]/20 text-xs sm:text-sm cursor-pointer whitespace-nowrap"
      >
        <Lock size={15} />
        <span>Raporu İndir (888 TL)</span>
      </button>
    </div>
  );


  return (
    <div className="min-h-screen pt-28 pb-24 px-4 sm:px-6 relative bg-mystic-dark overflow-x-hidden">
      {/* Background glow ornaments */}
      <div className="absolute top-20 left-1/2 -translate-x-1/2 w-[600px] h-[350px] bg-gradient-to-b from-[#D4AF37]/15 to-purple-600/10 blur-[130px] pointer-events-none -z-10 rounded-full" />

      <div className="max-w-5xl mx-auto">
        {/* Back Link */}
        <button
          onClick={() => router.push('/analysis')}
          className="inline-flex items-center gap-2 text-mystic-text-muted hover:text-white transition-colors mb-6 text-sm group"
        >
          <ArrowLeft size={16} className="group-hover:-translate-x-1 transition-transform" />
          <span>Ruhsal Analiz Merkezi'ne Dön</span>
        </button>

        {/* Page Hero Header */}
        <div className="text-center mb-10">
          <div className="inline-flex items-center justify-center p-3 rounded-full bg-[#D4AF37]/10 border border-[#D4AF37]/30 text-[#D4AF37] mb-4">
            <Sparkles size={28} />
          </div>
          <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-[#D4AF37] via-[#FFD700] to-amber-200 mb-3">
            Karmik & Enkarnasyon Analizi
          </h1>
          <p className="text-sm sm:text-base text-mystic-text-muted max-w-2xl mx-auto">
            Ruhsal hafızanızın bu hayata taşıdığı kadim izler, tekrarlayan yaşam düğümlerinizin ardındaki derin nedenler ve özgün yaşam misyonunuz.
          </p>
        </div>

        {!isMasterOrAdmin ? (
          <div className="max-w-5xl mx-auto my-6 space-y-8">
            {/* ÜST SATIN ALMA & TANITIM KARTI */}
            <div className="bg-black/75 backdrop-blur-xl border border-[#D4AF37]/40 rounded-3xl p-6 sm:p-9 shadow-2xl space-y-6">
              <div className="text-center space-y-3 max-w-3xl mx-auto">
                <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-[#D4AF37]/15 border border-[#D4AF37]/45 text-[#FDE68A] text-[11px] font-black uppercase tracking-widest">
                  <Sparkles size={13} /> DERİN RUH HAFIZASI • KARMİK DÜĞÜMLER &amp; YAŞAM MİSYONU
                </span>
                <h2 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
                  Neden Hep Benzer Sınavlarla Karşılaşıyorsunuz?
                </h2>
                <p className="text-xs sm:text-sm text-gray-300 leading-relaxed">
                  Hayatınızda mantıkla açıklayamadığınız tanıdıklık hisleri, ilişkilerde ve seçimlerde tekrar eden döngüler ya da doğuştan getirdiğiniz güçlü sezgiler tesadüf değildir. <strong className="text-white">7Layers Karmik &amp; Enkarnasyon Analizi</strong>, ruhsal hafızanızın geçmişten bugüne taşıdığı yükleri ve bu yaşamda açmanız gereken asıl kapıyı bütüncül bir dosyada çözümler.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5 text-xs sm:text-sm text-gray-200">
                {[
                  'Ruhunuzun aşina olduğu geçmiş arketipik roller, doğal yetenekler ve bilinçaltı alışkanlıkları',
                  'İlişkilerde, ailede ve kariyerde tekrar eden karmik düğümlerin kök nedeni ve dönüşüm reçeteleri',
                  'Doğum anınızdaki kadersel yıldız izleri, zamanla açılan içsel kilitler ve gelecek potansiyeliniz',
                  'İndirilebilir Kapsamlı Ruh Dosyası (Türkçe PDF) + 24 saat boyunca yakınlarınız için sınırsız sorgulama',
                ].map((feat, idx) => (
                  <div
                    key={idx}
                    className="flex items-start gap-2.5 bg-white/[0.04] border border-white/10 rounded-2xl p-3.5"
                  >
                    <CheckCircle2 size={17} className="text-amber-400 shrink-0 mt-0.5" />
                    <span>{feat}</span>
                  </div>
                ))}
              </div>

              <div className="bg-gradient-to-r from-[#D4AF37]/15 via-amber-500/10 to-purple-950/30 border border-[#D4AF37]/40 rounded-2xl p-5 flex flex-col md:flex-row items-center justify-between gap-4">
                <div className="text-center md:text-left space-y-1">
                  <div className="text-[11px] font-extrabold uppercase tracking-wider text-[#FDE68A]">
                    Tek Seferlik Alım • Otomatik Yenilenmez • 24 Saat Sınırsız Erişim
                  </div>
                  <div className="text-2xl sm:text-3xl font-black text-white">
                    888 TL{' '}
                    <span className="text-xs sm:text-sm font-semibold text-gray-300">
                      / Sınırsız Sorgulama + Kapsamlı PDF İndirme
                    </span>
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 w-full md:w-auto">
                  <button
                    type="button"
                    onClick={handlePurchaseReport}
                    className="px-7 py-4 rounded-2xl bg-gradient-to-r from-[#D4AF37] via-[#F59E0B] to-[#D4AF37] hover:brightness-110 text-black font-extrabold text-sm shadow-lg shadow-[#D4AF37]/25 cursor-pointer inline-flex items-center justify-center gap-2"
                  >
                    <Lock size={16} />
                    <span>Enkarnasyon Dosyasını Aç (888 TL)</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => router.push('/membership')}
                    className="px-4 py-4 rounded-2xl bg-white/5 hover:bg-white/10 border border-white/15 text-xs font-bold text-[#FDE68A] cursor-pointer text-center"
                  >
                    👑 Usta (VIP) Üyelikle Ücretsiz Aç
                  </button>
                </div>
              </div>
            </div>

            {/* BU RAPORUN İÇİNDE NELER VAR? (ÜSTÜ KAPALI İÇERİK REHBERİ) */}
            <div className="bg-gradient-to-br from-[#D4AF37]/10 via-[#0B0F19]/95 to-purple-950/20 border border-[#D4AF37]/30 rounded-3xl p-6 sm:p-8 shadow-2xl space-y-5">
              <div className="border-b border-white/10 pb-4">
                <span className="text-[11px] font-black uppercase tracking-wider text-[#D4AF37] flex items-center gap-1.5">
                  <Scroll size={14} /> RAPOR İÇERİĞİ &amp; KEŞİF REHBERİ
                </span>
                <h2 className="text-lg sm:text-2xl font-extrabold text-white mt-1">
                  Karmik &amp; Enkarnasyon Dosyasında Neler Var?
                </h2>
                <p className="text-xs sm:text-sm text-gray-300 mt-1 leading-relaxed">
                  Standart doğum haritası yorumlarında görünmeyen <strong className="text-white">altı derin ruhsal katman</strong>, korkutucu kehanet dili kullanılmadan yapıcı bir farkındalık ve dönüşüm rehberi olarak sunulur:
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="bg-black/45 border border-amber-500/25 rounded-2xl p-5 space-y-2">
                  <div className="inline-flex items-center gap-1.5 text-xs font-extrabold text-amber-300">
                    <History size={15} /> 1. Geçmiş Yaşam Arketipi &amp; Tanıdık Konfor Alanınız
                  </div>
                  <p className="text-xs sm:text-sm text-gray-300 leading-relaxed">
                    Ruhunuzun geçmişten getirdiği en güçlü deneyim mirası, kriz anlarında otomatik olarak sığındığınız eski savunma kalıpları ve artık aşmanız gereken konfor alanı alışkanlıklarınız detaylandırılır.
                  </p>
                </div>

                <div className="bg-black/45 border border-rose-500/25 rounded-2xl p-5 space-y-2">
                  <div className="inline-flex items-center gap-1.5 text-xs font-extrabold text-rose-300">
                    <ShieldAlert size={15} /> 2. Karmik Düğümler &amp; Serbest Bırakma Anahtarları
                  </div>
                  <p className="text-xs sm:text-sm text-gray-300 leading-relaxed">
                    Hayatınızda sık sık başa saran ilişki, güven, otorite veya öz-değer sınavlarının hangi ruhsal derse işaret ettiği ve bu döngüyü kırmak için uygulayabileceğiniz somut dönüşüm adımları açıklanır.
                  </p>
                </div>

                <div className="bg-black/45 border border-purple-500/25 rounded-2xl p-5 space-y-2">
                  <div className="inline-flex items-center gap-1.5 text-xs font-extrabold text-purple-300">
                    <Star size={15} /> 3. Kozmik Köken &amp; Kadersel Yıldız İzleri
                  </div>
                  <p className="text-xs sm:text-sm text-gray-300 leading-relaxed">
                    Doğum anınızda aktif olan özel yıldız hizalanmaları ve ruhsal hafıza katmanınız incelenerek bu dünyadaki öz mizacınız, sezgisel yetenekleriniz ve ruhsal koruma alanlarınız ortaya çıkarılır.
                  </p>
                </div>

                <div className="bg-black/45 border border-emerald-500/25 rounded-2xl p-5 space-y-2">
                  <div className="inline-flex items-center gap-1.5 text-xs font-extrabold text-emerald-300">
                    <Compass size={15} /> 4. Yaşam Misyonu (Dharma) &amp; Gelecek Evrim Yönü
                  </div>
                  <p className="text-xs sm:text-sm text-gray-300 leading-relaxed">
                    Yalnızca nereden geldiğiniz değil, <strong className="text-white">nereye evrildiğiniz</strong> ve bu yaşamı en yüksek potansiyelle tamamladığınızda açılacak bir sonraki bilinç ufku kişisel PDF raporunuzla birlikte sunulur.
                  </p>
                </div>
              </div>
            </div>
          </div>
        ) : (
        <>
        {/* Input Form Card */}
        <div className="bg-mystic-surface/60 backdrop-blur-md rounded-3xl p-6 sm:p-8 border border-mystic-surface-light shadow-2xl mb-12 max-w-3xl mx-auto">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
            <div>
              <label className="block text-xs font-semibold text-white/80 uppercase tracking-wider mb-2">Doğum Tarihi *</label>
              <input
                type="date"
                value={dateStr}
                onChange={(e) => setDateStr(e.target.value)}
                className="w-full bg-black/40 border border-white/10 rounded-2xl px-4 py-3 text-white focus:outline-none focus:border-[#D4AF37] transition-all text-base touch-manipulation"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-white/80 uppercase tracking-wider mb-2">Doğum Saati *</label>
              <SafeTimePicker value={timeStr} onChange={setTimeStr} required />
            </div>
            <div>
              <label className="block text-xs font-semibold text-white/80 uppercase tracking-wider mb-2">Doğum Şehri *</label>
              <LocationAutocomplete
                onSelect={(c) => setCityKey(c)}
                defaultDisplay={cityKey ? cityKey.name : ''}
                className="w-full bg-black/40 border border-white/10 rounded-2xl px-4 py-3 text-white focus:outline-none focus:border-[#D4AF37] transition-all text-sm"
              />
            </div>
          </div>

          {errorStr && (
            <div className="mt-5 p-4 bg-red-500/10 border border-red-500/30 rounded-2xl text-red-300 text-xs sm:text-sm flex items-center gap-3">
              <AlertCircle size={18} className="shrink-0 text-red-400" />
              <span>{errorStr}</span>
            </div>
          )}

          <div className="mt-6">
            <button
              onClick={handleCalculate}
              disabled={isLoading}
              className="w-full bg-gradient-to-r from-[#D4AF37] via-[#F3CE65] to-[#B8860B] hover:brightness-110 text-black font-bold py-3.5 px-6 rounded-2xl transition-all disabled:opacity-50 flex items-center justify-center gap-2 text-base shadow-lg shadow-[#D4AF37]/20 cursor-pointer"
            >
              {isLoading ? (
                <>
                  <Loader2 className="animate-spin" size={20} />
                  <span>Karmik Hafıza Çözümleniyor...</span>
                </>
              ) : (
                <>
                  <Sparkles size={20} />
                  <span>Ruhun Tekâmül Haritasını Keşfet</span>
                </>
              )}
            </button>
          </div>
        </div>

                </>
        )}

        {/* RESULTS SECTION */}
        {resultData && birthInfo && (
          <div className="space-y-8 animate-in fade-in slide-in-from-bottom-6 duration-700">
            {/* Soul Maturity Score & Top Bar */}
            <div className="bg-gradient-to-r from-[#171c2b] via-[#1c2237] to-[#171c2b] border border-[#D4AF37]/30 rounded-3xl p-6 sm:p-8 relative overflow-hidden shadow-xl">
              <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
                <div className="space-y-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-[#D4AF37]/15 text-[#D4AF37] border border-[#D4AF37]/30">
                      Ruhsal Yaş Frekansı
                    </span>
                    <span className="px-3 py-1 rounded-full text-xs font-semibold bg-white/5 text-mystic-text-muted border border-white/10">
                      Baskın Element: {resultData.soulMaturity.dominantElement}
                    </span>
                    {resultData.cosmicOrigin?.isStarseed ? (
                      <span className="px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-indigo-500/20 text-indigo-300 border border-indigo-500/40 shadow-sm shadow-indigo-500/20 flex items-center gap-1.5">
                        <span>🌌</span> Yüksek Boyutlu Varlık (Starseed / Işık Elçisi)
                      </span>
                    ) : (
                      <span className="px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 shadow-sm shadow-emerald-500/20 flex items-center gap-1.5">
                        <span>🌍</span> Kadim Gaia Yerlisi (Dünya Muhafızı)
                      </span>
                    )}
                    {isMasterOrAdmin && (
                      <span className="px-3 py-1 rounded-full text-xs font-semibold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                        Kapsamlı Rapor Aktif
                      </span>
                    )}
                  </div>
                  <h2 className="text-2xl sm:text-3xl font-extrabold text-white">
                    {resultData.soulMaturity.tier} <span className="text-[#D4AF37]">({resultData.soulMaturity.score}/100)</span>
                  </h2>
                  <div className="space-y-1 max-w-2xl">
                    <p className="text-sm text-mystic-text-muted leading-relaxed">
                      {resultData.soulMaturity.description}
                    </p>
                    {resultData.cosmicOrigin?.isStarseed ? (
                      <p className="text-xs sm:text-sm text-indigo-200/90 leading-relaxed pt-1">
                        ✦ <strong className="text-indigo-300">Kozmik Sentez:</strong> Ruhunuz dünyada derin bir geçmiş yaşam tecrübesine ({resultData.soulMaturity.tier} - {resultData.soulMaturity.dominantElement} Elementi) sahip olmakla birlikte, kök bilinci <strong>{resultData.cosmicOrigin.frequencyBadge}</strong> ile mühürlenmiş yüksek boyutlu bir Işık Varlığıdır.
                      </p>
                    ) : (
                      <p className="text-xs sm:text-sm text-emerald-200/90 leading-relaxed pt-1">
                        ✦ <strong className="text-emerald-300">Gaia Sentezi:</strong> Ruhunuz doğrudan Dünya gezegeninin elemental hafızasında kök salmış ({resultData.soulMaturity.tier} - {resultData.soulMaturity.dominantElement} Elementi), yeryüzünün kutsal dengesini ve kadim bilgelik mirasını koruyan bir Dünya Muhafızıdır.
                      </p>
                    )}
                    <p className="text-[11px] text-[#D4AF37]/80 pt-1.5 flex items-center gap-1.5 border-t border-white/5 mt-2">
                      <span>ℹ️</span>
                      <span><strong>Ezoterik Not:</strong> Bu puan bir üstünlük ölçüsü veya ruhsal rütbe değildir; ruhun geçmiş enkarnasyonlardan bu yaşama devrettiği karmik ders, retro sorumluluk ve deneyim yoğunluğunu ifade eder.</span>
                    </p>
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 w-full md:w-auto">
                  {isMasterOrAdmin ? (
                    <button
                      onClick={handleDownloadPdf}
                      disabled={isPdfLoading}
                      className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-2xl bg-[#D4AF37]/10 hover:bg-[#D4AF37]/20 border border-[#D4AF37]/40 text-[#D4AF37] text-sm font-semibold transition-all shadow-md hover:shadow-[#D4AF37]/20 cursor-pointer disabled:opacity-50"
                    >
                      {isPdfLoading ? (
                        <Loader2 className="animate-spin" size={16} />
                      ) : (
                        <Download size={16} />
                      )}
                      <span>PDF Raporunu İndir</span>
                    </button>
                  ) : (
                    <button
                      onClick={handlePurchaseReport}
                      className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-2xl bg-gradient-to-r from-[#D4AF37] to-[#B8860B] hover:from-[#E5C158] hover:to-[#D4AF37] text-black text-sm font-bold transition-all shadow-md shadow-[#D4AF37]/20 cursor-pointer"
                    >
                      <Lock size={16} />
                      <span>Karmik Analiz Raporunu İndir (888 TL)</span>
                    </button>
                  )}
                </div>
              </div>
            </div>

            {/* TAB NAVIGATION */}
            <div className={`grid ${resultData.progressedEvolution?.hasSpecialLocks ? 'grid-cols-2 sm:grid-cols-3 md:grid-cols-6' : 'grid-cols-2 sm:grid-cols-3 md:grid-cols-5'} gap-2 bg-black/40 p-1.5 rounded-2xl border border-white/10`}>
              <button
                onClick={() => setActiveTab('past_life')}
                className={`flex items-center justify-center gap-2 py-3 px-3 rounded-xl text-xs sm:text-sm font-semibold transition-all ${
                  activeTab === 'past_life'
                    ? 'bg-[#D4AF37] text-black shadow-lg shadow-[#D4AF37]/30 font-bold'
                    : 'text-mystic-text-muted hover:text-white hover:bg-white/5'
                }`}
              >
                <Scroll size={16} />
                <span>1. Önceki Yaşam</span>
              </button>

              <button
                onClick={() => setActiveTab('cosmic_origin')}
                className={`flex items-center justify-center gap-2 py-3 px-3 rounded-xl text-xs sm:text-sm font-semibold transition-all ${
                  activeTab === 'cosmic_origin'
                    ? 'bg-gradient-to-r from-indigo-500 via-purple-500 to-indigo-600 text-white shadow-lg shadow-indigo-500/30 font-bold'
                    : 'text-indigo-300/90 hover:text-white hover:bg-indigo-500/10'
                }`}
              >
                <Sparkles size={16} className={activeTab === 'cosmic_origin' ? 'text-amber-300 animate-pulse' : 'text-indigo-400'} />
                <span>2. Kozmik Ruh Kökeni</span>
              </button>

              <button
                onClick={() => setActiveTab('karmic_debts')}
                className={`flex items-center justify-center gap-2 py-3 px-3 rounded-xl text-xs sm:text-sm font-semibold transition-all ${
                  activeTab === 'karmic_debts'
                    ? 'bg-[#D4AF37] text-black shadow-lg shadow-[#D4AF37]/30 font-bold'
                    : 'text-mystic-text-muted hover:text-white hover:bg-white/5'
                }`}
              >
                <ShieldAlert size={16} />
                <span>3. Karmik Borçlar</span>
              </button>

              <button
                onClick={() => setActiveTab('draconic')}
                className={`flex items-center justify-center gap-2 py-3 px-3 rounded-xl text-xs sm:text-sm font-semibold transition-all ${
                  activeTab === 'draconic'
                    ? 'bg-[#D4AF37] text-black shadow-lg shadow-[#D4AF37]/30 font-bold'
                    : 'text-mystic-text-muted hover:text-white hover:bg-white/5'
                }`}
              >
                <Compass size={16} />
                <span>4. Drakonik Ruh</span>
              </button>

              {resultData.progressedEvolution?.hasSpecialLocks && (
                <button
                  onClick={() => setActiveTab('progressed')}
                  className={`flex items-center justify-center gap-2 py-3 px-3 rounded-xl text-xs sm:text-sm font-semibold transition-all ${
                    activeTab === 'progressed'
                      ? 'bg-amber-400 text-black shadow-lg shadow-amber-400/30 font-bold'
                      : 'text-amber-300/90 hover:text-amber-200 hover:bg-amber-500/10'
                  }`}
                >
                  <Key size={16} className="text-amber-400" />
                  <span>5. Karmik Kilitler</span>
                </button>
              )}

              <button
                onClick={() => setActiveTab('next_life')}
                className={`flex items-center justify-center gap-2 py-3 px-3 rounded-xl text-xs sm:text-sm font-semibold transition-all ${
                  activeTab === 'next_life'
                    ? 'bg-[#D4AF37] text-black shadow-lg shadow-[#D4AF37]/30 font-bold'
                    : 'text-mystic-text-muted hover:text-white hover:bg-white/5'
                }`}
              >
                <Flame size={16} />
                <span>{resultData.progressedEvolution?.hasSpecialLocks ? '6. Dharma & Gelecek' : '5. Dharma & Gelecek'}</span>
              </button>
            </div>

            {/* TAB CONTENT: 1. PAST LIFE */}
            {activeTab === 'past_life' && (
              <div className="space-y-6">
                {/* GAD Headline Card */}
                <div className="bg-mystic-surface/50 border border-white/10 rounded-3xl p-6 sm:p-8 relative overflow-hidden">
                  <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6 pb-6 border-b border-white/10">
                    <div>
                      <div className="text-xs uppercase tracking-wider text-[#D4AF37] font-bold mb-1">
                        Güney Ay Düğümü (GAD / Ketu)
                      </div>
                      <h3 className="text-2xl sm:text-3xl font-bold text-white flex items-center gap-3">
                        <span style={{ color: ZODIAC_COLORS[resultData.gad.sign] || '#D4AF37' }}>
                          {ZODIAC_SYMBOLS[resultData.gad.sign]} {resultData.gad.sign}
                        </span>
                        <span className="text-base sm:text-lg font-normal text-mystic-text-muted">
                          {resultData.gad.degreeInSign}° ({resultData.gad.house}. Ev)
                        </span>
                      </h3>
                    </div>

                    <div className="px-4 py-2 rounded-2xl bg-white/5 border border-white/10 text-right">
                      <div className="text-xs text-mystic-text-muted">Geçmiş Yaşam Arketipi</div>
                      <div className="text-sm font-bold text-[#FFD700]">{resultData.gad.info.archetype}</div>
                    </div>
                  </div>

                  {/* Human Design GAD Sentezi */}
                  {resultData.gad.hdGate && (
                    <div className="mb-6 p-4 rounded-2xl bg-amber-500/10 border border-amber-500/30 text-xs sm:text-sm space-y-2">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <span className="px-2.5 py-1 rounded-lg bg-amber-500/20 text-[#FFD700] font-bold text-xs">
                            ⚡ HD Kapısı: {resultData.gad.hdGate.gate}.{resultData.gad.hdGate.line}
                          </span>
                          <span className="text-white font-semibold">{resultData.gad.hdGate.title}</span>
                          <span className="text-white/50">({resultData.gad.hdGate.center} Merkezi)</span>
                        </div>
                        <span className="text-xs text-amber-300 font-medium">{resultData.gad.hdGate.lineArchetype}</span>
                      </div>
                      <p className="text-white/80 text-xs leading-relaxed">
                        <strong className="text-amber-400">Ruhun Kök Kodu:</strong> {resultData.gad.hdGate.synthesis}
                      </p>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-2">
                        <div className="p-3 rounded-xl bg-black/40 border border-amber-500/20">
                          <strong className="text-rose-400 block mb-1">Gölge Konfor Tuzağı:</strong>
                          <span className="text-mystic-text-muted">{resultData.gad.hdGate.shadowTrap}</span>
                        </div>
                        <div className="p-3 rounded-xl bg-black/40 border border-emerald-500/20">
                          <strong className="text-emerald-400 block mb-1">Geçmişten Taşınan Deha:</strong>
                          <span className="text-mystic-text-muted">{resultData.gad.hdGate.karmicGift}</span>
                        </div>
                      </div>
                    </div>
                  )}

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="p-5 rounded-2xl bg-black/30 border border-white/5 space-y-2 relative overflow-hidden">
                      <h4 className="text-sm font-bold text-[#D4AF37] flex items-center justify-between">
                        <span className="flex items-center gap-2"><span>📜</span> Önceki Yaşam Rolü & Kimliği</span>
                        {!isMasterOrAdmin && <Lock size={14} className="text-[#D4AF37]" />}
                      </h4>
                      <p className={`text-sm text-mystic-text-muted leading-relaxed ${!isMasterOrAdmin ? 'blur-sm select-none opacity-40' : ''}`}>
                        {resultData.gad.info.pastLifeRole}
                      </p>
                    </div>

                    <div className="p-5 rounded-2xl bg-black/30 border border-white/5 space-y-2 relative overflow-hidden">
                      <h4 className="text-sm font-bold text-amber-400 flex items-center justify-between">
                        <span className="flex items-center gap-2"><span>⚠️</span> Konfor Alanı & Karmik Tuzak</span>
                        {!isMasterOrAdmin && <Lock size={14} className="text-amber-400" />}
                      </h4>
                      <p className={`text-sm text-mystic-text-muted leading-relaxed ${!isMasterOrAdmin ? 'blur-sm select-none opacity-40' : ''}`}>
                        {resultData.gad.info.comfortZoneTrap}
                      </p>
                    </div>

                    <div className="p-5 rounded-2xl bg-black/30 border border-white/5 space-y-2 relative overflow-hidden">
                      <h4 className="text-sm font-bold text-emerald-400 flex items-center justify-between">
                        <span className="flex items-center gap-2"><span>🎁</span> Geçmişten Gelen Ruhsal Yetenek</span>
                        {!isMasterOrAdmin && <Lock size={14} className="text-emerald-400" />}
                      </h4>
                      <p className={`text-sm text-mystic-text-muted leading-relaxed ${!isMasterOrAdmin ? 'blur-sm select-none opacity-40' : ''}`}>
                        {resultData.gad.info.karmicGift}
                      </p>
                    </div>

                    <div className="p-5 rounded-2xl bg-black/30 border border-white/5 space-y-2 relative overflow-hidden">
                      <h4 className="text-sm font-bold text-cyan-400 flex items-center justify-between">
                        <span className="flex items-center gap-2"><span>🏛️</span> Geçmiş Yaşam Çevresi ({resultData.gad.house}. Ev)</span>
                        {!isMasterOrAdmin && <Lock size={14} className="text-cyan-400" />}
                      </h4>
                      <p className={`text-sm text-mystic-text-muted leading-relaxed ${!isMasterOrAdmin ? 'blur-sm select-none opacity-40' : ''}`}>
                        {resultData.gad.houseInfo.pastLifeCircumstances}
                      </p>
                    </div>
                  </div>

                  {/* Karmic Ruler Card */}
                  <div className="mt-6 p-5 rounded-2xl bg-gradient-to-r from-amber-500/10 via-[#D4AF37]/10 to-transparent border border-[#D4AF37]/30 relative overflow-hidden">
                    <div className="flex items-center justify-between text-xs font-bold text-[#D4AF37] uppercase tracking-wider mb-2">
                      <span className="flex items-center gap-2">
                        <span>👑</span> Karmik Cetvel (GAD Yöneticisi): {resultData.gad.karmicRuler.name} ({resultData.gad.karmicRuler.sign}, {resultData.gad.karmicRuler.house}. Ev)
                      </span>
                      {!isMasterOrAdmin && <Lock size={14} className="text-[#D4AF37]" />}
                    </div>
                    <p className={`text-sm text-white/90 leading-relaxed ${!isMasterOrAdmin ? 'blur-sm select-none opacity-40' : ''}`}>
                      {resultData.gad.karmicRuler.summary}
                    </p>
                  </div>

                  {/* Locked Banner if not master */}
                  {!isMasterOrAdmin && renderLockedSectionNotice()}
                </div>

                {/* 1.1 KARMİK ZAMAN TÜNELİ (DÜNYADAKİ TARİHSEL ÇAĞ) */}
                {resultData.historicalEra && (
                  <div className="bg-mystic-surface/50 border border-amber-500/25 rounded-3xl p-6 sm:p-8 relative overflow-hidden shadow-xl">
                    <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6 pb-6 border-b border-white/10">
                      <div className="flex items-center gap-3">
                        <div className="p-3 rounded-2xl bg-amber-500/10 border border-amber-500/30 text-[#D4AF37]">
                          <History size={24} />
                        </div>
                        <div>
                          <div className="flex flex-wrap items-center gap-2 mb-1">
                            <span className="text-xs uppercase tracking-wider text-[#D4AF37] font-bold">
                              Karmik Zaman Tüneli
                            </span>
                            <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-amber-500/20 text-[#FFD700] border border-amber-500/30">
                              {resultData.historicalEra.century} ({resultData.historicalEra.timeSpan})
                            </span>
                          </div>
                          <h3 className="text-xl sm:text-2xl font-bold text-white">
                            {resultData.historicalEra.eraName}
                          </h3>
                        </div>
                      </div>

                      <div className="px-4 py-2 rounded-2xl bg-white/5 border border-white/10 text-left sm:text-right">
                        <div className="text-[11px] text-mystic-text-muted">Muhtemel Coğrafya / Kültür</div>
                        <div className="text-xs font-semibold text-white/90">{resultData.historicalEra.geographyCulture}</div>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                      <div className="p-4 rounded-2xl bg-black/40 border border-white/5 space-y-2">
                        <span className="text-xs font-bold text-amber-300 flex items-center gap-1.5">
                          <span>📜</span> O Dönemdeki Sosyal / Mesleki Rol
                        </span>
                        <p className={`text-xs sm:text-sm text-mystic-text-muted leading-relaxed ${!isMasterOrAdmin ? 'blur-sm select-none opacity-40' : ''}`}>
                          {resultData.historicalEra.archetypeRole}
                        </p>
                      </div>

                      <div className="p-4 rounded-2xl bg-black/40 border border-white/5 space-y-2">
                        <span className="text-xs font-bold text-cyan-300 flex items-center gap-1.5">
                          <span>🌍</span> Dönemin Kültürel & Kolektif Koşulları
                        </span>
                        <p className={`text-xs sm:text-sm text-mystic-text-muted leading-relaxed ${!isMasterOrAdmin ? 'blur-sm select-none opacity-40' : ''}`}>
                          {resultData.historicalEra.atmosphere}
                        </p>
                      </div>

                      <div className="p-4 rounded-2xl bg-black/40 border border-white/5 space-y-2">
                        <span className="text-xs font-bold text-rose-300 flex items-center gap-1.5">
                          <span>🧬</span> O Çağdan Şimdiki Yaşama Taşınan Bilinçaltı İzi
                        </span>
                        <p className={`text-xs sm:text-sm text-mystic-text-muted leading-relaxed ${!isMasterOrAdmin ? 'blur-sm select-none opacity-40' : ''}`}>
                          {resultData.historicalEra.karmicImprint}
                        </p>
                      </div>

                      <div className="p-4 rounded-2xl bg-gradient-to-r from-amber-500/10 via-[#D4AF37]/10 to-transparent border border-amber-500/20 space-y-2">
                        <span className="text-xs font-bold text-[#FFD700] flex items-center gap-1.5">
                          <span>🗝️</span> Ruhun Kök Hatırlayışı
                        </span>
                        <p className={`text-xs sm:text-sm text-white/90 leading-relaxed font-medium ${!isMasterOrAdmin ? 'blur-sm select-none opacity-40' : ''}`}>
                          {resultData.historicalEra.soulMemoryKey}
                        </p>
                      </div>
                    </div>
                  </div>
                )}



                {/* 12th House & Last Breath Card */}
                <div className="bg-mystic-surface/50 border border-white/10 rounded-3xl p-6 sm:p-8">
                  <div className="flex items-center justify-between mb-6">
                    <div className="flex items-center gap-3">
                      <div className="p-3 rounded-2xl bg-purple-500/10 border border-purple-500/30 text-purple-400">
                        <Moon size={24} />
                      </div>
                      <div>
                        <div className="text-xs uppercase tracking-wider text-purple-400 font-bold">
                          Bilinçaltı & Son Nefes Hafızası
                        </div>
                        <h3 className="text-xl sm:text-2xl font-bold text-white">
                          12. Ev: {resultData.twelfthHouse.sign} Burcu (Yönetici: {resultData.twelfthHouse.ruler})
                        </h3>
                      </div>
                    </div>
                    {!isMasterOrAdmin && (
                      <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/5 border border-white/10 text-mystic-text-muted text-xs font-semibold">
                        <Lock size={12} className="text-[#D4AF37]" />
                        <span>Kapsamlı Rapor</span>
                      </div>
                    )}
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                    <div className="p-4 rounded-2xl bg-black/30 border border-white/5 space-y-2">
                      <span className="text-xs font-bold text-purple-300">Son Nefes & Geçiş Hali</span>
                      <p className={`text-xs sm:text-sm text-mystic-text-muted leading-relaxed ${!isMasterOrAdmin ? 'blur-sm select-none opacity-40' : ''}`}>
                        {resultData.twelfthHouse.lastBreathAtmosphere}
                      </p>
                    </div>
                    <div className="p-4 rounded-2xl bg-black/30 border border-white/5 space-y-2">
                      <span className="text-xs font-bold text-cyan-300">Bilinçaltı Koruma Armağanı</span>
                      <p className={`text-xs sm:text-sm text-mystic-text-muted leading-relaxed ${!isMasterOrAdmin ? 'blur-sm select-none opacity-40' : ''}`}>
                        {resultData.twelfthHouse.subconsciousGift}
                      </p>
                    </div>
                    <div className="p-4 rounded-2xl bg-black/30 border border-white/5 space-y-2">
                      <span className="text-xs font-bold text-rose-300">Gizli Karmik Korku</span>
                      <p className={`text-xs sm:text-sm text-mystic-text-muted leading-relaxed ${!isMasterOrAdmin ? 'blur-sm select-none opacity-40' : ''}`}>
                        {resultData.twelfthHouse.hiddenFear}
                      </p>
                    </div>
                  </div>

                  {/* Human Design 12. Ev Karmik Korku & Özgürleşme Sentezi */}
                  {resultData.twelfthHouse.hdFearSynthesis && (
                    <div className="mt-6 p-4 rounded-2xl bg-purple-950/30 border border-purple-500/30 text-xs sm:text-sm space-y-2">
                      <div className="flex items-center gap-2">
                        <span className="px-2.5 py-1 rounded-lg bg-purple-500/20 text-purple-300 font-bold text-xs">
                          ⚡ Human Design Karmik Korku Merkezi
                        </span>
                        <span className="text-white font-semibold">{resultData.twelfthHouse.hdFearSynthesis.centerTitle}</span>
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-2">
                        <div className="p-3 rounded-xl bg-black/40 border border-purple-500/20">
                          <strong className="text-rose-400 block mb-1">Hücresel Son Nefes Travması:</strong>
                          <p className="text-mystic-text-muted leading-relaxed">{resultData.twelfthHouse.hdFearSynthesis.traumaMechanism}</p>
                        </div>
                        <div className="p-3 rounded-xl bg-black/40 border border-cyan-500/20">
                          <strong className="text-cyan-400 block mb-1">Özgürleşme & Ruhsal Teslimiyet:</strong>
                          <p className="text-mystic-text-muted leading-relaxed">{resultData.twelfthHouse.hdFearSynthesis.liberationKey}</p>
                        </div>
                      </div>
                    </div>
                  )}

                  {resultData.twelfthHouse.planetsIn12th.length > 0 && (
                    <div className="mt-6 space-y-3">
                      <div className="text-xs font-bold text-white/70 uppercase tracking-wider">
                        12. Evde Yerleşen Karmik Gezegenler:
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        {resultData.twelfthHouse.planetsIn12th.map((p, idx) => (
                          <div key={idx} className="p-3.5 rounded-xl bg-white/5 border border-white/10 text-xs text-white/90">
                            <strong className="text-[#D4AF37]">{p.name} ({p.sign}):</strong>{' '}
                            <span className={!isMasterOrAdmin ? 'blur-sm select-none opacity-40' : ''}>
                              {p.meaning}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* TAB CONTENT: 2. KOZMİK RUH KÖKENİ & SABİT YILDIZLAR */}
            {activeTab === 'cosmic_origin' && resultData.cosmicOrigin && (
              <div className="space-y-6">
                {/* 2.1 ANA GALAKTİK KÖKEN KARTI */}
                <div className="bg-gradient-to-r from-indigo-950/50 via-mystic-surface/70 to-purple-950/50 border border-indigo-500/40 rounded-3xl p-6 sm:p-8 relative overflow-hidden shadow-2xl">
                  <div className="absolute top-0 right-0 w-96 h-96 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none -z-0" />
                  
                  <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6 pb-6 border-b border-white/10 relative z-10">
                    <div className="flex items-center gap-3">
                      <div className="p-3.5 rounded-2xl bg-indigo-500/20 border border-indigo-500/40 text-indigo-300 shadow-inner">
                        <Sparkles size={26} className="animate-pulse text-amber-300" />
                      </div>
                      <div>
                        <div className="flex flex-wrap items-center gap-2 mb-1.5">
                          <span className="text-xs uppercase tracking-wider text-indigo-400 font-extrabold">
                            Kozmik Ruh Kökeni & Yıldız Tohumu (Starseed)
                          </span>
                          {resultData.cosmicOrigin.isHybrid && (
                            <span className="px-2.5 py-0.5 rounded-full text-[11px] font-extrabold bg-gradient-to-r from-amber-500/30 to-purple-500/30 text-amber-200 border border-amber-400/40 shadow-sm flex items-center gap-1">
                              <span>✨</span> Galaktik Melez (Hibrit Starseed)
                            </span>
                          )}
                          <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-indigo-500/20 text-indigo-200 border border-indigo-500/30">
                            {resultData.cosmicOrigin.frequencyBadge}
                          </span>
                        </div>
                        <h3 className="text-2xl sm:text-3xl font-extrabold text-white flex flex-wrap items-center gap-2">
                          <span>{resultData.cosmicOrigin.isHybrid && resultData.cosmicOrigin.hybridTitle ? resultData.cosmicOrigin.hybridTitle : resultData.cosmicOrigin.starName}</span>
                        </h3>
                      </div>
                    </div>

                    <div className="px-5 py-3 rounded-2xl bg-black/40 border border-white/15 text-left sm:text-right shadow-md">
                      <div className="text-[11px] text-indigo-300 font-semibold uppercase tracking-wider">Birincil Kozmik Hizalanma</div>
                      <div className="text-sm font-bold text-white mt-0.5">{resultData.cosmicOrigin.constellation}</div>
                      <div className="text-[11px] text-amber-300/80 font-medium">{resultData.cosmicOrigin.connectedPoint}</div>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mb-6 relative z-10">
                    <div className="p-5 rounded-2xl bg-black/40 border border-white/5 space-y-2.5 shadow-sm">
                      <span className="text-xs font-bold text-indigo-300 flex items-center gap-1.5 uppercase tracking-wide">
                        <span>🌌</span> Kozmik Yaşam Misyonu
                      </span>
                      <p className={`text-xs sm:text-sm text-mystic-text-muted leading-relaxed ${!isMasterOrAdmin ? 'blur-sm select-none opacity-40' : ''}`}>
                        {resultData.cosmicOrigin.soulMission}
                      </p>
                    </div>

                    <div className="p-5 rounded-2xl bg-black/40 border border-white/5 space-y-2.5 shadow-sm">
                      <span className="text-xs font-bold text-emerald-300 flex items-center gap-1.5 uppercase tracking-wide">
                        <span>🎁</span> Dünyaya Getirdiği Kozmik Deha
                      </span>
                      <p className={`text-xs sm:text-sm text-mystic-text-muted leading-relaxed ${!isMasterOrAdmin ? 'blur-sm select-none opacity-40' : ''}`}>
                        {resultData.cosmicOrigin.cosmicGift}
                      </p>
                    </div>

                    <div className="p-5 rounded-2xl bg-black/40 border border-white/5 space-y-2.5 shadow-sm">
                      <span className="text-xs font-bold text-rose-300 flex items-center gap-1.5 uppercase tracking-wide">
                        <span>⚡</span> Dünyadaki Yabancılık & Hücresel Sınav
                      </span>
                      <p className={`text-xs sm:text-sm text-mystic-text-muted leading-relaxed ${!isMasterOrAdmin ? 'blur-sm select-none opacity-40' : ''}`}>
                        {resultData.cosmicOrigin.earthlyChallenge}
                      </p>
                    </div>
                  </div>

                  {/* Katmanlar Arası Çoklu Galaktik Sabit Yıldız & Kraliyet Yıldızı Hizalanmaları */}
                  {resultData.cosmicOrigin.allAlignments && resultData.cosmicOrigin.allAlignments.length > 0 && (
                    <div className="pt-6 border-t border-white/10 space-y-3 relative z-10">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="text-xs uppercase tracking-wider text-indigo-300 font-bold flex items-center gap-1.5">
                          <span>🛰️</span> Harita Katmanlarınızdaki Galaktik Sabit Yıldız & Kraliyet Temasları
                        </span>
                        {resultData.cosmicOrigin.royalStarsActive && resultData.cosmicOrigin.royalStarsActive.length > 0 && (() => {
                          const uniqueStars = Array.from(new Set(resultData.cosmicOrigin.royalStarsActive.map(r => r.starName)));
                          const totalContacts = resultData.cosmicOrigin.royalStarsActive.length;
                          return (
                            <span 
                              className="px-3 py-1 rounded-full text-xs font-extrabold bg-amber-500/20 text-amber-300 border border-amber-500/30 shadow-sm"
                              title={`${uniqueStars.join(', ')} (${totalContacts} Katman Teması)`}
                            >
                              👑 {uniqueStars.length} Kraliyet Yıldızı ({totalContacts} Katman Teması) Aktif
                            </span>
                          );
                        })()}
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                        {resultData.cosmicOrigin.allAlignments.map((align, idx) => (
                          <div 
                            key={idx} 
                            onClick={() => {
                              if (!isMasterOrAdmin) {
                                setShowLockModal(true);
                              } else {
                                setSelectedStarAlignment(align);
                              }
                            }}
                            className={`p-3.5 rounded-xl border text-xs flex flex-col justify-between gap-2.5 transition-all cursor-pointer group hover:scale-[1.02] hover:shadow-lg ${
                              align.isRoyalStar 
                                ? 'bg-amber-950/25 border-amber-500/40 hover:border-amber-400 text-amber-200 shadow-md' 
                                : align.starName.includes('Sirius')
                                ? 'bg-indigo-950/30 border-cyan-400/40 hover:border-cyan-300 text-cyan-200 shadow-md'
                                : align.starName.includes('Polaris')
                                ? 'bg-purple-950/30 border-purple-400/40 hover:border-purple-300 text-purple-200 shadow-md'
                                : 'bg-white/5 border-white/10 hover:border-white/25 text-white/80'
                            }`}
                          >
                            <div className="flex items-center justify-between gap-2">
                              <span className="font-bold flex items-center gap-1.5 text-sm">
                                {align.isRoyalStar && <span>👑</span>}
                                {align.starName.includes('Sirius') && <span>✨</span>}
                                {align.starName.includes('Polaris') && <span>🧭</span>}
                                <span>
                                  {align.starName.includes('Galaktik Merkez') 
                                    ? 'Galaktik Merkez' 
                                    : align.starName.includes('Sirius')
                                    ? 'Sirius (Şi\'ra)'
                                    : align.starName.includes('Polaris')
                                    ? 'Polaris (Kutup Yıldızı)'
                                    : align.starName.includes('Canopus')
                                    ? 'Canopus (Süheyl)'
                                    : align.starName.includes('Pleiades')
                                    ? 'Pleiades (Alcyone)'
                                    : align.starName.includes('Betelgeuse')
                                    ? 'Orion (Betelgeuse)'
                                    : align.starName.includes('Rigel')
                                    ? 'Orion (Rigel)'
                                    : align.starName.includes('Bellatrix')
                                    ? 'Orion (Bellatrix)'
                                    : align.starName.includes('Mirach')
                                    ? 'Andromeda (Mirach)'
                                    : align.starName.split(' ')[0]}
                                </span>
                              </span>
                              <span className={`px-2 py-0.5 rounded text-[10px] font-semibold ${
                                align.layer.includes('Bilinçdışı') 
                                  ? 'bg-purple-500/20 text-purple-200 border border-purple-500/30' 
                                  : align.layer.includes('Drakonik')
                                  ? 'bg-amber-500/20 text-amber-200 border border-amber-500/30'
                                  : align.layer.includes('Beriyah') 
                                  ? 'bg-emerald-500/20 text-emerald-200 border border-emerald-500/30' 
                                  : 'bg-blue-500/20 text-blue-200 border border-blue-500/30'
                              }`}>
                                {align.layer.includes('Bilinçdışı') ? 'Bilinçdışı Ruh Kökü' : align.layer.includes('Drakonik') ? 'Drakonik (2. Harita)' : align.layer.includes('Beriyah') ? '3. Harita (Beriyah)' : 'Natal'}
                              </span>
                            </div>
                            <div className="text-[11px] text-white/70">
                              {align.connectedPoint}
                            </div>
                            <div className="pt-1.5 border-t border-white/5 flex items-center justify-between text-[10px] font-bold transition-colors">
                              <span className={isMasterOrAdmin ? 'text-indigo-300 group-hover:text-amber-300' : 'text-amber-400/90 group-hover:text-amber-300'}>
                                {isMasterOrAdmin ? 'Ezoterik Anlamı İncele' : '🔒 Detaylar Kilitli (Kapsamlı Rapor)'}
                              </span>
                              <span className={isMasterOrAdmin ? 'text-indigo-300 group-hover:text-amber-300' : 'text-amber-400'}>
                                {isMasterOrAdmin ? '➜' : '🔒'}
                              </span>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {!isMasterOrAdmin && renderLockedSectionNotice()}
                </div>

                {/* 2.2 KADİM YILDIZLAR & SIRIUS BİLGELİK REHBERİ (AÇIKLAYICI PANEL) */}
                <div className="bg-mystic-surface/40 border border-white/10 rounded-3xl p-6 sm:p-8 space-y-6">
                  <div className="flex items-center gap-3 pb-4 border-b border-white/10">
                    <div className="p-3 rounded-2xl bg-amber-500/10 border border-amber-500/30 text-[#D4AF37]">
                      <Scroll size={22} />
                    </div>
                    <div>
                      <h4 className="text-lg sm:text-xl font-bold text-white flex items-center gap-2">
                        <span>Kadim Sabit Yıldızlar, Sirius & Kraliyet Melekleri Rehberi</span>
                      </h4>
                      <p className="text-xs text-mystic-text-muted mt-0.5">
                        Sabit yıldızların hiyerarşisi, Kuran'daki sırrı ve haritanızda bulunup bulunmamasının derin ezoterik anlamı
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                    {/* SÜTUN 1: SIRIUS (Şİ'RA) */}
                    <div className="p-5 rounded-2xl bg-gradient-to-b from-cyan-950/30 to-black/50 border border-cyan-500/30 space-y-3">
                      <div className="flex items-center gap-2 text-cyan-300 font-bold text-sm">
                        <span className="text-base">✨</span>
                        <span>Sirius (Şi'ra): Güneşlerin Güneşi</span>
                      </div>
                      <div className="space-y-2 text-xs text-white/80 leading-relaxed">
                        <p>
                          <strong className="text-cyan-200">Kuran'daki Yeri:</strong> Necm Suresi 49. Ayet'te <em className="text-amber-200">"Ve şüphesiz O, Şi'ra'nın Rabbidir"</em> buyurularak kutsal kitapta ismi açıkça zikredilen <strong>tek yıldızdır</strong>.
                        </p>
                        <p>
                          <strong className="text-cyan-200">Kozmik Statüsü:</strong> Güneş sistemimizin manevi kalbi ve galaktik üst yönetim meclisidir ("Büyük Merkezi Güneş"). 4 Kraliyet Yıldızı Zodyak'ın dünyevi sütunlarıyken; Sirius, bu sistemin üzerindeki ilahi irade ve inisiyasyon kapısıdır.
                        </p>
                        <p>
                          <strong className="text-cyan-200">Haritanızdaki Anlamı:</strong> Ruh haritanızda (Drakonik) <strong className="text-[#FFD700]">Venüs</strong> ile kavuşumdadır. Kalp merkezinizin ve sevgi anlayışınızın sıradan dünyevi heveslerden öte; Atlantis ve Mısır ekollerinden taşınan koşulsuz sevgi ve şifa hafızasıyla mühürlendiğini gösterir.
                        </p>
                      </div>
                    </div>

                    {/* SÜTUN 2: 4 KRALİYET YILDIZI */}
                    <div className="p-5 rounded-2xl bg-gradient-to-b from-amber-950/30 to-black/50 border border-amber-500/30 space-y-3">
                      <div className="flex items-center gap-2 text-[#FFD700] font-bold text-sm">
                        <span className="text-base">👑</span>
                        <span>4 Kraliyet Yıldızı: Başmelek Kapıları</span>
                      </div>
                      <div className="space-y-2 text-xs text-white/80 leading-relaxed">
                        <p>
                          Zodyak'ın arşını taşıyan 4 ana yön direğidir. Her biri ilahi bir başmeleğin ve mutlak bir ahlaki erdemin kozmik bekçisidir:
                        </p>
                        <ul className="space-y-1.5 pl-1 text-[11px] text-white/85">
                          <li>• <strong className="text-amber-300">Aldebaran (Doğu - Başmelek Mikâil):</strong> Sarsılmaz dürüstlük, sözün namusu ve ilahi hakkaniyet.</li>
                          <li>• <strong className="text-amber-300">Regulus (Kuzey - Başmelek Raphaël):</strong> İntikam ve kibirden arınmış soylu liderlik ve bağışlama.</li>
                          <li>• <strong className="text-amber-300">Antares (Batı - Başmelek Azrail/Uriel):</strong> Karanlığın kalbine inip ışıkla çıkma, ölüm-yeniden doğum simyası.</li>
                          <li>• <strong className="text-amber-300">Fomalhaut (Güney - Başmelek Cebrail):</strong> Mistik vizyon, ilahi ilham ve saf niyetle gelen koruma.</li>
                        </ul>
                      </div>
                    </div>

                    {/* SÜTUN 3: HARİTADA OLUP OLMAMASININ ANLAMI */}
                    <div className="p-5 rounded-2xl bg-gradient-to-b from-purple-950/30 to-black/50 border border-purple-500/30 space-y-3">
                      <div className="flex items-center gap-2 text-purple-300 font-bold text-sm">
                        <span className="text-base">🧭</span>
                        <span>Sabit Yıldız Teması Ne İfade Eder?</span>
                      </div>
                      <div className="space-y-2 text-xs text-white/80 leading-relaxed">
                        <p>
                          <strong className="text-purple-200">Haritada Varsa:</strong> Ruh bu dünyaya sadece şahsi bir ömür tüketmeye gelmemiştir. Hayatı kişisel olmaktan çıkıp kolektif bir misyona bağlanır. İlahi sistem kişiyi görünmez bir zırhla korur; ancak ahlaki tavizlerde sınavı sıradan insanlara göre çok daha hızlı ve sarsıcı olur.
                        </p>
                        <p>
                          <strong className="text-purple-200">Haritada Yoksa:</strong> Ruhun bu enkarnasyonda galaktik veya kolektif ağır yükümlülükleri yoktur. Daha çok kendi bireysel karmasını, aile bağlarını ve yerel tekamülünü tamamlamaya odaklanmıştır.
                        </p>
                        <p className="text-[11px] text-purple-300/80 italic">
                          Kullanıcının haritasında Polaris, Sirius, Betelgeuse, Aldebaran ve Fomalhaut gibi çoklu hizalanmalar bulunması, ruhun son derece kıdemli ve çok katmanlı bir kozmik göreve sahip olduğunu doğrular.
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* TAB CONTENT: 2. KARMIC DEBTS & CHIRON */}
            {activeTab === 'karmic_debts' && (
              <div className="space-y-6">
                {/* Retro Planets Section */}
                <div className="bg-mystic-surface/50 border border-white/10 rounded-3xl p-6 sm:p-8">
                  <div className="flex items-center justify-between gap-3 mb-6">
                    <div className="flex items-center gap-3">
                      <div className="p-3 rounded-2xl bg-rose-500/10 border border-rose-500/30 text-rose-400">
                        <ShieldAlert size={24} />
                      </div>
                      <div>
                        <div className="text-xs uppercase tracking-wider text-rose-400 font-bold">
                          Geçmiş Yaşam Borçları (Retrograd Gezegenler)
                        </div>
                        <h3 className="text-xl sm:text-2xl font-bold text-white">
                          {resultData.retroDebts.length > 0 
                            ? `${resultData.retroDebts.length} Adet Karmik Borç Gezegeni Tespit Edildi`
                            : 'Doğrudan Retro Karmik Borç Yok'}
                        </h3>
                      </div>
                    </div>
                    {!isMasterOrAdmin && (
                      <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/5 border border-white/10 text-mystic-text-muted text-xs font-semibold">
                        <Lock size={12} className="text-[#D4AF37]" />
                        <span>Kapsamlı Rapor</span>
                      </div>
                    )}
                  </div>

                  {resultData.retroDebts.length === 0 ? (
                    <div className="p-6 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-sm flex items-center gap-3">
                      <CheckCircle2 size={24} className="shrink-0" />
                      <span>
                        Haritanızda doğrudan retrogezegen karmik borcu tespit edilmemiştir. Ruhunuz geçmiş borçlarının önemli bir kısmını arındırmış ve bu yaşama daha hafif bir karmik bavul ile gelmiştir.
                      </span>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                      {resultData.retroDebts.map((debt, idx) => (
                        <div key={idx} className="p-5 rounded-2xl bg-black/40 border border-rose-500/20 space-y-3 relative overflow-hidden">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <h4 className="text-base font-bold text-white flex items-center gap-2">
                              <span className="w-2.5 h-2.5 rounded-full bg-rose-500 animate-pulse"></span>
                              {debt.planet} Rx: <span className="text-rose-400">{debt.title}</span>
                            </h4>
                            <div className="flex flex-wrap items-center gap-1.5">
                              {debt.polarityLabel && (
                                <span className={`text-[11px] font-medium px-2.5 py-0.5 rounded-full border ${
                                  debt.polarity === 'active' 
                                    ? 'bg-amber-500/15 text-amber-300 border-amber-500/30' 
                                    : 'bg-indigo-500/15 text-indigo-300 border-indigo-500/30'
                                }`}>
                                  {debt.polarityLabel}
                                </span>
                              )}
                              <span className="text-xs font-mono px-2 py-0.5 rounded bg-rose-500/20 text-rose-300 border border-rose-500/30">
                                Retrograd
                              </span>
                            </div>
                          </div>

                          {debt.hdDiagnosis && (
                            <div className="text-[11px] text-sky-300/90 bg-sky-950/40 border border-sky-800/30 px-3 py-1.5 rounded-xl flex items-center gap-2">
                              <span className="text-sky-400 font-bold shrink-0">⚡ Human Design Teşhisi:</span>
                              <span className="truncate">{debt.hdDiagnosis}</span>
                            </div>
                          )}

                          <div className="space-y-2 text-xs sm:text-sm">
                            <p className="text-mystic-text-muted">
                              <strong className="text-white/90">Geçmiş Yaşam Nedeni:</strong>{' '}
                              <span className={!isMasterOrAdmin ? 'blur-sm select-none opacity-40' : ''}>
                                {debt.pastLifeCause}
                              </span>
                            </p>
                            <p className="text-mystic-text-muted">
                              <strong className="text-white/90">Bu Yaşamdaki Borç:</strong>{' '}
                              <span className={!isMasterOrAdmin ? 'blur-sm select-none opacity-40' : ''}>
                                {debt.currentLifeKarma}
                              </span>
                            </p>
                            <div className="mt-3 p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-300">
                              <strong className="text-emerald-400 block mb-1">Dharma Reçetesi & Şifa Yolu:</strong>
                              <span className={!isMasterOrAdmin ? 'blur-sm select-none opacity-40' : ''}>
                                {debt.dharmaRemedy}
                              </span>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}

                  {!isMasterOrAdmin && renderLockedSectionNotice()}
                </div>

                {/* Chiron Section */}
                {resultData.chiron && (
                  <div className="bg-mystic-surface/50 border border-white/10 rounded-3xl p-6 sm:p-8">
                    <div className="flex items-center justify-between gap-3 mb-6">
                      <div className="flex items-center gap-3">
                        <div className="p-3 rounded-2xl bg-[#D4AF37]/10 border border-[#D4AF37]/30 text-[#D4AF37]">
                          <HeartHandshake size={24} />
                        </div>
                        <div>
                          <div className="text-xs uppercase tracking-wider text-[#D4AF37] font-bold">
                            Kiron (Karmik Ruh Yarası & Başkalarına Şifa Kapısı)
                          </div>
                          <h3 className="text-xl sm:text-2xl font-bold text-white">
                            {resultData.chiron.sign} Burcu, {resultData.chiron.house}. Ev
                          </h3>
                        </div>
                      </div>
                      {!isMasterOrAdmin && (
                        <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/5 border border-white/10 text-mystic-text-muted text-xs font-semibold">
                          <Lock size={12} className="text-[#D4AF37]" />
                          <span>Kapsamlı Rapor</span>
                        </div>
                      )}
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                      <div className="p-5 rounded-2xl bg-black/40 border border-white/5 space-y-2">
                        <span className="text-xs font-bold text-rose-400">Ruhun Kutsal Yarası</span>
                        <h4 className="text-sm font-semibold text-white">{resultData.chiron.wound.title}</h4>
                        <p className={`text-xs sm:text-sm text-mystic-text-muted leading-relaxed ${!isMasterOrAdmin ? 'blur-sm select-none opacity-40' : ''}`}>
                          {resultData.chiron.wound.woundDescription}
                        </p>
                      </div>

                      <div className="p-5 rounded-2xl bg-black/40 border border-white/5 space-y-2">
                        <span className="text-xs font-bold text-emerald-400">Başkalarına Dağıtılan Şifa</span>
                        <h4 className="text-sm font-semibold text-white">Şifacı Arketipiniz</h4>
                        <p className={`text-xs sm:text-sm text-mystic-text-muted leading-relaxed ${!isMasterOrAdmin ? 'blur-sm select-none opacity-40' : ''}`}>
                          {resultData.chiron.wound.healingGift}
                        </p>
                      </div>

                      <div className="p-5 rounded-2xl bg-black/40 border border-white/5 space-y-2">
                        <span className="text-xs font-bold text-[#D4AF37]">Dönüşüm & Kendini Sevme Anahtarı</span>
                        <h4 className="text-sm font-semibold text-white">İçsel Çözüm</h4>
                        <p className={`text-xs sm:text-sm text-mystic-text-muted leading-relaxed ${!isMasterOrAdmin ? 'blur-sm select-none opacity-40' : ''}`}>
                          {resultData.chiron.wound.soulRemedy}
                        </p>
                      </div>
                    </div>

                    {/* Human Design Kiron Kapı Sentezi */}
                    {resultData.chiron.hdGate && (
                      <div className="mt-6 p-4 rounded-2xl bg-gradient-to-r from-amber-500/10 via-rose-500/10 to-transparent border border-amber-500/30 text-xs sm:text-sm space-y-2">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="flex items-center gap-2">
                            <span className="px-2.5 py-1 rounded-lg bg-amber-500/20 text-[#FFD700] font-bold text-xs">
                              ⚡ Kiron HD Kapısı: {resultData.chiron.hdGate.gate}.{resultData.chiron.hdGate.line}
                            </span>
                            <span className="text-white font-semibold">{resultData.chiron.hdGate.title}</span>
                            <span className="text-white/50">({resultData.chiron.hdGate.center} Merkezi)</span>
                          </div>
                          <span className="text-xs text-amber-300 font-medium">{resultData.chiron.hdGate.lineArchetype}</span>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 pt-2">
                          <div className="p-3 rounded-xl bg-black/40 border border-rose-500/20">
                            <strong className="text-rose-400 block mb-1">Kiron Yarasının Kökeni:</strong>
                            <p className="text-mystic-text-muted leading-relaxed">{resultData.chiron.hdGate.woundKey}</p>
                          </div>
                          <div className="p-3 rounded-xl bg-black/40 border border-emerald-500/20">
                            <strong className="text-emerald-400 block mb-1">Kozmik Şifa Dehası:</strong>
                            <p className="text-mystic-text-muted leading-relaxed">{resultData.chiron.hdGate.healingGift}</p>
                          </div>
                          <div className="p-3 rounded-xl bg-black/40 border border-amber-500/20">
                            <strong className="text-amber-400 block mb-1">Dönüşüm Pratiği:</strong>
                            <p className="text-mystic-text-muted leading-relaxed">{resultData.chiron.hdGate.transformationPractice}</p>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}

            {/* TAB CONTENT: 3. DRACONIC CHART */}
            {activeTab === 'draconic' && (
              <div className="space-y-6">
                {/* Draconic Introduction Banner */}
                <div className="bg-gradient-to-r from-indigo-900/30 via-purple-900/20 to-indigo-900/30 border border-indigo-500/30 rounded-3xl p-6 sm:p-8">
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-3">
                      <Compass size={28} className="text-indigo-400" />
                      <h3 className="text-2xl font-bold text-white">Drakonik Harita (Ruhun Gerçek Özü)</h3>
                    </div>
                    {!isMasterOrAdmin && (
                      <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/5 border border-white/10 text-mystic-text-muted text-xs font-semibold">
                        <Lock size={12} className="text-[#D4AF37]" />
                        <span>Kapsamlı Rapor</span>
                      </div>
                    )}
                  </div>
                  <p className="text-sm text-mystic-text-muted max-w-3xl leading-relaxed">
                    Tropikal natal haritanız bu dünyadaki biyolojik bedeninizin, maskenizin ve egonuzun arketipidir. Kuzey Ay Düğümü 0° Koç noktasına hizalanarak hesaplanan <strong className="text-white">Drakonik Harita</strong> ise enkarnasyonlar ötesindeki ebedi ruhunuzun yüksek titreşimini ve hakiki arzusunu yansıtır.
                  </p>
                </div>

                {/* Human Design Enkarnasyon Çaprazı (Ruhun Kozmik Misyonu) */}
                {resultData.incarnationCross && (
                  <div className="bg-gradient-to-r from-amber-950/40 via-purple-950/40 to-indigo-950/40 border border-[#D4AF37]/40 rounded-3xl p-6 sm:p-8 space-y-4 shadow-xl">
                    <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 pb-4 border-b border-white/10">
                      <div>
                        <div className="text-xs uppercase tracking-wider text-[#D4AF37] font-bold mb-1 flex items-center gap-2">
                          <Sparkles size={16} /> Human Design Enkarnasyon Çaprazı (Incarnation Cross)
                        </div>
                        <h3 className="text-xl sm:text-2xl font-bold text-white flex items-center gap-2">
                          <span>{resultData.incarnationCross.title}</span>
                          <span className="text-sm font-normal text-mystic-text-muted font-mono">{resultData.incarnationCross.code}</span>
                        </h3>
                      </div>
                      <span className="px-3 py-1.5 rounded-full bg-[#D4AF37]/20 border border-[#D4AF37]/40 text-[#FFD700] text-xs font-bold">
                        {resultData.incarnationCross.angleType}
                      </span>
                    </div>

                    <div className="p-4 rounded-2xl bg-black/40 border border-white/5 space-y-2">
                      <span className="text-xs font-bold text-indigo-300 block">Kozmik Sütunlar (Güneş & Dünya Kapıları):</span>
                      <p className="text-xs sm:text-sm text-white/90 font-mono leading-relaxed">{resultData.incarnationCross.gatesSummary}</p>
                    </div>

                    <div className="p-5 rounded-2xl bg-gradient-to-r from-[#D4AF37]/10 to-transparent border border-[#D4AF37]/20 space-y-2">
                      <span className="text-xs font-bold text-[#D4AF37] uppercase tracking-wider block">Ruhun Dünyadaki Büyük Misyonu & Tekâmülü:</span>
                      <p className={`text-sm text-white/95 leading-relaxed ${!isMasterOrAdmin ? 'blur-sm select-none opacity-40' : ''}`}>
                        {resultData.incarnationCross.soulMission}
                      </p>
                    </div>
                  </div>
                )}

                {/* Comparison Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {resultData.draconicComparison.map((comp, idx) => (
                    <div key={idx} className="bg-mystic-surface/50 border border-white/10 rounded-3xl p-6 space-y-4 relative overflow-hidden">
                      <div className="flex items-center justify-between pb-3 border-b border-white/10">
                        <h4 className="text-base font-bold text-white">{comp.pointName}</h4>
                      </div>

                      <div className="grid grid-cols-2 gap-4">
                        <div className="p-3.5 rounded-2xl bg-black/40 border border-white/5">
                          <span className="text-xs text-mystic-text-muted block mb-1">Dünyevi (Tropikal)</span>
                          <div className="text-lg font-bold" style={{ color: ZODIAC_COLORS[comp.tropicalSign] }}>
                            {ZODIAC_SYMBOLS[comp.tropicalSign]} {comp.tropicalSign} ({comp.tropicalDegree}°)
                          </div>
                          <span className="text-[11px] text-white/50">Dışarıya gösterilen yüz</span>
                        </div>

                        <div className="p-3.5 rounded-2xl bg-indigo-950/40 border border-indigo-500/30">
                          <span className="text-xs text-indigo-300 block mb-1">Ruhsal (Drakonik)</span>
                          <div className="text-lg font-bold text-[#FFD700]">
                            {ZODIAC_SYMBOLS[comp.draconicSign]} {comp.draconicSign} ({comp.draconicDegree}°)
                          </div>
                          <span className="text-[11px] text-white/50">Ruhun derin arzusu</span>
                        </div>
                      </div>

                      <div className={`space-y-2.5 pt-2 text-xs sm:text-sm leading-relaxed ${!isMasterOrAdmin ? 'blur-sm select-none opacity-40' : ''}`}>
                        <div className="p-3 rounded-xl bg-black/30 border border-white/5 space-y-1">
                          <span className="text-[11px] font-bold text-white/70 uppercase tracking-wider block">
                            🎭 Dünyevi Yüzünüz ({comp.tropicalSign})
                          </span>
                          <p className="text-mystic-text-muted leading-relaxed">
                            {comp.tropicalMeaning || comp.spiritualMeaning}
                          </p>
                        </div>

                        <div className="p-3 rounded-xl bg-indigo-950/20 border border-indigo-500/20 space-y-1">
                          <span className="text-[11px] font-bold text-indigo-300 uppercase tracking-wider block">
                            ✨ Ruhsal Özünüz ({comp.draconicSign})
                          </span>
                          <p className="text-mystic-text-muted leading-relaxed">
                            {comp.draconicMeaning || comp.spiritualMeaning}
                          </p>
                        </div>

                        <div className="p-3 rounded-xl bg-[#D4AF37]/10 border border-[#D4AF37]/25 space-y-1">
                          <span className="text-[11px] font-bold text-[#D4AF37] uppercase tracking-wider block">
                            🎯 Tekâmül Anahtarı
                          </span>
                          <p className="text-white/90 leading-relaxed font-medium">
                            {comp.synthesis || comp.spiritualMeaning}
                          </p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                {!isMasterOrAdmin && renderLockedSectionNotice()}
              </div>
            )}

            {/* TAB CONTENT: 4. PROGRESSED & INTERCEPTED */}
            {activeTab === 'progressed' && resultData.progressedEvolution && resultData.progressedEvolution.hasSpecialLocks && (
              <div className="space-y-6">
                {/* Special Illumination Alert / Initiation Key Banner */}
                <div className="p-6 rounded-3xl bg-gradient-to-r from-amber-500/15 via-purple-900/20 to-black/40 border border-amber-500/30 flex items-start gap-4 shadow-xl">
                  <div className="p-3 rounded-2xl bg-amber-500/20 text-[#FFD700] shrink-0">
                    <Sparkles size={24} />
                  </div>
                  <div className="space-y-1">
                    <h3 className="text-lg font-bold text-white flex items-center gap-2">
                      <span>⚠️ Özel Karmik Aydınlanma & İnisiyasyon Kilidi</span>
                    </h3>
                    <p className="text-xs sm:text-sm text-mystic-text-muted leading-relaxed">
                      Doğum haritanızda ruhsal tekâmülünüzü doğrudan mühürleyen özel bir karmik eşik tespit edilmiştir. Bu gösterge sıradan bir enerji yerleşimi değil; geçmiş yaşamlardan bu enkarnasyona taşınan gizli bir inisiyasyon sınavı ve açılması gereken kilitli bir ruh kodudur.
                    </p>
                  </div>
                </div>

                {/* 28°-29° ANARETİK SINIR DERECESİ & İKİNCİL İLERLETİLMİŞ GÜNEŞ (SADECE VARSA GÖSTERİLİR) */}
                {resultData.progressedEvolution.isCriticalDegree && (
                  <div className="bg-gradient-to-r from-purple-950/40 via-mystic-surface/60 to-black/40 border border-purple-500/30 rounded-3xl p-6 sm:p-8 relative overflow-hidden shadow-xl">
                    <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-4">
                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-purple-500/20 text-purple-300 border border-purple-500/30">
                            2. İlerletilmiş Harita (Secondary Progressions)
                          </span>
                          <span
                            className="px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider border"
                            style={{
                              backgroundColor: `${resultData.progressedEvolution.badgeColor}20`,
                              color: resultData.progressedEvolution.badgeColor,
                              borderColor: `${resultData.progressedEvolution.badgeColor}40`
                            }}
                          >
                            {resultData.progressedEvolution.badgeTitle}
                          </span>
                        </div>
                        <h3 className="text-xl sm:text-2xl font-bold text-white mt-2">
                          İlerletilmiş Ruh Evrimi & Anaretik Sınır Derecesi
                        </h3>
                      </div>
                    </div>

                    <p className="text-sm text-mystic-text-muted leading-relaxed max-w-3xl">
                      {resultData.progressedEvolution.evolutionSummary}
                    </p>

                    {/* Progressed Sun Shift Card */}
                    <div className="mt-6 grid grid-cols-1 sm:grid-cols-3 gap-4 pt-6 border-t border-white/10">
                      <div className="p-4 rounded-2xl bg-black/40 border border-white/5">
                        <span className="text-xs text-white/50 block mb-1">Natal (Doğum Anı) Güneş</span>
                        <div className="text-lg font-bold text-white flex items-center gap-2">
                          <span>{ZODIAC_SYMBOLS[resultData.progressedEvolution.natalSunSign]}</span>
                          <span>{resultData.progressedEvolution.natalSunSign}</span>
                          <span className="text-xs text-white/60 font-mono">
                            {resultData.progressedEvolution.natalSunDegree}°{resultData.progressedEvolution.natalSunMinutes}'
                          </span>
                        </div>
                        <span className="text-[11px] text-white/40 mt-1 block">Ruhun bu hayata geldiği kök kimlik</span>
                      </div>

                      <div className="p-4 rounded-2xl bg-purple-950/30 border border-purple-500/30">
                        <span className="text-xs text-purple-300 block mb-1">İkincil İlerletilmiş Güneş</span>
                        <div className="text-lg font-bold text-[#FFD700] flex items-center gap-2">
                          <span>{ZODIAC_SYMBOLS[resultData.progressedEvolution.progressedSunSign]}</span>
                          <span>{resultData.progressedEvolution.progressedSunSign}</span>
                        </div>
                        <span className="text-[11px] text-purple-200/60 mt-1 block">
                          {resultData.progressedEvolution.hasShifted 
                            ? `Ruhunuz ${resultData.progressedEvolution.progressedAge} yaşında bu burcun frekansına sıçradı.`
                            : `${resultData.progressedEvolution.progressedAge} yaşında bu yeni bilince sıçrayacak.`}
                        </span>
                      </div>

                      <div className="p-4 rounded-2xl bg-amber-950/20 border border-amber-500/20">
                        <span className="text-xs text-amber-300 block mb-1">Tekâmül Eşiği Yaşı</span>
                        <div className="text-lg font-bold text-white flex items-center gap-2">
                          <Clock size={18} className="text-[#D4AF37]" />
                          <span>{resultData.progressedEvolution.progressedAge} Yaş</span>
                        </div>
                        <span className="text-[11px] text-white/50 mt-1 block">
                          {resultData.progressedEvolution.degreeType === '29° Anaretik Derece'
                            ? '29° Anaretik: Geçmiş yaşam karmanızı ilk yıllarda kapatıp yeni frekansa geçtiniz.'
                            : 'Karmik kabuk değişimi ve içsel bilinç genişleme yaşı.'}
                        </span>
                      </div>
                    </div>
                  </div>
                )}

                {/* SIKIŞTIRILMIŞ BURÇLAR (KİLİTLİ SANDIKLAR) (SADECE VARSA GÖSTERİLİR) */}
                {resultData.progressedEvolution.hasInterceptedSigns && (
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="p-2 rounded-xl bg-amber-500/10 text-[#D4AF37] border border-amber-500/30">
                          <Key size={20} />
                        </div>
                        <div>
                          <h4 className="text-lg sm:text-xl font-bold text-white">
                            Sıkıştırılmış Burçlar (Kilitli Sandıklar & Gizli Potansiyeller)
                          </h4>
                          <p className="text-xs text-mystic-text-muted">
                            Ev çizgilerinin arasına hapsolmuş, geçmiş yaşamda bastırılmış veya yasaklanmış kök güçler
                          </p>
                        </div>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      {resultData.progressedEvolution.interceptedSigns.map((inter, idx) => (
                        <div
                          key={idx}
                          className="bg-mystic-surface/50 border border-amber-500/30 rounded-3xl p-6 relative overflow-hidden shadow-lg space-y-4"
                        >
                          <div className="flex items-start justify-between gap-4 pb-4 border-b border-white/10">
                            <div className="space-y-1">
                              <div className="flex flex-wrap items-center gap-2">
                                <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold uppercase bg-amber-500/20 text-[#D4AF37] border border-amber-500/40">
                                  {inter.house}. Evde Hapsolmuş
                                </span>
                                <span className="text-xs text-white/50 font-medium">
                                  Yönetici: {inter.ruler}
                                </span>
                                {inter.polarityLabel && (
                                  <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                                    inter.polarity === 'active' 
                                      ? 'bg-rose-500/20 text-rose-300 border border-rose-500/40' 
                                      : 'bg-indigo-500/20 text-indigo-300 border border-indigo-500/40'
                                  }`}>
                                    ⚡ {inter.polarityLabel}
                                  </span>
                                )}
                              </div>
                              <h5 className="text-lg font-bold text-white mt-1 flex items-center gap-2">
                                <span>{ZODIAC_SYMBOLS[inter.sign]} {inter.sign} Burcu</span>
                                <span className="text-xs font-normal text-mystic-text-muted">
                                  ({inter.archetype})
                                </span>
                              </h5>
                            </div>
                            <div className="p-2.5 rounded-2xl bg-[#D4AF37]/15 text-[#D4AF37] border border-[#D4AF37]/30 shrink-0">
                              <Lock size={18} />
                            </div>
                          </div>

                          {inter.hdDiagnosis && (
                            <div className="p-3 rounded-2xl bg-amber-500/10 border border-amber-500/20 text-xs text-amber-200/90 leading-relaxed">
                              <strong className="text-[#FFD700] block mb-1">🧬 Human Design Sentezi:</strong>
                              {inter.hdDiagnosis}
                            </div>
                          )}

                          {inter.planetsInside && inter.planetsInside.length > 0 && (
                            <div className="p-3 rounded-2xl bg-amber-950/30 border border-amber-500/30 flex items-center gap-2 text-xs text-amber-200">
                              <Star size={14} className="text-[#D4AF37] shrink-0" />
                              <span>
                                <strong>Bu Sandıkta Kilitli Gezegenler:</strong> {inter.planetsInside.join(', ')}
                              </span>
                            </div>
                          )}

                          <div className="space-y-3 text-xs sm:text-sm leading-relaxed">
                            <div className="p-3.5 rounded-2xl bg-black/40 border border-white/5 space-y-1">
                              <span className="text-[11px] font-bold text-rose-300 uppercase tracking-wider block">
                                ⛓️ Geçmiş Yaşamda Neden Kilitlendi?
                              </span>
                              <p className="text-mystic-text-muted leading-relaxed">
                                {inter.karmicRootCause}
                              </p>
                            </div>

                            <div className="p-3.5 rounded-2xl bg-black/40 border border-white/5 space-y-1">
                              <span className="text-[11px] font-bold text-amber-200 uppercase tracking-wider block">
                                🔒 Bu Yaşamdaki Bilinçaltı Etkisi
                              </span>
                              <p className="text-mystic-text-muted leading-relaxed">
                                {inter.lockedPsychology}
                              </p>
                            </div>

                            <div className="p-3.5 rounded-2xl bg-[#D4AF37]/10 border border-[#D4AF37]/30 space-y-1">
                              <span className="text-[11px] font-bold text-[#D4AF37] uppercase tracking-wider block flex items-center gap-1.5">
                                <Unlock size={13} />
                                🗝️ Kilitli Sandığı Açacak Tekâmül Anahtarı
                              </span>
                              <p className="text-white/90 leading-relaxed font-medium">
                                {inter.unlockKey}
                              </p>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {!isMasterOrAdmin && renderLockedSectionNotice()}
              </div>
            )}

            {/* TAB CONTENT: 5. NEXT LIFE & DHARMA */}
            {activeTab === 'next_life' && (
              <div className="space-y-6">
                {/* North Node / Dharma Card */}
                <div className="bg-mystic-surface/50 border border-white/10 rounded-3xl p-6 sm:p-8">
                  <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6 pb-6 border-b border-white/10">
                    <div>
                      <div className="text-xs uppercase tracking-wider text-emerald-400 font-bold mb-1">
                        Kuzey Ay Düğümü (KAD / Rahu) - Şimdiki Dharma
                      </div>
                      <h3 className="text-2xl sm:text-3xl font-bold text-white flex items-center gap-3">
                        <span style={{ color: ZODIAC_COLORS[resultData.kad.sign] || '#34C759' }}>
                          {ZODIAC_SYMBOLS[resultData.kad.sign]} {resultData.kad.sign}
                        </span>
                        <span className="text-base sm:text-lg font-normal text-mystic-text-muted">
                          {resultData.kad.degreeInSign}° ({resultData.kad.house}. Ev)
                        </span>
                      </h3>
                    </div>

                    <div className="flex items-center gap-2">
                      <div className="px-4 py-2 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-sm font-semibold">
                        Tekâmül Pusulası
                      </div>
                      {!isMasterOrAdmin && (
                        <div className="flex items-center gap-1.5 px-3 py-2 rounded-2xl bg-white/5 border border-white/10 text-mystic-text-muted text-xs font-semibold">
                          <Lock size={12} className="text-[#D4AF37]" />
                          <span>Kapsamlı Rapor</span>
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div className="p-5 rounded-2xl bg-black/40 border border-white/5 space-y-2">
                      <span className="text-xs font-bold text-emerald-400">Bu Yaşamdaki Nihai Amaç</span>
                      <h4 className="text-sm font-semibold text-white">Dharma Hedefi</h4>
                      <p className={`text-xs sm:text-sm text-mystic-text-muted leading-relaxed ${!isMasterOrAdmin ? 'blur-sm select-none opacity-40' : ''}`}>
                        {resultData.kad.seed.evolutionGoal}
                      </p>
                    </div>

                    <div className="p-5 rounded-2xl bg-black/40 border border-white/5 space-y-2">
                      <span className="text-xs font-bold text-[#D4AF37]">Gelecek Enkarnasyon Potansiyeli</span>
                      <h4 className="text-sm font-semibold text-white">Ruhun Bir Sonraki Seviyesi</h4>
                      <p className={`text-xs sm:text-sm text-mystic-text-muted leading-relaxed ${!isMasterOrAdmin ? 'blur-sm select-none opacity-40' : ''}`}>
                        {resultData.kad.seed.nextIncarnationPotential}
                      </p>
                    </div>

                    <div className="p-5 rounded-2xl bg-black/40 border border-white/5 space-y-2">
                      <span className="text-xs font-bold text-cyan-400">Kutsal Ruhsal Pratik</span>
                      <h4 className="text-sm font-semibold text-white">Günlük Tekâmül Eylemi</h4>
                      <p className={`text-xs sm:text-sm text-mystic-text-muted leading-relaxed ${!isMasterOrAdmin ? 'blur-sm select-none opacity-40' : ''}`}>
                        {resultData.kad.seed.sacredPractice}
                      </p>
                    </div>
                  </div>

                  {/* Human Design KAD Evrim Yolu Sentezi */}
                  {resultData.kad.hdGate && (
                    <div className="mt-6 p-4 rounded-2xl bg-emerald-950/30 border border-emerald-500/30 text-xs sm:text-sm space-y-2">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <span className="px-2.5 py-1 rounded-lg bg-emerald-500/20 text-emerald-300 font-bold text-xs">
                            ⚡ KAD HD Kapısı: {resultData.kad.hdGate.gate}.{resultData.kad.hdGate.line}
                          </span>
                          <span className="text-white font-semibold">{resultData.kad.hdGate.title}</span>
                          <span className="text-white/50">({resultData.kad.hdGate.center} Merkezi)</span>
                        </div>
                        <span className="text-xs text-emerald-400 font-medium">{resultData.kad.hdGate.lineArchetype}</span>
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-2">
                        <div className="p-3 rounded-xl bg-black/40 border border-emerald-500/20">
                          <strong className="text-emerald-400 block mb-1">Ruhun Evrimsel Yolu:</strong>
                          <p className="text-mystic-text-muted leading-relaxed">{resultData.kad.hdGate.evolutionPath}</p>
                        </div>
                        <div className="p-3 rounded-xl bg-black/40 border border-amber-500/20">
                          <strong className="text-amber-400 block mb-1">Ruhsal Eylem Reçetesi (Dharma):</strong>
                          <p className="text-mystic-text-muted leading-relaxed">{resultData.kad.hdGate.actionableDharma}</p>
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                {/* 8th House: Boyut Geçişi & Dönüşüm Kapısı */}
                <div className="bg-mystic-surface/50 border border-white/10 rounded-3xl p-6 sm:p-8">
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-3">
                      <div className="p-3 rounded-2xl bg-amber-500/10 border border-amber-500/30 text-amber-400">
                        <Flame size={24} />
                      </div>
                      <div>
                        <div className="text-xs uppercase tracking-wider text-amber-400 font-bold">
                          8. Ev: Boyut Geçişi & Ruhun Dönüşüm Kapısı
                        </div>
                        <h3 className="text-xl sm:text-2xl font-bold text-white">
                          {resultData.eighthHouse.sign} Burcu (Yönetici: {resultData.eighthHouse.ruler})
                        </h3>
                      </div>
                    </div>
                    {!isMasterOrAdmin && (
                      <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/5 border border-white/10 text-mystic-text-muted text-xs font-semibold">
                        <Lock size={12} className="text-[#D4AF37]" />
                        <span>Kapsamlı Rapor</span>
                      </div>
                    )}
                  </div>

                  <p className={`text-sm text-mystic-text-muted leading-relaxed p-4 rounded-2xl bg-black/30 border border-white/5 ${!isMasterOrAdmin ? 'blur-sm select-none opacity-40' : ''}`}>
                    {resultData.eighthHouse.transformationGateway}
                  </p>
                </div>

                {!isMasterOrAdmin && renderLockedSectionNotice()}
              </div>
            )}

            {/* Disclaimer */}
            <div className="bg-[#D4AF37]/5 border border-[#D4AF37]/20 rounded-2xl p-4 flex gap-3 items-start mt-8">
              <AlertCircle size={18} className="text-[#D4AF37] shrink-0 mt-0.5" />
              <p className="text-xs text-mystic-text-muted leading-relaxed">
                Bu analiz; kadim Karmik Astroloji, Drakonik Ruh Haritası ve Human Design (Kapı, Merkez ve Enkarnasyon Çaprazı) kozmik hesaplamalarının hakiki bir sentezine dayanır. Amacı, bilinçaltı kök eğilimlerinizi aydınlatmak ve tekâmül sürecinizde size farkındalık kazandırmaktır. Kader kesin bir çizgi değil, özgür iradeniz ve yüksek bilincinizle şekillendirdiğiniz dinamik bir akıştır.
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Sabit Yıldız Derin Ezoterik Detay Modalı */}
      {selectedStarAlignment && (
        <div 
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in duration-200"
          onClick={() => setSelectedStarAlignment(null)}
        >
          <div 
            className="relative w-full max-w-xl bg-gradient-to-b from-[#12121a] via-[#0d0d14] to-black border border-[#D4AF37]/40 rounded-3xl p-6 sm:p-8 shadow-2xl space-y-5 max-h-[90vh] overflow-y-auto"
            onClick={e => e.stopPropagation()}
          >
            <button 
              onClick={() => setSelectedStarAlignment(null)}
              className="absolute top-5 right-5 p-2 rounded-full bg-white/10 text-white/70 hover:text-white hover:bg-white/20 transition-all cursor-pointer"
            >
              <X size={18} />
            </button>

            <div className="flex items-start gap-4 pb-4 border-b border-white/10">
              <div className="p-3.5 rounded-2xl bg-amber-500/15 border border-amber-500/30 text-[#D4AF37] shadow-inner">
                <Sparkles size={26} className="text-amber-300 animate-pulse" />
              </div>
              <div className="pr-8">
                <div className="flex flex-wrap items-center gap-2 mb-1">
                  <span className="px-2 py-0.5 rounded text-[10px] font-extrabold bg-indigo-500/20 text-indigo-200 border border-indigo-500/30">
                    {selectedStarAlignment.layer}
                  </span>
                  <span className="text-[11px] text-amber-300 font-semibold">
                    {selectedStarAlignment.orb}° Orb ile Kavuşum
                  </span>
                </div>
                <h3 className="text-xl sm:text-2xl font-bold text-white leading-snug">
                  {selectedStarAlignment.interpretation?.title || `${selectedStarAlignment.starName} & ${selectedStarAlignment.connectedPoint}`}
                </h3>
                <div className="text-xs text-mystic-text-muted mt-0.5">
                  {selectedStarAlignment.constellation} • {selectedStarAlignment.connectedPoint}
                </div>
              </div>
            </div>

            {selectedStarAlignment.interpretation ? (
              <div className="space-y-4 text-xs sm:text-sm relative">
                {!isMasterOrAdmin && (
                  <div className="absolute inset-0 z-20 flex flex-col items-center justify-center p-6 bg-black/75 backdrop-blur-md rounded-2xl text-center border border-amber-500/30 shadow-2xl">
                    <div className="text-[#D4AF37] mb-3"><Lock size={36} /></div>
                    <div className="text-white font-bold text-base mb-1.5">Sabit Yıldız & Kraliyet Açılımı Kilitli</div>
                    <p className="text-white/80 text-xs max-w-sm mb-5 leading-relaxed">
                      Bu sabit yıldız hizalanmasının derin ezoterik açılımı, kadersel sınavları ve ruhsal misyonu Kapsamlı Enkarnasyon & Ruh Dosyasına (Özel PDF) özeldir.
                    </p>
                    <button
                      onClick={() => {
                        setSelectedStarAlignment(null);
                        handlePurchaseReport();
                      }}
                      className="bg-gradient-to-r from-[#D4AF37] to-[#B8860B] hover:from-[#E5C158] hover:to-[#D4AF37] text-black font-bold py-2.5 px-6 rounded-xl text-xs transition-all cursor-pointer shadow-lg shadow-[#D4AF37]/25"
                    >
                      Raporu İndir (888 TL)
                    </button>
                  </div>
                )}
                <div className={`p-4 rounded-2xl bg-black/40 border border-indigo-500/20 space-y-1.5 shadow-sm ${!isMasterOrAdmin ? 'blur-sm select-none opacity-30' : ''}`}>
                  <div className="flex items-center gap-2 font-bold text-indigo-300 text-xs uppercase tracking-wider">
                    <span>🔮</span> Ezoterik Anlam & Kozmik Portal
                  </div>
                  <p className="text-white/85 leading-relaxed">
                    {selectedStarAlignment.interpretation.esotericMeaning}
                  </p>
                </div>

                <div className={`p-4 rounded-2xl bg-black/40 border border-cyan-500/20 space-y-1.5 shadow-sm ${!isMasterOrAdmin ? 'blur-sm select-none opacity-30' : ''}`}>
                  <div className="flex items-center gap-2 font-bold text-cyan-300 text-xs uppercase tracking-wider">
                    <span>🌍</span> Hayattaki Tezahürü & Karakteristik Etkisi
                  </div>
                  <p className="text-white/85 leading-relaxed">
                    {selectedStarAlignment.interpretation.lifeManifestation}
                  </p>
                </div>

                <div className={`p-4 rounded-2xl bg-black/40 border border-amber-500/20 space-y-1.5 shadow-sm ${!isMasterOrAdmin ? 'blur-sm select-none opacity-30' : ''}`}>
                  <div className="flex items-center gap-2 font-bold text-[#FFD700] text-xs uppercase tracking-wider">
                    <span>🧭</span> Ruhsal Görev & Kozmik Sınav
                  </div>
                  <p className="text-white/85 leading-relaxed">
                    {selectedStarAlignment.interpretation.spiritualMission}
                  </p>
                </div>
              </div>
            ) : (
              <div className="text-xs text-mystic-text-muted leading-relaxed">
                Bu sabit yıldız kavuşumu, ruhunuzun geçmiş enkarnasyonlardan taşıdığı kadim yetenekleri ve kadersel inisiyasyonu bu yaşam planına yansıtmaktadır.
              </div>
            )}

            <div className="pt-2 flex justify-end">
              <button
                onClick={() => setSelectedStarAlignment(null)}
                className="px-5 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-white font-semibold text-xs transition-all cursor-pointer"
              >
                Kapat
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Auth Prompt Modal */}
      <AuthPromptModal
        isOpen={showAuthModal}
        onClose={() => setShowAuthModal(false)}
        title="Giriş Yapın veya Kayıt Olun"
        description="Karmik analiz raporunuzu 888 TL karşılığında satın alıp doğrudan ekranınızdan anında indirmek ve 24 saat boyunca sınırsız erişmek için lütfen giriş yapın."
        redirectUrl={`/checkout/guest?type=incarnation&date=${dateStr}&time=${timeStr}&city=${encodeURIComponent(cityKey?.name || '')}&lat=${cityKey?.lat || ''}&lon=${cityKey?.lon || ''}&tz=${cityKey?.tz || ''}`}
      />

      {/* Premium Lock Modal */}
      {showLockModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm" onClick={() => setShowLockModal(false)}>
          <div 
            className="bg-[#111] border border-[#D4AF37]/30 rounded-2xl max-w-md w-full max-h-[90vh] overflow-y-auto p-6 text-center shadow-2xl relative animate-in fade-in zoom-in duration-300"
            onClick={e => e.stopPropagation()}
          >
            <div className="text-[#D4AF37] mx-auto mb-4 flex justify-center"><Lock size={48} /></div>
            <h3 className="text-xl font-bold text-white mb-2">Detaylı Karmik Analiz Kilitli</h3>
            <p className="text-mystic-text-muted text-sm mb-6 leading-relaxed">
              Geçmiş yaşam nedenleri, karmik borçlar, sabit yıldız ve kraliyet ezoterik açılımları Kapsamlı Enkarnasyon & Ruh Dosyasına (Özel PDF) özeldir. Satın alarak 24 saat boyunca kendiniz ve yakınlarınız için sınırsız erişebilirsiniz.
            </p>
            <div className="flex flex-col gap-3">
              <button 
                onClick={() => {
                  setShowLockModal(false);
                  handlePurchaseReport();
                }}
                className="w-full bg-gradient-to-r from-[#D4AF37] to-[#B8860B] hover:from-[#E5C158] hover:to-[#D4AF37] text-black font-bold py-3 px-4 rounded-xl transition-all cursor-pointer shadow-lg shadow-[#D4AF37]/20"
              >
                Raporu İndir (888 TL)
              </button>
              <button 
                onClick={() => setShowLockModal(false)}
                className="w-full bg-white/5 hover:bg-white/10 text-white font-semibold py-3 px-4 rounded-xl transition-all cursor-pointer"
              >
                Kapat
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

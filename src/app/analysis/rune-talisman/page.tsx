"use client";

import React, { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import {
  Gem,
  Sparkles,
  Lock,
  Loader2,
  Download,
  MapPin,
  Compass,
  Shield,
  Layers,
  PenTool,
  FileText,
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useAnalysisAccess } from '@/hooks/useAnalysisAccess';
import { apiFetch } from '@/lib/apiClient';
import AuthPromptModal from '@/components/AuthPromptModal';
import AnalysisBackButton from '@/components/ui/AnalysisBackButton';
import { ASTRO_CITIES, AstroCity } from '@/features/astrology/engine/AstrologyConstants';
import type {
  RuneTalismanResult,
  RuneItemDetail,
} from '@/features/astrology/engine/RuneTalismanEngine';
import {
  ALL_ELDER_FUTHARK,
  INTENTION_CONFIG,
  buildFusedBindruneSegments,
  type RuneIntentionType,
} from '@/features/astrology/engine/BindruneGeometry';
import { downloadRuneTalismanPDF } from '@/utils/runeTalismanPdfGenerator';

const INTENTION_OPTIONS: { id: RuneIntentionType; label: string }[] = [
  { id: 'abundance', label: 'Bolluk, Rızık & Maddi Akış' },
  { id: 'protection', label: 'Psişik Kalkan & Aura Korunması' },
  { id: 'love_harmony', label: 'Kalp Uyumu & Muhabbet' },
  { id: 'wisdom_clarity', label: 'Sezgi, İlim & Berraklık' },
  { id: 'healing_vitality', label: 'Yaşam Gücü & Şifa' },
  { id: 'victory_career', label: 'Zafer & Kariyer Yükselişi' },
];

export default function RuneTalismanPage() {
  const router = useRouter();
  const { user, role, isLoading: authLoading, birthProfile } = useAuth();
  const { isUnlocked, loading: accessLoading } = useAnalysisAccess('rune-talisman');
  const isAdmin = role === 'admin';

  const [fullName, setFullName] = useState('');
  const [showAdminLab, setShowAdminLab] = useState(false);
  const [labRootId, setLabRootId] = useState<number>(6); // Kenaz
  const [labSolarId, setLabSolarId] = useState<number>(18); // Berkano
  const [labShowColors, setLabShowColors] = useState<boolean>(true);
  const [birthDate, setBirthDate] = useState('');
  const [birthTime, setBirthTime] = useState('12:00');
  const [birthCity, setBirthCity] = useState<AstroCity>(ASTRO_CITIES[0]);
  const [cityQuery, setCityQuery] = useState(ASTRO_CITIES[0].name);
  const [showCities, setShowCities] = useState(false);
  const [intention, setIntention] = useState<RuneIntentionType>('abundance');

  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<RuneTalismanResult | null>(null);
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [pendingCheckoutUrl, setPendingCheckoutUrl] = useState('/checkout/guest?type=rune-talisman');
  const [showLayerColors, setShowLayerColors] = useState(false);

  const handleUnlockClick = () => {
    const targetUrl = '/checkout/guest?type=rune-talisman';
    if (!user) {
      setPendingCheckoutUrl(targetUrl);
      setShowAuthModal(true);
      return;
    }
    router.push(targetUrl);
  };

  const LAYER_PALETTE = ['#F43F5E', '#F59E0B', '#38BDF8'] as const;

  const profileAppliedRef = useRef(false);
  useEffect(() => {
    if (!birthProfile || profileAppliedRef.current) return;
    if (birthProfile.fullName) setFullName(birthProfile.fullName);
    if (birthProfile.birthDate) setBirthDate(birthProfile.birthDate);
    if (birthProfile.birthTime) setBirthTime(birthProfile.birthTime);
    if (birthProfile.birthCity && typeof birthProfile.birthCity.lat === 'number') {
      const c: AstroCity = {
        name: birthProfile.birthCity.name,
        country: birthProfile.birthCity.country || 'TR',
        lat: birthProfile.birthCity.lat,
        lon: birthProfile.birthCity.lon,
        tz: birthProfile.birthCity.tz || 'Europe/Istanbul',
      };
      setBirthCity(c);
      setCityQuery(c.name);
    }
    profileAppliedRef.current = true;
  }, [birthProfile]);

  const filterCities = (q: string) => {
    const clean = q.trim().toLocaleLowerCase('tr-TR');
    if (!clean) return ASTRO_CITIES.slice(0, 10);
    return ASTRO_CITIES.filter((c) => c.name.toLocaleLowerCase('tr-TR').includes(clean)).slice(0, 10);
  };

  const handleAnalyze = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      setShowAuthModal(true);
      return;
    }
    if (!fullName.trim() || !birthDate) {
      setError('Lütfen Ad Soyad ve Doğum Tarihi bilgilerinizi girin.');
      return;
    }
    setError(null);
    setIsLoading(true);
    try {
      const res = await apiFetch<RuneTalismanResult>('/api/astrology/rune-talisman', {
        method: 'POST',
        body: JSON.stringify({ fullName, birthDate, birthTime, birthCity, intention }),
      });
      setResult(res);
    } catch (err: any) {
      setError(err?.message || 'Rune analizi hesaplanırken bir hata oluştu.');
    } finally {
      setIsLoading(false);
    }
  };

  const renderRuneCard = (badge: string, r: RuneItemDetail, showFull: boolean) => (
    <div className="bg-mystic-surface/50 backdrop-blur-md rounded-3xl p-6 border border-emerald-500/30 shadow-xl">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-2xl bg-emerald-500/15 border border-emerald-400/50 flex items-center justify-center text-3xl font-bold text-emerald-300 shrink-0">
            {r.symbol}
          </div>
          <div>
            <span className="text-[10px] font-extrabold uppercase tracking-widest text-emerald-400">
              {badge}
            </span>
            <h3 className="text-xl font-extrabold text-white">{r.name}</h3>
            <p className="text-xs text-mystic-text-muted">{r.aettName}</p>
          </div>
        </div>
        <div className="flex flex-wrap gap-1.5 text-[11px]">
          <span className="px-2.5 py-1 rounded-lg bg-white/5 border border-white/10 text-mystic-accent">
            Element: {r.element}
          </span>
          <span className="px-2.5 py-1 rounded-lg bg-white/5 border border-white/10 text-white">
            Taş: {r.stone}
          </span>
          {r.tarot && (
            <span className="px-2.5 py-1 rounded-lg bg-amber-500/10 border border-amber-400/25 text-amber-200">
              Büyük Arkana: {r.tarot}
            </span>
          )}
        </div>
      </div>

      {r.astrology && (
        <div className="text-[11px] text-emerald-300/90 font-medium px-3 py-1.5 rounded-lg bg-emerald-500/10 border border-emerald-500/20 mb-3">
          🪐 {r.astrology}
        </div>
      )}

      <p className="text-xs md:text-sm text-mystic-text leading-relaxed p-3.5 rounded-xl bg-white/[0.03] border border-white/10 mb-3">
        {r.meaning}
      </p>

      {showFull && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
          {r.usage && (
            <div className="p-3.5 rounded-xl bg-emerald-500/5 border border-emerald-500/20">
              <strong className="text-emerald-400 block mb-1 uppercase tracking-wider text-[11px]">
                ✦ Şifa &amp; Kullanım Alanı
              </strong>
              <p className="text-mystic-text leading-relaxed">{r.usage}</p>
            </div>
          )}
          {r.ritual && (
            <div className="p-3.5 rounded-xl bg-mystic-primary/5 border border-mystic-primary/20">
              <strong className="text-mystic-accent block mb-1 uppercase tracking-wider text-[11px]">
                ✦ Kadim Rehberlik &amp; Bitki ({r.plant})
              </strong>
              <p className="text-mystic-text leading-relaxed">{r.ritual}</p>
            </div>
          )}
        </div>
      )}
    </div>
  );

  if (authLoading || accessLoading) {
    return (
      <div className="min-h-screen bg-mystic-dark flex items-center justify-center pt-24">
        <Loader2 className="animate-spin text-mystic-primary" size={32} />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-mystic-dark text-mystic-text pt-28 pb-20 px-4 relative overflow-hidden">
      <div className="max-w-5xl mx-auto relative z-10">
        <AnalysisBackButton
          hasActiveResult={Boolean(result)}
          onResetResult={result ? () => setResult(null) : undefined}
        />

        <div className="text-center mb-10">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-400/30 text-emerald-300 text-xs font-bold uppercase tracking-wider mb-3">
            <Gem size={13} /> 24 Elder Futhark &amp; Kişisel Bindrune Mührü
          </div>
          <h1 className="text-3xl md:text-4xl font-extrabold text-white tracking-tight">
            Kişisel Rune &amp; Tılsım (Bindrune) Analizi
          </h1>
          <p className="text-mystic-text-muted text-sm md:text-base max-w-2xl mx-auto mt-2 leading-relaxed">
            Doğum anınızdaki Güneş, Ay ve Yükselen boylamlarınıza karşılık gelen Elder Futhark rünlerinizi, 3 Aett dengenizi ve 6 niyet alanına özel birleşik Bindrune mühürlerinizi keşfedin.
          </p>
        </div>

        {!isUnlocked ? (
          <div className="space-y-7">
            <div className="bg-mystic-surface/50 backdrop-blur-md border border-emerald-500/35 rounded-3xl p-6 md:p-9 shadow-2xl space-y-6">
              <div className="border-b border-white/10 pb-4">
                <span className="text-[11px] font-black uppercase tracking-wider text-emerald-300 flex items-center gap-1.5">
                  <Sparkles size={14} /> ANALİZ İÇERİĞİ &amp; KADİM KUZEY METODOLOJİSİ REHBERİ
                </span>
                <h2 className="text-xl md:text-2xl font-extrabold text-white mt-1">
                  Bu Analizin İçinde Neler Sunuluyor?
                </h2>
                <p className="text-xs md:text-sm text-mystic-text-muted mt-1.5 leading-relaxed">
                  24 Elder Futhark rün çarkının <strong className="text-white">15° ekliptik Güneş, Yükselen ve Ay boylamlarıyla</strong> hassas eşleşmesinden kişisel rün üçlünüz ve kadim ortak-gövde ligatür yasasına göre birleştirilmiş Bindrune mühürleriniz üretilir:
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="p-5 rounded-2xl bg-white/[0.03] border border-amber-400/25 space-y-2">
                  <div className="inline-flex items-center gap-2 text-xs font-extrabold text-amber-300">
                    <Compass size={16} /> 1. Öz Güneş (Doğum) Runeniz
                  </div>
                  <p className="text-xs md:text-sm text-mystic-text-muted leading-relaxed">
                    Doğduğunuz andaki Güneş boylamınızın 15° Kuzey rün menziline göre ana yaşam enerjinizi, doğal taş ve şifalı bitki rezonansınızı, mitolojik kökeninizi ve Büyük Arkana karşılığınızı çözümler.
                  </p>
                </div>

                <div className="p-5 rounded-2xl bg-white/[0.03] border border-emerald-400/25 space-y-2">
                  <div className="inline-flex items-center gap-2 text-xs font-extrabold text-emerald-300">
                    <Shield size={16} /> 2. Yükselen (Saat) &amp; Ruhsal Ay Runeleriniz
                  </div>
                  <p className="text-xs md:text-sm text-mystic-text-muted leading-relaxed">
                    Doğum saatiniz ve şehrinize göre dünyaya açılan dış aura kalkanınızı (Yükselen Runesi) ve bilinçaltı sezgi hafızanızı yöneten içsel rününüzü (Ay Runesi) bütünsel olarak yorumlar.
                  </p>
                </div>

                <div className="p-5 rounded-2xl bg-white/[0.03] border border-teal-400/25 space-y-2">
                  <div className="inline-flex items-center gap-2 text-xs font-extrabold text-teal-300">
                    <Layers size={16} /> 3. Üç Aett (Freyja • Heimdall • Tyr) Frekans Dengesi
                  </div>
                  <p className="text-xs md:text-sm text-mystic-text-muted leading-relaxed">
                    Haritanızdaki rün dağılımının Yaratım &amp; Bereket (1. Aett), Sınav &amp; Dönüşüm (2. Aett) ve İrade &amp; Ruhsal Üstatlık (3. Aett) aileleri arasındaki oranını ve baskın tekamül ekseninizi gösterir.
                  </p>
                </div>

                <div className="p-5 rounded-2xl bg-white/[0.03] border border-pink-400/25 space-y-2">
                  <div className="inline-flex items-center gap-2 text-xs font-extrabold text-pink-300">
                    <Gem size={16} /> 4. 6 Niyet Alanına Özel Vektörel Bindrune Mühürleri
                  </div>
                  <p className="text-xs md:text-sm text-mystic-text-muted leading-relaxed">
                    <strong className="text-white">Bolluk &amp; Rızık, Psişik Kalkan, Kalp Uyumu, Sezgi &amp; İlim, Yaşam Gücü &amp; Şifa, Zafer &amp; Kariyer</strong> olmak üzere 6 niyetin tamamı için ortak-gövde ligatür yasasıyla kişisel vektörel Bindrune çiziminizi üretir; tek tıkla renkli katman ayrımını gösterir.
                  </p>
                </div>

                <div className="p-5 rounded-2xl bg-white/[0.03] border border-indigo-400/25 space-y-2">
                  <div className="inline-flex items-center gap-2 text-xs font-extrabold text-indigo-300">
                    <PenTool size={16} /> 5. Bilinç Frekansına Göre Çizim Yönü &amp; Aktivasyon Yasaları
                  </div>
                  <p className="text-xs md:text-sm text-mystic-text-muted leading-relaxed">
                    Mührünüzü kağıt, ahşap veya doğal taş üzerine işlerken bilincinize uygun çizim yönünü (Kökten Taça Yükseliş vs. Kozmik İndirme), 1636 Bureus kalınlık hiyerarşisini, çembersiz açık çizim kuralını ve nefes aktivasyonunu öğretir.
                  </p>
                </div>

                <div className="p-5 rounded-2xl bg-white/[0.03] border border-mystic-primary/30 space-y-2">
                  <div className="inline-flex items-center gap-2 text-xs font-extrabold text-mystic-accent">
                    <FileText size={16} /> 6. Tüm 6 Mühürlü Türkçe PDF Raporu &amp; 24 Saat Sınırsız Erişim
                  </div>
                  <p className="text-xs md:text-sm text-mystic-text-muted leading-relaxed">
                    İndireceğiniz Türkçe PDF raporunda 3 kişisel doğum rününüz ve 6 niyet Bindrune mührünüzün tamamı vektörel çizimleriyle yer alır. 24 saat boyunca yakınlarınız için de sınırsız sorgulama yapabilirsiniz.
                  </p>
                </div>
              </div>

              <div className="rounded-2xl bg-gradient-to-r from-emerald-500/15 via-mystic-primary/15 to-emerald-500/15 border border-mystic-primary/40 p-6 flex flex-col md:flex-row items-center justify-between gap-5">
                <div className="text-center md:text-left space-y-1">
                  <div className="text-[11px] font-extrabold uppercase tracking-wider text-emerald-300">
                    Tek Seferlik Alım • Otomatik Yenilenmez • Web + Mobil Ortak Erişim
                  </div>
                  <div className="text-2xl sm:text-3xl font-black text-white">
                    333 TL{' '}
                    <span className="text-xs sm:text-sm font-semibold text-mystic-text-muted">
                      / 24 Saat Kendiniz &amp; Yakınlarınız İçin Sınırsız Sorgulama + PDF
                    </span>
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 w-full md:w-auto">
                  <button
                    type="button"
                    onClick={handleUnlockClick}
                    className="px-7 py-4 rounded-2xl bg-gradient-to-r from-mystic-primary to-emerald-400 hover:brightness-110 text-black font-extrabold text-sm shadow-lg cursor-pointer inline-flex items-center justify-center gap-2"
                  >
                    <Lock size={16} />
                    <span>Analizi &amp; 6 Bindrune Mührünü Aç (333 TL)</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => router.push('/membership')}
                    className="px-4 py-4 rounded-2xl bg-white/5 hover:bg-white/10 border border-white/15 text-xs font-bold text-amber-200 cursor-pointer text-center"
                  >
                    👑 Usta Üyelikle Ücretsiz Aç
                  </button>
                </div>
              </div>
            </div>
          </div>
        ) : !result ? (
          <form onSubmit={handleAnalyze} className="bg-mystic-surface/40 backdrop-blur-md rounded-3xl p-6 md:p-8 border border-mystic-surface-light space-y-5 max-w-2xl mx-auto">
            <div>
              <label className="block text-xs font-bold text-mystic-text-muted mb-1.5">Ad Soyad</label>
              <input
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Örn: Hakan Yıldız"
                className="w-full bg-mystic-dark/70 border border-white/10 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-emerald-400"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-bold text-mystic-text-muted mb-1.5">Doğum Tarihi</label>
                <input
                  type="date"
                  required
                  value={birthDate}
                  onChange={(e) => setBirthDate(e.target.value)}
                  className="w-full bg-mystic-dark/70 border border-white/10 rounded-xl px-3 py-2.5 text-sm text-white focus:outline-none focus:border-emerald-400 [color-scheme:dark]"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-mystic-text-muted mb-1.5">Doğum Saati</label>
                <input
                  type="time"
                  value={birthTime}
                  onChange={(e) => setBirthTime(e.target.value)}
                  className="w-full bg-mystic-dark/70 border border-white/10 rounded-xl px-3 py-2.5 text-sm text-white focus:outline-none focus:border-emerald-400 [color-scheme:dark]"
                />
              </div>
              <div className="relative">
                <label className="block text-xs font-bold text-mystic-text-muted mb-1.5">Doğum Şehri</label>
                <div className="relative">
                  <MapPin size={14} className="absolute left-3 top-3 text-emerald-400" />
                  <input
                    type="text"
                    value={cityQuery}
                    onFocus={() => setShowCities(true)}
                    onChange={(e) => {
                      setCityQuery(e.target.value);
                      setShowCities(true);
                    }}
                    className="w-full bg-mystic-dark/70 border border-white/10 rounded-xl pl-8 pr-3 py-2.5 text-sm text-white focus:outline-none focus:border-emerald-400"
                  />
                </div>
                {showCities && (
                  <div className="absolute z-30 w-full mt-1 bg-mystic-dark border border-emerald-400/40 rounded-xl max-h-44 overflow-y-auto shadow-xl">
                    {filterCities(cityQuery).map((c) => (
                      <button
                        key={`${c.name}-${c.lat}`}
                        type="button"
                        onClick={() => {
                          setBirthCity(c);
                          setCityQuery(c.name);
                          setShowCities(false);
                        }}
                        className="w-full text-left px-3 py-2 text-xs text-white hover:bg-emerald-500/20 border-b border-white/5 last:border-0"
                      >
                        {c.name}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {error && (
              <div className="p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={isLoading}
              className="w-full py-3.5 rounded-xl bg-gradient-to-r from-emerald-500 to-mystic-primary text-black font-extrabold text-sm flex items-center justify-center gap-2 cursor-pointer"
            >
              {isLoading ? <Loader2 size={18} className="animate-spin" /> : <Sparkles size={18} />}
              {isLoading ? 'Elder Futhark & Bindrune Çiziliyor...' : 'Kişisel Rune & Tılsımımı Hesapla'}
            </button>
          </form>
        ) : (
          <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => setResult(null)}
                className="px-4 py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/15 text-xs font-bold text-white/80 cursor-pointer"
              >
                ← Farklı Doğum Bilgisi Hesapla
              </button>
              {result.isUnlocked && (
                <button
                  type="button"
                  onClick={() => downloadRuneTalismanPDF(result)}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-mystic-primary text-black font-extrabold text-xs cursor-pointer"
                >
                  <Download size={15} /> 6 Bindrune &amp; Tam PDF Raporu İndir
                </button>
              )}
            </div>

            {/* Dynamic SVG Bindrune Seal with Instant 6-Intention Switcher (Unlocked Only) */}
            {(() => {
              const activeSeal =
                result.allBindrunes?.find((b) => b.intention === intention) || result.bindrune;
              if (!result.isUnlocked || !activeSeal) return null;
              return (
                <div className="bg-mystic-surface/60 backdrop-blur-md rounded-3xl p-6 md:p-8 border border-mystic-primary/50 shadow-2xl space-y-6">
                  <div>
                    <span className="block text-[11px] font-extrabold uppercase tracking-wider text-mystic-primary mb-2.5">
                      ✦ Kişisel Bindrune (Bağlı Tılsım) Niyet Odağını Seçin (6 Kişisel Mührünüz Hazır)
                    </span>
                    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2">
                      {INTENTION_OPTIONS.map((opt) => (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => setIntention(opt.id)}
                          className={`py-2.5 px-3 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                            activeSeal.intention === opt.id
                              ? 'bg-emerald-500/20 border-emerald-400 text-emerald-300 shadow-md'
                              : 'bg-white/[0.03] border-white/10 text-mystic-text-muted hover:text-white'
                          }`}
                        >
                          {opt.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-center">
                    <div className="flex flex-col items-center">
                      <div className="w-52 h-52 rounded-full bg-mystic-dark border border-mystic-primary/35 shadow-[0_0_35px_rgba(212,175,55,0.16)] flex items-center justify-center p-4">
                        <svg viewBox="0 0 200 200" className="w-full h-full">
                          {activeSeal.segments.map((seg, idx) => {
                            const owners = seg.owners && seg.owners.length > 0 ? seg.owners : [1];
                            const isShared = owners.length > 1;
                            const tierWidth =
                              seg.weightTier === 'stafr'
                                ? 4.8
                                : seg.weightTier === 'dominant'
                                ? 3.6
                                : 2.35;
                            const primaryColor = showLayerColors
                              ? LAYER_PALETTE[owners[0] % 3]
                              : seg.weightTier === 'stafr'
                              ? '#FEF08A'
                              : '#FDE68A';
                            const secondaryColor =
                              showLayerColors && isShared
                                ? LAYER_PALETTE[owners[1] % 3]
                                : primaryColor;
                            return (
                              <g key={idx}>
                                {showLayerColors && isShared && (
                                  <line
                                    x1={seg.x1}
                                    y1={seg.y1}
                                    x2={seg.x2}
                                    y2={seg.y2}
                                    stroke={primaryColor}
                                    strokeWidth={6.8}
                                    strokeOpacity={0.55}
                                    strokeLinecap="round"
                                  />
                                )}
                                <line
                                  x1={seg.x1}
                                  y1={seg.y1}
                                  x2={seg.x2}
                                  y2={seg.y2}
                                  stroke={showLayerColors && isShared ? secondaryColor : primaryColor}
                                  strokeWidth={showLayerColors && isShared ? 3.2 : tierWidth}
                                  strokeOpacity={!showLayerColors && seg.weightTier === 'kvistr' ? 0.88 : 1}
                                  strokeDasharray={showLayerColors && isShared ? '5 3' : undefined}
                                  strokeLinecap="round"
                                />
                              </g>
                            );
                          })}
                        </svg>
                      </div>
                      <button
                        type="button"
                        onClick={() => setShowLayerColors((prev) => !prev)}
                        className="mt-3 px-3 py-1.5 rounded-full bg-white/5 hover:bg-white/10 border border-[#D4AF37]/40 text-[11px] font-bold text-[#FDE68A] transition cursor-pointer"
                      >
                        {showLayerColors ? '✦ Saf Altın Mühür Görünümü' : '🎨 Birleşim Hatlarını Renkli Göster'}
                      </button>
                      {showLayerColors && (
                        <div className="mt-2 flex flex-wrap justify-center gap-2 text-[10px] font-bold">
                          <span className="text-rose-400">● {activeSeal.formulaNames[0]}</span>
                          <span className="text-amber-400">● {activeSeal.formulaNames[1]}</span>
                          <span className="text-sky-400">● {activeSeal.formulaNames[2]}</span>
                          <span className="text-white/75">(Çift renkli hat = Ortak Kenar)</span>
                        </div>
                      )}
                      <div className="mt-3 text-center">
                        <div className="inline-flex items-center justify-center gap-2">
                          {activeSeal.formulaSymbols.map((sym, sIdx) => (
                            <React.Fragment key={sIdx}>
                              {sIdx > 0 && (
                                <span className="text-emerald-400 text-xs font-extrabold select-none">
                                  •
                                </span>
                              )}
                              <span className="px-2.5 py-0.5 rounded-lg bg-white/[0.04] border border-mystic-primary/35 text-lg text-mystic-accent font-bold">
                                {sym}
                              </span>
                            </React.Fragment>
                          ))}
                        </div>
                        <div className="text-xs font-semibold text-white/90 mt-1.5">
                          {activeSeal.formulaNames.join(' • ')}
                        </div>
                        <div className="text-[10.5px] text-emerald-300/80 mt-0.5">
                          Merkez Denge &amp; Ortak Gövde
                        </div>
                        <div className="text-[10px] text-amber-200/75 mt-1">
                          (Kağıda yalnızca merkezdeki sembol çizilir • Çember çizilmez)
                        </div>
                      </div>
                    </div>

                    <div className="md:col-span-2 space-y-3">
                      <span className="text-[10px] font-extrabold uppercase tracking-widest text-emerald-400">
                        Kişisel Vektörel Bindrune Mührünüz • {activeSeal.intentionLabel}
                      </span>
                      <h2 className="text-xl md:text-2xl font-extrabold text-white">
                        {activeSeal.title}
                      </h2>
                      <p className="text-xs md:text-sm text-mystic-text leading-relaxed">
                        {activeSeal.consecrationGuide.replace(/\*\*/g, '')}
                      </p>
                      {activeSeal.jointFlowSteps && (
                        <div className="p-4 rounded-2xl bg-white/[0.04] border border-white/10 text-xs space-y-1.5">
                          <strong className="text-amber-300 uppercase tracking-wider block text-[11px] mb-1">
                            ✦ Merkez Denge &amp; Ortak-Gövde Birleşim Yapısı
                          </strong>
                          {activeSeal.jointFlowSteps.map((step, sIdx) => (
                            <p key={sIdx} className="text-white/85 leading-relaxed">
                              {step}
                            </p>
                          ))}
                        </div>
                      )}

                      <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/25 text-xs">
                        <strong className="text-emerald-300 block mb-1">Uygulama &amp; Taşıma Rehberi:</strong>
                        <span className="text-mystic-text">{activeSeal.carryingAdvice}</span>
                      </div>

                      {activeSeal.drawingDoctrine && (
                        <div className="p-4 rounded-2xl bg-amber-500/10 border border-[#D4AF37]/35 text-xs space-y-2">
                          <strong className="text-[#D4AF37] uppercase tracking-wider block text-[11px]">
                            ⚖️ {activeSeal.drawingDoctrine.heading}
                          </strong>
                          <p className="text-white/85 leading-relaxed">
                            {activeSeal.drawingDoctrine.rootToCrownRule}
                          </p>
                          <p className="text-white/80 leading-relaxed">
                            {activeSeal.drawingDoctrine.crownToRootMasterRule}
                          </p>
                          <p className="text-amber-200/95 leading-relaxed pt-1 border-t border-[#D4AF37]/20 font-medium">
                            ⚠️ {activeSeal.drawingDoctrine.egoInertWarning}
                          </p>
                          {activeSeal.drawingDoctrine.thicknessHierarchyRule && (
                            <p className="text-emerald-200/90 leading-relaxed pt-1 border-t border-[#D4AF37]/20">
                              ✒️ {activeSeal.drawingDoctrine.thicknessHierarchyRule}
                            </p>
                          )}
                          {activeSeal.drawingDoctrine.openFieldNoCircleRule && (
                            <p className="text-sky-200/90 leading-relaxed pt-1 border-t border-[#D4AF37]/20">
                              ◯ {activeSeal.drawingDoctrine.openFieldNoCircleRule}
                            </p>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              );
            })()}

            {renderRuneCard('1. Öz Güneş (Doğum) Runeniz', result.birthSolarRune, Boolean(result.isUnlocked))}

            {result.isUnlocked ? (
              <>
                {result.ascendantHourRune &&
                  renderRuneCard('2. Yükselen (Saat & Dış Aura) Runeniz', result.ascendantHourRune, true)}
                {result.soulLunarRune &&
                  renderRuneCard('3. Ruhsal Ay (İç Sezgi) Runeniz', result.soulLunarRune, true)}

                {result.aettBalance && (
                  <div className="bg-mystic-surface/50 rounded-3xl p-6 border border-white/10 space-y-4">
                    <div>
                      <h3 className="text-lg font-extrabold text-mystic-accent">
                        3 Rune Ailesi (Sekizli Tekâmül Kuşağı / Aett) Dağılımınız
                      </h3>
                      <p className="text-xs text-mystic-text-muted mt-1 leading-relaxed">
                        Kadim İskandinav yazıtlarında 24 Rune, 8’erli 3 tekâmül ailesine (<em>Aett</em> = Sekizli Soy/Hane) ayrılır: Fiziksel yaratılış ve rızık (1. Aile), sınavlarla güçlenme (2. Aile) ve ruhsal ustalık (3. Aile).
                      </p>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-center">
                      <div className="p-3.5 rounded-xl bg-white/[0.03] border border-white/10">
                        <div className="text-xs font-bold text-white">1. Madde &amp; Bereket Ailesi</div>
                        <div className="text-[10px] text-mystic-text-muted mb-1">Freya Aett • 1–8. Runeler</div>
                        <div className="text-xl font-extrabold text-emerald-400">%{result.aettBalance.freyaPercent}</div>
                      </div>
                      <div className="p-3.5 rounded-xl bg-white/[0.03] border border-white/10">
                        <div className="text-xs font-bold text-white">2. Sınav &amp; Dönüşüm Ailesi</div>
                        <div className="text-[10px] text-mystic-text-muted mb-1">Heimdall Aett • 9–16. Runeler</div>
                        <div className="text-xl font-extrabold text-amber-400">%{result.aettBalance.heimdallPercent}</div>
                      </div>
                      <div className="p-3.5 rounded-xl bg-white/[0.03] border border-white/10">
                        <div className="text-xs font-bold text-white">3. Bilgelik &amp; Ustalık Ailesi</div>
                        <div className="text-[10px] text-mystic-text-muted mb-1">Tyr Aett • 17–24. Runeler</div>
                        <div className="text-xl font-extrabold text-sky-400">%{result.aettBalance.tyrPercent}</div>
                      </div>
                    </div>
                    <p className="text-xs md:text-sm text-mystic-text leading-relaxed">
                      <strong className="text-white">{result.aettBalance.dominantAettTitle}: </strong>
                      {result.aettBalance.dominantAettSummary}
                    </p>
                  </div>
                )}
              </>
            ) : (
              <div className="rounded-3xl bg-gradient-to-br from-mystic-surface/80 to-emerald-500/10 border border-mystic-primary/40 p-7 text-center shadow-2xl">
                <Lock className="text-mystic-accent mx-auto mb-3" size={28} />
                <h3 className="text-xl font-extrabold text-white mb-2">
                  Kişisel Bindrune Çiziminiz, Yükselen/Ay Runeleriniz &amp; 3 Aett Analiziniz Kilitli
                </h3>
                <p className="text-xs md:text-sm text-mystic-text-muted max-w-xl mx-auto mb-5 leading-relaxed">
                  24 saat boyunca sınırsız erişimle 6 farklı niyet odağı için kişisel birleşik Bindrune tılsım çizimlerinizi oluşturabilir ve vektörel PDF olarak indirebilirsiniz.
                </p>
                <button
                  type="button"
                  onClick={() => router.push('/checkout/guest?type=rune-talisman')}
                  className="inline-flex items-center gap-2 px-7 py-3.5 rounded-xl bg-gradient-to-r from-mystic-primary to-emerald-400 text-black font-extrabold text-sm cursor-pointer"
                >
                  <Sparkles size={16} />
                  Bindrune &amp; Tam Analizi Aç (333 TL • 24 Saat Sınırsız Erişim)
                </button>
              </div>
            )}
          </div>
        )}

        {/* ADMIN-ONLY QUICK BINDRUNE PREVIEW & COMBINATION LABORATORY */}
        {isAdmin && (
          <div className="mt-10 rounded-3xl border border-amber-400/35 bg-mystic-surface/60 backdrop-blur-md p-5 md:p-7 shadow-2xl">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <span className="text-[10px] font-extrabold uppercase tracking-widest text-amber-300">
                  🔒 Yalnızca Yöneticiye Görünür (Normal Kullanıcılara Kapalı)
                </span>
                <h3 className="text-base md:text-lg font-extrabold text-white">
                  🔬 Admin Bindrune Hızlı Kombinasyon Önizleme Laboratuvarı
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowAdminLab((p) => !p)}
                className="px-4 py-2 rounded-xl bg-amber-400/15 hover:bg-amber-400/25 border border-amber-400/40 text-xs font-extrabold text-amber-200 cursor-pointer"
              >
                {showAdminLab ? 'Laboratuvarı Gizle' : '24×24×6 Kombinasyonları Hızlı İncele'}
              </button>
            </div>

            {showAdminLab && (
              <div className="mt-5 space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-mystic-text-muted">
                  <span>
                    Doğum tarihi girmeden istediğiniz <strong>Kök/Aura Rünü</strong> ve <strong>Öz Güneş Rünü</strong> ikilisini seçerek 6 niyet mührünü aynı anda inceleyebilirsiniz.
                  </span>
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        const rA = Math.floor(Math.random() * 24) + 1;
                        const rB = Math.floor(Math.random() * 24) + 1;
                        setLabRootId(rA);
                        setLabSolarId(rB);
                      }}
                      className="px-3.5 py-1.5 rounded-lg bg-emerald-500/20 hover:bg-emerald-500/30 border border-emerald-400/40 text-emerald-200 font-bold cursor-pointer"
                    >
                      🎲 Rastgele İkili Getir
                    </button>
                    <button
                      type="button"
                      onClick={() => setLabShowColors((p) => !p)}
                      className="px-3.5 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 border border-amber-400/40 text-amber-200 font-bold cursor-pointer"
                    >
                      {labShowColors ? '✦ Saf Altın Görünüm' : '🎨 Renkli Katman Görünümü'}
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="p-3.5 rounded-2xl bg-black/30 border border-white/10">
                    <div className="text-[11px] font-extrabold text-rose-300 mb-2">
                      1. Kök / Yükselen-Ay Rünü Seçin:
                    </div>
                    <div className="grid grid-cols-4 sm:grid-cols-6 gap-1.5">
                      {ALL_ELDER_FUTHARK.map((r) => (
                        <button
                          key={`root-${r.id}`}
                          type="button"
                          onClick={() => setLabRootId(r.id)}
                          className={`px-2 py-1.5 rounded-lg text-[11px] font-bold border transition cursor-pointer ${
                            labRootId === r.id
                              ? 'bg-rose-500/25 border-rose-400 text-white'
                              : 'bg-white/[0.03] border-white/10 text-white/70 hover:text-white'
                          }`}
                        >
                          <span className="text-sm mr-1 text-amber-200">{r.symbol}</span>
                          {r.name}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="p-3.5 rounded-2xl bg-black/30 border border-white/10">
                    <div className="text-[11px] font-extrabold text-amber-300 mb-2">
                      2. Öz Güneş (Merkez) Rünü Seçin:
                    </div>
                    <div className="grid grid-cols-4 sm:grid-cols-6 gap-1.5">
                      {ALL_ELDER_FUTHARK.map((r) => (
                        <button
                          key={`solar-${r.id}`}
                          type="button"
                          onClick={() => setLabSolarId(r.id)}
                          className={`px-2 py-1.5 rounded-lg text-[11px] font-bold border transition cursor-pointer ${
                            labSolarId === r.id
                              ? 'bg-amber-500/25 border-amber-400 text-white'
                              : 'bg-white/[0.03] border-white/10 text-white/70 hover:text-white'
                          }`}
                        >
                          <span className="text-sm mr-1 text-amber-200">{r.symbol}</span>
                          {r.name}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
                  {INTENTION_OPTIONS.map((opt) => {
                    const catId = INTENTION_CONFIG[opt.id].catalystRuneId;
                    const rootR = ALL_ELDER_FUTHARK.find((x) => x.id === labRootId) || ALL_ELDER_FUTHARK[0];
                    const solarR = ALL_ELDER_FUTHARK.find((x) => x.id === labSolarId) || ALL_ELDER_FUTHARK[0];
                    const catR = ALL_ELDER_FUTHARK.find((x) => x.id === catId) || ALL_ELDER_FUTHARK[0];
                    const { segments } = buildFusedBindruneSegments(rootR.id, solarR.id, catR.id);
                    const sharedEdges = segments.filter((s) => (s.owners?.length || 0) > 1).length;
                    return (
                      <div
                        key={opt.id}
                        className="p-3 rounded-2xl bg-mystic-dark/90 border border-white/10 flex flex-col items-center text-center"
                      >
                        <span className="text-[10px] font-extrabold text-emerald-300 line-clamp-1 mb-1.5">
                          {opt.label}
                        </span>
                        <div className="w-32 h-32 rounded-full bg-black/50 border border-mystic-primary/30 flex items-center justify-center p-2.5">
                          <svg viewBox="0 0 200 200" className="w-full h-full">
                            {segments.map((seg, idx) => {
                              const owners = seg.owners && seg.owners.length > 0 ? seg.owners : [1];
                              const isShared = owners.length > 1;
                              const tierWidth =
                                seg.weightTier === 'stafr'
                                  ? 4.8
                                  : seg.weightTier === 'dominant'
                                  ? 3.6
                                  : 2.35;
                              const primaryColor = labShowColors
                                ? LAYER_PALETTE[owners[0] % 3]
                                : seg.weightTier === 'stafr'
                                ? '#FEF08A'
                                : '#FDE68A';
                              const secondaryColor =
                                labShowColors && isShared
                                  ? LAYER_PALETTE[owners[1] % 3]
                                  : primaryColor;
                              return (
                                <g key={idx}>
                                  {labShowColors && isShared && (
                                    <line
                                      x1={seg.x1}
                                      y1={seg.y1}
                                      x2={seg.x2}
                                      y2={seg.y2}
                                      stroke={primaryColor}
                                      strokeWidth={6.8}
                                      strokeOpacity={0.55}
                                      strokeLinecap="round"
                                    />
                                  )}
                                  <line
                                    x1={seg.x1}
                                    y1={seg.y1}
                                    x2={seg.x2}
                                    y2={seg.y2}
                                    stroke={labShowColors && isShared ? secondaryColor : primaryColor}
                                    strokeWidth={labShowColors && isShared ? 3.2 : tierWidth}
                                    strokeDasharray={labShowColors && isShared ? '5 3' : undefined}
                                    strokeLinecap="round"
                                  />
                                </g>
                              );
                            })}
                          </svg>
                        </div>
                        <div className="mt-2 inline-flex items-center gap-1 text-xs font-bold text-mystic-accent">
                          <span>{rootR.symbol}</span>
                          <span className="text-emerald-400 text-[10px]">•</span>
                          <span>{solarR.symbol}</span>
                          <span className="text-emerald-400 text-[10px]">•</span>
                          <span>{catR.symbol}</span>
                        </div>
                        <div className="text-[10px] text-white/80 mt-0.5">
                          {rootR.name} • {solarR.name} • {catR.name}
                        </div>
                        <div className="text-[9.5px] text-amber-300/75 mt-0.5">
                          {sharedEdges > 0 ? `${sharedEdges} ortak kenar` : 'Köşe kenetli'}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      <AuthPromptModal
        isOpen={showAuthModal}
        onClose={() => setShowAuthModal(false)}
        redirectUrl={pendingCheckoutUrl}
      />
    </div>
  );
}

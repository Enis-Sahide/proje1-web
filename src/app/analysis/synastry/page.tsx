"use client";

import React, { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import {
  Heart,
  Sparkles,
  Lock,
  Loader2,
  Download,
  Users,
  Compass,
  Fingerprint,
  Hexagon,
  ShieldAlert,
  CheckCircle2,
  MapPin,
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useAnalysisAccess } from '@/hooks/useAnalysisAccess';
import { apiFetch } from '@/lib/apiClient';
import AuthPromptModal from '@/components/AuthPromptModal';
import AnalysisBackButton from '@/components/ui/AnalysisBackButton';
import { ASTRO_CITIES, AstroCity } from '@/features/astrology/engine/AstrologyConstants';
import type { SynastryAnalysisResult, SynastryContextType } from '@/features/astrology/engine/SynastryEngine';
import { downloadSynastryPDF } from '@/utils/synastryPdfGenerator';
import { splitGivenAndSurname } from '@/utils/numerologyCalculator';

const CONTEXT_OPTIONS: { id: SynastryContextType; label: string }[] = [
  { id: 'romantic', label: 'Romantik İlişki & Aşk' },
  { id: 'marriage', label: 'Evlilik & Hayat Yoldaşlığı' },
  { id: 'soul_bond', label: 'Ruhsal Kontrat & Karmik Bağ' },
  { id: 'partnership', label: 'İş Ortaklığı & İttifak' },
];

export default function SynastryPage() {
  const router = useRouter();
  const { user, birthProfile } = useAuth();
  const { isUnlocked, loading: accessLoading } = useAnalysisAccess('synastry');

  const [showAuthModal, setShowAuthModal] = useState(false);
  const [contextType, setContextType] = useState<SynastryContextType>('romantic');

  const [givenNameA, setGivenNameA] = useState('');
  const [surnameA, setSurnameA] = useState('');
  const [dateA, setDateA] = useState('');
  const [timeA, setTimeA] = useState('12:00');
  const [cityA, setCityA] = useState<AstroCity>(ASTRO_CITIES[0]);
  const [cityQueryA, setCityQueryA] = useState(ASTRO_CITIES[0].name);
  const [showCitiesA, setShowCitiesA] = useState(false);

  const [givenNameB, setGivenNameB] = useState('');
  const [surnameB, setSurnameB] = useState('');
  const [dateB, setDateB] = useState('');
  const [timeB, setTimeB] = useState('12:00');
  const [cityB, setCityB] = useState<AstroCity>(ASTRO_CITIES[0]);
  const [cityQueryB, setCityQueryB] = useState(ASTRO_CITIES[0].name);
  const [showCitiesB, setShowCitiesB] = useState(false);

  const [isCalculating, setIsCalculating] = useState(false);
  const [isDownloadingPdf, setIsDownloadingPdf] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<SynastryAnalysisResult | null>(null);
  const [activeTab, setActiveTab] = useState<'contract' | 'astro' | 'hd' | 'numerology'>('contract');

  const profileAppliedRef = useRef(false);
  useEffect(() => {
    if (!birthProfile || profileAppliedRef.current) return;
    if (birthProfile.analysisGivenName || birthProfile.analysisSurname) {
      setGivenNameA(birthProfile.analysisGivenName || '');
      setSurnameA(birthProfile.analysisSurname || '');
    } else if (birthProfile.fullName) {
      const sp = splitGivenAndSurname(birthProfile.fullName);
      setGivenNameA(sp.givenNames);
      setSurnameA(sp.surname);
    }
    if (birthProfile.birthDate) setDateA(birthProfile.birthDate);
    if (birthProfile.birthTime) setTimeA(birthProfile.birthTime);
    if (birthProfile.birthCity && typeof birthProfile.birthCity.lat === 'number') {
      const c: AstroCity = {
        name: birthProfile.birthCity.name,
        country: birthProfile.birthCity.country || 'TR',
        lat: birthProfile.birthCity.lat,
        lon: birthProfile.birthCity.lon,
        tz: birthProfile.birthCity.tz || 'Europe/Istanbul',
      };
      setCityA(c);
      setCityQueryA(c.name);
    }
    profileAppliedRef.current = true;
  }, [birthProfile]);

  const handleUnlockClick = () => {
    if (!user) {
      setShowAuthModal(true);
      return;
    }
    router.push('/checkout/guest?type=synastry');
  };

  const filterCities = (q: string) => {
    const clean = q.trim().toLocaleLowerCase('tr-TR');
    if (!clean) return ASTRO_CITIES.slice(0, 10);
    return ASTRO_CITIES.filter((c) => c.name.toLocaleLowerCase('tr-TR').includes(clean)).slice(0, 10);
  };

  const handleAnalyze = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!givenNameA.trim() || !surnameA.trim() || !dateA || !givenNameB.trim() || !surnameB.trim() || !dateB) {
      setError('Lütfen her iki kişinin de Öz Ad (varsa 2. Ad), Soyad ve Doğum Tarihi bilgilerini ayrı ayrı girin.');
      return;
    }
    setError(null);
    setIsCalculating(true);
    try {
      const fullA = `${givenNameA.trim()} ${surnameA.trim()}`.trim();
      const fullB = `${givenNameB.trim()} ${surnameB.trim()}`.trim();
      const res = await apiFetch<{ success: boolean; data: SynastryAnalysisResult; error?: string }>(
        '/api/astrology/synastry',
        {
          method: 'POST',
          body: JSON.stringify({
            contextType,
            personA: {
              fullName: fullA,
              givenName: givenNameA.trim(),
              surname: surnameA.trim(),
              birthDate: dateA,
              birthTime: timeA || '12:00',
              birthCity: cityA,
            },
            personB: {
              fullName: fullB,
              givenName: givenNameB.trim(),
              surname: surnameB.trim(),
              birthDate: dateB,
              birthTime: timeB || '12:00',
              birthCity: cityB,
            },
          }),
        }
      );
      if (res?.data) {
        setResult(res.data);
        setActiveTab('contract');
      } else {
        setError(res?.error || 'Analiz hesaplanamadı.');
      }
    } catch (err: any) {
      setError(err?.message || 'Analiz hesaplanırken bir hata oluştu.');
    } finally {
      setIsCalculating(false);
    }
  };

  const handleDownloadPdf = async () => {
    if (!result) return;
    setIsDownloadingPdf(true);
    try {
      await downloadSynastryPDF(result);
    } finally {
      setIsDownloadingPdf(false);
    }
  };

  if (accessLoading) {
    return (
      <div className="min-h-screen bg-mystic-dark flex items-center justify-center pt-24">
        <Loader2 className="animate-spin text-mystic-primary" size={32} />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-mystic-dark text-mystic-text pt-28 pb-20 px-4 relative overflow-hidden">
      <div className="absolute top-0 left-0 w-full h-[460px] bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-rose-500/10 via-mystic-primary/5 to-transparent pointer-events-none" />

      <div className="max-w-5xl mx-auto relative z-10">
        <AnalysisBackButton
          hasActiveResult={Boolean(result)}
          onResetResult={result ? () => setResult(null) : undefined}
        />

        {/* Header */}
        <div className="text-center mb-10">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-rose-500/10 border border-rose-400/30 text-rose-300 text-xs font-bold uppercase tracking-wider mb-3">
            <Heart size={13} /> 3’lü Kadim İlişki Sentezi
          </div>
          <h1 className="text-3xl md:text-4xl font-extrabold text-white tracking-tight">
            İlişki &amp; Ruhsal Kontrat (Sinastri) Analizi
          </h1>
          <p className="text-mystic-text-muted text-sm md:text-base max-w-2xl mx-auto mt-2 leading-relaxed">
            İki kişinin birbirinin hayatına neden girdiğini, aralarındaki karmik sözleşmeyi, enerji çekimini ve uyum kurallarını üç kadim sistemin birleşimiyle çözümler.
          </p>
        </div>

        {/* Veiled Locked Showcase */}
        {!isUnlocked ? (
          <div className="bg-mystic-surface/50 backdrop-blur-md border border-mystic-primary/30 rounded-3xl p-6 md:p-10 shadow-2xl">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mb-8">
              <div className="p-5 rounded-2xl bg-white/[0.03] border border-white/10">
                <Compass className="text-rose-400 mb-3" size={24} />
                <h3 className="text-white font-bold text-sm mb-1.5">1. Ruhsal Kontrat &amp; Karmik Bağ</h3>
                <p className="text-xs text-mystic-text-muted leading-relaxed">
                  Karşılaşmanızın ardındaki geçmiş aşinalık izlerini, öz ruh katmanı temaslarını ve ilişkinizin tekamül ödevini ortaya koyar.
                </p>
              </div>
              <div className="p-5 rounded-2xl bg-white/[0.03] border border-white/10">
                <Fingerprint className="text-amber-400 mb-3" size={24} />
                <h3 className="text-white font-bold text-sm mb-1.5">2. Birleşik Enerji &amp; Çekim Mekaniği</h3>
                <p className="text-xs text-mystic-text-muted leading-relaxed">
                  Yan yana geldiğinizde hangi enerji kanallarının kıvılcım çaktığını, hangi alanlarda doğal yoldaşlık ve hangi noktalarda uzlaşma gerektiğini haritalar.
                </p>
              </div>
              <div className="p-5 rounded-2xl bg-white/[0.03] border border-white/10">
                <Hexagon className="text-emerald-400 mb-3" size={24} />
                <h3 className="text-white font-bold text-sm mb-1.5">3. İsim &amp; Çakra Tamamlaması</h3>
                <p className="text-xs text-mystic-text-muted leading-relaxed">
                  İsim titreşimlerinizin birbirinizdeki hangi eksik enerji halkalarını şifalandırdığını ve ortak yaşam yolu sinerjinizi gösterir.
                </p>
              </div>
            </div>

            <div className="rounded-2xl bg-gradient-to-r from-mystic-primary/15 via-rose-500/10 to-mystic-primary/15 border border-mystic-primary/40 p-6 text-center">
              <div className="w-12 h-12 rounded-2xl bg-mystic-primary/20 border border-mystic-primary/40 flex items-center justify-center mx-auto mb-3 text-mystic-accent">
                <Lock size={22} />
              </div>
              <h2 className="text-xl font-bold text-white mb-2">
                24 Saat Sınırsız İlişki &amp; Ortaklık Sorgulaması
              </h2>
              <p className="text-xs md:text-sm text-mystic-text-muted max-w-xl mx-auto mb-5 leading-relaxed">
                Tek seferlik erişimle 24 saat boyunca eşiniz, partneriniz, iş ortağınız veya aile bireylerinizle istediğiniz kadar ikili uyum analizi yapabilir ve her biri için kapsamlı PDF raporu indirebilirsiniz.
              </p>
              <button
                type="button"
                onClick={handleUnlockClick}
                className="inline-flex items-center gap-2 px-7 py-3.5 rounded-xl bg-gradient-to-r from-mystic-primary to-amber-500 text-black font-extrabold text-sm shadow-lg hover:brightness-110 transition-all cursor-pointer"
              >
                <Sparkles size={16} />
                Analizi Aç (24 Saat Sınırsız Erişim)
              </button>
            </div>
          </div>
        ) : !result ? (
          /* Unlocked Dual Input Form */
          <form onSubmit={handleAnalyze} className="space-y-6">
            {/* Context Selector */}
            <div className="bg-mystic-surface/40 backdrop-blur-md rounded-2xl p-5 border border-mystic-surface-light">
              <label className="block text-xs font-bold uppercase tracking-wider text-mystic-primary mb-3">
                İncelenecek Bağ Türü
              </label>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-2.5">
                {CONTEXT_OPTIONS.map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setContextType(opt.id)}
                    className={`py-2.5 px-3 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                      contextType === opt.id
                        ? 'bg-mystic-primary/20 border-mystic-primary text-mystic-accent'
                        : 'bg-white/[0.03] border-white/10 text-mystic-text-muted hover:text-white'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Person A */}
              <div className="bg-mystic-surface/40 backdrop-blur-md rounded-2xl p-6 border border-mystic-primary/30 space-y-4">
                <div className="flex items-center gap-2 text-mystic-accent font-bold text-sm">
                  <Users size={16} /> 1. Kişi Bilgileri
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs text-mystic-text-muted mb-1">Öz Ad (Varsa 2. Ad) *</label>
                    <input
                      type="text"
                      required
                      value={givenNameA}
                      onChange={(e) => setGivenNameA(e.target.value)}
                      placeholder="Örn: Enis Şahide veya Ayşe"
                      className="w-full bg-mystic-dark/70 border border-white/10 rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-mystic-primary"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-mystic-text-muted mb-1">Soyad *</label>
                    <input
                      type="text"
                      required
                      value={surnameA}
                      onChange={(e) => setSurnameA(e.target.value)}
                      placeholder="Örn: Yılmaz"
                      className="w-full bg-mystic-dark/70 border border-white/10 rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-mystic-primary"
                    />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs text-mystic-text-muted mb-1">Doğum Tarihi</label>
                    <input
                      type="date"
                      required
                      value={dateA}
                      onChange={(e) => setDateA(e.target.value)}
                      className="w-full bg-mystic-dark/70 border border-white/10 rounded-xl px-3 py-2.5 text-sm text-white focus:outline-none focus:border-mystic-primary [color-scheme:dark]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-mystic-text-muted mb-1">Doğum Saati</label>
                    <input
                      type="time"
                      value={timeA}
                      onChange={(e) => setTimeA(e.target.value)}
                      className="w-full bg-mystic-dark/70 border border-white/10 rounded-xl px-3 py-2.5 text-sm text-white focus:outline-none focus:border-mystic-primary [color-scheme:dark]"
                    />
                  </div>
                </div>
                <div className="relative">
                  <label className="block text-xs text-mystic-text-muted mb-1">Doğum Şehri</label>
                  <div className="relative">
                    <MapPin size={14} className="absolute left-3 top-3 text-mystic-primary" />
                    <input
                      type="text"
                      value={cityQueryA}
                      onFocus={() => setShowCitiesA(true)}
                      onChange={(e) => {
                        setCityQueryA(e.target.value);
                        setShowCitiesA(true);
                      }}
                      placeholder="Şehir ara..."
                      className="w-full bg-mystic-dark/70 border border-white/10 rounded-xl pl-8 pr-3 py-2.5 text-sm text-white focus:outline-none focus:border-mystic-primary"
                    />
                  </div>
                  {showCitiesA && (
                    <div className="absolute z-30 w-full mt-1 bg-mystic-dark border border-mystic-primary/40 rounded-xl max-h-44 overflow-y-auto shadow-xl">
                      {filterCities(cityQueryA).map((c) => (
                        <button
                          key={`${c.name}-${c.lat}`}
                          type="button"
                          onClick={() => {
                            setCityA(c);
                            setCityQueryA(c.name);
                            setShowCitiesA(false);
                          }}
                          className="w-full text-left px-3.5 py-2 text-xs text-white hover:bg-mystic-primary/20 border-b border-white/5 last:border-0"
                        >
                          {c.name} ({c.country})
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {/* Person B */}
              <div className="bg-mystic-surface/40 backdrop-blur-md rounded-2xl p-6 border border-rose-400/30 space-y-4">
                <div className="flex items-center gap-2 text-rose-300 font-bold text-sm">
                  <Heart size={16} /> 2. Kişi (Partner / Ortak) Bilgileri
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs text-mystic-text-muted mb-1">Öz Ad (Varsa 2. Ad) *</label>
                    <input
                      type="text"
                      required
                      value={givenNameB}
                      onChange={(e) => setGivenNameB(e.target.value)}
                      placeholder="Örn: Mehmet Ali veya Mehmet"
                      className="w-full bg-mystic-dark/70 border border-white/10 rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-rose-400"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-mystic-text-muted mb-1">Soyad *</label>
                    <input
                      type="text"
                      required
                      value={surnameB}
                      onChange={(e) => setSurnameB(e.target.value)}
                      placeholder="Örn: Kaya"
                      className="w-full bg-mystic-dark/70 border border-white/10 rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-rose-400"
                    />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs text-mystic-text-muted mb-1">Doğum Tarihi</label>
                    <input
                      type="date"
                      required
                      value={dateB}
                      onChange={(e) => setDateB(e.target.value)}
                      className="w-full bg-mystic-dark/70 border border-white/10 rounded-xl px-3 py-2.5 text-sm text-white focus:outline-none focus:border-rose-400 [color-scheme:dark]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-mystic-text-muted mb-1">Doğum Saati</label>
                    <input
                      type="time"
                      value={timeB}
                      onChange={(e) => setTimeB(e.target.value)}
                      className="w-full bg-mystic-dark/70 border border-white/10 rounded-xl px-3 py-2.5 text-sm text-white focus:outline-none focus:border-rose-400 [color-scheme:dark]"
                    />
                  </div>
                </div>
                <div className="relative">
                  <label className="block text-xs text-mystic-text-muted mb-1">Doğum Şehri</label>
                  <div className="relative">
                    <MapPin size={14} className="absolute left-3 top-3 text-rose-400" />
                    <input
                      type="text"
                      value={cityQueryB}
                      onFocus={() => setShowCitiesB(true)}
                      onChange={(e) => {
                        setCityQueryB(e.target.value);
                        setShowCitiesB(true);
                      }}
                      placeholder="Şehir ara..."
                      className="w-full bg-mystic-dark/70 border border-white/10 rounded-xl pl-8 pr-3 py-2.5 text-sm text-white focus:outline-none focus:border-rose-400"
                    />
                  </div>
                  {showCitiesB && (
                    <div className="absolute z-30 w-full mt-1 bg-mystic-dark border border-rose-400/40 rounded-xl max-h-44 overflow-y-auto shadow-xl">
                      {filterCities(cityQueryB).map((c) => (
                        <button
                          key={`${c.name}-${c.lat}`}
                          type="button"
                          onClick={() => {
                            setCityB(c);
                            setCityQueryB(c.name);
                            setShowCitiesB(false);
                          }}
                          className="w-full text-left px-3.5 py-2 text-xs text-white hover:bg-rose-500/20 border-b border-white/5 last:border-0"
                        >
                          {c.name} ({c.country})
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>

            {error && (
              <div className="p-4 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs font-medium">
                {error}
              </div>
            )}

            <div className="text-center">
              <button
                type="submit"
                disabled={isCalculating}
                className="inline-flex items-center gap-2 px-8 py-4 rounded-2xl bg-gradient-to-r from-mystic-primary to-rose-500 text-black font-extrabold text-sm shadow-xl hover:brightness-110 transition-all disabled:opacity-50 cursor-pointer"
              >
                {isCalculating ? <Loader2 size={18} className="animate-spin" /> : <Sparkles size={18} />}
                {isCalculating ? 'Ruhsal Kontrat & Sinastri Hesaplanıyor...' : 'İlişki & Ruhsal Kontratı Hesapla'}
              </button>
            </div>
          </form>
        ) : (
          /* Result View */
          <div className="space-y-6">
            {/* Top Summary Banner */}
            <div className="bg-mystic-surface/50 backdrop-blur-md rounded-3xl p-6 md:p-8 border border-mystic-primary/40 shadow-2xl">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
                <div>
                  <span className="text-xs uppercase tracking-widest text-rose-300 font-bold">
                    {result.contextLabel}
                  </span>
                  <h2 className="text-2xl md:text-3xl font-extrabold text-white mt-1">
                    {result.personA.fullName} &amp; {result.personB.fullName}
                  </h2>
                  <p className="text-mystic-accent font-bold text-sm mt-1">
                    ✦ {result.contractArchetype}
                  </p>
                  <p className="text-xs text-mystic-text-muted mt-1">{result.contractMotto}</p>
                </div>

                <div className="flex items-center gap-3">
                  <div className="px-4 py-3 rounded-2xl bg-mystic-primary/15 border border-mystic-primary/40 text-center">
                    <div className="text-[10px] uppercase tracking-wider text-mystic-accent font-bold">Sentez Rezonansı</div>
                    <div className="text-2xl font-extrabold text-white">%{result.overallScore}</div>
                  </div>
                  <button
                    type="button"
                    onClick={handleDownloadPdf}
                    disabled={isDownloadingPdf}
                    className="inline-flex items-center gap-2 px-4 py-3 rounded-2xl bg-mystic-primary text-black font-extrabold text-xs hover:brightness-110 transition-all cursor-pointer"
                  >
                    {isDownloadingPdf ? <Loader2 size={15} className="animate-spin" /> : <Download size={15} />}
                    PDF İndir
                  </button>
                </div>
              </div>

              {/* 4 Pillar Score Bars */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-6">
                {[
                  { label: 'Duygusal & Zihinsel', val: result.pillarScores.emotionalMental, color: '#38BDF8' },
                  { label: 'Manyetik Çekim', val: result.pillarScores.magneticAttraction, color: '#FB7185' },
                  { label: 'Karmik Kontrat', val: result.pillarScores.karmicSoulContract, color: '#D4AF37' },
                  { label: 'Enerji Mekaniği', val: result.pillarScores.energeticMechanics, color: '#34D399' },
                ].map((p) => (
                  <div key={p.label} className="p-3.5 rounded-xl bg-white/[0.03] border border-white/10">
                    <div className="flex justify-between text-xs font-bold mb-1.5">
                      <span className="text-mystic-text-muted">{p.label}</span>
                      <span style={{ color: p.color }}>%{p.val}</span>
                    </div>
                    <div className="h-1.5 rounded-full bg-white/10 overflow-hidden">
                      <div className="h-full rounded-full" style={{ width: `${p.val}%`, backgroundColor: p.color }} />
                    </div>
                  </div>
                ))}
              </div>

              {/* Dual Signature Cards */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {[result.personA, result.personB].map((p, idx) => (
                  <div key={idx} className="p-4 rounded-2xl bg-mystic-dark/60 border border-white/10 text-xs space-y-1.5">
                    <div className="font-bold text-white text-sm">{p.fullName}</div>
                    <div className="text-mystic-text-muted">
                      ☉ Güneş: <strong className="text-white">{p.sunSign}</strong> • ☽ Ay: <strong className="text-white">{p.moonSign}</strong> • Yükselen: <strong className="text-white">{p.ascSign}</strong>
                    </div>
                    <div className="text-mystic-text-muted">
                      ✨ Ruh (Drakonik) Güneşi: <strong className="text-mystic-accent">{p.draconicSunSign}</strong> • Yaşam Yolu: <strong className="text-white">{p.lifePath}</strong>
                    </div>
                    <div className="text-mystic-text-muted">
                      🧬 Human Design: <strong className="text-emerald-400">{p.hdType}</strong> ({p.hdProfile} • {p.hdAuthority})
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Section Tabs */}
            <div className="flex flex-wrap gap-2">
              {[
                { id: 'contract' as const, label: '1. Ruhsal Kontrat & Altın Kurallar' },
                { id: 'astro' as const, label: '2. Astrolojik Sinastri & Evler' },
                { id: 'hd' as const, label: '3. Human Design Çift Mekaniği' },
                { id: 'numerology' as const, label: '4. İsim & Çakra Tamamlaması' },
              ].map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setActiveTab(t.id)}
                  className={`px-4 py-2.5 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                    activeTab === t.id
                      ? 'bg-mystic-primary/20 border-mystic-primary text-mystic-accent'
                      : 'bg-mystic-surface/40 border-white/10 text-mystic-text-muted hover:text-white'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>

            {activeTab === 'contract' && (
              <div className="space-y-5">
                {result.astroSynastry.draconicSoulBridges.length > 0 && (
                  <div className="bg-mystic-surface/40 rounded-2xl p-6 border border-mystic-primary/30 space-y-3">
                    <h3 className="text-mystic-accent font-bold text-base">✨ Drakonik (Öz Ruh) Köprüleri</h3>
                    {result.astroSynastry.draconicSoulBridges.map((item, i) => (
                      <div key={i} className="p-4 rounded-xl bg-mystic-primary/5 border border-mystic-primary/20">
                        <div className="font-bold text-white text-xs mb-1">{item.title}</div>
                        <p className="text-xs text-mystic-text leading-relaxed">{item.interpretation}</p>
                      </div>
                    ))}
                  </div>
                )}

                <div className="bg-mystic-surface/40 rounded-2xl p-6 border border-white/10 space-y-3">
                  <h3 className="text-white font-bold text-base">📜 Karmik Düğümler &amp; Satürn Sözleşmesi</h3>
                  {result.astroSynastry.karmicContractItems.length > 0 ? (
                    result.astroSynastry.karmicContractItems.map((item, i) => (
                      <div key={i} className="p-4 rounded-xl bg-white/[0.03] border border-white/10">
                        <div className="font-bold text-mystic-accent text-xs mb-1">{item.title}</div>
                        <p className="text-xs text-mystic-text leading-relaxed">{item.interpretation}</p>
                      </div>
                    ))
                  ) : (
                    <p className="text-xs text-mystic-text-muted">
                      Ağır bir karmik borç baskısı yerine bu yaşamda özgür iradeyle kurulan taze bir büyüme alanı öne çıkıyor.
                    </p>
                  )}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  <div className="bg-emerald-500/5 rounded-2xl p-5 border border-emerald-500/20 space-y-2.5">
                    <h4 className="text-emerald-400 font-bold text-sm flex items-center gap-1.5">
                      <CheckCircle2 size={16} /> İlişkinin Altın Kuralları
                    </h4>
                    {result.goldenRules.map((g, i) => (
                      <p key={i} className="text-xs text-mystic-text leading-relaxed">• {g}</p>
                    ))}
                  </div>
                  <div className="bg-rose-500/5 rounded-2xl p-5 border border-rose-500/20 space-y-2.5">
                    <h4 className="text-rose-400 font-bold text-sm flex items-center gap-1.5">
                      <ShieldAlert size={16} /> Dikkat Edilecek Gölge Tuzakları
                    </h4>
                    {result.shadowWarnings.map((s, i) => (
                      <p key={i} className="text-xs text-mystic-text leading-relaxed">• {s}</p>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'astro' && (
              <div className="bg-mystic-surface/40 rounded-2xl p-6 border border-white/10 space-y-5">
                <div>
                  <h3 className="text-white font-bold text-base mb-2">Element &amp; Ev İzdüşümleri</h3>
                  <p className="text-xs text-mystic-text leading-relaxed mb-3">
                    {result.astroSynastry.elementHarmonySummary}
                  </p>
                  <div className="space-y-2">
                    {result.astroSynastry.houseOverlayHighlights.map((ov, i) => (
                      <div key={i} className="p-3 rounded-xl bg-white/[0.03] border border-white/10 text-xs text-mystic-text">
                        ✦ {ov}
                      </div>
                    ))}
                  </div>
                </div>

                <div className="space-y-3">
                  <h3 className="text-mystic-accent font-bold text-base">Gezegenler Arası Çekim &amp; Diyalog Açıları</h3>
                  {result.astroSynastry.keyAspects.map((asp, i) => (
                    <div key={i} className="p-4 rounded-xl bg-white/[0.03] border border-white/10">
                      <div className="flex items-center justify-between mb-1">
                        <span className="font-bold text-white text-xs">{asp.title}</span>
                        <span className="text-[10px] font-mono text-mystic-text-muted">Orb: {asp.orb}°</span>
                      </div>
                      <p className="text-xs text-mystic-text leading-relaxed">{asp.interpretation}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {activeTab === 'hd' && (
              <div className="bg-mystic-surface/40 rounded-2xl p-6 border border-white/10 space-y-5">
                <div className="p-4 rounded-2xl bg-mystic-primary/10 border border-mystic-primary/30">
                  <div className="text-xs uppercase tracking-wider text-mystic-primary font-bold">
                    Birleşik 9 Merkez Formülü: {result.hdComposite.compositeFormula}
                  </div>
                  <p className="text-xs text-white leading-relaxed mt-1.5">
                    {result.hdComposite.compositeFormulaMeaning}
                  </p>
                  <p className="text-xs text-mystic-text-muted leading-relaxed mt-2">
                    {result.hdComposite.typeAndAuthorityGuide}
                  </p>
                </div>

                <div className="space-y-3">
                  <h3 className="text-white font-bold text-base">Aktif İlişki Kanalları</h3>
                  {result.hdComposite.connections.map((conn, i) => (
                    <div key={i} className="p-4 rounded-xl bg-white/[0.03] border border-white/10">
                      <div className="flex flex-wrap items-center justify-between gap-2 mb-1">
                        <span className="font-bold text-mystic-accent text-xs">
                          {conn.connectionLabel} • {conn.gates[0]}–{conn.gates[1]}
                        </span>
                        <span className="text-[11px] text-mystic-text-muted">{conn.ownerNote}</span>
                      </div>
                      <div className="text-[11px] text-white/80 mb-1">
                        {conn.centers[0]} ↔ {conn.centers[1]}
                      </div>
                      <p className="text-xs text-mystic-text leading-relaxed">{conn.interpretation}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {activeTab === 'numerology' && (
              <div className="bg-mystic-surface/40 rounded-2xl p-6 border border-white/10 space-y-5">
                <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/25">
                  <div className="font-bold text-emerald-300 text-sm mb-1">
                    {result.numerologyHarmony.lifePathSynergyTitle}
                  </div>
                  <p className="text-xs text-mystic-text leading-relaxed">
                    {result.numerologyHarmony.lifePathSynergyText}
                  </p>
                </div>

                <div className="space-y-3">
                  <h3 className="text-white font-bold text-base">Karşılıklı Eksik Çakra Tamamlamaları</h3>
                  {result.numerologyHarmony.chakraCompletionList.length > 0 ? (
                    result.numerologyHarmony.chakraCompletionList.map((ch, i) => (
                      <div key={i} className="p-4 rounded-xl bg-white/[0.03] border border-white/10">
                        <div className="font-bold text-mystic-accent text-xs mb-1">
                          {ch.chakraName} ({ch.providerName} → {ch.receiverName})
                        </div>
                        <p className="text-xs text-mystic-text leading-relaxed">{ch.effect}</p>
                      </div>
                    ))
                  ) : (
                    <p className="text-xs text-mystic-text-muted">
                      Her iki ismin de çakra dağılımı benzer merkezlerde yoğunlaşıyor; ortak güçlü çakralarınız üzerinden yüksek sinerji üretiyorsunuz.
                    </p>
                  )}
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      <AuthPromptModal
        isOpen={showAuthModal}
        onClose={() => setShowAuthModal(false)}
        redirectUrl="/checkout/guest?type=synastry"
      />
    </div>
  );
}

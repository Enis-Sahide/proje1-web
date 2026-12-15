"use client";

import React, { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import {
  Hand,
  Sparkles,
  Lock,
  Loader2,
  Download,
  Eye,
  MapPin,
  Flame,
  Hourglass,
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { apiFetch } from '@/lib/apiClient';
import AuthPromptModal from '@/components/AuthPromptModal';
import AnalysisBackButton from '@/components/ui/AnalysisBackButton';
import InteractivePalmSvgAtlas from '@/components/InteractivePalmSvgAtlas';
import { ASTRO_CITIES, AstroCity } from '@/features/astrology/engine/AstrologyConstants';
import type {
  TemperamentPalmistryResult,
  TemperamentQuestionnaire,
  PalmElementShape,
  PlanetaryMountId,
} from '@/features/astrology/engine/PalmAtlasData';
import { downloadTemperamentPalmistryPDF } from '@/utils/temperamentPalmistryPdfGenerator';

const BODY_FRAME_OPTIONS: { id: TemperamentQuestionnaire['bodyFrame']; label: string }[] = [
  { id: 'broad_balanced', label: 'Dengeli & Esnek Gövde • Pembe/Buğday Canlı Cilt' },
  { id: 'muscular_warm', label: 'Çevik / Kaslı & Dinamik Gövde • Hızlı Metabolizma' },
  { id: 'soft_cool', label: 'Yumuşak Doku & Sakin Bünye • Dayanıklı Enerji' },
  { id: 'lean_dry', label: 'İnce Kemikli / Belirgin Eklemler • Kuru Cilt Eğilimi' },
];

const THERMAL_OPTIONS: { id: TemperamentQuestionnaire['thermalTendency']; label: string }[] = [
  { id: 'hot_moist', label: 'Sıcak & Nemli (Eller genellikle sıcak, ılıman havayı sever)' },
  { id: 'hot_dry', label: 'Sıcak & Kuru (Çabuk hararet basar, sıcağa tahammülü azdır)' },
  { id: 'cold_moist', label: 'Soğuk & Nemli (Eller serin-yumuşak, soğuk/rutubetten etkilenir)' },
  { id: 'cold_dry', label: 'Soğuk & Kuru (El-ayak çabuk üşür, cilt kuruluğa yatkındır)' },
];

const RHYTHM_OPTIONS: { id: TemperamentQuestionnaire['digestionSleep']; label: string }[] = [
  { id: 'steady_warm_social', label: 'Neşeli, sosyal, kolay uyum sağlayan ritim ve dengeli uyku' },
  { id: 'fast_sharp_light', label: 'Güçlü sindirim ateşi, hızlı kararlar, kısa ama keskin uyku' },
  { id: 'slow_deep_calm', label: 'Sakin sindirim, derin/uzun uyku ihtiyacı, krizde soğukkanlılık' },
  { id: 'irregular_analytical_light', label: 'Çok düşünen aktif zihin, seçici iştah, hafif/hassas uyku' },
];

const PALM_SHAPE_OPTIONS: { id: PalmElementShape; label: string }[] = [
  { id: 'fire_hand', label: 'Ateş Eli (Diri kare/uzun avuç + nispeten kısa dinamik parmaklar)' },
  { id: 'earth_hand', label: 'Toprak Eli (Kare sağlam avuç + kısa parmaklar + az ve derin çizgiler)' },
  { id: 'air_hand', label: 'Hava Eli (Kare avuç + uzun parmaklar + net dallanan çizgiler)' },
  { id: 'water_hand', label: 'Su Eli (Uzun/oval ince avuç + uzun konik parmaklar + ince çizgiler)' },
];

const MOUNT_OPTIONS: { id: PlanetaryMountId; label: string }[] = [
  { id: 'jupiter', label: '♃ Jüpiter Tepesi (Şehadet parmağı kökü dolgun)' },
  { id: 'saturn', label: '♄ Satürn Tepesi (Orta parmak kökü belirgin)' },
  { id: 'apollo', label: '☉ Güneş / Apollon Tepesi (Yüzük parmağı kökü canlı)' },
  { id: 'mercury', label: '☿ Merkür Tepesi (Serçe parmak kökü dolgun)' },
  { id: 'venus', label: '♀ Venüs Tepesi (Başparmak kökü geniş ve diri)' },
  { id: 'luna', label: '☽ Ay Tepesi (Avuç dış alt kenarı dolgun)' },
  { id: 'mars', label: '♂ Mars Alanı (Avuç kenarları ve ortası sıkı/dirençli)' },
];

export default function TemperamentPalmistryPage() {
  const router = useRouter();
  const { user, role, isLoading: authLoading, birthProfile } = useAuth();
  const isAdmin = role === 'admin';

  const [fullName, setFullName] = useState('');
  const [birthDate, setBirthDate] = useState('');
  const [birthTime, setBirthTime] = useState('12:00');
  const [birthCity, setBirthCity] = useState<AstroCity>(ASTRO_CITIES[0]);
  const [cityQuery, setCityQuery] = useState(ASTRO_CITIES[0].name);
  const [showCities, setShowCities] = useState(false);

  const [q, setQ] = useState<TemperamentQuestionnaire>({
    bodyFrame: 'broad_balanced',
    thermalTendency: 'hot_moist',
    digestionSleep: 'steady_warm_social',
    palmShape: 'air_hand',
    dominantMount: 'jupiter',
    secondaryMount: 'apollo',
    lifeLineStyle: 'wide_deep',
    headLineStyle: 'curved_imaginative',
    heartLineStyle: 'balanced_loyal',
  });

  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<TemperamentPalmistryResult | null>(null);
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [pendingCheckoutUrl, setPendingCheckoutUrl] = useState('/checkout/guest?type=temperament-palmistry');

  const handleUnlockClick = () => {
    const targetUrl = '/checkout/guest?type=temperament-palmistry';
    if (!user) {
      setPendingCheckoutUrl(targetUrl);
      setShowAuthModal(true);
      return;
    }
    router.push(targetUrl);
  };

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

  const filterCities = (query: string) => {
    const clean = query.trim().toLocaleLowerCase('tr-TR');
    if (!clean) return ASTRO_CITIES.slice(0, 10);
    return ASTRO_CITIES.filter((c) => c.name.toLocaleLowerCase('tr-TR').includes(clean)).slice(0, 10);
  };

  const handleAnalyze = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      setShowAuthModal(true);
      return;
    }
    if (!fullName.trim()) {
      setError('Lütfen Ad Soyad bilginizi girin.');
      return;
    }
    setError(null);
    setIsLoading(true);
    try {
      const res = await apiFetch<TemperamentPalmistryResult>('/api/astrology/temperament-palmistry', {
        method: 'POST',
        body: JSON.stringify({
          fullName,
          birthDate,
          birthTime,
          birthCity,
          questionnaire: q,
        }),
      });
      setResult(res);
    } catch (err: any) {
      setError(err?.message || 'Beden Mizacı ve El Analizi hesaplanırken bir hata oluştu.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen pt-28 pb-24 px-4 sm:px-6 lg:px-8 relative bg-transparent">
      <div className="fixed inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-[#1e1506] via-[#090703] to-black -z-50" />

      <div className="max-w-5xl mx-auto space-y-8">
        <AnalysisBackButton />

        {/* Hero */}
        <div className="text-center space-y-3">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#D4AF37]/10 border border-[#D4AF37]/30 text-[#D4AF37] text-xs font-bold uppercase tracking-widest">
            <Hand size={14} /> İlm-i Kıyâfet • İbn Sînâ 4 Mizaç • İlm-i Kef
          </div>
          <h1 className="text-3xl md:text-5xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-[#D4AF37] via-amber-200 to-[#D4AF37]">
            Beden Mizacı & Kadim El Analizi
          </h1>
          <p className="text-white/65 max-w-2xl mx-auto text-sm md:text-base leading-relaxed">
            Bedensel fıtratınızı (Demevî, Safravî, Balgamî, Sevdavî), avuç içi gezegen tepelerinizi ve doğum haritanızın element dengesiyle olan kadim rezonansını keşfedin.
          </p>
        </div>

        {authLoading ? (
          <div className="py-16 flex items-center justify-center">
            <Loader2 className="animate-spin text-[#D4AF37]" size={32} />
          </div>
        ) : !isAdmin ? (
          <div className="rounded-3xl bg-black/75 border border-[#D4AF37]/35 p-8 md:p-12 text-center space-y-5 backdrop-blur-xl shadow-2xl max-w-2xl mx-auto">
            <div className="w-16 h-16 rounded-2xl bg-[#D4AF37]/15 border border-[#D4AF37]/35 flex items-center justify-center mx-auto text-[#D4AF37]">
              <Hourglass size={30} />
            </div>
            <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-white/10 border border-white/15 text-amber-200 text-xs font-extrabold uppercase tracking-wider">
              Yapım Aşamasında
            </span>
            <h2 className="text-2xl md:text-3xl font-extrabold text-white">
              Bu Analiz Modülü Şu An Yapım Aşamasındadır
            </h2>
            <p className="text-white/70 text-sm leading-relaxed max-w-xl mx-auto">
              İbn Sînâ 4 Hılt (Ahlât-ı Erbaa) mizaç ilmi ve İlm-i Kef kadim el analizi modülümüzün kaynak doğrulama ve görsel atlas çalışmaları devam etmektedir. Tamamlandığında kullanıma açılacaktır.
            </p>
            <div className="pt-2">
              <button
                type="button"
                onClick={() => router.push('/analysis')}
                className="px-6 py-3 rounded-xl bg-[#D4AF37] text-black font-extrabold text-sm hover:brightness-110 transition cursor-pointer"
              >
                ← Ruhsal Analiz Merkezine Dön
              </button>
            </div>
          </div>
        ) : (
          <>
            <InteractivePalmSvgAtlas highlightedMountId={q.dominantMount} />
            <form
            onSubmit={handleAnalyze}
            className="rounded-3xl bg-black/65 border border-white/10 p-6 md:p-8 space-y-6 backdrop-blur-xl"
          >
            <div className="flex items-center justify-between border-b border-white/10 pb-4">
              <div>
                <h2 className="text-xl font-bold text-white">Beden & Avuç Gözlem Formu</h2>
                <p className="text-xs text-white/50 mt-0.5">
                  Sağ (aktif) ve sol (fıtrî) elinizi yukarıdaki interaktif atlasla karşılaştırarak size en yakın seçenekleri işaretleyin.
                </p>
              </div>
            </div>

            {/* Personal & Optional Natal Inputs */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div>
                <label className="block text-xs font-bold text-white/70 mb-1.5">Ad Soyad *</label>
                <input
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Adınız Soyadınız"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-white/5 border border-white/15 text-white text-sm focus:border-[#D4AF37] outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-white/70 mb-1.5">Doğum Tarihi (Çapraz Uyum)</label>
                <input
                  type="date"
                  value={birthDate}
                  onChange={(e) => setBirthDate(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-white/5 border border-white/15 text-white text-sm focus:border-[#D4AF37] outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-white/70 mb-1.5">Doğum Saati</label>
                <input
                  type="time"
                  value={birthTime}
                  onChange={(e) => setBirthTime(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-white/5 border border-white/15 text-white text-sm focus:border-[#D4AF37] outline-none"
                />
              </div>
              <div className="relative">
                <label className="block text-xs font-bold text-white/70 mb-1.5">Doğum Şehri</label>
                <div className="relative">
                  <MapPin size={15} className="absolute left-3 top-3 text-[#D4AF37]" />
                  <input
                    type="text"
                    value={cityQuery}
                    onFocus={() => setShowCities(true)}
                    onChange={(e) => {
                      setCityQuery(e.target.value);
                      setShowCities(true);
                    }}
                    className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-white/5 border border-white/15 text-white text-sm focus:border-[#D4AF37] outline-none"
                  />
                </div>
                {showCities && (
                  <div className="absolute z-30 mt-1 w-full max-h-48 overflow-auto rounded-xl bg-[#12100b] border border-[#D4AF37]/40 shadow-2xl">
                    {filterCities(cityQuery).map((c) => (
                      <button
                        key={`${c.name}-${c.lat}`}
                        type="button"
                        onClick={() => {
                          setBirthCity(c);
                          setCityQuery(c.name);
                          setShowCities(false);
                        }}
                        className="w-full text-left px-3.5 py-2 text-xs text-white/85 hover:bg-[#D4AF37]/20 cursor-pointer"
                      >
                        {c.name}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Questionnaire */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div>
                <label className="block text-xs font-bold text-[#D4AF37] uppercase tracking-wider mb-2">
                  1. Gövde, Kemik & Cilt Yapınız
                </label>
                <select
                  value={q.bodyFrame}
                  onChange={(e) => setQ({ ...q, bodyFrame: e.target.value as any })}
                  className="w-full px-3.5 py-3 rounded-xl bg-[#141109] border border-white/15 text-white text-sm focus:border-[#D4AF37] outline-none"
                >
                  {BODY_FRAME_OPTIONS.map((o) => (
                    <option key={o.id} value={o.id}>
                      {o.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#D4AF37] uppercase tracking-wider mb-2">
                  2. Isı & Nem Tabiatınız (Keyfiye-i Erbaa)
                </label>
                <select
                  value={q.thermalTendency}
                  onChange={(e) => setQ({ ...q, thermalTendency: e.target.value as any })}
                  className="w-full px-3.5 py-3 rounded-xl bg-[#141109] border border-white/15 text-white text-sm focus:border-[#D4AF37] outline-none"
                >
                  {THERMAL_OPTIONS.map((o) => (
                    <option key={o.id} value={o.id}>
                      {o.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#D4AF37] uppercase tracking-wider mb-2">
                  3. Sindirim, Uyku & Zihin Ritminiz
                </label>
                <select
                  value={q.digestionSleep}
                  onChange={(e) => setQ({ ...q, digestionSleep: e.target.value as any })}
                  className="w-full px-3.5 py-3 rounded-xl bg-[#141109] border border-white/15 text-white text-sm focus:border-[#D4AF37] outline-none"
                >
                  {RHYTHM_OPTIONS.map((o) => (
                    <option key={o.id} value={o.id}>
                      {o.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#D4AF37] uppercase tracking-wider mb-2">
                  4. Avuç & Parmak Element Formunuz
                </label>
                <select
                  value={q.palmShape}
                  onChange={(e) => setQ({ ...q, palmShape: e.target.value as PalmElementShape })}
                  className="w-full px-3.5 py-3 rounded-xl bg-[#141109] border border-white/15 text-white text-sm focus:border-[#D4AF37] outline-none"
                >
                  {PALM_SHAPE_OPTIONS.map((o) => (
                    <option key={o.id} value={o.id}>
                      {o.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#D4AF37] uppercase tracking-wider mb-2">
                  5. Avucunuzda En Dolgun Gezegen Tepesi
                </label>
                <select
                  value={q.dominantMount}
                  onChange={(e) => setQ({ ...q, dominantMount: e.target.value as PlanetaryMountId })}
                  className="w-full px-3.5 py-3 rounded-xl bg-[#141109] border border-white/15 text-white text-sm focus:border-[#D4AF37] outline-none"
                >
                  {MOUNT_OPTIONS.map((o) => (
                    <option key={o.id} value={o.id}>
                      {o.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#D4AF37] uppercase tracking-wider mb-2">
                  6. İkinci Belirgin Gezegen Tepesi
                </label>
                <select
                  value={q.secondaryMount}
                  onChange={(e) => setQ({ ...q, secondaryMount: e.target.value as PlanetaryMountId })}
                  className="w-full px-3.5 py-3 rounded-xl bg-[#141109] border border-white/15 text-white text-sm focus:border-[#D4AF37] outline-none"
                >
                  {MOUNT_OPTIONS.map((o) => (
                    <option key={o.id} value={o.id}>
                      {o.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#D4AF37] uppercase tracking-wider mb-2">
                  7. Yaşam Çizgisi (Hatt-ı Hayat) Kavisi
                </label>
                <select
                  value={q.lifeLineStyle}
                  onChange={(e) => setQ({ ...q, lifeLineStyle: e.target.value as any })}
                  className="w-full px-3.5 py-3 rounded-xl bg-[#141109] border border-white/15 text-white text-sm focus:border-[#D4AF37] outline-none"
                >
                  <option value="wide_deep">Geniş kavisli, derin ve berrak</option>
                  <option value="close_cautious">Başparmağa yakın, ince ve temkinli</option>
                  <option value="chained_sensitive">Zincirli veya ince dallı hassas yapı</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#D4AF37] uppercase tracking-wider mb-2">
                  8. Akıl & Kalp Çizgisi Dengesi
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <select
                    value={q.headLineStyle}
                    onChange={(e) => setQ({ ...q, headLineStyle: e.target.value as any })}
                    className="w-full px-3 py-3 rounded-xl bg-[#141109] border border-white/15 text-white text-xs focus:border-[#D4AF37] outline-none"
                  >
                    <option value="straight_practical">Akıl: Düz & Pratik</option>
                    <option value="curved_imaginative">Akıl: Ay’a Kavisli Sezgisel</option>
                    <option value="long_analytical">Akıl: Uzun & Derin Analitik</option>
                  </select>
                  <select
                    value={q.heartLineStyle}
                    onChange={(e) => setQ({ ...q, heartLineStyle: e.target.value as any })}
                    className="w-full px-3 py-3 rounded-xl bg-[#141109] border border-white/15 text-white text-xs focus:border-[#D4AF37] outline-none"
                  >
                    <option value="balanced_loyal">Kalp: Dengeli & Vefalı</option>
                    <option value="high_expressive">Kalp: Jüpiter’e Yükselen</option>
                    <option value="deep_guarded">Kalp: Sakin & Korunaklı</option>
                  </select>
                </div>
              </div>
            </div>

            {error && (
              <div className="rounded-xl bg-red-500/15 border border-red-500/35 px-4 py-3 text-sm text-red-200">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={isLoading}
              className="w-full py-4 rounded-2xl bg-gradient-to-r from-[#D4AF37] via-amber-300 to-[#D4AF37] text-black font-extrabold text-sm uppercase tracking-wider hover:brightness-105 transition flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
            >
              {isLoading ? (
                <>
                  <Loader2 className="animate-spin" size={18} /> Kadim Mizaç & El Sentezi Hesaplanıyor...
                </>
              ) : (
                <>
                  <Sparkles size={18} /> Beden Mizacımı & El Haritamı Çözümle
                </>
              )}
            </button>
          </form>
          </>
        )}

        {/* Analysis Output */}
        {isAdmin && result && (
          <div className="space-y-6 animate-in fade-in duration-500">
            {/* 4 Humors Score Bar */}
            <div className="rounded-3xl bg-black/70 border border-[#D4AF37]/35 p-6 md:p-8 space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <span className="text-xs font-bold uppercase tracking-widest text-[#D4AF37]">
                    İbn Sînâ • Ahlat-ı Erbaa (Dört Hılt Dağılımınız)
                  </span>
                  <h2 className="text-2xl md:text-3xl font-extrabold text-white mt-1">
                    {result.primaryTemperament.title}
                  </h2>
                  <p className="text-xs text-amber-200/80 mt-1">
                    {result.primaryTemperament.ottomanTitle} • {result.primaryTemperament.ayurvedaDosha}
                  </p>
                </div>

                {result.isUnlocked && (
                  <button
                    type="button"
                    onClick={() => downloadTemperamentPalmistryPDF(result)}
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#D4AF37] text-black font-bold text-xs hover:bg-amber-300 transition cursor-pointer"
                  >
                    <Download size={15} /> PDF Rapor İndir
                  </button>
                )}
              </div>

              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                {[
                  { key: 'demevi', label: 'Demevî (Hava)', pct: result.scores.demevi },
                  { key: 'safravi', label: 'Safravî (Ateş)', pct: result.scores.safravi },
                  { key: 'balgami', label: 'Balgamî (Su)', pct: result.scores.balgami },
                  { key: 'sevdavi', label: 'Sevdavî (Toprak)', pct: result.scores.sevdavi },
                ].map((item) => (
                  <div key={item.key} className="rounded-2xl bg-white/5 border border-white/10 p-4">
                    <div className="flex items-center justify-between text-xs text-white/75 mb-2">
                      <span>{item.label}</span>
                      <strong className="text-[#D4AF37]">%{item.pct}</strong>
                    </div>
                    <div className="h-2 rounded-full bg-white/10 overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-r from-[#D4AF37] to-amber-200"
                        style={{ width: `${item.pct}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>

              <p className="text-sm md:text-base text-white/85 leading-relaxed">
                {result.primaryTemperament.summary}
              </p>

              {result.isUnlocked && result.primaryTemperament.physicalSigns && (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2">
                  <div className="rounded-2xl bg-white/5 border border-white/10 p-4">
                    <h4 className="text-xs font-bold uppercase tracking-wider text-[#D4AF37] mb-1.5">
                      Bedensel İşaretler
                    </h4>
                    <p className="text-xs text-white/80 leading-relaxed">
                      {result.primaryTemperament.physicalSigns}
                    </p>
                  </div>
                  <div className="rounded-2xl bg-emerald-500/10 border border-emerald-500/25 p-4">
                    <h4 className="text-xs font-bold uppercase tracking-wider text-emerald-300 mb-1.5">
                      Fıtrattaki Güçlü Cevher
                    </h4>
                    <p className="text-xs text-white/80 leading-relaxed">
                      {result.primaryTemperament.psychologicalStrengths}
                    </p>
                  </div>
                  <div className="rounded-2xl bg-amber-500/10 border border-amber-500/25 p-4">
                    <h4 className="text-xs font-bold uppercase tracking-wider text-amber-300 mb-1.5">
                      Hılt Taşkınlığı / Gölge İkazı
                    </h4>
                    <p className="text-xs text-white/80 leading-relaxed">
                      {result.primaryTemperament.imbalanceShadow}
                    </p>
                  </div>
                </div>
              )}
            </div>

            {/* Locked 85% Upgrade Banner OR Full Deep Synthesis */}
            {!result.isUnlocked ? (
              <div className="rounded-3xl bg-gradient-to-br from-[#1f1707] via-black to-[#120d03] border border-[#D4AF37]/45 p-7 md:p-9 text-center space-y-4">
                <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#D4AF37]/15 text-[#D4AF37] text-xs font-bold">
                  <Eye size={14} /> %15 Ücretsiz Mizaç Önizlemesi Açık
                </div>
                <h3 className="text-xl md:text-2xl font-extrabold text-white">
                  Tam İlm-i Kef Çizgi Okuması, İbn Sînâ Beslenme Reçetesi & Doğum Haritası Çapraz Uyumunu Açın
                </h3>
                <p className="text-sm text-white/65 max-w-2xl mx-auto leading-relaxed">
                  24 saatlik sınırsız erişim ile Yardımcı Mizaç Terkibinizi, El Element Formu ve 3 Ana Çizgi (Hayat, Akıl, Kalp) sentezinizi, mizacınıza özel şifalı gıda/pranayama reçetesini, göksel doğum haritası element karşılaştırmasını ve indirilebilir PDF raporunuzu açabilirsiniz.
                </p>
                <button
                  type="button"
                  onClick={() => router.push('/checkout/guest?type=temperament-palmistry')}
                  className="px-7 py-3.5 rounded-2xl bg-[#D4AF37] text-black font-extrabold text-sm hover:bg-amber-300 transition cursor-pointer shadow-lg"
                >
                  24 Saat Tam Erişimi Aç (333 TL) →
                </button>
              </div>
            ) : (
              <>
                {result.secondaryTemperament && (
                  <div className="rounded-3xl bg-black/65 border border-white/10 p-6 md:p-7 space-y-2">
                    <span className="text-xs font-bold uppercase tracking-wider text-[#D4AF37]">
                      2. Katman • Yardımcı Mizaç Terkibi
                    </span>
                    <h3 className="text-xl font-bold text-white">{result.secondaryTemperament.title}</h3>
                    <p className="text-sm text-white/80 leading-relaxed">
                      {result.secondaryTemperament.blendSynthesis}
                    </p>
                  </div>
                )}

                {result.palmReading && (
                  <div className="rounded-3xl bg-black/65 border border-[#D4AF37]/25 p-6 md:p-7 space-y-5">
                    <div>
                      <span className="text-xs font-bold uppercase tracking-wider text-[#D4AF37]">
                        3. Katman • İlm-i Kef & Kiromansi Sentezi
                      </span>
                      <h3 className="text-xl font-bold text-white mt-1">
                        {result.palmReading.handShape.title}
                      </h3>
                      <p className="text-xs text-amber-200/75">{result.palmReading.handShape.classicName}</p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="rounded-2xl bg-white/5 border border-white/10 p-4 space-y-1.5">
                        <h4 className="text-xs font-bold text-[#D4AF37] uppercase">Fıtrî El Hüneri</h4>
                        <p className="text-xs text-white/80 leading-relaxed">{result.palmReading.handShape.gift}</p>
                      </div>
                      <div className="rounded-2xl bg-white/5 border border-white/10 p-4 space-y-1.5">
                        <h4 className="text-xs font-bold text-[#D4AF37] uppercase">Tekâmül Dersi</h4>
                        <p className="text-xs text-white/80 leading-relaxed">{result.palmReading.handShape.lesson}</p>
                      </div>
                    </div>

                    <div className="rounded-2xl bg-[#D4AF37]/10 border border-[#D4AF37]/30 p-4 space-y-2">
                      <h4 className="text-sm font-bold text-white">
                        Baskın Gezegen Mührünüz: {result.palmReading.dominantMount.symbol}{' '}
                        {result.palmReading.dominantMount.title}
                      </h4>
                      <p className="text-xs text-white/85 leading-relaxed">
                        {result.palmReading.dominantMount.balancedTrait}
                      </p>
                      {result.palmReading.secondaryMount && (
                        <p className="text-xs text-amber-200/80 pt-1 border-t border-white/10">
                          <strong>Destekleyici Tepe ({result.palmReading.secondaryMount.title}):</strong>{' '}
                          {result.palmReading.secondaryMount.summary}
                        </p>
                      )}
                    </div>

                    <div className="space-y-3">
                      <div className="rounded-2xl bg-white/5 border border-white/10 p-4 text-xs text-white/85 leading-relaxed">
                        {result.palmReading.linesSynthesis.lifeLineInterpretation}
                      </div>
                      <div className="rounded-2xl bg-white/5 border border-white/10 p-4 text-xs text-white/85 leading-relaxed">
                        {result.palmReading.linesSynthesis.headLineInterpretation}
                      </div>
                      <div className="rounded-2xl bg-white/5 border border-white/10 p-4 text-xs text-white/85 leading-relaxed">
                        {result.palmReading.linesSynthesis.heartLineInterpretation}
                      </div>
                    </div>
                  </div>
                )}

                {result.primaryTemperament.nutritionAndHerbs && (
                  <div className="rounded-3xl bg-black/65 border border-emerald-500/25 p-6 md:p-7 space-y-4">
                    <div className="flex items-center gap-2 text-emerald-300 text-xs font-bold uppercase tracking-wider">
                      <Flame size={15} /> 4. Katman • İbn Sînâ Hıfzıssıhha, Beslenme & Nefes Reçetesi
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="rounded-2xl bg-emerald-500/10 border border-emerald-500/20 p-4 space-y-1.5">
                        <h4 className="text-sm font-bold text-white">Şifalı Gıdalar & Bitkisel Denge</h4>
                        <p className="text-xs text-white/85 leading-relaxed">
                          {result.primaryTemperament.nutritionAndHerbs}
                        </p>
                      </div>
                      <div className="rounded-2xl bg-cyan-500/10 border border-cyan-500/20 p-4 space-y-1.5">
                        <h4 className="text-sm font-bold text-white">Pranayama Nefesi & Tefekkür Disiplini</h4>
                        <p className="text-xs text-white/85 leading-relaxed">
                          {result.primaryTemperament.breathAndSpiritualPractice}
                        </p>
                      </div>
                    </div>
                  </div>
                )}

                {result.natalCrossCheck && (
                  <div className="rounded-3xl bg-gradient-to-br from-[#191326] to-black border border-purple-400/30 p-6 md:p-7 space-y-3">
                    <span className="text-xs font-bold uppercase tracking-wider text-purple-300">
                      5. Katman • Göksel Doğum Haritası × Fiziksel Beden Mizacı Çapraz Uyumu
                    </span>
                    <p className="text-sm text-white/85 leading-relaxed">{result.natalCrossCheck.harmonyVerdict}</p>
                    <p className="text-xs text-purple-200/80 leading-relaxed">
                      {result.natalCrossCheck.integrationAdvice}
                    </p>
                  </div>
                )}
              </>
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

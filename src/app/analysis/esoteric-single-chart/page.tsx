"use client";

import React, { useState, useEffect, useRef } from 'react';
import { Compass, Sparkles, ShieldAlert, Loader2, MapPin, Layers } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { apiFetch } from '@/lib/apiClient';
import AnalysisBackButton from '@/components/ui/AnalysisBackButton';
import { ASTRO_CITIES, AstroCity } from '@/features/astrology/engine/AstrologyConstants';
import type { EsotericSingleChartResult } from '@/features/astrology/engine/EsotericSingleChartEngine';

export default function EsotericSingleChartAdminPage() {
  const { role, isLoading: authLoading, birthProfile } = useAuth();
  const isAdmin = role === 'admin';

  const [fullName, setFullName] = useState('');
  const [birthDate, setBirthDate] = useState('');
  const [birthTime, setBirthTime] = useState('12:00');
  const [birthCity, setBirthCity] = useState<AstroCity>(ASTRO_CITIES[0]);
  const [cityQuery, setCityQuery] = useState(ASTRO_CITIES[0].name);
  const [showCities, setShowCities] = useState(false);

  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<EsotericSingleChartResult | null>(null);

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
    if (!fullName.trim() || !birthDate) {
      setError('Lütfen Ad Soyad ve Doğum Tarihi girin.');
      return;
    }
    setError(null);
    setIsLoading(true);
    try {
      const res = await apiFetch<EsotericSingleChartResult>('/api/astrology/esoteric-single-chart', {
        method: 'POST',
        body: JSON.stringify({ fullName, birthDate, birthTime, birthCity }),
      });
      setResult(res);
    } catch (err: any) {
      setError(err?.message || 'Analiz hesaplanamadı.');
    } finally {
      setIsLoading(false);
    }
  };

  if (!authLoading && !isAdmin) {
    return (
      <div className="min-h-screen pt-32 px-4 flex flex-col items-center">
        <div className="max-w-lg w-full rounded-3xl bg-black/80 border border-red-500/30 p-8 text-center space-y-4">
          <ShieldAlert className="text-red-400 mx-auto" size={42} />
          <h1 className="text-xl font-bold text-white">Yalnızca Admin Erişimine Açık</h1>
          <p className="text-sm text-white/65">
            Bu sayfa Z’ev ben Shimon Halevi & Alice Bailey ekolü Tek Harita 4 Katman & 7 Işın Ar-Ge laboratuvarıdır.
          </p>
          <AnalysisBackButton />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen pt-28 pb-24 px-4 sm:px-6 lg:px-8 relative bg-transparent">
      <div className="fixed inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-[#14102b] via-[#070612] to-black -z-50" />

      <div className="max-w-5xl mx-auto space-y-8">
        <AnalysisBackButton />

        <div className="text-center space-y-3">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-indigo-500/15 border border-indigo-400/35 text-indigo-200 text-xs font-bold uppercase tracking-widest">
            <Layers size={14} /> Admin Özel Ar-Ge Laboratuvarı • Halevi & Alice Bailey Ekolü
          </div>
          <h1 className="text-3xl md:text-5xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-indigo-200 via-[#D4AF37] to-indigo-200">
            Tek Harita 4 Katman & 7 Işın Analizi
          </h1>
          <p className="text-white/65 max-w-2xl mx-auto text-sm md:text-base leading-relaxed">
            Danışmanlık ekolündeki tek doğum çarkı üzerinden eşzamanlı 4 Âlem (Assiah, Yetzirah, Beriyah, Atzilut) okuması; Ortodoks (Kişilik), Ezoterik (Ruh) ve Hiyerarşik (Monad) gezegen yöneticilikleri ile 7 Işın sentezi.
          </p>
        </div>

        <form
          onSubmit={handleAnalyze}
          className="rounded-3xl bg-black/65 border border-indigo-400/25 p-6 md:p-8 space-y-5 backdrop-blur-xl"
        >
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div>
              <label className="block text-xs font-bold text-white/70 mb-1.5">Ad Soyad *</label>
              <input
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-white/5 border border-white/15 text-white text-sm outline-none focus:border-[#D4AF37]"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-white/70 mb-1.5">Doğum Tarihi *</label>
              <input
                type="date"
                value={birthDate}
                onChange={(e) => setBirthDate(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-white/5 border border-white/15 text-white text-sm outline-none focus:border-[#D4AF37]"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-white/70 mb-1.5">Doğum Saati *</label>
              <input
                type="time"
                value={birthTime}
                onChange={(e) => setBirthTime(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-white/5 border border-white/15 text-white text-sm outline-none focus:border-[#D4AF37]"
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
                  className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-white/5 border border-white/15 text-white text-sm outline-none focus:border-[#D4AF37]"
                />
              </div>
              {showCities && (
                <div className="absolute z-30 mt-1 w-full max-h-48 overflow-auto rounded-xl bg-[#0e0c1a] border border-indigo-400/40 shadow-2xl">
                  {filterCities(cityQuery).map((c) => (
                    <button
                      key={`${c.name}-${c.lat}`}
                      type="button"
                      onClick={() => {
                        setBirthCity(c);
                        setCityQuery(c.name);
                        setShowCities(false);
                      }}
                      className="w-full text-left px-3.5 py-2 text-xs text-white/85 hover:bg-indigo-500/20 cursor-pointer"
                    >
                      {c.name}
                    </button>
                  ))}
                </div>
              )}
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
            className="w-full py-4 rounded-2xl bg-gradient-to-r from-indigo-500 via-[#D4AF37] to-indigo-500 text-black font-extrabold text-sm uppercase tracking-wider hover:brightness-105 transition flex items-center justify-center gap-2 cursor-pointer"
          >
            {isLoading ? (
              <>
                <Loader2 className="animate-spin" size={18} /> Tek Harita 4 Katman & 7 Işın Çözümleniyor...
              </>
            ) : (
              <>
                <Compass size={18} /> Tek Harita 4 Katman & 7 Işın Analizini Çalıştır
              </>
            )}
          </button>
        </form>

        {result && (
          <div className="space-y-7 animate-in fade-in duration-500">
            {/* 1. Core Bridge: Moon (Past) -> Sun (Personality) -> Ascendant (Soul) */}
            <div className="rounded-3xl bg-black/70 border border-[#D4AF37]/35 p-6 md:p-8 space-y-5">
              <div>
                <span className="text-xs font-bold uppercase tracking-widest text-[#D4AF37]">
                  Alice Bailey • Üçlü Bilinç Köprüsü & Ezoterik Yöneticilikler
                </span>
                <h2 className="text-2xl font-extrabold text-white mt-1">
                  Ay (Geçmiş Kalıp) → Güneş (Kişilik Aracı) → Yükselen (Ruhsal Maksat)
                </h2>
              </div>

              <p className="text-sm text-white/80 leading-relaxed">
                {result.coreBridge.haleviBaileySynthesis}
              </p>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="rounded-2xl bg-slate-900/70 border border-white/10 p-5 space-y-2">
                  <span className="text-[11px] font-bold uppercase text-slate-300">
                    1. Ay • Geçmiş Alışkanlık Kabuğu
                  </span>
                  <h3 className="text-lg font-bold text-white">
                    Ay {result.coreBridge.moonPastPrison.sign} ({result.coreBridge.moonPastPrison.house}. Ev)
                  </h3>
                  <p className="text-xs text-white/75 leading-relaxed">
                    {result.coreBridge.moonPastPrison.veilNote}
                  </p>
                </div>

                <div className="rounded-2xl bg-amber-950/30 border border-[#D4AF37]/30 p-5 space-y-2">
                  <span className="text-[11px] font-bold uppercase text-[#D4AF37]">
                    2. Güneş • Kişilik Aracı
                  </span>
                  <h3 className="text-lg font-bold text-white">
                    Güneş {result.coreBridge.sunPersonality.sign} ({result.coreBridge.sunPersonality.house}. Ev)
                  </h3>
                  <p className="text-xs text-amber-200/90">
                    <strong>Ortodoks:</strong> {result.coreBridge.sunPersonality.rulership.orthodoxRuler}
                    <br />
                    <strong>Ezoterik:</strong> {result.coreBridge.sunPersonality.rulership.esotericRuler}
                  </p>
                  <p className="text-xs text-white/75 leading-relaxed">
                    {result.coreBridge.sunPersonality.rulership.soulAwakeningKey}
                  </p>
                </div>

                <div className="rounded-2xl bg-indigo-950/40 border border-indigo-400/35 p-5 space-y-2">
                  <span className="text-[11px] font-bold uppercase text-indigo-300">
                    3. Yükselen • Ruhun Kuzey Yıldızı
                  </span>
                  <h3 className="text-lg font-bold text-white">
                    Yükselen {result.coreBridge.ascendantSoulPurpose.sign}
                  </h3>
                  <p className="text-xs text-indigo-200/90">
                    <strong>Ezoterik Ruh Yöneticisi:</strong>{' '}
                    {result.coreBridge.ascendantSoulPurpose.rulership.esotericRuler}
                    <br />
                    <strong>Hiyerarşik (Monad):</strong>{' '}
                    {result.coreBridge.ascendantSoulPurpose.rulership.hierarchicalRuler}
                  </p>
                  <p className="text-xs text-white/80 leading-relaxed">
                    {result.coreBridge.ascendantSoulPurpose.rulership.soulAwakeningKey}
                  </p>
                </div>
              </div>
            </div>

            {/* 2. Alice Bailey 7 Rays */}
            <div className="rounded-3xl bg-black/70 border border-indigo-400/30 p-6 md:p-8 space-y-5">
              <div>
                <span className="text-xs font-bold uppercase tracking-widest text-indigo-300">
                  Yedi Işın İلمi (The Seven Rays)
                </span>
                <h2 className="text-2xl font-extrabold text-white mt-1">
                  Ruhsal ve Kişilik Işın Mimariniz
                </h2>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {[
                  { badge: 'Birincil Ruh Işını (Yükselen Hattı)', ray: result.sevenRaysProfile.soulRay },
                  { badge: 'Kişilik İfade Işını (Güneş Hattı)', ray: result.sevenRaysProfile.personalityRay },
                  { badge: 'Zihin & Hizmet Destek Işını', ray: result.sevenRaysProfile.mindBodySupportRay },
                ].map((item, idx) => (
                  <div key={idx} className="rounded-2xl bg-white/5 border border-white/10 p-5 space-y-2">
                    <span className="text-[11px] font-bold uppercase text-[#D4AF37]">{item.badge}</span>
                    <h3 className="text-base font-extrabold text-white">{item.ray.title}</h3>
                    <p className="text-xs text-indigo-200/85 italic">{item.ray.esotericName}</p>
                    <p className="text-xs text-white/80 leading-relaxed">{item.ray.quality}</p>
                    <p className="text-[11px] text-emerald-300/90 pt-1">
                      <strong>Erdem:</strong> {item.ray.virtue}
                    </p>
                    <p className="text-[11px] text-amber-300/85">
                      <strong>Yanılsama (Glamour):</strong> {item.ray.glamourTrap}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            {/* 3. Halevi Single Natal Chart Across 4 Kabbalistic Worlds */}
            <div className="rounded-3xl bg-black/70 border border-[#D4AF37]/30 p-6 md:p-8 space-y-5">
              <div>
                <span className="text-xs font-bold uppercase tracking-widest text-[#D4AF37]">
                  Z’ev ben Shimon Halevi • Tek Doğum Çarkında 4 Âlem Dikey Okuması
                </span>
                <h2 className="text-2xl font-extrabold text-white mt-1">
                  7 Klasik Gezegenin Assiah → Yetzirah → Beriyah → Atzilut Katmanları
                </h2>
              </div>

              <div className="space-y-4">
                {result.fourWorldsSingleWheel.map((pl) => (
                  <div
                    key={pl.planetName}
                    className="rounded-2xl bg-white/[0.04] border border-white/10 p-5 space-y-3"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-2.5">
                      <div className="flex items-center gap-2">
                        <Sparkles size={16} className="text-[#D4AF37]" />
                        <h3 className="text-lg font-extrabold text-white">
                          {pl.planetName} • {pl.sign} {pl.degreeFormatted} ({pl.house}. Ev)
                        </h3>
                      </div>
                      <span className="text-xs font-semibold px-3 py-1 rounded-full bg-[#D4AF37]/15 text-[#D4AF37] border border-[#D4AF37]/30">
                        {pl.sefirahCorrespondence}
                      </span>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                      <div className="rounded-xl bg-amber-950/25 border border-amber-500/20 p-3.5">
                        <strong className="text-amber-300 block mb-1">1. Assiah (Fiziksel Eylem & Olay):</strong>
                        <span className="text-white/80 leading-relaxed">{pl.assiahPhysical}</span>
                      </div>
                      <div className="rounded-xl bg-cyan-950/25 border border-cyan-500/20 p-3.5">
                        <strong className="text-cyan-300 block mb-1">2. Yetzirah (Psikolojik Kalıp & Sınav):</strong>
                        <span className="text-white/80 leading-relaxed">{pl.yetzirahPsychological}</span>
                      </div>
                      <div className="rounded-xl bg-indigo-950/30 border border-indigo-400/25 p-3.5">
                        <strong className="text-indigo-300 block mb-1">3. Beriyah (Ezoterik Ruhsal Niyet):</strong>
                        <span className="text-white/80 leading-relaxed">{pl.beriyahSoulIntent}</span>
                      </div>
                      <div className="rounded-xl bg-purple-950/30 border border-purple-400/25 p-3.5">
                        <strong className="text-purple-300 block mb-1">4. Atzilut (Saf İlahi Arketip):</strong>
                        <span className="text-white/80 leading-relaxed">{pl.atzilutArchetypal}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

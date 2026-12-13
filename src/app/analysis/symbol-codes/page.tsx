"use client";

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import {
  Sparkles,
  Eye,
  Compass,
  KeyRound,
  Zap,
  BookOpen,
  CheckCircle2,
  Clock
} from 'lucide-react';
import AnalysisBackButton from '@/components/ui/AnalysisBackButton';
import { useAuth } from '@/context/AuthContext';
import {
  analyzePersonalSymbolCodes,
  SymbolCodeAnalysisResult,
  PersonalSymbolCodeItem,
  SourceTraditionType
} from '@/features/numerology/engine/SymbolCodeEngine';

const SOURCE_BADGE_STYLES: Record<SourceTraditionType, { color: string; bg: string; border: string }> = {
  'Kadim Kaynak': { color: '#34D399', bg: 'rgba(52,211,153,0.12)', border: 'rgba(52,211,153,0.4)' },
  'Erken 20. yy Klasik': { color: '#D4AF37', bg: 'rgba(212,175,55,0.12)', border: 'rgba(212,175,55,0.4)' },
  '20. yy Batı Numerolojisi': { color: '#38BDF8', bg: 'rgba(56,189,248,0.12)', border: 'rgba(56,189,248,0.4)' },
  'Modern Sentez': { color: '#C084FC', bg: 'rgba(192,132,252,0.12)', border: 'rgba(192,132,252,0.4)' }
};

export default function SymbolCodesAnalysisPage() {
  const router = useRouter();
  const { user, role, isLoading, birthProfile } = useAuth();
  const isAdmin = role === 'admin';

  useEffect(() => {
    if (!isLoading && !isAdmin) {
      router.replace('/analysis');
    }
  }, [isLoading, isAdmin, router]);

  const [fullName, setFullName] = useState('');
  const [birthDate, setBirthDate] = useState('');
  const [birthTime, setBirthTime] = useState('');
  const profilePrefillRef = React.useRef(false);
  const [result, setResult] = useState<SymbolCodeAnalysisResult | null>(null);
  const [selectedBodyId, setSelectedBodyId] = useState<string>('body-karmic-soul');
  const [showAllExpanded, setShowAllExpanded] = useState<boolean>(false);

  const resolvedBirthLocation = React.useMemo(() => {
    const city = birthProfile?.birthCity;
    if (!city) return undefined;
    const lat = typeof city.lat === 'number' ? city.lat : city.latitude;
    const lon = typeof city.lon === 'number' ? city.lon : city.longitude;
    if (typeof lat === 'number' && typeof lon === 'number' && Number.isFinite(lat) && Number.isFinite(lon)) {
      return { lat, lon, name: city.name };
    }
    return undefined;
  }, [birthProfile]);

  useEffect(() => {
    if (!birthProfile || profilePrefillRef.current) return;
    const initName = fullName || birthProfile.fullName || 'Misafir';
    const initBirth = birthDate || birthProfile.birthDate || '';
    const initTime = birthTime || birthProfile.birthTime || '';
    if (!fullName && birthProfile.fullName) setFullName(birthProfile.fullName);
    if (!birthDate && birthProfile.birthDate) setBirthDate(birthProfile.birthDate);
    if (!birthTime && birthProfile.birthTime) setBirthTime(birthProfile.birthTime);
    if (initBirth && !result) {
      const computed = analyzePersonalSymbolCodes(
        initName,
        initBirth,
        initTime || undefined,
        resolvedBirthLocation
      );
      setResult(computed);
      if (initTime && initTime.includes(':')) {
        setSelectedBodyId('birth-time-portal');
      }
    }
    profilePrefillRef.current = true;
  }, [birthProfile, resolvedBirthLocation]);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      const qName = params.get('name');
      const qBirth = params.get('birthDate');
      const qTime = params.get('birthTime');

      if (qBirth) {
        const initialName = qName || (user as any)?.name || (user as any)?.fullName || 'Misafir';
        setFullName(initialName);
        setBirthDate(qBirth);
        if (qTime) setBirthTime(qTime);
        const computed = analyzePersonalSymbolCodes(initialName, qBirth, qTime || undefined, resolvedBirthLocation);
        setResult(computed);
      }
    }
  }, [user, resolvedBirthLocation]);

  const handleAnalyze = (e: React.FormEvent) => {
    e.preventDefault();
    if (!birthDate) return;
    if (typeof window !== 'undefined') {
      localStorage.setItem('7layers_last_numerology_birthdate', birthDate);
      localStorage.setItem('7layers_last_numerology_birthtime', birthTime);
    }
    const computed = analyzePersonalSymbolCodes(fullName || 'Misafir', birthDate, birthTime || undefined, resolvedBirthLocation);
    setResult(computed);
    if (birthTime && birthTime.includes(':')) {
      setSelectedBodyId('birth-time-portal');
    }
  };

  // DOĞUM TARİHİNDEN GELEN 5 ÇEKİRDEK BEDEN HARİTASI KODU (+ Varsa İlk Nefes Saati)
  const coreBodyCodes = result
    ? [
        result.codes.find((c) => c.id === 'body-karmic-soul'),
        result.codes.find((c) => c.id === 'body-field-code'),
        result.codes.find((c) => c.id === 'karmic-debt'),
        result.codes.find((c) => c.id === 'birth-code'),
        result.codes.find((c) => c.id === 'life-path'),
        result.codes.find((c) => c.id === 'planet-ruler'),
        result.codes.find((c) => c.id === 'birth-time-portal')
      ].filter((c): c is PersonalSymbolCodeItem => Boolean(c))
    : [];

  const renderDetailCard = (codeItem: PersonalSymbolCodeItem) => (
    <div
      key={codeItem.id}
      className="rounded-2xl bg-gradient-to-br from-white/[0.06] via-[#0D101B] to-black border p-5 sm:p-7 space-y-5 shadow-xl mt-4"
      style={{ borderColor: `${codeItem.color}55` }}
    >
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-white/10 pb-4">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <span
              className="text-[11px] font-extrabold uppercase tracking-wider px-3 py-0.5 rounded-full border"
              style={{
                color: codeItem.color,
                borderColor: `${codeItem.color}55`,
                backgroundColor: `${codeItem.color}18`
              }}
            >
              {codeItem.layerBadge}
            </span>
            {codeItem.sourceOrigin && (() => {
              const badgeStyle = SOURCE_BADGE_STYLES[codeItem.sourceOrigin.tradition] || SOURCE_BADGE_STYLES['Modern Sentez'];
              return (
                <span
                  className="text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full border"
                  style={{
                    color: badgeStyle.color,
                    borderColor: badgeStyle.border,
                    backgroundColor: badgeStyle.bg
                  }}
                >
                  {codeItem.sourceOrigin.tradition}
                </span>
              );
            })()}
            <span className="text-xs text-gray-400 font-medium">{codeItem.subLabel}</span>
          </div>
          <h3 className="text-xl sm:text-2xl font-extrabold text-white pt-1">
            {codeItem.title}: <span style={{ color: codeItem.color }}>{codeItem.codeValue}</span>
          </h3>
          <p className="text-sm font-semibold text-[#D4AF37]">{codeItem.archetypeTitle}</p>
        </div>

        <div
          className="w-16 h-16 rounded-2xl flex flex-col items-center justify-center border shrink-0 self-start md:self-center"
          style={{
            borderColor: `${codeItem.color}66`,
            backgroundColor: `${codeItem.color}15`
          }}
        >
          <span className="text-[9px] uppercase font-bold text-gray-300">KOD</span>
          <span className="text-xl font-black" style={{ color: codeItem.color }}>
            {codeItem.codeValue}
          </span>
        </div>
      </div>

      {/* Doğrudan Anlam Özeti */}
      <div className="p-4 rounded-xl bg-white/[0.04] border border-white/10">
        <div className="text-xs font-bold uppercase tracking-wider text-[#D4AF37] mb-1 flex items-center gap-1.5">
          <Sparkles size={13} />
          Bu Kod Sizin İçin Ne Anlama Geliyor?
        </div>
        <p className="text-xs sm:text-sm text-gray-200 leading-relaxed">{codeItem.summary}</p>
      </div>

      {/* Hesaplama Formülü & Kaynak Şeffaflığı */}
      <div className="p-3.5 rounded-xl bg-black/45 border border-white/10 space-y-1.5 text-xs">
        <div className="text-gray-300 leading-relaxed">
          <span className="font-bold text-gray-100">Hesaplama: </span>
          {codeItem.calculationFormula}
        </div>
        {codeItem.sourceOrigin && (
          <div className="text-gray-400 leading-relaxed">
            <span className="font-bold text-gray-200">Kaynak ({codeItem.sourceOrigin.tradition}): </span>
            {codeItem.sourceOrigin.citation}
          </div>
        )}
      </div>

      {/* Derin Açıklama Maddeleri */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
        {codeItem.sections.map((sec, idx) => (
          <div
            key={idx}
            className={`p-4 rounded-xl bg-black/50 border border-white/10 space-y-1.5 ${
              codeItem.sections.length % 2 === 1 && idx === codeItem.sections.length - 1
                ? 'md:col-span-2'
                : ''
            }`}
          >
            <h4 className="text-xs sm:text-sm font-bold text-white flex items-center gap-2">
              <CheckCircle2 size={15} style={{ color: codeItem.color }} className="shrink-0" />
              {sec.heading}
            </h4>
            <p className="text-xs sm:text-sm text-gray-300 leading-relaxed whitespace-pre-line">
              {sec.content}
            </p>
          </div>
        ))}
      </div>

      {/* Kadim Sembol & Kutsal Geometri */}
      <div
        className="p-4 rounded-xl border bg-gradient-to-r from-[#D4AF37]/10 via-black/60 to-transparent space-y-2.5"
        style={{ borderColor: `${codeItem.color}55` }}
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-[#D4AF37]">
            <Eye size={15} />
            {codeItem.isCoreSynchronicityCode
              ? 'Kadim Sembol & Üst Benlik Eşzamanlılık Frekansı'
              : 'Kadim Kaynak Sembol & Kutsal Geometri Karşılığı'}
          </div>
          {codeItem.isCoreSynchronicityCode && (
            <div className="flex flex-wrap items-center gap-1.5">
              {codeItem.higherSelfTrigger.clockCodes.map((clk) => (
                <span
                  key={clk}
                  className="px-2.5 py-0.5 rounded-lg bg-[#D4AF37]/20 border border-[#D4AF37]/40 text-[#D4AF37] text-xs font-mono font-bold"
                >
                  {clk}
                </span>
              ))}
            </div>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
          <div className="p-2.5 rounded-lg bg-black/40 border border-white/5">
            <span className="text-gray-400 block text-[10px] uppercase font-bold">
              Kadim Sembol & Arketip:
            </span>
            <span className="text-white font-semibold">{codeItem.higherSelfTrigger.totemSymbol}</span>
          </div>
          <div className="p-2.5 rounded-lg bg-black/40 border border-white/5">
            <span className="text-gray-400 block text-[10px] uppercase font-bold">
              Kutsal Geometri & Kamea Mührü:
            </span>
            <span className="text-white font-semibold">
              {codeItem.higherSelfTrigger.geometricSymbol}
            </span>
          </div>
        </div>
      </div>
    </div>
  );

  if (isLoading || !isAdmin) {
    return <div className="min-h-screen pt-24 pb-24 px-4 sm:px-6 bg-mystic-dark" />;
  }

  return (
    <div className="min-h-screen pt-24 pb-24 px-4 sm:px-6 text-white relative overflow-x-hidden">
      <div className="max-w-6xl mx-auto space-y-8">
        <AnalysisBackButton />

        {/* Başlık Alanı */}
        <div className="text-center max-w-3xl mx-auto">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#D4AF37]/10 border border-[#D4AF37]/30 text-[#D4AF37] text-xs font-bold uppercase tracking-widest mb-4">
            <KeyRound size={14} />
            Kadim Üst Benlik (Fravaşi • Daimon • Tabâ&apos;at-ı Tâmme) Rehberi
          </div>
          <h1 className="text-3xl sm:text-5xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-[#D4AF37] via-amber-100 to-[#D4AF37] mb-3 tracking-tight">
            Üst Benlik Sembol, Kamea &amp; Erk Hayvanı Analizi
          </h1>
          <p className="text-sm sm:text-base text-gray-300 leading-relaxed">
            Birincil kadim kaynaklara göre doğum anınızdan astronomik olarak hesaplanan{' '}
            <span className="text-emerald-400 font-semibold">4 Kültür Erk Hayvanınızı (Yoni • Ongun • Nagual • Daimon)</span>,{' '}
            <span className="text-[#D4AF37] font-semibold">7 Gezegen Kamea (Vefk) Kutsal Sayı Sabitlerinizi</span> ve{' '}
            <span className="text-sky-400 font-semibold">Çekirdek Sayı Arketiplerinizi</span> keşfedin.
          </p>
        </div>

        {/* Giriş Formu */}
        <form
          onSubmit={handleAnalyze}
          className="bg-[#0B0D14]/90 border border-[#D4AF37]/30 rounded-3xl p-6 sm:p-8 shadow-[0_0_40px_rgba(212,175,55,0.1)] backdrop-blur-xl"
        >
          <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-end">
            <div className="md:col-span-5">
              <label className="block text-xs font-bold uppercase tracking-wider text-sky-400 mb-2">
                Doğum Tarihiniz (Beden Haritası Kodları)
              </label>
              <input
                type="date"
                value={birthDate}
                onChange={(e) => setBirthDate(e.target.value)}
                className="w-full px-4 py-3.5 rounded-xl bg-white/5 border border-white/15 text-white focus:outline-none focus:border-sky-400 transition"
                required
              />
            </div>
            <div className="md:col-span-4">
              <label className="block text-xs font-bold uppercase tracking-wider text-teal-400 mb-2">
                Doğum Saati (Opsiyonel • İlk Nefes Kapısı)
              </label>
              <input
                type="time"
                value={birthTime}
                onChange={(e) => setBirthTime(e.target.value)}
                className="w-full px-4 py-3.5 rounded-xl bg-white/5 border border-white/15 text-white focus:outline-none focus:border-teal-400 transition"
              />
            </div>
            <div className="md:col-span-3">
              <button
                type="submit"
                className="w-full py-3.5 px-5 rounded-xl bg-gradient-to-r from-[#D4AF37] to-[#B8860B] hover:from-[#E5C158] hover:to-[#D4AF37] text-black font-extrabold text-sm shadow-lg shadow-[#D4AF37]/25 transition cursor-pointer flex items-center justify-center gap-2"
              >
                <Sparkles size={16} />
                Kodları Çöz
              </button>
            </div>
          </div>
        </form>

        {result && (
          <>
            {/* =====================================================================
                YENİ 1. BÖLÜM: 4 KADİM GELENEKTEN ASTRONOMİK ERK HAYVANLARINIZ
                (Vedik Yoni • Kadim Türk Ongunu • Maya Tzolk'in Nagual • Hermetik Daimon)
               ===================================================================== */}
            <div className="bg-gradient-to-br from-[#121626]/95 via-[#0B0D14]/95 to-black border border-emerald-500/35 rounded-3xl p-6 sm:p-8 space-y-6 shadow-[0_0_35px_rgba(16,185,129,0.09)]">
              <div className="border-b border-white/10 pb-4 space-y-2">
                <div className="inline-flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-emerald-300 bg-emerald-500/10 border border-emerald-500/35 px-3 py-1 rounded-full">
                  <Sparkles size={14} />
                  Birincil Kadim Kaynaklar • 4 Kültürden Astronomik Erk Hayvanı Sentezi
                </div>
                <h2 className="text-xl sm:text-3xl font-extrabold text-white">
                  Üst Benlik Erk Hayvanlarınız &amp; Doğadaki İşaret Dili (Synthemata)
                </h2>
                <p className="text-xs sm:text-sm text-[#FDE68A] font-semibold">
                  Üst Benlik Mührünüz: {result.ancientHigherSelf.higherSelfIdentity.daimonTitle}
                </p>
                <p className="text-xs sm:text-sm text-gray-300 leading-relaxed">
                  {result.ancientHigherSelf.higherSelfIdentity.philosophicalSummary}
                </p>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
                {result.ancientHigherSelf.powerAnimals.map((pa) => (
                  <div
                    key={pa.id}
                    className="rounded-2xl bg-black/55 border p-5 space-y-3.5 flex flex-col justify-between shadow-lg"
                    style={{ borderColor: `${pa.color}55` }}
                  >
                    <div className="space-y-2.5">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span
                          className="text-[10px] font-extrabold uppercase tracking-wider px-2.5 py-0.5 rounded-full border"
                          style={{
                            color: pa.color,
                            borderColor: `${pa.color}55`,
                            backgroundColor: `${pa.color}18`
                          }}
                        >
                          {pa.traditionBadge}
                        </span>
                        <span className="text-[11px] text-gray-400 font-mono">
                          {pa.cosmicCoordinate}
                        </span>
                      </div>

                      <div>
                        <div className="text-xs text-gray-400 font-semibold">{pa.systemTitle}</div>
                        <h3 className="text-lg sm:text-xl font-black text-white mt-0.5" style={{ color: pa.color }}>
                          {pa.animalName}
                        </h3>
                        <div className="text-xs text-amber-200/90 font-semibold mt-0.5">
                          {pa.secondaryDetail}
                        </div>
                        <div className="text-[11px] text-gray-400 mt-0.5">{pa.realmOrElement}</div>
                      </div>

                      <div className="p-3 rounded-xl bg-white/[0.03] border border-white/10 text-xs text-gray-200 leading-relaxed">
                        <strong className="text-white block mb-0.5">✦ Ruhsal Erk &amp; Doğal Yetenek:</strong>
                        {pa.coreGift}
                      </div>

                      <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/25 text-xs text-emerald-100 leading-relaxed">
                        <strong className="text-emerald-300 block mb-0.5">
                          🦅 Rüyada, Doğada veya Sembolde Karşınıza Çıktığında Mesajı:
                        </strong>
                        {pa.whenYouEncounterIt}
                      </div>

                      <div className="p-2.5 rounded-xl bg-rose-500/10 border border-rose-500/25 text-xs text-rose-200 leading-relaxed">
                        <strong className="text-rose-300">⚠️ Gölge Sınavı: </strong>
                        {pa.shadowTest}
                      </div>
                    </div>

                    <div className="text-[11px] text-gray-400 border-t border-white/10 pt-2">
                      <strong className="text-gray-300">Kadim Kaynak:</strong> {pa.sourceCitation}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* =====================================================================
                YENİ 2. BÖLÜM: HAKİKİ KADİM GEZEGEN KAMEA (VEFK) & PİSAGOR SAYI MÜHÜRLERİ
               ===================================================================== */}
            <div className="bg-[#0B0D14]/95 border border-[#D4AF37]/40 rounded-3xl p-6 sm:p-8 space-y-6 shadow-[0_0_30px_rgba(212,175,55,0.08)]">
              <div className="border-b border-white/10 pb-4 space-y-2">
                <div className="inline-flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-[#FDE68A] bg-[#D4AF37]/15 border border-[#D4AF37]/40 px-3 py-1 rounded-full">
                  <KeyRound size={14} />
                  İhvân-ı Safâ • H. C. Agrippa • Pisagor Aritmetik Teolojisi
                </div>
                <h2 className="text-xl sm:text-2xl font-extrabold text-white">
                  Hakiki Kadim Gezegen Kamea (Vefk) &amp; Aritmoloji Sayı Mühürleriniz
                </h2>
                <p className="text-xs sm:text-sm text-gray-300 leading-relaxed">
                  Popüler kültürdeki modern &ldquo;melek sayısı&rdquo; kurgularından farklı olarak; antik Hermetik, İslam Hikmeti (<em>İhvân-ı Safâ</em>) ve Pisagorcu gelenekte gerçek sayı mesajları, yöneticiniz olan gezegenin <strong className="text-[#FDE68A]">Kutsal Kamea (Vefk) Matris Sabitleri</strong> ve <strong className="text-white">Monad–Dekad</strong> yasaları üzerinden okunur:
                </p>
              </div>

              {/* Birincil Kamea Matris Özet Kutusu */}
              <div className="rounded-2xl bg-gradient-to-r from-[#D4AF37]/15 via-black/70 to-purple-950/25 border border-[#D4AF37]/45 p-5 grid grid-cols-1 md:grid-cols-4 gap-4 items-center">
                <div className="md:col-span-2 space-y-1">
                  <span className="text-[10px] font-extrabold uppercase tracking-widest text-[#FDE68A]">
                    BİRİNCİL DAİMON MATRİSİNİZ ({result.ancientHigherSelf.primaryKamea.planet})
                  </span>
                  <h3 className="text-lg sm:text-xl font-black text-white">
                    {result.ancientHigherSelf.primaryKamea.arabicVefkName}
                  </h3>
                  <p className="text-xs text-gray-300">
                    {result.ancientHigherSelf.primaryKamea.hebrewDivineIntelligence}
                  </p>
                </div>
                <div className="p-3 rounded-xl bg-black/60 border border-[#D4AF37]/35 text-center">
                  <div className="text-[10px] uppercase font-bold text-gray-400">Kamea Satır Kodu</div>
                  <div className="text-2xl font-black text-[#FDE68A]">
                    {result.ancientHigherSelf.primaryKamea.rowConstant}
                  </div>
                  <div className="text-[10px] text-gray-400">
                    ({result.ancientHigherSelf.primaryKamea.gridSize} • {result.ancientHigherSelf.primaryKamea.cellCount} Hücre)
                  </div>
                </div>
                <div className="p-3 rounded-xl bg-black/60 border border-purple-400/35 text-center">
                  <div className="text-[10px] uppercase font-bold text-gray-400">Tam Matris Mührü</div>
                  <div className="text-2xl font-black text-purple-300">
                    {result.ancientHigherSelf.primaryKamea.totalSum}
                  </div>
                  <div className="text-[10px] text-gray-400">Kutsal Toplam Sabiti</div>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {result.ancientHigherSelf.sacredNumberSignatures.map((sig, idx) => (
                  <div
                    key={idx}
                    className="p-5 rounded-2xl bg-white/[0.03] border border-white/10 space-y-2.5 flex flex-col justify-between"
                  >
                    <div className="space-y-2">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-300 bg-emerald-500/10 border border-emerald-500/30 px-2 py-0.5 rounded-md">
                          Kadim Kaynak
                        </span>
                        <span className="px-2.5 py-1 rounded-xl bg-[#D4AF37]/15 border border-[#D4AF37]/45 text-[#FDE68A] font-mono text-xs font-black">
                          {sig.code}
                        </span>
                      </div>
                      <h4 className="text-sm sm:text-base font-extrabold text-white">{sig.label}</h4>
                      <div className="text-[11px] text-amber-200/80 font-medium">{sig.originTradition}</div>
                      <p className="text-xs text-gray-300 leading-relaxed pt-1">{sig.meaningWhenSeen}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Üst Görünüm Anahtarı */}
            <div className="flex flex-wrap items-center justify-between gap-3 bg-white/[0.03] border border-white/10 rounded-2xl px-5 py-3.5">
              <p className="text-xs sm:text-sm text-gray-300">
                💡 İstediğiniz kutuya tıklayarak o kodun derin açıklamasını hemen altında okuyabilirsiniz.
              </p>
              <button
                type="button"
                onClick={() => setShowAllExpanded((prev) => !prev)}
                className={`px-4 py-2 rounded-xl text-xs font-bold transition cursor-pointer border flex items-center gap-1.5 ${
                  showAllExpanded
                    ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/50'
                    : 'bg-[#D4AF37]/15 text-[#D4AF37] border-[#D4AF37]/40 hover:bg-[#D4AF37]/25'
                }`}
              >
                <BookOpen size={14} />
                {showAllExpanded ? 'Seçili Kart Görünümüne Dön' : 'Tüm Kodların Açıklamalarını Aynı Anda Aç'}
              </button>
            </div>

            {/* =====================================================================
                1. BÖLÜM: DOĞUM TARİHİNDEN GELEN 5 ÇEKİRDEK BEDEN HARİTASI KODU
               ===================================================================== */}
            <div className="bg-[#0B0D14]/95 border border-sky-500/35 rounded-3xl p-6 sm:p-8 space-y-5 shadow-[0_0_30px_rgba(56,189,248,0.08)]">
              <div className="border-b border-white/10 pb-4 space-y-2">
                <div className="inline-flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-sky-400 bg-sky-500/10 border border-sky-500/30 px-3 py-1 rounded-full">
                  <Compass size={14} />
                  1. Bölüm • Beden Haritası Çekirdek Kodlarınız ({result.birthDate}
                  {result.birthTime ? ` • ${result.birthTime}` : ''})
                </div>
                <h2 className="text-xl sm:text-2xl font-extrabold text-white">
                  Beden Haritası 5 Çekirdek Giriş Kodunuz
                </h2>
                <p className="text-xs sm:text-sm text-gray-300 leading-relaxed">
                  Doğum tarihinizden hesaplanan ve günlük hayatta takip edebileceğiniz çekirdek Beden Haritası kodlarınız (Ruh Özü: <strong className="text-white">{result.summaryMetrics.embeddedRuhKodu}</strong>, Matris Alan Kodu: <strong className="text-yellow-400">{result.summaryMetrics.birthMatrixFieldCode}</strong>, Karmik Kod: <strong className="text-rose-400">{result.summaryMetrics.primaryKarmicCode}</strong>, Doğum & Yaşam Yolu: <strong className="text-sky-400">{result.summaryMetrics.lifePathCode}</strong>, Beden Yöneticisi: <strong className="text-purple-300">{result.summaryMetrics.lifePathPlanetName}</strong>):
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
                {coreBodyCodes.map((item) => {
                  const isSelected = selectedBodyId === item.id && !showAllExpanded;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        setSelectedBodyId(item.id);
                        setShowAllExpanded(false);
                      }}
                      className={`text-left p-4 rounded-2xl border transition-all cursor-pointer flex flex-col justify-between ${
                        isSelected
                          ? 'bg-sky-500/15 border-sky-400 shadow-[0_0_20px_rgba(56,189,248,0.25)] scale-[1.01]'
                          : 'bg-black/50 border-white/10 hover:border-sky-400/50'
                      }`}
                    >
                      <div>
                        <div className="text-[11px] font-bold text-sky-300 uppercase tracking-wider">
                          {item.shortTitle}
                        </div>
                        <div className="text-xs text-gray-300 font-semibold mt-0.5">{item.title}</div>
                      </div>
                      <div className="text-3xl font-black my-3" style={{ color: item.color }}>
                        {item.codeValue}
                      </div>
                      <div className="flex items-center justify-between text-[11px] text-gray-400 border-t border-white/10 pt-2">
                        <span className="truncate">{item.subLabel}</span>
                        <span className="text-sky-400 font-bold shrink-0 ml-1">
                          {isSelected ? 'Açık ▼' : 'Oku →'}
                        </span>
                      </div>
                    </button>
                  );
                })}

                {!result.birthTime && (
                  <div className="p-4 rounded-2xl border border-dashed border-teal-500/35 bg-teal-500/5 flex flex-col justify-between">
                    <div>
                      <div className="text-[11px] font-bold text-teal-400 uppercase tracking-wider flex items-center gap-1">
                        <Clock size={12} />
                        İLK NEFES (DOĞUM SAATİ) KODU
                      </div>
                      <p className="text-xs text-gray-300 mt-1.5 leading-relaxed">
                        Doğum saatinizi biliyorsanız yukarıdaki kutuya girerek <strong>İlk Nefes Kapı Kodunuzu</strong> ve <strong>Keldani Nöbetçi Gezegeninizi</strong> de Beden Haritanıza ekleyebilirsiniz.
                      </p>
                    </div>
                    <span className="text-[10px] text-teal-300/80 font-semibold mt-2">
                      Opsiyonel Beden Saati Kodu
                    </span>
                  </div>
                )}
              </div>

              {(showAllExpanded
                ? coreBodyCodes
                : [coreBodyCodes.find((c) => c.id === selectedBodyId) || coreBodyCodes[0]].filter(Boolean)
              ).map((item) => renderDetailCard(item!))}
            </div>

            {/* =====================================================================
                2. BÖLÜM: GÜNLÜK HAYATTA KARŞINIZA ÇIKAN 3 ÇEKİRDEK EŞZAMANLILIK MESAJI
               ===================================================================== */}
            <div className="bg-[#0B0D14]/95 border border-sky-500/30 rounded-3xl p-6 sm:p-8 space-y-6">
              <div>
                <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-sky-400 mb-1">
                  <Zap size={14} />
                  2. Bölüm • Beden Haritası Canlı Uyanış & Saat Mesajları
                </div>
                <h2 className="text-xl sm:text-2xl font-extrabold text-white">
                  Günlük Hayatta Takip Edeceğiniz 3 Çekirdek Saat & Eşzamanlılık Kodu
                </h2>
                <p className="text-xs sm:text-sm text-gray-400 mt-1">
                  Üst Benliğiniz sizinle rastgele her sayı üzerinden değil, doğrudan yukarıdaki Beden Haritası çekirdek kodlarınız üzerinden konuşur:
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {result.synchronicitySignals.map((sig, index) => (
                  <div
                    key={index}
                    className="p-5 rounded-2xl bg-white/[0.03] border border-white/10 hover:border-sky-400/40 transition space-y-3 flex flex-col justify-between"
                  >
                    <div className="space-y-3">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <span
                            className="inline-block text-[10px] font-extrabold uppercase tracking-wider px-2.5 py-0.5 rounded-md mb-1.5"
                            style={{
                              color: sig.color,
                              backgroundColor: `${sig.color}18`,
                              border: `1px solid ${sig.color}44`
                            }}
                          >
                            {sig.sourceCodeName}
                          </span>
                          <h3 className="text-base font-bold text-white">{sig.title}</h3>
                        </div>
                        <span
                          className="px-2.5 py-1 rounded-xl font-mono text-xs font-black shrink-0 border"
                          style={{
                            color: sig.color,
                            borderColor: `${sig.color}55`,
                            backgroundColor: `${sig.color}15`
                          }}
                        >
                          {sig.code}
                        </span>
                      </div>

                      <div className="text-xs text-gray-400">
                        <strong className="text-gray-200">Eşleşen Sembol / Totem:</strong> {sig.symbolArchetype}
                      </div>

                      <p className="text-xs sm:text-sm text-gray-200 leading-relaxed bg-black/40 p-3.5 rounded-xl border border-white/5">
                        {sig.whenYouSeeIt}
                      </p>
                    </div>

                    <div className="text-xs sm:text-sm text-emerald-300 bg-emerald-500/10 border border-emerald-500/25 p-3 rounded-xl">
                      <strong className="text-emerald-400">Ne Yapmalısınız? </strong>
                      {sig.actionStep}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* KAYNAK & METODOLOJİ ŞEFFAFLIĞI */}
            <div className="bg-[#0B0D14]/90 border border-white/10 rounded-3xl p-5 sm:p-6 space-y-3">
              <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-gray-200">
                <BookOpen size={14} className="text-[#D4AF37]" />
                Kaynak & Metodoloji Şeffaflığı
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs text-gray-300 leading-relaxed">
                <div className="p-3 rounded-xl bg-white/[0.02] border border-emerald-500/20">
                  <strong className="text-emerald-400">Kadim Kaynaklar (Hora • Nakşatra Yoni • 12 Hayvanlı Türk Takvimi • Maya Tzolk&apos;in • Kamea):</strong> Keldani nöbetçi gezegen (<em>Batlamyus, El-Biruni</em>), 27 Ay Nakşatrası 14 Yoni hayvanı (<em>Brihat Parashara Hora Shastra</em>), 21 Mart Nevruz bazlı 12 Hayvanlı Türk Ongun takvimi (<em>Kaşgarlı Mahmud, Kutadgu Bilig</em>), Maya 260 günlük Tzolk&apos;in Nagual mührü (<em>Popol Vuh, GMT 584283</em>) ve 7 Gezegen Kamea/Synthemata sistemleri (<em>İamblikhos De Mysteriis IX, İhvân-ı Safâ, Picatrix, Agrippa</em>) birincil metinlere göre astronomik hesaplanır.
                </div>
                <div className="p-3 rounded-xl bg-white/[0.02] border border-[#D4AF37]/20">
                  <strong className="text-[#D4AF37]">Erken 20. yy Klasik (Cheiro):</strong> 1–9 Gezegen yöneticileri ve Kalde 1–8 bileşik arketipleri <em>Cheiro’s Book of Numbers (1926)</em> ile Hermetik Kabala Sefira eşleştirmelerine dayanır.
                </div>
                <div className="p-3 rounded-xl bg-white/[0.02] border border-sky-500/20">
                  <strong className="text-sky-400">20. yy Batı Pisagor Numerolojisi:</strong> Yaşam Yolu, Doğum Günü, Ruh Güdüsü, Dışsal Aura, Karmik Borç (13/14/16/19), Köprü ve Olgunluk hesapları <em>L. Dow Balliett (1908), Juno Jordan (1965) ve Matthew O. Goodwin (1981)</em> sistematiğini takip eder.
                </div>
                <div className="p-3 rounded-xl bg-white/[0.02] border border-purple-500/20">
                  <strong className="text-purple-300">Modern Sentez:</strong> Doğum Matrisi Eksik Alanı (<em>Lo Shu 3×3 & David A. Phillips, 1992</em>) üzerinden sınır/alan koruma yorumu ve saat eşzamanlılığı sembolleri çağdaş bir farkındalık sentezidir; antik el yazmalarında bu isimlerle geçmez.
                </div>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

"use client";

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import {
  Sparkles,
  Compass,
  KeyRound,
  BookOpen,
  Clock,
  ChevronDown,
  ChevronUp,
  SlidersHorizontal,
  Lock,
  Download,
  Loader2
} from 'lucide-react';
import AnalysisBackButton from '@/components/ui/AnalysisBackButton';
import { useAuth } from '@/context/AuthContext';
import { useAnalysisAccess } from '@/hooks/useAnalysisAccess';
import AuthPromptModal from '@/components/AuthPromptModal';
import { downloadSymbolCodesPDF } from '@/utils/symbolCodesPdfGenerator';
import {
  analyzePersonalSymbolCodes,
  splitSymbolGivenAndSurname,
  SymbolCodeAnalysisResult
} from '@/features/numerology/engine/SymbolCodeEngine';

export default function SymbolCodesAnalysisPage() {
  const router = useRouter();
  const { user, birthProfile } = useAuth();
  const isLoggedIn = Boolean(user);
  const { isUnlocked } = useAnalysisAccess('symbol-codes');

  const [firstName, setFirstName] = useState('');
  const [surname, setSurname] = useState('');
  const [birthDate, setBirthDate] = useState('');
  const [birthTime, setBirthTime] = useState('');
  const [result, setResult] = useState<SymbolCodeAnalysisResult | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [showSources, setShowSources] = useState(false);
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [authModalIntent, setAuthModalIntent] = useState<'preview' | 'checkout'>('preview');
  const [downloadingPdf, setDownloadingPdf] = useState(false);
  const profilePrefillRef = React.useRef(false);

  const resolvedBirthLocation = React.useMemo(() => {
    const city = birthProfile?.birthCity;
    if (!city) return undefined;
    const lat = typeof city.lat === 'number' ? city.lat : city.latitude;
    const lon = typeof city.lon === 'number' ? city.lon : city.longitude;
    if (
      typeof lat === 'number' &&
      typeof lon === 'number' &&
      Number.isFinite(lat) &&
      Number.isFinite(lon)
    ) {
      return { lat, lon, name: city.name };
    }
    return undefined;
  }, [birthProfile]);

  useEffect(() => {
    if (!birthProfile || profilePrefillRef.current) return;
    const fallbackUserName = (user as any)?.fullName || (user as any)?.name || '';
    const rawSavedName = birthProfile.fullName || fallbackUserName || '';
    const sp = splitSymbolGivenAndSurname(rawSavedName);
    const initGiven = firstName || sp.givenNames;
    const initSurname = surname || sp.surname;
    const initBirth = birthDate || birthProfile.birthDate || '';
    const initTime = birthTime || birthProfile.birthTime || '';
    if (!firstName && !surname && rawSavedName) {
      setFirstName(sp.givenNames);
      setSurname(sp.surname);
    }
    if (!birthDate && birthProfile.birthDate) setBirthDate(birthProfile.birthDate);
    if (!birthTime && birthProfile.birthTime) setBirthTime(birthProfile.birthTime);

    if (initBirth) {
      const computed = analyzePersonalSymbolCodes(
        initGiven || 'Misafir',
        initBirth,
        initTime || undefined,
        resolvedBirthLocation,
        initSurname
      );
      setResult(computed);
      setShowForm(false);
    } else {
      setShowForm(true);
    }
    profilePrefillRef.current = true;
  }, [birthProfile, user, resolvedBirthLocation]);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      const qName = params.get('name');
      const qSurname = params.get('surname');
      const qBirth = params.get('birthDate');
      const qTime = params.get('birthTime');

      if (qBirth) {
        const fallbackName = (user as any)?.name || (user as any)?.fullName || '';
        const sp = splitSymbolGivenAndSurname(qName || fallbackName, qSurname || undefined);
        setFirstName(sp.givenNames);
        setSurname(sp.surname);
        setBirthDate(qBirth);
        if (qTime) setBirthTime(qTime);
        const computed = analyzePersonalSymbolCodes(
          sp.givenNames || 'Misafir',
          qBirth,
          qTime || undefined,
          resolvedBirthLocation,
          sp.surname
        );
        setResult(computed);
        setShowForm(false);
      }
    }
  }, [user, resolvedBirthLocation]);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    try {
      const rawDraft = window.sessionStorage.getItem('@7layers_symbol_draft');
      if (rawDraft) {
        const draft = JSON.parse(rawDraft);
        window.sessionStorage.removeItem('@7layers_symbol_draft');
        if (draft?.birthDate) {
          const g = draft.firstName || '';
          const s = draft.surname || '';
          const b = draft.birthDate;
          const t = draft.birthTime || '';
          setFirstName(g);
          setSurname(s);
          setBirthDate(b);
          setBirthTime(t);
          setResult(
            analyzePersonalSymbolCodes(
              g || 'Misafir',
              b,
              t || undefined,
              resolvedBirthLocation,
              s
            )
          );
          setShowForm(false);
          profilePrefillRef.current = true;
        }
      }
    } catch {
      // ignore
    }
  }, [resolvedBirthLocation]);

  const saveSymbolDraftAndPromptAuth = (intent: 'preview' | 'checkout') => {
    try {
      if (typeof window !== 'undefined') {
        window.sessionStorage.setItem(
          '@7layers_symbol_draft',
          JSON.stringify({ firstName, surname, birthDate, birthTime })
        );
      }
    } catch {
      // ignore
    }
    setAuthModalIntent(intent);
    setShowAuthModal(true);
  };

  const handlePurchaseSymbolCodes = () => {
    const combinedName = [firstName.trim(), surname.trim()].filter(Boolean).join(' ');
    const query = new URLSearchParams({
      type: 'symbol-codes',
      fullName: combinedName,
      date: birthDate || '',
      time: birthTime || '12:00',
      email: user?.email || '',
    }).toString();

    if (!isLoggedIn) {
      saveSymbolDraftAndPromptAuth('checkout');
      return;
    }
    router.push(`/checkout/guest?${query}`);
  };

  const handleDownloadPdf = async () => {
    if (!result || downloadingPdf) return;
    setDownloadingPdf(true);
    try {
      await downloadSymbolCodesPDF(result, {
        locationName: resolvedBirthLocation?.name,
      });
    } catch (err) {
      console.warn('Symbol Codes PDF download error:', err);
    } finally {
      setDownloadingPdf(false);
    }
  };

  const handleAnalyze = (e: React.FormEvent) => {
    e.preventDefault();
    if (!birthDate) return;
    const computed = analyzePersonalSymbolCodes(
      firstName || 'Misafir',
      birthDate,
      birthTime || undefined,
      resolvedBirthLocation,
      surname
    );
    setResult(computed);
    setShowForm(false);
  };

  const birthTimePortalItem = result?.codes.find((c) => c.id === 'birth-time-portal');

  return (
    <div className="min-h-screen pt-24 pb-24 px-4 sm:px-6 text-white relative overflow-x-hidden">
      <div className="max-w-5xl mx-auto space-y-8">
        <AnalysisBackButton />

        {/* Başlık */}
        <div className="text-center max-w-3xl mx-auto space-y-3">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#D4AF37]/10 border border-[#D4AF37]/30 text-[#D4AF37] text-xs font-bold uppercase tracking-widest">
            <Sparkles size={14} />
            Kişisel Sembol ve Eşzamanlı Mesaj Sözlüğü
          </div>
          <h1 className="text-3xl sm:text-5xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-[#D4AF37] via-amber-100 to-[#D4AF37] tracking-tight">
            Üst Benlik Sembol &amp; Mesaj Rehberi
          </h1>
          <p className="text-sm sm:text-base text-gray-300 leading-relaxed">
            Günlük hayatta ve rüyalarınızda karşınıza çıktığında size özel anlam taşıyan{' '}
            <span className="text-emerald-400 font-semibold">Rehber Erk Hayvanlarınızı</span> ve{' '}
            <span className="text-[#D4AF37] font-semibold">Kişisel Sayı &amp; Sembol Mesajlarınızı</span> inceleyin.
          </p>
        </div>

        {/* Üst Bilgi Çubuğu veya Form */}
        {result && !showForm ? (
          <div className="flex flex-wrap items-center justify-between gap-3 bg-[#0B0D14]/90 border border-white/10 rounded-2xl px-5 py-3.5">
            <div className="text-xs sm:text-sm text-gray-300">
              <span className="text-gray-400">Analiz Bilgisi:</span>{' '}
              {result.fullName && result.fullName !== 'Misafir' ? (
                <>
                  <strong className="text-[#FDE68A]">{result.fullName}</strong>
                  <span className="text-gray-500"> • </span>
                </>
              ) : null}
              <strong className="text-white">{result.birthDate}</strong>
              {result.birthTime ? (
                <span className="text-emerald-300 font-semibold"> • Saat {result.birthTime}</span>
              ) : (
                <span className="text-amber-300/80"> • Saat girilmedi</span>
              )}
              {resolvedBirthLocation?.name ? (
                <span className="text-gray-400"> • {resolvedBirthLocation.name}</span>
              ) : null}
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {isLoggedIn && isUnlocked && (
                <button
                  type="button"
                  onClick={handleDownloadPdf}
                  disabled={downloadingPdf}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-gradient-to-r from-[#D4AF37] to-[#B8860B] hover:brightness-110 text-xs font-extrabold text-black shadow-md transition cursor-pointer disabled:opacity-60"
                >
                  {downloadingPdf ? (
                    <Loader2 size={14} className="animate-spin" />
                  ) : (
                    <Download size={14} />
                  )}
                  <span>{downloadingPdf ? 'PDF Hazırlanıyor...' : 'PDF Sözlüğümü İndir'}</span>
                </button>
              )}
              <button
                type="button"
                onClick={() => setShowForm(true)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/15 text-xs font-bold text-[#FDE68A] transition cursor-pointer"
              >
                <SlidersHorizontal size={14} />
                Bilgileri Değiştir
              </button>
            </div>
          </div>
        ) : (
          <form
            onSubmit={handleAnalyze}
            className="bg-[#0B0D14]/90 border border-[#D4AF37]/30 rounded-3xl p-6 sm:p-8 shadow-xl backdrop-blur-xl space-y-4"
          >
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-4 items-end">
              <div className="lg:col-span-3">
                <label className="block text-xs font-bold uppercase tracking-wider text-amber-300 mb-2">
                  Öz Adınız (Varsa 2. Adınız)
                </label>
                <input
                  type="text"
                  value={firstName}
                  onChange={(e) => setFirstName(e.target.value)}
                  placeholder="Örn: Ahmet veya Mehmet Ali"
                  className="w-full px-4 py-3.5 rounded-xl bg-white/5 border border-white/15 text-white placeholder:text-gray-500 focus:outline-none focus:border-amber-400 transition"
                />
              </div>
              <div className="lg:col-span-3">
                <label className="block text-xs font-bold uppercase tracking-wider text-amber-300 mb-2">
                  Soyadınız
                </label>
                <input
                  type="text"
                  value={surname}
                  onChange={(e) => setSurname(e.target.value)}
                  placeholder="Örn: Yılmaz"
                  className="w-full px-4 py-3.5 rounded-xl bg-white/5 border border-white/15 text-white placeholder:text-gray-500 focus:outline-none focus:border-amber-400 transition"
                />
              </div>
              <div className="lg:col-span-2">
                <label className="block text-xs font-bold uppercase tracking-wider text-sky-400 mb-2">
                  Doğum Tarihiniz
                </label>
                <input
                  type="date"
                  value={birthDate}
                  onChange={(e) => setBirthDate(e.target.value)}
                  className="w-full px-3.5 py-3.5 rounded-xl bg-white/5 border border-white/15 text-white focus:outline-none focus:border-sky-400 transition"
                  required
                />
              </div>
              <div className="lg:col-span-2">
                <label className="block text-xs font-bold uppercase tracking-wider text-teal-400 mb-2">
                  Doğum Saati (Ops.)
                </label>
                <input
                  type="time"
                  value={birthTime}
                  onChange={(e) => setBirthTime(e.target.value)}
                  className="w-full px-3.5 py-3.5 rounded-xl bg-white/5 border border-white/15 text-white focus:outline-none focus:border-teal-400 transition"
                />
              </div>
              <div className="sm:col-span-2 lg:col-span-2 flex gap-2">
                <button
                  type="submit"
                  className="w-full py-3.5 px-4 rounded-xl bg-gradient-to-r from-[#D4AF37] to-[#B8860B] hover:from-[#E5C158] hover:to-[#D4AF37] text-black font-extrabold text-sm shadow-lg transition cursor-pointer flex items-center justify-center gap-1.5"
                >
                  <Sparkles size={16} />
                  Rehberi Aç
                </button>
              </div>
            </div>
          </form>
        )}

        {result && (
          <>
            {!isLoggedIn ? (
              <div className="bg-gradient-to-br from-[#121626]/95 via-[#0B0D14]/95 to-black border border-[#D4AF37]/40 rounded-3xl p-6 sm:p-10 text-center space-y-5 shadow-2xl">
                <div className="w-14 h-14 rounded-2xl bg-[#D4AF37]/15 border border-[#D4AF37]/35 flex items-center justify-center mx-auto text-[#D4AF37]">
                  <Lock size={26} />
                </div>
                <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-xs font-bold">
                  1. Rehber Hayvanınız ({result.ancientHigherSelf.powerAnimals[0]?.animalName}) &amp; İlk İşaret Kodunuz ({result.higherSelfSignMessages[0]?.signCode}) Hesaplandı
                </div>
                <h2 className="text-xl sm:text-2xl font-extrabold text-white">
                  Ücretsiz Temel Özetinizi Açmak İçin Giriş Yapın
                </h2>
                <p className="text-xs sm:text-sm text-gray-300 max-w-xl mx-auto leading-relaxed">
                  İlk Rehber Erk Hayvanınızın ve birincil Üst Benlik sayı işaretinizin temel mesajını ücretsiz okumak için giriş yapın veya 1 dakikada ücretsiz hesabınızı oluşturun.
                </p>
                <button
                  type="button"
                  onClick={() => saveSymbolDraftAndPromptAuth('preview')}
                  className="px-7 py-3.5 rounded-xl bg-gradient-to-r from-[#D4AF37] to-[#B8860B] hover:brightness-110 text-black font-extrabold text-sm shadow-lg shadow-[#D4AF37]/20 cursor-pointer"
                >
                  Ücretsiz Giriş Yap / Üye Ol
                </button>
              </div>
            ) : (
              <>
                {/* =====================================================================
                    1. BÖLÜM: DOĞADA VE RÜYADA KARŞINIZA ÇIKAN 4 REHBER ERK HAYVANINIZ
                   ===================================================================== */}
                <div className="bg-gradient-to-br from-[#121626]/95 via-[#0B0D14]/95 to-black border border-emerald-500/30 rounded-3xl p-6 sm:p-8 space-y-6 shadow-xl">
                  <div className="border-b border-white/10 pb-4 space-y-2">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="inline-flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-emerald-300 bg-emerald-500/10 border border-emerald-500/30 px-3 py-1 rounded-full">
                        <Compass size={14} />
                        1. Bölüm • Rehber Erk Hayvanı Mesajlarınız
                      </div>
                      {!isUnlocked ? (
                        <span className="text-xs px-3 py-1 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 font-semibold">
                          Ücretsiz Önizleme (1 / 4 Rehber Hayvan Açık)
                        </span>
                      ) : (
                        <span className="text-xs px-3 py-1 rounded-full bg-[#D4AF37]/15 border border-[#D4AF37]/40 text-[#FDE68A] font-semibold">
                          ✓ Tam Rehber Açık
                        </span>
                      )}
                    </div>
                    <h2 className="text-xl sm:text-2xl font-extrabold text-white">
                      Doğada ve Rüyada Size Mesaj Taşıyan 4 Rehber Hayvanınız
                    </h2>
                    <p className="text-xs sm:text-sm text-gray-300 leading-relaxed">
                      {result.ancientHigherSelf.higherSelfIdentity.philosophicalSummary}
                    </p>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    {(isUnlocked
                      ? result.ancientHigherSelf.powerAnimals
                      : result.ancientHigherSelf.powerAnimals.slice(0, 1)
                    ).map((pa) => (
                      <div
                        key={pa.id}
                        className="rounded-2xl bg-black/55 border p-5 space-y-3.5 flex flex-col justify-between"
                        style={{ borderColor: `${pa.color}45` }}
                      >
                        <div className="space-y-3">
                          <div className="flex items-center justify-between gap-2">
                            <span
                              className="text-[11px] font-bold px-2.5 py-0.5 rounded-full border"
                              style={{
                                color: pa.color,
                                borderColor: `${pa.color}55`,
                                backgroundColor: `${pa.color}15`
                              }}
                            >
                              {pa.traditionBadge}
                            </span>
                            <span className="text-[11px] text-gray-400">{pa.cosmicCoordinate}</span>
                          </div>

                          <div>
                            <div className="text-xs text-gray-400">{pa.systemTitle}</div>
                            <h3
                              className="text-xl sm:text-2xl font-black mt-0.5"
                              style={{ color: pa.color }}
                            >
                              {pa.animalName}
                            </h3>
                            <div className="text-xs text-amber-200/90 font-medium mt-0.5">
                              {pa.secondaryDetail}
                            </div>
                          </div>

                          <div className="p-3.5 rounded-xl bg-white/[0.03] border border-white/10 text-xs sm:text-sm text-gray-200 leading-relaxed">
                            <strong className="text-white block mb-1">✦ Temsil Ettiği Öz Güç:</strong>
                            {pa.coreGift}
                          </div>

                          <div className="p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-500/25 text-xs sm:text-sm text-emerald-100 leading-relaxed">
                            <strong className="text-emerald-300 block mb-1">
                              🌿 Rüyada veya Günlük Hayatta Karşınıza Çıktığında Mesajı:
                            </strong>
                            {pa.whenYouEncounterIt}
                          </div>

                          <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/20 text-xs text-rose-200 leading-relaxed">
                            <strong className="text-rose-300">Dikkat Uyarısı: </strong>
                            {pa.shadowTest}
                          </div>
                        </div>
                      </div>
                    ))}

                    {!isUnlocked &&
                      result.ancientHigherSelf.powerAnimals.slice(1).map((pa) => (
                        <div
                          key={pa.id}
                          onClick={handlePurchaseSymbolCodes}
                          className="rounded-2xl bg-black/45 border border-dashed border-white/15 hover:border-[#D4AF37]/50 p-5 flex flex-col justify-between gap-4 cursor-pointer transition group"
                        >
                          <div className="space-y-2.5">
                            <div className="flex items-center justify-between gap-2">
                              <span
                                className="text-[11px] font-bold px-2.5 py-0.5 rounded-full border"
                                style={{
                                  color: pa.color,
                                  borderColor: `${pa.color}55`,
                                  backgroundColor: `${pa.color}15`
                                }}
                              >
                                {pa.traditionBadge}
                              </span>
                              <span className="inline-flex items-center gap-1 text-[11px] font-bold text-[#FDE68A]">
                                <Lock size={12} /> Kilitli
                              </span>
                            </div>
                            <div className="text-xs text-gray-400">{pa.systemTitle}</div>
                            <div className="text-lg font-extrabold text-white/40 blur-[5px] select-none">
                              {pa.animalName}
                            </div>
                            <p className="text-xs text-gray-400 leading-relaxed">
                              Bu kadim gelenekteki kişisel rehber hayvanınızı, rüya/eşzamanlılık mesajını ve gölge sınavını görmek için tam rehberi açın.
                            </p>
                          </div>
                          <span className="text-xs font-bold text-[#D4AF37] group-hover:underline">
                            Tam Rehberle Kilidi Aç (333 TL) →
                          </span>
                        </div>
                      ))}
                  </div>
                </div>

                {/* =====================================================================
                    2. BÖLÜM: KİŞİSEL SAYI VE SEMBOL MESAJ SÖZLÜĞÜNÜZ (6 CANLI İŞARET)
                   ===================================================================== */}
                <div className="bg-[#0B0D14]/95 border border-[#D4AF37]/35 rounded-3xl p-6 sm:p-8 space-y-6 shadow-xl">
                  <div className="border-b border-white/10 pb-4 space-y-2">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="inline-flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-[#FDE68A] bg-[#D4AF37]/15 border border-[#D4AF37]/35 px-3 py-1 rounded-full">
                        <KeyRound size={14} />
                        2. Bölüm • Kişisel Sayı &amp; Sembol Mesaj Sözlüğünüz
                      </div>
                      {!isUnlocked && (
                        <span className="text-xs px-3 py-1 rounded-full bg-amber-500/15 border border-amber-500/30 text-amber-300 font-semibold">
                          Ücretsiz Önizleme (1 / 6 Kişisel İşaret Açık)
                        </span>
                      )}
                    </div>
                    <h2 className="text-xl sm:text-2xl font-extrabold text-white">
                      Bu Sayı veya Sembolleri Gördüğünüzde Üst Benliğiniz Ne Mesaj Veriyor?
                    </h2>
                    <p className="text-xs sm:text-sm text-gray-300 leading-relaxed">
                      Saatte, plakada, kapı numarasında, fişte veya rüyanızda size özel aşağıdaki 6 işaret dikkat çekecek şekilde karşınıza çıktığında, o anki anlamı ve uygulamanız gereken adım:
                    </p>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    {(isUnlocked
                      ? result.higherSelfSignMessages
                      : result.higherSelfSignMessages.slice(0, 1)
                    ).map((msg) => (
                      <div
                        key={msg.id}
                        className="p-5 rounded-2xl bg-black/50 border space-y-3.5 flex flex-col justify-between"
                        style={{ borderColor: `${msg.color}45` }}
                      >
                        <div className="space-y-3">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <span
                              className="text-[11px] font-bold px-2.5 py-0.5 rounded-full border"
                              style={{
                                color: msg.color,
                                borderColor: `${msg.color}55`,
                                backgroundColor: `${msg.color}15`
                              }}
                            >
                              {msg.roleBadge}
                            </span>
                            <span
                              className="px-3 py-1 rounded-xl font-mono text-xs sm:text-sm font-black border"
                              style={{
                                color: '#FDE68A',
                                borderColor: `${msg.color}65`,
                                backgroundColor: 'rgba(212,175,55,0.12)'
                              }}
                            >
                              {msg.signCode}
                            </span>
                          </div>

                          <div>
                            <h3 className="text-lg font-extrabold text-white">{msg.title}</h3>
                            <div className="text-xs text-amber-200/90 font-medium mt-0.5">
                              Eşlik Eden Sembol: <span className="text-white">{msg.associatedSymbol}</span>
                            </div>
                          </div>

                          <div className="p-3.5 rounded-xl bg-white/[0.03] border border-white/10 text-xs sm:text-sm text-gray-200 leading-relaxed">
                            <strong className="text-[#FDE68A] block mb-1">
                              ✦ Karşınıza Çıktığında Üst Benliğinizin Mesajı:
                            </strong>
                            {msg.whenSeenMessage}
                          </div>

                          <div className="p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-500/25 text-xs sm:text-sm text-emerald-100 leading-relaxed">
                            <strong className="text-emerald-300 block mb-1">
                              ➜ O An Yapmanız Gereken Adım:
                            </strong>
                            {msg.immediateAction}
                          </div>
                        </div>
                      </div>
                    ))}

                    {!isUnlocked &&
                      result.higherSelfSignMessages.slice(1).map((msg) => (
                        <div
                          key={msg.id}
                          onClick={handlePurchaseSymbolCodes}
                          className="p-5 rounded-2xl bg-black/40 border border-dashed border-white/15 hover:border-[#D4AF37]/50 flex flex-col justify-between gap-3 cursor-pointer transition group"
                        >
                          <div className="space-y-2">
                            <div className="flex items-center justify-between gap-2">
                              <span
                                className="text-[11px] font-bold px-2.5 py-0.5 rounded-full border"
                                style={{
                                  color: msg.color,
                                  borderColor: `${msg.color}55`,
                                  backgroundColor: `${msg.color}15`
                                }}
                              >
                                {msg.roleBadge}
                              </span>
                              <span className="inline-flex items-center gap-1 text-[11px] font-bold text-[#FDE68A]">
                                <Lock size={12} /> Kilitli İşaret
                              </span>
                            </div>
                            <div className="text-base font-extrabold text-white/45 blur-[4px] select-none">
                              {msg.signCode} • {msg.associatedSymbol}
                            </div>
                            <p className="text-xs text-gray-400 leading-relaxed">
                              Size özel bu saat/sayı kodunu ve eşlik eden sembolü gördüğünüzde Üst Benliğinizin ne mesaj verdiğini okumak için kilidi açın.
                            </p>
                          </div>
                          <span className="text-xs font-bold text-[#D4AF37] group-hover:underline">
                            Mesajı Gör (333 TL • 24 Saat Sınırsız) →
                          </span>
                        </div>
                      ))}
                  </div>
                </div>

                {/* KİLİTLİYSE: 333 TL SATIN ALMA KARTI | AÇIKSA: 3. BÖLÜM DOĞUM SAATİ NÖBETÇİSİ */}
                {!isUnlocked ? (
                  <div className="bg-gradient-to-br from-[#D4AF37]/15 via-[#0B0D14]/95 to-emerald-950/30 border border-[#D4AF37]/45 rounded-3xl p-6 sm:p-9 text-center space-y-4 shadow-2xl">
                    <div className="w-14 h-14 rounded-2xl bg-[#D4AF37]/15 border border-[#D4AF37]/35 flex items-center justify-center mx-auto text-[#D4AF37]">
                      <Lock size={26} />
                    </div>
                    <div className="text-xs font-extrabold uppercase tracking-widest text-[#FDE68A]">
                      333 • Üst Benlik Eşzamanlılık Frekansı
                    </div>
                    <h3 className="text-xl sm:text-2xl font-extrabold text-white">
                      4 Rehber Erk Hayvanı, 6 Kişisel Saat/Sayı Mesajı &amp; Doğum Dakikası Gökyüzü Elçisi
                    </h3>
                    <p className="text-xs sm:text-sm text-gray-300 max-w-2xl mx-auto leading-relaxed">
                      Vedik Ay Durağı, 12 Hayvanlı Kadim Türk Ongunu, Maya Kutsal Doğum Hayvanı, Hermetik Gezegen Elçisi, size özel 6 sayı-sembol sözlüğü ve doğduğunuz dakikanın Keldani gökyüzü nöbetçi gezegenini açın; <strong>kişisel PDF başucu sözlüğünüzü indirip ömür boyu saklayın</strong> ve 24 saat boyunca yakınlarınız için de sınırsız sorgulama yapın.
                    </p>
                    <div className="pt-1 flex flex-col sm:flex-row items-center justify-center gap-3">
                      <button
                        type="button"
                        onClick={handlePurchaseSymbolCodes}
                        className="px-7 py-4 rounded-2xl bg-gradient-to-r from-[#D4AF37] via-[#F59E0B] to-[#D4AF37] hover:brightness-110 text-black font-extrabold text-sm shadow-lg shadow-[#D4AF37]/25 cursor-pointer inline-flex items-center gap-2"
                      >
                        <Lock size={16} />
                        <span>Tam Rehberi &amp; PDF Sözlüğü Aç (333 TL • 24 Saat)</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => router.push('/membership')}
                        className="px-5 py-3.5 rounded-2xl bg-white/5 hover:bg-white/10 border border-white/15 text-xs sm:text-sm font-bold text-[#FDE68A] cursor-pointer"
                      >
                        👑 Usta (VIP) Üyelikle Tüm Analizleri Ücretsiz Aç
                      </button>
                    </div>
                  </div>
                ) : birthTimePortalItem ? (
                  <div className="bg-[#0B0D14]/95 border border-teal-500/35 rounded-3xl p-6 sm:p-8 space-y-4">
                    <div className="inline-flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-teal-300 bg-teal-500/10 border border-teal-500/30 px-3 py-1 rounded-full">
                      <Clock size={14} />
                      3. Bölüm • Doğduğunuz Dakikanın Mesaj Kanalı
                    </div>
                    <h2 className="text-xl sm:text-2xl font-extrabold text-white">
                      Gökyüzü Nöbetçi Gezegeniniz:{' '}
                      <span className="text-teal-300">
                        {result.summaryMetrics.chaldeanHourPlanet}
                      </span>{' '}
                      ({result.summaryMetrics.isDayBirth ? 'Gündüz Doğumu' : 'Gece Doğumu'})
                    </h2>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs sm:text-sm text-gray-200 leading-relaxed">
                      <div className="p-4 rounded-2xl bg-white/[0.03] border border-white/10">
                        <strong className="text-teal-300 block mb-1">
                          ✦ İşaretlerin En Açık Geldiği Vakitler:
                        </strong>
                        Doğduğunuz dakika gökyüzünde nöbette olan{' '}
                        <strong className="text-white">
                          {result.summaryMetrics.chaldeanHourPlanet}
                        </strong>{' '}
                        gezegeni sizin özel haberleşme kanalınızdır. Gün içinde bu gezegenin saatlerinde aklınıza düşen ani fikirler, gelen telefonlar ve karşılaştığınız semboller doğrudan yol gösterici mesaj taşır.
                      </div>
                      <div className="p-4 rounded-2xl bg-white/[0.03] border border-white/10">
                        <strong className="text-amber-300 block mb-1">
                          ✦ {result.summaryMetrics.isDayBirth ? 'Gündüz Doğumu Mesaj Biçimi:' : 'Gece Doğumu Mesaj Biçimi:'}
                        </strong>
                        {result.summaryMetrics.isDayBirth
                          ? 'Güneş ufkun üzerindeyken doğduğunuz için üst benlik mesajlarınız size çoğunlukla dış dünyadan; insanların kurduğu bir cümle, karşınıza çıkan açık bir fırsat veya görsel bir sembol üzerinden gelir.'
                          : 'Güneş battıktan sonra doğduğunuz için en güçlü üst benlik mesajlarınız rüyalar, uykuya geçiş anındaki içe doğuşlar ve yalnız kaldığınızda beliren sessiz sezgiler üzerinden gelir.'}
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="bg-teal-500/5 border border-dashed border-teal-500/30 rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3 text-xs sm:text-sm text-gray-300">
                    <div className="flex items-center gap-2">
                      <Clock size={16} className="text-teal-400 shrink-0" />
                      <span>
                        Doğum saatinizi biliyorsanız ekleyerek <strong>Doğum Dakikası Gökyüzü Elçinizi</strong> ve <strong>Mesaj Alma Biçiminizi</strong> de görebilirsiniz.
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => setShowForm(true)}
                      className="px-3 py-1.5 rounded-xl bg-teal-500/15 border border-teal-400/35 text-teal-300 text-xs font-bold cursor-pointer"
                    >
                      Saat Ekle
                    </button>
                  </div>
                )}

                {/* =====================================================================
                    EN ALTTA TEK BÜTÜN HALİNDE KAYNAKÇA VE YARARLANILAN EKOLLER
                   ===================================================================== */}
                <div className="bg-[#0B0D14]/85 border border-white/10 rounded-2xl overflow-hidden">
                  <button
                    type="button"
                    onClick={() => setShowSources((prev) => !prev)}
                    className="w-full px-5 py-4 flex items-center justify-between text-left text-xs sm:text-sm font-bold text-gray-300 hover:text-white transition cursor-pointer"
                  >
                    <span className="flex items-center gap-2">
                      <BookOpen size={15} className="text-[#D4AF37]" />
                      Yararlanılan Kaynaklar ve Ekoller
                    </span>
                    {showSources ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                  </button>
                  {showSources && (
                    <div className="px-5 pb-5 pt-2 text-xs text-gray-400 leading-relaxed border-t border-white/5">
                      Bu rehberdeki sembol ve sayı mesajları; Vedik astronomideki 27 Ay Durağı (Nakşatra) doğa arketipleri, Kaşgarlı Mahmud (<em>Dîvânu Lugâti’t-Türk</em>) ve Yusuf Has Hacib (<em>Kutadgu Bilig</em>) tarafından aktarılan 21 Mart ekinoksu esaslı 12 Hayvanlı Kadim Türk Takvimi, 260 günlük Maya Kutsal Doğum Takvimi (<em>Tzolk&apos;in</em>), Batlamyus ve El-Birûnî&apos;nin astronomik gezegen saatleri sistemi, İhvân-ı Safâ risalelerindeki 7 gezegen sayı kareleri, Pisagor sayı ilkeleri, Antik Çin Lo Shu matrisi, Cheiro&apos;nun Kalde bileşik sembol tabletleri ve Klasik Batı Numerolojisi literatürü (L. Dow Balliett, Juno Jordan, Faith Javane &amp; Dusty Bunker, Matthew O. Goodwin, David A. Phillips) bir arada sentezlenerek hazırlanmıştır.
                    </div>
                  )}
                </div>
              </>
            )}
          </>
        )}

        <AuthPromptModal
          isOpen={showAuthModal}
          onClose={() => setShowAuthModal(false)}
          title={
            authModalIntent === 'checkout'
              ? 'Rehberi Açmak İçin Giriş Yapın'
              : 'Ücretsiz Önizlemenizi Açmak İçin Giriş Yapın'
          }
          description={
            authModalIntent === 'checkout'
              ? 'Satın alacağınız 24 saatlik sınırsız Üst Benlik Sembol & Mesaj Rehberi erişiminin hem Web hem Mobil hesabınıza anında tanımlanması için lütfen giriş yapın veya ücretsiz üye olun.'
              : 'İlk Rehber Erk Hayvanınızı ve birincil Üst Benlik sayı işaretinizi ücretsiz okumak için lütfen giriş yapın veya ücretsiz hesabınızı oluşturun.'
          }
          redirectUrl="/analysis/symbol-codes"
        />
      </div>
    </div>
  );
}

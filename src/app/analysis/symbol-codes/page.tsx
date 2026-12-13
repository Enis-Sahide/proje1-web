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
  SlidersHorizontal
} from 'lucide-react';
import AnalysisBackButton from '@/components/ui/AnalysisBackButton';
import { useAuth } from '@/context/AuthContext';
import {
  analyzePersonalSymbolCodes,
  SymbolCodeAnalysisResult
} from '@/features/numerology/engine/SymbolCodeEngine';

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
  const [result, setResult] = useState<SymbolCodeAnalysisResult | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [showSources, setShowSources] = useState(false);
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
    const initName = fullName || birthProfile.fullName || 'Misafir';
    const initBirth = birthDate || birthProfile.birthDate || '';
    const initTime = birthTime || birthProfile.birthTime || '';
    if (!fullName && birthProfile.fullName) setFullName(birthProfile.fullName);
    if (!birthDate && birthProfile.birthDate) setBirthDate(birthProfile.birthDate);
    if (!birthTime && birthProfile.birthTime) setBirthTime(birthProfile.birthTime);

    if (initBirth) {
      const computed = analyzePersonalSymbolCodes(
        initName,
        initBirth,
        initTime || undefined,
        resolvedBirthLocation
      );
      setResult(computed);
      setShowForm(false);
    } else {
      setShowForm(true);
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
        const computed = analyzePersonalSymbolCodes(
          initialName,
          qBirth,
          qTime || undefined,
          resolvedBirthLocation
        );
        setResult(computed);
        setShowForm(false);
      }
    }
  }, [user, resolvedBirthLocation]);

  const handleAnalyze = (e: React.FormEvent) => {
    e.preventDefault();
    if (!birthDate) return;
    const computed = analyzePersonalSymbolCodes(
      fullName || 'Misafir',
      birthDate,
      birthTime || undefined,
      resolvedBirthLocation
    );
    setResult(computed);
    setShowForm(false);
  };

  if (isLoading || !isAdmin) {
    return <div className="min-h-screen pt-24 pb-24 px-4 sm:px-6 bg-mystic-dark" />;
  }

  const birthTimePortalItem = result?.codes.find((c) => c.id === 'birth-time-portal');

  return (
    <div className="min-h-screen pt-24 pb-24 px-4 sm:px-6 text-white relative overflow-x-hidden">
      <div className="max-w-5xl mx-auto space-y-8">
        <AnalysisBackButton />

        {/* Başlık */}
        <div className="text-center max-w-3xl mx-auto space-y-3">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#D4AF37]/10 border border-[#D4AF37]/30 text-[#D4AF37] text-xs font-bold uppercase tracking-widest">
            <Sparkles size={14} />
            Doğum Anınıza Özel Sembol ve İşaret Rehberi
          </div>
          <h1 className="text-3xl sm:text-5xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-[#D4AF37] via-amber-100 to-[#D4AF37] tracking-tight">
            Üst Benlik Erk Hayvanları &amp; Sayı İşaretleri
          </h1>
          <p className="text-sm sm:text-base text-gray-300 leading-relaxed">
            Doğduğunuz gün ve saatteki gökyüzü konumlarına göre size rehberlik eden{' '}
            <span className="text-emerald-400 font-semibold">Erk Hayvanlarınızı</span> ve günlük hayatta dikkat etmeniz gereken{' '}
            <span className="text-[#D4AF37] font-semibold">Kişisel Sayı İşaretlerinizi</span> sade ve anlaşılır dille inceleyin.
          </p>
        </div>

        {/* Üst Bilgi Çubuğu veya Form */}
        {result && !showForm ? (
          <div className="flex flex-wrap items-center justify-between gap-3 bg-[#0B0D14]/90 border border-white/10 rounded-2xl px-5 py-3.5">
            <div className="text-xs sm:text-sm text-gray-300">
              <span className="text-gray-400">Hesaplanan Doğum Bilgisi:</span>{' '}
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
            <button
              type="button"
              onClick={() => setShowForm(true)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/15 text-xs font-bold text-[#FDE68A] transition cursor-pointer"
            >
              <SlidersHorizontal size={14} />
              Bilgileri Değiştir
            </button>
          </div>
        ) : (
          <form
            onSubmit={handleAnalyze}
            className="bg-[#0B0D14]/90 border border-[#D4AF37]/30 rounded-3xl p-6 sm:p-8 shadow-xl backdrop-blur-xl space-y-4"
          >
            <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-end">
              <div className="md:col-span-5">
                <label className="block text-xs font-bold uppercase tracking-wider text-sky-400 mb-2">
                  Doğum Tarihiniz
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
                  Doğum Saati (Opsiyonel)
                </label>
                <input
                  type="time"
                  value={birthTime}
                  onChange={(e) => setBirthTime(e.target.value)}
                  className="w-full px-4 py-3.5 rounded-xl bg-white/5 border border-white/15 text-white focus:outline-none focus:border-teal-400 transition"
                />
              </div>
              <div className="md:col-span-3 flex gap-2">
                <button
                  type="submit"
                  className="w-full py-3.5 px-5 rounded-xl bg-gradient-to-r from-[#D4AF37] to-[#B8860B] hover:from-[#E5C158] hover:to-[#D4AF37] text-black font-extrabold text-sm shadow-lg transition cursor-pointer flex items-center justify-center gap-2"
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
            {/* =====================================================================
                1. BÖLÜM: DOĞADAKİ 4 REHBER HAYVANINIZ
               ===================================================================== */}
            <div className="bg-gradient-to-br from-[#121626]/95 via-[#0B0D14]/95 to-black border border-emerald-500/30 rounded-3xl p-6 sm:p-8 space-y-6 shadow-xl">
              <div className="border-b border-white/10 pb-4 space-y-2">
                <div className="inline-flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-emerald-300 bg-emerald-500/10 border border-emerald-500/30 px-3 py-1 rounded-full">
                  <Compass size={14} />
                  1. Bölüm • Rehber Erk Hayvanlarınız
                </div>
                <h2 className="text-xl sm:text-2xl font-extrabold text-white">
                  Sizi Temsil Eden ve Mesaj Taşıyan 4 Rehber Hayvanınız
                </h2>
                <p className="text-xs sm:text-sm text-gray-300 leading-relaxed">
                  {result.ancientHigherSelf.higherSelfIdentity.philosophicalSummary}
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {result.ancientHigherSelf.powerAnimals.map((pa) => (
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
                        <strong className="text-white block mb-1">✦ Doğal Gücünüz:</strong>
                        {pa.coreGift}
                      </div>

                      <div className="p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-500/25 text-xs sm:text-sm text-emerald-100 leading-relaxed">
                        <strong className="text-emerald-300 block mb-1">
                          🌿 Rüyada veya Günlük Hayatta Karşınıza Çıktığında:
                        </strong>
                        {pa.whenYouEncounterIt}
                      </div>

                      <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/20 text-xs text-rose-200 leading-relaxed">
                        <strong className="text-rose-300">Dikkat Edeceğiniz Nokta: </strong>
                        {pa.shadowTest}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* =====================================================================
                2. BÖLÜM: KİŞİSEL SAYI İŞARETLERİNİZ
               ===================================================================== */}
            <div className="bg-[#0B0D14]/95 border border-[#D4AF37]/35 rounded-3xl p-6 sm:p-8 space-y-6 shadow-xl">
              <div className="border-b border-white/10 pb-4 space-y-2">
                <div className="inline-flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-[#FDE68A] bg-[#D4AF37]/15 border border-[#D4AF37]/35 px-3 py-1 rounded-full">
                  <KeyRound size={14} />
                  2. Bölüm • Kişisel Sayı İşaretleriniz
                </div>
                <h2 className="text-xl sm:text-2xl font-extrabold text-white">
                  Günlük Hayatta Size Mesaj Taşıyan 3 Gerçek Sayınız
                </h2>
                <p className="text-xs sm:text-sm text-gray-300 leading-relaxed">
                  Herkes için aynı olan kalıp saat yorumları yerine; doğrudan koruyucu gezegeninizin (
                  <strong className="text-[#FDE68A]">
                    {result.ancientHigherSelf.primaryKamea.planet}
                  </strong>
                  ) kadim sayı tablosundan ve doğum tarihinizden çıkan kişisel sayılarınız:
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {result.ancientHigherSelf.sacredNumberSignatures.map((sig, idx) => (
                  <div
                    key={idx}
                    className="p-5 rounded-2xl bg-white/[0.03] border border-white/10 space-y-3 flex flex-col justify-between"
                  >
                    <div className="space-y-2.5">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs text-amber-200/90 font-semibold">
                          {sig.subtitle}
                        </span>
                        <span className="px-3.5 py-1.5 rounded-xl bg-[#D4AF37]/15 border border-[#D4AF37]/45 text-[#FDE68A] font-mono text-lg font-black">
                          {sig.code}
                        </span>
                      </div>
                      <h3 className="text-base font-extrabold text-white">{sig.label}</h3>
                      <p className="text-xs sm:text-sm text-gray-300 leading-relaxed">
                        {sig.meaningWhenSeen}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* =====================================================================
                3. BÖLÜM: DOĞUM SAATİ GÖKYÜZÜ NÖBETÇİNİZ & GECE/GÜNDÜZ DOĞUMU
               ===================================================================== */}
            {birthTimePortalItem ? (
              <div className="bg-[#0B0D14]/95 border border-teal-500/35 rounded-3xl p-6 sm:p-8 space-y-4">
                <div className="inline-flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-teal-300 bg-teal-500/10 border border-teal-500/30 px-3 py-1 rounded-full">
                  <Clock size={14} />
                  3. Bölüm • Doğduğunuz Dakikanın Gökyüzü Etkisi
                </div>
                <h2 className="text-xl sm:text-2xl font-extrabold text-white">
                  Doğum Saati Koruyucu Gezegeniniz:{' '}
                  <span className="text-teal-300">
                    {result.summaryMetrics.chaldeanHourPlanet}
                  </span>{' '}
                  ({result.summaryMetrics.isDayBirth ? 'Gündüz Doğumu' : 'Gece Doğumu'})
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs sm:text-sm text-gray-200 leading-relaxed">
                  <div className="p-4 rounded-2xl bg-white/[0.03] border border-white/10">
                    <strong className="text-teal-300 block mb-1">
                      ✦ Gün İçindeki Şanslı Vakitleriniz:
                    </strong>
                    Doğduğunuz dakika gökyüzünde nöbette olan{' '}
                    <strong className="text-white">
                      {result.summaryMetrics.chaldeanHourPlanet}
                    </strong>{' '}
                    gezegeni, önemli başlangıçlar ve zor kararlar için sizin doğal destekçinizdir. Gün içinde bu gezegenin saatleri sizin için ekstra akıcı çalışır.
                  </div>
                  <div className="p-4 rounded-2xl bg-white/[0.03] border border-white/10">
                    <strong className="text-amber-300 block mb-1">
                      ✦ {result.summaryMetrics.isDayBirth ? 'Gündüz Doğumu Doğası:' : 'Gece Doğumu Doğası:'}
                    </strong>
                    {result.summaryMetrics.isDayBirth
                      ? 'Güneş ufkun üzerindeyken doğduğunuz için gücünüzü açık iletişimle, görünür olarak ve doğrudan harekete geçerek kullandığınızda en yüksek verimi alırsınız.'
                      : 'Güneş battıktan sonra doğduğunuz için en güçlü kararlarınız derin sezgiyle, sessiz hazırlıkla ve projelerinizi olgunlaşmadan önce herkese açmadığınızda başarıya ulaşır.'}
                  </div>
                </div>
              </div>
            ) : (
              <div className="bg-teal-500/5 border border-dashed border-teal-500/30 rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3 text-xs sm:text-sm text-gray-300">
                <div className="flex items-center gap-2">
                  <Clock size={16} className="text-teal-400 shrink-0" />
                  <span>
                    Doğum saatinizi biliyorsanız girerek <strong>Doğum Dakikası Koruyucu Gezegeninizi</strong> ve <strong>Gece/Gündüz Doğumu</strong> özelliğinizi de görebilirsiniz.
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
                KAPALI AÇILIR KUTU: BU HESAPLAMALAR HANGİ KAYNAKLARA DAYANIR?
               ===================================================================== */}
            <div className="bg-[#0B0D14]/85 border border-white/10 rounded-2xl overflow-hidden">
              <button
                type="button"
                onClick={() => setShowSources((prev) => !prev)}
                className="w-full px-5 py-4 flex items-center justify-between text-left text-xs sm:text-sm font-bold text-gray-300 hover:text-white transition cursor-pointer"
              >
                <span className="flex items-center gap-2">
                  <BookOpen size={15} className="text-[#D4AF37]" />
                  Bu Hesaplamalar Hangi Kadim Kaynaklara Dayanır?
                </span>
                {showSources ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
              </button>
              {showSources && (
                <div className="px-5 pb-5 pt-1 grid grid-cols-1 md:grid-cols-2 gap-3 text-xs text-gray-400 leading-relaxed border-t border-white/5">
                  <div>
                    <strong className="text-gray-200">1. Duygu ve İçgüdü Hayvanı:</strong> Doğum anındaki gerçek Ay derecesinin 27 Ay Durağı (Nakşatra) sistemindeki karşılığından hesaplanır.
                  </div>
                  <div>
                    <strong className="text-gray-200">2. Yaşam Gücü Hayvanı:</strong> 21 Mart Bahar Ekinoksu esaslı 12 Hayvanlı Kadim Türk Takviminden (<em>Kaşgarlı Mahmud &amp; Kutadgu Bilig</em>) hesaplanır.
                  </div>
                  <div>
                    <strong className="text-gray-200">3. Ruhsal İkiz Hayvanı:</strong> 260 günlük Maya Kutsal Doğum Takvimi gün mühründen hesaplanır.
                  </div>
                  <div>
                    <strong className="text-gray-200">4. Kişisel Sayı İşaretleri &amp; Elçiler:</strong> Doğum saati Güneş doğuş/batış gezegen saatleri (<em>El-Birûnî, Batlamyus</em>), İhvân-ı Safâ 7 Gezegen Sayı Kareleri ve Pisagor sayı ilkelerine dayanır.
                  </div>
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
}

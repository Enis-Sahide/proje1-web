"use client";

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Loader2, Sparkles, Compass, AlertCircle, RefreshCw, MoonStar, ExternalLink, ShieldAlert, Play, Square, CheckCircle2, Activity, ArrowRight } from 'lucide-react';
import { ASTRO_CITIES, AstroCity } from '@/features/astrology/engine/AstrologyConstants';
import LocationAutocomplete from '@/components/LocationAutocomplete';
import SafeTimePicker from '@/components/ui/SafeTimePicker';
import AnalysisBackButton from '@/components/ui/AnalysisBackButton';
import { useAuth } from '@/context/AuthContext';

const DAILY_GUIDE_STORAGE_KEY = '7layers_daily_guide_context_v1';
const CALIBRATED_CONSCIOUSNESS_KEY = '7layers_calibrated_consciousness_v1';

type WorldKey = 'assiah' | 'yetzirah' | 'beriyah' | 'atzilut';
type NostrilKey = 'PINGALA' | 'IDA' | 'SUSHUMNA';
type LungProfileKey = 'STANDARD' | 'SENSITIVE' | 'ATHLETE';
type BreathRecoveryKey = 'CALM' | 'GASPED';
type SomaticStateKey = 'RELAXED' | 'TENSE';
type ShadowCheckKey = 'SURRENDER' | 'SPIRITUAL_EGO' | 'CONTROL';
type RecommendedGuideMode = 'AUTO' | 'GROUNDING_SHIELD' | 'QUANTUM_ASCENSION';

export interface CalibratedConsciousnessRecord {
  calibratedAt: string;
  selectedWorld: WorldKey;
  verifiedWorld: WorldKey;
  verifiedLevelNum: 1 | 2 | 3 | 4;
  verifiedWorldLabel: string;
  kumbhakaSeconds: number;
  effectiveKumbhakaSeconds: number;
  nostril: NostrilKey;
  egoFilterTriggered: boolean;
  filterReasons: string[];
  recommendedMode: RecommendedGuideMode;
  recommendedModeLabel: string;
  diagnosisSummary: string;
  whatNotToDo: string;
}

export default function FrekansAynasiPage() {
  const router = useRouter();
  const { birthProfile } = useAuth();

  const [dateStr, setDateStr] = useState('');
  const [timeStr, setTimeStr] = useState('12:00');
  const [cityKey, setCityKey] = useState<AstroCity | null>(null);
  const profilePrefillRef = React.useRef(false);

  useEffect(() => {
    if (!birthProfile || profilePrefillRef.current) return;
    if (!dateStr && birthProfile.birthDate) setDateStr(birthProfile.birthDate);
    if (birthProfile.birthTime && timeStr === '12:00') setTimeStr(birthProfile.birthTime);
    if (!cityKey && birthProfile.birthCity) setCityKey(birthProfile.birthCity as AstroCity);
    profilePrefillRef.current = true;
  }, [birthProfile]);

  const [isLoading, setIsLoading] = useState(false);
  const [activeConsciousness, setActiveConsciousness] = useState<any>(null);
  const [errorStr, setErrorStr] = useState('');

  // Interactive Consciousness & Nervous System Calibration State (Blind 5-Axis Cross-Verification)
  const [selectedWorldReaction, setSelectedWorldReaction] = useState<WorldKey | null>(null);
  const [selectedNostril, setSelectedNostril] = useState<NostrilKey>('IDA');
  const [kumbhakaSeconds, setKumbhakaSeconds] = useState<number>(26);
  const [lungProfile, setLungProfile] = useState<LungProfileKey>('STANDARD');
  const [breathRecovery, setBreathRecovery] = useState<BreathRecoveryKey>('CALM');
  const [somaticState, setSomaticState] = useState<SomaticStateKey>('RELAXED');
  const [shadowCheck, setShadowCheck] = useState<ShadowCheckKey | null>(null);
  const [testError, setTestError] = useState<string>('');
  const [isTimerRunning, setIsTimerRunning] = useState<boolean>(false);
  const [timerElapsed, setTimerElapsed] = useState<number>(0);
  const [calibrationResult, setCalibrationResult] = useState<CalibratedConsciousnessRecord | null>(null);

  // Pre-load birth info if user came from Daily Guide
  useEffect(() => {
    try {
      const raw = localStorage.getItem(DAILY_GUIDE_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed.natalDateStr) setDateStr(parsed.natalDateStr);
        if (parsed.natalTimeStr) setTimeStr(parsed.natalTimeStr);
        if (parsed.cityKey) setCityKey(parsed.cityKey);
      }
    } catch { }
  }, []);

  // Kumbhaka (Breath Hold) Stopwatch Effect
  useEffect(() => {
    if (!isTimerRunning) return;
    const interval = setInterval(() => {
      setTimerElapsed((prev) => prev + 1);
    }, 1000);
    return () => clearInterval(interval);
  }, [isTimerRunning]);

  const handleToggleKumbhakaTimer = () => {
    if (isTimerRunning) {
      setIsTimerRunning(false);
      const finalSec = Math.max(5, timerElapsed);
      setKumbhakaSeconds(finalSec);
    } else {
      setTimerElapsed(0);
      setIsTimerRunning(true);
    }
  };

  const computeAndSaveCalibration = () => {
    if (!selectedWorldReaction || !shadowCheck) {
      setTestError('Lütfen 1. Adımdaki içsel tepki sorusunu ve 2E adımındaki kriz sorusunu yanıtlayınız.');
      return;
    }
    setTestError('');

    const psychMap: Record<WorldKey, 1 | 2 | 3 | 4> = {
      assiah: 1,
      yetzirah: 2,
      beriyah: 3,
      atzilut: 4,
    };
    const psychLevel = psychMap[selectedWorldReaction];
    const filterReasons: string[] = [];

    // 1. Eksen: Akciğer / Kondisyon Bazal Adalet Katsayısı & Kurtarma Nefesi (Zorlama Filtresi)
    let effectiveSec = kumbhakaSeconds;
    if (breathRecovery === 'GASPED') {
      effectiveSec = Math.round(effectiveSec * 0.65);
      filterReasons.push(
        `Nefes sonunda hızlı soluma/zorlama tespit edildiği için ham nefes süreniz (${kumbhakaSeconds} sn) gerçek Vagus BOLT eşiği olan ${effectiveSec} saniyeye indirildi.`
      );
    }
    if (lungProfile === 'SENSITIVE') {
      effectiveSec += 14;
      filterReasons.push(
        `Solunum hassasiyeti / sigara / yaş faktörü nedeniyle fiziksel akciğer kısıtınız haksız yere frekansınızı düşürmesin diye +14 sn Vagus toleransı eklendi (Dengelenmiş BOLT: ${effectiveSec} sn).`
      );
    } else if (lungProfile === 'ATHLETE') {
      effectiveSec = Math.max(12, effectiveSec - 10);
      filterReasons.push(
        `Sporcu / nefes antrenmanı geçmişiniz nedeniyle fiziksel akciğer kapasitenizin ruhsal bilinci yapay olarak yüksek göstermemesi için -10 sn bazal kondisyon düzeltmesi uygulandı.`
      );
    }

    let bioScore: 1 | 2 | 3 | 4 = 1;
    if (effectiveSec < 20) {
      bioScore = 1;
    } else if (effectiveSec < 36) {
      bioScore = 2;
    } else if (effectiveSec < 50) {
      bioScore = 3;
    } else {
      bioScore = selectedNostril === 'SUSHUMNA' ? 4 : 3;
    }

    // 2. Eksen: Swara Nadi (Sağ burun / Pingala sempatik aktivasyon kontrolü)
    const nostrilScore = selectedNostril === 'SUSHUMNA' ? 4 : selectedNostril === 'IDA' ? 2.5 : 1.5;
    if (selectedNostril === 'PINGALA' && effectiveSec < 25) {
      bioScore = 1;
      filterReasons.push(
        'Sağ burun kanalınız (Pingala / Sempatik savaş-kaç sinir sistemi) baskın ve Vagus nefes eşiğiniz düşük olduğu için sinir sisteminiz 1. Assiah (Beden) yükünde.'
      );
    }

    // 3. Eksen: Somatik Beden Zırhı (Çene / Omuz / Mide çukuru mikro-gerilim kontrolü)
    const somaticScore = somaticState === 'RELAXED' ? 3.5 : 1.5;
    let bioCeiling: 1 | 2 | 3 | 4 = bioScore;
    if (somaticState === 'TENSE' && bioCeiling > 2) {
      bioCeiling = 2;
      filterReasons.push(
        'Nefes tutma süreniz yüksek olsa da çene, omuz veya mide çukurunuzda (Solar Pleksus) somatik beden gerilimi bulunduğu için sinir sisteminizin savunmada olduğu tespit edildi (Maksimum 2. Yetzirah).'
      );
    }

    // 4. Eksen: Ters Köşe Gölge Doğrulaması
    let shadowScore = 4;
    let shadowCeiling: 1 | 2 | 3 | 4 = 4;
    if (shadowCheck === 'CONTROL') {
      shadowScore = 1;
      shadowCeiling = 1;
      if (psychLevel > 1) {
        filterReasons.push(
          'Kriz sorusunda kontrol/mücadele tepkisi seçildiği için 1. Assiah (Reaktif Madde) haritasının aktif olduğu doğrulandı.'
        );
      }
    } else if (shadowCheck === 'SPIRITUAL_EGO') {
      shadowScore = 2;
      shadowCeiling = 2;
      if (psychLevel >= 3) {
        filterReasons.push(
          'Kriz sorusunda "Karma/ilahi adalet onlara dersini verir" (Kabalistik Klipot / Bastırılmış Kırgınlık) şıkkı seçildiği için üst bilinç yerine 2. Yetzirah (Duygusal Şifa) katmanı tespit edildi.'
        );
      }
    }

    // 5 Eksenli Ağırlıklı Puanlama (%25 Sınav Tepkisi + %25 Gölge Sorusu + %25 Vagus Nefes + %15 Swara + %10 Somatik)
    const weightedRaw =
      psychLevel * 0.25 +
      shadowScore * 0.25 +
      bioScore * 0.25 +
      nostrilScore * 0.15 +
      somaticScore * 0.10;
    const weightedRounded = Math.max(1, Math.min(4, Math.round(weightedRaw))) as 1 | 2 | 3 | 4;

    // Gerçek Seviye = Ağırlıklı Puanın, Biyolojik Tavan ve Gölge Tavanı ile Kesişimi
    const verifiedLevelNum = Math.min(weightedRounded, bioCeiling, shadowCeiling) as 1 | 2 | 3 | 4;
    const egoFilterTriggered = verifiedLevelNum < psychLevel || filterReasons.length > 0;

    const levelToWorld: Record<1 | 2 | 3 | 4, WorldKey> = {
      1: 'assiah',
      2: 'yetzirah',
      3: 'beriyah',
      4: 'atzilut',
    };
    const worldLabels: Record<1 | 2 | 3 | 4, string> = {
      1: '1. Âlem: Assiah (Fiziksel Beden & Hayatta Kalma Haritası)',
      2: '2. Âlem: Yetzirah (Duygusal Astral & Ruh Haritası)',
      3: '3. Âlem: Beriyah (Yüksek Gözlemci Zihin / 9. Harmonik Harita)',
      4: '4. Âlem: Atziluth (Güneş Merkezli Kudret & Birlik Haritası)',
    };

    let recommendedMode: RecommendedGuideMode = 'AUTO';
    let recommendedModeLabel = '⚖️ Haritanın Doğal Modu';
    if (verifiedLevelNum === 1 || (verifiedLevelNum === 2 && (effectiveSec < 26 || somaticState === 'TENSE'))) {
      recommendedMode = 'GROUNDING_SHIELD';
      recommendedModeLabel = '🛡️ 1. Beden & Duygu Dengeleme (Stres / Yorgunluk Kalkanı)';
    } else if (verifiedLevelNum >= 3 && effectiveSec >= 38 && somaticState === 'RELAXED' && shadowCheck === 'SURRENDER') {
      recommendedMode = 'QUANTUM_ASCENSION';
      recommendedModeLabel = '⚡ 2. Üst Bilinç & Sıçrama (3. Zihin / 4. Kudret Haritası)';
    }

    const diagnosisSummary = egoFilterTriggered
      ? `5 Eksenli Kör Kalibrasyon Analizi (Dengelenmiş BOLT Nefes: ${effectiveSec} sn, Swara Nadi, Somatik Beden Tarayıcısı ve Kriz Gölge Testi) sonucunda şu an %100'e yakın doğrulukla ${verifiedLevelNum}. Âlem (${worldLabels[verifiedLevelNum]}) frekansında olduğunuz tespit edildi. ${filterReasons.join(' ')}`
      : `5 Eksenli Kör Kalibrasyon Matrisinin tüm eksenleri (Kondisyon ayarlı Vagus/BOLT nefes eşiğiniz: ${effectiveSec} sn, Swara burun açıklığınız, gevşemiş somatik bedeniniz ve egosuz teslimiyet bilinciniz) birbiriyle tam uyum içinde! Şu an %100'e yakın doğrulukla ${worldLabels[verifiedLevelNum]} frekansını çalıştırıyorsunuz.`;

    const whatNotToDoMap: Record<1 | 2 | 3 | 4, string> = {
      1: 'YAPILMAMASI GEREKENLER (1. ASSİAH UYARISI): Bugün kesinlikle 852 Hz / 963 Hz üst çakra (Alın & Tepe) yüklemesi yapmayın, uzun nefes tutma (Kumbhaka) zorlamalarından ve 4. Kudret (Heliosentrik) soyut sıçrama pratiklerinden uzak durun. Sinir sisteminiz sempatik yükteyken üst çakra zorlaması baş ağrısı, baş dönmesi, uykusuzluk ve anksiyete (Şevirat Ha-Kelim) yaratır. Sadece 396 Hz / 528 Hz, 4-2-8 yavaş nefes verme ve 20+ dk çıplak ayak topraklanma uygulayın.',
      2: 'YAPILMAMASI GEREKENLER (2. YETZİRAH UYARISI): Duygusal dalgalanma veya bastırılmış kırgınlık devam ederken agresif ateş nefesleri (Kapalabhati / Bhastrika) veya sert 963 Hz Tepe çakrası yüklemesi yapmayın. Astral beden hassas olduğu için önce Kalp (639 Hz) ve Sakral/Kök dengesini kurmadan üst zihin telkinlerine geçmek duygusal bastırma (Spiritual Bypassing) yaratır.',
      3: 'YAPILMAMASI GEREKENLER (3. BERİYAH UYARISI): Zihniniz 9. Harmonik yüksek gözlemci frekansında açıkken, meditasyon sırasında zihninizi gündelik para/gelecek kaygısına, "bana zarar gelmesin" korkusuna veya şikâyet/kurban bilincine odaklamayın. Dünyevi korku ve kaygı niyetleri, açılan 3. Göz (852 Hz) sezgi ve ilham akışını anında kapatır.',
      4: 'YAPILMAMASI GEREKENLER (4. ATZİLUTH UYARISI): Sushumna kanalınız ve yüksek Prana kapasiteniz açıkken "illa benim kafamdaki plan, benim istediğim şekilde olsun" inadı ve kontrol hırsıyla niyet etmeyin. 4. Kudret (Güneş Merkezli) haritası yalnızca tam teslimiyette ve bütüne hizmet eden saf niyette çalışır; ayrıca meditasyon bittikten sonra o yüksek enerjiyi gerçek hayatınıza indirmek için en az 15 dk topraklanmayı asla atlamayın.',
    };

    const record: CalibratedConsciousnessRecord = {
      calibratedAt: new Date().toISOString(),
      selectedWorld: selectedWorldReaction,
      verifiedWorld: levelToWorld[verifiedLevelNum],
      verifiedLevelNum,
      verifiedWorldLabel: worldLabels[verifiedLevelNum],
      kumbhakaSeconds,
      effectiveKumbhakaSeconds: effectiveSec,
      nostril: selectedNostril,
      egoFilterTriggered,
      filterReasons,
      recommendedMode,
      recommendedModeLabel,
      diagnosisSummary,
      whatNotToDo: whatNotToDoMap[verifiedLevelNum],
    };

    setCalibrationResult(record);
    try {
      localStorage.setItem(CALIBRATED_CONSCIOUSNESS_KEY, JSON.stringify(record));
      if (dateStr && timeStr && cityKey) {
        const existingRaw = localStorage.getItem(DAILY_GUIDE_STORAGE_KEY);
        const existing = existingRaw ? JSON.parse(existingRaw) : {};
        const { transitDateStr: _td, transitTimeStr: _tt, ...cleanExisting } = existing;
        localStorage.setItem(
          DAILY_GUIDE_STORAGE_KEY,
          JSON.stringify({
            ...cleanExisting,
            natalDateStr: dateStr,
            natalTimeStr: timeStr,
            cityKey,
            autoLoad: true,
          })
        );
      }
    } catch { }
  };

  const handleCalculate = async () => {
    try {
      setIsLoading(true);
      setErrorStr('');
      setCalibrationResult(null);
      setSelectedWorldReaction(null);
      setShadowCheck(null);
      setTestError('');

      if (!dateStr || !timeStr || !cityKey) {
        throw new Error("Lütfen tüm tarih, saat ve şehir alanlarını doldurunuz.");
      }

      const res = await fetch('/api/astrology/kabbalah', {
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
        throw new Error(data.error || "Hesaplama hatası");
      }

      const ac = data.data?.kabbalahAnalysis?.activeConsciousness;
      if (!ac) {
        throw new Error("Frekans analizi verisi oluşturulamadı.");
      }

      setActiveConsciousness(ac);
    } catch (error: any) {
      console.error('Frekans Aynası hesaplama hatası:', error);
      setErrorStr(error.message || 'Frekans aynası oluşturulurken bir hata meydana geldi.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen pt-32 pb-24 px-4 sm:px-6 relative overflow-hidden">
      {/* Ambient Lighting Background */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[700px] h-[450px] bg-[#0EA5E9] opacity-10 blur-[130px] pointer-events-none rounded-full" />
      <div className="absolute bottom-10 left-10 w-[400px] h-[400px] bg-[#6A0DAD] opacity-10 blur-[120px] pointer-events-none rounded-full" />

      <div className="max-w-4xl mx-auto relative z-10">
        {/* Back Button with safe result guard */}
        <div className="mb-8">
          <AnalysisBackButton hasActiveResult={!!activeConsciousness} />
        </div>

        {/* Page Title & Intro */}
        <div className="text-center mb-10">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#0EA5E9]/10 border border-[#0EA5E9]/30 text-[#0EA5E9] text-xs font-bold uppercase tracking-widest mb-4">
            <Sparkles size={14} />
            <span>Kozmik Sınav & Canlı Tekâmül Aynası</span>
          </div>
          <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold font-mystic tracking-wider mb-4 bg-clip-text text-transparent bg-gradient-to-r from-white via-cyan-100 to-[#0EA5E9]">
            Hangi Haritanızı Çalıştırıyorsunuz?
          </h1>
          <p className="text-mystic-text-muted max-w-2xl mx-auto text-sm sm:text-base leading-relaxed">
            Doğum haritanız ömür boyu değişmeyen kalıcı potansiyelinizdir. <strong>Frekans Aynası</strong> ise, tam şu an gökyüzündeki canlı transitlerin haritanıza uyguladığı sınavı tespit eder ve tepkinizin 4 Alemden hangisini aktive ettiğini anlık olarak aynalar.
          </p>
        </div>

        {/* Input Form (Visible if not yet calculated or user wants to re-run) */}
        {!activeConsciousness && (
          <div className="p-6 sm:p-8 rounded-3xl border border-white/10 bg-black/40 backdrop-blur-xl shadow-2xl mb-12">
            <h2 className="text-lg sm:text-xl font-bold text-white mb-6 flex items-center gap-2">
              <Compass size={22} className="text-[#0EA5E9]" />
              <span>Doğum Bilgilerinizi Girin</span>
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 mb-6">
              <div>
                <label className="block text-xs uppercase tracking-wider text-mystic-text-muted font-bold mb-2">
                  Doğum Tarihi
                </label>
                <input
                  type="date"
                  value={dateStr}
                  onChange={(e) => setDateStr(e.target.value)}
                  className="w-full bg-black/50 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-[#0EA5E9] text-base touch-manipulation"
                />
              </div>

              <div>
                <label className="block text-xs uppercase tracking-wider text-mystic-text-muted font-bold mb-2">
                  Doğum Saati
                </label>
                <SafeTimePicker value={timeStr} onChange={setTimeStr} />
              </div>

              <div>
                <label className="block text-xs uppercase tracking-wider text-mystic-text-muted font-bold mb-2">
                  Doğum Yeri
                </label>
                <LocationAutocomplete 
                  onSelect={(city: AstroCity) => setCityKey(city)}
                  defaultDisplay={cityKey ? cityKey.name : ''}
                  className="w-full bg-black/50 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-[#0EA5E9] text-sm"
                />
              </div>
            </div>

            {errorStr && (
              <div className="p-4 bg-red-500/10 border border-red-500/30 rounded-xl text-red-400 text-sm mb-6 flex items-center gap-2">
                <AlertCircle size={18} className="shrink-0" />
                <span>{errorStr}</span>
              </div>
            )}

            <button
              type="button"
              disabled={isLoading || !dateStr || !timeStr || !cityKey}
              onClick={handleCalculate}
              className="w-full py-4 rounded-xl font-bold text-sm uppercase tracking-widest text-black bg-gradient-to-r from-[#0EA5E9] via-[#38BDF8] to-[#0EA5E9] hover:opacity-95 transition-all shadow-lg shadow-cyan-500/25 disabled:opacity-50 flex items-center justify-center gap-2 cursor-pointer"
            >
              {isLoading ? (
                <>
                  <Loader2 size={18} className="animate-spin" />
                  <span>Kozmik Frekans Hesaplanıyor...</span>
                </>
              ) : (
                <>
                  <Sparkles size={18} />
                  <span>Frekansımı Teşhis Et</span>
                </>
              )}
            </button>
          </div>
        )}

        {/* Calculated Result: Full Frequency Mirror */}
        {activeConsciousness && (
          <div className="space-y-8 animate-in fade-in duration-500">
            {/* Frekans Aynası Kartı */}
            <div className="p-6 md:p-8 rounded-3xl border border-[#0EA5E9]/30 bg-gradient-to-b from-[#0EA5E9]/15 via-[#0EA5E9]/5 to-black/60 backdrop-blur-xl shadow-2xl relative overflow-hidden">
              <div className="absolute top-0 right-0 w-64 h-64 bg-[#0EA5E9] opacity-15 blur-[80px] pointer-events-none" />

              {/* Header Row */}
              <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
                <div className="flex items-center gap-3">
                  <div className="p-2.5 rounded-xl bg-[#0EA5E9] text-black">
                    <Sparkles size={22} />
                  </div>
                  <div>
                    <span className="text-[11px] uppercase tracking-widest font-bold text-[#0EA5E9]">Anlık Gökyüzü Aynası</span>
                    <h3 className="text-xl sm:text-2xl font-bold text-white">
                      Hangi Bilinç Âlemini Deneyimliyorsunuz?
                    </h3>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setActiveConsciousness(null);
                      setCalibrationResult(null);
                      setSelectedWorldReaction(null);
                      setShadowCheck(null);
                      setTestError('');
                    }}
                    className="flex items-center gap-1.5 text-xs text-mystic-text-muted hover:text-white px-3 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 transition-colors border border-white/10"
                  >
                    <RefreshCw size={14} />
                    <span>Yeniden Hesapla</span>
                  </button>
                </div>
              </div>

              {/* Güncel Sınav Kutusu */}
              <div className="p-5 rounded-2xl bg-black/50 border border-white/10 mb-8">
                <div className="flex flex-wrap items-center gap-2 mb-2">
                  <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/30 uppercase">
                    Gelişim Odak Noktası
                  </span>
                  {activeConsciousness.natalHouse && (
                    <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-cyan-500/20 text-cyan-300 border border-cyan-500/30 uppercase">
                      {activeConsciousness.natalHouse}. Ev Sınavı
                    </span>
                  )}
                  <h4 className="text-base sm:text-lg font-bold text-[#0EA5E9]">
                    {activeConsciousness.currentTheme || activeConsciousness.title}
                  </h4>
                </div>

                <p className="text-white/90 text-sm sm:text-base leading-relaxed mb-4">
                  {activeConsciousness.cosmicChallenge || activeConsciousness.explanation}
                </p>

                <div className="p-3.5 sm:p-4 rounded-xl bg-gradient-to-br from-sky-950/60 via-slate-900/60 to-cyan-950/40 border border-sky-500/30 shadow-[0_0_15px_rgba(14,165,233,0.08)]">
                  <div className="flex items-center justify-between gap-2 mb-2 pb-2 border-b border-sky-500/20">
                    <div className="flex items-center gap-2">
                      <div className="w-6 h-6 rounded-lg bg-sky-500/20 flex items-center justify-center text-sky-400 shrink-0">
                        <Sparkles size={14} className="animate-pulse" />
                      </div>
                      <span className="text-xs sm:text-sm font-bold text-sky-300 tracking-wide uppercase">
                        Göksel Rehberlik
                      </span>
                    </div>
                    <span className="text-[10px] sm:text-xs px-2 py-0.5 rounded-full bg-sky-500/10 text-sky-400 border border-sky-500/20 font-medium">
                      Aktif Transit
                    </span>
                  </div>
                  <p className="text-xs sm:text-sm text-sky-100/90 leading-relaxed">
                    {activeConsciousness.transitSummary || activeConsciousness.reason}
                  </p>
                </div>
              </div>

              {/* 4 Alem Spektrumu (Sadece Kör Test Tamamlandıktan Sonra Açılır) */}
              {activeConsciousness.spectrum && calibrationResult && (
                <div className="mb-8 animate-in fade-in duration-500">
                  <div className="mb-4">
                    <h5 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
                      <span>🪞 4 Âlem Frekans Aynası: Bilinç Spektrumunuz &amp; Tespit Edilen Haritanız</span>
                    </h5>
                    <p className="text-xs text-mystic-text-muted mt-1">
                      Kör kalibrasyon testinizin sonucuna göre şu an aktif olarak çalıştırdığınız harita <strong>🎯 AKTİF HARİTANIZ</strong> rozetiyle işaretlenmiştir; diğer 3 âlem ise aynı sınavın diğer bilinç katmanlarındaki karşılığını gösterir:
                    </p>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {/* 1. Assiah */}
                    <div
                      className={`p-4 sm:p-5 rounded-2xl border transition-all flex flex-col justify-between ${
                        calibrationResult?.verifiedWorld === 'assiah'
                          ? 'border-red-400 bg-red-950/50 shadow-[0_0_28px_rgba(239,68,68,0.3)] scale-[1.01]'
                          : 'border-red-500/30 bg-red-950/20'
                      }`}
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2 mb-2 pb-2 border-b border-red-500/20">
                          <span className="text-xs font-bold text-red-400">1. Âlem (Eylem &amp; Madde / Assiah)</span>
                          <span className={`text-[10px] uppercase px-2 py-0.5 rounded font-bold ${
                            calibrationResult?.verifiedWorld === 'assiah' ? 'bg-red-500 text-black' : 'bg-red-500/20 text-red-300'
                          }`}>
                            {calibrationResult?.verifiedWorld === 'assiah' ? '🎯 AKTİF HARİTANIZ' : 'Fiziksel / Reaktif Boyut'}
                          </span>
                        </div>
                        <h6 className="text-sm font-bold text-white mb-2">
                          {activeConsciousness.spectrum.assiah.title}
                        </h6>
                        <p className="text-xs text-gray-300 leading-relaxed mb-3">
                          {activeConsciousness.spectrum.assiah.reaction}
                        </p>
                      </div>
                      <div className="p-3 rounded-xl bg-black/50 border border-red-500/20 text-[11px] text-red-200/90 leading-relaxed">
                        <strong className="text-red-400 block mb-0.5">Farkındalık Aynası:</strong>
                        {activeConsciousness.spectrum.assiah.diagnosis}
                      </div>
                    </div>

                    {/* 2. Yetzirah */}
                    <div
                      className={`p-4 sm:p-5 rounded-2xl border transition-all flex flex-col justify-between ${
                        calibrationResult?.verifiedWorld === 'yetzirah'
                          ? 'border-sky-400 bg-sky-950/50 shadow-[0_0_28px_rgba(14,165,233,0.3)] scale-[1.01]'
                          : 'border-sky-500/30 bg-sky-950/20'
                      }`}
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2 mb-2 pb-2 border-b border-sky-500/20">
                          <span className="text-xs font-bold text-sky-400">2. Âlem (Duygu &amp; Şekillendirme / Yetzirah)</span>
                          <span className={`text-[10px] uppercase px-2 py-0.5 rounded font-bold ${
                            calibrationResult?.verifiedWorld === 'yetzirah' ? 'bg-sky-400 text-black' : 'bg-sky-500/20 text-sky-300'
                          }`}>
                            {calibrationResult?.verifiedWorld === 'yetzirah' ? '🎯 AKTİF HARİTANIZ' : 'Duygusal Şifa'}
                          </span>
                        </div>
                        <h6 className="text-sm font-bold text-white mb-2">
                          {activeConsciousness.spectrum.yetzirah.title}
                        </h6>
                        <p className="text-xs text-gray-300 leading-relaxed mb-3">
                          {activeConsciousness.spectrum.yetzirah.reaction}
                        </p>
                      </div>
                      <div className="p-3 rounded-xl bg-black/50 border border-sky-500/20 text-[11px] text-sky-200/90 leading-relaxed">
                        <strong className="text-sky-400 block mb-0.5">Farkındalık Aynası:</strong>
                        {activeConsciousness.spectrum.yetzirah.diagnosis}
                      </div>
                    </div>

                    {/* 3. Beriyah */}
                    <div
                      className={`p-4 sm:p-5 rounded-2xl border transition-all flex flex-col justify-between ${
                        calibrationResult?.verifiedWorld === 'beriyah'
                          ? 'border-amber-400 bg-amber-950/50 shadow-[0_0_28px_rgba(245,158,11,0.3)] scale-[1.01]'
                          : 'border-amber-500/30 bg-amber-950/20'
                      }`}
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2 mb-2 pb-2 border-b border-amber-500/20">
                          <span className="text-xs font-bold text-amber-400">3. Âlem (Zihin &amp; Yaratım / Beriyah)</span>
                          <span className={`text-[10px] uppercase px-2 py-0.5 rounded font-bold ${
                            calibrationResult?.verifiedWorld === 'beriyah' ? 'bg-amber-400 text-black' : 'bg-amber-500/20 text-amber-300'
                          }`}>
                            {calibrationResult?.verifiedWorld === 'beriyah' ? '🎯 AKTİF HARİTANIZ' : 'Bilge İrade'}
                          </span>
                        </div>
                        <h6 className="text-sm font-bold text-white mb-2">
                          {activeConsciousness.spectrum.beriyah.title}
                        </h6>
                        <p className="text-xs text-gray-300 leading-relaxed mb-3">
                          {activeConsciousness.spectrum.beriyah.reaction}
                        </p>
                      </div>
                      <div className="p-3 rounded-xl bg-black/50 border border-amber-500/20 text-[11px] text-amber-200/90 leading-relaxed">
                        <strong className="text-amber-400 block mb-0.5">Farkındalık Aynası:</strong>
                        {activeConsciousness.spectrum.beriyah.diagnosis}
                      </div>
                    </div>

                    {/* 4. Atzilut */}
                    <div
                      className={`p-4 sm:p-5 rounded-2xl border transition-all flex flex-col justify-between ${
                        calibrationResult?.verifiedWorld === 'atzilut'
                          ? 'border-purple-400 bg-purple-950/50 shadow-[0_0_28px_rgba(168,85,247,0.3)] scale-[1.01]'
                          : 'border-purple-500/30 bg-purple-950/20'
                      }`}
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2 mb-2 pb-2 border-b border-purple-500/20">
                          <span className="text-xs font-bold text-purple-400">4. Âlem (Ruh &amp; Kudret / Atzilut)</span>
                          <span className={`text-[10px] uppercase px-2 py-0.5 rounded font-bold ${
                            calibrationResult?.verifiedWorld === 'atzilut' ? 'bg-purple-400 text-black' : 'bg-purple-500/20 text-purple-300'
                          }`}>
                            {calibrationResult?.verifiedWorld === 'atzilut' ? '🎯 AKTİF HARİTANIZ' : 'Kozmik Birlik'}
                          </span>
                        </div>
                        <h6 className="text-sm font-bold text-white mb-2">
                          {activeConsciousness.spectrum.atzilut.title}
                        </h6>
                        <p className="text-xs text-gray-300 leading-relaxed mb-3">
                          {activeConsciousness.spectrum.atzilut.reaction}
                        </p>
                      </div>
                      <div className="p-3 rounded-xl bg-black/50 border border-purple-500/20 text-[11px] text-purple-200/90 leading-relaxed">
                        <strong className="text-purple-400 block mb-0.5">Farkındalık Aynası:</strong>
                        {activeConsciousness.spectrum.atzilut.diagnosis}
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* KÖR BİLİNÇ & SİNİR SİSTEMİ KALİBRASYON TESTİ (%100'E YAKIN 5 EKSENLİ ÇAPRAZ DOĞRULAMA) */}
              <div className="p-5 sm:p-6 rounded-2xl bg-black/65 border border-[#D4AF37]/40 mb-8 space-y-5">
                <div>
                  <span className="text-[11px] font-black uppercase tracking-widest text-[#D4AF37] block">
                    🧪 %100&apos;E YAKIN ÇAPRAZ DOĞRULAMALI KÖR BİLİNÇ &amp; SİNİR SİSTEMİ KALİBRASYON TESTİ
                  </span>
                  <h4 className="text-base sm:text-lg font-extrabold text-white mt-0.5">
                    Şu An Gerçekte Hangi Haritanızı Çalıştırdığınızı Ölçün
                  </h4>
                  <p className="text-xs text-gray-300 mt-1 leading-relaxed">
                    Önyargısız (kör) ölçüm için aşağıdaki şıklarda hangi cevabın hangi haritaya ait olduğu gizlenmiştir. <strong className="text-white">5 bağımsız ekseni</strong> yanıtlayın; sistem zihinsel yanıtınız ile biyolojik sinir sistemi verinizi çaprazlayarak gerçek aktif haritanızı hesaplasın:
                  </p>
                </div>

                {/* 1. EKSEN: KÖR İÇSEL TEPKİ SEÇİMİ (KİTABİ METİNLERDEN BAĞIMSIZ DOĞAL İÇ SES CÜMLELERİ) */}
                {activeConsciousness.spectrum && (
                  <div className="space-y-2 pb-2 border-b border-white/10">
                    <label className="text-xs font-extrabold text-[#0EA5E9] block">
                      1. Eksen: Yukarıdaki Göksel Sınav / Gündeminiz Karşısında Şu An İçinizden Geçen En Dürüst İç Ses Hangisi? (Kör Seçim)
                    </label>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                      {[
                        {
                          key: 'beriyah' as WorldKey,
                          code: 'A',
                          text: '"Yaşadığım bu sürecin zorlayıcı yanlarını görüyorum ama \'Neden başıma geldi?\' diye dövünmek yerine \'Bu olay bana hangi alışkanlığımı değiştirmemi veya neyi fark etmemi öğretiyor?\' diye sakin bir gözle bakabiliyorum."',
                        },
                        {
                          key: 'assiah' as WorldKey,
                          code: 'B',
                          text: '"Zihnim sürekli bu konuyu nasıl çözeceğimle, olası aksiliklerle veya karşı tarafın hatasıyla meşgul; bir an önce somut bir müdahale yapıp kontrolü elime almazsam işler sarpa saracakmış gibi hissediyorum."',
                        },
                        {
                          key: 'atzilut' as WorldKey,
                          code: 'C',
                          text: '"Bu konuda üzerime düşeni yaptım ve artık sonucun nasıl olacağına dair hiçbir endişem ya da inadım kalmadı; her şeyin tam olması gerektiği gibi aktığını biliyorum ve içimde derin bir sessizlik var."',
                        },
                        {
                          key: 'yetzirah' as WorldKey,
                          code: 'D',
                          text: '"Dışarıdan güçlü durmaya çalışsam da bu gündem duygusal olarak beni yoruyor; aslında en çok anlaşılmaya, içimdeki kırgınlığın yatışmasına ve kendimi güvende hissetmeye ihtiyacım olduğunu fark ediyorum."',
                        },
                      ].map((opt) => (
                        <button
                          key={opt.key}
                          type="button"
                          onClick={() => setSelectedWorldReaction(opt.key)}
                          className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
                            selectedWorldReaction === opt.key
                              ? 'bg-[#0EA5E9]/20 border-[#0EA5E9] text-white shadow-[0_0_15px_rgba(14,165,233,0.25)]'
                              : 'bg-white/5 border-white/10 text-gray-300 hover:bg-white/10'
                          }`}
                        >
                          <div className="flex items-center justify-between mb-1">
                            <span className="text-xs font-black text-[#38BDF8]">Seçenek {opt.code}</span>
                            {selectedWorldReaction === opt.key && (
                              <span className="text-[10px] font-black px-2 py-0.5 rounded bg-[#0EA5E9] text-black">✓ SEÇİLDİ</span>
                            )}
                          </div>
                          <p className="text-xs text-gray-200 leading-relaxed">{opt.text}</p>
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {/* 2A: Swara Yoga Aktif Burun Kanalı */}
                <div className="space-y-2">
                  <label className="text-xs font-extrabold text-[#FDE68A] block">
                    2. Eksen: Şu An Hangi Burun Deliğinizden Nefes Daha Rahat Akıyor? (Swara Nadi Kontrolü)
                  </label>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                    {[
                      {
                        key: 'PINGALA' as NostrilKey,
                        title: '🔥 Sağ Burun Daha Açık',
                        sub: 'Pingala Nadi • Sempatik Sinir Sistemi',
                      },
                      {
                        key: 'IDA' as NostrilKey,
                        title: '🌙 Sol Burun Daha Açık',
                        sub: 'İda Nadi • Parasempatik Sistem',
                      },
                      {
                        key: 'SUSHUMNA' as NostrilKey,
                        title: '⚖️ İkisi Eşit ve Dengeli',
                        sub: 'Sushumna Nadi • Merkez Kanal',
                      },
                    ].map((nOpt) => (
                      <button
                        key={nOpt.key}
                        type="button"
                        onClick={() => setSelectedNostril(nOpt.key)}
                        className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
                          selectedNostril === nOpt.key
                            ? 'bg-[#D4AF37]/20 border-[#D4AF37] text-white shadow-[0_0_15px_rgba(212,175,55,0.2)]'
                            : 'bg-white/5 border-white/10 text-gray-300 hover:bg-white/10'
                        }`}
                      >
                        <div className="text-xs font-extrabold text-white">{nOpt.title}</div>
                        <div className="text-[11px] text-gray-400 mt-0.5 leading-snug">{nOpt.sub}</div>
                      </button>
                    ))}
                  </div>
                </div>

                {/* 2B: Canlı Kumbhaka (Nefes Tutma) Kronometresi & Hızlı Seçim (Etiketsiz / Kör Saniye) */}
                <div className="space-y-3 pt-2 border-t border-white/10">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div>
                      <label className="text-xs font-extrabold text-cyan-300 block">
                        3. Eksen: Prana / Kumbhaka (Zorlanmadan Nefes Tutma) Sürenizi Ölçün
                      </label>
                      <p className="text-[11px] text-gray-400 mt-0.5">
                        Normal bir nefes alıp tutun; ilk yutkunma veya nefes alma isteği geldiği an kronometreyi durdurun:
                      </p>
                    </div>

                    <div className="flex items-center gap-3">
                      <button
                        type="button"
                        onClick={handleToggleKumbhakaTimer}
                        className={`px-4 py-2.5 rounded-xl text-xs font-black flex items-center gap-2 transition-all cursor-pointer ${
                          isTimerRunning
                            ? 'bg-red-500 text-white animate-pulse shadow-[0_0_20px_rgba(239,68,68,0.4)]'
                            : 'bg-cyan-400 text-black hover:bg-cyan-300'
                        }`}
                      >
                        {isTimerRunning ? (
                          <>
                            <Square size={14} />
                            <span>Durdur ({timerElapsed} sn)</span>
                          </>
                        ) : (
                          <>
                            <Play size={14} />
                            <span>Canlı Nefes Kronometresini Başlat</span>
                          </>
                        )}
                      </button>
                      <div className="px-3 py-2 rounded-xl bg-white/10 border border-white/15 text-center min-w-[82px]">
                        <span className="text-[10px] text-gray-400 block">Ölçülen</span>
                        <span className="text-sm font-black text-white tabular-nums">{kumbhakaSeconds} sn</span>
                      </div>
                    </div>
                  </div>

                  {/* Hızlı Aralık Seçicisi (Hangi haritaya ait olduğu yazmaz - Kör Seçim) */}
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                    {[
                      { sec: 15, label: '20 Saniyenin Altı', desc: 'Kısa nefes tutma süresi' },
                      { sec: 26, label: '20 - 35 Saniye', desc: 'Orta nefes tutma süresi' },
                      { sec: 43, label: '36 - 49 Saniye', desc: 'Uzun nefes tutma süresi' },
                      { sec: 56, label: '50+ Saniye', desc: 'Çok uzun nefes tutma süresi' },
                    ].map((bOpt) => (
                      <button
                        key={bOpt.sec}
                        type="button"
                        onClick={() => {
                          setIsTimerRunning(false);
                          setKumbhakaSeconds(bOpt.sec);
                        }}
                        className={`p-2.5 rounded-xl border text-left transition-all cursor-pointer ${
                          Math.abs(kumbhakaSeconds - bOpt.sec) <= 5
                            ? 'bg-cyan-500/20 border-cyan-400 text-white'
                            : 'bg-white/5 border-white/10 text-gray-400 hover:bg-white/10'
                        }`}
                      >
                        <div className="text-xs font-extrabold text-white">{bOpt.label}</div>
                        <div className="text-[10px] text-gray-300 mt-0.5">{bOpt.desc}</div>
                      </button>
                    ))}
                  </div>
                </div>

                {/* 4. EKSEN: Akciğer / Kondisyon Bazal Filtresi & Somatik Beden Kontrolü */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-3 border-t border-white/10">
                  <div className="space-y-2">
                    <label className="text-xs font-extrabold text-emerald-300 block">
                      4A. Fiziksel Akciğer &amp; Kondisyon Durumunuz
                    </label>
                    <div className="space-y-1.5">
                      {[
                        {
                          key: 'STANDARD' as LungProfileKey,
                          title: '⚖️ Standart / Normal Akciğer Kapasitesi',
                          sub: 'Standart Vagus / BOLT eşikleri uygulanır',
                        },
                        {
                          key: 'SENSITIVE' as LungProfileKey,
                          title: '🫁 Solunum Hassasiyeti / Sigara / Astım / 55+ Yaş',
                          sub: 'Fiziksel kısıt nedeniyle adalet toleransı eklenir',
                        },
                        {
                          key: 'ATHLETE' as LungProfileKey,
                          title: '🏊 Sporcu / Yüzücü / Düzenli Nefes Antrenmanlı',
                          sub: 'Fiziksel kondisyon farkı dengelenir',
                        },
                      ].map((lp) => (
                        <button
                          key={lp.key}
                          type="button"
                          onClick={() => setLungProfile(lp.key)}
                          className={`w-full p-2.5 rounded-xl border text-left transition-all cursor-pointer ${
                            lungProfile === lp.key
                              ? 'bg-emerald-500/20 border-emerald-400 text-white'
                              : 'bg-white/5 border-white/10 text-gray-300 hover:bg-white/10'
                          }`}
                        >
                          <div className="text-xs font-extrabold text-white">{lp.title}</div>
                          <div className="text-[10px] text-gray-400">{lp.sub}</div>
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label className="text-xs font-extrabold text-amber-300 block">
                      4B. Nefes Sonu &amp; Beden Kasları Kontrolü
                    </label>
                    <div className="space-y-1.5">
                      <button
                        type="button"
                        onClick={() => setBreathRecovery(breathRecovery === 'CALM' ? 'GASPED' : 'CALM')}
                        className={`w-full p-2.5 rounded-xl border text-left transition-all cursor-pointer ${
                          breathRecovery === 'CALM'
                            ? 'bg-sky-500/15 border-sky-400 text-white'
                            : 'bg-rose-500/20 border-rose-400 text-white'
                        }`}
                      >
                        <div className="text-xs font-extrabold">
                          {breathRecovery === 'CALM'
                            ? '✓ Nefesi Bırakınca Sessiz ve Normal Nefes Aldım (Zorlamadım)'
                            : '⚠️ Nefesi Bırakınca Derin "Oh" Çektim / Son Saniyeleri Zorla Tuttum'}
                        </div>
                        <div className="text-[10px] text-gray-300 mt-0.5">
                          Değiştirmek için tıklayın
                        </div>
                      </button>

                      <button
                        type="button"
                        onClick={() => setSomaticState(somaticState === 'RELAXED' ? 'TENSE' : 'RELAXED')}
                        className={`w-full p-2.5 rounded-xl border text-left transition-all cursor-pointer ${
                          somaticState === 'RELAXED'
                            ? 'bg-emerald-500/15 border-emerald-400 text-white'
                            : 'bg-amber-500/20 border-amber-400 text-white'
                        }`}
                      >
                        <div className="text-xs font-extrabold">
                          {somaticState === 'RELAXED'
                            ? '✓ Çenem, Omuzlarım ve Mide Çukurum Tamamen Gevşek'
                            : '⚠️ Dişlerimde/Çenemde, Omuzlarımda veya Midemde Hafif Sıkılık Var'}
                        </div>
                        <div className="text-[10px] text-gray-300 mt-0.5">
                          Değiştirmek için tıklayın
                        </div>
                      </button>
                    </div>
                  </div>
                </div>

                {/* 5. EKSEN: Kör Ters Köşe Kriz Sorusu (Etiketsiz) */}
                <div className="space-y-2 pt-3 border-t border-white/10">
                  <label className="text-xs font-extrabold text-purple-300 block">
                    5. Eksen: Şu An Gündeminizdeki Bu Konu Hiç Sizin İstediğiniz Gibi Çözülmezse İçinizden Geçen En Dürüst İlk His Hangisi Olur? (Kör Seçim)
                  </label>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5">
                    {[
                      {
                        key: 'SPIRITUAL_EGO' as ShadowCheckKey,
                        code: '1. Yanıt',
                        desc: '"Ben zaten elimden geleni yaptım ve onlardan daha olgunum; ilahi adalet veya karma yakında herkese hak ettiği dersi verir diye düşünürüm."',
                      },
                      {
                        key: 'CONTROL' as ShadowCheckKey,
                        code: '2. Yanıt',
                        desc: '"Haksızlığa veya işlerin sarpa sarmasına kolay kolay razı olamam; içimde stres/öfke uyanır ve sonucu değiştirmek için sonuna kadar zorlarım."',
                      },
                      {
                        key: 'SURRENDER' as ShadowCheckKey,
                        code: '3. Yanıt',
                        desc: '"Kimsenin ders almasını beklemem; kendi planımın bozulmasında bile şu an göremediğim daha yüksek bir hayır olduğunu kabul edip iç huzurumu korurum."',
                      },
                    ].map((sOpt) => (
                      <button
                        key={sOpt.key}
                        type="button"
                        onClick={() => setShadowCheck(sOpt.key)}
                        className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
                          shadowCheck === sOpt.key
                            ? 'bg-purple-500/25 border-purple-400 text-white shadow-[0_0_15px_rgba(168,85,247,0.2)]'
                            : 'bg-white/5 border-white/10 text-gray-300 hover:bg-white/10'
                        }`}
                      >
                        <div className="flex items-center justify-between mb-1">
                          <span className="text-xs font-extrabold text-purple-300">{sOpt.code}</span>
                          {shadowCheck === sOpt.key && (
                            <span className="text-[10px] font-black px-2 py-0.5 rounded bg-purple-400 text-black">✓ SEÇİLDİ</span>
                          )}
                        </div>
                        <div className="text-[11px] text-gray-200 leading-relaxed">{sOpt.desc}</div>
                      </button>
                    ))}
                  </div>
                </div>

                {testError && (
                  <div className="p-3 rounded-xl bg-amber-500/15 border border-amber-500/40 text-amber-200 text-xs flex items-center gap-2">
                    <AlertCircle size={16} className="shrink-0" />
                    <span>{testError}</span>
                  </div>
                )}

                {/* Kalibrasyonu Hesapla Butonu */}
                <button
                  type="button"
                  onClick={computeAndSaveCalibration}
                  className="w-full py-3.5 px-5 rounded-xl font-black text-xs sm:text-sm uppercase tracking-wider text-black bg-gradient-to-r from-[#D4AF37] via-[#FDE68A] to-[#D4AF37] hover:opacity-95 transition-all shadow-lg shadow-[#D4AF37]/20 flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Activity size={18} />
                  <span>5 Eksenli Kör Kalibrasyon İle Aktif Haritamı Hesapla &amp; Mühürle</span>
                </button>
              </div>

              {/* 3. ADIM SONUÇ KARTI: DOĞRULANMIŞ BİLİNÇ SEVİYESİ & GÜNLÜK REHBER YÖNLENDİRMESİ */}
              {calibrationResult && (
                <div className="p-5 sm:p-6 rounded-2xl border-2 border-emerald-400/60 bg-gradient-to-br from-emerald-950/50 via-black/80 to-indigo-950/40 mb-6 space-y-4 shadow-[0_0_30px_rgba(16,185,129,0.15)]">
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-3">
                    <div className="flex items-center gap-2">
                      <CheckCircle2 size={20} className="text-emerald-400 shrink-0" />
                      <div>
                        <span className="text-[10px] font-black uppercase tracking-widest text-emerald-300 block">
                          FREKANS AYNASI KALİBRASYON MÜHRÜ AKTİF
                        </span>
                        <h4 className="text-base sm:text-lg font-black text-white">
                          Doğrulanmış Aktif Bilinç Seviyeniz: {calibrationResult.verifiedWorldLabel}
                        </h4>
                      </div>
                    </div>
                    <span
                      className={`text-[10px] font-black px-2.5 py-1 rounded-full border ${
                        calibrationResult.egoFilterTriggered
                          ? 'bg-amber-500/20 border-amber-400 text-amber-200'
                          : 'bg-emerald-500/20 border-emerald-400 text-emerald-200'
                      }`}
                    >
                      {calibrationResult.egoFilterTriggered
                        ? '🛡️ Çapraz Biyolojik & Gölge Koruması Devrede'
                        : '✓ %100\'e Yakın Çok Eksenli Uyum'}
                    </span>
                  </div>

                  <p className="text-xs sm:text-sm text-gray-200 leading-relaxed">
                    {calibrationResult.diagnosisSummary}
                  </p>

                  {/* Yapılmaması Gerekenler Kutusu */}
                  <div className="p-3.5 rounded-xl bg-red-950/40 border border-red-500/40 text-xs text-red-200 leading-relaxed flex items-start gap-2.5">
                    <ShieldAlert size={18} className="text-red-400 shrink-0 mt-0.5" />
                    <div>{calibrationResult.whatNotToDo}</div>
                  </div>

                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2">
                    <div className="text-xs">
                      <span className="text-gray-400 block">Önerilen Günlük Meditasyon Modu:</span>
                      <strong className="text-[#FDE68A]">{calibrationResult.recommendedModeLabel}</strong>
                    </div>

                    <button
                      type="button"
                      onClick={() => router.push('/analysis/daily-guide?auto=1')}
                      className="px-5 py-3 rounded-xl font-black text-xs sm:text-sm bg-emerald-400 hover:bg-emerald-300 text-black transition-all flex items-center justify-center gap-2 shadow-lg shadow-emerald-500/20 cursor-pointer"
                    >
                      <span>🧘 Bu Bilinç Seviyesiyle Günlük Meditasyon Rehberini Aç</span>
                      <ArrowRight size={16} />
                    </button>
                  </div>
                </div>
              )}

              {/* Dipnot */}
              <div className="space-y-2 border-t border-white/10 pt-4 mt-2">
                <p className="text-xs md:text-sm text-mystic-text-muted leading-relaxed">
                  🌱 <strong>Ezoterik İlke:</strong> Hayat deneyimlerindeki bilinçli farkındalığınız ve sinir sisteminizin Prana kapasitesi, o an hangi âlemin haritasını çalıştırdığınızı belirler. Kalibrasyon sonucunuz <strong>Günlük Meditasyon Rehberi</strong> ile otomatik senkronize edilir.
                </p>
              </div>
            </div>

            {/* Quick Navigation Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <button
                type="button"
                onClick={() => router.push('/analysis/daily-guide?auto=1')}
                className="p-5 rounded-2xl border border-emerald-500/40 bg-gradient-to-r from-emerald-500/15 to-transparent hover:from-emerald-500/25 text-left transition-all group flex items-center justify-between cursor-pointer"
              >
                <div>
                  <div className="flex items-center gap-2 text-emerald-400 text-xs font-bold uppercase mb-1">
                    <Sparkles size={14} />
                    <span>Kişisel Frekans Reçetesi</span>
                  </div>
                  <h4 className="text-white font-bold text-base group-hover:text-emerald-300 transition-colors">
                    Günlük Meditasyon Rehberi
                  </h4>
                  <p className="text-xs text-mystic-text-muted mt-0.5">
                    Ölçülen bilinç seviyenize göre 8 sütunlu günlük çakra, nefes ve saat reçetenizi açın.
                  </p>
                </div>
                <ExternalLink size={18} className="text-emerald-400 shrink-0 ml-3 group-hover:translate-x-1 transition-transform" />
              </button>

              <button
                type="button"
                onClick={() => router.push('/analysis/kabbalah')}
                className="p-5 rounded-2xl border border-[#D4AF37]/30 bg-gradient-to-r from-[#D4AF37]/10 to-transparent hover:from-[#D4AF37]/20 text-left transition-all group flex items-center justify-between cursor-pointer"
              >
                <div>
                  <div className="flex items-center gap-2 text-[#D4AF37] text-xs font-bold uppercase mb-1">
                    <MoonStar size={14} />
                    <span>Derin Ezoterik Analiz</span>
                  </div>
                  <h4 className="text-white font-bold text-base group-hover:text-[#D4AF37] transition-colors">
                    Kabalistik 4 Alem Haritanız
                  </h4>
                  <p className="text-xs text-mystic-text-muted mt-0.5">
                    Beden, Ruh, Yüksek Zihin ve Öz İrade katmanlarınızdaki 4 ayrı haritanızı inceleyin.
                  </p>
                </div>
                <ExternalLink size={18} className="text-[#D4AF37] shrink-0 ml-3 group-hover:translate-x-1 transition-transform" />
              </button>

              <button
                type="button"
                onClick={() => router.push('/analysis/transits')}
                className="p-5 rounded-2xl border border-[#0EA5E9]/30 bg-gradient-to-r from-[#0EA5E9]/10 to-transparent hover:from-[#0EA5E9]/20 text-left transition-all group flex items-center justify-between cursor-pointer"
              >
                <div>
                  <div className="flex items-center gap-2 text-[#0EA5E9] text-xs font-bold uppercase mb-1">
                    <Compass size={14} />
                    <span>Gökyüzü Çarkı & Zaman Çizelgesi</span>
                  </div>
                  <h4 className="text-white font-bold text-base group-hover:text-[#0EA5E9] transition-colors">
                    Anlık Gökyüzü Transitleri
                  </h4>
                  <p className="text-xs text-mystic-text-muted mt-0.5">
                    Gezegen açılarının dakikası dakikasına hareketlerini takip edin.
                  </p>
                </div>
                <ExternalLink size={18} className="text-[#0EA5E9] shrink-0 ml-3 group-hover:translate-x-1 transition-transform" />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

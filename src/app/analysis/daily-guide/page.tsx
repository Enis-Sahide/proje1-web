"use client";

import React, { useState, useEffect, useMemo, useRef, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import {
  Compass,
  Loader2,
  Sparkles,
  Calendar,
  Clock,
  RefreshCw,
  Wind,
  Hand,
  Gem,
  Sun,
  Moon,
  Volume2,
  Play,
  Square,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  AlertCircle,
  BookOpen,
} from 'lucide-react';
import SafeTimePicker from '@/components/ui/SafeTimePicker';
import LocationAutocomplete from '@/components/LocationAutocomplete';
import AnalysisBackButton from '@/components/ui/AnalysisBackButton';
import { useAuth } from '@/context/AuthContext';
import { apiFetch } from '@/lib/apiClient';
import { useAnalysisAccess } from '@/hooks/useAnalysisAccess';
import AuthPromptModal from '@/components/AuthPromptModal';
import { AstroCity, TransitChartData } from '@/features/astrology/engine/AstrologyConstants';
import {
  generate7LayersDailyGuide,
  SevenLayersDailyGuideReport,
  GuidePlanetaryHourSlot,
  ConsciousnessPracticeMode,
} from '@/features/astrology/engine/DailyRitualGuideEngine';
import {
  scanActiveChartScheduleRange,
  ActiveChartScheduleDayItem,
} from '@/features/astrology/engine/TransitSynthesisEngine';

const STORAGE_KEY = '7layers_daily_guide_context_v1';

function getLocalNowStrings(d: Date = new Date()): { dateStr: string; timeStr: string } {
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  const hh = String(d.getHours()).padStart(2, '0');
  const min = String(d.getMinutes()).padStart(2, '0');
  return {
    dateStr: `${yyyy}-${mm}-${dd}`,
    timeStr: `${hh}:${min}`,
  };
}

function normalizeProfileBirthDate(raw?: string | null): string | null {
  if (!raw || typeof raw !== 'string') return null;
  const trimmed = raw.trim();
  if (/^\d{4}-\d{2}-\d{2}$/.test(trimmed)) return trimmed;
  const dmy = trimmed.match(/^(\d{2})[./-](\d{2})[./-](\d{4})$/);
  if (dmy) return `${dmy[3]}-${dmy[2]}-${dmy[1]}`;
  return null;
}

function normalizeProfileTime(raw?: string | null): string {
  if (!raw || typeof raw !== 'string') return '12:00';
  const m = raw.trim().match(/^(\d{1,2}):(\d{2})/);
  if (!m) return '12:00';
  return `${m[1].padStart(2, '0')}:${m[2]}`;
}

function hasValidProfileCity(city: any): boolean {
  return Boolean(
    city &&
      typeof city === 'object' &&
      typeof city.name === 'string' &&
      city.name.trim().length > 0 &&
      (Number.isFinite(Number(city.lat)) || Number.isFinite(Number(city.latitude)))
  );
}
const TR_MONTH_NAMES = [
  'Ocak',
  'Şubat',
  'Mart',
  'Nisan',
  'Mayıs',
  'Haziran',
  'Temmuz',
  'Ağustos',
  'Eylül',
  'Ekim',
  'Kasım',
  'Aralık',
];

export default function SevenLayersDailyGuidePage() {
  const router = useRouter();
  const { user, role, birthProfile, isLoading: authLoading } = useAuth();
  const {
    isUnlocked: hasDailyGuideAccess,
    loading: accessLoading,
    dailyGuideExpiresAt,
    dailyGuidePlanLabel,
  } = useAnalysisAccess('daily-guide');
  const [selectedPlan, setSelectedPlan] = useState<'daily-guide-1m' | 'daily-guide-3m' | 'daily-guide-12m'>('daily-guide-12m');
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [pendingCheckoutUrl, setPendingCheckoutUrl] = useState('/checkout/guest?type=daily-guide-12m');
  const isAdmin = role === 'admin';
  const today = new Date();
  const { dateStr: defaultTDate, timeStr: defaultTTime } = getLocalNowStrings(today);

  const [natalDateStr, setNatalDateStr] = useState('1990-01-01');
  const [natalTimeStr, setNatalTimeStr] = useState('12:00');
  const [cityKey, setCityKey] = useState<AstroCity | null>(null);
  const [transitCityKey, setTransitCityKey] = useState<AstroCity | null>(null);
  const autoOpenedProfileRef = useRef(false);
  const [autoOpeningProfile, setAutoOpeningProfile] = useState(false);

  const normalizedProfileDate = normalizeProfileBirthDate(birthProfile?.birthDate);
  const hasSavedProfileBirth = Boolean(
    normalizedProfileDate && hasValidProfileCity(birthProfile?.birthCity)
  );
  const [transitDateStr, setTransitDateStr] = useState(defaultTDate);
  const [transitTimeStr, setTransitTimeStr] = useState(defaultTTime);
  const [appliedDateStr, setAppliedDateStr] = useState(defaultTDate);
  const [appliedTimeStr, setAppliedTimeStr] = useState(defaultTTime);

  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [transitData, setTransitData] = useState<TransitChartData | null>(null);
  const [showFullHoraTable, setShowFullHoraTable] = useState(false);

  // Dokun-Aç (Tap-to-Expand) Ferah UX Durumları
  const [openHermeticTab, setOpenHermeticTab] = useState<'kabbalah' | 'tarot' | 'rune' | 'humanDesign' | null>(null);
  const [openPracticeTab, setOpenPracticeTab] = useState<'mudra' | 'direction' | 'crystal' | 'color' | null>(null);
  const [showChakraDetails, setShowChakraDetails] = useState(false);
  const [showBreathSteps, setShowBreathSteps] = useState(false);
  const [showHoraDetails, setShowHoraDetails] = useState(false);
  const [showMethodology, setShowMethodology] = useState(false);

  // 3 Saniyelik Günlük Rezonans Aynası (PostgreSQL Kalıcı Bulut Kaydı + Çift Yönlü Senkron Yerel Önbellek)
  type ResonanceRating = 'EXACT' | 'PARTIAL' | 'DIFFERENT';
  interface ResonanceEntry {
    dateStr: string;
    rating: ResonanceRating;
    note: string;
    sealSummary: string;
    worldLabel: string;
    sefirahName?: string;
    tarotCard?: string;
    runeName?: string;
    updatedAt: string;
    synced?: boolean;
  }
  const LEGACY_RESONANCE_KEY = '7layers_daily_resonance_v1';
  const resonanceStorageKey = user?.id
    ? `7layers_daily_resonance_v2:${user.id}`
    : LEGACY_RESONANCE_KEY;
  const [resonanceLog, setResonanceLog] = useState<Record<string, ResonanceEntry>>({});
  const [resonanceNoteDraft, setResonanceNoteDraft] = useState('');
  const [showResonanceHistory, setShowResonanceHistory] = useState(false);
  const [resonanceYearFilter, setResonanceYearFilter] = useState<string>('ALL');
  const [resonanceSyncState, setResonanceSyncState] = useState<'idle' | 'saving' | 'saved' | 'local'>('idle');
  const syncingResonanceRef = useRef(false);
  const lastLoadedDraftRef = useRef<{ dateStr: string; note: string }>({ dateStr: '', note: '' });

  const readLocalResonanceMap = useCallback((uid?: string | null): Record<string, ResonanceEntry> => {
    try {
      if (!uid) {
        const rawGuest = localStorage.getItem(LEGACY_RESONANCE_KEY);
        const parsedGuest = rawGuest ? JSON.parse(rawGuest) : null;
        return parsedGuest && typeof parsedGuest === 'object' ? parsedGuest : {};
      }
      const scopedKey = `7layers_daily_resonance_v2:${uid}`;
      const rawScoped = localStorage.getItem(scopedKey);
      const scopedMap: Record<string, ResonanceEntry> =
        rawScoped && typeof JSON.parse(rawScoped) === 'object' ? JSON.parse(rawScoped) : {};

      // Eski (v1) tarayıcı önbelleğinde kalmış kayıtlar varsa tek seferlik kullanıcı alanına taşı (synced: false ile veritabanına backfill edilecek)
      const rawLegacy = localStorage.getItem(LEGACY_RESONANCE_KEY);
      if (rawLegacy) {
        try {
          const legacyParsed = JSON.parse(rawLegacy);
          if (legacyParsed && typeof legacyParsed === 'object') {
            for (const [dKey, val] of Object.entries(legacyParsed as Record<string, ResonanceEntry>)) {
              if (val && typeof val === 'object' && /^\d{4}-\d{2}-\d{2}$/.test(dKey) && !scopedMap[dKey]) {
                scopedMap[dKey] = { ...val, dateStr: dKey, synced: false };
              }
            }
            localStorage.setItem(scopedKey, JSON.stringify(scopedMap));
          }
          localStorage.removeItem(LEGACY_RESONANCE_KEY);
        } catch { }
      }
      return scopedMap;
    } catch {
      return {};
    }
  }, []);

  const syncResonanceWithServer = useCallback(async () => {
    const uid = user?.id;
    const localMap = readLocalResonanceMap(uid);
    setResonanceLog((prev) => (Object.keys(prev).length === 0 ? localMap : prev));

    if (!uid || syncingResonanceRef.current) return;
    syncingResonanceRef.current = true;
    const scopedKey = `7layers_daily_resonance_v2:${uid}`;

    try {
      const data = await apiFetch<{ success: boolean; entries: ResonanceEntry[] }>(
        '/api/user/daily-resonance'
      );
      if (!data?.success || !Array.isArray(data.entries)) return;

      const freshLocal = readLocalResonanceMap(uid);
      const serverMap: Record<string, ResonanceEntry> = {};
      for (const item of data.entries) {
        if (item?.dateStr) {
          serverMap[item.dateStr] = { ...item, synced: true };
        }
      }

      const toUpload: ResonanceEntry[] = [];
      for (const [dKey, localEntry] of Object.entries(freshLocal)) {
        if (!localEntry || !/^\d{4}-\d{2}-\d{2}$/.test(dKey)) continue;
        const srv = serverMap[dKey];
        if (!srv) {
          // Daha önce sunucuya eşitlenmiş (synced: true) ama artık sunucuda yoksa başka cihazdan silinmiştir -> geri yükleme
          if (!localEntry.synced) {
            toUpload.push({ ...localEntry, dateStr: dKey });
          }
        } else if (!localEntry.synced) {
          const localTs = Date.parse(localEntry.updatedAt || '') || 0;
          const srvTs = Date.parse(srv.updatedAt || '') || 0;
          if (localTs > srvTs) {
            toUpload.push({ ...localEntry, dateStr: dKey });
          }
        }
      }

      const nextMap: Record<string, ResonanceEntry> = { ...serverMap };
      for (const up of toUpload) {
        try {
          const saved = await apiFetch<{ success: boolean; entry?: ResonanceEntry }>(
            '/api/user/daily-resonance',
            {
              method: 'POST',
              body: JSON.stringify(up),
            }
          );
          if (saved?.success) {
            nextMap[up.dateStr] = { ...(saved.entry || up), synced: true };
          } else {
            nextMap[up.dateStr] = { ...up, synced: false };
          }
        } catch {
          nextMap[up.dateStr] = { ...up, synced: false };
        }
      }

      try {
        localStorage.setItem(scopedKey, JSON.stringify(nextMap));
      } catch { }
      setResonanceLog(nextMap);
    } catch {
      // Çevrimdışı veya geçici ağ hatasında yerel önbelleği koru
    } finally {
      syncingResonanceRef.current = false;
    }
  }, [user?.id, readLocalResonanceMap]);

  useEffect(() => {
    if (!user?.id) {
      setResonanceLog(readLocalResonanceMap(null));
      return;
    }
    setResonanceLog(readLocalResonanceMap(user.id));
    void syncResonanceWithServer();

    const onFocusOrVisible = () => {
      if (document.visibilityState === 'visible') {
        void syncResonanceWithServer();
      }
    };
    window.addEventListener('focus', onFocusOrVisible);
    document.addEventListener('visibilitychange', onFocusOrVisible);
    return () => {
      window.removeEventListener('focus', onFocusOrVisible);
      document.removeEventListener('visibilitychange', onFocusOrVisible);
    };
  }, [user?.id, readLocalResonanceMap, syncResonanceWithServer]);

  useEffect(() => {
    const savedNote = resonanceLog[appliedDateStr]?.note || '';
    setResonanceNoteDraft((prevDraft) => {
      const dateChanged = lastLoadedDraftRef.current.dateStr !== appliedDateStr;
      const draftUnmodified = prevDraft === lastLoadedDraftRef.current.note;
      if (dateChanged || draftUnmodified) {
        lastLoadedDraftRef.current = { dateStr: appliedDateStr, note: savedNote };
        return savedNote;
      }
      return prevDraft;
    });
  }, [appliedDateStr, resonanceLog]);

  const saveResonanceEntry = async (rating: ResonanceRating, customNote?: string) => {
    const finalNote = customNote !== undefined ? customNote : resonanceNoteDraft;
    const entry: ResonanceEntry = {
      dateStr: appliedDateStr,
      rating,
      note: finalNote,
      sealSummary: dailyGuide?.hermeticSeal?.synthesisLine || '',
      worldLabel: dailyGuide?.fivePillarSummary?.activeWorldsSummary || '',
      sefirahName: dailyGuide?.hermeticSeal?.kabbalah?.sefirahName || '',
      tarotCard: dailyGuide?.hermeticSeal?.tarotDecan?.cardName || '',
      runeName: dailyGuide?.hermeticSeal?.rune?.name || '',
      updatedAt: new Date().toISOString(),
      synced: false,
    };
    lastLoadedDraftRef.current = { dateStr: appliedDateStr, note: finalNote };
    setResonanceLog((prev) => {
      const next = { ...prev, [appliedDateStr]: entry };
      try {
        localStorage.setItem(resonanceStorageKey, JSON.stringify(next));
      } catch { }
      return next;
    });

    if (!user) {
      setResonanceSyncState('local');
      return;
    }

    setResonanceSyncState('saving');
    try {
      const saved = await apiFetch<{ success: boolean; entry?: ResonanceEntry }>(
        '/api/user/daily-resonance',
        {
          method: 'POST',
          body: JSON.stringify(entry),
        }
      );
      if (saved?.success) {
        const syncedEntry: ResonanceEntry = { ...(saved.entry || entry), synced: true };
        setResonanceLog((prev) => {
          const next = { ...prev, [appliedDateStr]: syncedEntry };
          try {
            localStorage.setItem(resonanceStorageKey, JSON.stringify(next));
          } catch { }
          return next;
        });
        setResonanceSyncState('saved');
      } else {
        setResonanceSyncState('local');
      }
    } catch {
      setResonanceSyncState('local');
    }
  };

  const deleteResonanceEntry = async (targetDateStr: string) => {
    setResonanceLog((prev) => {
      const next = { ...prev };
      delete next[targetDateStr];
      try {
        localStorage.setItem(resonanceStorageKey, JSON.stringify(next));
      } catch { }
      return next;
    });
    if (targetDateStr === appliedDateStr) {
      lastLoadedDraftRef.current = { dateStr: appliedDateStr, note: '' };
      setResonanceNoteDraft('');
      setResonanceSyncState('idle');
    }
    if (!user) return;
    try {
      await apiFetch(`/api/user/daily-resonance?dateStr=${encodeURIComponent(targetDateStr)}`, {
        method: 'DELETE',
      });
    } catch { }
  };

  const resonanceStats = useMemo(() => {
    const allEntries = Object.values(resonanceLog).sort((a, b) =>
      b.dateStr.localeCompare(a.dateStr)
    );
    const availableYears = Array.from(
      new Set(allEntries.map((e) => e.dateStr.slice(0, 4)).filter((y) => /^\d{4}$/.test(y)))
    ).sort((a, b) => b.localeCompare(a));

    const entries =
      resonanceYearFilter === 'ALL'
        ? allEntries
        : allEntries.filter((e) => e.dateStr.startsWith(`${resonanceYearFilter}-`));

    const total = entries.length;
    if (total === 0) {
      return {
        total: 0,
        allTotal: allEntries.length,
        rate: 0,
        availableYears,
        topSefirah: null as { name: string; rate: number; count: number } | null,
        topWorld: null as { name: string; rate: number; count: number } | null,
        entries,
      };
    }

    let scoreSum = 0;
    const sefirahMap = new Map<string, { score: number; count: number }>();
    const worldMap = new Map<string, { score: number; count: number }>();

    for (const e of entries) {
      const s = e.rating === 'EXACT' ? 1 : e.rating === 'PARTIAL' ? 0.5 : 0;
      scoreSum += s;
      const sef = e.sefirahName || (e.sealSummary ? e.sealSummary.split(' (')[0].trim() : '');
      if (sef) {
        const prev = sefirahMap.get(sef) || { score: 0, count: 0 };
        sefirahMap.set(sef, { score: prev.score + s, count: prev.count + 1 });
      }
      if (e.worldLabel) {
        const w = e.worldLabel.split('(')[0].trim();
        const prev = worldMap.get(w) || { score: 0, count: 0 };
        worldMap.set(w, { score: prev.score + s, count: prev.count + 1 });
      }
    }

    const pickTop = (m: Map<string, { score: number; count: number }>) => {
      let best: { name: string; rate: number; count: number } | null = null;
      for (const [name, v] of m.entries()) {
        const rate = Math.round((v.score / v.count) * 100);
        if (!best || v.score > (best.rate / 100) * best.count) {
          best = { name, rate, count: v.count };
        }
      }
      return best;
    };

    return {
      total,
      allTotal: allEntries.length,
      rate: Math.round((scoreSum / total) * 100),
      availableYears,
      topSefirah: pickTop(sefirahMap),
      topWorld: pickTop(worldMap),
      entries,
    };
  }, [resonanceLog, resonanceYearFilter]);

  // Aylık / Yıllık Aktif Harita Takvimi (1. Beden • 2. Ruh • 3. Zihin • 4. Kudret • Doğal Akış)
  const [showSchedulePanel, setShowSchedulePanel] = useState(false);
  const [scheduleMode, setScheduleMode] = useState<'month' | 'year'>('month');
  const [scheduleYear, setScheduleYear] = useState<number>(() => today.getFullYear());
  const [scheduleMonth0, setScheduleMonth0] = useState<number>(() => today.getMonth());
  const [scheduleFilter, setScheduleFilter] = useState<
    'ALL' | 'ACTIVE_ONLY' | 'ASSIAH' | 'YETZIRAH' | 'BERIYAH' | 'ATZILUTH' | 'BOTH' | 'REST'
  >('ALL');

  // Kişisel Yaşam Döngüsü Tarih/Yıl Sınırları: [Doğum Tarihi, Doğum Yılı + 120 Yıl]
  const parsedBirthYear = Number((natalDateStr || '').split('-')[0]);
  const hasValidBirthYear =
    Number.isFinite(parsedBirthYear) && parsedBirthYear >= 1900 && parsedBirthYear <= today.getFullYear();
  const minScheduleYear = hasValidBirthYear ? parsedBirthYear : 1900;
  const maxScheduleYear = hasValidBirthYear
    ? Math.max(parsedBirthYear + 120, today.getFullYear())
    : today.getFullYear() + 120;
  const minTransitDate =
    hasValidBirthYear && /^\d{4}-\d{2}-\d{2}$/.test(natalDateStr) ? natalDateStr : '1900-01-01';
  const maxTransitDate = `${maxScheduleYear}-12-31`;

  useEffect(() => {
    setScheduleYear((prev) => {
      if (prev < minScheduleYear) return minScheduleYear;
      if (prev > maxScheduleYear) return maxScheduleYear;
      return prev;
    });
  }, [minScheduleYear, maxScheduleYear]);
  const [consciousnessMode, setConsciousnessMode] = useState<ConsciousnessPracticeMode>('AUTO');
  const [calibratedConsciousness, setCalibratedConsciousness] = useState<any>(null);

  // Canlı Frekans Çalar (Web Audio)
  const [playingChakraHz, setPlayingChakraHz] = useState<number | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const oscRef = useRef<OscillatorNode | null>(null);
  const lfoRef = useRef<OscillatorNode | null>(null);

  // Canlı İnteraktif Pranayama Nefes Sayacı
  const [isBreathingActive, setIsBreathingActive] = useState(false);
  const [breathPhase, setBreathPhase] = useState<'INHALE' | 'HOLD' | 'EXHALE'>('INHALE');
  const [breathSecondsLeft, setBreathSecondsLeft] = useState(4);
  const [breathRound, setBreathRound] = useState(1);

  const stopWebChakraAudio = () => {
    try {
      oscRef.current?.stop();
      oscRef.current?.disconnect();
    } catch { }
    try {
      lfoRef.current?.stop();
      lfoRef.current?.disconnect();
    } catch { }
    oscRef.current = null;
    lfoRef.current = null;
    setPlayingChakraHz(null);
  };

  const toggleWebChakraHz = (hz: number) => {
    if (playingChakraHz === hz) {
      stopWebChakraAudio();
      return;
    }
    stopWebChakraAudio();
    try {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!audioCtxRef.current) {
        audioCtxRef.current = new AudioCtx();
      }
      const ctx = audioCtxRef.current;
      if (ctx.state === 'suspended') {
        void ctx.resume();
      }
      const osc = ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(hz, ctx.currentTime);

      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.35, ctx.currentTime);

      const lfo = ctx.createOscillator();
      lfo.type = 'sine';
      lfo.frequency.value = 0.5;
      const lfoGain = ctx.createGain();
      lfoGain.gain.value = 0.14;

      lfo.connect(lfoGain);
      lfoGain.connect(gain.gain);
      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start();
      lfo.start();
      oscRef.current = osc;
      lfoRef.current = lfo;
      setPlayingChakraHz(hz);
    } catch { }
  };

  useEffect(() => {
    return () => {
      stopWebChakraAudio();
    };
  }, []);

  const calculateGuideData = async (params: {
    nDate: string;
    nTime: string;
    nCity: AstroCity;
    tCity: AstroCity | null;
    tDate: string;
    tTime: string;
  }) => {
    const nYear = Number((params.nDate || '').split('-')[0]);
    const maxAllowedYear = new Date().getFullYear();
    if (!Number.isFinite(nYear) || nYear < 1900 || nYear > maxAllowedYear) {
      setError(`Lütfen 4 haneli geçerli bir doğum yılı girin (1900 – ${maxAllowedYear}). Örn: 1984-08-20`);
      return;
    }
    const maxYearForNatal = Math.max(nYear + 120, maxAllowedYear);
    const maxDateForNatal = `${maxYearForNatal}-12-31`;
    if (!/^\d{4}-\d{2}-\d{2}$/.test(params.tDate) || params.tDate < params.nDate || params.tDate > maxDateForNatal) {
      const clamped = params.tDate < params.nDate ? params.nDate : maxDateForNatal;
      setTransitDateStr(clamped);
      setError(
        `Uygulama tarihi yalnızca doğum tarihiniz (${params.nDate}) ile 120 yıllık yaşam döngüsü sınırı (${maxYearForNatal}) arasında seçilebilir.`
      );
      return;
    }
    setIsAnalyzing(true);
    setError(null);
    try {
      const res = await fetch('/api/astrology/calculate-transit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          natalDate: params.nDate,
          natalTime: params.nTime,
          transitDate: params.tDate,
          transitTime: params.tTime,
          cityData: params.nCity,
          transitCityData: params.tCity || params.nCity,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || 'Günlük rehber hesaplanırken bir hata oluştu.');
      }
      setAppliedDateStr(params.tDate);
      setAppliedTimeStr(params.tTime);
      setTransitData(data.data);
      const [tY, tM] = params.tDate.split('-').map(Number);
      if (tY && tM) {
        setScheduleYear(tY);
        setScheduleMonth0(tM - 1);
      }
      try {
        localStorage.setItem(
          STORAGE_KEY,
          JSON.stringify({
            natalDateStr: params.nDate,
            natalTimeStr: params.nTime,
            cityKey: params.nCity,
            transitCityKey: params.tCity,
          })
        );
      } catch { }
    } catch (err: any) {
      setError(err.message);
    } finally {
      setIsAnalyzing(false);
    }
  };

  // Bilinç kalibrasyonu ve başlangıç tarih/saat bağlamını yükle; profil bilgisi kayıtlıysa doğrudan rehberi aç
  useEffect(() => {
    try {
      const savedCalRaw = localStorage.getItem('7layers_calibrated_consciousness_v1');
      if (savedCalRaw) {
        const parsedCal = JSON.parse(savedCalRaw);
        setCalibratedConsciousness(parsedCal);
        if (parsedCal?.recommendedMode) {
          setConsciousnessMode(parsedCal.recommendedMode as ConsciousnessPracticeMode);
        }
      }
    } catch { }
  }, []);

  useEffect(() => {
    if (authLoading || accessLoading || autoOpenedProfileRef.current) return;

    const searchParams =
      typeof window !== 'undefined' ? new URLSearchParams(window.location.search) : null;
    const qDate = searchParams?.get('date') || '';
    const qTime = searchParams?.get('time') || '';
    const qAuto = searchParams?.get('auto') || '';
    const { dateStr: nowDateStr, timeStr: nowTimeStr } = getLocalNowStrings();
    const tDate = /^\d{4}-\d{2}-\d{2}$/.test(qDate) ? qDate : nowDateStr;
    const tTime = /^\d{2}:\d{2}$/.test(qTime) ? qTime : nowTimeStr;

    setTransitDateStr(tDate);
    setTransitTimeStr(tTime);
    setAppliedDateStr(tDate);
    setAppliedTimeStr(tTime);

    // 1) Kullanıcının profilinde kayıtlı doğum tarihi + şehri varsa formu hiç göstermeden doğrudan rehberi aç
    if (hasSavedProfileBirth && birthProfile?.birthCity && normalizedProfileDate) {
      autoOpenedProfileRef.current = true;
      const nDate = normalizedProfileDate;
      const nTime = normalizeProfileTime(birthProfile.birthTime);
      const rawBCity: any = birthProfile.birthCity;
      const nCity: AstroCity = {
        ...rawBCity,
        lat: Number(rawBCity.lat ?? rawBCity.latitude),
        lon: Number(rawBCity.lon ?? rawBCity.longitude),
      };
      const rawCCity: any = birthProfile.currentCity;
      const tCity: AstroCity | null = hasValidProfileCity(rawCCity)
        ? {
            ...rawCCity,
            lat: Number(rawCCity.lat ?? rawCCity.latitude),
            lon: Number(rawCCity.lon ?? rawCCity.longitude),
          }
        : null;

      setNatalDateStr(nDate);
      setNatalTimeStr(nTime);
      setCityKey(nCity);
      setTransitCityKey(tCity);

      if (hasDailyGuideAccess) {
        setAutoOpeningProfile(true);
        void calculateGuideData({
          nDate,
          nTime,
          nCity,
          tCity,
          tDate,
          tTime,
        }).finally(() => {
          setAutoOpeningProfile(false);
        });
      }
      return;
    }

    // 2) Profilde doğum bilgisi yoksa yerel önbellekteki son form alanlarını doldur
    autoOpenedProfileRef.current = true;
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        const nDate = parsed.natalDateStr || '1990-01-01';
        const nTime = parsed.natalTimeStr || '12:00';
        const nCity = parsed.cityKey || null;
        const tCity = parsed.transitCityKey || null;

        setNatalDateStr(nDate);
        setNatalTimeStr(nTime);
        if (nCity) setCityKey(nCity);
        if (tCity) setTransitCityKey(tCity);

        if (parsed.transitDateStr || parsed.transitTimeStr || parsed.autoLoad) {
          try {
            localStorage.setItem(
              STORAGE_KEY,
              JSON.stringify({
                natalDateStr: nDate,
                natalTimeStr: nTime,
                cityKey: nCity,
                transitCityKey: tCity,
              })
            );
          } catch { }
        }

        if (hasDailyGuideAccess && nCity && (qAuto === '1' || parsed.autoLoad)) {
          setAutoOpeningProfile(true);
          void calculateGuideData({
            nDate,
            nTime,
            nCity,
            tCity,
            tDate,
            tTime,
          }).finally(() => {
            setAutoOpeningProfile(false);
          });
        }
      }
    } catch { }
  }, [authLoading, accessLoading, hasDailyGuideAccess, hasSavedProfileBirth, birthProfile, normalizedProfileDate]);

  const shiftDateStrByDays = (baseDateStr: string, deltaDays: number): string => {
    const parts = baseDateStr.split('-').map(Number);
    const dt =
      parts.length === 3 && !isNaN(parts[0])
        ? new Date(Date.UTC(parts[0], parts[1] - 1, parts[2], 12, 0, 0))
        : new Date();
    dt.setUTCDate(dt.getUTCDate() + deltaDays);
    return dt.toISOString().split('T')[0];
  };

  const dailyGuide: SevenLayersDailyGuideReport | null = useMemo(() => {
    if (!transitData) return null;
    const activeCity = transitCityKey || cityKey;
    const [y, m, d] = appliedDateStr.split('-').map(Number);
    const [hh, mm] = (appliedTimeStr || '12:00').split(':').map(Number);
    const targetDateObj =
      y && m && d
        ? new Date(y, m - 1, d, hh || 12, mm || 0, 0)
        : new Date();

    return generate7LayersDailyGuide({
      transitPlanets: transitData.transitPlanets,
      allTransitAspects: transitData.transitAspects,
      natalPlanets: transitData.natalChart.planets,
      natalHouses: transitData.natalChart.houses,
      transitHouses: transitData.transitHouses,
      targetDate: targetDateObj,
      dateStr: appliedDateStr,
      lat: activeCity?.lat ?? 41.0082,
      lon: activeCity?.lon ?? 28.9784,
      cityName: activeCity?.name || 'İstanbul',
      natalBirthDate: `${natalDateStr}T${natalTimeStr || '12:00'}:00`,
      natalUtcIso: transitData.natalUtcIso,
      transitUtcIso: transitData.transitUtcIso,
      consciousnessMode,
    });
  }, [transitData, appliedDateStr, appliedTimeStr, cityKey, transitCityKey, natalDateStr, natalTimeStr, consciousnessMode]);

  const scheduleItems: ActiveChartScheduleDayItem[] = useMemo(() => {
    if (!transitData || !showSchedulePanel) return [];
    const startM = scheduleMode === 'month' ? scheduleMonth0 : 0;
    const daysCount =
      scheduleMode === 'month'
        ? new Date(Date.UTC(scheduleYear, scheduleMonth0 + 1, 0)).getUTCDate()
        : (scheduleYear % 4 === 0 && scheduleYear % 100 !== 0) || scheduleYear % 400 === 0
          ? 366
          : 365;

    return scanActiveChartScheduleRange(
      transitData.natalChart.planets,
      transitData.natalChart.houses,
      scheduleYear,
      startM,
      daysCount,
      `${natalDateStr}T${natalTimeStr || '12:00'}:00`
    ).filter((it) => it.dateStr >= minTransitDate && it.dateStr <= maxTransitDate);
  }, [transitData, showSchedulePanel, scheduleMode, scheduleYear, scheduleMonth0, natalDateStr, natalTimeStr, minTransitDate, maxTransitDate]);

  const scheduleCounts = useMemo(() => {
    let assiah = 0;
    let yetzirah = 0;
    let beriyah = 0;
    let atziluth = 0;
    let both = 0;
    let rest = 0;
    for (const it of scheduleItems) {
      if (it.worldCode === 'ASSIAH') assiah++;
      else if (it.worldCode === 'YETZIRAH') yetzirah++;
      else if (it.worldCode === 'BERIYAH') beriyah++;
      else if (it.worldCode === 'ATZILUTH') atziluth++;
      else if (it.worldCode === 'BOTH') both++;
      else rest++;
    }
    return { assiah, yetzirah, beriyah, atziluth, both, rest, total: scheduleItems.length };
  }, [scheduleItems]);

  const filteredScheduleItems = useMemo(() => {
    if (scheduleFilter === 'ALL') return scheduleItems;
    if (scheduleFilter === 'ACTIVE_ONLY') {
      return scheduleItems.filter((it) => it.worldCode !== 'REST');
    }
    return scheduleItems.filter((it) => it.worldCode === scheduleFilter);
  }, [scheduleItems, scheduleFilter]);

  // Interactive Breathwork Timer Effect
  useEffect(() => {
    if (!isBreathingActive || !dailyGuide) return;
    const { inhaleSec, holdSec, exhaleSec, recommendedRounds } = dailyGuide.breathGuide;

    const timer = setInterval(() => {
      setBreathSecondsLeft((prev) => {
        if (prev > 1) return prev - 1;

        // Transition to next phase
        if (breathPhase === 'INHALE') {
          setBreathPhase('HOLD');
          return holdSec;
        }
        if (breathPhase === 'HOLD') {
          setBreathPhase('EXHALE');
          return exhaleSec;
        }
        // End of EXHALE -> Next round or complete
        if (breathRound >= recommendedRounds) {
          setIsBreathingActive(false);
          setBreathPhase('INHALE');
          setBreathRound(1);
          return inhaleSec;
        }
        setBreathRound((r) => r + 1);
        setBreathPhase('INHALE');
        return inhaleSec;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [isBreathingActive, breathPhase, breathRound, dailyGuide]);

  const toggleBreathTimer = () => {
    if (!dailyGuide) return;
    if (isBreathingActive) {
      setIsBreathingActive(false);
      return;
    }
    setBreathPhase('INHALE');
    setBreathSecondsLeft(dailyGuide.breathGuide.inhaleSec);
    setBreathRound(1);
    setIsBreathingActive(true);
  };

  const [selectedSessionHz, setSelectedSessionHz] = useState<number | null>(null);

  const uniqueRecommendedChakras = dailyGuide
    ? dailyGuide.chakraPrescription.recommendedChakras
        .filter((c, idx, arr) => arr.findIndex((x) => x.hz === c.hz) === idx)
        .sort((a, b) => a.hz - b.hz)
    : [];

  const activeSessionHz =
    selectedSessionHz && uniqueRecommendedChakras.some((c) => c.hz === selectedSessionHz)
      ? selectedSessionHz
      : uniqueRecommendedChakras[0]?.hz || 528;

  const handleSelectSessionHz = (hz: number) => {
    setSelectedSessionHz(hz);
    if (playingChakraHz !== null && playingChakraHz !== hz) {
      toggleWebChakraHz(hz);
    }
  };

  const toggleHolisticSession = () => {
    if (!dailyGuide) return;
    if (isBreathingActive && playingChakraHz !== null) {
      setIsBreathingActive(false);
      stopWebChakraAudio();
      return;
    }
    if (playingChakraHz !== activeSessionHz) {
      toggleWebChakraHz(activeSessionHz);
    }
    setBreathPhase('INHALE');
    setBreathSecondsLeft(dailyGuide.breathGuide.inhaleSec);
    setBreathRound(1);
    setIsBreathingActive(true);
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!cityKey) {
      setError('Lütfen doğum şehrinizi seçin.');
      return;
    }
    void calculateGuideData({
      nDate: natalDateStr,
      nTime: natalTimeStr,
      nCity: cityKey,
      tCity: transitCityKey,
      tDate: transitDateStr,
      tTime: transitTimeStr,
    });
  };

  const renderHoraBadge = (slot: GuidePlanetaryHourSlot) => {
    return (
      <div
        key={`${slot.isDay ? 'd' : 'n'}-${slot.index}`}
        className={`rounded-2xl p-3.5 border transition-all flex items-center justify-between gap-3 ${slot.isCurrentNow
          ? 'bg-emerald-500/20 border-emerald-400 shadow-[0_0_20px_rgba(16,185,129,0.2)]'
          : slot.isGoldenForToday
            ? 'bg-[#D4AF37]/15 border-[#D4AF37]/50'
            : 'bg-black/40 border-white/10'
          }`}
      >
        <div className="flex items-center gap-3">
          <div
            className="w-10 h-10 rounded-xl flex items-center justify-center text-lg font-black shrink-0 border"
            style={{
              color: slot.color,
              borderColor: `${slot.color}50`,
              backgroundColor: `${slot.color}18`,
            }}
          >
            {slot.symbol}
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-xs sm:text-sm font-extrabold text-white">
                {slot.planetTr} Saati
              </span>
              <span className="text-[10px] font-semibold px-2 py-0.5 rounded-md bg-white/10 text-gray-300">
                {slot.isDay ? `☀️ Gündüz ${slot.index}. Saat` : `🌙 Gece ${slot.index}. Saat`}
              </span>
              {slot.isCurrentNow && (
                <span className="text-[10px] font-black px-2 py-0.5 rounded-full bg-emerald-500 text-black">
                  ŞU AN AKTİF
                </span>
              )}
            </div>
            {slot.goldenReason && (
              <p className="text-[11px] text-[#FDE68A] font-medium mt-0.5">
                ✦ {slot.goldenReason}
              </p>
            )}
          </div>
        </div>
        <div className="text-right shrink-0">
          <span className="text-xs sm:text-sm font-black text-white tabular-nums block">
            {slot.startFormatted} - {slot.endFormatted}
          </span>
          {slot.isGoldenForToday && (
            <span className="text-[10px] text-amber-300 font-bold">
              ★ Altın Meditasyon Vakti
            </span>
          )}
        </div>
      </div>
    );
  };

  const renderMethodologySeal = (collapsible = true) => {
    const isExpanded = !collapsible || showMethodology;
    return (
    <div className="bg-gradient-to-br from-[#D4AF37]/10 via-[#0B0F19]/95 to-purple-900/15 border border-[#D4AF37]/30 rounded-3xl p-5 sm:p-6 shadow-2xl space-y-4">
      <button
        type="button"
        onClick={() => collapsible && setShowMethodology((v) => !v)}
        className={`w-full text-left flex items-center justify-between gap-3 ${collapsible ? 'cursor-pointer' : 'cursor-default'} ${isExpanded ? 'border-b border-white/10 pb-4' : ''}`}
      >
        <div>
          <span className="text-[11px] font-black uppercase tracking-wider text-[#D4AF37] flex items-center gap-1.5">
            <Sparkles size={14} /> KADİM BİLGELİK &amp; METODOLOJİ MÜHRÜ
          </span>
          <h2 className="text-sm sm:text-lg font-extrabold text-white mt-0.5">
            Bu Sistem Nasıl Hesaplanır? (6 Kadim Disiplin &amp; Hermetik Mühür)
          </h2>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <span className="hidden sm:inline-block text-[10px] font-extrabold px-3 py-1 rounded-full bg-[#D4AF37]/15 border border-[#D4AF37]/40 text-[#FDE68A]">
            Tam Astronomik Derece Hesabı
          </span>
          {collapsible && (
            <span className="w-8 h-8 rounded-xl bg-white/5 border border-white/15 flex items-center justify-center text-[#FDE68A]">
              {isExpanded ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
            </span>
          )}
        </div>
      </button>

      {isExpanded && (
      <>
      <p className="text-xs sm:text-sm text-gray-300 leading-relaxed">
        <strong className="text-[#FDE68A]">7Layers Günlük Meditasyon Rehberi</strong>; gökyüzündeki gerçek astronomik konumları (Swiss Ephemeris &amp; NASA/JPL hassasiyetinde) alarak <strong className="text-white">Kabala Sefirot, Golden Dawn 36 Dekan Tarot, 24 Elder Futhark Rune, Keldani Saatleri ve Çakra/Nefes pratiğiyle</strong> senkronize eder:
      </p>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-left">
        <div className="bg-black/45 border border-white/10 rounded-2xl p-4 space-y-1.5">
          <h3 className="text-xs sm:text-sm font-extrabold text-[#FDE68A]">
            1. Zîc 0°00&apos; Yevmü&apos;l-Kemâl (Tam Derece Zirve) Yasası
          </h3>
          <p className="text-xs text-gray-300 leading-relaxed">
            Klasik İslam ve Helenistik astroloji geleneğinde (Bîrûnî, İbn Arabî) bir transit açının enerji bedeninde kapı açtığı tek gerçek gün, gezegenin o açıyı <strong className="text-white">24 saat içinde tam 0°00&apos; sıfır noktasında kestiği (Kemâl / Partile)</strong> gündür. Haritanızda tam 0°00&apos; açı olmayan günlerde sistem gereksiz çakra yüklemesi yaptırmaz ve enerji bedeninizi <strong className="text-emerald-300">🌿 Doğal Akış (Sushumna)</strong> dinlenmesine alır.
          </p>
        </div>

        <div className="bg-black/45 border border-white/10 rounded-2xl p-4 space-y-1.5">
          <h3 className="text-xs sm:text-sm font-extrabold text-purple-300">
            2. Kabalistik 4 Âlem Harita Taraması (Beden • Ruh • Zihin • Kudret)
          </h3>
          <p className="text-xs text-gray-300 leading-relaxed">
            İnsan yalnızca fiziksel bedenden ibaret değildir (Lurianik Kabala <em>ABYA</em> &amp; Alice Bailey <em>Esoteric Astrology</em>). Sistem her gün eşzamanlı olarak <strong className="text-amber-200">1. Beden Haritanızı (Assiah / Tropikal)</strong>, enkarnasyon kontratınızı taşıyan <strong className="text-purple-200">2. Ruh Haritanızı (Yetzirah / Drakonik)</strong>, yüksek bilinç planınızı temsil eden <strong className="text-indigo-200">3. Zihin Haritanızı (Beriyah / 9. Harmonik Navamsa)</strong> ve merkezinde Güneş&apos;in (İlahi Öz / Monad) yer aldığı <strong className="text-rose-200">4. Kudret Haritanızı (Atziluth / Heliosentrik Güneş Merkezli)</strong> tarar. Fiziksel haritanızda hiçbir açı yokken yaşadığınız derin içsel sıçramaların hangi üst âlemden geldiğini nokta atışı yakalar.
          </p>
        </div>

        <div className="bg-black/45 border border-white/10 rounded-2xl p-4 space-y-1.5">
          <h3 className="text-xs sm:text-sm font-extrabold text-amber-300">
            3. Gerçek Astronomik Keldani Gezegen Saatleri (Hora) &amp; Kraliyet Yıldızları
          </h3>
          <p className="text-xs text-gray-300 leading-relaxed">
            Hermetik gelenekte <em>&ldquo;Zamansız yapılan çalışma, anahtarsız kapıyı zorlamaktır.&rdquo;</em> Bu modül günü sabit 60 dakikalık saatlere bölmez; bulunduğunuz şehrin enlem ve boylamına göre o günkü <strong className="text-white">gerçek Güneş doğuş ve batış saatini</strong> hesaplayıp gündüzü 12, geceyi 12 Keldani gezegen saatine böler ve aktif çakra devrenizle tam rezonansa giren <strong className="text-[#FDE68A]">Altın Meditasyon Saatini</strong> çıkarır.
          </p>
        </div>

        <div className="bg-black/45 border border-white/10 rounded-2xl p-4 space-y-1.5">
          <h3 className="text-xs sm:text-sm font-extrabold text-cyan-300">
            4. Çoklu Çakra Devresi, Swara Yoga Nefesi &amp; 3 Boyutlu Sinir Sistemi Kilidi
          </h3>
          <p className="text-xs text-gray-300 leading-relaxed">
            Alice Bailey&apos;nin <em>Esoteric Astrology</em> ve Tantrik <em>Shiva Swarodaya</em> öğretilerine göre çakralar tek başına değil, devre halinde çalışır. Sert 3. boyut açılarında sempatik sinir sistemini soğutan <strong className="text-white">4-4-8 İda Nadi nefesi</strong>, üst harita ve sabit yıldız günlerinde epifizi (nöron aktivasyonunu) açan <strong className="text-white">4-4-6 Pranayama nefesi</strong>; canlı Hz ses frekansı, parmak mührü (Mudra), tohum ses (Bija Mantra), pusula yönü (Dig-Shuddhi) ve kutsal geometri (Tattva) ile birleşerek enerji bedeninizde tam bir simya kilidi oluşturur.
          </p>
        </div>

        <div className="bg-red-950/30 border border-red-500/35 rounded-2xl p-4 space-y-2 md:col-span-2">
          <h3 className="text-xs sm:text-sm font-extrabold text-rose-300">
            5. Bilinç Seviyesine Göre Yapılmaması Gerekenler (4&apos;lü Çapraz Doğrulama &amp; Şevirat Ha-Kelim Güvenlik Yasası)
          </h3>
          <p className="text-xs text-gray-200 leading-relaxed">
            Lurianik Kabala&apos;daki <strong className="text-rose-200">Şevirat Ha-Kelim (Kapların Kırılması)</strong> ve İbn Arabî&apos;nin <em>İstidat (Kapasite)</em> yasasına göre sistem tek başına nefes saniyesine bakmaz; <strong className="text-white">1) Akciğer/Kondisyon Adalet Filtresi</strong> (sporcu veya solunum hassasiyeti düzeltmesi), <strong className="text-white">2) Swara Burun Kanalı &amp; Zorlamasız Vagus/BOLT Nefes Eşiği</strong>, <strong className="text-white">3) Somatik Beden Zırhı (çene/omuz/mide gerilimi)</strong> ve <strong className="text-white">4) Ters Köşe Ruhsal Ego (Klipot) Testi</strong> ile gerçek bilinç katmanınızı doğrular:
          </p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-1 text-xs">
            <div className="p-3 rounded-xl bg-black/50 border border-red-500/25 text-red-100/90 leading-relaxed">
              <strong className="text-red-300 block mb-1">
                ⛔ Düşük / Stresli Frekansta (1. Assiah &amp; 2. Yetzirah) Yapılmaması Gerekenler:
              </strong>
              Korku, öfke, panik, bedensel gerilim (çene/mide sıkılığı) veya kondisyon ayarlı Vagus/BOLT nefes eşiğinin <strong className="text-white">&lt; 25 saniye</strong> olduğu sempatik sinir sistemi yükünde; kesinlikle <strong className="text-white">852 Hz / 963 Hz üst çakra (Alın &amp; Tepe) yüklemesi</strong>, uzun nefes tutma (<em>Kumbhaka</em>) ve soyut 4. Kudret (Heliosentrik) sıçrama çalışmaları <u>yapılmamalıdır</u>. Topraklanmamış bedende üst çakra zorlaması baş ağrısı, baş dönmesi, sinirsel tahriş ve duygusal patlama yaratır. Önce <strong className="text-emerald-300">🛡️ 1. Beden &amp; Duygu Dengeleme Modu</strong> (396/528 Hz, 4-2-8 yavaş nefes verme ve 20+ dk topraklanma) uygulanmalıdır.
            </div>
            <div className="p-3 rounded-xl bg-black/50 border border-indigo-500/25 text-indigo-100/90 leading-relaxed">
              <strong className="text-indigo-300 block mb-1">
                ⚡ Yüksek / Gözlemci Frekansta (3. Beriyah &amp; 4. Atziluth) Yapılmaması Gerekenler:
              </strong>
              Somatik bedenin tamamen gevşek, çift burun kanalının (<em>Sushumna</em>) dengeli, kondisyon ayarlı Vagus/BOLT nefes eşiğinin <strong className="text-white">40+ saniye</strong> ve ruhsal kibirden arınmış olduğu yüksek bilinç halinde; meditasyon sırasında zihninizi gündelik para/gelecek kaygısına, <strong className="text-white">&ldquo;bana zarar gelmesin&rdquo; korkusuna</strong> veya <strong className="text-white">&ldquo;illa benim kafamdaki plan, benim istediğim şekilde olsun&rdquo; inadına</strong> odaklamayın. Bu tarz dünyevi korku ve kontrol hırsı, o gün yakalayacağınız yüksek ruhsal sıçramayı ve ilham akışını anında kapatır. Bu seviyede <strong className="text-indigo-200">⚡ 2. Üst Bilinç &amp; Sıçrama Modu</strong> seçilmeli, seans sonunda ise o yüksek enerjiyi gerçek hayatınıza ve bedeninize indirmek için 15 dk topraklanma asla atlanmamalıdır.
            </div>
          </div>
        </div>

        <div className="bg-gradient-to-br from-[#D4AF37]/10 via-black/55 to-sky-950/30 border border-[#D4AF37]/35 rounded-2xl p-4 space-y-2 md:col-span-2">
          <h3 className="text-xs sm:text-sm font-extrabold text-[#FDE68A]">
            6. 🗝️ Günün Hermetik Mührü (Kabala • Golden Dawn Tarot Dekan • Elder Futhark Rune • Human Design Kapısı) &amp; ✦ 3 Saniyelik Rezonans Aynası
          </h3>
          <p className="text-xs text-gray-200 leading-relaxed">
            Tüm semboller o günkü gerçek astronomik derecelerden ve bulunduğunuz şehrin yerel koordinatlarından hesaplanır:
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-0.5 text-xs text-gray-300 leading-relaxed">
            <div className="p-2.5 rounded-xl bg-black/45 border border-purple-500/25">
              <strong className="text-purple-300">• Kabala Sefirot &amp; Sefer Yetzirah:</strong> Haritanızda o gün tetiklenen gezegen kanalından Hayat Ağacı Sefirası (<em>Binah–Yesod</em>) ve 7 Çift İbrani Harfi; Ay&apos;ın geçtiği burç ve kişisel Natal Evinizden 12 Basit Harf yolu eşleştirilir.
            </div>
            <div className="p-2.5 rounded-xl bg-black/45 border border-amber-500/25">
              <strong className="text-amber-300">• Golden Dawn 36 Dekan Tarot:</strong> Aktif 0°00&apos; günlerinde tetiklenen <em>Natal Gezegeninizin</em> gerçek 10° Book T dekanı; Doğal Akış günlerinde Transit Ay dekanının kişisel Natal Evinizdeki yankısı ve Doğum Güneş Dekanınız gösterilir.
            </div>
            <div className="p-2.5 rounded-xl bg-black/45 border border-cyan-500/25">
              <strong className="text-cyan-300">• 24 Elder Futhark Rune &amp; 3 Aett:</strong> Geleneksel 15° Güneş Runik Takvimi (0° Yengeç = <em>ᚠ Fehu</em>) üzerinden içinde bulunduğunuz 15 günlük Mevsim Runesi ile <em>Doğum Güneş Runeniz</em> ve 3 Aett ailesi (Freyr, Heimdall, Tyr) etkileşimi sunulur.
            </div>
            <div className="p-2.5 rounded-xl bg-black/45 border border-emerald-500/25">
              <strong className="text-emerald-300">• Human Design Nötrino Kapısı &amp; Yerel Ufuk:</strong> Bulunduğunuz ilin saat dilimi ve koordinatlarına göre günün Güneş, Dünya ve Yerel Ufuk (Yükselen) I-Ching kapıları, doğum anı + 88° öncesi sabit kapılarınızla eşleştirilerek geçici kanal veya açık kapı etkiniz belirlenir.
            </div>
          </div>
        </div>
      </div>
      </>
      )}
    </div>
    );
  };

  if (authLoading || accessLoading) {
    return (
      <div className="min-h-screen pt-32 pb-24 px-4 flex items-center justify-center text-white">
        <Loader2 size={28} className="animate-spin text-[#D4AF37]" />
      </div>
    );
  }

  const handleStartCheckout = (planId: 'daily-guide-1m' | 'daily-guide-3m' | 'daily-guide-12m') => {
    const query = new URLSearchParams({
      type: planId,
      email: user?.email || '',
    }).toString();
    const targetUrl = `/checkout/guest?${query}`;
    if (!user) {
      setPendingCheckoutUrl(targetUrl);
      setShowAuthModal(true);
      return;
    }
    router.push(targetUrl);
  };

  if (!hasDailyGuideAccess) {
    return (
      <div className="min-h-screen pt-24 pb-24 px-4 sm:px-6 relative text-white">
        <div className="max-w-5xl mx-auto space-y-8">
          <div>
            <AnalysisBackButton hasActiveResult={false} />
          </div>

          <div className="bg-black/70 backdrop-blur-xl border border-[#D4AF37]/40 rounded-3xl p-6 sm:p-8 shadow-2xl space-y-6">
            <div className="text-center space-y-2">
              <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-amber-500/20 border border-amber-400/50 text-[#FDE68A] text-[11px] font-black uppercase tracking-wider">
                <Sparkles size={13} /> 🔥 KURUCU ÜYE LANSMAN FIRSATI • İLK 100 KİŞİYE ÖZEL %30 İNDİRİM
              </span>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-white">
                Günlük Meditasyon Rehberi &amp; 365 Günlük 4 Âlem Takvimi
              </h1>
              <p className="text-xs sm:text-sm text-gray-300 leading-relaxed max-w-2xl mx-auto">
                Doğum haritanıza özel 4 Âlem (0°00&apos;) aktif günler takviminizi, canlı Çakra Hz sentezleyicinizi, Swara Nefes Sayacınızı ve Keldani Gezegen Saatlerinizi kurucu üyelere özel lansman avantajıyla hemen açın:
              </p>
            </div>

            <div className="p-3.5 sm:p-4 rounded-2xl bg-gradient-to-r from-amber-500/10 via-[#D4AF37]/10 to-cyan-950/30 border border-[#D4AF37]/35 text-xs text-gray-200 leading-relaxed">
              <strong className="text-[#FDE68A]">⏳ Tam Yaşam Döngüsü (Geçmiş &amp; Gelecek Yıllar) Taraması Tüm Paketlerde Açık:</strong>{' '}
              1 aylık paketi seçseniz dahi aktif erişim süreniz boyunca doğum tarihinizden itibaren geçmişteki hayat kırılmalarınızı ve <strong className="text-white">gelecek yıllardaki tüm yaşam döngünüzü (120 yıllık kadim ömür takvimine kadar)</strong> serbestçe inceleyebilirsiniz. Paket süreleri (30 / 90 / 365 gün); her gün canlı çalışan Çakra Hz sentezleyici, Swara Nefes Sayacı, anlık Keldani Gezegen Saatleri ve günlük Rezonans Aynası takibinizin kesintisiz açık kalma süresini belirler.
            </div>

            {/* 3'LÜ LANSMAN PAKET KARTLARI (SEÇENEK A) */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {[
                {
                  id: 'daily-guide-1m' as const,
                  badge: 'BAŞLANGIÇ • %30 İNDİRİM',
                  title: '1 Aylık Lansman Erişimi',
                  duration: '30 Gün Tam Erişim',
                  oldPrice: '528 TL',
                  price: '369 TL',
                  subPrice: 'Solfeggio 528 TL liste fiyatı yerine lansmana özel',
                  features: [
                    '30 gün boyunca canlı Çakra Hz + Swara Nefes Sayacı',
                    'Geçmiş & gelecek tüm yaşam döngüsü (120 yıla kadar) 4 Âlem (0°00\') takvimi',
                    'Anlık Keldani Gezegen Saatleri (Hora) & 8 sütunlu reçete',
                    'Frekans Aynası & 3 Saniyelik Rezonans Aynası kaydı',
                  ],
                  featured: false,
                },
                {
                  id: 'daily-guide-3m' as const,
                  badge: 'MEVSİMLİK DÖNGÜ',
                  title: '3 Aylık Mevsimlik Paket',
                  duration: '90 Gün Tam Erişim',
                  oldPrice: '1.584 TL',
                  price: '1.050 TL',
                  subPrice: 'Aylık 350 TL’ye gelir (534 TL tasarruf)',
                  features: [
                    '90 gün (1 tam mevsim) kesintisiz canlı seans & pratik erişimi',
                    'Geçmiş & gelecek tüm yaşam döngüsü (120 yıla kadar) 4 Âlem takvimi',
                    '90 günlük Keldani Saatleri, Kraliyet Yıldızları & Rezonans takibi',
                    'Web + Mobil eşzamanlı kullanım',
                  ],
                  featured: false,
                },
                {
                  id: 'daily-guide-12m' as const,
                  badge: '⭐ EN AVANTAJLI • 4 AY HEDİYE',
                  title: 'Yıllık 365 Günlük Kozmik Takvim',
                  duration: '365 Gün Tam Erişim',
                  oldPrice: '3.960 TL',
                  price: '2.999 TL',
                  subPrice: 'Aylık sadece 249 TL (6.336 TL değerinde)',
                  features: [
                    'Yılın 365 günü kesintisiz canlı Çakra Hz, Swara & Hora seans modu',
                    'Geçmiş & gelecek tüm yaşam döngüsü 4 Âlem (Beden • Ruh • Zihin • Kudret) takvimi',
                    '1 tam yıllık kişisel Rezonans Aynası & Sefirot örüntü arşivi',
                    '4 ay hediye + Kurucu üye fiyat koruması (Web & Mobil)',
                  ],
                  featured: true,
                },
              ].map((plan) => {
                const isSel = selectedPlan === plan.id;
                return (
                  <div
                    key={plan.id}
                    onClick={() => setSelectedPlan(plan.id)}
                    className={`rounded-2xl p-5 border transition-all cursor-pointer flex flex-col justify-between ${
                      plan.featured
                        ? isSel
                          ? 'bg-gradient-to-b from-[#D4AF37]/25 via-[#D4AF37]/10 to-black/80 border-[#D4AF37] shadow-[0_0_30px_rgba(212,175,55,0.28)] scale-[1.01]'
                          : 'bg-gradient-to-b from-[#D4AF37]/15 to-black/70 border-[#D4AF37]/60 hover:border-[#D4AF37]'
                        : isSel
                        ? 'bg-white/10 border-[#D4AF37] shadow-[0_0_20px_rgba(212,175,55,0.2)]'
                        : 'bg-white/5 border-white/10 hover:border-white/25'
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2 mb-3">
                        <span
                          className={`text-[10px] font-black px-2.5 py-0.5 rounded-full ${
                            plan.featured
                              ? 'bg-[#D4AF37] text-black'
                              : 'bg-white/10 text-amber-200'
                          }`}
                        >
                          {plan.badge}
                        </span>
                      </div>
                      <h2 className="text-lg font-extrabold text-white">{plan.title}</h2>
                      <p className="text-xs text-gray-400 mb-3">{plan.duration}</p>

                      <div className="flex items-baseline gap-2.5 mb-1">
                        <span className="text-sm text-gray-400 line-through">{plan.oldPrice}</span>
                        <span className="text-2xl sm:text-3xl font-black text-[#FDE68A]">{plan.price}</span>
                      </div>
                      <p className="text-[11px] text-emerald-300 font-semibold mb-4">
                        {plan.subPrice}
                      </p>

                      <ul className="space-y-2 text-xs text-gray-200 mb-5">
                        {plan.features.map((f, i) => (
                          <li key={i} className="flex items-start gap-2">
                            <CheckCircle2 size={14} className="text-[#D4AF37] shrink-0 mt-0.5" />
                            <span>{f}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleStartCheckout(plan.id);
                      }}
                      className={`w-full py-3 px-4 rounded-xl font-black text-xs sm:text-sm transition-all cursor-pointer ${
                        plan.featured
                          ? 'bg-gradient-to-r from-[#D4AF37] to-[#F59E0B] hover:opacity-95 text-black shadow-lg shadow-[#D4AF37]/25'
                          : 'bg-white/10 hover:bg-[#D4AF37] text-white hover:text-black border border-white/15'
                      }`}
                    >
                      ✨ Bu Paketi Hemen Aç ({plan.price})
                    </button>
                  </div>
                );
              })}
            </div>

            {/* USTA ÜYELİK KÖPRÜSÜ */}
            <div className="p-4 rounded-2xl bg-gradient-to-r from-purple-950/50 via-indigo-950/40 to-black/60 border border-purple-500/40 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <span className="text-[10px] font-black uppercase tracking-wider text-purple-300 block">
                  👑 USTA SEVİYESİ (999 TL / AY) AVANTAJI
                </span>
                <p className="text-xs sm:text-sm text-purple-100 mt-0.5">
                  <strong>Usta Üyeliği</strong> seçtiğinizde <strong>Günlük Meditasyon Rehberi</strong>, tüm 4 boyutlu harita okumaları, VIP teknolojiler ve tüm Kadim Dersler ücretsiz olarak hesabınıza açılır.
                </p>
              </div>
              <button
                type="button"
                onClick={() => router.push('/membership')}
                className="shrink-0 px-5 py-2.5 rounded-xl bg-purple-500 hover:bg-purple-400 text-white font-extrabold text-xs cursor-pointer transition-all"
              >
                Usta Üyeliği İncele →
              </button>
            </div>
          </div>

          {renderMethodologySeal()}
        </div>

        <AuthPromptModal
          isOpen={showAuthModal}
          onClose={() => setShowAuthModal(false)}
          redirectUrl={pendingCheckoutUrl}
        />
      </div>
    );
  }

  return (
    <div className="min-h-screen pt-24 pb-24 px-4 sm:px-6 relative text-white">
      <div className="max-w-6xl mx-auto">
        <AnalysisBackButton hasActiveResult={!!dailyGuide} />

        {/* Header */}
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between mb-8 gap-4">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-[#D4AF37]/25 to-[#0EA5E9]/20 border border-[#D4AF37]/40 flex items-center justify-center text-[#D4AF37] shadow-[0_0_25px_rgba(212,175,55,0.2)]">
              <BookOpen size={30} />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2 mb-1">
                <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#D4AF37]/15 border border-[#D4AF37]/30 text-[#FDE68A] text-[10px] font-extrabold uppercase tracking-wider">
                  <Sparkles size={11} /> 8 Sütunlu Kişisel Ezoterik Uygulama Reçetesi
                </div>
                {dailyGuidePlanLabel && (
                  <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-400/35 text-emerald-300 text-[10px] font-extrabold">
                    ✓ {dailyGuidePlanLabel}
                    {dailyGuideExpiresAt
                      ? ` • Bitiş: ${new Date(dailyGuideExpiresAt).toLocaleDateString('tr-TR')}`
                      : ''}
                  </div>
                )}
              </div>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-white">
                Günlük Meditasyon Rehberi
              </h1>
              <p className="text-xs sm:text-sm text-mystic-text-muted">
                Doğum haritanızın o günkü dereceli açılarına göre kişisel çakra frekansı, en etkili gezegen saati, nefes, mudra, yön ve taş reçeteniz
              </p>
            </div>
          </div>
        </div>

        {/* Form or Active Guide */}
        {!dailyGuide && !error && (autoOpeningProfile || (!autoOpenedProfileRef.current && hasSavedProfileBirth)) ? (
          <div className="max-w-xl mx-auto bg-black/55 backdrop-blur-xl border border-[#D4AF37]/30 p-10 rounded-3xl shadow-2xl flex flex-col items-center justify-center text-center gap-3">
            <Loader2 size={30} className="animate-spin text-[#D4AF37]" />
            <p className="text-sm font-bold text-[#FDE68A]">
              Günlük Meditasyon Rehberiniz Açılıyor...
            </p>
            <p className="text-xs text-mystic-text-muted">
              Profilinizde kayıtlı doğum haritanıza ve bulunduğunuz konuma göre bugünün 6 katmanlı reçetesi hazırlanıyor.
            </p>
          </div>
        ) : !dailyGuide ? (
          <>
          <div className="max-w-2xl mx-auto bg-black/50 backdrop-blur-xl border border-white/10 p-6 sm:p-8 rounded-3xl shadow-2xl">
            <h3 className="text-lg font-bold text-[#D4AF37] mb-2 flex items-center gap-2">
              <Sparkles size={20} /> Kişisel Günlük Rehberinizi Oluşturun
            </h3>
            <p className="text-xs text-mystic-text-muted mb-6 leading-relaxed">
              Doğum bilgilerinizi ve rehberini görmek istediğiniz tarihi seçin. Sistem o günkü dar dereceli transitlerinize ve bulunduğunuz şehrin Güneş doğuş/batış saatine göre 6 katmanlı kişisel uygulama rehberinizi hazırlayacaktır.
            </p>

            <form onSubmit={handleFormSubmit} className="space-y-6">
              <div className="space-y-4">
                <h4 className="text-xs uppercase tracking-wider text-white/70 font-bold border-b border-white/10 pb-2">
                  1. Doğum Bilgileriniz (Natal Harita)
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs text-mystic-text-muted mb-1">
                      Doğum Tarihi
                    </label>
                    <input
                      type="date"
                      required
                      min="1900-01-01"
                      max={defaultTDate}
                      value={natalDateStr}
                      onChange={(e) => setNatalDateStr(e.target.value)}
                      className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white text-sm focus:outline-none focus:border-[#D4AF37]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-mystic-text-muted mb-1">
                      Doğum Saati
                    </label>
                    <SafeTimePicker value={natalTimeStr} onChange={setNatalTimeStr} />
                  </div>
                </div>
                <div>
                  <label className="block text-xs text-mystic-text-muted mb-1">
                    Doğum Şehri
                  </label>
                  <LocationAutocomplete
                    onSelect={(city: AstroCity) => setCityKey(city)}
                    defaultDisplay={cityKey ? `${cityKey.name}, ${cityKey.country}` : ''}
                    placeholder="Doğduğunuz şehri arayın..."
                  />
                </div>
              </div>

              <div className="space-y-4 pt-2">
                <h4 className="text-xs uppercase tracking-wider text-[#0EA5E9] font-bold border-b border-white/10 pb-2">
                  2. Uygulama Günü & Bulunduğunuz Şehir (Gezegen Saatleri İçin)
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs text-mystic-text-muted mb-1">
                      Uygulama Tarihi
                    </label>
                    <input
                      type="date"
                      required
                      min={minTransitDate}
                      max={maxTransitDate}
                      value={transitDateStr}
                      onChange={(e) => setTransitDateStr(e.target.value)}
                      className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white text-sm focus:outline-none focus:border-[#0EA5E9]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-mystic-text-muted mb-1">
                      Referans Saat
                    </label>
                    <SafeTimePicker value={transitTimeStr} onChange={setTransitTimeStr} />
                  </div>
                </div>
                <div>
                  <label className="block text-xs text-mystic-text-muted mb-1">
                    Şu An Bulunduğunuz Şehir (Opsiyonel - Boşsa Doğum Şehri Alınır)
                  </label>
                  <LocationAutocomplete
                    onSelect={(city: AstroCity) => setTransitCityKey(city)}
                    defaultDisplay={
                      transitCityKey ? `${transitCityKey.name}, ${transitCityKey.country}` : ''
                    }
                    placeholder="Güneş doğuş/batış gezegen saati için bulunduğunuz şehir..."
                  />
                </div>
              </div>

              {error && (
                <div className="p-3 bg-red-500/10 border border-red-500/30 rounded-xl flex items-center gap-2 text-red-300 text-xs">
                  <AlertCircle size={16} />
                  <span>{error}</span>
                </div>
              )}

              <button
                type="submit"
                disabled={isAnalyzing}
                className="w-full bg-gradient-to-r from-[#D4AF37] to-[#F59E0B] hover:from-[#F59E0B] hover:to-[#D4AF37] text-black font-extrabold py-4 rounded-xl shadow-lg transition-all flex items-center justify-center gap-2 text-sm cursor-pointer disabled:opacity-50"
              >
                {isAnalyzing ? (
                  <>
                    <Loader2 size={18} className="animate-spin" />
                    <span>6 Katmanlı Günlük Rehberiniz Hesaplanıyor...</span>
                  </>
                ) : (
                  <>
                    <Sparkles size={18} />
                    <span>Günlük Meditasyon Rehberimi Aç</span>
                  </>
                )}
              </button>
            </form>
          </div>
          <div className="mt-8">{renderMethodologySeal()}</div>
          </>
        ) : (
          <div className="space-y-6">
            {/* Top Toolbar: Past/Future Day Navigator & Profile Switch */}
            <div className="bg-black/55 backdrop-blur-xl border border-white/10 p-3.5 sm:p-4 rounded-2xl flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  disabled={isAnalyzing || transitDateStr <= minTransitDate}
                  onClick={() => {
                    if (!cityKey) return;
                    const prevD = shiftDateStrByDays(transitDateStr, -1);
                    if (prevD < minTransitDate) return;
                    setTransitDateStr(prevD);
                    void calculateGuideData({
                      nDate: natalDateStr,
                      nTime: natalTimeStr,
                      nCity: cityKey,
                      tCity: transitCityKey,
                      tDate: prevD,
                      tTime: transitTimeStr,
                    });
                  }}
                  className="px-3 py-2 bg-white/5 hover:bg-white/10 text-white rounded-xl text-xs font-bold border border-white/10 transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  ◀ -1 Gün
                </button>

                <div className="flex items-center gap-2 bg-black/60 border border-white/15 rounded-xl px-3 py-1.5">
                  <Calendar size={14} className="text-[#D4AF37] shrink-0" />
                  <input
                    type="date"
                    min={minTransitDate}
                    max={maxTransitDate}
                    value={transitDateStr}
                    onChange={(e) => {
                      const newD = e.target.value;
                      setTransitDateStr(newD);
                      if (/^\d{4}-\d{2}-\d{2}$/.test(newD) && cityKey) {
                        const tYear = Number(newD.split('-')[0]);
                        if (tYear >= 1900) {
                          if (newD < minTransitDate || newD > maxTransitDate) {
                            setError(
                              `Uygulama tarihi yalnızca doğum tarihiniz (${minTransitDate}) ile 120 yıllık yaşam döngüsü sınırı (${maxScheduleYear}) arasında seçilebilir.`
                            );
                            return;
                          }
                          void calculateGuideData({
                            nDate: natalDateStr,
                            nTime: natalTimeStr,
                            nCity: cityKey,
                            tCity: transitCityKey,
                            tDate: newD,
                            tTime: transitTimeStr,
                          });
                        }
                      }
                    }}
                    className="bg-transparent text-white text-xs sm:text-sm focus:outline-none"
                  />
                  <div className="border-l border-white/10 pl-2">
                    <SafeTimePicker
                      value={transitTimeStr}
                      onChange={(newT) => {
                        setTransitTimeStr(newT);
                        if (/^\d{2}:\d{2}$/.test(newT) && cityKey) {
                          void calculateGuideData({
                            nDate: natalDateStr,
                            nTime: natalTimeStr,
                            nCity: cityKey,
                            tCity: transitCityKey,
                            tDate: transitDateStr,
                            tTime: newT,
                          });
                        }
                      }}
                      className="text-xs scale-90 origin-left"
                    />
                  </div>
                </div>

                <button
                  type="button"
                  disabled={isAnalyzing || transitDateStr >= maxTransitDate}
                  onClick={() => {
                    if (!cityKey) return;
                    const nextD = shiftDateStrByDays(transitDateStr, 1);
                    if (nextD > maxTransitDate) return;
                    setTransitDateStr(nextD);
                    void calculateGuideData({
                      nDate: natalDateStr,
                      nTime: natalTimeStr,
                      nCity: cityKey,
                      tCity: transitCityKey,
                      tDate: nextD,
                      tTime: transitTimeStr,
                    });
                  }}
                  className="px-3 py-2 bg-white/5 hover:bg-white/10 text-white rounded-xl text-xs font-bold border border-white/10 transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  +1 Gün ▶
                </button>

                <button
                  type="button"
                  disabled={isAnalyzing}
                  onClick={() => {
                    if (!cityKey) return;
                    const { dateStr: nD, timeStr: nT } = getLocalNowStrings();
                    setTransitDateStr(nD);
                    setTransitTimeStr(nT);
                    void calculateGuideData({
                      nDate: natalDateStr,
                      nTime: natalTimeStr,
                      nCity: cityKey,
                      tCity: transitCityKey,
                      tDate: nD,
                      tTime: nT,
                    });
                  }}
                  className="px-3 py-2 bg-white/5 hover:bg-white/10 text-white rounded-xl text-xs font-semibold border border-white/10 transition-colors cursor-pointer disabled:opacity-50"
                >
                  Bugün
                </button>

                <button
                  type="button"
                  disabled={isAnalyzing}
                  onClick={() => {
                    if (!cityKey) return;
                    void calculateGuideData({
                      nDate: natalDateStr,
                      nTime: natalTimeStr,
                      nCity: cityKey,
                      tCity: transitCityKey,
                      tDate: transitDateStr,
                      tTime: transitTimeStr,
                    });
                  }}
                  className="flex items-center gap-1.5 px-3.5 py-2 bg-[#D4AF37] hover:bg-[#F59E0B] text-black font-extrabold rounded-xl text-xs transition-all cursor-pointer disabled:opacity-50"
                >
                  {isAnalyzing ? (
                    <Loader2 size={13} className="animate-spin" />
                  ) : (
                    <RefreshCw size={13} />
                  )}
                  <span>Tarihi Tara</span>
                </button>
              </div>

              <div className="flex items-center justify-between lg:justify-end gap-3 border-t lg:border-t-0 border-white/10 pt-2.5 lg:pt-0">
                <div className="text-xs text-gray-300">
                  <span className="text-mystic-text-muted">Harita & Konum:</span>{' '}
                  <strong className="text-white">
                    {natalDateStr} • {(transitCityKey || cityKey)?.name}
                  </strong>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    stopWebChakraAudio();
                    setIsBreathingActive(false);
                    setTransitData(null);
                  }}
                  className="px-3 py-1.5 bg-white/5 hover:bg-white/15 rounded-xl text-xs text-white border border-white/10 transition-colors cursor-pointer shrink-0"
                >
                  Bilgileri Değiştir
                </button>
              </div>
            </div>

            {/* 8'li Ezoterik Reçete Özeti (Çakra • Nefes • Topraklanma • Gezegen Saati • Renk • Yön/Geometri • Mudra/Mantra • Kristal/Aroma) & 4 Adımlı Plan */}
            <div className="bg-gradient-to-br from-[#D4AF37]/15 via-black/60 to-[#0EA5E9]/10 border border-[#D4AF37]/40 rounded-3xl p-5 sm:p-6 shadow-xl space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-black uppercase tracking-wider text-[#FDE68A] flex items-center gap-2">
                  <Sparkles size={15} /> GÜNÜN 8&apos;Lİ EZOTERİK REÇETESİ & UYGULAMA PLANI ({appliedDateStr})
                </span>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-[11px] font-bold px-3 py-1 rounded-full bg-white/10 text-white border border-white/15">
                    {dailyGuide.fivePillarSummary.activeWorldsSummary}
                  </span>
                  <button
                    type="button"
                    onClick={() => setShowSchedulePanel((prev) => !prev)}
                    className={`text-[11px] font-extrabold px-3 py-1 rounded-full border transition-all flex items-center gap-1.5 cursor-pointer ${showSchedulePanel
                      ? 'bg-[#D4AF37] text-black border-[#D4AF37]'
                      : 'bg-[#D4AF37]/15 hover:bg-[#D4AF37]/25 text-[#FDE68A] border-[#D4AF37]/40'
                      }`}
                  >
                    <Calendar size={12} />
                    <span>
                      {showSchedulePanel
                        ? 'Aylık / Yıllık Harita Takvimini Kapat'
                        : '📅 Aylık / Yıllık Hangi Gün Hangi Harita Çalışıyor?'}
                    </span>
                    {showSchedulePanel ? <ChevronUp size={13} /> : <ChevronDown size={13} />}
                  </button>
                </div>
              </div>

              {/* KOMPAKT FREKANS & BİLİNÇ MODU ŞERİDİ (DETAY DOKUNUNCA AÇILIR) */}
              <div className="bg-black/55 border border-white/10 rounded-2xl p-3.5 space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => setConsciousnessMode('AUTO')}
                      className={`px-3 py-1.5 rounded-xl text-xs font-extrabold border transition-all cursor-pointer ${consciousnessMode === 'AUTO'
                        ? 'bg-[#D4AF37] text-black border-[#D4AF37]'
                        : 'bg-white/5 text-gray-300 border-white/10 hover:bg-white/10'
                        }`}
                    >
                      ⚖️ Doğal Akış
                    </button>
                    <button
                      type="button"
                      onClick={() => setConsciousnessMode('GROUNDING_SHIELD')}
                      className={`px-3 py-1.5 rounded-xl text-xs font-extrabold border transition-all cursor-pointer ${consciousnessMode === 'GROUNDING_SHIELD'
                        ? 'bg-emerald-400 text-black border-emerald-400'
                        : 'bg-emerald-500/15 text-emerald-300 border-emerald-500/35 hover:bg-emerald-500/25'
                        }`}
                    >
                      🛡️ Beden &amp; Dengeleme
                    </button>
                    <button
                      type="button"
                      onClick={() => setConsciousnessMode('QUANTUM_ASCENSION')}
                      className={`px-3 py-1.5 rounded-xl text-xs font-extrabold border transition-all cursor-pointer ${consciousnessMode === 'QUANTUM_ASCENSION'
                        ? 'bg-indigo-400 text-black border-indigo-400'
                        : 'bg-indigo-500/15 text-indigo-300 border-indigo-500/35 hover:bg-indigo-500/25'
                        }`}
                    >
                      ⚡ Üst Bilinç
                    </button>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => router.push('/analysis/frekans-aynasi')}
                      className="px-3 py-1.5 rounded-xl text-xs font-black bg-[#0EA5E9]/20 hover:bg-[#0EA5E9]/30 border border-[#0EA5E9]/45 text-sky-200 transition-all cursor-pointer"
                    >
                      ✦ {calibratedConsciousness ? `Kalibrasyon: ${calibratedConsciousness.kumbhakaSeconds} sn` : 'Frekans Aynası Testi →'}
                    </button>
                  </div>
                </div>

                <div
                  className={`rounded-xl p-3 text-xs leading-relaxed border ${consciousnessMode === 'GROUNDING_SHIELD'
                    ? 'bg-emerald-500/10 border-emerald-500/35 text-emerald-200'
                    : consciousnessMode === 'QUANTUM_ASCENSION'
                      ? 'bg-indigo-500/10 border-indigo-500/35 text-indigo-200'
                      : 'bg-[#D4AF37]/10 border-[#D4AF37]/30 text-[#FDE68A]'
                    }`}
                >
                  {dailyGuide.fivePillarSummary.frequencySafetyAlert}
                </div>
              </div>

              {/* AYLIK / YILLIK AKTİF HARİTA TAKVİMİ PANELİ */}
              {showSchedulePanel && (
                <div className="bg-black/75 border border-[#D4AF37]/40 rounded-2xl p-4 sm:p-5 space-y-4">
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 border-b border-white/10 pb-3">
                    <div>
                      <span className="text-[10px] font-black uppercase tracking-wider text-[#D4AF37] block">
                        AYLIK & YILLIK AKTİF HARİTA LİSTESİ (0°00&apos; TAM DERECE TARAMASI)
                      </span>
                      <h3 className="text-sm sm:text-base font-extrabold text-white mt-0.5">
                        Hangi Gün Hangi Harita Çalışıyor? (
                        {scheduleMode === 'month'
                          ? `${TR_MONTH_NAMES[scheduleMonth0]} ${scheduleYear}`
                          : `${scheduleYear} Tüm Yıl - 12 Ay`}
                        )
                      </h3>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      {/* Görünüm Modu: Aylık / Yıllık */}
                      <div className="inline-flex rounded-xl bg-white/5 border border-white/10 p-0.5">
                        <button
                          type="button"
                          onClick={() => setScheduleMode('month')}
                          className={`px-3 py-1.5 rounded-lg text-xs font-extrabold transition-colors cursor-pointer ${scheduleMode === 'month'
                            ? 'bg-[#D4AF37] text-black'
                            : 'text-gray-300 hover:text-white'
                            }`}
                        >
                          Aylık (Gün Gün)
                        </button>
                        <button
                          type="button"
                          onClick={() => setScheduleMode('year')}
                          className={`px-3 py-1.5 rounded-lg text-xs font-extrabold transition-colors cursor-pointer ${scheduleMode === 'year'
                            ? 'bg-[#D4AF37] text-black'
                            : 'text-gray-300 hover:text-white'
                            }`}
                        >
                          Yıllık (365 Gün)
                        </button>
                      </div>

                      {/* Ay Seçici (Sadece Aylık Modda) */}
                      {scheduleMode === 'month' && (
                        <select
                          value={scheduleMonth0}
                          onChange={(e) => setScheduleMonth0(Number(e.target.value))}
                          className="bg-black/80 border border-white/15 rounded-xl px-2.5 py-1.5 text-xs font-bold text-white focus:outline-none focus:border-[#D4AF37]"
                        >
                          {TR_MONTH_NAMES.map((mName, idx) => (
                            <option key={mName} value={idx} className="bg-[#0B0F19] text-white">
                              {mName}
                            </option>
                          ))}
                        </select>
                      )}

                      {/* Yıl Seçici */}
                      <div className="inline-flex items-center gap-1 bg-black/80 border border-white/15 rounded-xl px-2 py-1">
                        <button
                          type="button"
                          disabled={scheduleYear <= minScheduleYear}
                          onClick={() => setScheduleYear((y) => Math.max(minScheduleYear, y - 1))}
                          className="px-1.5 text-xs font-black text-gray-300 hover:text-white cursor-pointer disabled:opacity-30 disabled:cursor-not-allowed"
                        >
                          ◀
                        </button>
                        <span className="text-xs font-extrabold text-white px-1">
                          {scheduleYear}
                        </span>
                        <button
                          type="button"
                          disabled={scheduleYear >= maxScheduleYear}
                          onClick={() => setScheduleYear((y) => Math.min(maxScheduleYear, y + 1))}
                          className="px-1.5 text-xs font-black text-gray-300 hover:text-white cursor-pointer disabled:opacity-30 disabled:cursor-not-allowed"
                        >
                          ▶
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Özet Sayaçlar & Hızlı Filtre Butonları */}
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setScheduleFilter('ALL')}
                      className={`px-3 py-1.5 rounded-xl text-xs font-extrabold border transition-all cursor-pointer ${scheduleFilter === 'ALL'
                        ? 'bg-white text-black border-white'
                        : 'bg-white/5 text-gray-300 border-white/10 hover:bg-white/10'
                        }`}
                    >
                      Tüm Günler ({scheduleCounts.total})
                    </button>
                    <button
                      type="button"
                      onClick={() => setScheduleFilter('ACTIVE_ONLY')}
                      className={`px-3 py-1.5 rounded-xl text-xs font-extrabold border transition-all cursor-pointer ${scheduleFilter === 'ACTIVE_ONLY'
                        ? 'bg-[#D4AF37] text-black border-[#D4AF37]'
                        : 'bg-[#D4AF37]/15 text-[#FDE68A] border-[#D4AF37]/35 hover:bg-[#D4AF37]/25'
                        }`}
                    >
                      ⚡ Sadece Aktif Haritalı Günler (
                      {scheduleCounts.assiah +
                        scheduleCounts.yetzirah +
                        scheduleCounts.beriyah +
                        scheduleCounts.atziluth +
                        scheduleCounts.both}
                      )
                    </button>
                    <button
                      type="button"
                      onClick={() => setScheduleFilter('ASSIAH')}
                      className={`px-3 py-1.5 rounded-xl text-xs font-extrabold border transition-all cursor-pointer ${scheduleFilter === 'ASSIAH'
                        ? 'bg-amber-400 text-black border-amber-400'
                        : 'bg-amber-500/15 text-amber-300 border-amber-500/35 hover:bg-amber-500/25'
                        }`}
                    >
                      1. Beden Haritası (Assiah): {scheduleCounts.assiah} Gün
                    </button>
                    <button
                      type="button"
                      onClick={() => setScheduleFilter('YETZIRAH')}
                      className={`px-3 py-1.5 rounded-xl text-xs font-extrabold border transition-all cursor-pointer ${scheduleFilter === 'YETZIRAH'
                        ? 'bg-purple-400 text-black border-purple-400'
                        : 'bg-purple-500/15 text-purple-300 border-purple-500/35 hover:bg-purple-500/25'
                        }`}
                    >
                      2. Ruh Haritası (Drakonik): {scheduleCounts.yetzirah} Gün
                    </button>
                    <button
                      type="button"
                      onClick={() => setScheduleFilter('BERIYAH')}
                      className={`px-3 py-1.5 rounded-xl text-xs font-extrabold border transition-all cursor-pointer ${scheduleFilter === 'BERIYAH'
                        ? 'bg-indigo-400 text-black border-indigo-400'
                        : 'bg-indigo-500/15 text-indigo-300 border-indigo-500/35 hover:bg-indigo-500/25'
                        }`}
                    >
                      3. Zihin Haritası (Beriyah): {scheduleCounts.beriyah} Gün
                    </button>
                    <button
                      type="button"
                      onClick={() => setScheduleFilter('ATZILUTH')}
                      className={`px-3 py-1.5 rounded-xl text-xs font-extrabold border transition-all cursor-pointer ${scheduleFilter === 'ATZILUTH'
                        ? 'bg-rose-400 text-black border-rose-400'
                        : 'bg-rose-500/15 text-rose-200 border-rose-500/35 hover:bg-rose-500/25'
                        }`}
                    >
                      4. Kudret Haritası (Atziluth): {scheduleCounts.atziluth} Gün
                    </button>
                    <button
                      type="button"
                      onClick={() => setScheduleFilter('BOTH')}
                      className={`px-3 py-1.5 rounded-xl text-xs font-extrabold border transition-all cursor-pointer ${scheduleFilter === 'BOTH'
                        ? 'bg-cyan-400 text-black border-cyan-400'
                        : 'bg-cyan-500/15 text-cyan-300 border-cyan-500/35 hover:bg-cyan-500/25'
                        }`}
                    >
                      Çoklu Harita Birlikte: {scheduleCounts.both} Gün
                    </button>
                    <button
                      type="button"
                      onClick={() => setScheduleFilter('REST')}
                      className={`px-3 py-1.5 rounded-xl text-xs font-extrabold border transition-all cursor-pointer ${scheduleFilter === 'REST'
                        ? 'bg-emerald-400 text-black border-emerald-400'
                        : 'bg-emerald-500/15 text-emerald-300 border-emerald-500/35 hover:bg-emerald-500/25'
                        }`}
                    >
                      🌿 Doğal Akış: {scheduleCounts.rest} Gün
                    </button>
                  </div>

                  {/* Gün Gün Liste */}
                  <div className="max-h-96 overflow-y-auto pr-1 space-y-2">
                    {filteredScheduleItems.length === 0 ? (
                      <div className="text-center py-6 text-xs text-gray-400">
                        Bu filtreye uygun gün bulunamadı.
                      </div>
                    ) : (
                      filteredScheduleItems.map((item) => {
                        const isSelectedDay = item.dateStr === appliedDateStr;
                        const badgeStyle =
                          item.worldCode === 'ASSIAH'
                            ? 'bg-amber-500/20 text-amber-200 border-amber-400/50'
                            : item.worldCode === 'YETZIRAH'
                              ? 'bg-purple-500/20 text-purple-200 border-purple-400/50'
                              : item.worldCode === 'BERIYAH'
                                ? 'bg-indigo-500/20 text-indigo-200 border-indigo-400/50'
                                : item.worldCode === 'ATZILUTH'
                                  ? 'bg-rose-500/20 text-rose-200 border-rose-400/50'
                                  : item.worldCode === 'BOTH'
                                    ? 'bg-cyan-500/20 text-cyan-200 border-cyan-400/50'
                                    : 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30';

                        return (
                          <div
                            key={item.dateStr}
                            onClick={() => {
                              if (!cityKey) return;
                              setTransitDateStr(item.dateStr);
                              void calculateGuideData({
                                nDate: natalDateStr,
                                nTime: natalTimeStr,
                                nCity: cityKey,
                                tCity: transitCityKey,
                                tDate: item.dateStr,
                                tTime: transitTimeStr,
                              });
                            }}
                            className={`rounded-xl p-3 border transition-all cursor-pointer flex flex-col sm:flex-row sm:items-center justify-between gap-2 ${isSelectedDay
                              ? 'bg-[#D4AF37]/20 border-[#D4AF37] shadow-[0_0_15px_rgba(212,175,55,0.25)]'
                              : 'bg-white/[0.03] hover:bg-white/[0.08] border-white/10'
                              }`}
                          >
                            <div className="flex flex-wrap items-center gap-2.5">
                              <span className="text-xs font-black text-white tabular-nums min-w-[138px]">
                                {item.dayOfMonth} {TR_MONTH_NAMES[item.monthIndex]} • {item.weekdayTr}
                              </span>
                              <span
                                className={`text-[11px] font-extrabold px-2.5 py-0.5 rounded-full border ${badgeStyle}`}
                              >
                                {item.worldBadgeLabel}
                              </span>
                              <span className="text-[11px] text-[#FDE68A] font-semibold">
                                • {item.activeChakrasText}
                              </span>
                            </div>
                            <div className="text-[11px] text-gray-300 sm:text-right">
                              {item.triggerSummary}
                            </div>
                          </div>
                        );
                      })
                    )}
                  </div>
                </div>
              )}

              {/* TEK TIK BÜTÜNSEL SEANS KOKPİTİ (TEKRARSIZ ÖZET + CANLI NEFES GÖSTERGESİ) */}
              <div className="bg-black/55 border border-[#D4AF37]/30 rounded-2xl p-3.5 space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    {uniqueRecommendedChakras.map((chk) => {
                      const isSel = activeSessionHz === chk.hz;
                      return (
                        <button
                          key={`cockpit-hz-${chk.hz}`}
                          type="button"
                          onClick={() => handleSelectSessionHz(chk.hz)}
                          className={`px-2.5 py-1 rounded-lg font-extrabold transition-all cursor-pointer border ${isSel
                            ? 'bg-[#D4AF37]/25 border-[#D4AF37] text-[#FDE68A] shadow-[0_0_10px_rgba(212,175,55,0.2)]'
                            : 'bg-white/5 border-white/10 text-gray-300 hover:border-[#D4AF37]/50 hover:text-white'
                            }`}
                          title={`${chk.shortName} (${chk.hz} Hz) frekansını seç`}
                        >
                          🎵 {chk.hz} Hz
                        </button>
                      );
                    })}
                    <button
                      type="button"
                      onClick={toggleBreathTimer}
                      className={`px-2.5 py-1 rounded-lg font-bold transition-all cursor-pointer border ${isBreathingActive
                        ? 'bg-cyan-500/25 border-cyan-400 text-cyan-100'
                        : 'bg-cyan-500/15 border-cyan-500/30 text-cyan-200 hover:bg-cyan-500/25'
                        }`}
                      title="Yalnızca nefes sayacını aç/kapat"
                    >
                      🌬️ {dailyGuide.breathGuide.inhaleSec}-{dailyGuide.breathGuide.holdSec}-{dailyGuide.breathGuide.exhaleSec} Nefes
                    </button>
                    {dailyGuide.planetaryHourGuide.nextGoldenHour && (
                      <span className="px-2.5 py-1 rounded-lg bg-amber-500/15 text-amber-200 font-bold">
                        ★ Altın Saat: {dailyGuide.planetaryHourGuide.nextGoldenHour.startFormatted}
                      </span>
                    )}
                    <span className="px-2.5 py-1 rounded-lg bg-emerald-500/15 text-emerald-200 font-bold">
                      🧭 {dailyGuide.directionTattvaGuide.compassDirectionTr.split(' (')[0]}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={toggleHolisticSession}
                    className={`px-4 py-2 rounded-xl font-black text-xs transition-all cursor-pointer flex items-center justify-center gap-1.5 shrink-0 border ${isBreathingActive && playingChakraHz !== null
                      ? 'bg-red-500/20 border-red-500 text-red-300'
                      : 'bg-[#D4AF37] hover:bg-[#e5c358] border-[#D4AF37] text-black shadow-lg'
                      }`}
                  >
                    {isBreathingActive && playingChakraHz !== null ? <Square size={13} /> : <Play size={13} />}
                    <span>
                      {isBreathingActive && playingChakraHz !== null
                        ? 'Seansı Durdur'
                        : 'Tek Tık Seansı Başlat'}
                    </span>
                  </button>
                </div>

                {/* Canlı Pranayama Göstergesi — Seans veya Nefes Başladığında Anında Göz Hizasında Açılır */}
                {isBreathingActive && (
                  <div className="pt-3 border-t border-cyan-500/25 flex flex-col sm:flex-row items-center justify-center gap-5 animate-in fade-in duration-300">
                    <div
                      className={`w-32 h-32 rounded-full border-4 flex flex-col items-center justify-center transition-all duration-700 shrink-0 ${breathPhase === 'INHALE'
                        ? 'border-emerald-400 bg-emerald-500/20 scale-105 shadow-[0_0_28px_rgba(16,185,129,0.35)]'
                        : breathPhase === 'HOLD'
                          ? 'border-amber-400 bg-amber-500/20 scale-105 shadow-[0_0_28px_rgba(245,158,11,0.35)]'
                          : 'border-cyan-400 bg-cyan-500/15 scale-95 shadow-[0_0_22px_rgba(34,211,238,0.25)]'
                        }`}
                    >
                      <span className="text-[11px] font-extrabold uppercase tracking-wider text-white/85">
                        {breathPhase === 'INHALE' ? 'NEFES AL' : breathPhase === 'HOLD' ? 'TUT' : 'YAVAŞÇA VER'}
                      </span>
                      <span className="text-3xl font-black text-white tabular-nums my-0.5">
                        {breathSecondsLeft} sn
                      </span>
                      <span className="text-[10px] font-bold text-cyan-200">
                        Tur {breathRound} / {dailyGuide.breathGuide.recommendedRounds}
                      </span>
                    </div>

                    <div className="text-center sm:text-left space-y-1.5">
                      <span className="text-[10px] font-black uppercase tracking-wider text-cyan-300 block">
                        🌬️ CANLI PRANAYAMA SAYACI AKTİF
                      </span>
                      <p className="text-xs font-bold text-white">
                        {dailyGuide.breathGuide.pranayamaName}
                      </p>
                      <p className="text-[11px] text-gray-300">
                        Ritim: <strong className="text-cyan-200">{dailyGuide.breathGuide.inhaleSec} sn Al • {dailyGuide.breathGuide.holdSec} sn Tut • {dailyGuide.breathGuide.exhaleSec} sn Ver</strong>
                        {playingChakraHz !== null && (
                          <span className="ml-2 text-[#FDE68A] font-bold">• 🎵 {playingChakraHz} Hz Çalıyor</span>
                        )}
                      </p>
                      <button
                        type="button"
                        onClick={toggleBreathTimer}
                        className="mt-1 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-red-500/15 hover:bg-red-500/25 border border-red-500/40 text-red-200 text-[11px] font-bold cursor-pointer"
                      >
                        <Square size={11} />
                        <span>Nefes Sayacını Durdur</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* 1. BÖLÜM: 🗝️ GÜNÜN HERMETİK MÜHRÜ (KABALA • TAROT DEKAN • ELDER FUTHARK RUNE — DOKUN-AÇ) */}
            <div className="bg-[#0B0F19]/90 border border-[#D4AF37]/35 rounded-3xl p-5 sm:p-6 shadow-xl space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <span className="text-[10px] font-black uppercase tracking-wider text-[#D4AF37] block">
                    🗝️ GÜNÜN HERMETİK MÜHRÜ • DOKUNARAK AÇIN
                  </span>
                  <h2 className="text-base sm:text-lg font-extrabold text-white mt-0.5">
                    Kabala Sefirası, Dekan Tarotu, Kadim Rune &amp; Human Design Kapısı
                  </h2>
                </div>
                <span className="text-[10px] font-bold text-gray-400">
                  Doğum haritan × {dailyGuide.hermeticSeal.humanDesign.cityName} yerel gökyüzü senkronu
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                {/* Kart 1: Kabala */}
                <button
                  type="button"
                  onClick={() => setOpenHermeticTab((v) => (v === 'kabbalah' ? null : 'kabbalah'))}
                  className={`text-left rounded-2xl p-4 border transition-all cursor-pointer ${openHermeticTab === 'kabbalah'
                    ? 'bg-purple-500/15 border-purple-400 shadow-[0_0_18px_rgba(168,85,247,0.2)]'
                    : 'bg-black/50 border-white/10 hover:border-purple-400/50'
                    }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[10px] font-black uppercase tracking-wider text-purple-300">
                      KABALA • {dailyGuide.hermeticSeal.kabbalah.sefirahNo}. SEFİRA
                    </span>
                    <span className="text-xl font-black" style={{ color: dailyGuide.hermeticSeal.kabbalah.colorHex }}>
                      {dailyGuide.hermeticSeal.kabbalah.hebrewLetter}
                    </span>
                  </div>
                  <div className="text-base font-black text-white mt-1">
                    {dailyGuide.hermeticSeal.kabbalah.sefirahName}
                  </div>
                  <div className="flex items-center justify-between mt-1.5">
                    <span className="text-xs font-semibold text-gray-300">
                      {dailyGuide.hermeticSeal.kabbalah.shortTag}
                    </span>
                    <span className="text-[10px] text-purple-300 font-bold flex items-center gap-0.5">
                      {openHermeticTab === 'kabbalah' ? 'Kapat' : 'Detay'}
                      {openHermeticTab === 'kabbalah' ? <ChevronUp size={12} /> : <ChevronDown size={12} />}
                    </span>
                  </div>
                </button>

                {/* Kart 2: Golden Dawn Tarot Dekan */}
                <button
                  type="button"
                  onClick={() => setOpenHermeticTab((v) => (v === 'tarot' ? null : 'tarot'))}
                  className={`text-left rounded-2xl p-4 border transition-all cursor-pointer ${openHermeticTab === 'tarot'
                    ? 'bg-amber-500/15 border-amber-400 shadow-[0_0_18px_rgba(245,158,11,0.2)]'
                    : 'bg-black/50 border-white/10 hover:border-amber-400/50'
                    }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[10px] font-black uppercase tracking-wider text-amber-300">
                      TAROT DEKAN • GOLDEN DAWN
                    </span>
                    <span className="text-lg">{dailyGuide.hermeticSeal.tarotDecan.suitSymbol}</span>
                  </div>
                  <div className="text-base font-black text-white mt-1">
                    {dailyGuide.hermeticSeal.tarotDecan.cardName}
                  </div>
                  <div className="flex items-center justify-between mt-1.5">
                    <span className="text-xs font-semibold text-gray-300">
                      {dailyGuide.hermeticSeal.tarotDecan.shortTag}
                    </span>
                    <span className="text-[10px] text-amber-300 font-bold flex items-center gap-0.5">
                      {openHermeticTab === 'tarot' ? 'Kapat' : 'Detay'}
                      {openHermeticTab === 'tarot' ? <ChevronUp size={12} /> : <ChevronDown size={12} />}
                    </span>
                  </div>
                </button>

                {/* Kart 3: Elder Futhark Rune */}
                <button
                  type="button"
                  onClick={() => setOpenHermeticTab((v) => (v === 'rune' ? null : 'rune'))}
                  className={`text-left rounded-2xl p-4 border transition-all cursor-pointer ${openHermeticTab === 'rune'
                    ? 'bg-cyan-500/15 border-cyan-400 shadow-[0_0_18px_rgba(6,182,212,0.2)]'
                    : 'bg-black/50 border-white/10 hover:border-cyan-400/50'
                    }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[10px] font-black uppercase tracking-wider text-cyan-300">
                      ELDER FUTHARK • RUNE
                    </span>
                    <span className="text-xl font-black" style={{ color: dailyGuide.hermeticSeal.rune.colorHex }}>
                      {dailyGuide.hermeticSeal.rune.glyph}
                    </span>
                  </div>
                  <div className="text-base font-black text-white mt-1">
                    {dailyGuide.hermeticSeal.rune.name}
                  </div>
                  <div className="flex items-center justify-between mt-1.5">
                    <span className="text-xs font-semibold text-gray-300">
                      {dailyGuide.hermeticSeal.rune.shortTag}
                    </span>
                    <span className="text-[10px] text-cyan-300 font-bold flex items-center gap-0.5">
                      {openHermeticTab === 'rune' ? 'Kapat' : 'Detay'}
                      {openHermeticTab === 'rune' ? <ChevronUp size={12} /> : <ChevronDown size={12} />}
                    </span>
                  </div>
                </button>

                {/* Kart 4: Human Design Kapısı & Yerel Ufuk */}
                <button
                  type="button"
                  onClick={() => setOpenHermeticTab((v) => (v === 'humanDesign' ? null : 'humanDesign'))}
                  className={`text-left rounded-2xl p-4 border transition-all cursor-pointer ${openHermeticTab === 'humanDesign'
                    ? 'bg-emerald-500/15 border-emerald-400 shadow-[0_0_18px_rgba(52,211,153,0.2)]'
                    : 'bg-black/50 border-white/10 hover:border-emerald-400/50'
                    }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[10px] font-black uppercase tracking-wider text-emerald-300 truncate">
                      HUMAN DESIGN • {dailyGuide.hermeticSeal.humanDesign.cityName.toLocaleUpperCase('tr-TR')}
                    </span>
                    <span className="text-sm font-black text-emerald-300 shrink-0">
                      {dailyGuide.hermeticSeal.humanDesign.sunGate}.{dailyGuide.hermeticSeal.humanDesign.sunLine}
                    </span>
                  </div>
                  <div className="text-base font-black text-white mt-1 truncate">
                    {dailyGuide.hermeticSeal.humanDesign.sunGate}. Kapı: {dailyGuide.hermeticSeal.humanDesign.sunTitle}
                  </div>
                  <div className="flex items-center justify-between mt-1.5 gap-1">
                    <span className="text-xs font-semibold text-gray-300 truncate">
                      {dailyGuide.hermeticSeal.humanDesign.shortTag}
                    </span>
                    <span className="text-[10px] text-emerald-300 font-bold flex items-center gap-0.5 shrink-0">
                      {openHermeticTab === 'humanDesign' ? 'Kapat' : 'Detay'}
                      {openHermeticTab === 'humanDesign' ? <ChevronUp size={12} /> : <ChevronDown size={12} />}
                    </span>
                  </div>
                </button>
              </div>

              {/* Seçili Hermetik Mühür Detayı (Sadece 3 Kısa Madde) */}
              {openHermeticTab && (
                <div className="bg-black/60 border border-white/15 rounded-2xl p-4 space-y-2.5 text-xs">
                  {openHermeticTab === 'kabbalah' && (
                    <>
                      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-2">
                        <span className="font-black text-purple-200">
                          {dailyGuide.hermeticSeal.kabbalah.hebrewLetter} {dailyGuide.hermeticSeal.kabbalah.sefirahName} — {dailyGuide.hermeticSeal.kabbalah.sefirahTitleTr} ({dailyGuide.hermeticSeal.kabbalah.hebrewName})
                        </span>
                        <span className="text-[10px] px-2 py-0.5 rounded-full bg-purple-500/15 text-purple-200 font-bold">
                          {dailyGuide.hermeticSeal.kabbalah.moonSignPath}
                        </span>
                      </div>
                      <p className="text-emerald-200"><strong className="text-emerald-400">✦ Işık Dersi:</strong> {dailyGuide.hermeticSeal.kabbalah.lightLesson}</p>
                      <p className="text-rose-200"><strong className="text-rose-400">⚠ Gölge Uyarısı:</strong> {dailyGuide.hermeticSeal.kabbalah.shadowAlert}</p>
                      <p className="text-[#FDE68A] italic"><strong className="not-italic text-[#D4AF37]">🕯️ Günün Niyeti:</strong> {dailyGuide.hermeticSeal.kabbalah.dailyIntention}</p>
                    </>
                  )}
                  {openHermeticTab === 'tarot' && (
                    <>
                      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-2">
                        <span className="font-black text-amber-200">
                          {dailyGuide.hermeticSeal.tarotDecan.suitSymbol} {dailyGuide.hermeticSeal.tarotDecan.cardName} • {dailyGuide.hermeticSeal.tarotDecan.decanSourceLabel}
                        </span>
                        <span className="text-[10px] px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-200 font-bold">
                          {dailyGuide.hermeticSeal.tarotDecan.solarDecanBadge}
                        </span>
                      </div>
                      <p className="text-emerald-200"><strong className="text-emerald-400">✦ Işık Dersi:</strong> {dailyGuide.hermeticSeal.tarotDecan.lightLesson}</p>
                      <p className="text-rose-200"><strong className="text-rose-400">⚠ Gölge Uyarısı:</strong> {dailyGuide.hermeticSeal.tarotDecan.shadowAlert}</p>
                      <p className="text-[#FDE68A] italic"><strong className="not-italic text-[#D4AF37]">🕯️ Günün Niyeti:</strong> {dailyGuide.hermeticSeal.tarotDecan.dailyIntention}</p>
                    </>
                  )}
                  {openHermeticTab === 'rune' && (
                    <>
                      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-2">
                        <span className="font-black text-cyan-200">
                          {dailyGuide.hermeticSeal.rune.glyph} {dailyGuide.hermeticSeal.rune.name} • {dailyGuide.hermeticSeal.rune.sourceLabel}
                        </span>
                        <span className="text-[10px] px-2 py-0.5 rounded-full bg-cyan-500/15 text-cyan-200 font-bold">
                          {dailyGuide.hermeticSeal.rune.solarRuneBadge}
                        </span>
                      </div>
                      <p className="text-emerald-200"><strong className="text-emerald-400">✦ Işık Dersi:</strong> {dailyGuide.hermeticSeal.rune.lightLesson}</p>
                      <p className="text-rose-200"><strong className="text-rose-400">⚠ Gölge Uyarısı:</strong> {dailyGuide.hermeticSeal.rune.shadowAlert}</p>
                      <p className="text-[#FDE68A] italic"><strong className="not-italic text-[#D4AF37]">🕯️ Günün Niyeti:</strong> {dailyGuide.hermeticSeal.rune.dailyIntention}</p>
                    </>
                  )}
                  {openHermeticTab === 'humanDesign' && (
                    <>
                      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-2">
                        <span className="font-black text-emerald-200">
                          {dailyGuide.hermeticSeal.humanDesign.sunGate}. Kapı ({dailyGuide.hermeticSeal.humanDesign.sunTitle}) • {dailyGuide.hermeticSeal.humanDesign.sourceLabel}
                        </span>
                        <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-200 font-bold">
                          {dailyGuide.hermeticSeal.humanDesign.personalStatusBadge}
                        </span>
                      </div>
                      <p className="text-emerald-200"><strong className="text-emerald-400">✦ Kişisel Kapı &amp; Armağan Akışı:</strong> {dailyGuide.hermeticSeal.humanDesign.lightLesson}</p>
                      <p className="text-rose-200"><strong className="text-rose-400">⚠ Gölge &amp; Koşullanma Uyarısı:</strong> {dailyGuide.hermeticSeal.humanDesign.shadowAlert}</p>
                      <p className="text-[#FDE68A] italic"><strong className="not-italic text-[#D4AF37]">🕯️ Günün Niyeti:</strong> {dailyGuide.hermeticSeal.humanDesign.dailyIntention}</p>
                    </>
                  )}
                </div>
              )}
            </div>

            {/* 2. BÖLÜM: 🎧 ÇAKRA FREKANSI & PRANAYAMA UYGULAMA ADIMLARI */}
            <div className="bg-[#0B0F19]/90 border border-[#D4AF37]/30 rounded-3xl p-5 shadow-xl flex flex-col justify-between space-y-4">
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <span className="text-[10px] font-black uppercase tracking-wider text-[#D4AF37] block">
                        🎵 ÇAKRA FREKANS ODAĞI
                      </span>
                      <h2 className="text-base font-extrabold text-white mt-0.5">
                        {dailyGuide.fivePillarSummary.activeChakrasSummary}
                      </h2>
                    </div>
                    <button
                      type="button"
                      onClick={() => setShowChakraDetails((v) => !v)}
                      className="px-2.5 py-1 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-[11px] font-bold text-gray-300 flex items-center gap-1 cursor-pointer shrink-0"
                    >
                      <span>{showChakraDetails ? 'Özete Dön' : 'Detay'}</span>
                      {showChakraDetails ? <ChevronUp size={13} /> : <ChevronDown size={13} />}
                    </button>
                  </div>

                  <div className="space-y-2.5">
                    {dailyGuide.chakraPrescription.recommendedChakras.map((item, idx) => {
                      const isPlayingThis = playingChakraHz === item.hz;
                      return (
                        <div
                          key={`dg-chk-${item.chakraId}-${idx}`}
                          className="bg-black/50 rounded-2xl p-3.5 border border-white/10 space-y-2"
                          style={{ borderColor: isPlayingThis ? item.color : undefined }}
                        >
                          <div className="flex items-center justify-between gap-3">
                            <div className="min-w-0">
                              <span className="text-[10px] font-extrabold uppercase tracking-wider block truncate" style={{ color: item.color }}>
                                {item.planetSource}
                              </span>
                              <h3 className="text-sm font-extrabold text-white truncate">
                                {item.shortName} • {item.hz} Hz
                              </h3>
                            </div>
                            <button
                              type="button"
                              onClick={() => toggleWebChakraHz(item.hz)}
                              className={`px-3.5 py-2 rounded-xl text-xs font-extrabold transition-all shrink-0 cursor-pointer border flex items-center gap-1.5 ${isPlayingThis
                                ? 'bg-red-500/20 border-red-500 text-red-300'
                                : 'bg-[#D4AF37]/20 hover:bg-[#D4AF37]/30 border-[#D4AF37] text-[#FDE68A]'
                                }`}
                            >
                              {isPlayingThis ? <Square size={12} /> : <Play size={12} />}
                              <span>{isPlayingThis ? 'Durdur' : `${item.hz} Hz`}</span>
                            </button>
                          </div>
                          {showChakraDetails && (
                            <p className="text-xs text-gray-300 leading-relaxed border-t border-white/10 pt-2">
                              {item.reason}
                            </p>
                          )}
                        </div>
                      );
                    })}
                  </div>

                  {showChakraDetails && (
                    <p className="text-xs text-gray-400 leading-relaxed bg-black/40 border border-white/5 rounded-xl p-3">
                      {dailyGuide.chakraPrescription.explanation}
                    </p>
                  )}
                </div>

                {/* Kompakt Nefes Tarifi Dokun-Aç */}
                <div className="border-t border-white/10 pt-3">
                  <button
                    type="button"
                    onClick={() => setShowBreathSteps((v) => !v)}
                    className="w-full flex items-center justify-between text-xs font-bold text-cyan-300 hover:text-cyan-200 cursor-pointer"
                  >
                    <span>🌬️ {dailyGuide.breathGuide.pranayamaName} — Uygulama Adımları</span>
                    {showBreathSteps ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
                  </button>
                  {showBreathSteps && (
                    <div className="mt-3 space-y-2 bg-black/45 border border-cyan-500/20 rounded-xl p-3 text-xs text-gray-300">
                      <p className="text-cyan-200/90 leading-relaxed">{dailyGuide.breathGuide.whyThisBreath}</p>
                      {dailyGuide.breathGuide.stepByStep.map((st, idx) => (
                        <div key={`bst-${idx}`} className="flex items-start gap-2">
                          <span className="text-cyan-400 font-black">{idx + 1}.</span>
                          <span>{st}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
            </div>

            {/* 3. BÖLÜM: ⏳ KELDANİ GEZEGEN SAATLERİ (KOMPAKT ÖZET + DOKUN-AÇ 24 SAAT) */}
            <div className="bg-[#0B0F19]/90 border border-amber-500/30 rounded-3xl p-5 shadow-xl space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <span className="text-[10px] font-black uppercase tracking-wider text-amber-400 block">
                    ⏳ KELDANİ GEZEGEN SAATLERİ (HORA)
                  </span>
                  <h2 className="text-sm sm:text-base font-extrabold text-white mt-0.5">
                    {dailyGuide.planetaryHourGuide.dayRulerSymbol} Günün Hâkimi: {dailyGuide.planetaryHourGuide.dayRulerTr} • ☀️ {dailyGuide.planetaryHourGuide.sunriseFormatted} / 🌙 {dailyGuide.planetaryHourGuide.sunsetFormatted}
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => setShowHoraDetails((v) => !v)}
                  className="px-3 py-1.5 rounded-xl bg-amber-500/10 hover:bg-amber-500/20 border border-amber-500/30 text-xs font-bold text-amber-200 flex items-center gap-1.5 cursor-pointer"
                >
                  <Clock size={13} />
                  <span>{showHoraDetails ? 'Saatleri Gizle' : `Tüm Vakitler (${dailyGuide.planetaryHourGuide.goldenHours.length} Altın)`}</span>
                  {showHoraDetails ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {dailyGuide.planetaryHourGuide.currentHour && (
                  <div className="bg-emerald-500/10 border border-emerald-500/30 rounded-2xl p-3.5 flex items-center justify-between">
                    <div>
                      <span className="text-[10px] font-black text-emerald-400 block">⏱️ ŞU ANKİ SAAT</span>
                      <span className="text-sm font-extrabold text-white">
                        {dailyGuide.planetaryHourGuide.currentHour.symbol} {dailyGuide.planetaryHourGuide.currentHour.planetTr}
                      </span>
                    </div>
                    <span className="text-xs font-black text-emerald-300 tabular-nums">
                      {dailyGuide.planetaryHourGuide.currentHour.startFormatted} – {dailyGuide.planetaryHourGuide.currentHour.endFormatted}
                    </span>
                  </div>
                )}

                {dailyGuide.planetaryHourGuide.nextGoldenHour && (
                  <div className="bg-[#D4AF37]/15 border border-[#D4AF37]/40 rounded-2xl p-3.5 flex items-center justify-between">
                    <div>
                      <span className="text-[10px] font-black text-[#FDE68A] block">★ ALTIN MEDİTASYON SAATİ</span>
                      <span className="text-sm font-extrabold text-white">
                        {dailyGuide.planetaryHourGuide.nextGoldenHour.symbol} {dailyGuide.planetaryHourGuide.nextGoldenHour.planetTr}
                      </span>
                    </div>
                    <span className="text-xs font-black text-[#FDE68A] tabular-nums">
                      {dailyGuide.planetaryHourGuide.nextGoldenHour.startFormatted} – {dailyGuide.planetaryHourGuide.nextGoldenHour.endFormatted}
                    </span>
                  </div>
                )}
              </div>

              {showHoraDetails && (
                <div className="space-y-4 pt-2 border-t border-white/10">
                  <p className="text-xs text-gray-300 leading-relaxed">
                    {dailyGuide.planetaryHourGuide.guidanceText}
                  </p>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                    {dailyGuide.planetaryHourGuide.goldenHours.map(renderHoraBadge)}
                  </div>
                  <button
                    type="button"
                    onClick={() => setShowFullHoraTable((v) => !v)}
                    className="w-full py-2 px-4 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-bold text-gray-200 flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <span>{showFullHoraTable ? '24 Saatlik Tabloyu Gizle' : '24 Saatlik Tam Tabloyu Gör (12 Gündüz + 12 Gece)'}</span>
                    {showFullHoraTable ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
                  </button>
                  {showFullHoraTable && (
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 pt-1">
                      <div className="space-y-2">
                        <h4 className="text-xs font-extrabold uppercase text-amber-300">☀️ Gündüz Saatleri</h4>
                        {dailyGuide.planetaryHourGuide.allDayHours.map(renderHoraBadge)}
                      </div>
                      <div className="space-y-2">
                        <h4 className="text-xs font-extrabold uppercase text-indigo-300">🌙 Gece Saatleri</h4>
                        {dailyGuide.planetaryHourGuide.allNightHours.map(renderHoraBadge)}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* 4. BÖLÜM: ✨ SEMBOLİK PRATİK KARTLARI (4'LÜ DOKUN-AÇ — MUDRA • YÖN • TAŞ • RENK) */}
            <div className="bg-[#0B0F19]/90 border border-white/15 rounded-3xl p-5 shadow-xl space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-black uppercase tracking-wider text-purple-300">
                  ✨ SEMBOLİK PRATİK MÜHÜRLERİ • TARİF İÇİN KARTA DOKUNUN
                </span>
              </div>

              <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
                <button
                  type="button"
                  onClick={() => setOpenPracticeTab((v) => (v === 'mudra' ? null : 'mudra'))}
                  className={`text-left rounded-2xl p-3.5 border transition-all cursor-pointer ${openPracticeTab === 'mudra'
                    ? 'bg-purple-500/15 border-purple-400'
                    : 'bg-black/50 border-white/10 hover:border-purple-400/50'
                    }`}
                >
                  <span className="text-[10px] font-black uppercase text-purple-300 block">🤲 MUDRA &amp; MANTRA</span>
                  <span className="text-xs sm:text-sm font-black text-white mt-1 block truncate">
                    {dailyGuide.fivePillarSummary.mudraMantraSummary}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => setOpenPracticeTab((v) => (v === 'direction' ? null : 'direction'))}
                  className={`text-left rounded-2xl p-3.5 border transition-all cursor-pointer ${openPracticeTab === 'direction'
                    ? 'bg-emerald-500/15 border-emerald-400'
                    : 'bg-black/50 border-white/10 hover:border-emerald-400/50'
                    }`}
                >
                  <span className="text-[10px] font-black uppercase text-emerald-300 block">🧭 YÖN &amp; TATTVA</span>
                  <span className="text-xs sm:text-sm font-black text-white mt-1 block truncate">
                    {dailyGuide.fivePillarSummary.directionGeometrySummary}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => setOpenPracticeTab((v) => (v === 'crystal' ? null : 'crystal'))}
                  className={`text-left rounded-2xl p-3.5 border transition-all cursor-pointer ${openPracticeTab === 'crystal'
                    ? 'bg-rose-500/15 border-rose-400'
                    : 'bg-black/50 border-white/10 hover:border-rose-400/50'
                    }`}
                >
                  <span className="text-[10px] font-black uppercase text-rose-300 block">💎 TAŞ &amp; TÜTSÜ</span>
                  <span className="text-xs sm:text-sm font-black text-white mt-1 block truncate">
                    {dailyGuide.fivePillarSummary.crystalAromaSummary}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => setOpenPracticeTab((v) => (v === 'color' ? null : 'color'))}
                  className={`text-left rounded-2xl p-3.5 border transition-all cursor-pointer ${openPracticeTab === 'color'
                    ? 'bg-amber-500/15 border-amber-400'
                    : 'bg-black/50 border-white/10 hover:border-amber-400/50'
                    }`}
                >
                  <span className="text-[10px] font-black uppercase text-amber-300 block">🎨 RENK &amp; TOPRAKLANMA</span>
                  <div className="flex items-center gap-1.5 mt-1">
                    <span className="w-3 h-3 rounded-full border border-white/40 shrink-0" style={{ backgroundColor: dailyGuide.fivePillarSummary.colorHex }} />
                    <span className="text-xs sm:text-sm font-black text-white truncate">
                      {dailyGuide.fivePillarSummary.groundingSummary}
                    </span>
                  </div>
                </button>
              </div>

              {openPracticeTab === 'mudra' && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-1">
                  {dailyGuide.mudraMantraList.map((mm, idx) => (
                    <div key={`mm-${mm.chakraId}-${idx}`} className="bg-black/55 border border-purple-500/25 rounded-2xl p-4 space-y-2 text-xs">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-black text-white flex items-center gap-1.5">
                          <Hand size={14} className="text-purple-400" /> {mm.mudraName}
                        </span>
                        <span className="font-black text-[#FDE68A] bg-[#D4AF37]/15 px-2.5 py-0.5 rounded-lg">
                          🕉️ {mm.bijaMantra} ({mm.mantraRepetitions})
                        </span>
                      </div>
                      <p className="text-gray-200 leading-relaxed"><strong className="text-purple-300">Parmak Duruşu:</strong> {mm.handPosture}</p>
                      <p className="text-gray-300 leading-relaxed"><strong className="text-[#FDE68A]">Seslendirme:</strong> {mm.mantraPronunciation} — {mm.meditationFocus}</p>
                    </div>
                  ))}
                </div>
              )}

              {openPracticeTab === 'direction' && (
                <div className="bg-black/55 border border-emerald-500/25 rounded-2xl p-4 flex flex-col sm:flex-row items-start sm:items-center gap-4 text-xs">
                  <div
                    className="w-14 h-14 rounded-2xl flex flex-col items-center justify-center border shrink-0"
                    style={{
                      borderColor: `${dailyGuide.directionTattvaGuide.tattvaColorHex}60`,
                      backgroundColor: `${dailyGuide.directionTattvaGuide.tattvaColorHex}18`,
                      color: dailyGuide.directionTattvaGuide.tattvaColorHex,
                    }}
                  >
                    <span className="text-xl font-black leading-none">{dailyGuide.directionTattvaGuide.tattvaSymbol}</span>
                    <span className="text-[10px] font-extrabold mt-0.5">{dailyGuide.directionTattvaGuide.compassCode} ({dailyGuide.directionTattvaGuide.compassAngleDeg}°)</span>
                  </div>
                  <div className="space-y-1">
                    <div className="font-black text-white">
                      {dailyGuide.directionTattvaGuide.compassDirectionTr} • {dailyGuide.directionTattvaGuide.tattvaName} ({dailyGuide.directionTattvaGuide.tattvaElementTr})
                    </div>
                    <p className="text-gray-300 leading-relaxed">{dailyGuide.directionTattvaGuide.visualizationGuide}</p>
                  </div>
                </div>
              )}

              {openPracticeTab === 'crystal' && (
                <div className="bg-black/55 border border-rose-500/25 rounded-2xl p-4 space-y-2.5 text-xs">
                  <div className="flex flex-wrap gap-1.5">
                    {dailyGuide.crystalAromaGuide.primaryCrystals.map((cr, i) => (
                      <span key={`cr-${i}`} className="px-2.5 py-1 rounded-lg bg-rose-500/15 border border-rose-500/30 text-rose-200 font-bold">💎 {cr}</span>
                    ))}
                    {dailyGuide.crystalAromaGuide.incenseAndOils.map((inc, i) => (
                      <span key={`inc-${i}`} className="px-2.5 py-1 rounded-lg bg-amber-500/15 border border-amber-500/30 text-amber-200 font-bold">🌿 {inc}</span>
                    ))}
                  </div>
                  <p className="text-gray-300"><strong className="text-rose-300">Kullanım:</strong> {dailyGuide.crystalAromaGuide.crystalPlacement}</p>
                  <p className="text-gray-300"><strong className="text-cyan-300">İksir:</strong> {dailyGuide.crystalAromaGuide.herbalTeaOrElixir}</p>
                </div>
              )}

              {openPracticeTab === 'color' && (
                <div className="bg-black/55 border border-amber-500/25 rounded-2xl p-4 space-y-2 text-xs">
                  <div className="flex items-center gap-2 font-black text-white">
                    <span className="w-4 h-4 rounded-full border border-white/40" style={{ backgroundColor: dailyGuide.crystalAromaGuide.colorHex }} />
                    <span>{dailyGuide.crystalAromaGuide.colorToneName}</span>
                    <span className="text-emerald-300 font-bold">• {dailyGuide.crystalAromaGuide.groundingDurationLabel}</span>
                  </div>
                  <p className="text-gray-300 leading-relaxed">{dailyGuide.crystalAromaGuide.colorReason}</p>
                </div>
              )}
            </div>

            {/* 5. BÖLÜM: 3 SANİYELİK GÜNLÜK REZONANS AYNASI (KENDİNİ KANITLAYAN KİŞİSEL KAYIT) */}
            <div className="bg-gradient-to-br from-sky-950/35 via-[#0B0F19]/95 to-emerald-950/20 border border-sky-500/30 rounded-3xl p-5 shadow-xl space-y-3.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <span className="text-[10px] font-black uppercase tracking-wider text-sky-300 flex items-center gap-1.5">
                    <Sparkles size={12} /> 3 SANİYELİK GÜNLÜK REZONANS AYNASI
                  </span>
                  <h2 className="text-sm sm:text-base font-extrabold text-white mt-0.5">
                    Bugünün enerjisi sende nasıl yankı buldu?
                  </h2>
                </div>
                {resonanceStats.allTotal > 0 && (
                  <button
                    type="button"
                    onClick={() => setShowResonanceHistory((v) => !v)}
                    className="px-3 py-1 rounded-full bg-emerald-500/15 border border-emerald-500/35 text-[11px] font-extrabold text-emerald-300 flex items-center gap-1 cursor-pointer"
                  >
                    <span>{resonanceStats.allTotal} gün • %{resonanceStats.rate} uyum</span>
                    {showResonanceHistory ? <ChevronUp size={12} /> : <ChevronDown size={12} />}
                  </button>
                )}
              </div>

              <div className="bg-black/45 border border-white/10 rounded-2xl p-3 space-y-1 text-xs">
                <div className="flex flex-wrap items-center gap-1.5 font-extrabold text-[#FDE68A]">
                  <span>{dailyGuide.hermeticSeal.kabbalah.shortTag}</span>
                  <span className="text-gray-500">•</span>
                  <span>{dailyGuide.hermeticSeal.tarotDecan.shortTag}</span>
                  <span className="text-gray-500">•</span>
                  <span>{dailyGuide.hermeticSeal.rune.shortTag}</span>
                  <span className="text-gray-500">•</span>
                  <span>{dailyGuide.hermeticSeal.humanDesign.shortTag}</span>
                  <span className="text-[10px] font-semibold text-gray-400">
                    ({dailyGuide.hermeticSeal.kabbalah.sefirahName} • {dailyGuide.hermeticSeal.tarotDecan.cardName} • {dailyGuide.hermeticSeal.rune.name} • HD {dailyGuide.hermeticSeal.humanDesign.sunGate}.{dailyGuide.hermeticSeal.humanDesign.sunLine})
                  </span>
                </div>
                <p className="text-gray-300 leading-relaxed">
                  ✦ <strong className="text-emerald-300">Bugünün özeti:</strong> {dailyGuide.hermeticSeal.tarotDecan.lightLesson} {dailyGuide.hermeticSeal.kabbalah.lightLesson}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {(
                  [
                    { id: 'EXACT', label: '🎯 Birebir Yaşadım', activeCls: 'bg-emerald-400 text-black border-emerald-400' },
                    { id: 'PARTIAL', label: '🌗 Kısmen Hissettim', activeCls: 'bg-amber-400 text-black border-amber-400' },
                    { id: 'DIFFERENT', label: '🌫️ Farklıydı', activeCls: 'bg-slate-300 text-black border-slate-300' },
                  ] as const
                ).map((opt) => {
                  const selected = resonanceLog[appliedDateStr]?.rating === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => saveResonanceEntry(opt.id)}
                      className={`px-3.5 py-2 rounded-xl text-xs font-extrabold border transition-all cursor-pointer ${selected
                        ? opt.activeCls
                        : 'bg-white/5 text-gray-200 border-white/10 hover:bg-white/10'
                        }`}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>

              {resonanceLog[appliedDateStr] && (
                <div className="space-y-1.5">
                  <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
                    <input
                      type="text"
                      value={resonanceNoteDraft}
                      onChange={(e) => setResonanceNoteDraft(e.target.value)}
                      onBlur={() => void saveResonanceEntry(resonanceLog[appliedDateStr].rating, resonanceNoteDraft)}
                      placeholder="İsteğe bağlı 1 cümlelik not (hesabına kalıcı olarak kaydedilir)..."
                      className="flex-1 bg-black/50 border border-white/10 rounded-xl px-3 py-2 text-xs text-white placeholder-gray-500 focus:outline-none focus:border-sky-400"
                    />
                    <button
                      type="button"
                      onClick={() => void saveResonanceEntry(resonanceLog[appliedDateStr].rating, resonanceNoteDraft)}
                      className="px-3.5 py-2 rounded-xl bg-sky-500/20 hover:bg-sky-500/30 border border-sky-400/40 text-xs font-bold text-sky-200 cursor-pointer shrink-0"
                    >
                      {resonanceSyncState === 'saving' ? 'Kaydediliyor...' : '✓ Kaydet'}
                    </button>
                    <button
                      type="button"
                      onClick={() => void deleteResonanceEntry(appliedDateStr)}
                      className="px-3 py-2 rounded-xl bg-red-500/15 hover:bg-red-500/25 border border-red-500/35 text-xs font-bold text-red-300 cursor-pointer shrink-0"
                    >
                      Sil
                    </button>
                  </div>
                  <div className="text-[10px] text-gray-400 flex items-center justify-between px-1">
                    <span>
                      {resonanceSyncState === 'saved'
                        ? '☁️ Veritabanına (hesabına) kaydedildi — Web & Mobil senkron, yıllarca saklanır.'
                        : resonanceSyncState === 'local'
                          ? '💾 Cihaza kaydedildi (hesabınla giriş yaptığında buluta senkronize olur).'
                          : '☁️ Giriş yaptığın hesabında kalıcı olarak saklanır; geçmiş yıllarla karşılaştırabilirsin.'}
                    </span>
                  </div>
                </div>
              )}

              {showResonanceHistory && resonanceStats.allTotal > 0 && (
                <div className="space-y-3 pt-3 border-t border-white/10">
                  {/* Yıl Filtresi & Kişisel Örüntü Analizi */}
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => setResonanceYearFilter('ALL')}
                        className={`px-2.5 py-1 rounded-lg text-[11px] font-extrabold border cursor-pointer ${resonanceYearFilter === 'ALL'
                          ? 'bg-sky-400 text-black border-sky-400'
                          : 'bg-white/5 text-gray-300 border-white/10 hover:bg-white/10'
                          }`}
                      >
                        Tüm Yıllar ({resonanceStats.allTotal})
                      </button>
                      {resonanceStats.availableYears.map((yr) => (
                        <button
                          key={yr}
                          type="button"
                          onClick={() => setResonanceYearFilter(yr)}
                          className={`px-2.5 py-1 rounded-lg text-[11px] font-extrabold border cursor-pointer ${resonanceYearFilter === yr
                            ? 'bg-sky-400 text-black border-sky-400'
                            : 'bg-white/5 text-gray-300 border-white/10 hover:bg-white/10'
                            }`}
                        >
                          {yr}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Kişisel Örüntü Kartları */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs">
                    <div className="bg-black/45 border border-emerald-500/25 rounded-xl p-2.5">
                      <span className="text-[10px] font-bold text-emerald-300 block">GENEL UYUM ({resonanceYearFilter === 'ALL' ? 'TÜMÜ' : resonanceYearFilter})</span>
                      <span className="text-sm font-black text-white">%{resonanceStats.rate} ({resonanceStats.total} gün)</span>
                    </div>
                    {resonanceStats.topSefirah && (
                      <div className="bg-black/45 border border-purple-500/25 rounded-xl p-2.5">
                        <span className="text-[10px] font-bold text-purple-300 block">EN GÜÇLÜ SEFİRA</span>
                        <span className="text-sm font-black text-white">
                          {resonanceStats.topSefirah.name} (%{resonanceStats.topSefirah.rate} • {resonanceStats.topSefirah.count} gün)
                        </span>
                      </div>
                    )}
                    {resonanceStats.topWorld && (
                      <div className="bg-black/45 border border-amber-500/25 rounded-xl p-2.5">
                        <span className="text-[10px] font-bold text-amber-300 block">EN BELİRGİN ÂLEM</span>
                        <span className="text-sm font-black text-white truncate block">
                          {resonanceStats.topWorld.name} (%{resonanceStats.topWorld.rate})
                        </span>
                      </div>
                    )}
                  </div>

                  {/* Geçmiş Kayıtlar (Tıklayınca O Günü Açar) */}
                  <div className="space-y-1.5 max-h-60 overflow-y-auto pr-1">
                    {resonanceStats.entries.map((entry) => (
                      <div
                        key={entry.dateStr}
                        onClick={() => {
                          if (!cityKey) return;
                          setTransitDateStr(entry.dateStr);
                          void calculateGuideData({
                            nDate: natalDateStr,
                            nTime: natalTimeStr,
                            nCity: cityKey,
                            tCity: transitCityKey,
                            tDate: entry.dateStr,
                            tTime: transitTimeStr,
                          });
                        }}
                        className="w-full text-left bg-black/45 hover:bg-white/[0.06] border border-white/10 rounded-xl px-3 py-2 flex flex-wrap items-center justify-between gap-2 text-xs transition-colors cursor-pointer"
                      >
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-black text-white tabular-nums">{entry.dateStr}</span>
                          <span className="text-[11px] text-gray-400">{entry.sealSummary}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="text-[11px] font-bold text-emerald-300">
                            {entry.rating === 'EXACT' ? '🎯 Birebir' : entry.rating === 'PARTIAL' ? '🌗 Kısmen' : '🌫️ Farklı'}
                          </span>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              void deleteResonanceEntry(entry.dateStr);
                            }}
                            className="px-2 py-0.5 rounded-lg bg-red-500/15 hover:bg-red-500/30 border border-red-500/30 text-[10px] font-bold text-red-300 cursor-pointer"
                          >
                            Sil
                          </button>
                        </div>
                        {entry.note && <p className="w-full text-[11px] text-gray-300 italic">“{entry.note}”</p>}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* 6. BÖLÜM: KADİM BİLGELİK & METODOLOJİ MÜHRÜ (VARSAYILAN KAPALI AKORDEON) */}
            {renderMethodologySeal(true)}
          </div>
        )}
      </div>
    </div>
  );
}

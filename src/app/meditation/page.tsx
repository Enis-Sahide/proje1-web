"use client";

import React, { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import {
  Play,
  Square,
  Plus,
  Minus,
  ChevronDown,
  ChevronUp,
  Headphones,
  Volume2,
  BookOpen,
  AlertTriangle,
  Sparkles,
} from 'lucide-react';
import { useContent } from '@/lib/useContent';

interface FreqItem {
  id: string;
  hz: number;
  name: string;
  desc: string;
  intent: string;
  color: string;
}

interface MeditationApiData {
  cosmic?: FreqItem[];
  chakra?: FreqItem[];
  organ?: FreqItem[];
  planetary?: FreqItem[];
}

type OctaveShift = -1 | 0 | 1;
type ToneMode = 'bowl' | 'pure';

function formatHz(val: number): string {
  if (Number.isInteger(val)) return String(val);
  return Number(val.toFixed(2)).toString();
}

function getHardwareAndVibrationGuidance(baseHz: number, octaveShift: OctaveShift) {
  if (baseHz <= 35) {
    const rightEar = formatHz(432 + baseHz);
    return {
      mode: 'binaural' as const,
      badge: '🎧 Stereo Kulaklık Zorunlu (Binaural)',
      badgeClass: 'bg-emerald-500/15 text-emerald-200 border-emerald-400/35',
      shortNote: `Telefon hoparlörü ${formatHz(baseHz)} Hz tekil ses üretemez. Sağ-sol kulaklıkla dinleyin (Sol: 432 Hz • Sağ: ${rightEar} Hz → Beyinde gerçek ${formatHz(baseHz)} Hz fark dalgası).`,
      vibrationNote:
        'Derin Beyin Dalgası Alanı: Yalnızca oturarak veya uzanarak dinleyin; araç kullanırken veya dikkat gerektiren işlerde dinlemeyin.',
    };
  }

  const effectiveHz = baseHz * Math.pow(2, octaveShift);

  if (effectiveHz < 195) {
    return {
      mode: 'subbass' as const,
      badge: '🎧 Kulaklık / Hoparlör veya +1 Oktav Önerilir',
      badgeClass: 'bg-amber-500/15 text-amber-200 border-amber-400/35',
      shortNote: `${formatHz(effectiveHz)} Hz derin bas bandındadır; telefonun küçük hoparlörü zayıf iletebilir. Tam kalite için kulaklık takın veya üst panelden "+1 Oktav (×2)" seçin.`,
      vibrationNote:
        'Topraklama & Fiziksel Beden Bandı: Kaygı, stres, bedensel gerginlik ve köklenme ihtiyacı olan her seviye için güvenlidir.',
    };
  }

  if (effectiveHz > 680) {
    return {
      mode: 'high' as const,
      badge: '🔊 Hoparlöre Uygun • Kısık Ses (%30) Önerilir',
      badgeClass: 'bg-violet-500/15 text-violet-200 border-violet-400/35',
      shortNote: `Telefon hoparlöründen %100 gerçek kalitede üretilir. Tiz frekans olduğu için kulağı yormamak adına orta-kısık seste (%25–40) ve "Kadim Çanak" tınısında dinleyin.`,
      vibrationNote:
        'Üst Çakra & Epifiz Bandı Uyarısı: Uzun süreli yüksek ses baş basıncı veya topraklanamama yapabilir; bitişte 2 dk 432 Hz veya 174 Hz ile topraklanın.',
    };
  }

  return {
    mode: 'optimal' as const,
    badge: '🔊 Telefon Hoparlöründe %100 Gerçek Kalite',
    badgeClass: 'bg-cyan-500/15 text-cyan-200 border-cyan-400/35',
    shortNote:
      'Telefonun dahili hoparlörü veya kulaklıkla kayıpsız, tam temel frekansında dinlenebilir (ses seviyesini %40–60 aralığında tutun).',
    vibrationNote:
      'Kalp, Duygu & Organ Denge Bandı: Hücresel su uyumu ve duygusal regülasyon için tüm seviyelerde güvenle uygulanabilir.',
  };
}

const DEFAULT_432_INFO: FreqItem = {
  id: 'cos_432',
  hz: 432,
  name: 'Doğal Evren Akordu (Pisagor)',
  desc: 'Güneş, Dünya presesyon döngüsü ve Schumann baz oktavıyla uyumlu doğal akort. Yapay 440 Hz gerginliğini çözerek kalp-beyin koheransı kurar.',
  intent: 'Zihnim, kalbim ve tüm hücrelerim evrenin doğal altın oranıyla ve ilahi matematiğiyle tam uyum içinde titreşiyor.',
  color: '#D4AF37',
};

export default function MeditationScreen() {
  const { data: medData } = useContent<MeditationApiData>('/api/content/meditation?v=2');
  const COSMIC_FREQUENCIES = medData?.cosmic ?? [DEFAULT_432_INFO];
  const CHAKRA_FREQUENCIES = medData?.chakra ?? [];
  const ORGAN_FREQUENCIES = medData?.organ ?? [];
  const PLANETARY_FREQUENCIES = medData?.planetary ?? [];

  const allPresets = useMemo(
    () => [
      ...COSMIC_FREQUENCIES,
      ...CHAKRA_FREQUENCIES,
      ...ORGAN_FREQUENCIES,
      ...PLANETARY_FREQUENCIES,
    ],
    [COSMIC_FREQUENCIES, CHAKRA_FREQUENCIES, ORGAN_FREQUENCIES, PLANETARY_FREQUENCIES]
  );

  const [guideOpen, setGuideOpen] = useState(false);
  const [freqDetailOpen, setFreqDetailOpen] = useState(false);
  const [activeFreq, setActiveFreq] = useState<FreqItem | 'CUSTOM' | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [customHz, setCustomHz] = useState<number>(432);
  const [octaveShift, setOctaveShift] = useState<OctaveShift>(0);
  const [toneMode, setToneMode] = useState<ToneMode>('bowl');

  const [selectedDuration, setSelectedDuration] = useState<number | null>(null);
  const [timeRemaining, setTimeRemaining] = useState<number>(0);
  const [customTimerStr, setCustomTimerStr] = useState('');

  const [showCosmic, setShowCosmic] = useState(true);
  const [showChakras, setShowChakras] = useState(true);
  const [showOrgans, setShowOrgans] = useState(false);
  const [showPlanetary, setShowPlanetary] = useState(false);

  const audioCtxRef = useRef<AudioContext | null>(null);
  const activeNodesRef = useRef<{
    oscs: OscillatorNode[];
    gains: GainNode[];
    master: GainNode | null;
  }>({ oscs: [], gains: [], master: null });

  const stopAudio = useCallback(() => {
    const ctx = audioCtxRef.current;
    const { oscs, gains, master } = activeNodesRef.current;

    if (master && ctx) {
      try {
        master.gain.cancelScheduledValues(ctx.currentTime);
        master.gain.setValueAtTime(master.gain.value, ctx.currentTime);
        master.gain.linearRampToValueAtTime(0.0001, ctx.currentTime + 0.06);
      } catch {
        // ignore
      }
    }

    setTimeout(() => {
      oscs.forEach((o) => {
        try {
          o.stop();
        } catch {
          // ignore
        }
        try {
          o.disconnect();
        } catch {
          // ignore
        }
      });
      gains.forEach((g) => {
        try {
          g.disconnect();
        } catch {
          // ignore
        }
      });
    }, 65);

    activeNodesRef.current = { oscs: [], gains: [], master: null };
  }, []);

  const startAudio = useCallback(
    (baseHz: number, oct: OctaveShift, mode: ToneMode) => {
      if (typeof window === 'undefined') return;
      const AudioContextClass =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioContextClass) return;

      if (!audioCtxRef.current) {
        audioCtxRef.current = new AudioContextClass();
      }
      const ctx = audioCtxRef.current;
      if (ctx.state === 'suspended') {
        void ctx.resume();
      }

      // Immediately clean previous oscillators
      const prev = activeNodesRef.current;
      prev.oscs.forEach((o) => {
        try {
          o.stop();
          o.disconnect();
        } catch {
          // ignore
        }
      });
      prev.gains.forEach((g) => {
        try {
          g.disconnect();
        } catch {
          // ignore
        }
      });

      const oscs: OscillatorNode[] = [];
      const gains: GainNode[] = [];

      const master = ctx.createGain();
      master.gain.setValueAtTime(0.0001, ctx.currentTime);
      master.connect(ctx.destination);
      gains.push(master);

      if (baseHz <= 35) {
        // Stereo Binaural Fark Dalgası: Sol 432 Hz, Sağ (432 + baseHz) Hz
        const merger = ctx.createChannelMerger(2);
        const leftOsc = ctx.createOscillator();
        const rightOsc = ctx.createOscillator();
        const leftGain = ctx.createGain();
        const rightGain = ctx.createGain();

        leftOsc.type = 'sine';
        rightOsc.type = 'sine';
        leftOsc.frequency.setValueAtTime(432, ctx.currentTime);
        rightOsc.frequency.setValueAtTime(432 + baseHz, ctx.currentTime);

        leftGain.gain.setValueAtTime(0.45, ctx.currentTime);
        rightGain.gain.setValueAtTime(0.45, ctx.currentTime);

        leftOsc.connect(leftGain);
        rightOsc.connect(rightGain);
        leftGain.connect(merger, 0, 0);
        rightGain.connect(merger, 0, 1);
        merger.connect(master);

        leftOsc.start();
        rightOsc.start();
        oscs.push(leftOsc, rightOsc);
        gains.push(leftGain, rightGain);

        master.gain.linearRampToValueAtTime(0.42, ctx.currentTime + 0.14);
      } else {
        const effHz = Math.min(4000, Math.max(20, baseHz * Math.pow(2, oct)));
        const peakGain = effHz > 680 ? 0.28 : 0.42;

        // Fundamental oscillator
        const mainOsc = ctx.createOscillator();
        const mainGain = ctx.createGain();
        mainOsc.type = 'sine';
        mainOsc.frequency.setValueAtTime(effHz, ctx.currentTime);
        mainGain.gain.setValueAtTime(1.0, ctx.currentTime);
        mainOsc.connect(mainGain);
        mainGain.connect(master);
        mainOsc.start();
        oscs.push(mainOsc);
        gains.push(mainGain);

        if (mode === 'bowl') {
          // Kadim Çanak Tınısı: Düşük basa +1 oktav duyulabilirlik, tizlere -1 oktav kadife gövde + hafif çanak nefesi
          if (effHz < 195) {
            const upperOsc = ctx.createOscillator();
            const upperGain = ctx.createGain();
            upperOsc.type = 'sine';
            upperOsc.frequency.setValueAtTime(effHz * 2, ctx.currentTime);
            upperGain.gain.setValueAtTime(0.24, ctx.currentTime);
            upperOsc.connect(upperGain);
            upperGain.connect(master);
            upperOsc.start();
            oscs.push(upperOsc);
            gains.push(upperGain);
          } else if (effHz > 680) {
            const subOsc = ctx.createOscillator();
            const subGain = ctx.createGain();
            subOsc.type = 'sine';
            subOsc.frequency.setValueAtTime(effHz * 0.5, ctx.currentTime);
            subGain.gain.setValueAtTime(0.22, ctx.currentTime);
            subOsc.connect(subGain);
            subGain.connect(master);
            subOsc.start();
            oscs.push(subOsc);
            gains.push(subGain);
          }

          const lfo = ctx.createOscillator();
          const lfoGain = ctx.createGain();
          lfo.type = 'sine';
          lfo.frequency.setValueAtTime(0.35, ctx.currentTime);
          lfoGain.gain.setValueAtTime(0.06, ctx.currentTime);
          lfo.connect(lfoGain);
          lfoGain.connect(master.gain);
          lfo.start();
          oscs.push(lfo);
          gains.push(lfoGain);
        }

        master.gain.linearRampToValueAtTime(peakGain, ctx.currentTime + 0.14);
      }

      activeNodesRef.current = { oscs, gains, master };
    },
    []
  );

  useEffect(() => {
    return () => {
      stopAudio();
      if (audioCtxRef.current) {
        void audioCtxRef.current.close();
      }
    };
  }, [stopAudio]);

  // Support incoming ?hz=528&autoPlay=1 links from Chakra pages
  useEffect(() => {
    if (typeof window === 'undefined' || allPresets.length === 0) return;
    const sp = new URLSearchParams(window.location.search);
    const hzParam = sp.get('hz');
    if (!hzParam) return;
    const parsed = parseFloat(hzParam);
    if (!isNaN(parsed) && parsed > 0) {
      setCustomHz(parsed);
      const found = allPresets.find((f) => Math.abs(f.hz - parsed) < 0.05);
      setActiveFreq(found ?? 'CUSTOM');
    }
  }, [allPresets]);

  // Timer countdown
  useEffect(() => {
    let interval: ReturnType<typeof setInterval> | undefined;
    if (isPlaying && selectedDuration !== null && timeRemaining > 0) {
      interval = setInterval(() => {
        setTimeRemaining((prev) => {
          if (prev <= 1) {
            stopAudio();
            setIsPlaying(false);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isPlaying, selectedDuration, timeRemaining, stopAudio]);

  const matchedPreset = useMemo(() => {
    if (activeFreq && activeFreq !== 'CUSTOM') return activeFreq;
    return (
      allPresets.find((f) => Math.abs(f.hz - customHz) < 0.05) ??
      (Math.abs(customHz - 432) < 0.05 ? DEFAULT_432_INFO : null)
    );
  }, [activeFreq, allPresets, customHz]);

  const currentGuidance = useMemo(
    () => getHardwareAndVibrationGuidance(customHz, octaveShift),
    [customHz, octaveShift]
  );

  const effectiveDisplayHz =
    customHz <= 35
      ? `Sol 432 Hz • Sağ ${formatHz(432 + customHz)} Hz`
      : `${formatHz(customHz * Math.pow(2, octaveShift))} Hz`;

  const togglePlay = () => {
    if (isPlaying) {
      stopAudio();
      setIsPlaying(false);
    } else {
      if (!activeFreq) {
        setActiveFreq(matchedPreset ?? 'CUSTOM');
      }
      startAudio(customHz, octaveShift, toneMode);
      setIsPlaying(true);
      if (selectedDuration !== null && timeRemaining <= 0) {
        setTimeRemaining(Math.round(selectedDuration * 60));
      }
    }
  };

  const togglePresetPlay = (freq: FreqItem, autoFifteenMin = false) => {
    const isSameActive = activeFreq !== 'CUSTOM' && activeFreq?.id === freq.id && isPlaying;
    if (isSameActive) {
      stopAudio();
      setIsPlaying(false);
      return;
    }

    setActiveFreq(freq);
    setCustomHz(freq.hz);
    // Reset octave shift if binaural
    const nextOct: OctaveShift = freq.hz <= 35 ? 0 : octaveShift;
    if (freq.hz <= 35 && octaveShift !== 0) setOctaveShift(0);

    if (autoFifteenMin) {
      setSelectedDuration(15);
      setTimeRemaining(15 * 60);
      setCustomTimerStr('');
    } else if (selectedDuration !== null && timeRemaining <= 0) {
      setTimeRemaining(Math.round(selectedDuration * 60));
    }

    startAudio(freq.hz, nextOct, toneMode);
    setIsPlaying(true);
  };

  const handleSliderChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = Number(e.target.value);
    setCustomHz(val);
    setActiveFreq('CUSTOM');
    if (isPlaying) {
      startAudio(val, octaveShift, toneMode);
    }
  };

  const adjustCustomHz = (amount: number) => {
    const base = Math.round(customHz * 100) / 100;
    const newHz = Math.max(1, Math.min(2000, Math.round((base + amount) * 100) / 100));
    setCustomHz(newHz);
    setActiveFreq('CUSTOM');
    if (isPlaying) {
      startAudio(newHz, octaveShift, toneMode);
    }
  };

  const handleOctaveChange = (nextOct: OctaveShift) => {
    setOctaveShift(nextOct);
    if (isPlaying) {
      startAudio(customHz, nextOct, toneMode);
    }
  };

  const handleToneModeChange = (nextMode: ToneMode) => {
    setToneMode(nextMode);
    if (isPlaying) {
      startAudio(customHz, octaveShift, nextMode);
    }
  };

  const handleDurationChange = (val: number | null) => {
    setSelectedDuration(val);
    if (val === null) {
      setTimeRemaining(0);
    } else {
      setTimeRemaining(Math.round(val * 60));
    }
  };

  const applyCustomTimer = () => {
    const str = customTimerStr.replace(',', '.').trim();
    if (!str) return;
    let totalSecs = 0;
    if (str.includes('.')) {
      const parts = str.split('.');
      const m = parseInt(parts[0]) || 0;
      const s = parseInt(parts[1]) || 0;
      totalSecs = m * 60 + s;
    } else {
      totalSecs = (parseInt(str) || 0) * 60;
    }
    if (totalSecs > 0) {
      setSelectedDuration(totalSecs / 60);
      setTimeRemaining(totalSecs);
    }
  };

  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m}:${s < 10 ? '0' : ''}${s}`;
  };

  const renderFrequencyCard = (freq: FreqItem, autoFifteenMin = false) => {
    const isActive = activeFreq !== 'CUSTOM' && activeFreq?.id === freq.id;
    const cardGuidance = getHardwareAndVibrationGuidance(
      freq.hz,
      freq.hz <= 35 ? 0 : octaveShift
    );

    return (
      <div
        key={freq.id}
        onClick={() => togglePresetPlay(freq, autoFifteenMin)}
        className={`group relative flex flex-col p-4 rounded-xl border cursor-pointer overflow-hidden transition-all duration-300 hover:-translate-y-0.5 ${
          isActive
            ? 'bg-white/[0.06] border-transparent'
            : 'bg-black/45 border-white/10 hover:border-white/30'
        }`}
        style={{ borderColor: isActive ? freq.color : undefined }}
      >
        <div
          className="absolute inset-0 opacity-20 pointer-events-none transition-opacity duration-300"
          style={{
            background: isActive
              ? `linear-gradient(90deg, ${freq.color} 0%, transparent 100%)`
              : 'transparent',
          }}
        />

        <div className="flex items-start">
          <div
            className="w-12 h-12 rounded-full border-2 flex items-center justify-center shrink-0 mr-4 z-10 transition-colors"
            style={{
              borderColor: freq.color,
              backgroundColor: isActive ? `${freq.color}22` : 'transparent',
            }}
          >
            {isActive && isPlaying ? (
              <Square size={16} color={freq.color} />
            ) : (
              <Play size={20} color={freq.color} className="ml-0.5" />
            )}
          </div>

          <div className="flex-1 z-10 min-w-0">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1 mb-1">
              <span className="text-lg font-extrabold tabular-nums" style={{ color: freq.color }}>
                {formatHz(freq.hz)} Hz
              </span>
              <span className="text-sm font-bold text-white">— {freq.name}</span>
            </div>

            <div className="mb-2">
              <span
                className={`inline-block text-[10.5px] font-bold px-2.5 py-0.5 rounded-full border ${cardGuidance.badgeClass}`}
              >
                {cardGuidance.badge}
              </span>
            </div>

            <p className="text-xs text-mystic-text-muted leading-relaxed">{freq.desc}</p>

            {isActive && (
              <div className="mt-3 space-y-2">
                <div
                  className="p-3 rounded-lg border bg-black/55"
                  style={{ borderColor: `${freq.color}45` }}
                >
                  <span
                    className="text-[10px] font-bold uppercase tracking-widest block mb-1"
                    style={{ color: freq.color }}
                  >
                    Odak Niyeti:
                  </span>
                  <span className="text-xs sm:text-sm text-gray-200 italic">
                    &ldquo;{freq.intent}&rdquo;
                  </span>
                </div>

                <div className="p-2.5 rounded-lg border border-white/10 bg-white/[0.03] text-[11.5px] text-white/75 leading-relaxed space-y-1">
                  <div>
                    <strong className="text-amber-200">Dinleme Kalitesi:</strong>{' '}
                    {cardGuidance.shortNote}
                  </div>
                  <div>
                    <strong className="text-cyan-200">Titreşim Seviyesi Notu:</strong>{' '}
                    {cardGuidance.vibrationNote}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-screen relative flex flex-col pt-24 pb-20">
      <main className="flex-1 max-w-2xl w-full mx-auto p-4 mt-2 space-y-6">
        <div className="text-center">
          <h1 className="text-3xl md:text-4xl font-extrabold text-mystic-primary mb-2">
            Kadim Frekans &amp; Rezonans Odası
          </h1>
          <p className="text-xs sm:text-sm text-mystic-text-muted max-w-xl mx-auto">
            Pisagor doğal akordu, 9&apos;lu tam Solfeggio çakra dizisi, Barbara Hero organ biyorezonansları ve Hans Cousto gezegen oktavları.
          </p>
        </div>

        {/* Tıklanınca Açılır Akustik Donanım & Titreşim Seviyesi Rehberi */}
        <div className="rounded-2xl border border-amber-400/35 bg-gradient-to-br from-amber-950/35 via-black/80 to-black backdrop-blur-xl overflow-hidden">
          <button
            type="button"
            onClick={() => setGuideOpen((o) => !o)}
            className="w-full flex items-center justify-between gap-3 px-5 py-4 text-left hover:bg-white/5 transition-colors cursor-pointer"
          >
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-xl bg-amber-400/15 border border-amber-400/35 text-amber-300 shrink-0">
                <BookOpen size={19} />
              </div>
              <div>
                <div className="text-sm font-extrabold text-white flex flex-wrap items-center gap-2">
                  <span>Hoparlör / Kulaklık Kalitesi &amp; Titreşim Seviyesi Rehberi</span>
                  <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-amber-400/20 text-amber-200 border border-amber-400/30">
                    {guideOpen ? 'Kapat' : 'Tıkla & Oku'}
                  </span>
                </div>
                <p className="text-xs text-amber-100/65 mt-0.5">
                  Hangi frekans telefondan doğrudan dinlenir, hangisi kulaklık veya +1 Oktav ister?
                </p>
              </div>
            </div>
            <div className="text-amber-300 shrink-0">
              {guideOpen ? <ChevronUp size={20} /> : <ChevronDown size={20} />}
            </div>
          </button>

          {guideOpen && (
            <div className="px-5 pb-5 pt-3 border-t border-white/10 space-y-3 text-xs sm:text-sm text-white/80 leading-relaxed">
              <div className="p-3.5 rounded-xl bg-white/[0.04] border border-white/10 space-y-1.5">
                <h3 className="font-extrabold text-amber-300 flex items-center gap-1.5">
                  <Headphones size={15} /> 1. Telefon Donanımı Gerçeği: Nasıl Dinlemelisiniz?
                </h3>
                <p>
                  • <strong className="text-cyan-200">195 Hz – 1.000 Hz (432 Hz, Çakralar ve Çoğu Organ):</strong> Telefonun kendi hoparlöründen bile <strong>%100 gerçek ve kayıpsız</strong> üretilir.
                </p>
                <p>
                  • <strong className="text-amber-200">100 Hz – 190 Hz (Derin Bas Organ, Tapınak &amp; Gezegen Oktavları):</strong> Telefonun ses çipi bu frekansı tam üretir ancak küçük telefon hoparlörü bas dalgasını zayıf iletir. <strong>Kulaklık / Bluetooth hoparlör</strong> takın veya kulaklığınız yoksa üst paneldeki <strong>&ldquo;+1 Oktav (×2 • Hoparlör)&rdquo;</strong> tuşuna basarak aynı matematiksel notayı telefon hoparlörüne tam uygun oktavında dinleyin.
                </p>
                <p>
                  • <strong className="text-emerald-200">1 Hz – 35 Hz (7.83 Hz Schumann &amp; Beyin Dalgaları):</strong> İnsan kulağı 20 Hz altını duyamaz ve hiçbir hoparlör tek başına üretemez. Sistem bu aralıkta otomatik olarak <strong>Stereo Binaural Mod</strong> çalıştırır (Sol kulağa 432 Hz, sağ kulağa 432 + hedef Hz gönderir); gerçek etki için <strong>sağ-sol kulaklık zorunludur</strong>.
                </p>
              </div>

              <div className="p-3.5 rounded-xl bg-white/[0.04] border border-white/10 space-y-1.5">
                <h3 className="font-extrabold text-amber-300 flex items-center gap-1.5">
                  <Sparkles size={15} /> 2. Hangi Titreşim Bandını Kimler Seçmeli?
                </h3>
                <p>
                  • <strong className="text-white">Düşük / Topraklayıcı Band (110–396 Hz):</strong> Stres, kaygı, aşırı düşünme ve bedensel ağrılarda en güvenli başlangıç alanıdır.
                </p>
                <p>
                  • <strong className="text-white">Orta / Kalp &amp; Organ Bandı (417–639 Hz ve 432 Hz):</strong> Duygusal denge, kalp koheransı ve iç organ şifası için her seviyeye uygundur.
                </p>
                <p>
                  • <strong className="text-violet-200">Yüksek / Epifiz &amp; Taç Bandı (741–963 Hz):</strong> Üst psişik merkezleri uyarır. Yüksek seste uzun dinlemek baş basıncı veya &ldquo;topraklanamama&rdquo; yapabilir; kısık seste (%30) dinleyin ve bitişte 2 dakika <strong>432 Hz</strong> veya <strong>174 Hz</strong> ile topraklanın.
                </p>
              </div>

              <div className="p-3 rounded-xl bg-red-500/10 border border-red-400/35 flex items-start gap-2.5 text-xs text-red-100/90">
                <AlertTriangle className="text-red-300 shrink-0 mt-0.5" size={16} />
                <div>
                  <strong className="text-red-200">Sağlık &amp; Güvenlik Uyarısı:</strong> Frekans çalışmaları tıbbi tedavinin yerine geçmez. Epilepsi (sara), kalp pili veya şiddetli kulak çınlaması (tinnitus) olanlar Binaural ve yüksek tiz frekansları hekim onayı olmadan dinlememelidir. Araç kullanırken göz kapatan/trans frekansları dinlemeyin.
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Custom Frequency & Octave Generator Panel */}
        <div className="bg-black/50 backdrop-blur-md border border-mystic-primary/35 rounded-2xl p-6 flex flex-col items-center shadow-lg">
          <h2 className="text-mystic-text-muted uppercase tracking-widest text-xs font-bold mb-2">
            Frekans &amp; Oktav Sentezleyici
          </h2>

          <div className="flex items-baseline mb-2">
            <span className="text-5xl sm:text-6xl font-bold text-white tabular-nums">
              {formatHz(customHz)}
            </span>
            <span className="text-2xl font-bold text-mystic-primary ml-2">Hz</span>
          </div>

          {/* Compact Click-to-Expand Frequency Meaning & Hardware Quality Accordion */}
          <div className="w-full max-w-lg mb-5 rounded-xl bg-white/[0.04] border border-white/10 overflow-hidden">
            <button
              type="button"
              onClick={() => setFreqDetailOpen((o) => !o)}
              className="w-full flex items-center justify-between gap-2 px-3.5 py-2.5 text-left hover:bg-white/[0.04] transition cursor-pointer"
            >
              <div className="flex flex-wrap items-center gap-2 min-w-0">
                {matchedPreset ? (
                  <span
                    className="text-xs font-extrabold truncate"
                    style={{ color: matchedPreset.color }}
                  >
                    ✦ {matchedPreset.name}
                  </span>
                ) : (
                  <span className="text-xs font-bold text-white/75">
                    Serbest Frekans ({effectiveDisplayHz})
                  </span>
                )}
                <span
                  className={`text-[10.5px] font-bold px-2.5 py-0.5 rounded-full border ${currentGuidance.badgeClass}`}
                >
                  {currentGuidance.badge}
                </span>
              </div>
              <div className="text-white/60 shrink-0 flex items-center gap-1 text-[10px] font-bold uppercase">
                <span className="hidden sm:inline">{freqDetailOpen ? 'Kapat' : 'Detay'}</span>
                {freqDetailOpen ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
              </div>
            </button>

            {freqDetailOpen && (
              <div className="px-3.5 pb-3 pt-2 border-t border-white/10 text-[11.5px] text-white/75 leading-relaxed space-y-1.5">
                {matchedPreset && (
                  <p>
                    <strong className="text-white">Anlamı:</strong> {matchedPreset.desc}
                  </p>
                )}
                {(octaveShift !== 0 || customHz <= 35) && (
                  <p className="text-amber-200 font-semibold">
                    Aktif Ses Çıkışı: {effectiveDisplayHz}
                  </p>
                )}
                <p>
                  <strong className="text-amber-200">Dinleme Kalitesi:</strong>{' '}
                  {currentGuidance.shortNote}
                </p>
                <p>
                  <strong className="text-cyan-200">Titreşim Notu:</strong>{' '}
                  {currentGuidance.vibrationNote}
                </p>
              </div>
            )}
          </div>

          {/* Octave & Timbre Selectors */}
          <div className="w-full flex flex-col sm:flex-row items-center justify-between gap-3 mb-5">
            <div className="flex items-center gap-1.5 bg-white/5 p-1 rounded-full border border-white/10">
              {([
                { label: '-1 Oktav (÷2)', val: -1 as OctaveShift },
                { label: 'Doğal (1×)', val: 0 as OctaveShift },
                { label: '+1 Oktav (×2 • Hoparlör)', val: 1 as OctaveShift },
              ]).map((opt) => (
                <button
                  key={opt.val}
                  type="button"
                  disabled={customHz <= 35}
                  onClick={() => handleOctaveChange(opt.val)}
                  className={`px-2.5 py-1 rounded-full text-[11px] font-bold transition cursor-pointer disabled:opacity-35 ${
                    octaveShift === opt.val && customHz > 35
                      ? 'bg-mystic-primary text-black'
                      : 'text-white/75 hover:text-white'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-1.5 bg-white/5 p-1 rounded-full border border-white/10">
              <button
                type="button"
                disabled={customHz <= 35}
                onClick={() => handleToneModeChange('bowl')}
                className={`px-3 py-1 rounded-full text-[11px] font-bold transition cursor-pointer disabled:opacity-35 ${
                  toneMode === 'bowl' && customHz > 35
                    ? 'bg-amber-400 text-black'
                    : 'text-white/75 hover:text-white'
                }`}
              >
                <Volume2 size={12} className="inline mr-1" />
                Kadim Çanak
              </button>
              <button
                type="button"
                disabled={customHz <= 35}
                onClick={() => handleToneModeChange('pure')}
                className={`px-3 py-1 rounded-full text-[11px] font-bold transition cursor-pointer disabled:opacity-35 ${
                  toneMode === 'pure' && customHz > 35
                    ? 'bg-cyan-400 text-black'
                    : 'text-white/75 hover:text-white'
                }`}
              >
                Saf Sinüs
              </button>
            </div>
          </div>

          <div className="flex items-center w-full gap-4 mb-6">
            <button
              type="button"
              onClick={() => adjustCustomHz(-1)}
              className="w-11 h-11 rounded-full bg-white/10 flex items-center justify-center hover:bg-white/20 transition shrink-0 text-white cursor-pointer"
            >
              <Minus size={22} />
            </button>
            <input
              type="range"
              min="1"
              max="1200"
              step="1"
              value={Math.min(1200, Math.round(customHz))}
              onChange={handleSliderChange}
              className="flex-1 accent-mystic-primary cursor-pointer"
            />
            <button
              type="button"
              onClick={() => adjustCustomHz(1)}
              className="w-11 h-11 rounded-full bg-white/10 flex items-center justify-center hover:bg-white/20 transition shrink-0 text-white cursor-pointer"
            >
              <Plus size={22} />
            </button>
          </div>

          <button
            type="button"
            onClick={togglePlay}
            className={`w-20 h-20 rounded-full flex items-center justify-center transition-all shadow-xl cursor-pointer ${
              isPlaying
                ? 'bg-red-500 shadow-red-500/50'
                : 'bg-mystic-primary shadow-mystic-primary/50 hover:scale-105'
            }`}
          >
            {isPlaying ? (
              <Square size={30} className="text-black" />
            ) : (
              <Play size={34} className="text-black ml-1.5" />
            )}
          </button>
        </div>

        {/* Timer Selection */}
        <div className="bg-black/45 backdrop-blur-md border border-white/10 rounded-2xl p-5 shadow-lg">
          <h3 className="text-white font-bold text-sm mb-3">Dinleme Süresi:</h3>
          <div className="flex flex-wrap items-center gap-2.5">
            <div className="flex items-center gap-2">
              <input
                type="text"
                placeholder="Örn: 3.45"
                value={customTimerStr}
                onChange={(e) => setCustomTimerStr(e.target.value)}
                className="bg-white/5 border border-white/20 rounded-lg px-3 py-2 text-white text-sm w-24 text-center focus:outline-none focus:border-mystic-primary"
              />
              <button
                type="button"
                onClick={applyCustomTimer}
                className="bg-white/10 hover:bg-white/20 text-mystic-primary font-bold text-sm px-3.5 py-2 rounded-lg transition cursor-pointer"
              >
                Ayarla
              </button>
            </div>

            {[
              { label: '∞', value: null },
              { label: '5 Dk', value: 5 },
              { label: '15 Dk', value: 15 },
              { label: '21 Dk', value: 21 },
            ].map((opt, i) => {
              const isSelected = selectedDuration === opt.value && !customTimerStr;
              return (
                <button
                  key={i}
                  type="button"
                  onClick={() => {
                    setCustomTimerStr('');
                    handleDurationChange(opt.value);
                  }}
                  className={`px-4 py-2 rounded-full border text-sm transition cursor-pointer ${
                    isSelected
                      ? 'bg-mystic-primary border-mystic-primary text-black font-bold'
                      : 'bg-white/5 border-white/20 text-white hover:bg-white/10'
                  }`}
                >
                  <span className={opt.label === '∞' ? 'text-lg leading-none' : ''}>{opt.label}</span>
                </button>
              );
            })}
          </div>

          {timeRemaining > 0 && isPlaying && (
            <div className="mt-4 text-center text-mystic-primary font-bold tracking-widest text-sm">
              KALAN SÜRE: {formatTime(timeRemaining)}
            </div>
          )}
        </div>

        {/* 1. Kadim & Evrensel Anahtar Frekanslar (432 Hz dahil) */}
        <div>
          <button
            type="button"
            className="flex items-center justify-between w-full px-4 py-3.5 rounded-xl bg-white/[0.04] border border-amber-400/25 text-amber-200 hover:bg-white/[0.07] transition cursor-pointer"
            onClick={() => setShowCosmic(!showCosmic)}
          >
            <span className="uppercase tracking-wider text-xs sm:text-sm font-extrabold">
              1. Kadim &amp; Evrensel Anahtar Frekanslar (432 Hz • OM • Schumann)
            </span>
            {showCosmic ? <ChevronUp size={20} /> : <ChevronDown size={20} />}
          </button>

          {showCosmic && (
            <div className="space-y-3.5 mt-3.5">
              {COSMIC_FREQUENCIES.map((freq) => renderFrequencyCard(freq, false))}
            </div>
          )}
        </div>

        {/* 2. Çakra & Tam 9'lu Solfeggio Frekansları */}
        <div>
          <button
            type="button"
            className="flex items-center justify-between w-full px-4 py-3.5 rounded-xl bg-white/[0.04] border border-purple-400/25 text-purple-200 hover:bg-white/[0.07] transition cursor-pointer"
            onClick={() => setShowChakras(!showChakras)}
          >
            <span className="uppercase tracking-wider text-xs sm:text-sm font-extrabold">
              2. Çakra &amp; 9&apos;lu Kadim Solfeggio Frekansları (174 – 963 Hz)
            </span>
            {showChakras ? <ChevronUp size={20} /> : <ChevronDown size={20} />}
          </button>

          {showChakras && (
            <div className="space-y-3.5 mt-3.5">
              {CHAKRA_FREQUENCIES.map((freq) => renderFrequencyCard(freq, false))}
            </div>
          )}
        </div>

        {/* 3. Organ & Salgı Bezi Şifa Frekansları */}
        <div>
          <button
            type="button"
            className="flex items-center justify-between w-full px-4 py-3.5 rounded-xl bg-white/[0.04] border border-emerald-400/25 text-emerald-200 hover:bg-white/[0.07] transition cursor-pointer"
            onClick={() => setShowOrgans(!showOrgans)}
          >
            <span className="uppercase tracking-wider text-xs sm:text-sm font-extrabold">
              3. Organ &amp; Salgı Bezi Şifa Frekansları ({ORGAN_FREQUENCIES.length} Biyorezonans)
            </span>
            {showOrgans ? <ChevronUp size={20} /> : <ChevronDown size={20} />}
          </button>

          {showOrgans && (
            <div className="space-y-3.5 mt-3.5">
              <p className="text-center text-mystic-text-muted text-xs italic px-3">
                * Barbara Hero (International Lambdoma Institute) sağlıklı organ ve endokrin bez ses dalgası ölçümlerine dayanır. Seçildiğinde önerilen 15 dk süre otomatik ayarlanır.
              </p>
              {ORGAN_FREQUENCIES.map((freq) => renderFrequencyCard(freq, true))}
            </div>
          )}
        </div>

        {/* 4. Gezegen & Kozmik Oktav Frekansları */}
        <div>
          <button
            type="button"
            className="flex items-center justify-between w-full px-4 py-3.5 rounded-xl bg-white/[0.04] border border-cyan-400/25 text-cyan-200 hover:bg-white/[0.07] transition cursor-pointer"
            onClick={() => setShowPlanetary(!showPlanetary)}
          >
            <span className="uppercase tracking-wider text-xs sm:text-sm font-extrabold">
              4. Gezegen &amp; Kozmik Oktav Frekansları (Kürelerin Müziği)
            </span>
            {showPlanetary ? <ChevronUp size={20} /> : <ChevronDown size={20} />}
          </button>

          {showPlanetary && (
            <div className="space-y-3.5 mt-3.5">
              <p className="text-center text-mystic-text-muted text-xs italic px-3">
                * Pisagor &ldquo;Musica Universalis&rdquo; ve matematikçi Hans Cousto&apos;nun gezegen yörünge periyodu oktavlarıdır. Gezegen Saatleri modülündeki aktif gezegenle eşzamanlı dinleyebilirsiniz.
              </p>
              {PLANETARY_FREQUENCIES.map((freq) => renderFrequencyCard(freq, false))}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}

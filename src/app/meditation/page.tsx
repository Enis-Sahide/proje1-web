"use client";

import React, { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import {
  Play,
  Square,
  Plus,
  Minus,
  ChevronDown,
  ChevronUp,
  Leaf,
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

function formatHz(val: number): string {
  if (Number.isInteger(val)) return String(val);
  return Number(val.toFixed(2)).toString();
}

function getNaturalSourceAndDigitalGuidance(hz: number) {
  if (hz <= 35) {
    const rightEar = formatHz(432 + hz);
    return {
      badge: '⚠️ Hoparlörden Üretilemez • Kulaklık veya Doğal Topraklanma',
      badgeClass: 'bg-emerald-500/15 text-emerald-200 border-emerald-400/35',
      digitalStatus: `Telefon hoparlörü 20 Hz altını tekil ses olarak üretemez. Dijitalde yalnızca sağ-sol kulaklıkla (Sol: 432 Hz • Sağ: ${rightEar} Hz) beyinde fark dalgası olarak simüle edilir.`,
      naturalSource:
        'Çıplak ayakla doğrudan toprağa, çimene, kayaya veya deniz suyuna 20–30 dakika temas etmek (Topraklanma / Earthing) ve sentetik tabanlardan uzaklaşıp doğada vakit geçirmek.',
      vibrationNote:
        'Derin Alfa-Teta alanı • Araç kullanırken kulaklıkla dinlemeyin; oturarak veya uzanarak uygulayın.',
    };
  }

  if (Math.abs(hz - 128) < 0.5) {
    return {
      badge: '🎧 Dijitalde Kulaklık • Asıl Kaynak Fiziksel Kemik İletimi',
      badgeClass: 'bg-amber-500/15 text-amber-200 border-amber-400/35',
      digitalStatus:
        'Telefon hoparlörü iskelete mekanik kemik iletimi yapamaz; telefonda yalnızca kulaklıkla işitsel referans tonu olarak dinlenebilir.',
      naturalSource:
        'Göğüs kemiğine (sternum) ve eklemlere temas ettirilen "128 Hz Ağırlıklı Metal Diyapazon Çatalı (Otto Tuning Fork)", kendi sesinizle göğüsten derin "MMMM / HÛ" tonlaması ve doğal kedi mırıltısı.',
      vibrationNote:
        'Fiziksel Beden, İskelet & Vagus Bandı • Her seviye için tamamen güvenlidir.',
    };
  }

  if (Math.abs(hz - 111) < 0.5) {
    return {
      badge: '🎧 Dijitalde Kulaklık • Asıl Kaynak Akustik Kubbe & Vokal Ses',
      badgeClass: 'bg-amber-500/15 text-amber-200 border-amber-400/35',
      digitalStatus:
        'Telefonun küçük hoparlörü 111 Hz göğüs ve kafatası rezonansını havaya tam iletemez; dijitalde kulaklıkla dinlenmesi önerilir.',
      naturalSource:
        'Taş/kubbeli doğal akustik mekanlarda kendi göğüs sesinizle pes perdeden "HÛ / AUM" tonlamak, deri bendir/şaman davulu ve akustik çello/kontrbas rezonansı.',
      vibrationNote:
        'Sağ-Beyin & Derin Sezgi Bandı • Analitik zihin yorgunluğunu susturmak için idealdir.',
    };
  }

  if (Math.abs(hz - 136.1) < 0.3) {
    return {
      badge: '🎧 Dijitalde Kulaklık • Asıl Kaynak Canlı "OM" Tonlaması',
      badgeClass: 'bg-amber-500/15 text-amber-200 border-amber-400/35',
      digitalStatus:
        '136.1 Hz alt-bas sınırındadır; telefon hoparlörü yerine kulaklıkla dinlendiğinde doğru işitsel akort referansı verir.',
      naturalSource:
        'Kendi nefesinizle göğüs kafesini içeriden titreterek sesli "Oooo-mmmm" veya "HÛ" zikri yapmak, kalp üstüne değdirilen 136.1 Hz OM diyapazon çatalı, el dövmesi Tibet çanağı ve Hint tanpura/sitar akordu.',
      vibrationNote:
        'Kalp & Dünya Yılı Uyum Bandı • Her seviyede derin kalp sükûneti sağlar.',
    };
  }

  if (hz < 195) {
    return {
      badge: '🎧 Kulaklık Önerilir • Derin Bas & Vokal Kaynak Bandı',
      badgeClass: 'bg-amber-500/15 text-amber-200 border-amber-400/35',
      digitalStatus: `${formatHz(hz)} Hz derin bas bandındadır; telefonun küçük hoparlörü zayıf kalır. Dijitalde kulaklık veya harici hoparlör kullanın.`,
      naturalSource:
        'Kendi ses tellerinizle karın ve göğüs boşluğunu titreterek derin vokal tonlama (Arı Nefesi "MMMM" / 6 Şifalı Organ Sesi), deri bendir davulu, el dövmesi bronz çanak ve doğa/toprak teması.',
      vibrationNote:
        'Topraklama & Fiziksel Organ Bandı • Stres, kaygı ve bedensel gerginlikte her seviye için güvenlidir.',
    };
  }

  if (hz > 680) {
    return {
      badge: '🔊 Hoparlöre Uygun • Kısık Ses (%30) Referans Tonu',
      badgeClass: 'bg-violet-500/15 text-violet-200 border-violet-400/35',
      digitalStatus:
        'Telefon hoparlöründen saf matematiksel referans tonu olarak doğru üretilir. Tiz frekans olduğu için kulağı yormamak adına %25–35 kısık seste dinleyin.',
      naturalSource:
        'Saf kuvars kristal çanaklar, Tibet tingsha zilleri, kamış ney’in üst oktav nefes armonikleri, sabah güneş ışığı ve sessiz karanlıkta içsel tefekkür.',
      vibrationNote:
        '⚠️ Üst Çakra & Epifiz Bandı • Uzun süre yüksek seste dinlemek baş basıncı veya topraklanamama yapabilir; bitişte 2 dk 432 Hz veya çıplak ayak toprak temasıyla dengeleyin.',
    };
  }

  return {
    badge: '🔊 Telefon Hoparlöründe Doğru Referans Tonu',
    badgeClass: 'bg-cyan-500/15 text-cyan-200 border-cyan-400/35',
    digitalStatus:
      'Telefonun dahili hoparlöründen veya kulaklıktan saf matematiksel akort referansı olarak doğru üretilir (orta ses seviyesi %40–50 yeterlidir).',
    naturalSource:
      '432 Hz doğal akortlu akustik nefesli ve telli sazlar (kamış ney, ud, tambur, arp), gerçek 7 metalli el dövmesi Tibet çanağı, doğal akan kaynak suyu/orman akustiği ve dinlerken kendi nefesinizle eşlik etmek.',
    vibrationNote:
      'Kalp, Duygu & Organ Denge Bandı • Günlük uyumlanma için tüm seviyelere uygundur.',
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

const SEVEN_CHAKRA_BLUEPRINTS: Array<{ shortLabel: string; fallback: FreqItem }> = [
  {
    shortLabel: '1. Kök',
    fallback: {
      id: '1',
      hz: 396,
      name: '1. Kök Çakra • Korku ve Suçluluktan Arınma',
      desc: 'Kök çakrayı temizler, bilinçaltı savunma engellerini kaldırır ve yaşama güvenle köklenmeyi sağlar.',
      intent: 'Tüm eski korkularımı ve suçluluk duygularımı sevgiyle serbest bırakıyorum. Evrende tamamen güvendeyim.',
      color: '#FF3B30',
    },
  },
  {
    shortLabel: '2. Sakral',
    fallback: {
      id: '2',
      hz: 417,
      name: '2. Sakral Çakra • Değişimi Kolaylaştırma',
      desc: 'Sakral çakrayı arındırır, geçmişin duygusal travma izlerini ve durgun negatif enerjiyi çözer.',
      intent: 'Geçmişin yüklerinden özgürleşiyorum. Hayatımdaki yaratıcı değişimleri sevgiyle kabul ediyorum.',
      color: '#FF9500',
    },
  },
  {
    shortLabel: '3. Solar',
    fallback: {
      id: '3',
      hz: 528,
      name: '3. Solar Pleksus • DNA Onarımı ve Mucize',
      desc: 'Solar pleksus merkezini dengeler, hücresel yaşam enerjisini ve içsel öz-değer frekansını yükseltir.',
      intent: 'Hücrelerim evrenin sevgi frekansıyla yenileniyor. Kendi içimdeki mucizevi şifa gücüne uyanıyorum.',
      color: '#FFCC00',
    },
  },
  {
    shortLabel: '4. Kalp',
    fallback: {
      id: '4',
      hz: 639,
      name: '4. Kalp Çakrası • İlişkiler ve Gönül Bağı',
      desc: 'Kalp çakrasını açar, kırgınlıkları şifalandırır ve tüm varoluşla şefkatli uyum kurar.',
      intent: 'Kendimi ve tüm varoluşu şefkatle kucaklıyorum. İlişkilerim saf sevgi, uyum ve denge içinde akıyor.',
      color: '#34C759',
    },
  },
  {
    shortLabel: '5. Boğaz',
    fallback: {
      id: '5',
      hz: 741,
      name: '5. Boğaz Çakrası • Sezgi, İfade ve Arınma',
      desc: 'Boğaz çakrasını açar, zihinsel toksinleri ve yanılsamaları dağıtarak hakikati ifade etme gücü verir.',
      intent: 'Zihnimdeki tüm yanılsamalar çözülüyor. İçsel rehberliğimi net biçimde duyuyor ve ifade ediyorum.',
      color: '#32ADE6',
    },
  },
  {
    shortLabel: '6. 3. Göz',
    fallback: {
      id: '6',
      hz: 852,
      name: '6. Üçüncü Göz (Epifiz) • Kozmik İçgörü',
      desc: 'Üçüncü göz ve epifiz merkezini uyarır, durugörü/sezgi perdesini aralar ve üst benlikle bağ kurdurur.',
      intent: 'Yüksek bilincimle tam bir bütünlük içindeyim. Evrensel gerçeği kalbimin ve ruhumun gözüyle görebiliyorum.',
      color: '#6366F1',
    },
  },
  {
    shortLabel: '7. Taç',
    fallback: {
      id: '7',
      hz: 963,
      name: '7. Taç Çakra • İlahi Bütünlük & Saf Bilinç',
      desc: 'Taç çakrasını açar, ikilik (dualite) algısını aşarak evrensel birlik bilinciyle bütünleştirir.',
      intent: 'İlahi kaynakla aramdaki tüm perdeler kalktı; sonsuz ışık ve birlik bilincindeyim.',
      color: '#AF52DE',
    },
  },
];

function parseCustomTimerSeconds(raw: string): number {
  const str = raw.replace(',', '.').trim();
  if (!str) return 0;
  if (str.includes('.')) {
    const parts = str.split('.');
    const m = parseInt(parts[0], 10) || 0;
    const s = parseInt(parts[1], 10) || 0;
    return m * 60 + s;
  }
  return (parseInt(str, 10) || 0) * 60;
}

export default function MeditationScreen() {
  const { data: medData } = useContent<MeditationApiData>('/api/content/meditation?v=3');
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
  const [openInfoId, setOpenInfoId] = useState<string | null>(null);
  const [activeFreq, setActiveFreq] = useState<FreqItem | 'CUSTOM' | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [customHz, setCustomHz] = useState<number>(432);

  const [selectedDuration, setSelectedDuration] = useState<number | null>(null);
  const [timeRemaining, setTimeRemaining] = useState<number>(0);
  const [customTimerStr, setCustomTimerStr] = useState('');

  // Kökten Taç'a 7 Çakra Otomatik Akış Durumu
  const [isChakraJourney, setIsChakraJourney] = useState(false);
  const [chakraJourneyIndex, setChakraJourneyIndex] = useState(0);
  const [journeyPerChakraSecs, setJourneyPerChakraSecs] = useState(300);
  const stepEndTimeRef = useRef<number>(0);

  const sevenChakraSteps = useMemo(
    () =>
      SEVEN_CHAKRA_BLUEPRINTS.map((bp) => ({
        shortLabel: bp.shortLabel,
        freq:
          CHAKRA_FREQUENCIES.find((f) => Math.abs(f.hz - bp.fallback.hz) < 0.5) ?? bp.fallback,
      })),
    [CHAKRA_FREQUENCIES]
  );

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

  // Yapay efektsiz, %100 saf matematiksel frekans üretici (35 Hz altında stereo kulaklık binaural)
  const startAudio = useCallback((baseHz: number) => {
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

    const prev = activeNodesRef.current;
    if (prev.master) {
      try {
        prev.master.gain.cancelScheduledValues(ctx.currentTime);
        prev.master.gain.setValueAtTime(prev.master.gain.value, ctx.currentTime);
        prev.master.gain.linearRampToValueAtTime(0.0001, ctx.currentTime + 0.14);
      } catch {
        // ignore
      }
    }
    const prevOscs = prev.oscs;
    const prevGains = prev.gains;
    setTimeout(() => {
      prevOscs.forEach((o) => {
        try {
          o.stop();
          o.disconnect();
        } catch {
          // ignore
        }
      });
      prevGains.forEach((g) => {
        try {
          g.disconnect();
        } catch {
          // ignore
        }
      });
    }, 155);

    const oscs: OscillatorNode[] = [];
    const gains: GainNode[] = [];

    const master = ctx.createGain();
    master.gain.setValueAtTime(0.0001, ctx.currentTime);
    master.connect(ctx.destination);
    gains.push(master);

    if (baseHz <= 35) {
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

      master.gain.linearRampToValueAtTime(0.42, ctx.currentTime + 0.12);
    } else {
      const safeHz = Math.min(4000, Math.max(20, baseHz));
      const peakGain = safeHz > 680 ? 0.28 : 0.42;

      const mainOsc = ctx.createOscillator();
      mainOsc.type = 'sine';
      mainOsc.frequency.setValueAtTime(safeHz, ctx.currentTime);
      mainOsc.connect(master);
      mainOsc.start();
      oscs.push(mainOsc);

      master.gain.linearRampToValueAtTime(peakGain, ctx.currentTime + 0.12);
    }

    activeNodesRef.current = { oscs, gains, master };
  }, []);

  useEffect(() => {
    return () => {
      stopAudio();
      if (audioCtxRef.current) {
        void audioCtxRef.current.close();
      }
    };
  }, [stopAudio]);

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

  useEffect(() => {
    if (!isPlaying || selectedDuration === null) return;
    if (stepEndTimeRef.current <= Date.now()) {
      const initSecs = timeRemaining > 0 ? timeRemaining : Math.max(1, Math.round(selectedDuration * 60));
      stepEndTimeRef.current = Date.now() + initSecs * 1000;
    }

    const interval = setInterval(() => {
      const now = Date.now();
      const remainingMs = stepEndTimeRef.current - now;

      if (remainingMs <= 0) {
        if (isChakraJourney) {
          const perStepMs = Math.max(1000, journeyPerChakraSecs * 1000);
          const stepsAdvanced = 1 + Math.floor(-remainingMs / perStepMs);
          const nextIdx = chakraJourneyIndex + stepsAdvanced;

          if (nextIdx < sevenChakraSteps.length) {
            const nextStep = sevenChakraSteps[nextIdx];
            stepEndTimeRef.current += stepsAdvanced * perStepMs;
            const nextRemainingSecs = Math.max(1, Math.ceil((stepEndTimeRef.current - now) / 1000));
            setChakraJourneyIndex(nextIdx);
            setActiveFreq(nextStep.freq);
            setCustomHz(nextStep.freq.hz);
            setTimeRemaining(nextRemainingSecs);
            startAudio(nextStep.freq.hz);
          } else {
            stepEndTimeRef.current = 0;
            stopAudio();
            setIsPlaying(false);
            setIsChakraJourney(false);
            setTimeRemaining(0);
          }
        } else {
          stepEndTimeRef.current = 0;
          stopAudio();
          setIsPlaying(false);
          setTimeRemaining(0);
        }
      } else {
        const secsLeft = Math.ceil(remainingMs / 1000);
        setTimeRemaining((prev) => (prev !== secsLeft ? secsLeft : prev));
      }
    }, 250);

    return () => clearInterval(interval);
  }, [
    isPlaying,
    selectedDuration,
    isChakraJourney,
    chakraJourneyIndex,
    journeyPerChakraSecs,
    sevenChakraSteps,
    timeRemaining,
    startAudio,
    stopAudio,
  ]);

  const matchedPreset = useMemo(() => {
    if (activeFreq && activeFreq !== 'CUSTOM') return activeFreq;
    return (
      allPresets.find((f) => Math.abs(f.hz - customHz) < 0.05) ??
      (Math.abs(customHz - 432) < 0.05 ? DEFAULT_432_INFO : null)
    );
  }, [activeFreq, allPresets, customHz]);

  const currentGuidance = useMemo(
    () => getNaturalSourceAndDigitalGuidance(customHz),
    [customHz]
  );

  const startChakraJourney = (startIndex = 0) => {
    const typedSecs = parseCustomTimerSeconds(customTimerStr);
    let perChakraSecs = 300; // Süresiz (∞) seçiliyse varsayılan 5 dk
    if (typedSecs > 0) {
      perChakraSecs = typedSecs;
      setSelectedDuration(typedSecs / 60);
    } else if (selectedDuration !== null && selectedDuration > 0) {
      perChakraSecs = Math.max(1, Math.round(selectedDuration * 60));
    } else {
      perChakraSecs = 300;
      setSelectedDuration(5);
    }

    const safeIndex = Math.max(0, Math.min(sevenChakraSteps.length - 1, startIndex));
    const firstStep = sevenChakraSteps[safeIndex];
    setJourneyPerChakraSecs(perChakraSecs);
    setChakraJourneyIndex(safeIndex);
    setIsChakraJourney(true);
    setActiveFreq(firstStep.freq);
    setCustomHz(firstStep.freq.hz);
    setTimeRemaining(perChakraSecs);
    stepEndTimeRef.current = Date.now() + perChakraSecs * 1000;
    startAudio(firstStep.freq.hz);
    setIsPlaying(true);
  };

  const stopChakraJourney = () => {
    stepEndTimeRef.current = 0;
    stopAudio();
    setIsPlaying(false);
    setIsChakraJourney(false);
    setTimeRemaining(0);
  };

  const togglePlay = () => {
    if (isPlaying) {
      stepEndTimeRef.current = 0;
      stopAudio();
      setIsPlaying(false);
      if (isChakraJourney) {
        setIsChakraJourney(false);
      }
    } else {
      if (!activeFreq) {
        setActiveFreq(matchedPreset ?? 'CUSTOM');
      }
      if (selectedDuration !== null) {
        const secs = timeRemaining > 0 ? timeRemaining : Math.max(1, Math.round(selectedDuration * 60));
        setTimeRemaining(secs);
        stepEndTimeRef.current = Date.now() + secs * 1000;
      }
      startAudio(customHz);
      setIsPlaying(true);
    }
  };

  const togglePresetPlay = (freq: FreqItem, autoFifteenMin = false) => {
    const isSameActive = !isChakraJourney && activeFreq !== 'CUSTOM' && activeFreq?.id === freq.id && isPlaying;
    if (isSameActive) {
      stepEndTimeRef.current = 0;
      stopAudio();
      setIsPlaying(false);
      return;
    }

    setIsChakraJourney(false);
    setActiveFreq(freq);
    setCustomHz(freq.hz);

    if (autoFifteenMin) {
      setSelectedDuration(15);
      setTimeRemaining(15 * 60);
      stepEndTimeRef.current = Date.now() + 15 * 60 * 1000;
      setCustomTimerStr('');
    } else if (selectedDuration !== null) {
      const secs = Math.max(1, Math.round(selectedDuration * 60));
      setTimeRemaining(secs);
      stepEndTimeRef.current = Date.now() + secs * 1000;
    }

    startAudio(freq.hz);
    setIsPlaying(true);
  };

  const handleSliderChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = Number(e.target.value);
    setIsChakraJourney(false);
    setCustomHz(val);
    setActiveFreq('CUSTOM');
    if (isPlaying) {
      startAudio(val);
    }
  };

  const adjustCustomHz = (amount: number) => {
    const base = Math.round(customHz * 100) / 100;
    const newHz = Math.max(1, Math.min(2000, Math.round((base + amount) * 100) / 100));
    setIsChakraJourney(false);
    setCustomHz(newHz);
    setActiveFreq('CUSTOM');
    if (isPlaying) {
      startAudio(newHz);
    }
  };

  const handleDurationChange = (val: number | null) => {
    setSelectedDuration(val);
    if (val === null) {
      stepEndTimeRef.current = 0;
      setTimeRemaining(0);
      if (isChakraJourney) {
        setIsChakraJourney(false);
      }
    } else {
      const secs = Math.max(1, Math.round(val * 60));
      setTimeRemaining(secs);
      stepEndTimeRef.current = Date.now() + secs * 1000;
      if (isChakraJourney) {
        setJourneyPerChakraSecs(secs);
      }
    }
  };

  const applyCustomTimer = () => {
    const totalSecs = parseCustomTimerSeconds(customTimerStr);
    if (totalSecs > 0) {
      setSelectedDuration(totalSecs / 60);
      setTimeRemaining(totalSecs);
      stepEndTimeRef.current = Date.now() + totalSecs * 1000;
      if (isChakraJourney) {
        setJourneyPerChakraSecs(totalSecs);
      }
    }
  };

  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m}:${s < 10 ? '0' : ''}${s}`;
  };

  const renderFrequencyCard = (freq: FreqItem, autoFifteenMin = false) => {
    const isActive = activeFreq !== 'CUSTOM' && activeFreq?.id === freq.id;
    const isInfoOpen = openInfoId === freq.id;
    const cardGuidance = getNaturalSourceAndDigitalGuidance(freq.hz);

    return (
      <div
        key={freq.id}
        className={`group relative flex flex-col px-3.5 py-2.5 rounded-xl border overflow-hidden transition-all duration-200 ${
          isActive
            ? 'bg-white/[0.06] border-transparent'
            : 'bg-black/45 border-white/10 hover:border-white/25'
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

        {/* Kompakt Tek Satır Başlık: Sol Oynat + Başlık | Sağ "Detay ▾" */}
        <div className="flex items-center justify-between gap-2 z-10">
          <button
            type="button"
            onClick={() => togglePresetPlay(freq, autoFifteenMin)}
            className="flex items-center flex-1 min-w-0 text-left cursor-pointer py-0.5"
          >
            <div
              className="w-10 h-10 rounded-full border-2 flex items-center justify-center shrink-0 mr-3 transition-colors"
              style={{
                borderColor: freq.color,
                backgroundColor: isActive ? `${freq.color}22` : 'transparent',
              }}
            >
              {isActive && isPlaying ? (
                <Square size={14} color={freq.color} />
              ) : (
                <Play size={17} color={freq.color} className="ml-0.5" />
              )}
            </div>

            <div className="flex flex-wrap items-baseline gap-x-1.5 min-w-0">
              <span className="text-base font-extrabold tabular-nums shrink-0" style={{ color: freq.color }}>
                {formatHz(freq.hz)} Hz
              </span>
              <span className="text-sm font-bold text-white truncate">— {freq.name}</span>
            </div>
          </button>

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setOpenInfoId((prev) => (prev === freq.id ? null : freq.id));
            }}
            className={`shrink-0 inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border text-[11px] font-bold transition cursor-pointer ${
              isInfoOpen
                ? 'bg-white/15 border-white/30 text-white'
                : 'bg-white/[0.04] border-white/10 text-white/70 hover:text-white hover:bg-white/10'
            }`}
          >
            <span>{isInfoOpen ? 'Kapat' : 'Açıklama'}</span>
            {isInfoOpen ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
          </button>
        </div>

        {/* Yalnızca "Açıklama" Tıklanınca Açılan Detay Bölmesi */}
        {isInfoOpen && (
          <div className="mt-2.5 pt-2.5 border-t border-white/10 z-10 space-y-2 text-xs leading-relaxed">
            <div>
              <span
                className={`inline-block text-[10.5px] font-bold px-2.5 py-0.5 rounded-full border ${cardGuidance.badgeClass}`}
              >
                {cardGuidance.badge}
              </span>
            </div>

            <p className="text-white/85">{freq.desc}</p>

            <div
              className="p-2.5 rounded-lg border bg-black/55"
              style={{ borderColor: `${freq.color}40` }}
            >
              <span
                className="text-[10px] font-bold uppercase tracking-widest block mb-0.5"
                style={{ color: freq.color }}
              >
                Odak Niyeti:
              </span>
              <span className="text-xs text-gray-200 italic">&ldquo;{freq.intent}&rdquo;</span>
            </div>

            <div className="p-2.5 rounded-lg border border-white/10 bg-white/[0.03] text-[11.5px] text-white/75 space-y-1">
              <div>
                <strong className="text-emerald-300">🌿 Doğal / Fiziksel Kaynağı:</strong>{' '}
                {cardGuidance.naturalSource}
              </div>
              <div>
                <strong className="text-amber-200">Dijital Dinleme Bilgisi:</strong>{' '}
                {cardGuidance.digitalStatus}
              </div>
              <div>
                <strong className="text-cyan-200">Titreşim Notu:</strong>{' '}
                {cardGuidance.vibrationNote}
              </div>
            </div>
          </div>
        )}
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
            Saf matematiksel referans frekansları ve dijitalin ötesindeki gerçek doğal/akustik kaynak rehberi.
          </p>
        </div>

        {/* Tıklanınca Açılır Dijital Sınırlar, Doğal Kaynaklar & Titreşim Seviyesi Rehberi */}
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
                  <span>Dijital Sesin Sınırı, Doğal Kaynaklar &amp; Titreşim Rehberi</span>
                  <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-amber-400/20 text-amber-200 border border-amber-400/30">
                    {guideOpen ? 'Kapat' : 'Tıkla & Oku'}
                  </span>
                </div>
                <p className="text-xs text-amber-100/65 mt-0.5">
                  Hangi frekans telefondan dinlenir, hangisi doğadan, kendi sesinizden veya akustik çalgıdan alınır?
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
                <h3 className="font-extrabold text-emerald-300 flex items-center gap-1.5">
                  <Leaf size={15} /> 1. Dijitalde Tam Üretilemeyen Frekanslar &amp; Doğal Kaynakları
                </h3>
                <p>
                  • <strong className="text-emerald-200">7.83 Hz Schumann &amp; 1–35 Hz Alanı:</strong> Dünya&apos;nın elektromanyetik kalp atışıdır; hiçbir hoparlör bunu tekil ses olarak üretemez (telefonda yalnız sağ-sol kulaklıkla beyinde fark frekansı olarak simüle edilir). <strong>Gerçek kaynağı çıplak ayakla toprağa, çimene veya deniz suyuna basmaktır.</strong>
                </p>
                <p>
                  • <strong className="text-amber-200">110 Hz – 190 Hz (128 Hz Kemik/Vagus, 136.1 Hz OM, 111 Hz Tapınak &amp; Alt Organlar):</strong> Telefon hoparlörü iskelete mekanik kemik iletimi yapamaz (dijitalde kulaklık takılmalıdır). <strong>Gerçek fiziksel kaynağı; kendi ses tellerinizle göğüs kafesini titreterek derin &ldquo;HÛ / OM / MMMM&rdquo; tonlamak, vücuda değdirilen metal diyapazon çatalı, bendir davulu ve gerçek dövme Tibet çanağıdır.</strong>
                </p>
                <p>
                  • <strong className="text-cyan-200">200 Hz – 963 Hz (432 Hz, Çakralar ve Orta/Üst Organlar):</strong> Telefon hoparlöründen <strong>saf matematiksel akort referansı</strong> olarak doğru üretilir. Canlı karşılığı kamış ney, 432 Hz akortlu ud/tambur, kristal/bronz çanaklar ve akan kaynak suyudur.
                </p>
              </div>

              <div className="p-3.5 rounded-xl bg-white/[0.04] border border-white/10 space-y-1.5">
                <h3 className="font-extrabold text-amber-300 flex items-center gap-1.5">
                  <Sparkles size={15} /> 2. Hangi Titreşim Bandını Kimler Seçmeli?
                </h3>
                <p>
                  • <strong className="text-white">Düşük / Topraklayıcı Band (110–396 Hz):</strong> Stres, kaygı, aşırı düşünme ve bedensel gerginlikte her seviye için en güvenli başlangıç alanıdır.
                </p>
                <p>
                  • <strong className="text-white">Orta / Kalp &amp; Organ Bandı (417–639 Hz ve 432 Hz):</strong> Duygusal denge, kalp koheransı ve iç organ şifası için tüm seviyelere uygundur.
                </p>
                <p>
                  • <strong className="text-violet-200">Yüksek / Epifiz &amp; Taç Bandı (741–963 Hz):</strong> Üst merkezleri uyarır. Yüksek seste uzun dinlemek baş basıncı veya topraklanamama yapabilir; kısık seste (%30) dinleyin ve bitişte 2 dk <strong>432 Hz</strong> veya toprak temasıyla dengeleyin.
                </p>
              </div>

              <div className="p-3 rounded-xl bg-red-500/10 border border-red-400/35 flex items-start gap-2.5 text-xs text-red-100/90">
                <AlertTriangle className="text-red-300 shrink-0 mt-0.5" size={16} />
                <div>
                  <strong className="text-red-200">Sağlık &amp; Güvenlik Uyarısı:</strong> Frekans çalışmaları tıbbi tedavinin yerine geçmez. Epilepsi, kalp pili veya şiddetli kulak çınlaması (tinnitus) olanlar Binaural ve yüksek tiz frekansları hekim onayı olmadan dinlememelidir. Araç kullanırken göz kapatan/trans frekansları dinlemeyin.
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Sadeleştirilmiş Saf Frekans Üretici Paneli */}
        <div className="bg-black/50 backdrop-blur-md border border-mystic-primary/35 rounded-2xl p-6 flex flex-col items-center shadow-lg">
          <h2 className="text-mystic-text-muted uppercase tracking-widest text-xs font-bold mb-2">
            Saf Frekans Üretici
          </h2>

          <div className="flex items-baseline mb-3">
            <span className="text-5xl sm:text-6xl font-bold text-white tabular-nums">
              {formatHz(customHz)}
            </span>
            <span className="text-2xl font-bold text-mystic-primary ml-2">Hz</span>
          </div>

          {/* Tıklanınca Açılır Kompakt Frekans Anlamı & Doğal Kaynak Rozeti */}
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
                    Özel Frekans ({formatHz(customHz)} Hz)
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
              <div className="px-3.5 pb-3.5 pt-2.5 border-t border-white/10 text-[11.5px] text-white/75 leading-relaxed space-y-1.5">
                {matchedPreset && (
                  <p>
                    <strong className="text-white">Anlamı:</strong> {matchedPreset.desc}
                  </p>
                )}
                <p>
                  <strong className="text-amber-200">Dijital Kapasite:</strong>{' '}
                  {currentGuidance.digitalStatus}
                </p>
                <p>
                  <strong className="text-emerald-300">🌿 Doğal / Fiziksel Kaynağı:</strong>{' '}
                  {currentGuidance.naturalSource}
                </p>
                <p>
                  <strong className="text-cyan-200">Titreşim Notu:</strong>{' '}
                  {currentGuidance.vibrationNote}
                </p>
              </div>
            )}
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
              { label: '3 Dk', value: 3 },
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
              {isChakraJourney
                ? `AKTİF ÇAKRA KALAN: ${formatTime(timeRemaining)}  •  TOPLAM KALAN: ${formatTime(
                    timeRemaining + (sevenChakraSteps.length - 1 - chakraJourneyIndex) * journeyPerChakraSecs
                  )}`
                : `KALAN SÜRE: ${formatTime(timeRemaining)}`}
            </div>
          )}
        </div>

        {/* Kökten Taç'a 7 Çakra Otomatik Sıralı Akış Paneli */}
        {(() => {
          const previewTypedSecs = parseCustomTimerSeconds(customTimerStr);
          const effectivePerChakraSecs = isChakraJourney
            ? journeyPerChakraSecs
            : previewTypedSecs > 0
            ? previewTypedSecs
            : selectedDuration !== null && selectedDuration > 0
            ? Math.max(1, Math.round(selectedDuration * 60))
            : 300;
          const totalFlowSecs = effectivePerChakraSecs * 7;
          const activeStep = sevenChakraSteps[chakraJourneyIndex];

          return (
            <div
              className={`rounded-2xl border p-5 backdrop-blur-md transition-all shadow-lg ${
                isChakraJourney && isPlaying
                  ? 'bg-gradient-to-br from-purple-950/45 via-black/75 to-amber-950/35 border-mystic-primary/70'
                  : 'bg-gradient-to-br from-purple-950/25 via-black/55 to-black/70 border-purple-400/35'
              }`}
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-xs font-extrabold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-mystic-primary/20 text-mystic-primary border border-mystic-primary/40">
                      7 Katman Otomatik Yükseliş
                    </span>
                    {isChakraJourney && isPlaying && (
                      <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-400/40">
                        Adım {chakraJourneyIndex + 1}/7 • {activeStep.shortLabel} ({activeStep.freq.hz} Hz)
                      </span>
                    )}
                  </div>
                  <h3 className="text-white font-extrabold text-base sm:text-lg">
                    Kökten Taç&apos;a 7 Çakra Otomatik Akış (396 Hz → 963 Hz)
                  </h3>
                  <p className="text-xs text-white/70 leading-relaxed">
                    Yukarıdaki <strong className="text-mystic-primary">Dinleme Süresi</strong> alanında seçtiğiniz süre kadar Kök Çakra&apos;dan başlayıp Taç Çakra&apos;ya kadar sırayla hiç dokunmadan ilerler.{' '}
                    <span className="text-amber-200 font-semibold">
                      (Çakra Başına: {formatTime(effectivePerChakraSecs)} dk • Toplam 7 Çakra: {formatTime(totalFlowSecs)} dk
                      {selectedDuration === null && !previewTypedSecs && !isChakraJourney ? ' — Süre seçilmezse varsayılan 5 dk uygulanır' : ''})
                    </span>
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    if (isChakraJourney && isPlaying) {
                      stopChakraJourney();
                    } else {
                      startChakraJourney(0);
                    }
                  }}
                  className={`shrink-0 inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl font-extrabold text-sm transition shadow-lg cursor-pointer ${
                    isChakraJourney && isPlaying
                      ? 'bg-red-500 hover:bg-red-600 text-black shadow-red-500/30'
                      : 'bg-mystic-primary hover:brightness-110 text-black shadow-mystic-primary/30'
                  }`}
                >
                  {isChakraJourney && isPlaying ? (
                    <>
                      <Square size={16} className="text-black" />
                      <span>Akışı Durdur</span>
                    </>
                  ) : (
                    <>
                      <Play size={17} className="text-black" />
                      <span>Kökten Taç&apos;a Başlat</span>
                    </>
                  )}
                </button>
              </div>

              {/* 7 Çakra Sıralı Adım Şeridi */}
              <div className="grid grid-cols-7 gap-1.5 mt-4">
                {sevenChakraSteps.map((step, idx) => {
                  const isStepCurrent = isChakraJourney && isPlaying && idx === chakraJourneyIndex;
                  const isStepDone = isChakraJourney && isPlaying && idx < chakraJourneyIndex;
                  return (
                    <button
                      key={step.freq.hz}
                      type="button"
                      onClick={() => startChakraJourney(idx)}
                      title={`${step.freq.name} (${step.freq.hz} Hz) adımından başlat`}
                      className={`flex flex-col items-center justify-center py-2 px-1 rounded-lg border text-center transition cursor-pointer ${
                        isStepCurrent
                          ? 'bg-white/15 scale-[1.03]'
                          : isStepDone
                          ? 'bg-white/[0.06] opacity-80'
                          : 'bg-black/45 border-white/10 hover:border-white/25'
                      }`}
                      style={{
                        borderColor: isStepCurrent || isStepDone ? step.freq.color : undefined,
                        boxShadow: isStepCurrent ? `0 0 12px ${step.freq.color}55` : undefined,
                      }}
                    >
                      <span
                        className="w-2.5 h-2.5 rounded-full mb-1"
                        style={{ backgroundColor: step.freq.color }}
                      />
                      <span className="text-[10px] font-extrabold text-white leading-tight truncate w-full">
                        {isStepDone ? '✓ ' : ''}
                        {step.shortLabel}
                      </span>
                      <span
                        className="text-[9.5px] font-bold tabular-nums"
                        style={{ color: step.freq.color }}
                      >
                        {step.freq.hz}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          );
        })()}

        {/* 1. Kadim & Evrensel Anahtar Frekanslar */}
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

"use client";

import React, { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import {
  ArrowLeft,
  Play,
  Pause,
  RotateCcw,
  Volume2,
  VolumeX,
  Zap,
  BookOpen,
  ChevronDown,
  ChevronUp,
  AlertTriangle,
  ShieldAlert,
} from 'lucide-react';

type PinealPhase = 'IDLE' | 'SACRAL_IN' | 'TRIPLE_LOCK' | 'CROWN_RELEASE';

export default function PinealCrystalPumpPage() {
  const router = useRouter();
  const [guideOpen, setGuideOpen] = useState(false);
  const [isActive, setIsActive] = useState(false);
  const [phase, setPhase] = useState<PinealPhase>('IDLE');
  const [lockSeconds, setLockSeconds] = useState<10 | 15 | 20>(10);
  const [progress, setProgress] = useState(0);
  const [timeLeft, setTimeLeft] = useState(0);
  const [cycles, setCycles] = useState(0);
  const [soundEnabled, setSoundEnabled] = useState(true);

  const activeRef = useRef(isActive);
  const lockSecRef = useRef(lockSeconds);
  const soundRef = useRef(soundEnabled);
  const audioCtxRef = useRef<AudioContext | null>(null);

  useEffect(() => {
    activeRef.current = isActive;
    lockSecRef.current = lockSeconds;
    soundRef.current = soundEnabled;
  }, [isActive, lockSeconds, soundEnabled]);

  const playChime = (freq: number, dur = 0.45) => {
    if (!soundRef.current || typeof window === 'undefined') return;
    try {
      const Ctx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!Ctx) return;
      if (!audioCtxRef.current) audioCtxRef.current = new Ctx();
      const ctx = audioCtxRef.current;
      if (ctx.state === 'suspended') void ctx.resume();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, ctx.currentTime);
      gain.gain.setValueAtTime(0.09, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + dur);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + dur);
    } catch {
      // ignore
    }
  };

  useEffect(() => {
    if (!isActive) {
      setPhase('IDLE');
      setProgress(0);
      setTimeLeft(0);
      return;
    }

    const IN_MS = 5000;
    const OUT_MS = 7000;

    let currentPhase: PinealPhase = 'SACRAL_IN';
    let start = Date.now();
    let dur = IN_MS;
    let rafId = 0;

    setPhase('SACRAL_IN');
    playChime(432);

    const tick = () => {
      if (!activeRef.current) return;
      const now = Date.now();
      const elapsed = now - start;
      const p = Math.min(1, elapsed / dur);

      if (elapsed >= dur) {
        start = now;
        if (currentPhase === 'SACRAL_IN') {
          currentPhase = 'TRIPLE_LOCK';
          dur = lockSecRef.current * 1000;
          setPhase('TRIPLE_LOCK');
          playChime(852, 0.55);
        } else if (currentPhase === 'TRIPLE_LOCK') {
          currentPhase = 'CROWN_RELEASE';
          dur = OUT_MS;
          setPhase('CROWN_RELEASE');
          playChime(963, 0.6);
        } else {
          currentPhase = 'SACRAL_IN';
          dur = IN_MS;
          setPhase('SACRAL_IN');
          setCycles((c) => c + 1);
          playChime(432);
        }
        setProgress(0);
      } else {
        setProgress(p);
        setTimeLeft(Math.max(1, Math.ceil((dur - elapsed) / 1000)));
      }
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [isActive]);

  const instruction = (() => {
    switch (phase) {
      case 'IDLE':
        return 'Üçlü Kilit (Maha Bandha) Epifiz Aktivasyonunu Başlatın';
      case 'SACRAL_IN':
        return '1. Derin Nefes Al (5 sn) • Omurga Sıvısını Kuyruk Sokumundan Hazırla';
      case 'TRIPLE_LOCK':
        return '2. Üçlü Kilit Tutuşu (Kök + Karın + Boğaz) • Akımı Epifiz Kristaline Yükselt';
      case 'CROWN_RELEASE':
        return '3. Kilitleri Çöz & Burundan Ver (7 sn) • İndigo-Altın Işık Beyin Kubbesine Yayılıyor';
    }
  })();

  const fluidY =
    phase === 'SACRAL_IN'
      ? 230 - progress * 55
      : phase === 'TRIPLE_LOCK'
      ? 175 - progress * 125
      : phase === 'CROWN_RELEASE'
      ? 50
      : 230;

  return (
    <div className="min-h-screen pt-24 pb-24 px-6 relative bg-transparent selection:bg-violet-400 selection:text-black">
      <div className="fixed inset-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-violet-950/40 via-black to-black -z-60" />

      <div className="max-w-4xl mx-auto relative">
        <div className="flex justify-between items-center mb-10">
          <button
            onClick={() => router.push('/breathwork')}
            className="flex items-center text-white/60 hover:text-violet-400 transition-colors cursor-pointer"
          >
            <ArrowLeft size={20} className="mr-2" /> Nefes Çalışmalarına Dön
          </button>

          <button
            onClick={() => setSoundEnabled((s) => !s)}
            className="text-white/60 hover:text-white p-3 bg-white/5 rounded-full backdrop-blur-md cursor-pointer"
          >
            {soundEnabled ? <Volume2 size={20} /> : <VolumeX size={20} />}
          </button>
        </div>

        <div className="text-center mb-7">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-violet-500/15 border border-violet-500/35 text-violet-300 text-xs font-bold uppercase tracking-wider mb-3">
            <Zap size={13} /> Usta Seviyesi • Kriya &amp; Kundalini Maha Bandha Simyası
          </span>
          <h1 className="text-3xl md:text-5xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-violet-300 via-fuchsia-200 to-amber-200 py-2 mb-3 tracking-wider uppercase">
            Epifiz Kristal Pompa
          </h1>
          <p className="text-violet-100/65 max-w-2xl mx-auto text-sm md:text-base leading-relaxed">
            Üçlü Enerji Kilidi (<em>Mula • Uddiyana • Jalandhara Bandha</em>) ile beyin-omurilik sıvısı dalgasını omurgadan yukarı yönlendirerek Epifiz bezindeki piezoelektrik kalsit kristallerini uyandırın.
          </p>
        </div>

        {/* Tıklanınca Açılır Uygulama Protokolü */}
        <div className="mb-6 rounded-2xl border border-violet-400/35 bg-gradient-to-br from-violet-950/40 via-black/75 to-indigo-950/25 backdrop-blur-xl overflow-hidden">
          <button
            type="button"
            onClick={() => setGuideOpen((o) => !o)}
            className="w-full flex items-center justify-between gap-3 px-5 py-4 text-left hover:bg-white/5 transition-colors cursor-pointer"
          >
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-xl bg-violet-400/15 border border-violet-400/35 text-violet-300 shrink-0">
                <BookOpen size={20} />
              </div>
              <div>
                <div className="text-sm md:text-base font-extrabold text-white flex flex-wrap items-center gap-2">
                  <span>Epifiz Kristal Pompa (Maha Bandha) Uygulama Protokolü</span>
                  <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-violet-400/20 text-violet-200 border border-violet-400/30">
                    {guideOpen ? 'Kapat' : 'Tıkla & Oku'}
                  </span>
                </div>
                <p className="text-xs text-violet-100/65 mt-0.5">
                  Piezoelektrik kalsit kristalleri, 3 Bandha kilidinin sırası ve güvenli çözülüş kuralı
                </p>
              </div>
            </div>
            <div className="text-violet-300 shrink-0">
              {guideOpen ? <ChevronUp size={22} /> : <ChevronDown size={22} />}
            </div>
          </button>

          {guideOpen && (
            <div className="px-5 pb-6 pt-3 border-t border-white/10 space-y-3.5 text-xs md:text-sm text-white/80 leading-relaxed">
              <div className="p-3.5 rounded-xl bg-white/[0.04] border border-white/10">
                <h3 className="font-extrabold text-violet-300 mb-1">1. Bilimsel &amp; Kadim Mekanizma Nedir?</h3>
                <p>
                  Beynin tam geometrik merkezindeki Epifiz bezi (6. ve 7. Çakra kapısı), mikroskobik <strong className="text-white">kalsit mikro-kristaller</strong> içerir. Kadim Kriya ve Kundalini Yoga&apos;daki <em>Sushumna Pompası (Büyük Kilit)</em>, omurga sıvısında ritmik hidrostatik basınç oluşturarak bu kristallerde piezoelektrik alan ve içsel ışık (<em>Phosphene</em>) aktivasyonu tetikler.
                </p>
              </div>
              <div className="p-3.5 rounded-xl bg-white/[0.04] border border-white/10">
                <h3 className="font-extrabold text-violet-300 mb-1">2. Üçlü Kilit Sırası Nasıl Uygulanır?</h3>
                <ul className="list-disc pl-5 space-y-1.5">
                  <li><strong className="text-violet-200">1. Sakral Çekiş (5 sn • Burundan Derin Al):</strong> Omurga dimdik oturun. Burnunuzdan alt karnınıza doğru derin, sakin bir nefes alın.</li>
                  <li><strong className="text-violet-200">2. Üçlü Kilit (10 / 15 / 20 sn • Nefesi İçeride Tut):</strong> Aşağıdan yukarıya sırayla 3 nazik kilit uygulayın:
                    <br />• <strong>1. Kök Kilidi (Mula Bandha):</strong> Pelvik taban kaslarını yukarı çekin.
                    <br />• <strong>2. Karın Kilidi (Uddiyana):</strong> Alt göbeği omurgaya doğru hafifçe içeri-yukarı toplayın.
                    <br />• <strong>3. Boğaz Kilidi (Jalandhara Bandha):</strong> Çeneyi hafifçe göğüs çukuruna yaklaştırıp boyun arkasını düzleştirin (enerjinin yüze kaçmasını önleyip doğrudan epifize yönlendirir). Gözleriniz kapalıyken bakışınızı beynin tam ortasındaki mor-altın kristale odaklayın.</li>
                  <li><strong className="text-violet-200">3. Kilitleri Çöz &amp; Taç Yayılımı (7 sn • Burundan Ver):</strong> ÖNCE çenenizi kaldırın, sonra karın ve kök kilidini gevşetip burnunuzdan çok yumuşak nefes verin. (5–7 tur idealdir.)</li>
                </ul>
              </div>
              <div className="p-3 rounded-xl bg-red-500/10 border border-red-400/35 flex items-start gap-2.5 text-xs text-red-100/90">
                <AlertTriangle className="text-red-300 shrink-0 mt-0.5" size={16} />
                <div>
                  <strong className="text-red-200">Hayati Güvenlik Uyarısı:</strong> Ikınarak yüzünüze veya gözlerinize kan basıncı bindirmeyin; kilitler %40–50 zarif içsel kas tonusuyla yapılır. <strong>Yüksek tansiyon, kalp hastalığı, glokom (göz tansiyonu), kafa içi basınç sorunu, epilepsi veya hamilelik durumunda kesinlikle uygulanmamalıdır.</strong>
                </div>
              </div>
            </div>
          )}
        </div>

        <div className="bg-violet-950/25 border border-violet-500/30 p-4 rounded-2xl flex items-start gap-3.5 mb-6 backdrop-blur-md">
          <ShieldAlert className="text-violet-300 shrink-0 mt-0.5" size={20} />
          <div className="text-xs md:text-sm text-violet-100/85 leading-relaxed">
            <strong className="text-violet-300">Altın Kural:</strong> Nefes vermeden hemen önce mutlaka <strong>önce çenenizi kaldırıp kilitleri gevşetin</strong>, ardından burnunuzdan yumuşakça verin. Zorlanma hissederseniz 10 sn başlangıç süresinde kalın.
          </div>
        </div>

        {/* Lock Duration Selector */}
        <div className="flex items-center justify-center gap-3 mb-6">
          <span className="text-xs text-white/60 font-semibold uppercase tracking-wider">Üçlü Kilit Süresi:</span>
          {([10, 15, 20] as const).map((sec) => (
            <button
              key={sec}
              type="button"
              disabled={isActive}
              onClick={() => setLockSeconds(sec)}
              className={`px-4 py-1.5 rounded-full text-xs font-bold border transition-all cursor-pointer ${
                lockSeconds === sec
                  ? 'bg-violet-500 text-white border-violet-300 shadow-[0_0_15px_rgba(139,92,246,0.45)]'
                  : 'bg-white/5 text-white/70 border-white/10 hover:bg-white/10 disabled:opacity-40'
              }`}
            >
              {sec} sn
            </button>
          ))}
        </div>

        <div className="bg-black/65 backdrop-blur-2xl border border-violet-500/25 rounded-[2.5rem] p-6 sm:p-8 md:p-12 shadow-[0_0_90px_rgba(139,92,246,0.14)] flex flex-col items-center justify-center relative overflow-hidden min-h-[520px]">
          <div className="w-full flex flex-wrap items-center justify-between gap-2 text-xs font-bold mb-5 z-20">
            <span className="px-3.5 py-1.5 rounded-full bg-violet-500/20 border border-violet-400/40 text-violet-200">
              Aktivasyon Turu: {cycles} / 7
            </span>
            <span className="px-3.5 py-1.5 rounded-full bg-amber-500/15 border border-amber-400/35 text-amber-200">
              852 Hz &amp; 963 Hz Epifiz Rezonansı
            </span>
          </div>

          <div className="text-center mb-4 z-20">
            <h2 className="text-lg md:text-2xl font-extrabold text-white">{instruction}</h2>
            {isActive && (
              <div className="mt-3 flex flex-col items-center">
                <div className="text-4xl font-black text-violet-300 mb-2">{timeLeft} sn</div>
                <div className="w-56 h-2 bg-white/10 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-violet-500 via-fuchsia-400 to-amber-300 transition-all duration-75"
                    style={{ width: `${progress * 100}%` }}
                  />
                </div>
              </div>
            )}
          </div>

          {/* Sagittal Spine, 3 Bandhas & Pineal Crystal SVG */}
          <div className="my-3 relative">
            <svg width="270" height="280" viewBox="0 0 270 280" className="overflow-visible">
              {/* Pineal Piezoelectric Halo Rings */}
              <circle
                cx="135"
                cy="50"
                r={phase === 'CROWN_RELEASE' ? 46 : phase === 'TRIPLE_LOCK' ? 28 + progress * 16 : 22}
                fill="rgba(167,139,250,0.12)"
                stroke="#C4B5FD"
                strokeWidth="1.4"
                strokeDasharray="3 4"
              />
              {/* Head & Brain Dome */}
              <circle
                cx="135"
                cy="52"
                r="26"
                fill="rgba(255,255,255,0.04)"
                stroke="rgba(196,181,253,0.45)"
                strokeWidth="1.8"
              />

              {/* Sushumna Spinal Canal */}
              <line
                x1="135"
                y1="78"
                x2="135"
                y2="235"
                stroke="rgba(255,255,255,0.18)"
                strokeWidth="7"
                strokeLinecap="round"
              />
              {/* Rising CSF Light Column */}
              <line
                x1="135"
                y1="235"
                x2="135"
                y2={fluidY}
                stroke="#C084FC"
                strokeWidth="7"
                strokeLinecap="round"
              />

              {/* 3 Bandha Lock Indicators */}
              {/* 1. Mula Bandha (Root) */}
              <circle
                cx="135"
                cy="232"
                r="9"
                fill={phase === 'TRIPLE_LOCK' ? '#F43F5E' : 'rgba(244,63,94,0.3)'}
                stroke="#FDA4AF"
                strokeWidth="1.5"
              />
              <text x="154" y="236" fill="#FDA4AF" fontSize="9.5" fontWeight="700">
                1. Kök Kilidi (Mula)
              </text>

              {/* 2. Uddiyana Bandha (Core) */}
              <circle
                cx="135"
                cy="172"
                r="9"
                fill={phase === 'TRIPLE_LOCK' ? '#F59E0B' : 'rgba(245,158,11,0.3)'}
                stroke="#FDE68A"
                strokeWidth="1.5"
              />
              <text x="154" y="176" fill="#FDE68A" fontSize="9.5" fontWeight="700">
                2. Karın Kilidi (Uddiyana)
              </text>

              {/* 3. Jalandhara Bandha (Throat) */}
              <circle
                cx="135"
                cy="104"
                r="9"
                fill={phase === 'TRIPLE_LOCK' ? '#38BDF8' : 'rgba(56,189,248,0.3)'}
                stroke="#BAE6FD"
                strokeWidth="1.5"
              />
              <text x="154" y="108" fill="#BAE6FD" fontSize="9.5" fontWeight="700">
                3. Boğaz Kilidi (Jalandhara)
              </text>

              {/* Pineal Diamond Crystal at Center of Brain */}
              <polygon
                points="135,38 145,50 135,62 125,50"
                fill={
                  phase === 'CROWN_RELEASE' || (phase === 'TRIPLE_LOCK' && progress > 0.7)
                    ? '#FEF08A'
                    : '#A78BFA'
                }
                stroke="#FFFFFF"
                strokeWidth="1.5"
              />
            </svg>
          </div>

          <div className="flex items-center gap-5 mt-3 z-10">
            <button
              type="button"
              onClick={() => setIsActive((a) => !a)}
              className="p-5 bg-gradient-to-tr from-violet-600 to-amber-400 rounded-full flex items-center justify-center text-black hover:scale-110 transition-transform shadow-[0_0_30px_rgba(139,92,246,0.5)] cursor-pointer"
            >
              {isActive ? <Pause size={30} /> : <Play size={30} className="ml-1" />}
            </button>
            <button
              type="button"
              onClick={() => {
                setIsActive(false);
                setCycles(0);
              }}
              className="p-3.5 bg-white/10 hover:bg-white/20 rounded-full flex items-center justify-center text-white transition-colors cursor-pointer"
            >
              <RotateCcw size={22} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

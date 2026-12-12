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
  Eye,
  BookOpen,
  ChevronDown,
  ChevronUp,
  AlertTriangle,
  Sparkles,
} from 'lucide-react';

type OpticPhase = 'IDLE' | 'OPTIC_IN' | 'CRYSTAL_MERGE' | 'HEALING_RADIANCE';
type OpticMode = 'golden_flower' | 'laogong_palming';

export default function OpticChannelBreathPage() {
  const router = useRouter();
  const [guideOpen, setGuideOpen] = useState(false);
  const [mode, setMode] = useState<OpticMode>('golden_flower');
  const [isActive, setIsActive] = useState(false);
  const [phase, setPhase] = useState<OpticPhase>('IDLE');
  const [progress, setProgress] = useState(0);
  const [timeLeft, setTimeLeft] = useState(0);
  const [cycles, setCycles] = useState(0);
  const [soundEnabled, setSoundEnabled] = useState(true);

  const activeRef = useRef(isActive);
  const modeRef = useRef(mode);
  const soundRef = useRef(soundEnabled);
  const audioCtxRef = useRef<AudioContext | null>(null);

  useEffect(() => {
    activeRef.current = isActive;
    modeRef.current = mode;
    soundRef.current = soundEnabled;
  }, [isActive, mode, soundEnabled]);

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
      gain.gain.setValueAtTime(0.085, ctx.currentTime);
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
    const HOLD_MS = modeRef.current === 'golden_flower' ? 4000 : 3000;
    const OUT_MS = 7000;

    let currentPhase: OpticPhase = 'OPTIC_IN';
    let start = Date.now();
    let dur = IN_MS;
    let rafId = 0;

    setPhase('OPTIC_IN');
    playChime(639);

    const tick = () => {
      if (!activeRef.current) return;
      const now = Date.now();
      const elapsed = now - start;
      const p = Math.min(1, elapsed / dur);

      if (elapsed >= dur) {
        start = now;
        if (currentPhase === 'OPTIC_IN') {
          currentPhase = 'CRYSTAL_MERGE';
          dur = modeRef.current === 'golden_flower' ? 4000 : 3000;
          setPhase('CRYSTAL_MERGE');
          playChime(852, 0.55);
        } else if (currentPhase === 'CRYSTAL_MERGE') {
          currentPhase = 'HEALING_RADIANCE';
          dur = OUT_MS;
          setPhase('HEALING_RADIANCE');
          playChime(528, 0.6);
        } else {
          currentPhase = 'OPTIC_IN';
          dur = IN_MS;
          setPhase('OPTIC_IN');
          setCycles((c) => c + 1);
          playChime(639);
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
    if (phase === 'IDLE') {
      return mode === 'golden_flower'
        ? 'Altın Çiçek • Göz Kanalı & Kristal Saray Döngüsünü Başlatın'
        : 'Laogong Avuç İçi Isısı & Optik Sinir Şifa Döngüsünü Başlatın';
    }
    if (phase === 'OPTIC_IN') {
      return mode === 'golden_flower'
        ? '1. Nefes Al (5 sn) • Göz Pınarları & Optik Kanaldan Işığı İçe Çek'
        : '1. Nefes Al (5 sn) • Sıcak Avuç (Laogong) Pranasını Göz Küresine Çek';
    }
    if (phase === 'CRYSTAL_MERGE') {
      return mode === 'golden_flower'
        ? '2. Kristal Sarayda Birleştir (4 sn) • Optik Kiyazma, Hipofiz & Epifiz'
        : '2. Optik Sinirde Demle (3 sn) • Retina ve Göz Arkası Gevşiyor';
    }
    return mode === 'golden_flower'
      ? '3. Nefes Ver (7 sn) • Altın Işık Göz Sinirlerine Yayılıyor & Karnına Topraklan'
      : '3. Nefes Ver (7 sn) • Göz Yorgunluğu ve Hararet Burundan Çözülüyor';
  })();

  // Left & Right light photon positions along optic pathway:
  // Eye (102,72 / 198,72) -> Chiasm (150,134) -> Pineal Crystal Palace (150,180)
  const getPhotonPos = (side: 'left' | 'right') => {
    const startX = side === 'left' ? 102 : 198;
    const startY = 72;
    const chiasmX = 150;
    const chiasmY = 134;
    const pinealX = 150;
    const pinealY = 180;

    if (phase === 'OPTIC_IN') {
      if (progress < 0.62) {
        const t = progress / 0.62;
        return {
          x: startX + (chiasmX - startX) * t,
          y: startY + (chiasmY - startY) * t,
        };
      }
      const t = (progress - 0.62) / 0.38;
      return {
        x: chiasmX + (pinealX - chiasmX) * t,
        y: chiasmY + (pinealY - chiasmY) * t,
      };
    }

    if (phase === 'CRYSTAL_MERGE') {
      return { x: pinealX, y: pinealY };
    }

    if (phase === 'HEALING_RADIANCE') {
      const t = progress;
      return {
        x: pinealX + (startX - pinealX) * t,
        y: pinealY + (startY - pinealY) * t,
      };
    }

    return { x: startX, y: startY };
  };

  const leftOrb = getPhotonPos('left');
  const rightOrb = getPhotonPos('right');

  return (
    <div className="min-h-screen pt-24 pb-24 px-6 relative bg-transparent selection:bg-amber-300 selection:text-black">
      <div className="fixed inset-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-amber-950/35 via-indigo-950/25 to-black -z-60" />

      <div className="max-w-4xl mx-auto relative">
        <div className="flex justify-between items-center mb-10">
          <button
            onClick={() => router.push('/breathwork')}
            className="flex items-center text-white/60 hover:text-amber-300 transition-colors cursor-pointer"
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
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-500/15 border border-amber-400/35 text-amber-200 text-xs font-bold uppercase tracking-wider mb-3">
            <Eye size={13} /> Usta Seviyesi • Altın Çiçeğin Sırrı &amp; Netra Pranayama
          </span>
          <h1 className="text-3xl md:text-5xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-amber-200 via-yellow-300 to-cyan-200 py-2 mb-3 tracking-wider uppercase">
            Göz Kanalı Nefesi
          </h1>
          <p className="text-amber-100/70 max-w-2xl mx-auto text-sm md:text-base leading-relaxed">
            Taoist <em>Huiguang Fanzhao (Işığın Geriye Döndürülmesi)</em> simyası: Dış dünyaya sızan yaşam ışığını göz pınarları ve optik sinir kanallarından geriye, beynin merkezindeki <strong>Kristal Saray&apos;a (Niwan • Hipofiz &amp; Epifiz)</strong> çekin.
          </p>
        </div>

        {/* Tıklanınca Açılır Uygulama Protokolü */}
        <div className="mb-6 rounded-2xl border border-amber-400/35 bg-gradient-to-br from-amber-950/35 via-black/80 to-indigo-950/30 backdrop-blur-xl overflow-hidden">
          <button
            type="button"
            onClick={() => setGuideOpen((o) => !o)}
            className="w-full flex items-center justify-between gap-3 px-5 py-4 text-left hover:bg-white/5 transition-colors cursor-pointer"
          >
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-xl bg-amber-400/15 border border-amber-400/35 text-amber-300 shrink-0">
                <BookOpen size={20} />
              </div>
              <div>
                <div className="text-sm md:text-base font-extrabold text-white flex flex-wrap items-center gap-2">
                  <span>Göz Kanalı Nefesi (Altın Çiçek) Uygulama Protokolü</span>
                  <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-amber-400/20 text-amber-200 border border-amber-400/30">
                    {guideOpen ? 'Kapat' : 'Tıkla & Oku'}
                  </span>
                </div>
                <p className="text-xs text-amber-100/65 mt-0.5">
                  Tai Yi Jin Hua Zong Zhi kökeni, Laogong avuç ısıtma hazırlığı, Kristal Saray çekişi ve Alt Dantian topraklaması
                </p>
              </div>
            </div>
            <div className="text-amber-300 shrink-0">
              {guideOpen ? <ChevronUp size={22} /> : <ChevronDown size={22} />}
            </div>
          </button>

          {guideOpen && (
            <div className="px-5 pb-6 pt-3 border-t border-white/10 space-y-3.5 text-xs md:text-sm text-white/80 leading-relaxed">
              <div className="p-3.5 rounded-xl bg-white/[0.04] border border-white/10">
                <h3 className="font-extrabold text-amber-300 mb-1">1. Kadim Köken: Neden Göz Kanalından Nefes Alınır?</h3>
                <p>
                  Taoist Üstat Lü Dongbin&apos;in <em>Altın Çiçeğin Sırrı (Tai Yi Jin Hua Zong Zhi)</em> eserine ve Tantrik <em>Netra Pranayama</em> öğretisine göre insan ruhunun (<em>Shen</em>) dışarıya en çok enerji kaçırdığı kapı gözlerdir. Optik sinirler beynin uzantısıdır ve kafatasının tam ortasında (<strong>Optik Kiyazma</strong> arkasındaki Hipofiz ve Epifiz / <em>Niwan Kristal Sarayı</em>&apos;nda) birleşir. Nefesle birlikte dikkati ve ışığı göz kanallarından geriye döndürmek (<em>Huiguang</em>), dışarı akan yaşam pilini beynin merkezinde şarj eder.
                </p>
              </div>
              <div className="p-3.5 rounded-xl bg-white/[0.04] border border-white/10">
                <h3 className="font-extrabold text-amber-300 mb-1">2. Hazırlık &amp; Adım Adım Uygulama Nasıl Yapılır?</h3>
                <ul className="list-disc pl-5 space-y-1.5">
                  <li><strong className="text-amber-200">Hazırlık (Laogong Avuç Isıtma):</strong> Başlamadan önce iki avucunuzu birbirine 15 saniye hızla sürterek ısıtın. Gözlerinizi yumun; sıcak avuç çukurlarınızı <strong>göz küresine hiç bastırmadan</strong> göz çukurlarınızın üzerine kapatıp 3 derin nefesle göz kaslarını gevşetin (dilerseniz çalışma boyunca ellerinizi böyle tutabilir veya dizlerinize indirebilirsiniz).</li>
                  <li><strong className="text-amber-200">1. Göz Kanallarından Çekiş (5 sn • Burundan Al):</strong> Dilinizin ucu üst damakta, göz kapaklarınız yumuşakça kapalı olsun. Fiziksel nefesi burnunuzdan sakin şekilde alırken, sanki iki göz pınarınızdan (<em>Jingming</em>) ve göz bebeklerinizin tam ortasından altın-mavi saf bir ışık akımını optik sinir boruları boyunca başın merkezine doğru vakumluyormuş gibi hissedin.</li>
                  <li><strong className="text-amber-200">2. Kristal Sarayda Birleşme (3–4 sn • Yumuşak Tut):</strong> Sağ ve sol gözden gelen iki ışık nehrinin beynin tam ortasında (iki kaşın gerisi ile iki kulağın ortasının kesiştiği <em>Niwan Kristal Sarayı</em>&apos;nda) tek bir altın güneş gibi birleşip Hipofiz ve Epifiz bezini yıkadığını izleyin. Göz kürelerinizi zorla şaşı yapmayın; bakış %100 zahmetsiz olsun.</li>
                  <li><strong className="text-amber-200">3. Optik Şifa &amp; Topraklama (7 sn • Burundan Ver):</strong> Burnunuzdan yavaşça nefes verirken bu altın ışığın bir kısmının optik sinirlerden gözlerinize şifa olarak yayıldığını, fazla enerjinin ise ön kanaldan (<em>Ren Mai</em>) göbek altınıza (<em>Alt Dantian</em>) inerek topraklandığını hissedin.</li>
                </ul>
              </div>
              <div className="p-3.5 rounded-xl bg-white/[0.04] border border-white/10">
                <h3 className="font-extrabold text-cyan-300 mb-1">3. Zorunlu Kapanış Topraklaması (Çok Önemli!)</h3>
                <p>
                  7 ila 12 tur tamamladığınızda çalışmayı bitirirken ellerinizi göbek deliğinizin 3 parmak altına kapatın, ağızda biriken tükürüğü (<em>Altın İksir</em>) yutarak başınızdaki tüm ışığı karnınıza indirin. Bu sayede kafada hiç basınç kalmaz, derin bir berraklık oluşur.
                </p>
              </div>
              <div className="p-3 rounded-xl bg-red-500/10 border border-red-400/35 flex items-start gap-2.5 text-xs text-red-100/90">
                <AlertTriangle className="text-red-300 shrink-0 mt-0.5" size={16} />
                <div>
                  <strong className="text-red-200">Güvenlik Uyarısı:</strong> Göz kürelerinize avuçla fiziksel baskı uygulamayın ve göz kaslarınızı kasmayın. <strong>Akut glokom (yüksek göz tansiyonu), retina dekolmanı, son 3 ay içinde geçirilmiş göz ameliyatı veya aktif şiddetli migren atağı varsa</strong> yalnızca kasılmasız doğal nefes yapın; baş içi basınçlı tutuş uygulamayın.
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Mode Selector */}
        <div className="flex flex-wrap items-center justify-center gap-3 mb-6">
          <button
            type="button"
            disabled={isActive}
            onClick={() => setMode('golden_flower')}
            className={`px-4 py-2 rounded-full text-xs font-bold border transition-all cursor-pointer ${
              mode === 'golden_flower'
                ? 'bg-amber-400 text-black border-amber-200 shadow-[0_0_18px_rgba(251,191,36,0.45)]'
                : 'bg-white/5 text-white/75 border-white/10 hover:bg-white/10 disabled:opacity-40'
            }`}
          >
            ✦ Altın Çiçek • Kristal Saray (5-4-7)
          </button>
          <button
            type="button"
            disabled={isActive}
            onClick={() => setMode('laogong_palming')}
            className={`px-4 py-2 rounded-full text-xs font-bold border transition-all cursor-pointer ${
              mode === 'laogong_palming'
                ? 'bg-cyan-400 text-black border-cyan-200 shadow-[0_0_18px_rgba(34,211,238,0.45)]'
                : 'bg-white/5 text-white/75 border-white/10 hover:bg-white/10 disabled:opacity-40'
            }`}
          >
            🤲 Laogong Avuç Isısı &amp; Optik Şifa (5-3-7)
          </button>
        </div>

        <div className="bg-black/70 backdrop-blur-2xl border border-amber-400/25 rounded-[2.5rem] p-6 sm:p-8 md:p-12 shadow-[0_0_90px_rgba(251,191,36,0.12)] flex flex-col items-center justify-center relative overflow-hidden min-h-[540px]">
          <div className="w-full flex flex-wrap items-center justify-between gap-2 text-xs font-bold mb-5 z-20">
            <span className="px-3.5 py-1.5 rounded-full bg-amber-500/20 border border-amber-400/40 text-amber-200">
              Huiguang Turu: {cycles} / 9
            </span>
            <span className="px-3.5 py-1.5 rounded-full bg-cyan-500/15 border border-cyan-400/35 text-cyan-200 inline-flex items-center gap-1.5">
              <Sparkles size={12} /> 639 Hz • 852 Hz • 528 Hz Optik Rezonans
            </span>
          </div>

          <div className="text-center mb-3 z-20">
            <h2 className="text-base sm:text-lg md:text-2xl font-extrabold text-white max-w-2xl">
              {instruction}
            </h2>
            {isActive && (
              <div className="mt-3 flex flex-col items-center">
                <div className="text-4xl font-black text-amber-300 mb-2">{timeLeft} sn</div>
                <div className="w-56 h-2 bg-white/10 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-cyan-400 via-amber-300 to-yellow-200 transition-all duration-75"
                    style={{ width: `${progress * 100}%` }}
                  />
                </div>
              </div>
            )}
          </div>

          {/* Axial Top-Down Cranial Optic Channels, Chiasm & Crystal Palace SVG */}
          <div className="my-2 relative">
            <svg width="295" height="290" viewBox="0 0 300 295" className="overflow-visible">
              {/* Cranial Vault Top-Down Silhouette */}
              <ellipse
                cx="150"
                cy="162"
                rx="102"
                ry="112"
                fill="rgba(255,255,255,0.025)"
                stroke="rgba(251,191,36,0.28)"
                strokeWidth="1.6"
              />
              <ellipse
                cx="150"
                cy="164"
                rx="90"
                ry="99"
                fill="none"
                stroke="rgba(56,189,248,0.14)"
                strokeWidth="1"
                strokeDasharray="4 4"
              />

              {/* Warm Laogong Palm Shields in front of eyes when Palming mode is selected */}
              {mode === 'laogong_palming' && (
                <>
                  <path
                    d="M 70 46 Q 102 28 132 46"
                    fill="none"
                    stroke="#22D3EE"
                    strokeWidth="3.5"
                    strokeLinecap="round"
                    opacity={phase === 'OPTIC_IN' ? 0.95 : 0.45}
                  />
                  <path
                    d="M 168 46 Q 198 28 230 46"
                    fill="none"
                    stroke="#22D3EE"
                    strokeWidth="3.5"
                    strokeLinecap="round"
                    opacity={phase === 'OPTIC_IN' ? 0.95 : 0.45}
                  />
                  <text
                    x="150"
                    y="24"
                    textAnchor="middle"
                    fill="#67E8F9"
                    fontSize="9"
                    fontWeight="700"
                  >
                    LAOGONG AVUÇ İSISI KUBBESİ
                  </text>
                </>
              )}

              {/* Third Eye / Ajna Portal at Forehead Bridge */}
              <circle
                cx="150"
                cy="56"
                r={phase === 'HEALING_RADIANCE' ? 9 : 6}
                fill={phase === 'HEALING_RADIANCE' ? 'rgba(250,204,21,0.35)' : 'rgba(167,139,250,0.22)'}
                stroke="#FDE68A"
                strokeWidth="1.3"
              />
              <text x="150" y="43" textAnchor="middle" fill="#FDE68A" fontSize="8.5" fontWeight="700">
                Ajna (İki Kaş Arası)
              </text>

              {/* Left & Right Eyes (Closed Meditative Globes) */}
              <ellipse
                cx="102"
                cy="70"
                rx="22"
                ry="13"
                fill="rgba(14,116,144,0.22)"
                stroke={phase === 'HEALING_RADIANCE' ? '#FDE047' : '#38BDF8'}
                strokeWidth="1.8"
              />
              <circle cx="102" cy="70" r="6" fill="#38BDF8" opacity="0.75" />
              {/* Left Inner Tear Duct / Jingming BL-1 */}
              <circle cx="123" cy="72" r="3.2" fill="#FDE047" />

              <ellipse
                cx="198"
                cy="70"
                rx="22"
                ry="13"
                fill="rgba(14,116,144,0.22)"
                stroke={phase === 'HEALING_RADIANCE' ? '#FDE047' : '#38BDF8'}
                strokeWidth="1.8"
              />
              <circle cx="198" cy="70" r="6" fill="#38BDF8" opacity="0.75" />
              {/* Right Inner Tear Duct / Jingming BL-1 */}
              <circle cx="177" cy="72" r="3.2" fill="#FDE047" />

              <text x="64" y="73" textAnchor="end" fill="#BAE6FD" fontSize="9" fontWeight="700">
                Sol Göz
              </text>
              <text x="236" y="73" textAnchor="start" fill="#BAE6FD" fontSize="9" fontWeight="700">
                Sağ Göz
              </text>

              {/* Optic Nerve Tubes: Eyes -> Optic Chiasm (150,134) -> Crystal Palace (150,180) */}
              <line
                x1="102"
                y1="82"
                x2="150"
                y2="134"
                stroke={phase !== 'IDLE' ? '#38BDF8' : 'rgba(255,255,255,0.22)'}
                strokeWidth="4.5"
                strokeLinecap="round"
                opacity={phase === 'OPTIC_IN' || phase === 'HEALING_RADIANCE' ? 0.9 : 0.4}
              />
              <line
                x1="198"
                y1="82"
                x2="150"
                y2="134"
                stroke={phase !== 'IDLE' ? '#38BDF8' : 'rgba(255,255,255,0.22)'}
                strokeWidth="4.5"
                strokeLinecap="round"
                opacity={phase === 'OPTIC_IN' || phase === 'HEALING_RADIANCE' ? 0.9 : 0.4}
              />
              {/* Crossing tracts from Chiasm into Crystal Palace */}
              <line
                x1="150"
                y1="134"
                x2="136"
                y2="176"
                stroke="rgba(251,191,36,0.5)"
                strokeWidth="2.5"
                strokeDasharray="3 3"
              />
              <line
                x1="150"
                y1="134"
                x2="164"
                y2="176"
                stroke="rgba(251,191,36,0.5)"
                strokeWidth="2.5"
                strokeDasharray="3 3"
              />
              <line
                x1="150"
                y1="134"
                x2="150"
                y2="180"
                stroke="#FBBF24"
                strokeWidth="4"
                opacity={phase === 'CRYSTAL_MERGE' || phase === 'OPTIC_IN' ? 0.95 : 0.45}
              />

              {/* Optic Chiasm Node */}
              <circle
                cx="150"
                cy="134"
                r="7.5"
                fill={phase === 'OPTIC_IN' && progress > 0.5 ? '#38BDF8' : '#1E293B'}
                stroke="#7DD3FC"
                strokeWidth="1.8"
              />
              <text x="163" y="137" fill="#BAE6FD" fontSize="8.8" fontWeight="700">
                Optik Kiyazma
              </text>

              {/* Crystal Palace (Niwan / Upper Dantian Chamber) */}
              <circle
                cx="150"
                cy="176"
                r={
                  phase === 'CRYSTAL_MERGE'
                    ? 36 + progress * 10
                    : phase === 'HEALING_RADIANCE'
                    ? 42 - progress * 10
                    : 32
                }
                fill="rgba(251,191,36,0.11)"
                stroke="#FBBF24"
                strokeWidth="1.5"
                strokeDasharray="4 4"
              />

              {/* Pituitary (Hipofiz) */}
              <circle
                cx="150"
                cy="156"
                r="6"
                fill={phase === 'CRYSTAL_MERGE' ? '#FDE047' : '#A78BFA'}
                stroke="#FFFFFF"
                strokeWidth="1.2"
              />
              <text x="137" y="159" textAnchor="end" fill="#DDD6FE" fontSize="8.5" fontWeight="700">
                Hipofiz
              </text>

              {/* Pineal Golden Flower Crystal (Epifiz / Niwan) */}
              <polygon
                points="150,168 161,180 150,192 139,180"
                fill={
                  phase === 'CRYSTAL_MERGE' || phase === 'HEALING_RADIANCE'
                    ? '#FEF08A'
                    : '#F59E0B'
                }
                stroke="#FFFFFF"
                strokeWidth="1.6"
              />
              <text
                x="150"
                y="224"
                textAnchor="middle"
                fill="#FDE68A"
                fontSize="10"
                fontWeight="800"
              >
                KRİSTAL SARAY (Epifiz • Niwan)
              </text>
              <text
                x="150"
                y="238"
                textAnchor="middle"
                fill="rgba(255,255,255,0.55)"
                fontSize="8.5"
              >
                Bitişte ışığı yutkunarak Alt Dantian&apos;a indirin ↓
              </text>

              {/* Moving Left & Right Optic Prana Photons */}
              {phase !== 'IDLE' && (
                <>
                  <circle
                    cx={leftOrb.x}
                    cy={leftOrb.y}
                    r={phase === 'CRYSTAL_MERGE' ? 11 : 6.5}
                    fill="#FEF08A"
                    stroke="#38BDF8"
                    strokeWidth="2"
                  />
                  <circle
                    cx={rightOrb.x}
                    cy={rightOrb.y}
                    r={phase === 'CRYSTAL_MERGE' ? 11 : 6.5}
                    fill="#FEF08A"
                    stroke="#38BDF8"
                    strokeWidth="2"
                  />
                </>
              )}
            </svg>
          </div>

          <div className="flex items-center gap-4 mt-4 z-20">
            <button
              type="button"
              onClick={() => setIsActive((a) => !a)}
              className="w-16 h-16 rounded-full bg-gradient-to-tr from-amber-500 via-yellow-400 to-cyan-300 text-black flex items-center justify-center shadow-[0_0_30px_rgba(251,191,36,0.45)] hover:scale-105 transition-transform cursor-pointer"
            >
              {isActive ? <Pause size={28} /> : <Play size={28} className="ml-1" />}
            </button>
            <button
              type="button"
              onClick={() => {
                setIsActive(false);
                setCycles(0);
              }}
              className="w-12 h-12 rounded-full bg-white/10 hover:bg-white/15 text-white flex items-center justify-center transition-colors cursor-pointer"
              title="Sıfırla"
            >
              <RotateCcw size={20} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

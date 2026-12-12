"use client";

import React, { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowLeft, Play, Pause, RotateCcw, Volume2, VolumeX, Flame, ShieldAlert, BookOpen, ChevronDown, ChevronUp, AlertTriangle } from 'lucide-react';

type TummoPhase = 'IDLE' | 'BELLOWS_IN' | 'BELLOWS_OUT' | 'VASE_HOLD' | 'RADIATE_OUT';

export default function TummoLabPage() {
  const router = useRouter();
  const [isActive, setIsActive] = useState(false);
  const [guideOpen, setGuideOpen] = useState(false);
  const [phase, setPhase] = useState<TummoPhase>('IDLE');
  const [bellowsCount, setBellowsCount] = useState(0);
  const [holdSeconds, setHoldSeconds] = useState<15 | 30 | 45>(30);
  const [progress, setProgress] = useState(0);
  const [timeLeft, setTimeLeft] = useState(0);
  const [rounds, setRounds] = useState(0);
  const [soundEnabled, setSoundEnabled] = useState(true);

  const audioCtxRef = useRef<AudioContext | null>(null);
  const activeRef = useRef(isActive);
  const holdSecRef = useRef(holdSeconds);

  useEffect(() => {
    activeRef.current = isActive;
    holdSecRef.current = holdSeconds;
  }, [isActive, holdSeconds]);

  const playCueTone = (freq: number, duration = 0.25) => {
    if (!soundEnabled || typeof window === 'undefined') return;
    try {
      const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!Ctx) return;
      if (!audioCtxRef.current) audioCtxRef.current = new Ctx();
      const ctx = audioCtxRef.current;
      if (ctx.state === 'suspended') void ctx.resume();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, ctx.currentTime);
      gain.gain.setValueAtTime(0.12, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + duration);
    } catch {
      // ignore audio context errors
    }
  };

  useEffect(() => {
    if (!isActive) {
      setPhase('IDLE');
      setBellowsCount(0);
      setProgress(0);
      setTimeLeft(0);
      return;
    }

    const TOTAL_BELLOWS = 15;
    const BELLOWS_IN_MS = 1400;
    const BELLOWS_OUT_MS = 1100;
    const RADIATE_MS = 8000;

    let rafId = 0;
    let currentPhase: TummoPhase = 'BELLOWS_IN';
    let currentBellow = 1;
    let phaseStart = Date.now();
    let phaseDuration = BELLOWS_IN_MS;

    setPhase('BELLOWS_IN');
    setBellowsCount(1);
    playCueTone(256, 0.2);

    const tick = () => {
      if (!activeRef.current) return;
      const now = Date.now();
      const elapsed = now - phaseStart;
      const p = Math.min(1, elapsed / phaseDuration);

      if (elapsed >= phaseDuration) {
        phaseStart = now;
        if (currentPhase === 'BELLOWS_IN') {
          currentPhase = 'BELLOWS_OUT';
          phaseDuration = BELLOWS_OUT_MS;
          setPhase('BELLOWS_OUT');
        } else if (currentPhase === 'BELLOWS_OUT') {
          if (currentBellow < TOTAL_BELLOWS) {
            currentBellow += 1;
            setBellowsCount(currentBellow);
            currentPhase = 'BELLOWS_IN';
            phaseDuration = BELLOWS_IN_MS;
            setPhase('BELLOWS_IN');
            playCueTone(256 + currentBellow * 6, 0.14);
          } else {
            currentPhase = 'VASE_HOLD';
            phaseDuration = holdSecRef.current * 1000;
            setPhase('VASE_HOLD');
            playCueTone(432, 0.45);
          }
        } else if (currentPhase === 'VASE_HOLD') {
          currentPhase = 'RADIATE_OUT';
          phaseDuration = RADIATE_MS;
          setPhase('RADIATE_OUT');
          playCueTone(528, 0.5);
        } else if (currentPhase === 'RADIATE_OUT') {
          setRounds((r) => r + 1);
          currentBellow = 1;
          setBellowsCount(1);
          currentPhase = 'BELLOWS_IN';
          phaseDuration = BELLOWS_IN_MS;
          setPhase('BELLOWS_IN');
          playCueTone(256, 0.25);
        }
        setProgress(0);
      } else {
        setProgress(p);
        setTimeLeft(Math.max(1, Math.ceil((phaseDuration - elapsed) / 1000)));
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [isActive]);

  const instruction = (() => {
    switch (phase) {
      case 'IDLE':
        return 'Hazır olduğunuzda İçsel Ateşi başlatın';
      case 'BELLOWS_IN':
        return `Körük Nefesi Al (${bellowsCount}/15) • Dantian’ı Doldurun`;
      case 'BELLOWS_OUT':
        return `Körük Nefesi Ver (${bellowsCount}/15) • Kor Ateşi Harlayın`;
      case 'VASE_HOLD':
        return 'Kumbhaka (Vazo Tutuşu) • Pelvik Kilit + Alev Omurgada Yükseliyor';
      case 'RADIATE_OUT':
        return 'Nefes Ver & Yay • Altın Işığı Tüm Hücrelere Dağıtın';
    }
  })();

  const fireHeight =
    phase === 'VASE_HOLD'
      ? 60 + progress * 155
      : phase === 'RADIATE_OUT'
      ? 215 - progress * 120
      : phase === 'BELLOWS_IN'
      ? 45 + (bellowsCount / 15) * 55 + progress * 14
      : phase === 'BELLOWS_OUT'
      ? 45 + (bellowsCount / 15) * 55
      : 36;

  return (
    <div className="min-h-screen pt-24 pb-24 px-6 relative bg-transparent selection:bg-orange-500 selection:text-black">
      <div className="fixed inset-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-orange-950/35 via-black to-black -z-60" />

      <div className="max-w-4xl mx-auto relative">
        <div className="flex justify-between items-center mb-10">
          <button
            onClick={() => router.push('/vip-teknolojiler')}
            className="flex items-center text-white/60 hover:text-orange-400 transition-colors cursor-pointer"
          >
            <ArrowLeft size={20} className="mr-2" /> Kadim Uygulamalara Dön
          </button>

          <button
            onClick={() => setSoundEnabled((s) => !s)}
            className="text-white/60 hover:text-white p-3 bg-white/5 rounded-full backdrop-blur-md cursor-pointer"
          >
            {soundEnabled ? <Volume2 size={20} /> : <VolumeX size={20} />}
          </button>
        </div>

        <div className="text-center mb-7">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-orange-500/15 border border-orange-500/35 text-orange-300 text-xs font-bold uppercase tracking-wider mb-3">
            <Flame size={13} /> Kalfa &amp; Usta Seviyesi • Tibet Vajrayana İçsel Ateşi (gtum-mo)
          </span>
          <h1 className="text-3xl md:text-5xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-orange-400 via-amber-200 to-red-400 py-2 mb-3 tracking-wider uppercase">
            Tummo (İçsel Ateş)
          </h1>
          <p className="text-orange-100/65 max-w-2xl mx-auto text-sm md:text-base leading-relaxed">
            Göbek deliğinin dört parmak altındaki psişik ısı ocağını 15 körük nefesi ve Vazo Nefesi (<em>Kumbhaka</em>) kilidiyle ateşleyerek omurga merkez kanalında yükseltin.
          </p>
        </div>

        {/* Tıklanınca Açılır Başlangıç Rehberi */}
        <div className="mb-6 rounded-2xl border border-orange-400/35 bg-gradient-to-br from-orange-950/40 via-black/75 to-red-950/25 backdrop-blur-xl overflow-hidden">
          <button
            type="button"
            onClick={() => setGuideOpen((o) => !o)}
            className="w-full flex items-center justify-between gap-3 px-5 py-4 text-left hover:bg-white/5 transition-colors cursor-pointer"
          >
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-xl bg-orange-400/15 border border-orange-400/35 text-orange-300 shrink-0">
                <BookOpen size={20} />
              </div>
              <div>
                <div className="text-sm md:text-base font-extrabold text-white flex flex-wrap items-center gap-2">
                  <span>Tummo (Vazo Nefesi) Uygulama Protokolü &amp; Kilitler</span>
                  <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-orange-400/20 text-orange-200 border border-orange-400/30">
                    {guideOpen ? 'Kapat' : 'Tıkla & Oku'}
                  </span>
                </div>
                <p className="text-xs text-orange-100/65 mt-0.5">
                  Naropa&apos;nın 6 Yogası kökeni, 15 körük nefesi, Vazo Kilidi (Mula Bandha) ve güvenlik kuralları
                </p>
              </div>
            </div>
            <div className="text-orange-300 shrink-0">
              {guideOpen ? <ChevronUp size={22} /> : <ChevronDown size={22} />}
            </div>
          </button>

          {guideOpen && (
            <div className="px-5 pb-6 pt-3 border-t border-white/10 space-y-3.5 text-xs md:text-sm text-white/80 leading-relaxed">
              <div className="p-3.5 rounded-xl bg-white/[0.04] border border-white/10">
                <h3 className="font-extrabold text-orange-300 mb-1">1. Tummo (İçsel Ateş) Nedir?</h3>
                <p>
                  Tibetli yogilerin dondurucu Himalaya soğuğunda ıslak çarşafları beden ısısıyla kuruttukları kadim <em>gtum-mo</em> (Naropa&apos;nın Altı Yogası&apos;nın temeli) tekniğidir. Amacı yalnızca fiziksel ısı üretmek değil; omurganın önündeki merkez kanalda (<em>Avadhuti / Sushumna</em>) uyuyan yaşam ateşini uyandırarak bağışıklığı, iradeyi ve zihinsel berraklığı çelikleştirmektir.
                </p>
              </div>
              <div className="p-3.5 rounded-xl bg-white/[0.04] border border-white/10">
                <h3 className="font-extrabold text-amber-300 mb-1">2. 3 Aşamalı Tur Adım Adım Nasıl Yapılır?</h3>
                <ul className="list-disc pl-5 space-y-1.5">
                  <li><strong className="text-orange-200">1. Aşama – 15 Körük Hazırlık Nefesi:</strong> Dik oturun, elleriniz dizlerinizde olsun. Burnunuzdan karnınızı şişirerek güçlü nefes alın (<code className="text-white">1,4 sn</code>) ve karın kaslarınızı içeri çekerek burnunuzdan canlı şekilde verin (<code className="text-white">1,1 sn</code>). 15 nefes boyunca göbek deliğinizin 4 parmak altında kor bir ateş kıvılcımının körüklendiğini hayal edin.</li>
                  <li><strong className="text-amber-300">2. Aşama – Vazo Nefesi Tutuşu (Kumbhaka • 15 / 30 / 45 sn):</strong> 15. nefesi derin şekilde aldıktan sonra <strong className="text-white">havayı içeride tutun</strong>:
                    <br />• <em>Üst Kilit:</em> Hafifçe yutkunun, diyaframınızı aşağı doğru bastırın ve çenenizi çok hafif göğse yaklaştırın.
                    <br />• <em>Alt Kilit (Mula Bandha):</em> Pelvik taban kaslarınızı nazikçe yukarı doğru çekin.
                    <br />Üstten inen ve alttan çıkan iki rüzgarın göbek altınızda bir <strong className="text-orange-200">vazo (küp)</strong> gibi sıkıştığını ve içindeki kor alev sütununun omurganızdan başınızın tepesine yükseldiğini imgeleyin.</li>
                  <li><strong className="text-orange-200">3. Aşama – İlahi Yayılım (8 sn • Burundan Yumuşak Veriş):</strong> Önce pelvik kilidi gevşetin, ardından burnunuzdan çok sakin ve uzun bir nefes verirken tepeden eriyen altın sıcak ışığın tüm organlarınıza ve hücrelerinize yayıldığını hissedin. (3 tur idealdir.)</li>
                </ul>
              </div>
              <div className="p-3 rounded-xl bg-red-500/10 border border-red-400/35 flex items-start gap-2.5 text-xs text-red-100/90">
                <AlertTriangle className="text-red-300 shrink-0 mt-0.5" size={16} />
                <div>
                  <strong className="text-red-200">Hayati Güvenlik Uyarısı:</strong> İlk kez yapıyorsanız mutlaka <strong>15 sn (Başlangıç)</strong> seçeneğiyle başlayın. Hamileler, yüksek tansiyon, kalp-damar rahatsızlığı, epilepsi veya göz tansiyonu olanlar nefes tutma (Vazo) kilidini uygulamamalıdır. Kesinlikle su içinde, ayakta veya araç kullanırken yapmayın!
                </div>
              </div>
            </div>
          )}
        </div>

        <div className="bg-orange-950/25 border border-orange-500/30 p-4 rounded-2xl flex items-start gap-3.5 mb-8 backdrop-blur-md">
          <ShieldAlert className="text-orange-400 shrink-0 mt-0.5" size={20} />
          <div className="text-xs md:text-sm text-orange-100/80 leading-relaxed">
            <strong className="text-orange-300">Uygulama Protokolü:</strong> Dik oturun, omurganızı uzatın. 15 derin diyafram körük nefesinden sonra son nefesi içeride tutup hafifçe yutkunun (üstten bası) ve pelvik tabanı yukarı çekin (alttan kilit). İki enerjinin göbek altında birleşip sıcak bir alev sütunu olarak tepe çakraya yükseldiğini imgeleyin. Baş dönmesi hissederseniz hemen normal nefese dönün.
          </div>
        </div>

        {/* Hold Duration Selector */}
        <div className="flex items-center justify-center gap-3 mb-6">
          <span className="text-xs text-white/60 font-semibold uppercase tracking-wider">Vazo Tutuş Süresi:</span>
          {([15, 30, 45] as const).map((sec) => (
            <button
              key={sec}
              type="button"
              disabled={isActive}
              onClick={() => setHoldSeconds(sec)}
              className={`px-4 py-1.5 rounded-full text-xs font-bold border transition-all cursor-pointer ${
                holdSeconds === sec
                  ? 'bg-orange-500 text-black border-orange-400 shadow-[0_0_15px_rgba(249,115,22,0.4)]'
                  : 'bg-white/5 text-white/70 border-white/10 hover:bg-white/10 disabled:opacity-40'
              }`}
            >
              {sec} sn {sec === 15 ? '(Başlangıç)' : sec === 30 ? '(Kalfa)' : '(Usta)'}
            </button>
          ))}
        </div>

        <div className="bg-black/65 backdrop-blur-2xl border border-orange-500/25 rounded-[2.5rem] p-6 sm:p-8 md:p-12 shadow-[0_0_90px_rgba(249,115,22,0.12)] flex flex-col items-center justify-center relative overflow-hidden min-h-[510px]">
          <div className="w-full flex flex-wrap items-center justify-between gap-2 text-xs font-bold mb-5 z-20">
            <span className="bg-orange-500/20 border border-orange-500/45 text-orange-200 px-3.5 py-1.5 rounded-full">
              Tamamlanan Tur: {rounds}
            </span>
            <span className="bg-amber-500/15 border border-amber-400/35 text-amber-200 px-3.5 py-1.5 rounded-full">
              15 Körük + {holdSeconds} sn Vazo Kilidi
            </span>
          </div>

          <div className="text-center mb-5 z-20">
            <h2
              className={`text-lg md:text-2xl font-extrabold transition-all ${
                phase === 'VASE_HOLD'
                  ? 'text-amber-300'
                  : phase === 'RADIATE_OUT'
                  ? 'text-emerald-300'
                  : phase === 'IDLE'
                  ? 'text-white/55'
                  : 'text-orange-400'
              }`}
            >
              {instruction}
            </h2>
            {isActive && (
              <div className="mt-3 flex flex-col items-center">
                <div className="text-4xl font-black text-amber-200 mb-2">
                  {phase === 'BELLOWS_IN' || phase === 'BELLOWS_OUT' ? `${bellowsCount}/15` : `${timeLeft} sn`}
                </div>
                <div className="w-56 h-2 bg-white/10 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-orange-500 via-amber-400 to-yellow-200 transition-all duration-75"
                    style={{ width: `${progress * 100}%` }}
                  />
                </div>
              </div>
            )}
          </div>

          {/* Central Channel & Dantian Fire SVG */}
          <div className="my-4 relative">
            <div
              className={`absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-60 h-60 rounded-full blur-[90px] transition-all duration-700 ${
                phase === 'VASE_HOLD'
                  ? 'bg-orange-500/45 scale-125'
                  : phase === 'RADIATE_OUT'
                  ? 'bg-amber-300/35 scale-150'
                  : isActive
                  ? 'bg-orange-600/25 scale-100'
                  : 'bg-orange-500/10 scale-75'
              }`}
            />
            <svg width="260" height="290" viewBox="0 0 260 290" className="relative z-10 overflow-visible">
              <defs>
                <linearGradient id="tummoFlame" x1="0" y1="1" x2="0" y2="0">
                  <stop offset="0%" stopColor="#EF4444" />
                  <stop offset="55%" stopColor="#F97316" />
                  <stop offset="100%" stopColor="#FEF08A" />
                </linearGradient>
              </defs>

              {/* Meditating Silhouette Outline */}
              <path
                d="M130 28 C146 28 156 40 156 56 C156 70 146 80 130 80 C114 80 104 70 104 56 C104 40 114 28 130 28 Z M88 106 C102 90 158 90 172 106 L195 190 C205 215 224 232 224 248 C224 262 200 268 130 268 C60 268 36 262 36 248 C36 232 55 215 65 190 Z"
                fill="rgba(255,255,255,0.03)"
                stroke="rgba(251,146,60,0.3)"
                strokeWidth="2"
              />

              {/* Sushumna Central Channel */}
              <line x1="130" y1="45" x2="130" y2="245" stroke="rgba(255,255,255,0.18)" strokeWidth="6" strokeLinecap="round" />

              {/* Rising Inner Fire Pillar */}
              <line
                x1="130"
                y1="242"
                x2="130"
                y2={Math.max(44, 242 - fireHeight)}
                stroke="url(#tummoFlame)"
                strokeWidth={phase === 'VASE_HOLD' ? '12' : '8'}
                strokeLinecap="round"
              />

              {/* Dantian Furnace Core */}
              <circle
                cx="130"
                cy="222"
                r={phase === 'BELLOWS_IN' ? 24 : phase === 'VASE_HOLD' ? 28 : 20}
                fill="url(#tummoFlame)"
                opacity="0.88"
              />
              <circle
                cx="130"
                cy="222"
                r={phase === 'RADIATE_OUT' ? 58 : 34}
                fill="none"
                stroke="#FDBA74"
                strokeWidth="1.5"
                strokeDasharray="4 4"
                opacity="0.6"
              />

              {/* Crown Lotus Point */}
              <circle
                cx="130"
                cy="44"
                r={phase === 'VASE_HOLD' && progress > 0.8 ? 13 : 7}
                fill={phase === 'VASE_HOLD' && progress > 0.8 ? '#FEF08A' : '#FB923C'}
              />
            </svg>
          </div>

          <div className="flex items-center gap-5 mt-4 z-10">
            <button
              type="button"
              onClick={() => setIsActive((a) => !a)}
              className="w-18 h-18 p-5 bg-gradient-to-tr from-orange-600 to-amber-500 rounded-full flex items-center justify-center text-black hover:scale-110 transition-transform shadow-[0_0_30px_rgba(249,115,22,0.5)] cursor-pointer"
            >
              {isActive ? <Pause size={30} /> : <Play size={30} className="ml-1" />}
            </button>
            <button
              type="button"
              onClick={() => {
                setIsActive(false);
                setRounds(0);
              }}
              className="w-13 h-13 p-3.5 bg-white/10 hover:bg-white/20 rounded-full flex items-center justify-center text-white transition-colors cursor-pointer"
            >
              <RotateCcw size={22} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

"use client";

import React, { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowLeft, Play, Pause, RotateCcw, Volume2, VolumeX, Hexagon, ShieldAlert } from 'lucide-react';

const MERKABA_STEPS = [
  { range: [1, 6], title: '1–6. Nefes: Kutup Temizliği & Prana Tüpü', mudra: 'Başparmak + İşaret / Orta / Yüzük sırayla', desc: 'Tepeden ve tabandan giren beyaz ışık tüpünü omurga ekseninde aktive edin.' },
  { range: [7, 13], title: '7–13. Nefes: Kalp Merkezinde Altın Prana Küresi', mudra: 'Başparmak + İşaret + Orta parmak birleşik', desc: 'Göbek ve kalp merkezinde yoğunlaşan prana küresini Leonardo oranında genişletin.' },
  { range: [14, 14], title: '14. Nefes: Mesih Bilinci (Kalp Çakrası Yükselişi)', mudra: 'Avuçlar yukarı açık veya 3 parmak mudrası', desc: 'Enerji küresinin merkezini göbekten 4. Katman (Kalp Çakrası) noktasına taşıyın.' },
  { range: [15, 17], title: '15–17. Nefes: 34/21 Fibonacci Zıt Dönüş Ateşlemesi', mudra: 'Üç parmak birleşik • İrade komutu', desc: 'Eril Güneş tetrahedronu sola (34), Dişil Dünya tetrahedronu sağa (21) dönerek 16 metrelik ışık diskini açar.' },
  { range: [18, 18], title: '18. Nefes: Yüksek Boyut Rezonans Mührü', mudra: 'Kalp önünde sessiz bütünleşme', desc: 'Merkaba ışık aracınız sabit hızda dönüyor; dingin gözlemde kalın.' },
];

export default function MerkabaAwakeningPage() {
  const router = useRouter();
  const [isActive, setIsActive] = useState(false);
  const [breathNum, setBreathNum] = useState(1);
  const [isInhale, setIsInhale] = useState(true);
  const [progress, setProgress] = useState(0);
  const [angleSun, setAngleSun] = useState(0);
  const [angleEarth, setAngleEarth] = useState(0);
  const [soundEnabled, setSoundEnabled] = useState(true);

  const activeRef = useRef(isActive);
  const breathRef = useRef(breathNum);
  const audioCtxRef = useRef<AudioContext | null>(null);

  useEffect(() => {
    activeRef.current = isActive;
    breathRef.current = breathNum;
  }, [isActive, breathNum]);

  const playChime = (freq: number) => {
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
      gain.gain.setValueAtTime(0.09, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.5);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.5);
    } catch {
      // ignore
    }
  };

  useEffect(() => {
    if (!isActive) return;

    const HALF_BREATH_MS = 7000; // 7 sn al + 7 sn ver = 14 sn kadim ritim
    let startTime = Date.now();
    let inhaleState = true;
    let rafId = 0;

    setIsInhale(true);
    playChime(432);

    const tick = () => {
      if (!activeRef.current) return;
      const now = Date.now();
      const elapsed = now - startTime;
      const p = Math.min(1, elapsed / HALF_BREATH_MS);
      setProgress(p);

      // Fibonacci 34 / 21 counter-rotation speed accelerates on breaths 15-18
      const speedMult = breathRef.current >= 15 ? 3.4 : breathRef.current >= 7 ? 1.4 : 0.6;
      setAngleSun((a) => (a + 0.34 * speedMult) % 360);
      setAngleEarth((a) => (a - 0.21 * speedMult + 360) % 360);

      if (elapsed >= HALF_BREATH_MS) {
        startTime = now;
        if (inhaleState) {
          inhaleState = false;
          setIsInhale(false);
          playChime(396);
        } else {
          inhaleState = true;
          setIsInhale(true);
          setBreathNum((b) => {
            const next = b >= 18 ? 18 : b + 1;
            playChime(next >= 15 ? 528 : 432);
            return next;
          });
        }
      }
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [isActive]);

  const currentMeta =
    MERKABA_STEPS.find((s) => breathNum >= s.range[0] && breathNum <= s.range[1]) || MERKABA_STEPS[0];

  const discRadius = breathNum >= 15 ? 118 : breathNum >= 7 ? 80 : 48;

  return (
    <div className="min-h-screen pt-24 pb-24 px-6 relative bg-transparent selection:bg-cyan-400 selection:text-black">
      <div className="fixed inset-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-cyan-950/35 via-black to-black -z-60" />

      <div className="max-w-4xl mx-auto relative">
        <div className="flex justify-between items-center mb-10">
          <button
            onClick={() => router.push('/vip-teknolojiler')}
            className="flex items-center text-white/60 hover:text-cyan-400 transition-colors cursor-pointer"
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

        <div className="text-center mb-8">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-cyan-500/15 border border-cyan-500/35 text-cyan-300 text-xs font-bold uppercase tracking-wider mb-3">
            <Hexagon size={13} /> Usta Seviyesi • Kutsal Yıldız Tetrahedron (17+1 Nefes)
          </span>
          <h1 className="text-3xl md:text-5xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-cyan-300 via-amber-200 to-cyan-400 py-2 mb-3 tracking-wider uppercase">
            Merkaba Uyanışı
          </h1>
          <p className="text-cyan-100/65 max-w-2xl mx-auto text-sm md:text-base leading-relaxed">
            Mer (Zıt Dönen Işık), Ka (Ruh) ve Ba (Beden) alanlarını 17+1 küresel prana nefesi ve 34/21 Fibonacci hız oranıyla senkronize edin.
          </p>
        </div>

        <div className="bg-cyan-950/25 border border-cyan-500/30 p-4 rounded-2xl flex items-start gap-3.5 mb-8 backdrop-blur-md">
          <ShieldAlert className="text-cyan-400 shrink-0 mt-0.5" size={20} />
          <div className="text-xs md:text-sm text-cyan-100/80 leading-relaxed">
            <strong className="text-cyan-300">{currentMeta.title}:</strong> {currentMeta.desc}{' '}
            <span className="text-amber-300 font-semibold">({currentMeta.mudra})</span>
          </div>
        </div>

        <div className="bg-black/65 backdrop-blur-2xl border border-cyan-500/25 rounded-[2.5rem] p-8 md:p-12 shadow-[0_0_90px_rgba(34,211,238,0.12)] flex flex-col items-center justify-center relative overflow-hidden min-h-[520px]">
          <div className="absolute top-6 left-6 right-6 flex items-center justify-between text-xs font-bold">
            <span className="px-3.5 py-1.5 rounded-full bg-cyan-500/20 border border-cyan-400/40 text-cyan-200">
              Nefes: {breathNum} / 18
            </span>
            <span className="px-3.5 py-1.5 rounded-full bg-amber-500/15 border border-amber-400/35 text-amber-200">
              Oran: {breathNum >= 15 ? '34 / 21 Fibonacci Aktif' : 'Prana Tüpü Şarjı'}
            </span>
          </div>

          <div className="text-center mt-8 mb-4 z-20">
            <h2 className="text-lg md:text-2xl font-extrabold text-white">
              {!isActive
                ? '18 Nefeslik Merkaba Sekansını Başlatın'
                : isInhale
                ? `Nefes Al (7 sn) • Kutupsal Prana Tüpten Kalbe Akıyor`
                : `Nefes Ver (7 sn) • Yıldız Tetrahedron Işıkla Doluyor`}
            </h2>
            {isActive && (
              <div className="w-56 h-2 bg-white/10 rounded-full overflow-hidden mx-auto mt-3">
                <div
                  className="h-full bg-gradient-to-r from-cyan-400 via-amber-300 to-cyan-300 transition-all duration-75"
                  style={{ width: `${progress * 100}%` }}
                />
              </div>
            )}
          </div>

          {/* Counter-Rotating Star Tetrahedron SVG */}
          <div className="my-4 relative">
            <svg width="280" height="280" viewBox="0 0 280 280" className="overflow-visible">
              {/* Equatorial Merkaba Light Disc */}
              <ellipse
                cx="140"
                cy="140"
                rx={discRadius}
                ry={Math.round(discRadius * 0.28)}
                fill="rgba(253,224,71,0.08)"
                stroke="#FDE047"
                strokeWidth={breathNum >= 15 ? '2.2' : '1'}
                strokeDasharray={breathNum >= 15 ? undefined : '4 4'}
              />

              {/* Central Prana Tube */}
              <line x1="140" y1="18" x2="140" y2="262" stroke="#67E8F9" strokeWidth="2.5" opacity="0.7" />

              {/* Sun (Masculine Upward) Tetrahedron */}
              <g transform={`rotate(${angleSun} 140 140)`}>
                <polygon
                  points="140,38 228,192 52,192"
                  fill="rgba(251,191,36,0.09)"
                  stroke="#FBBF24"
                  strokeWidth="2.5"
                />
                <line x1="140" y1="38" x2="140" y2="192" stroke="rgba(251,191,36,0.45)" strokeWidth="1.2" />
              </g>

              {/* Earth (Feminine Downward) Tetrahedron */}
              <g transform={`rotate(${angleEarth} 140 140)`}>
                <polygon
                  points="140,242 228,88 52,88"
                  fill="rgba(34,211,238,0.09)"
                  stroke="#22D3EE"
                  strokeWidth="2.5"
                />
                <line x1="140" y1="242" x2="140" y2="88" stroke="rgba(34,211,238,0.45)" strokeWidth="1.2" />
              </g>

              {/* Heart Sphere */}
              <circle
                cx="140"
                cy="140"
                r={isInhale ? 14 + progress * 8 : 22 - progress * 8}
                fill="#FEF08A"
                opacity="0.9"
              />
            </svg>
          </div>

          {/* Manual Breath Jump Pills + Play Controls */}
          <div className="flex flex-wrap items-center justify-center gap-2 mb-5">
            {[1, 7, 14, 15, 18].map((b) => (
              <button
                key={b}
                type="button"
                onClick={() => setBreathNum(b)}
                className={`px-3 py-1 rounded-lg text-[11px] font-bold border cursor-pointer ${
                  breathNum === b
                    ? 'bg-cyan-500 text-black border-cyan-300'
                    : 'bg-white/5 text-white/65 border-white/10 hover:bg-white/10'
                }`}
              >
                {b}. Nefes
              </button>
            ))}
          </div>

          <div className="flex items-center gap-5 z-10">
            <button
              type="button"
              onClick={() => setIsActive((a) => !a)}
              className="p-5 bg-gradient-to-tr from-cyan-500 to-amber-400 rounded-full flex items-center justify-center text-black hover:scale-110 transition-transform shadow-[0_0_30px_rgba(34,211,238,0.45)] cursor-pointer"
            >
              {isActive ? <Pause size={30} /> : <Play size={30} className="ml-1" />}
            </button>
            <button
              type="button"
              onClick={() => {
                setIsActive(false);
                setBreathNum(1);
                setProgress(0);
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

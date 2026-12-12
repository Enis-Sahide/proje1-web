"use client";

import React, { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowLeft, Play, Pause, RotateCcw, Volume2, VolumeX, Hexagon, ShieldAlert } from 'lucide-react';

const MERKABA_STEPS = [
  { range: [1, 6], title: '1–6. Nefes: Kutup Temizliği & Prana Tüpü', mudra: 'Başparmak + İşaret / Orta / Yüzük sırayla', desc: 'Tepeden ve tabandan giren beyaz ışık tüpünü omurga ekseninde aktive edin.' },
  { range: [7, 13], title: '7–13. Nefes: Kalp Merkezinde Altın Prana Küresi', mudra: 'Başparmak + İşaret + Orta parmak birleşik', desc: 'Göbek ve kalp merkezinde yoğunlaşan prana küresini Leonardo oranında genişletin.' },
  { range: [14, 14], title: '14. Nefes: Mesih Bilinci (Kalp Çakrası Yükselişi)', mudra: 'Avuçlar yukarı açık veya 3 parmak mudrası', desc: 'Enerji küresinin merkezini göbekten 4. Katman (Kalp Çakrası) noktasına taşıyın.' },
  { range: [15, 17], title: '15–17. Nefes: 34/21 Fibonacci Zıt Dönüş Ateşlemesi', mudra: 'Üç parmak birleşik • İrade komutu', desc: 'Eril Güneş tetrahedronu dikey eksende sola (34), Dişil Dünya tetrahedronu sağa (21) dönerek 16 metrelik ışık diskini açar.' },
  { range: [18, 18], title: '18. Nefes: Yüksek Boyut Rezonans Mührü', mudra: 'Kalp önünde sessiz bütünleşme', desc: 'Merkaba ışık aracınız sabit hızda dönüyor; dingin gözlemde kalın.' },
];

interface Vec3 {
  x: number;
  y: number;
  z: number;
}

interface ProjPt {
  x: number;
  y: number;
  z: number;
}

const CAM_TILT = (17 * Math.PI) / 180;
const COS_TILT = Math.cos(CAM_TILT);
const SIN_TILT = Math.sin(CAM_TILT);

function project3D(v: Vec3, cx = 140, cy = 140): ProjPt {
  const yRot = v.y * COS_TILT - v.z * SIN_TILT;
  const zRot = v.y * SIN_TILT + v.z * COS_TILT;
  const persp = 540 / (540 - zRot);
  return {
    x: cx + v.x * persp,
    y: cy - yRot * persp,
    z: zRot,
  };
}

function computeTetraVertices(radius: number, yawRad: number, upward: boolean): ProjPt[] {
  const apexY = upward ? radius : -radius;
  const baseY = upward ? -radius / 3 : radius / 3;
  const baseR = radius * ((2 * Math.sqrt(2)) / 3);
  const phaseOffset = upward ? Math.PI / 6 : Math.PI / 6 + Math.PI / 3;

  const apex = project3D({ x: 0, y: apexY, z: 0 });
  const base = [0, 1, 2].map((k) => {
    const theta = yawRad + phaseOffset + (k * 2 * Math.PI) / 3;
    return project3D({
      x: baseR * Math.cos(theta),
      y: baseY,
      z: baseR * Math.sin(theta),
    });
  });

  return [apex, ...base];
}

const TETRA_EDGES: Array<[number, number]> = [
  [0, 1],
  [0, 2],
  [0, 3],
  [1, 2],
  [2, 3],
  [3, 1],
];

const TETRA_FACES: Array<[number, number, number]> = [
  [0, 1, 2],
  [0, 2, 3],
  [0, 3, 1],
  [1, 2, 3],
];

export default function MerkabaAwakeningPage() {
  const router = useRouter();
  const [isActive, setIsActive] = useState(false);
  const [breathNum, setBreathNum] = useState(1);
  const [isInhale, setIsInhale] = useState(true);
  const [progress, setProgress] = useState(0);
  const [yawSun, setYawSun] = useState(0);
  const [yawEarth, setYawEarth] = useState(0);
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

    const HALF_BREATH_MS = 7000;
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

      // Gerçek 3D dikey eksen (Prana Tüpü) etrafında 34/21 Fibonacci zıt dönüşü
      const speedMult = breathRef.current >= 15 ? 2.6 : breathRef.current >= 7 ? 1.1 : 0.45;
      setYawSun((a) => (a + 0.017 * speedMult) % (Math.PI * 2));
      setYawEarth((a) => (a - 0.0105 * speedMult + Math.PI * 2) % (Math.PI * 2));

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

  const discRadius = breathNum >= 15 ? 126 : breathNum >= 7 ? 84 : 52;
  const discRy = Math.round(discRadius * SIN_TILT);

  const sunPts = computeTetraVertices(96, yawSun, true);
  const earthPts = computeTetraVertices(96, yawEarth, false);
  const topTube = project3D({ x: 0, y: 118, z: 0 });
  const botTube = project3D({ x: 0, y: -118, z: 0 });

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
            <Hexagon size={13} /> Usta Seviyesi • 3D Yıldız Tetrahedron (Stella Octangula)
          </span>
          <h1 className="text-3xl md:text-5xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-cyan-300 via-amber-200 to-cyan-400 py-2 mb-3 tracking-wider uppercase">
            Merkaba Uyanışı
          </h1>
          <p className="text-cyan-100/65 max-w-2xl mx-auto text-sm md:text-base leading-relaxed">
            Dikey Prana Tüpü ekseninde iç içe geçmiş 3 boyutlu Eril (Güneş • Altın) ve Dişil (Dünya • Turkuaz) kristal tetrahedronları 17+1 nefes ve 34/21 Fibonacci oranıyla zıt yönlü ateşleyin.
          </p>
        </div>

        <div className="bg-cyan-950/25 border border-cyan-500/30 p-4 rounded-2xl flex items-start gap-3.5 mb-8 backdrop-blur-md">
          <ShieldAlert className="text-cyan-400 shrink-0 mt-0.5" size={20} />
          <div className="text-xs md:text-sm text-cyan-100/80 leading-relaxed">
            <strong className="text-cyan-300">{currentMeta.title}:</strong> {currentMeta.desc}{' '}
            <span className="text-amber-300 font-semibold">({currentMeta.mudra})</span>
          </div>
        </div>

        <div className="bg-black/65 backdrop-blur-2xl border border-cyan-500/25 rounded-[2.5rem] p-8 md:p-12 shadow-[0_0_90px_rgba(34,211,238,0.12)] flex flex-col items-center justify-center relative overflow-hidden min-h-[540px]">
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
                ? '18 Nefeslik 3D Merkaba Sekansını Başlatın'
                : isInhale
                ? 'Nefes Al (7 sn) • Kutupsal Prana Tüpten Kalbe Akıyor'
                : 'Nefes Ver (7 sn) • 3D Yıldız Tetrahedron Işıkla Doluyor'}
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

          {/* True 3D Projected Star Tetrahedron (Stella Octangula) SVG */}
          <div className="my-3 relative">
            <div
              className={`absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-56 h-56 rounded-full blur-[85px] transition-all duration-700 ${
                breathNum >= 15 ? 'bg-amber-400/25 scale-125' : 'bg-cyan-500/15 scale-100'
              }`}
            />
            <svg width="290" height="290" viewBox="0 0 280 280" className="relative z-10 overflow-visible">
              {/* Outer Sacred Sphere Halo */}
              <circle
                cx="140"
                cy="140"
                r="104"
                fill="none"
                stroke="rgba(255,255,255,0.08)"
                strokeWidth="1"
                strokeDasharray="3 5"
              />

              {/* Back Half of Equatorial 3D Merkaba Light Disc */}
              <ellipse
                cx="140"
                cy="140"
                rx={discRadius}
                ry={discRy}
                fill="rgba(253,224,71,0.06)"
                stroke="#FDE047"
                strokeWidth={breathNum >= 15 ? '2' : '1.1'}
                strokeDasharray={breathNum >= 15 ? undefined : '4 4'}
                opacity={breathNum >= 15 ? 0.9 : 0.55}
              />

              {/* Translucent 3D Faces of Sun & Earth Tetrahedra */}
              {TETRA_FACES.map(([a, b, c], idx) => (
                <polygon
                  key={`sf-${idx}`}
                  points={`${sunPts[a].x.toFixed(1)},${sunPts[a].y.toFixed(1)} ${sunPts[b].x.toFixed(1)},${sunPts[b].y.toFixed(1)} ${sunPts[c].x.toFixed(1)},${sunPts[c].y.toFixed(1)}`}
                  fill="rgba(251,191,36,0.055)"
                />
              ))}
              {TETRA_FACES.map(([a, b, c], idx) => (
                <polygon
                  key={`ef-${idx}`}
                  points={`${earthPts[a].x.toFixed(1)},${earthPts[a].y.toFixed(1)} ${earthPts[b].x.toFixed(1)},${earthPts[b].y.toFixed(1)} ${earthPts[c].x.toFixed(1)},${earthPts[c].y.toFixed(1)}`}
                  fill="rgba(34,211,238,0.055)"
                />
              ))}

              {/* Back Edges (z_mid < 0) rendered behind Prana Tube */}
              {TETRA_EDGES.map(([i, j], idx) => {
                const p1 = sunPts[i];
                const p2 = sunPts[j];
                if ((p1.z + p2.z) / 2 >= 0) return null;
                return (
                  <line
                    key={`sb-${idx}`}
                    x1={p1.x}
                    y1={p1.y}
                    x2={p2.x}
                    y2={p2.y}
                    stroke="#FBBF24"
                    strokeWidth="1.3"
                    strokeDasharray="3 3"
                    opacity="0.42"
                  />
                );
              })}
              {TETRA_EDGES.map(([i, j], idx) => {
                const p1 = earthPts[i];
                const p2 = earthPts[j];
                if ((p1.z + p2.z) / 2 >= 0) return null;
                return (
                  <line
                    key={`eb-${idx}`}
                    x1={p1.x}
                    y1={p1.y}
                    x2={p2.x}
                    y2={p2.y}
                    stroke="#22D3EE"
                    strokeWidth="1.3"
                    strokeDasharray="3 3"
                    opacity="0.42"
                  />
                );
              })}

              {/* Central Vertical Prana Tube & Meditating Axis */}
              <line
                x1={topTube.x}
                y1={topTube.y}
                x2={botTube.x}
                y2={botTube.y}
                stroke="#A5F3FC"
                strokeWidth="3"
                opacity="0.75"
              />
              {/* Subtle Inner Meditator Head & Shoulders inside Star Tetrahedron */}
              <circle cx="140" cy="108" r="7" fill="rgba(255,255,255,0.16)" stroke="rgba(255,255,255,0.4)" strokeWidth="1" />
              <path
                d="M124 128 C129 118 151 118 156 128 L166 164 C170 172 156 176 140 176 C124 176 110 172 114 164 Z"
                fill="rgba(255,255,255,0.08)"
                stroke="rgba(255,255,255,0.28)"
                strokeWidth="1"
              />

              {/* Breathing Golden Prana Heart Sphere */}
              <circle
                cx="140"
                cy={breathNum >= 14 ? 134 : 146}
                r={isInhale ? 11 + progress * 7 : 18 - progress * 7}
                fill="#FEF08A"
                opacity="0.92"
              />

              {/* Front Edges (z_mid >= 0) rendered crisp & bright in foreground */}
              {TETRA_EDGES.map(([i, j], idx) => {
                const p1 = sunPts[i];
                const p2 = sunPts[j];
                if ((p1.z + p2.z) / 2 < 0) return null;
                return (
                  <line
                    key={`sf-edge-${idx}`}
                    x1={p1.x}
                    y1={p1.y}
                    x2={p2.x}
                    y2={p2.y}
                    stroke="#FBBF24"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                  />
                );
              })}
              {TETRA_EDGES.map(([i, j], idx) => {
                const p1 = earthPts[i];
                const p2 = earthPts[j];
                if ((p1.z + p2.z) / 2 < 0) return null;
                return (
                  <line
                    key={`ef-edge-${idx}`}
                    x1={p1.x}
                    y1={p1.y}
                    x2={p2.x}
                    y2={p2.y}
                    stroke="#22D3EE"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                  />
                );
              })}

              {/* 8 Sacred Vertex Nodes */}
              {sunPts.map((pt, idx) => (
                <circle
                  key={`sv-${idx}`}
                  cx={pt.x}
                  cy={pt.y}
                  r={idx === 0 ? 4.2 : pt.z >= 0 ? 3.4 : 2.2}
                  fill="#FDE68A"
                  opacity={pt.z >= 0 || idx === 0 ? 1 : 0.5}
                />
              ))}
              {earthPts.map((pt, idx) => (
                <circle
                  key={`ev-${idx}`}
                  cx={pt.x}
                  cy={pt.y}
                  r={idx === 0 ? 4.2 : pt.z >= 0 ? 3.4 : 2.2}
                  fill="#67E8F9"
                  opacity={pt.z >= 0 || idx === 0 ? 1 : 0.5}
                />
              ))}
            </svg>
          </div>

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
                setYawSun(0);
                setYawEarth(0);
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

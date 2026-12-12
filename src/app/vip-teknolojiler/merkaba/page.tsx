"use client";

import React, { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowLeft, Play, Pause, RotateCcw, Volume2, VolumeX, Hexagon, ShieldAlert } from 'lucide-react';

type MerkabaPolarity = 'female' | 'male';

const STORAGE_KEY = '@7layers_merkaba_polarity';

const MERKABA_STEPS = [
  {
    range: [1, 6],
    title: '1–6. Nefes: Kutup Temizliği & Sabit Cinsiyet Hizası',
    mudra: 'Başparmak + İşaret / Orta / Yüzük sırayla',
    desc: 'Seçtiğiniz Dişil/Eril yıldız tetrahedron yönelimini sabit tutarak omurga eksenindeki beyaz ışık tüpünü şarj edin.',
  },
  {
    range: [7, 13],
    title: '7–13. Nefes: Kalp Merkezinde Altın Prana Küresi',
    mudra: 'Başparmak + İşaret + Orta parmak birleşik',
    desc: 'Tetrahedronlar cinsiyet yöneliminizde sabit kalırken göbek ve kalp merkezindeki altın prana küresini genişletin.',
  },
  {
    range: [14, 14],
    title: '14. Nefes: Mesih Bilinci (Kalp Çakrası Yükselişi)',
    mudra: 'Avuçlar yukarı açık veya 3 parmak mudrası',
    desc: 'Prana küresinin merkezini göbekten 4. Katman (Kalp Çakrası) noktasına yükseltin.',
  },
  {
    range: [15, 15],
    title: '15. Nefes: Eşit Hızda (1:1) İlk Ateşleme',
    mudra: 'Üç parmak birleşik • "Eşit hız" irade komutu',
    desc: 'İç içe geçmiş Güneş ve Dünya tetrahedronları dikey eksende eşit hızda zıt yönlü dönerek uyanır.',
  },
  {
    range: [16, 17],
    title: '16–17. Nefes: 34/21 Fibonacci Zıt Dönüşü & Işık Diski',
    mudra: 'Üç parmak birleşik • "34 / 21 hız" komutu',
    desc: 'Eril Güneş tetrahedronu sola (34), Dişil Dünya tetrahedronu sağa (21) dönerek 16 metrelik altın ışık diskini açar.',
  },
  {
    range: [18, 18],
    title: '18. Nefes: Yüksek Boyut Rezonans Mührü',
    mudra: 'Kalp önünde sessiz bütünleşme',
    desc: 'Merkaba ışık aracınız 34/21 Fibonacci oranında sabitlendi; dingin gözlemde kalın.',
  },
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

// 3/4 Perspektif Kamera Açısı (Ön köşe ile arka düz kenar farkını net göstermek için 22° yatay + 18° dikey eğim)
const CAM_AZIMUTH = (22 * Math.PI) / 180;
const COS_AZ = Math.cos(CAM_AZIMUTH);
const SIN_AZ = Math.sin(CAM_AZIMUTH);

const CAM_TILT = (18 * Math.PI) / 180;
const COS_TILT = Math.cos(CAM_TILT);
const SIN_TILT = Math.sin(CAM_TILT);

function project3D(v: Vec3, cx = 140, cy = 140): ProjPt {
  const x1 = v.x * COS_AZ + v.z * SIN_AZ;
  const z1 = -v.x * SIN_AZ + v.z * COS_AZ;
  const yRot = v.y * COS_TILT - z1 * SIN_TILT;
  const zRot = v.y * SIN_TILT + z1 * COS_TILT;
  const persp = 520 / (520 - zRot);
  return {
    x: cx + x1 * persp,
    y: cy - yRot * persp,
    z: zRot,
  };
}

/**
 * Drunvalo Melchizedek (Yaşam Çiçeği) kanonik Dişil / Eril Merkaba Yönelimi:
 * +Z ekseni = Uygulayıcının yüzünün/göğsünün baktığı ÖN yön.
 * - Erkek (male): Yukarı bakan Güneş (Eril) tetrahedronunun 1 sivri köşesi ÖNDE (+Z, +π/2), düz kenarı arkada.
 *                 Aşağı bakan Dünya (Dişil) tetrahedronunun 1 sivri köşesi ARKADA (-Z, -π/2), düz kenarı ÖNDE.
 * - Kadın (female): Aşağı bakan Dünya (Dişil) tetrahedronunun 1 sivri köşesi ÖNDE (+Z, +π/2), düz kenarı arkada.
 *                   Yukarı bakan Güneş (Eril) tetrahedronunun 1 sivri köşesi ARKADA (-Z, -π/2), düz kenarı ÖNDE.
 */
function computeTetraVertices(
  radius: number,
  yawRad: number,
  upward: boolean,
  polarity: MerkabaPolarity
): ProjPt[] {
  const apexY = upward ? radius : -radius;
  const baseY = upward ? -radius / 3 : radius / 3;
  const baseR = radius * ((2 * Math.sqrt(2)) / 3);

  const pointsForward =
    (polarity === 'male' && upward) || (polarity === 'female' && !upward);
  const phaseOffset = pointsForward ? Math.PI / 2 : -Math.PI / 2;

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
  const [polarity, setPolarity] = useState<MerkabaPolarity>('female');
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
    if (typeof window === 'undefined') return;
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (saved === 'female' || saved === 'male') {
      setPolarity(saved);
    }
  }, []);

  const handleSelectPolarity = (next: MerkabaPolarity) => {
    setPolarity(next);
    if (typeof window !== 'undefined') {
      window.localStorage.setItem(STORAGE_KEY, next);
    }
    if (breathNum < 15) {
      setYawSun(0);
      setYawEarth(0);
    }
  };

  useEffect(() => {
    activeRef.current = isActive;
    breathRef.current = breathNum;
  }, [isActive, breathNum]);

  const playChime = (freq: number) => {
    if (!soundEnabled || typeof window === 'undefined') return;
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

      // 1-14. nefeslerde tetrahedronlar seçilen cinsiyet hizasında sabit kalır; 15. nefeste dönüş ateşlenir
      if (breathRef.current === 15) {
        setYawSun((a) => (a + 0.024) % (Math.PI * 2));
        setYawEarth((a) => (a - 0.024 + Math.PI * 2) % (Math.PI * 2));
      } else if (breathRef.current >= 16) {
        setYawSun((a) => (a + 0.0442) % (Math.PI * 2));
        setYawEarth((a) => (a - 0.0273 + Math.PI * 2) % (Math.PI * 2));
      } else {
        setYawSun(0);
        setYawEarth(0);
      }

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

  const isSpinning = breathNum >= 15;
  const breathWave = isActive ? (isInhale ? progress : 1 - progress) : 0.35;
  const tetraRadius = isSpinning ? 96 : 94 + breathWave * 4;

  const discRadius = breathNum >= 16 ? 128 : breathNum === 15 ? 104 : breathNum >= 7 ? 78 : 50;
  const discRy = Math.round(discRadius * SIN_TILT);

  const sunPts = computeTetraVertices(tetraRadius, yawSun, true, polarity);
  const earthPts = computeTetraVertices(tetraRadius, yawEarth, false, polarity);
  const topTube = project3D({ x: 0, y: 118, z: 0 });
  const botTube = project3D({ x: 0, y: -118, z: 0 });

  // Sabit hizada (1-14. nefes) öne (+Z) bakan sivri köşe: Kadın için Dünya (earthPts[1]), Erkek için Güneş (sunPts[1])
  const frontTip = polarity === 'female' ? earthPts[1] : sunPts[1];
  const frontTipColor = polarity === 'female' ? '#22D3EE' : '#FBBF24';
  const frontTipLabel = polarity === 'female' ? 'ÖN UÇ (DÜNYA)' : 'ÖN UÇ (GÜNEŞ)';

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

        <div className="text-center mb-7">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-cyan-500/15 border border-cyan-500/35 text-cyan-300 text-xs font-bold uppercase tracking-wider mb-3">
            <Hexagon size={13} /> Usta Seviyesi • 3D Yıldız Tetrahedron (Stella Octangula)
          </span>
          <h1 className="text-3xl md:text-5xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-cyan-300 via-amber-200 to-cyan-400 py-2 mb-3 tracking-wider uppercase">
            Merkaba Uyanışı
          </h1>
          <p className="text-cyan-100/65 max-w-2xl mx-auto text-sm md:text-base leading-relaxed">
            Beden kutbunuza uygun <strong className="text-cyan-300">Dişil</strong> veya{' '}
            <strong className="text-amber-300">Eril</strong> Merkaba yönelimini seçin; 1–14. nefeslerde prana hattını şarj edip 15–18. nefeslerde 34/21 Fibonacci ışık aracını ateşleyin.
          </p>
        </div>

        {/* Dişil / Eril Merkaba Kutup Seçici */}
        <div className="bg-black/55 border border-white/15 rounded-2xl p-4 mb-6 backdrop-blur-xl">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-3">
            <button
              type="button"
              onClick={() => handleSelectPolarity('female')}
              className={`flex items-center justify-center gap-2.5 py-3 px-4 rounded-xl font-extrabold text-sm transition-all border cursor-pointer ${
                polarity === 'female'
                  ? 'bg-cyan-500/20 border-cyan-400 text-cyan-200 shadow-[0_0_24px_rgba(34,211,238,0.25)]'
                  : 'bg-white/5 border-white/10 text-white/55 hover:bg-white/10'
              }`}
            >
              <span className="text-lg leading-none">♀</span>
              <span>Kadın • Dişil Merkaba</span>
            </button>

            <button
              type="button"
              onClick={() => handleSelectPolarity('male')}
              className={`flex items-center justify-center gap-2.5 py-3 px-4 rounded-xl font-extrabold text-sm transition-all border cursor-pointer ${
                polarity === 'male'
                  ? 'bg-amber-500/20 border-amber-400 text-amber-200 shadow-[0_0_24px_rgba(251,191,36,0.25)]'
                  : 'bg-white/5 border-white/10 text-white/55 hover:bg-white/10'
              }`}
            >
              <span className="text-lg leading-none">♂</span>
              <span>Erkek • Eril Merkaba</span>
            </button>
          </div>

          <p className="text-center text-xs text-white/75 leading-relaxed">
            {polarity === 'female' ? (
              <>
                <strong className="text-cyan-300">♀ Dişil Hiza Aktif:</strong> Aşağı bakan{' '}
                <span className="text-cyan-300 font-semibold">Turkuaz Dünya</span> tetrahedronunun sivri köşesi göğüs önünde (<strong className="text-cyan-200">ÖN UÇ</strong>), yukarı bakan{' '}
                <span className="text-amber-300 font-semibold">Altın Güneş</span> tetrahedronunun ise düz kenarı önde, sivri köşesi sırt arkasındadır.
              </>
            ) : (
              <>
                <strong className="text-amber-300">♂ Eril Hiza Aktif:</strong> Yukarı bakan{' '}
                <span className="text-amber-300 font-semibold">Altın Güneş</span> tetrahedronunun sivri köşesi göğüs önünde (<strong className="text-amber-200">ÖN UÇ</strong>), aşağı bakan{' '}
                <span className="text-cyan-300 font-semibold">Turkuaz Dünya</span> tetrahedronunun ise düz kenarı önde, sivri köşesi sırt arkasındadır.
              </>
            )}
          </p>
        </div>

        <div className="bg-cyan-950/25 border border-cyan-500/30 p-4 rounded-2xl flex items-start gap-3.5 mb-8 backdrop-blur-md">
          <ShieldAlert className="text-cyan-400 shrink-0 mt-0.5" size={20} />
          <div className="text-xs md:text-sm text-cyan-100/80 leading-relaxed">
            <strong className="text-cyan-300">{currentMeta.title}:</strong> {currentMeta.desc}{' '}
            <span className="text-amber-300 font-semibold">({currentMeta.mudra})</span>
          </div>
        </div>

        <div className="bg-black/65 backdrop-blur-2xl border border-cyan-500/25 rounded-[2.5rem] p-8 md:p-12 shadow-[0_0_90px_rgba(34,211,238,0.12)] flex flex-col items-center justify-center relative overflow-hidden min-h-[560px]">
          <div className="absolute top-6 left-6 right-6 flex flex-wrap items-center justify-between gap-2 text-xs font-bold">
            <span className="px-3.5 py-1.5 rounded-full bg-cyan-500/20 border border-cyan-400/40 text-cyan-200">
              Nefes: {breathNum} / 18
            </span>
            <span
              className={`px-3.5 py-1.5 rounded-full border ${
                polarity === 'female'
                  ? 'bg-cyan-500/15 border-cyan-400/40 text-cyan-200'
                  : 'bg-amber-500/15 border-amber-400/40 text-amber-200'
              }`}
            >
              {polarity === 'female' ? '♀ Dişil Yönelim' : '♂ Eril Yönelim'} •{' '}
              {breathNum >= 16
                ? '34 / 21 Fibonacci Aktif'
                : breathNum === 15
                ? '1 : 1 Eşit Hız Ateşleme'
                : 'Sabit Hiza & Prana Şarjı'}
            </span>
          </div>

          <div className="text-center mt-10 mb-3 z-20">
            <h2 className="text-lg md:text-2xl font-extrabold text-white">
              {!isActive
                ? `18 Nefeslik ${polarity === 'female' ? 'Dişil' : 'Eril'} Merkaba Sekansını Başlatın`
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
                breathNum >= 15
                  ? 'bg-amber-400/25 scale-125'
                  : polarity === 'female'
                  ? 'bg-cyan-500/20 scale-100'
                  : 'bg-amber-500/20 scale-100'
              }`}
            />
            <svg width="310" height="295" viewBox="0 0 280 280" className="relative z-10 overflow-visible">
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

              {/* Equatorial 3D Merkaba Light Disc */}
              <ellipse
                cx="140"
                cy="140"
                rx={discRadius}
                ry={discRy}
                fill="rgba(253,224,71,0.06)"
                stroke="#FDE047"
                strokeWidth={breathNum >= 15 ? '2' : '1.1'}
                strokeDasharray={breathNum >= 15 ? undefined : '4 4'}
                opacity={breathNum >= 15 ? 0.92 : 0.52}
              />

              {/* Translucent 3D Faces of Sun & Earth Tetrahedra */}
              {TETRA_FACES.map(([a, b, c], idx) => (
                <polygon
                  key={`sf-${idx}`}
                  points={`${sunPts[a].x.toFixed(1)},${sunPts[a].y.toFixed(1)} ${sunPts[b].x.toFixed(1)},${sunPts[b].y.toFixed(1)} ${sunPts[c].x.toFixed(1)},${sunPts[c].y.toFixed(1)}`}
                  fill="rgba(251,191,36,0.06)"
                />
              ))}
              {TETRA_FACES.map(([a, b, c], idx) => (
                <polygon
                  key={`ef-${idx}`}
                  points={`${earthPts[a].x.toFixed(1)},${earthPts[a].y.toFixed(1)} ${earthPts[b].x.toFixed(1)},${earthPts[b].y.toFixed(1)} ${earthPts[c].x.toFixed(1)},${earthPts[c].y.toFixed(1)}`}
                  fill="rgba(34,211,238,0.06)"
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
                    opacity="0.4"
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
                    opacity="0.4"
                  />
                );
              })}

              {/* Central Vertical Prana Tube & Gender-Aware Inner Meditator Silhouette */}
              <line
                x1={topTube.x}
                y1={topTube.y}
                x2={botTube.x}
                y2={botTube.y}
                stroke="#A5F3FC"
                strokeWidth="3"
                opacity="0.78"
              />
              {polarity === 'female' ? (
                <g>
                  <circle
                    cx="140"
                    cy="107"
                    r="6.8"
                    fill="rgba(103,232,249,0.18)"
                    stroke="rgba(103,232,249,0.55)"
                    strokeWidth="1"
                  />
                  <path
                    d="M132 107 C130 115 129 122 132 126 M148 107 C150 115 151 122 148 126"
                    fill="none"
                    stroke="rgba(103,232,249,0.45)"
                    strokeWidth="1"
                  />
                  <path
                    d="M127 128 C131 119 149 119 153 128 L164 164 C168 171 155 176 140 176 C125 176 112 171 116 164 Z"
                    fill="rgba(34,211,238,0.10)"
                    stroke="rgba(103,232,249,0.4)"
                    strokeWidth="1"
                  />
                </g>
              ) : (
                <g>
                  <circle
                    cx="140"
                    cy="107"
                    r="7.2"
                    fill="rgba(253,230,138,0.18)"
                    stroke="rgba(251,191,36,0.55)"
                    strokeWidth="1"
                  />
                  <path
                    d="M122 126 C127 117 153 117 158 126 L167 164 C171 172 156 176 140 176 C124 176 109 172 113 164 Z"
                    fill="rgba(251,191,36,0.10)"
                    stroke="rgba(251,191,36,0.4)"
                    strokeWidth="1"
                  />
                </g>
              )}

              {/* Breathing Golden Prana Heart Sphere */}
              <circle
                cx="140"
                cy={breathNum >= 14 ? 133 : 146}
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
                    strokeWidth="2.6"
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
                    strokeWidth="2.6"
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
                  r={idx === 0 ? 4.4 : pt.z >= 0 ? 3.6 : 2.2}
                  fill="#FDE68A"
                  opacity={pt.z >= 0 || idx === 0 ? 1 : 0.45}
                />
              ))}
              {earthPts.map((pt, idx) => (
                <circle
                  key={`ev-${idx}`}
                  cx={pt.x}
                  cy={pt.y}
                  r={idx === 0 ? 4.4 : pt.z >= 0 ? 3.6 : 2.2}
                  fill="#67E8F9"
                  opacity={pt.z >= 0 || idx === 0 ? 1 : 0.45}
                />
              ))}

              {/* Ön Sivri Köşe İşaretçisi (1-14. nefeslerde sabit cinsiyet yönelimini net gösterir) */}
              {!isSpinning && (
                <g>
                  <circle
                    cx={frontTip.x}
                    cy={frontTip.y}
                    r="8"
                    fill="none"
                    stroke={frontTipColor}
                    strokeWidth="1.6"
                    opacity="0.95"
                  />
                  <line
                    x1={frontTip.x + 8}
                    y1={frontTip.y}
                    x2={frontTip.x + 22}
                    y2={frontTip.y}
                    stroke={frontTipColor}
                    strokeWidth="1.4"
                  />
                  <rect
                    x={frontTip.x + 23}
                    y={frontTip.y - 9}
                    width="76"
                    height="18"
                    rx="6"
                    fill="rgba(8,12,20,0.9)"
                    stroke={frontTipColor}
                    strokeWidth="1"
                  />
                  <text
                    x={frontTip.x + 61}
                    y={frontTip.y + 3}
                    textAnchor="middle"
                    fill={frontTipColor}
                    fontSize="7.5"
                    fontWeight="800"
                  >
                    {frontTipLabel}
                  </text>
                </g>
              )}
            </svg>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-2 mb-5">
            {[1, 7, 14, 15, 16, 18].map((b) => (
              <button
                key={b}
                type="button"
                onClick={() => {
                  setBreathNum(b);
                  if (b < 15) {
                    setYawSun(0);
                    setYawEarth(0);
                  }
                }}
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

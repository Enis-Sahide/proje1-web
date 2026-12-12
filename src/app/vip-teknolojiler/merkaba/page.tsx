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
  Hexagon,
  ShieldAlert,
  BookOpen,
  ChevronDown,
  ChevronUp,
  Heart,
  Hand,
  Wind,
  Sparkles,
  AlertTriangle,
} from 'lucide-react';

type MerkabaPolarity = 'female' | 'male';

const STORAGE_KEY = '@7layers_merkaba_polarity';

interface MerkabaStepMeta {
  range: [number, number];
  title: string;
  breathMode: string;
  mudra: string;
  desc: string;
}

const MERKABA_STEPS: MerkabaStepMeta[] = [
  {
    range: [1, 2],
    title: '1–2. Nefes: Zihinsel & Elektriksel Devre Temizliği',
    breathMode: 'Burundan 7 sn Al • Burundan 7 sn Ver',
    mudra: 'Başparmak + İşaret Parmağı uçları birleşik',
    desc: 'Seçtiğiniz Dişil/Eril piramit hizasını sabit tutun. Nefes alırken beyaz ışıkla dolun, verirken piramitlerin içindeki yorgun elektriğin temizlendiğini hayal edin.',
  },
  {
    range: [3, 4],
    title: '3–4. Nefes: Duygusal & Manyetik Devre Temizliği',
    breathMode: 'Burundan 7 sn Al • Burundan 7 sn Ver',
    mudra: 'Başparmak + Orta Parmak uçları birleşik',
    desc: 'Parmak mudranızı orta parmağa geçirin. Piramitler sabit dururken nefesinizle duygusal alanınızdaki ağırlıkların çözülüp parladığını imgeleyin.',
  },
  {
    range: [5, 6],
    title: '5–6. Nefes: Fiziksel Kutup Dengelemesi',
    breathMode: 'Burundan 7 sn Al • Burundan 7 sn Ver',
    mudra: 'Başparmak + Yüzük Parmağı uçları birleşik',
    desc: 'Parmak mudranızı yüzük parmağına geçirin. İlk 6 nefeslik arınma tamamlanırken tüm geometrik hatların berrak kristale dönüştüğünü hissedin.',
  },
  {
    range: [7, 13],
    title: '7–13. Nefes: Prana Tüpü & Altın Leonardo Küresi',
    breathMode: 'Burundan 7 sn Al • Burundan 7 sn Ver (Küresel Işık Nefesi)',
    mudra: 'Başparmak + İşaret + Orta Parmak (3 parmak birleşik)',
    desc: 'Tepeden (Taç) ve tabandan (Kök) aynı anda giren beyaz ışık sütununun omurgadaki tüpten akıp göbekte buluştuğunu, her nefes verişte tüm bedeninizi saran dev bir altın küreye büyüdüğünü imgeleyin.',
  },
  {
    range: [14, 14],
    title: '14. Nefes: Kalp Çakrasına Yükseliş (Koşulsuz Sevgi / Mesih Bilinci)',
    breathMode: 'Burundan 7 sn Al • Burundan 7 sn Ver',
    mudra: 'Başparmak + İşaret + Orta Parmak birleşik',
    desc: 'Nefes alırken göbek hizasındaki parlak altın ışık küresinin merkezini göğüs ortasına (4. Katman • Kalp Çakrası) yükseltin ve kalbinizde derin bir sevgi/şefkat uyandırın.',
  },
  {
    range: [15, 15],
    title: '15. Nefes: Eşit Hızda (1:1) İlk Ateşleme Komutu',
    breathMode: 'Burundan 7 sn Al • DUDAKLARI BÜZEREK BASINÇLI ÜFLE (7 sn)',
    mudra: '3 parmak birleşik • Zihinsel Komut: "Eşit hızda zıt yönlere dön"',
    desc: 'Nefes alırken "Eşit hızda dön" niyetini koyun. Nefes verirken dudaklarınızda küçük bir delik bırakıp basınçlı üfleyerek piramitlerin 1:1 eşit hızda zıt dönüşünü başlatın.',
  },
  {
    range: [16, 16],
    title: '16. Nefes: 34/21 Fibonacci Hızı & 16,7m Işık Diski Açılımı',
    breathMode: 'Burundan 7 sn Al • DUDAKLARI BÜZEREK GÜÇLÜCE ÜFLE (7 sn)',
    mudra: '3 parmak birleşik • Zihinsel Komut: "34 / 21 Fibonacci hızında dön"',
    desc: 'Dudaklarınızı büzüp güçlüce üflerken dönüş 34/21 oranına hızlanır ve kuyruk sokumu hizasından dışarıya yaklaşık 16,7 metre (55 feet) çapında altın ışık diski aniden açılır!',
  },
  {
    range: [17, 17],
    title: '17. Nefes: 9/10 Işık Hızında Sabitleme',
    breathMode: 'Burundan 7 sn Al • DUDAKLARI BÜZEREK BASINÇLI ÜFLE (7 sn)',
    mudra: '3 parmak birleşik • Zihinsel Komut: "Işık hızının 9/10\'unda sabitlen"',
    desc: 'Üçüncü kez dudaklarınızı büzüp üfleyerek 34/21 dönüşünü ışık hızının 9/10\'unda sarsılmaz ve pürüzsüz bir ışık aracına sabitleyin.',
  },
  {
    range: [18, 18],
    title: '18. Nefes: Yüksek Boyut Rezonans Mührü & Dingin Gözlem',
    breathMode: 'Yumuşak ve Doğal Burun Nefesi',
    mudra: 'Eller serbestçe kucakta veya kalp önünde dinlenir',
    desc: 'Merkaba ışık aracınız aktif ve sabit hızda dönüyor. Gözleriniz kapalı halde birkaç dakika bu yüksek frekanslı huzur alanında sessizce dinlenin.',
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
  const [guideOpen, setGuideOpen] = useState(false);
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

      if (breathRef.current === 15) {
        setYawSun((a) => (a + 0.024) % (Math.PI * 2));
        setYawEarth((a) => (a - 0.024 + Math.PI * 2) % (Math.PI * 2));
      } else if (breathRef.current === 16) {
        setYawSun((a) => (a + 0.041) % (Math.PI * 2));
        setYawEarth((a) => (a - 0.0253 + Math.PI * 2) % (Math.PI * 2));
      } else if (breathRef.current >= 17) {
        setYawSun((a) => (a + 0.051) % (Math.PI * 2));
        setYawEarth((a) => (a - 0.0315 + Math.PI * 2) % (Math.PI * 2));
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
  const isBlowBreath = breathNum >= 15 && breathNum <= 17;
  const breathWave = isActive ? (isInhale ? progress : 1 - progress) : 0.35;
  const tetraRadius = isSpinning ? 96 : 94 + breathWave * 4;

  const discRadius = breathNum >= 16 ? 128 : breathNum === 15 ? 104 : breathNum >= 7 ? 78 : 50;
  const discRy = Math.round(discRadius * SIN_TILT);

  const sunPts = computeTetraVertices(tetraRadius, yawSun, true, polarity);
  const earthPts = computeTetraVertices(tetraRadius, yawEarth, false, polarity);
  const topTube = project3D({ x: 0, y: 118, z: 0 });
  const botTube = project3D({ x: 0, y: -118, z: 0 });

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
            title={soundEnabled ? 'Sesli Sinyali Kapat' : 'Sesli Sinyali Aç'}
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

        {/* TIKLANINCA AÇILIR KAPSAMLI BAŞLANGIÇ REHBERİ */}
        <div className="mb-6 rounded-2xl border border-amber-400/35 bg-gradient-to-br from-cyan-950/40 via-black/75 to-amber-950/25 backdrop-blur-xl overflow-hidden shadow-[0_0_40px_rgba(34,211,238,0.08)]">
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
                  <span>Hiç Bilmeyenler İçin Adım Adım Merkaba Uygulama Rehberi</span>
                  <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-amber-400/20 text-amber-200 border border-amber-400/30">
                    {guideOpen ? 'Kapat' : 'Tıkla & Oku'}
                  </span>
                </div>
                <p className="text-xs text-cyan-100/65 mt-0.5">
                  Oturuş duruşu, parmak mudraları, Dişil/Eril yönelim farkı ve 18 nefesin tüm sırları
                </p>
              </div>
            </div>
            <div className="text-amber-300 shrink-0">
              {guideOpen ? <ChevronUp size={22} /> : <ChevronDown size={22} />}
            </div>
          </button>

          {guideOpen && (
            <div className="px-5 pb-6 pt-2 border-t border-white/10 space-y-4 text-xs md:text-sm text-white/80 leading-relaxed">
              {/* 1. Merkaba Nedir */}
              <div className="p-4 rounded-xl bg-white/[0.04] border border-white/10">
                <h3 className="font-extrabold text-cyan-300 flex items-center gap-2 mb-1.5 text-sm">
                  <Sparkles size={16} /> 1. Merkaba Nedir ve Ne İşe Yarar?
                </h3>
                <p>
                  Kadim Mısır ve ezoterik kaynaklarda <strong className="text-white">Mer</strong> (zıt yönlerde dönen özel ışık alanı),{' '}
                  <strong className="text-white">Ka</strong> (ruh/bilinç) ve <strong className="text-white">Ba</strong> (fiziksel beden) anlamına gelir.
                  Her insanın bedeninin etrafında iç içe geçmiş iki adet 3 boyutlu üçgen piramitten (<strong className="text-amber-300">Yıldız Tetrahedron</strong>) oluşan geometrik bir enerji alanı vardır.
                  Bu 18 nefeslik kadim çalışma (<em>Yaşam Çiçeği</em> protokolü), uyku halindeki bu ışık alanını kalp frekansı ve prana nefesiyle uyandırarak zihinsel berraklık, aura koruması ve yüksek bilinç dengesi sağlar.
                </p>
              </div>

              {/* 2. Hazırlık & Oturuş */}
              <div className="p-4 rounded-xl bg-white/[0.04] border border-white/10">
                <h3 className="font-extrabold text-amber-300 flex items-center gap-2 mb-1.5 text-sm">
                  <Heart size={16} /> 2. Başlamadan Önce Oturuş, Hazırlık ve En Önemli Şart
                </h3>
                <ul className="list-disc pl-5 space-y-1.5">
                  <li>
                    <strong className="text-white">Dik Omurga:</strong> Sessiz bir odada sandalyede (ayak tabanlarınız yere düz basacak şekilde) veya yerde bağdaş kurarak <strong className="text-white">omurganız dik</strong> oturun.
                  </li>
                  <li>
                    <strong className="text-white">Dil ve Gözler:</strong> Dilinizin ucunu üst ön dişlerinizin hemen arkasındaki damağa hafifçe değdirin. Ekrandaki yönelimi inceledikten sonra gözlerinizi kapatıp ses sinyallerini (<code className="text-cyan-300">432 Hz</code> nefes al, <code className="text-amber-300">396 Hz</code> nefes ver, <code className="text-emerald-300">528 Hz</code> ateşleme) takip edebilirsiniz.
                  </li>
                  <li>
                    <strong className="text-rose-300">Kalp Niyeti (Olmazsa Olmaz):</strong> Merkaba mekanik bir jimnastik değildir; başlamadan önce kalbinizde sevdiğiniz birine, doğaya veya Yaradan&apos;a karşı <strong className="text-white">gerçek bir sevgi, şükür ve şefkat hissi</strong> uyandırın. Koşulsuz sevgi frekansı olmadan Merkaba alanı ateşlenmez.
                  </li>
                </ul>
              </div>

              {/* 3. Dişil & Eril Farkı */}
              <div className="p-4 rounded-xl bg-white/[0.04] border border-white/10">
                <h3 className="font-extrabold text-cyan-300 flex items-center gap-2 mb-1.5 text-sm">
                  <Hexagon size={16} /> 3. Kadın (♀ Dişil) ve Erkek (♂ Eril) Seçimi Neden Farklıdır?
                </h3>
                <p className="mb-2">
                  İnsan bedeninin elektromanyetik kutupları cinsiyete göre ters yönlü yerleşir. Gözünüzü kapattığınızda bedeninizin etrafındaki iki dev piramidi şu şekilde hayal etmelisiniz:
                </p>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <div className="p-3 rounded-lg bg-cyan-500/10 border border-cyan-400/30">
                    <div className="font-bold text-cyan-200 mb-1">♀ Kadınlar (Dişil Merkaba)</div>
                    <p className="text-xs text-cyan-100/80">
                      Ucu aşağı (toprağa) bakan <strong className="text-cyan-300">Turkuaz Dünya</strong> piramidinin <strong>1 sivri köşesi tam göğsünüzün önünde</strong>, düz kenarı sırtınızdadır. Ucu yukarı bakan <strong className="text-amber-300">Altın Güneş</strong> piramidinin ise düz kenarı önünüzde, sivri köşesi sırt arkasındadır.
                    </p>
                  </div>
                  <div className="p-3 rounded-lg bg-amber-500/10 border border-amber-400/30">
                    <div className="font-bold text-amber-200 mb-1">♂ Erkekler (Eril Merkaba)</div>
                    <p className="text-xs text-amber-100/80">
                      Ucu yukarı (gökyüzüne) bakan <strong className="text-amber-300">Altın Güneş</strong> piramidinin <strong>1 sivri köşesi tam göğsünüzün önünde</strong>, düz kenarı sırtınızdadır. Ucu aşağı bakan <strong className="text-cyan-300">Turkuaz Dünya</strong> piramidinin ise düz kenarı önünüzde, sivri köşesi sırt arkasındadır.
                    </p>
                  </div>
                </div>
              </div>

              {/* 4. Parmak Mudraları */}
              <div className="p-4 rounded-xl bg-white/[0.04] border border-white/10">
                <h3 className="font-extrabold text-amber-300 flex items-center gap-2 mb-2 text-sm">
                  <Hand size={16} /> 4. Parmak Mudraları (El Duruşları Tablosu)
                </h3>
                <p className="text-xs text-white/70 mb-2.5">
                  Avuç içleriniz dizlerinizin üzerinde yukarı bakarken her iki elinizde aynı anda şu parmak uçlarını hafifçe birbirine değdirin (diğer parmaklar rahat ve birbirine değmeden açık kalsın):
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                  <div className="p-2.5 rounded-lg bg-black/50 border border-white/10">
                    <strong className="text-cyan-300">1. ve 2. Nefes:</strong> Başparmak + <strong>İşaret</strong> parmağı
                  </div>
                  <div className="p-2.5 rounded-lg bg-black/50 border border-white/10">
                    <strong className="text-cyan-300">3. ve 4. Nefes:</strong> Başparmak + <strong>Orta</strong> parmak
                  </div>
                  <div className="p-2.5 rounded-lg bg-black/50 border border-white/10">
                    <strong className="text-cyan-300">5. ve 6. Nefes:</strong> Başparmak + <strong>Yüzük</strong> parmağı
                  </div>
                  <div className="p-2.5 rounded-lg bg-black/50 border border-white/10">
                    <strong className="text-amber-300">7. – 17. Nefesler:</strong> Başparmak + <strong>İşaret + Orta</strong> (3 parmak birleşik)
                  </div>
                </div>
              </div>

              {/* 5. 18 Nefesin Adım Adım Tam Akışı */}
              <div className="p-4 rounded-xl bg-white/[0.04] border border-white/10 space-y-2.5">
                <h3 className="font-extrabold text-cyan-300 flex items-center gap-2 text-sm">
                  <Wind size={16} /> 5. 18 Nefes Adım Adım Nasıl Uygulanır?
                </h3>
                <div className="space-y-2 text-xs md:text-[13px]">
                  <p>
                    <strong className="text-cyan-200">• 1–6. Nefesler (Temizlik – Burundan Al / Burundan Ver):</strong>{' '}
                    Burnunuzdan <code className="text-white">7 saniye</code> derin ve dengeli nefes alın, bekletmeden burnunuzdan <code className="text-white">7 saniye</code> verin. Bu aşamada piramitler dönmez; kendi cinsiyet hizanızda sabit dururken içlerindeki durağan enerjinin temizlenip parladığını hayal edin.
                  </p>
                  <p>
                    <strong className="text-cyan-200">• 7–13. Nefesler (Prana Tüpü & Altın Küre – Burundan Al / Burundan Ver):</strong>{' '}
                    Artık omurganız boyunca uzanan parlak beyaz bir <strong>Işık Tüpü</strong> hayal edin. Nefes alırken hem başınızın tepesinden hem kuyruk sokumundan giren iki beyaz ışık sütununun <strong>göbek deliğinizin hizasında</strong> çarpışıp altın bir ışık topu oluşturduğunu; nefes verirken bu altın kürenin her nefeste büyüyerek 13. nefeste tüm bedeninizi içine alan dev bir ışık küresine dönüştüğünü imgeleyin.
                  </p>
                  <p>
                    <strong className="text-amber-200">• 14. Nefes (Kalp Merkezine Yükseliş – Burundan Al / Burundan Ver):</strong>{' '}
                    Nefes alırken göbek merkezindeki bu parlak altın ışık küresini <strong>göğsünüzün tam ortasına (Kalp Çakrasına)</strong> yukarı taşıyın. Kalbinizdeki koşulsuz sevgi ve şükür hissini tüm küreye yayın.
                  </p>
                  <p>
                    <strong className="text-amber-300">• 15. Nefes (1:1 Eşit Hız Ateşlemesi – Burundan Al / BÜZÜLÜ DUDAKTAN ÜFLE):</strong>{' '}
                    Burnunuzdan nefes alırken içinizden <em>&quot;Yıldız tetrahedronlarım eşit hızda zıt yönlere dön&quot;</em> komutunu verin. Nefes verirken <strong>dudaklarınızı küçük bir delik kalacak şekilde hafifçe büzüp basınçlı bir şekilde üfleyerek (7 sn)</strong> piramitlerin eşit hızda dönmeye başladığını hissedin.
                  </p>
                  <p>
                    <strong className="text-amber-300">• 16. Nefes (34/21 Fibonacci Hızı & 16,7m Disk – Burundan Al / BÜZÜLÜ DUDAKTAN ÜFLE):</strong>{' '}
                    Burnunuzdan nefes alırken içinizden <em>&quot;34&apos;e 21 Fibonacci hızında dön&quot;</em> komutunu verin. Yine <strong>dudaklarınızı büzüp güçlüce üflerken</strong> dönüş hızlanır ve kuyruk sokumu hizasından dışarıya yaklaşık <strong>16,7 metre çapında altın bir ışık diski</strong> açılır.
                  </p>
                  <p>
                    <strong className="text-amber-300">• 17. Nefes (9/10 Işık Hızı Sabitlemesi – Burundan Al / BÜZÜLÜ DUDAKTAN ÜFLE):</strong>{' '}
                    Burnunuzdan nefes alırken içinizden <em>&quot;Işık hızının 9/10&apos;unda dengelen ve sabitlen&quot;</em> niyetini koyun. Üçüncü kez <strong>dudaklarınızı büzüp basınçlı üfleyerek</strong> ışık aracınızı sarsılmaz şekilde sabitleyin.
                  </p>
                  <p>
                    <strong className="text-emerald-300">• 18. Nefes (Mühür & Dinlenme – Doğal Burun Nefesi):</strong>{' '}
                    Yumuşak burun nefesine dönün, ellerinizi serbest bırakın. Sekans bittiğinde hemen ayağa kalkmayın; <strong>2–5 dakika</strong> gözleriniz kapalı halde kendi ışık alanınızın sessiz huzurunda dinlenin.
                  </p>
                </div>
              </div>

              {/* 6. Güvenlik Notları */}
              <div className="p-3.5 rounded-xl bg-amber-500/10 border border-amber-400/30 flex items-start gap-3">
                <AlertTriangle className="text-amber-300 shrink-0 mt-0.5" size={18} />
                <div className="text-xs text-amber-100/85">
                  <strong className="text-amber-200">İlk Kez Yapanlar İçin Önemli Not:</strong> Baş dönmesi veya yoğun karıncalanma hissederseniz nefesleri zorlamayın, gözlerinizi açıp doğal nefesinize dönün. İlk denemelerde 3 boyutlu şekli zihninizde kusursuz canlandıramasanız bile endişelenmeyin; <strong>niyetiniz, parmak mudranız ve kalbinizdeki sevgi frekansı</strong> çalışmanın işlemesi için yeterlidir. Araç kullanırken veya çok tok karnına uygulamayın.
                </div>
              </div>
            </div>
          )}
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
                <span className="text-cyan-300 font-semibold">Turkuaz Dünya</span> piramidinin sivri köşesi göğüs önünde (<strong className="text-cyan-200">ÖN UÇ</strong>), yukarı bakan{' '}
                <span className="text-amber-300 font-semibold">Altın Güneş</span> piramidinin ise düz kenarı önde, sivri köşesi sırt arkasındadır.
              </>
            ) : (
              <>
                <strong className="text-amber-300">♂ Eril Hiza Aktif:</strong> Yukarı bakan{' '}
                <span className="text-amber-300 font-semibold">Altın Güneş</span> piramidinin sivri köşesi göğüs önünde (<strong className="text-amber-200">ÖN UÇ</strong>), aşağı bakan{' '}
                <span className="text-cyan-300 font-semibold">Turkuaz Dünya</span> piramidinin ise düz kenarı önde, sivri köşesi sırt arkasındadır.
              </>
            )}
          </p>
        </div>

        {/* Canlı Aşama, Nefes Tekniği ve Mudra Kutusu */}
        <div className="bg-cyan-950/30 border border-cyan-500/35 p-4 rounded-2xl flex items-start gap-3.5 mb-8 backdrop-blur-md">
          <ShieldAlert className="text-cyan-400 shrink-0 mt-1" size={20} />
          <div className="text-xs md:text-sm text-cyan-100/85 leading-relaxed space-y-1.5 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <strong className="text-cyan-300">{currentMeta.title}</strong>
              <span
                className={`text-[11px] font-extrabold px-2.5 py-0.5 rounded-full border ${
                  isBlowBreath
                    ? 'bg-amber-500/25 border-amber-400 text-amber-200'
                    : 'bg-cyan-500/15 border-cyan-400/40 text-cyan-200'
                }`}
              >
                {currentMeta.breathMode}
              </span>
            </div>
            <p>{currentMeta.desc}</p>
            <div className="text-amber-300 font-semibold text-xs">
              ✋ El Mudrası / Niyet: {currentMeta.mudra}
            </div>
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
              {breathNum >= 17
                ? '9/10 Işık Hızı Sabit'
                : breathNum === 16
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
                ? 'Burundan Nefes Al (7 sn) • Işık Tüpten Merkeze Akıyor'
                : isBlowBreath
                ? 'Dudakları Büzerek Üfle (7 sn) • Merkaba Dönüşü Ateşleniyor!'
                : 'Burundan Nefes Ver (7 sn) • Yıldız Tetrahedron Işıkla Doluyor'}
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
              <circle
                cx="140"
                cy="140"
                r="104"
                fill="none"
                stroke="rgba(255,255,255,0.08)"
                strokeWidth="1"
                strokeDasharray="3 5"
              />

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

              <circle
                cx="140"
                cy={breathNum >= 14 ? 133 : 146}
                r={isInhale ? 11 + progress * 7 : 18 - progress * 7}
                fill="#FEF08A"
                opacity="0.92"
              />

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
            {[1, 3, 5, 7, 14, 15, 16, 17, 18].map((b) => (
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

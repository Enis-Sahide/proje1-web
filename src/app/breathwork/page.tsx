"use client";

import React, { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import {
  Play,
  Pause,
  RotateCcw,
  ArrowLeft,
  Volume2,
  VolumeX,
  Wind,
  Lock,
  Info,
  ChevronDown,
  ChevronUp,
  BookOpen,
  AlertTriangle,
  Sparkles,
  Flame,
  Activity,
  Droplet,
  Zap,
  Brain,
  Fingerprint,
  Hexagon,
  Eye,
  ArrowRight,
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useContent } from '@/lib/useContent';
import { ANCIENT_BREATH_GUIDES } from '@/data/ancientBreathGuides';

const ROLE_LEVELS: Record<string, number> = {
  free: 0,
  apprentice: 1,
  journeyman: 2,
  master: 3,
  admin: 999,
};

interface InteractiveLabMeta {
  id: string;
  title: string;
  subtitle: string;
  requiredRole: 'apprentice' | 'journeyman' | 'master';
  path: string;
  accentText: string;
  borderClass: string;
  bgGlowClass: string;
  Icon: React.ComponentType<{ size?: number; className?: string }>;
  badgeText: string;
}

const INTERACTIVE_LABS: InteractiveLabMeta[] = [
  {
    id: 'organ-sesleri',
    title: '6 Şifalı Organ Sesi (Liu Zi Jue)',
    subtitle: 'İnteraktif Taoist Organ & Duygu Arındırma Laboratuvarı',
    requiredRole: 'apprentice',
    path: '/vip-teknolojiler/organ-sesleri',
    accentText: 'text-teal-300',
    borderClass: 'border-teal-500/40 hover:border-teal-400',
    bgGlowClass: 'from-teal-500/15 to-emerald-500/10',
    Icon: Wind,
    badgeText: 'İnteraktif Organ Laboratuvarı',
  },
  {
    id: 'tummo',
    title: 'Tummo (İçsel Ateş & Vazo Nefesi)',
    subtitle: 'İnteraktif Tibet Termogenez & Kumbhaka Laboratuvarı',
    requiredRole: 'journeyman',
    path: '/vip-teknolojiler/tummo',
    accentText: 'text-orange-300',
    borderClass: 'border-orange-500/40 hover:border-orange-400',
    bgGlowClass: 'from-orange-500/15 to-red-500/10',
    Icon: Flame,
    badgeText: 'İnteraktif Ateş Laboratuvarı',
  },
  {
    id: 'mikrokozmik',
    title: 'Mikrokozmik Yörünge',
    subtitle: 'İnteraktif Du Mai & Ren Mai Meridyen Döngüsü',
    requiredRole: 'journeyman',
    path: '/vip-teknolojiler/mikrokozmik',
    accentText: 'text-blue-300',
    borderClass: 'border-blue-500/40 hover:border-blue-400',
    bgGlowClass: 'from-blue-500/15 to-purple-500/10',
    Icon: Activity,
    badgeText: 'İnteraktif Meridyen Laboratuvarı',
  },
  {
    id: 'goz-kanali',
    title: 'Göz Kanalı Nefesi (Altın Çiçek)',
    subtitle: 'İnteraktif Optik Prana, Kiyazma & Kristal Saray Simyası',
    requiredRole: 'master',
    path: '/vip-teknolojiler/goz-kanali',
    accentText: 'text-amber-300',
    borderClass: 'border-amber-400/45 hover:border-amber-300',
    bgGlowClass: 'from-amber-500/15 to-cyan-500/10',
    Icon: Eye,
    badgeText: 'İnteraktif Optik Prana Laboratuvarı',
  },
  {
    id: 'bone-marrow',
    title: 'Kemik İliği Nefesi (Xi Sui Jing)',
    subtitle: 'İnteraktif Gözenek Emilimi & Chi Presleme Simyası',
    requiredRole: 'master',
    path: '/vip-teknolojiler/bone-marrow',
    accentText: 'text-rose-300',
    borderClass: 'border-rose-500/40 hover:border-rose-400',
    bgGlowClass: 'from-rose-500/15 to-amber-500/10',
    Icon: Droplet,
    badgeText: 'İnteraktif Nei Kung Laboratuvarı',
  },
  {
    id: 'epifiz-pompa',
    title: 'Epifiz Kristal Pompa (Maha Bandha)',
    subtitle: 'İnteraktif Üçlü Kilit & Serebrospinal Sıvı Aktivasyonu',
    requiredRole: 'master',
    path: '/vip-teknolojiler/epifiz-pompa',
    accentText: 'text-violet-300',
    borderClass: 'border-violet-500/40 hover:border-violet-400',
    bgGlowClass: 'from-violet-500/15 to-indigo-500/10',
    Icon: Zap,
    badgeText: 'İnteraktif Epifiz Laboratuvarı',
  },
  {
    id: 'silva',
    title: 'Silva Teta Zihin Ekranı',
    subtitle: 'İnteraktif 6 Hz Teta İnişi & Zihinsel Ayna Kodlaması',
    requiredRole: 'master',
    path: '/vip-teknolojiler/silva',
    accentText: 'text-emerald-300',
    borderClass: 'border-emerald-500/40 hover:border-emerald-400',
    bgGlowClass: 'from-emerald-500/15 to-teal-500/10',
    Icon: Brain,
    badgeText: 'İnteraktif Teta Laboratuvarı',
  },
  {
    id: 'rahmani',
    title: 'Kimatik Zikir & Sufi Nefes',
    subtitle: 'İnteraktif Habs-i Dem & Chladni Çakra Su Geometrisi',
    requiredRole: 'master',
    path: '/vip-teknolojiler/rahmani',
    accentText: 'text-[#FDE68A]',
    borderClass: 'border-[#D4AF37]/45 hover:border-[#D4AF37]',
    bgGlowClass: 'from-[#D4AF37]/15 to-amber-500/10',
    Icon: Fingerprint,
    badgeText: 'İnteraktif Kimatik Laboratuvar',
  },
  {
    id: 'merkaba',
    title: '3D Merkaba Uyanışı',
    subtitle: 'İnteraktif Dişil / Eril Yıldız Tetrahedron & 18 Küresel Nefes',
    requiredRole: 'master',
    path: '/vip-teknolojiler/merkaba',
    accentText: 'text-cyan-300',
    borderClass: 'border-cyan-500/40 hover:border-cyan-400',
    bgGlowClass: 'from-cyan-500/15 to-amber-500/10',
    Icon: Hexagon,
    badgeText: '3D Kutsal Geometri Laboratuvarı',
  },
];

const TIER_SECTIONS: Array<{
  key: 'free' | 'apprentice' | 'journeyman' | 'master';
  minLevel: number;
  badge: string;
  title: string;
  subtitle: string;
  lockText: string;
  accentBorder: string;
  accentPill: string;
}> = [
  {
    key: 'free',
    minLevel: 0,
    badge: 'Arayışta • Herkese Açık',
    title: '1. Kademe: Temel Sinir Sistemi & Denge Nefesleri',
    subtitle: 'Diyafram kontrolünü kuran, Vagus sinirini yatıştıran ve günlük zihinsel denge sağlayan güvenli başlangıç pratikleri.',
    lockText: 'Herkese Açık',
    accentBorder: 'border-amber-500/25',
    accentPill: 'bg-amber-500/15 text-amber-200 border-amber-400/35',
  },
  {
    key: 'apprentice',
    minLevel: 1,
    badge: '1. Derece • Çırak Seviyesi ve Üstü',
    title: '2. Kademe: Kanal Temizliği, Ön Beyin & Organ Arınması',
    subtitle: 'İda-Pingala enerji hatlarını ve ön beyni temizleyen klasik Pranayamalar (Ujjayi, Nadi Shodhana, Sitali, Kapalabhati, Bhramari) ve 6 Şifalı Organ Sesi laboratuvarı.',
    lockText: 'Çırak Seviyesi (1. Derece) Mührü Gerekmektedir',
    accentBorder: 'border-rose-500/30',
    accentPill: 'bg-rose-500/15 text-rose-200 border-rose-400/35',
  },
  {
    key: 'journeyman',
    minLevel: 2,
    badge: '2. Derece • Kalfa Seviyesi ve Üstü',
    title: '3. Kademe: Güneş-Ay Kutupları, İçsel Ateş & Omurga Döngüsü',
    subtitle: 'Surya/Chandra Bhedana, Taoist Ters Nefes, Tibet 9 Arındırıcı Nefes, Kriya Sushumna Omurga çekişi ile Tummo ve Mikrokozmik Yörünge laboratuvarları.',
    lockText: 'Kalfa Seviyesi (2. Derece) Mührü Gerekmektedir',
    accentBorder: 'border-emerald-500/30',
    accentPill: 'bg-emerald-500/15 text-emerald-200 border-emerald-400/35',
  },
  {
    key: 'master',
    minLevel: 3,
    badge: '3. Derece • Usta Seviyesi',
    title: '4. Kademe: Kristal Saray, Üçlü Kilit & 3D Işık Bedeni',
    subtitle: 'Göz Kanalı (Altın Çiçek), Kemik İliği Chi presleme, Epifiz Kristal Pompa, 6 Hz Silva Teta ekranı, Kimatik Zikir ve 3D Merkaba simya laboratuvarları.',
    lockText: 'Usta Seviyesi (3. Derece) Mührü Gerekmektedir',
    accentBorder: 'border-purple-500/35',
    accentPill: 'bg-purple-500/15 text-purple-200 border-purple-400/40',
  },
];

function classifyBreathPhase(name: string): 'inhale' | 'hold' | 'exhale' | 'rest' {
  if (
    name.includes('AL') ||
    name.includes('DOLUM') ||
    name.includes('IŞIK ÇEK') ||
    name.includes('YUKARI')
  ) {
    return 'inhale';
  }
  if (
    name.includes('TUT') ||
    name.includes('PRES') ||
    name.includes('KİLİDİ') ||
    name.includes('ODAK')
  ) {
    return 'hold';
  }
  if (
    name.includes('VER') ||
    name.includes('İÇ ÇEK') ||
    name.includes('YAY') ||
    name.includes('AT') ||
    name.includes('AŞAĞI')
  ) {
    return 'exhale';
  }
  return 'rest';
}

export default function BreathworkPage() {
  const { user, role } = useAuth();
  const { data: techData } = useContent<any[]>('/api/content/breathwork?v=3');
  const TECHNIQUES = techData ?? [];

  const [activeTech, setActiveTech] = useState<any>(null);
  const [isGuideOpen, setIsGuideOpen] = useState(false);
  const [openTechGuideId, setOpenTechGuideId] = useState<string | null>(null);
  const [playerDetailOpen, setPlayerDetailOpen] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [isPlaying, setIsPlaying] = useState(false);
  const [phaseIndex, setPhaseIndex] = useState(0);
  const [timeLeft, setTimeLeft] = useState(0);
  const [roundCount, setRoundCount] = useState(0);
  const [progress, setProgress] = useState(0);
  const [elapsedMs, setElapsedMs] = useState(0);

  const phaseIndexRef = useRef(phaseIndex);
  const activeTechRef = useRef(activeTech);
  const isPlayingRef = useRef(isPlaying);
  const soundRef = useRef(soundEnabled);
  const audioCtxRef = useRef<AudioContext | null>(null);

  useEffect(() => {
    phaseIndexRef.current = phaseIndex;
    activeTechRef.current = activeTech;
    isPlayingRef.current = isPlaying;
    soundRef.current = soundEnabled;
  }, [phaseIndex, activeTech, isPlaying, soundEnabled]);

  const playCue = (phaseName: string) => {
    if (!soundRef.current || typeof window === 'undefined') return;
    try {
      const Ctx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!Ctx) return;
      if (!audioCtxRef.current) audioCtxRef.current = new Ctx();
      const ctx = audioCtxRef.current;
      if (ctx.state === 'suspended') void ctx.resume();
      const kind = classifyBreathPhase(phaseName);
      const freq =
        kind === 'inhale' ? 432 : kind === 'hold' ? 528 : kind === 'exhale' ? 396 : 285;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, ctx.currentTime);
      gain.gain.setValueAtTime(0.08, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.4);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.4);
    } catch {
      // ignore
    }
  };

  useEffect(() => {
    if (!isPlaying || !activeTech) return;

    let animationFrame: number;
    let startTime = Date.now() - elapsedMs;
    let currentDuration = activeTech.phases[phaseIndex].time * 1000;

    const tick = () => {
      const now = Date.now();
      const elapsed = now - startTime;
      let p = elapsed / currentDuration;

      if (p >= 1) {
        p = 0;
        startTime = now;
        setElapsedMs(0);
        const nextIndex = (phaseIndexRef.current + 1) % activeTechRef.current.phases.length;
        setPhaseIndex(nextIndex);
        phaseIndexRef.current = nextIndex;
        currentDuration = activeTechRef.current.phases[nextIndex].time * 1000;
        playCue(activeTechRef.current.phases[nextIndex].name);
        if (nextIndex === 0) {
          setRoundCount((r) => r + 1);
        }
      } else {
        setElapsedMs(elapsed);
      }

      setProgress(Math.min(1, Math.max(0, p)));
      setTimeLeft(Math.max(0, Math.ceil((currentDuration - elapsed) / 1000)));

      animationFrame = requestAnimationFrame(tick);
    };

    animationFrame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(animationFrame);
  }, [isPlaying, activeTech, phaseIndex]);

  const handleOpenTech = (tech: any) => {
    setIsPlaying(false);
    setActiveTech(tech);
    setPhaseIndex(0);
    setTimeLeft(tech.phases[0].time);
    setRoundCount(0);
    setElapsedMs(0);
    setProgress(0);
    setPlayerDetailOpen(false);
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  };

  const handleBackToList = () => {
    setIsPlaying(false);
    setActiveTech(null);
    setElapsedMs(0);
    setProgress(0);
    setRoundCount(0);
  };

  const togglePlay = () => {
    if (!activeTech) return;
    if (!isPlaying) {
      playCue(activeTech.phases[phaseIndex].name);
    }
    setIsPlaying((p) => !p);
  };

  const handleReset = () => {
    if (!activeTech) return;
    setIsPlaying(false);
    setPhaseIndex(0);
    setTimeLeft(activeTech.phases[0].time);
    setRoundCount(0);
    setElapsedMs(0);
    setProgress(0);
  };

  // Kompakt ve zarif nefes ölçeği (taşma yapmayan 1.0 -> 1.24 aralığı)
  const getCompactScale = () => {
    if (!activeTech || !isPlaying) return 1;
    const currentKind = classifyBreathPhase(activeTech.phases[phaseIndex].name);
    if (currentKind === 'inhale') {
      return 1.0 + progress * 0.24;
    }
    if (currentKind === 'exhale') {
      return 1.24 - progress * 0.24;
    }
    const prevIndex = (phaseIndex - 1 + activeTech.phases.length) % activeTech.phases.length;
    const prevKind = classifyBreathPhase(activeTech.phases[prevIndex].name);
    return prevKind === 'inhale' ? 1.24 : 1.0;
  };

  const currentPhase = activeTech ? activeTech.phases[phaseIndex] : null;
  const userLevel = user ? (ROLE_LEVELS[role] ?? 0) : 0;
  const upgradeHref = user ? '/membership' : '/auth/login?redirect=/membership';

  // ── ODAKLANMIŞ AYRI PRANAYAMA UYGULAMA EKRANI ───────────────────────
  if (activeTech) {
    const guide = ANCIENT_BREATH_GUIDES[activeTech.id];
    const currentKind = currentPhase ? classifyBreathPhase(currentPhase.name) : 'rest';
    const phaseAccent =
      currentKind === 'inhale'
        ? '#FDE047'
        : currentKind === 'hold'
        ? '#C084FC'
        : '#38BDF8';

    return (
      <div className="min-h-screen pt-24 pb-24 px-6 relative bg-transparent">
        <div className="fixed inset-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-amber-950/30 via-black to-black -z-50" />

        <div className="max-w-3xl mx-auto relative z-10">
          <div className="flex justify-between items-center mb-8">
            <button
              type="button"
              onClick={handleBackToList}
              className="flex items-center text-white/65 hover:text-mystic-primary transition-colors cursor-pointer font-semibold text-sm"
            >
              <ArrowLeft size={20} className="mr-2" /> Nefes Çalışmalarına Dön
            </button>

            <button
              type="button"
              onClick={() => setSoundEnabled((s) => !s)}
              className="text-white/65 hover:text-white p-3 bg-white/5 rounded-full backdrop-blur-md cursor-pointer"
              title={soundEnabled ? 'Sesli Sinyali Kapat' : 'Sesli Sinyali Aç'}
            >
              {soundEnabled ? <Volume2 size={20} /> : <VolumeX size={20} />}
            </button>
          </div>

          <div className="text-center mb-6">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-500/15 border border-amber-500/35 text-amber-200 text-xs font-bold uppercase tracking-wider mb-3">
              <Wind size={13} /> Kadim Pranayama Laboratuvarı
            </span>
            <h1 className="text-2xl md:text-4xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-[#D4AF37] via-amber-100 to-[#D4AF37] py-1 mb-2 uppercase tracking-wider">
              {activeTech.name}
            </h1>
            <p className="text-amber-100/70 text-sm">{activeTech.desc}</p>
          </div>

          {/* Tıklanınca Açılır Uygulama Protokolü */}
          {guide && (
            <div className="mb-6 rounded-2xl border border-amber-400/35 bg-gradient-to-br from-amber-950/35 via-black/80 to-black backdrop-blur-xl overflow-hidden">
              <button
                type="button"
                onClick={() => setPlayerDetailOpen((o) => !o)}
                className="w-full flex items-center justify-between gap-3 px-5 py-3.5 text-left hover:bg-white/5 transition-colors cursor-pointer"
              >
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-xl bg-amber-400/15 border border-amber-400/35 text-amber-300 shrink-0">
                    <BookOpen size={18} />
                  </div>
                  <div>
                    <div className="text-sm font-extrabold text-white flex flex-wrap items-center gap-2">
                      <span>Uygulama Protokolü, Kadim Kökeni &amp; Uyarılar</span>
                      <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-amber-400/20 text-amber-200 border border-amber-400/30">
                        {playerDetailOpen ? 'Kapat' : 'Tıkla & Oku'}
                      </span>
                    </div>
                  </div>
                </div>
                <div className="text-amber-300 shrink-0">
                  {playerDetailOpen ? <ChevronUp size={20} /> : <ChevronDown size={20} />}
                </div>
              </button>

              {playerDetailOpen && (
                <div className="px-5 pb-5 pt-3 border-t border-white/10 space-y-2.5 text-xs md:text-sm text-white/80 leading-relaxed">
                  <p>
                    <strong className="text-amber-300">📜 Kadim Köken:</strong> {guide.origin}
                  </p>
                  <p>
                    <strong className="text-amber-300">🧘 Oturuş &amp; Tutuş:</strong> {guide.postureAndMudra}
                  </p>
                  <div className="space-y-1 bg-white/[0.03] p-3 rounded-xl border border-white/10">
                    <strong className="text-amber-300 block mb-1">🌬️ Adım Adım Uygulama Protokolü:</strong>
                    {guide.steps.map((st, idx) => (
                      <p key={idx} className="text-white/85">
                        {st}
                      </p>
                    ))}
                  </div>
                  <p>
                    <strong className="text-amber-300">⏱️ Önerilen Süre:</strong> {guide.durationTip}
                  </p>
                  <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-400/30 flex items-start gap-2.5 text-xs text-amber-100/90">
                    <AlertTriangle size={15} className="text-amber-300 shrink-0 mt-0.5" />
                    <span>
                      <strong className="text-amber-200">Dikkat:</strong> {guide.caution}
                    </span>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Kompakt & Zarif Nefes Oynatıcı Kartı */}
          <div className="bg-black/65 backdrop-blur-2xl border border-[#D4AF37]/30 rounded-[2.2rem] p-6 sm:p-8 shadow-[0_0_70px_rgba(212,175,55,0.1)] flex flex-col items-center justify-center">
            <div className="w-full flex flex-wrap items-center justify-between gap-2 text-xs font-bold mb-4">
              <span className="px-3.5 py-1.5 rounded-full bg-[#D4AF37]/15 border border-[#D4AF37]/40 text-[#FDE68A]">
                Tamamlanan Tur: {roundCount}
              </span>
              <div className="flex flex-wrap gap-1.5">
                {activeTech.phases.map((ph: any, idx: number) => (
                  <span
                    key={idx}
                    className={`px-2.5 py-1 rounded-full border text-[11px] ${
                      isPlaying && idx === phaseIndex
                        ? 'bg-amber-400 text-black border-amber-200 font-extrabold'
                        : 'bg-white/5 text-white/65 border-white/10'
                    }`}
                  >
                    {ph.name} {ph.time}s
                  </span>
                ))}
              </div>
            </div>

            <div className="text-center mb-2">
              <h2 className="text-base sm:text-xl font-extrabold text-white">
                {!isPlaying ? 'Hazır Olduğunuzda Başlatın' : currentPhase?.name}
              </h2>
              {isPlaying && (
                <div className="w-48 h-1.5 bg-white/10 rounded-full overflow-hidden mx-auto mt-2.5">
                  <div
                    className="h-full transition-all duration-75 rounded-full"
                    style={{ width: `${progress * 100}%`, backgroundColor: phaseAccent }}
                  />
                </div>
              )}
            </div>

            {/* Kompakt Kutsal Halka Nefes Küresi (176px) */}
            <div className="relative w-44 h-44 flex items-center justify-center my-5">
              <div
                className="absolute inset-1 rounded-full border border-dashed border-[#D4AF37]/35 transition-transform duration-100 ease-out"
                style={{ transform: `scale(${getCompactScale()})` }}
              />
              <div
                className="w-32 h-32 rounded-full bg-gradient-to-b from-[#D4AF37]/20 via-black/90 to-black border-2 transition-transform duration-100 ease-out flex flex-col items-center justify-center shadow-[0_0_35px_rgba(212,175,55,0.22)] px-2 text-center"
                style={{
                  transform: `scale(${getCompactScale()})`,
                  borderColor: isPlaying ? phaseAccent : '#D4AF37',
                }}
              >
                <span className="text-[10px] font-extrabold uppercase tracking-widest text-amber-200/80 mb-0.5">
                  {isPlaying ? currentPhase?.name : 'SÜRE'}
                </span>
                <span className="text-3xl font-black text-white">
                  {timeLeft}
                  <span className="text-xs font-bold text-white/55 ml-0.5">sn</span>
                </span>
              </div>
            </div>

            <div className="flex items-center gap-4 mt-2">
              <button
                type="button"
                onClick={togglePlay}
                className="p-4 bg-gradient-to-tr from-[#D4AF37] to-amber-300 rounded-full flex items-center justify-center text-black hover:scale-105 transition-transform shadow-[0_0_25px_rgba(212,175,55,0.4)] cursor-pointer"
              >
                {isPlaying ? <Pause size={26} /> : <Play size={26} className="ml-0.5" />}
              </button>
              <button
                type="button"
                onClick={handleReset}
                className="p-3 bg-white/10 hover:bg-white/20 rounded-full flex items-center justify-center text-white transition-colors cursor-pointer"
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

  // ── 4 KADEMELİ ANA LİSTE EKRANI ─────────────────────────────────────
  return (
    <div className="min-h-screen pt-24 px-4 pb-20 relative flex flex-col items-center bg-transparent">
      <div className="fixed inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-[#11052C]/35 via-black to-black -z-50" />

      <div className="max-w-5xl w-full relative z-10">
        <div className="mb-8 text-center md:text-left">
          <h1 className="text-3xl md:text-5xl font-extrabold text-mystic-primary mb-3 drop-shadow-md">
            Kadim Nefes &amp; İçsel Simya Akademisi
          </h1>
          <p className="text-mystic-text-muted text-base md:text-lg max-w-3xl">
            Temel Vagus regülasyonundan klasik Pranayama kanal arınmasına, Tummo içsel ateşinden 3 boyutlu Merkaba ışık aracına kadar tüm nefes ve enerji laboratuvarları inisiyasyon sırasıyla tek çatı altında.
          </p>
        </div>

        {/* Collapsible General Guidelines */}
        <div className="bg-white/5 border border-white/10 rounded-3xl p-5 mb-10 backdrop-blur-md relative overflow-hidden transition-all duration-300">
          <button
            onClick={() => setIsGuideOpen(!isGuideOpen)}
            className="w-full flex items-center justify-between font-bold text-white text-sm sm:text-base text-left focus:outline-none cursor-pointer"
          >
            <span className="flex items-center gap-3 text-mystic-accent">
              <Info className="text-mystic-accent animate-pulse" size={20} />
              Nefes ve Enerji Çalışmalarında Temel Kurallar
            </span>
            <ChevronDown
              className={`text-mystic-text-muted transition-transform duration-300 ${
                isGuideOpen ? 'rotate-180 text-white' : ''
              }`}
              size={20}
            />
          </button>
          {isGuideOpen && (
            <div className="mt-4 pt-4 border-t border-white/10 text-sm text-mystic-text-muted space-y-2.5 leading-relaxed">
              <p>• <strong className="text-white">Ortam ve Havalandırma:</strong> Çalışmaları sessiz, temiz ve önceden havalandırılmış bir odada uygulayın.</p>
              <p>• <strong className="text-white">Dik Omurga &amp; Dil Köprüsü:</strong> Enerji kanallarının rahatça akması için omurganız dik olsun; aksi belirtilmedikçe dilinizin ucunu üst damağa hafifçe değdirin.</p>
              <p>• <strong className="text-white">Açlık Durumu:</strong> Karın pompası ve kilit içeren pratikleri aç karnına veya yemekten en az 2 saat sonra yapın.</p>
              <p>• <strong className="text-white">Beden Sinyalleri:</strong> Baş dönmesi veya aşırı basınç hissederseniz zorlamayı bırakıp doğal nefesinize dönün.</p>
            </div>
          )}
        </div>

        {/* 4-Tier Grouped Practices & Interactive Laboratories */}
        <div className="space-y-12">
          {TIER_SECTIONS.map((tier) => {
            const tierTechs = TECHNIQUES.filter((t) => (t.requiredRole || 'free') === tier.key);
            const tierLabs = INTERACTIVE_LABS.filter((l) => l.requiredRole === tier.key);
            const hasTierAccess = tier.minLevel === 0 || userLevel >= tier.minLevel;

            if (tierTechs.length === 0 && tierLabs.length === 0) return null;

            return (
              <section key={tier.key} className="space-y-4">
                <div className={`rounded-2xl border ${tier.accentBorder} bg-white/[0.02] p-5 backdrop-blur-md`}>
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                    <span className={`text-xs font-extrabold uppercase tracking-wider px-3 py-1 rounded-full border ${tier.accentPill}`}>
                      {tier.badge}
                    </span>
                    <span className="text-xs font-bold text-white/55">
                      {tierTechs.length + tierLabs.length} Kadim Pratik •{' '}
                      {hasTierAccess ? (
                        <span className="text-emerald-300">Erişime Açık</span>
                      ) : (
                        <span className="text-amber-300">Kilitli Önizleme</span>
                      )}
                    </span>
                  </div>
                  <h2 className="text-xl md:text-2xl font-extrabold text-white">{tier.title}</h2>
                  <p className="text-xs md:text-sm text-white/65 mt-1 leading-relaxed">{tier.subtitle}</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  {/* Standard Pranayama Cards */}
                  {tierTechs.map((tech) => (
                    <div
                      key={tech.id}
                      className={`bg-mystic-surface/80 backdrop-blur-md border border-mystic-surface-light hover:border-mystic-primary/55 rounded-2xl transition-all duration-300 p-5 flex flex-col justify-between ${
                        !hasTierAccess ? 'opacity-80' : ''
                      }`}
                    >
                      <div>
                        <div className="flex justify-between items-start gap-3 mb-3">
                          <div>
                            <h3 className="text-lg font-bold text-mystic-text mb-0.5">{tech.name}</h3>
                            <p className="text-mystic-primary-light text-xs font-semibold">{tech.desc}</p>
                          </div>
                          {hasTierAccess ? (
                            <button
                              type="button"
                              onClick={() => handleOpenTech(tech)}
                              className="p-2.5 bg-mystic-primary/15 text-mystic-primary hover:bg-mystic-primary hover:text-black rounded-full transition-all border border-mystic-primary/35 cursor-pointer hover:scale-105 shrink-0"
                              title="Uygulama Ekranını Aç"
                            >
                              <Play size={17} />
                            </button>
                          ) : (
                            <Link
                              href={upgradeHref}
                              className="p-2.5 bg-red-500/10 text-red-400 hover:bg-red-500/20 rounded-full border border-red-500/30 shrink-0 transition-colors"
                              title="Kilidi Açmak İçin Seviyeleri İncele"
                            >
                              <Lock size={17} />
                            </Link>
                          )}
                        </div>

                        {ANCIENT_BREATH_GUIDES[tech.id] && (
                          <div className="mb-3 rounded-xl border border-amber-400/25 bg-black/50 overflow-hidden">
                            <button
                              type="button"
                              onClick={() =>
                                setOpenTechGuideId((prev) => (prev === tech.id ? null : tech.id))
                              }
                              className="w-full flex items-center justify-between gap-2 px-3.5 py-2 text-left text-xs font-extrabold text-amber-200 hover:bg-white/5 transition-colors cursor-pointer"
                            >
                              <span className="flex items-center gap-2">
                                <BookOpen size={14} className="text-amber-300 shrink-0" />
                                <span>Nasıl Yapılır, Kadim Kökeni &amp; Uyarılar</span>
                              </span>
                              <span className="flex items-center gap-1 text-[10px] uppercase tracking-wider text-amber-300/90 shrink-0">
                                {openTechGuideId === tech.id ? 'Kapat' : 'Tıkla & Oku'}
                                <ChevronDown
                                  size={14}
                                  className={`transition-transform ${
                                    openTechGuideId === tech.id ? 'rotate-180' : ''
                                  }`}
                                />
                              </span>
                            </button>

                            {openTechGuideId === tech.id && (
                              <div className="px-3.5 pb-3.5 pt-2.5 border-t border-white/10 space-y-2 text-xs text-white/80 leading-relaxed">
                                <p>
                                  <strong className="text-amber-300">📜 Kadim Köken:</strong>{' '}
                                  {ANCIENT_BREATH_GUIDES[tech.id].origin}
                                </p>
                                <p>
                                  <strong className="text-amber-300">🧘 Oturuş &amp; Tutuş:</strong>{' '}
                                  {ANCIENT_BREATH_GUIDES[tech.id].postureAndMudra}
                                </p>
                                <div className="space-y-1 bg-white/[0.03] p-2.5 rounded-lg border border-white/5">
                                  <strong className="text-amber-300 block mb-1">
                                    🌬️ Adım Adım Uygulama Protokolü:
                                  </strong>
                                  {ANCIENT_BREATH_GUIDES[tech.id].steps.map((st, sIdx) => (
                                    <p key={sIdx} className="text-white/85">
                                      {st}
                                    </p>
                                  ))}
                                </div>
                                <p>
                                  <strong className="text-amber-300">⏱️ Önerilen Süre:</strong>{' '}
                                  {ANCIENT_BREATH_GUIDES[tech.id].durationTip}
                                </p>
                                <div className="p-2.5 rounded-lg bg-amber-500/10 border border-amber-400/30 flex items-start gap-2 text-amber-100/90">
                                  <AlertTriangle size={14} className="text-amber-300 shrink-0 mt-0.5" />
                                  <span>
                                    <strong className="text-amber-200">Dikkat:</strong>{' '}
                                    {ANCIENT_BREATH_GUIDES[tech.id].caution}
                                  </span>
                                </div>
                              </div>
                            )}
                          </div>
                        )}
                      </div>

                      <div className="mt-auto">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="flex flex-wrap gap-1.5">
                            {tech.phases.map((ph: any, idx: number) => (
                              <div
                                key={idx}
                                className="bg-mystic-surface-light/50 px-2.5 py-1 rounded-lg border border-mystic-surface-light text-[11px] font-medium text-mystic-text flex items-center gap-1.5"
                              >
                                <span className="text-mystic-accent">{ph.name}</span>
                                <span className="text-mystic-text-muted">{ph.time}s</span>
                              </div>
                            ))}
                          </div>
                          {hasTierAccess && (
                            <button
                              type="button"
                              onClick={() => handleOpenTech(tech)}
                              className="text-xs font-extrabold text-mystic-primary hover:text-amber-200 inline-flex items-center gap-1 cursor-pointer"
                            >
                              Uygulamaya Gir <ArrowRight size={13} />
                            </button>
                          )}
                        </div>

                        {!hasTierAccess && (
                          <Link
                            href={upgradeHref}
                            className="mt-3.5 pt-3 border-t border-white/10 flex items-center justify-between text-xs font-bold text-amber-300 hover:text-amber-200 transition-colors"
                          >
                            <span className="flex items-center gap-1.5">
                              <Lock size={13} className="shrink-0" />
                              <span>{tier.lockText}</span>
                            </span>
                            <span className="inline-flex items-center gap-1 underline">
                              Seviyeyi Aç <ArrowRight size={13} />
                            </span>
                          </Link>
                        )}
                      </div>
                    </div>
                  ))}

                  {/* Interactive Alchemy Laboratory Cards */}
                  {tierLabs.map((lab) => {
                    const LabIcon = lab.Icon;
                    const targetHref = hasTierAccess ? lab.path : upgradeHref;

                    return (
                      <Link
                        key={lab.id}
                        href={targetHref}
                        className={`group relative rounded-2xl border ${lab.borderClass} bg-gradient-to-br ${lab.bgGlowClass} via-black/85 to-black/95 p-5 flex flex-col justify-between transition-all duration-300 hover:scale-[1.01] shadow-[0_0_30px_rgba(0,0,0,0.4)]`}
                      >
                        <div>
                          <div className="flex items-start justify-between gap-3 mb-2.5">
                            <div className="flex items-center gap-3">
                              <div className={`w-11 h-11 rounded-xl bg-white/5 border border-white/15 flex items-center justify-center ${lab.accentText} shrink-0`}>
                                <LabIcon size={22} />
                              </div>
                              <div>
                                <span className={`inline-flex items-center gap-1 text-[10px] font-extrabold uppercase tracking-wider px-2 py-0.5 rounded-full bg-white/10 ${lab.accentText} mb-1`}>
                                  <Sparkles size={10} /> {lab.badgeText}
                                </span>
                                <h3 className="text-lg font-extrabold text-white">{lab.title}</h3>
                              </div>
                            </div>

                            {hasTierAccess ? (
                              <div className={`p-2 rounded-full bg-white/10 ${lab.accentText} group-hover:scale-110 transition-transform shrink-0`}>
                                <ArrowRight size={17} />
                              </div>
                            ) : (
                              <div className="p-2 rounded-full bg-red-500/15 text-red-400 border border-red-500/30 shrink-0">
                                <Lock size={16} />
                              </div>
                            )}
                          </div>

                          <p className={`text-xs font-semibold ${lab.accentText} mb-3`}>{lab.subtitle}</p>
                        </div>

                        <div className="pt-3 border-t border-white/10 flex items-center justify-between text-xs font-extrabold">
                          {hasTierAccess ? (
                            <span className={`inline-flex items-center gap-1.5 ${lab.accentText} group-hover:translate-x-1 transition-transform`}>
                              <Sparkles size={14} /> İnteraktif Laboratuvara Gir
                            </span>
                          ) : (
                            <>
                              <span className="inline-flex items-center gap-1.5 text-amber-300">
                                <Lock size={13} /> {tier.lockText}
                              </span>
                              <span className="text-white/80 underline">Seviyeyi Aç →</span>
                            </>
                          )}
                        </div>
                      </Link>
                    );
                  })}
                </div>
              </section>
            );
          })}
        </div>
      </div>
    </div>
  );
}

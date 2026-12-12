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
  origin: string;
  summary: string;
  requiredRole: 'apprentice' | 'journeyman' | 'master';
  path: string;
  accentText: string;
  borderClass: string;
  bgGlowClass: string;
  Icon: React.ComponentType<{ size?: number; className?: string }>;
}

const INTERACTIVE_LABS: InteractiveLabMeta[] = [
  {
    id: 'organ-sesleri',
    title: '6 Şifalı Organ Sesi (Liu Zi Jue)',
    subtitle: 'Taoist Organ & Duygu Arındırma Laboratuvarı',
    origin: 'Taoist Qigong klasiği "Liu Zi Jue" (Sun Simiao & Tao Hongjing geleneği).',
    summary:
      'Karaciğer (XU), Kalp (HE), Dalak (HU), Akciğer (SI), Böbrek (CHUI) ve Üçlü Isıtıcı (XI) üzerinde biriken durgun ısı ve bastırılmış duyguları vokal rezonans nefesiyle tahliye eder.',
    requiredRole: 'apprentice',
    path: '/vip-teknolojiler/organ-sesleri',
    accentText: 'text-teal-300',
    borderClass: 'border-teal-500/35 hover:border-teal-400/70',
    bgGlowClass: 'from-teal-500/10 to-emerald-500/5',
    Icon: Wind,
  },
  {
    id: 'tummo',
    title: 'Tummo (İçsel Ateş & Vazo Nefesi)',
    subtitle: 'Tibet Termogenez & Kumbhaka Laboratuvarı',
    origin: 'Naropa\'nın Altı Yogası (Vajrayana Geleneği) — "Gtummo" (İçsel Ateş) ve Kumbhaka Vazo Nefesi.',
    summary:
      'Alt Dantian (göbek altı) bölgesinde nefes ve pelvik-diyafram kilidini birleştirerek içsel termogenezi uyandırır, üşümeyi ve zihinsel uyuşukluğu yakar.',
    requiredRole: 'journeyman',
    path: '/vip-teknolojiler/tummo',
    accentText: 'text-orange-300',
    borderClass: 'border-orange-500/35 hover:border-orange-400/70',
    bgGlowClass: 'from-orange-500/10 to-red-500/5',
    Icon: Flame,
  },
  {
    id: 'mikrokozmik',
    title: 'Mikrokozmik Yörünge',
    subtitle: 'Du Mai & Ren Mai Meridyen Döngüsü',
    origin: 'Taoist İçsel Simya (Nei Dan) — "Xiao Zhou Tian" (Küçük Göksel Döngü).',
    summary:
      'Nefes alırken yaşam enerjisini omurga arkasından (Du Mai) tepeye çıkarır, dil köprüsüyle ön orta kanaldan (Ren Mai) göbek altına indirerek enerji kaçağını mühürler.',
    requiredRole: 'journeyman',
    path: '/vip-teknolojiler/mikrokozmik',
    accentText: 'text-blue-300',
    borderClass: 'border-blue-500/35 hover:border-blue-400/70',
    bgGlowClass: 'from-blue-500/10 to-purple-500/5',
    Icon: Activity,
  },
  {
    id: 'goz-kanali',
    title: 'Göz Kanalı Nefesi (Altın Çiçek)',
    subtitle: 'Optik Prana, Kiyazma & Kristal Saray Simyası',
    origin: 'Taoist "Tai Yi Jin Hua Zong Zhi" (Altın Çiçeğin Sırrı — Hui Ming Ching) & Yogik Netra/Drishti Prana.',
    summary:
      'Gözlerden dışarı sızan Shen ışığını optik sinir ve optik kiyazma üzerinden beyin merkezindeki Kristal Saray\'a (Hipofiz & Epifiz) geri çevirir.',
    requiredRole: 'master',
    path: '/vip-teknolojiler/goz-kanali',
    accentText: 'text-amber-300',
    borderClass: 'border-amber-400/40 hover:border-amber-300/75',
    bgGlowClass: 'from-amber-500/10 to-cyan-500/5',
    Icon: Eye,
  },
  {
    id: 'bone-marrow',
    title: 'Kemik İliği Nefesi (Xi Sui Jing)',
    subtitle: 'Gözenek Emilimi & Chi Presleme Simyası',
    origin: 'Bodhidharma\'ya atfedilen Shaolin İçsel Simya klasiği "Xi Sui Jing" (Kemik İliği Yıkama).',
    summary:
      '6-6-6 ritmiyle gözeneklerden ve kemik uçlarından çekilen yaşam enerjisini yumuşak kas-fasya sarımıyla kemik iliğine presleyerek hücresel yenilenmeyi destekler.',
    requiredRole: 'master',
    path: '/vip-teknolojiler/bone-marrow',
    accentText: 'text-rose-300',
    borderClass: 'border-rose-500/35 hover:border-rose-400/70',
    bgGlowClass: 'from-rose-500/10 to-amber-500/5',
    Icon: Droplet,
  },
  {
    id: 'epifiz-pompa',
    title: 'Epifiz Kristal Pompa (Maha Bandha)',
    subtitle: 'Üçlü Kilit & Serebrospinal Sıvı Aktivasyonu',
    origin: 'Hatha Yoga Pradipika & Kundalini Kriya — "Maha Bandha" (Büyük Üçlü Kilit).',
    summary:
      'Kök, karın ve boğaz kilitleriyle beyin-omurilik sıvısı (BOS) dalgasını omurga boyunca yukarı yönlendirerek epifiz bezindeki piezoelektrik kalsit kristallerini uyarır.',
    requiredRole: 'master',
    path: '/vip-teknolojiler/epifiz-pompa',
    accentText: 'text-violet-300',
    borderClass: 'border-violet-500/35 hover:border-violet-400/70',
    bgGlowClass: 'from-violet-500/10 to-indigo-500/5',
    Icon: Zap,
  },
  {
    id: 'silva',
    title: 'Silva Teta Zihin Ekranı',
    subtitle: '6 Hz Teta İnişi & Zihinsel Ayna Kodlaması',
    origin: 'Derin Alfa/Teta beyin dalgası regülasyonu (6 Hz Binaural) & Zihin Aynası imgeleme disiplini.',
    summary:
      '3-2-1 geri sayım nefesiyle analitik Beta zihnini 6 Hz Teta eşiğine indirir ve Zihin Aynası tekniğiyle bilinçaltı niyet kodlaması kurar.',
    requiredRole: 'master',
    path: '/vip-teknolojiler/silva',
    accentText: 'text-emerald-300',
    borderClass: 'border-emerald-500/35 hover:border-emerald-400/70',
    bgGlowClass: 'from-emerald-500/10 to-teal-500/5',
    Icon: Brain,
  },
  {
    id: 'rahmani',
    title: 'Kimatik Zikir & Sufi Nefes',
    subtitle: 'Habs-i Dem & Chladni Çakra Su Geometrisi',
    origin: 'Tasavvuf "Habs-i Dem" (Nefes Tutma & Kalbi Zikir) ve Chladni Kimatik Ses Geometrisi.',
    summary:
      'Esma frekanslarıyla (Solfeggio çakra rezonansı) nefesi birleştirerek bedendeki hücresel suyun geometrik uyumunu canlandırır.',
    requiredRole: 'master',
    path: '/vip-teknolojiler/rahmani',
    accentText: 'text-[#FDE68A]',
    borderClass: 'border-[#D4AF37]/40 hover:border-[#D4AF37]/75',
    bgGlowClass: 'from-[#D4AF37]/10 to-amber-500/5',
    Icon: Fingerprint,
  },
  {
    id: 'merkaba',
    title: '3D Merkaba Uyanışı',
    subtitle: 'Dişil / Eril Yıldız Tetrahedron & 18 Küresel Nefes',
    origin: 'Kadim Işık Bedeni Geometrisi — Cinsiyet Kutuplu Yıldız Tetrahedron & 18 Nefeslik Prana Küresi.',
    summary:
      'Kadın ve erkek enerji kutbuna göre doğru yönde dönen üst/alt tetrahedronları 18 aşamalı küresel prana nefesiyle aktive eder.',
    requiredRole: 'master',
    path: '/vip-teknolojiler/merkaba',
    accentText: 'text-cyan-300',
    borderClass: 'border-cyan-500/35 hover:border-cyan-400/70',
    bgGlowClass: 'from-cyan-500/10 to-amber-500/5',
    Icon: Hexagon,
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

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5 items-start">
                  {/* Standard Pranayama Cards — Minimal "Başlık + Tıkla & Oku" */}
                  {tierTechs.map((tech) => {
                    const isGuideExpanded = openTechGuideId === tech.id;
                    const guide = ANCIENT_BREATH_GUIDES[tech.id];

                    return (
                      <div
                        key={tech.id}
                        className={`bg-mystic-surface/80 backdrop-blur-md border border-mystic-surface-light hover:border-mystic-primary/55 rounded-2xl transition-all duration-300 px-4 py-3.5 ${
                          !hasTierAccess ? 'opacity-85' : ''
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2.5">
                          {hasTierAccess ? (
                            <button
                              type="button"
                              onClick={() => handleOpenTech(tech)}
                              className="flex items-center gap-3 min-w-0 flex-1 text-left group cursor-pointer"
                              title="Uygulama Ekranını Aç"
                            >
                              <span className="p-2 bg-mystic-primary/15 text-mystic-primary group-hover:bg-mystic-primary group-hover:text-black rounded-full transition-all border border-mystic-primary/35 shrink-0">
                                <Play size={15} />
                              </span>
                              <h3 className="text-sm sm:text-base font-bold text-mystic-text group-hover:text-mystic-primary transition-colors truncate">
                                {tech.name}
                              </h3>
                            </button>
                          ) : (
                            <Link
                              href={upgradeHref}
                              className="flex items-center gap-3 min-w-0 flex-1 text-left group"
                              title="Kilidi Açmak İçin Seviyeleri İncele"
                            >
                              <span className="p-2 bg-red-500/10 text-red-400 group-hover:bg-red-500/20 rounded-full border border-red-500/30 shrink-0 transition-colors">
                                <Lock size={15} />
                              </span>
                              <h3 className="text-sm sm:text-base font-bold text-mystic-text group-hover:text-amber-200 transition-colors truncate">
                                {tech.name}
                              </h3>
                            </Link>
                          )}

                          <button
                            type="button"
                            onClick={() =>
                              setOpenTechGuideId((prev) => (prev === tech.id ? null : tech.id))
                            }
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl border border-amber-400/30 bg-amber-400/10 hover:bg-amber-400/20 text-[11px] font-extrabold uppercase tracking-wider text-amber-200 transition-colors shrink-0 cursor-pointer"
                          >
                            <span>{isGuideExpanded ? 'Kapat' : 'Tıkla & Oku'}</span>
                            <ChevronDown
                              size={13}
                              className={`transition-transform ${isGuideExpanded ? 'rotate-180' : ''}`}
                            />
                          </button>
                        </div>

                        {isGuideExpanded && (
                          <div className="mt-3 pt-3 border-t border-white/10 space-y-2.5 text-xs text-white/80 leading-relaxed">
                            {tech.desc && (
                              <p className="text-mystic-primary-light font-semibold">{tech.desc}</p>
                            )}

                            {Array.isArray(tech.phases) && tech.phases.length > 0 && (
                              <div className="flex flex-wrap gap-1.5">
                                {tech.phases.map((ph: any, idx: number) => (
                                  <span
                                    key={idx}
                                    className="bg-mystic-surface-light/60 px-2.5 py-1 rounded-lg border border-mystic-surface-light text-[11px] font-medium text-mystic-text inline-flex items-center gap-1.5"
                                  >
                                    <span className="text-mystic-accent">{ph.name}</span>
                                    <span className="text-mystic-text-muted">{ph.time}s</span>
                                  </span>
                                ))}
                              </div>
                            )}

                            {guide && (
                              <>
                                <p>
                                  <strong className="text-amber-300">📜 Kadim Köken:</strong>{' '}
                                  {guide.origin}
                                </p>
                                <p>
                                  <strong className="text-amber-300">🧘 Oturuş &amp; Tutuş:</strong>{' '}
                                  {guide.postureAndMudra}
                                </p>
                                <div className="space-y-1 bg-white/[0.03] p-2.5 rounded-lg border border-white/5">
                                  <strong className="text-amber-300 block mb-1">
                                    🌬️ Adım Adım Uygulama Protokolü:
                                  </strong>
                                  {guide.steps.map((st, sIdx) => (
                                    <p key={sIdx} className="text-white/85">
                                      {st}
                                    </p>
                                  ))}
                                </div>
                                <p>
                                  <strong className="text-amber-300">⏱️ Önerilen Süre:</strong>{' '}
                                  {guide.durationTip}
                                </p>
                                <div className="p-2.5 rounded-lg bg-amber-500/10 border border-amber-400/30 flex items-start gap-2 text-amber-100/90">
                                  <AlertTriangle size={14} className="text-amber-300 shrink-0 mt-0.5" />
                                  <span>
                                    <strong className="text-amber-200">Dikkat:</strong>{' '}
                                    {guide.caution}
                                  </span>
                                </div>
                              </>
                            )}

                            <div className="pt-1 flex justify-end">
                              {hasTierAccess ? (
                                <button
                                  type="button"
                                  onClick={() => handleOpenTech(tech)}
                                  className="text-xs font-extrabold text-mystic-primary hover:text-amber-200 inline-flex items-center gap-1 cursor-pointer"
                                >
                                  Uygulamayı Başlat <ArrowRight size={13} />
                                </button>
                              ) : (
                                <Link
                                  href={upgradeHref}
                                  className="w-full pt-2 border-t border-white/10 flex items-center justify-between text-xs font-bold text-amber-300 hover:text-amber-200 transition-colors"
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
                        )}
                      </div>
                    );
                  })}

                  {/* Interactive Alchemy Laboratory Cards — Minimal "Başlık + Tıkla & Oku" */}
                  {tierLabs.map((lab) => {
                    const LabIcon = lab.Icon;
                    const targetHref = hasTierAccess ? lab.path : upgradeHref;
                    const labKey = `lab:${lab.id}`;
                    const isLabExpanded = openTechGuideId === labKey;

                    return (
                      <div
                        key={lab.id}
                        className={`rounded-2xl border ${lab.borderClass} bg-gradient-to-br ${lab.bgGlowClass} via-black/85 to-black/95 px-4 py-3.5 transition-all duration-300 ${
                          !hasTierAccess ? 'opacity-85' : ''
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2.5">
                          <Link
                            href={targetHref}
                            className="flex items-center gap-3 min-w-0 flex-1 group"
                            title={hasTierAccess ? 'Laboratuvara Gir' : 'Kilidi Açmak İçin Seviyeleri İncele'}
                          >
                            <span
                              className={`p-2 rounded-full border shrink-0 transition-transform group-hover:scale-105 ${
                                hasTierAccess
                                  ? `bg-white/10 border-white/15 ${lab.accentText}`
                                  : 'bg-red-500/10 border-red-500/30 text-red-400'
                              }`}
                            >
                              {hasTierAccess ? <LabIcon size={15} /> : <Lock size={15} />}
                            </span>
                            <h3 className="text-sm sm:text-base font-bold text-white group-hover:text-amber-200 transition-colors truncate">
                              {lab.title}
                            </h3>
                          </Link>

                          <button
                            type="button"
                            onClick={() =>
                              setOpenTechGuideId((prev) => (prev === labKey ? null : labKey))
                            }
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl border border-amber-400/30 bg-amber-400/10 hover:bg-amber-400/20 text-[11px] font-extrabold uppercase tracking-wider text-amber-200 transition-colors shrink-0 cursor-pointer"
                          >
                            <span>{isLabExpanded ? 'Kapat' : 'Tıkla & Oku'}</span>
                            <ChevronDown
                              size={13}
                              className={`transition-transform ${isLabExpanded ? 'rotate-180' : ''}`}
                            />
                          </button>
                        </div>

                        {isLabExpanded && (
                          <div className="mt-3 pt-3 border-t border-white/10 space-y-2 text-xs text-white/80 leading-relaxed">
                            <p className={`font-semibold ${lab.accentText}`}>{lab.subtitle}</p>
                            <p>
                              <strong className="text-amber-300">📜 Kadim Köken:</strong>{' '}
                              {lab.origin}
                            </p>
                            <p>{lab.summary}</p>
                            <div className="pt-1 flex justify-end">
                              {hasTierAccess ? (
                                <Link
                                  href={lab.path}
                                  className={`inline-flex items-center gap-1.5 font-extrabold ${lab.accentText} hover:underline`}
                                >
                                  <Sparkles size={13} /> Laboratuvara Gir <ArrowRight size={13} />
                                </Link>
                              ) : (
                                <Link
                                  href={upgradeHref}
                                  className="w-full pt-2 border-t border-white/10 flex items-center justify-between font-bold text-amber-300 hover:text-amber-200"
                                >
                                  <span className="inline-flex items-center gap-1.5">
                                    <Lock size={13} /> {tier.lockText}
                                  </span>
                                  <span className="underline">Seviyeyi Aç →</span>
                                </Link>
                              )}
                            </div>
                          </div>
                        )}
                      </div>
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

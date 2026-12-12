"use client";

import React, { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowLeft, Play, Pause, RotateCcw, Volume2, VolumeX, Fingerprint, Sparkles, BookOpen, ChevronDown, ChevronUp } from 'lucide-react';

interface CymaticMode {
  id: string;
  dhikr: string;
  title: string;
  hz: number;
  petals: number;
  harmonic: number;
  color: string;
  desc: string;
}

const CYMATIC_MODES: CymaticMode[] = [
  {
    id: 'hu',
    dhikr: 'HÛ',
    title: 'Öz Merkez & Mutlak Birlik',
    hz: 432,
    petals: 6,
    harmonic: 3,
    color: '#D4AF37',
    desc: 'Göğüs kafesinden tepe çakraya yükselen uzun "Hû" fonetik rezonansı ile sinir sistemini doğa sabitine hizalayın.',
  },
  {
    id: 'hayy',
    dhikr: 'YÂ HAYY',
    title: '3. Katman (Solar Pleksus) • Hücresel Canlılık',
    hz: 528,
    petals: 8,
    harmonic: 4,
    color: '#FACC15',
    desc: 'Solar Pleksus merkezini ve hücre içi su moleküllerini sekizgen altın-sarı yaşam geometrisinde titreştirerek öz yaşam enerjisini tazeleyin.',
  },
  {
    id: 'nur',
    dhikr: 'YÂ NÛR',
    title: '4. Katman (Kalp Çakrası) • Gönül Aydınlanması',
    hz: 639,
    petals: 9,
    harmonic: 5,
    color: '#34D399',
    desc: 'Kalp çakrasından tüm auraya yayılan dokuz yapraklı zümrüt yeşili şifa ve ışık mandalası rezonansı.',
  },
  {
    id: 'hakk',
    dhikr: 'YÂ HAKK',
    title: '5. Katman (Boğaz Çakrası) • Saf Hakikat & İrade',
    hz: 741,
    petals: 12,
    harmonic: 6,
    color: '#38BDF8',
    desc: 'Boğaz çakrasındaki ifade tıkanıklıklarını ve yanılsama perdelerini arındıran on iki köşeli gök mavisi ses geometrisi.',
  },
  {
    id: 'kuddus',
    dhikr: 'YÂ KUDDÛS',
    title: '6. Katman (Üçüncü Göz) • Saf Frekans & Arınma',
    hz: 852,
    petals: 16,
    harmonic: 8,
    color: '#A78BFA',
    desc: 'Üçüncü göz merkezini açan ve ağır duygusal tortuları hücresel hafızadan temizleyen on altı yapraklı indigo-mor rezonans.',
  },
];

export default function CymaticDhikrPage() {
  const router = useRouter();
  const [selected, setSelected] = useState<CymaticMode>(CYMATIC_MODES[0]);
  const [guideOpen, setGuideOpen] = useState(false);
  const [isActive, setIsActive] = useState(false);
  const [breathPhase, setBreathPhase] = useState<'INHALE' | 'HOLD' | 'CHANT'>('INHALE');
  const [phaseProgress, setPhaseProgress] = useState(0);
  const [wavePhase, setWavePhase] = useState(0);
  const [count, setCount] = useState(0);
  const [soundEnabled, setSoundEnabled] = useState(true);

  const audioRef = useRef<{ ctx: AudioContext; osc: OscillatorNode; gain: GainNode } | null>(null);
  const activeRef = useRef(isActive);

  useEffect(() => {
    activeRef.current = isActive;
  }, [isActive]);

  const stopAudio = () => {
    try {
      audioRef.current?.osc.stop();
      void audioRef.current?.ctx.close();
    } catch {
      // ignore
    }
    audioRef.current = null;
  };

  useEffect(() => {
    if (!isActive || !soundEnabled) {
      stopAudio();
      return;
    }
    try {
      const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!Ctx) return;
      stopAudio();
      const ctx = new Ctx();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.value = selected.hz;
      gain.gain.value = 0.08;
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      audioRef.current = { ctx, osc, gain };
    } catch {
      // ignore
    }
    return () => stopAudio();
  }, [isActive, soundEnabled, selected.hz]);

  useEffect(() => {
    if (!isActive) {
      setPhaseProgress(0);
      return;
    }

    // Sufi 4-4-8 Nefes & Fonetik Rezonans Döngüsü
    const IN_MS = 4000;
    const HOLD_MS = 4000;
    const CHANT_MS = 8000;

    let current: 'INHALE' | 'HOLD' | 'CHANT' = 'INHALE';
    let start = Date.now();
    let dur = IN_MS;
    let rafId = 0;

    setBreathPhase('INHALE');

    const tick = () => {
      if (!activeRef.current) return;
      const now = Date.now();
      const elapsed = now - start;
      const p = Math.min(1, elapsed / dur);
      setPhaseProgress(p);
      setWavePhase((w) => w + (current === 'CHANT' ? 0.09 : 0.035));

      if (audioRef.current) {
        const targetGain = current === 'CHANT' ? 0.14 : current === 'HOLD' ? 0.07 : 0.04;
        audioRef.current.gain.gain.setTargetAtTime(targetGain, audioRef.current.ctx.currentTime, 0.15);
      }

      if (elapsed >= dur) {
        start = now;
        if (current === 'INHALE') {
          current = 'HOLD';
          dur = HOLD_MS;
          setBreathPhase('HOLD');
        } else if (current === 'HOLD') {
          current = 'CHANT';
          dur = CHANT_MS;
          setBreathPhase('CHANT');
        } else {
          current = 'INHALE';
          dur = IN_MS;
          setBreathPhase('INHALE');
          setCount((c) => c + 1);
        }
      }
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [isActive]);

  // Build Chladni Cymatic Rose Path
  const buildCymaticPath = (baseR: number, amp: number, phaseOffset = 0): string => {
    const pts: string[] = [];
    const steps = 180;
    for (let i = 0; i <= steps; i++) {
      const theta = (i / steps) * Math.PI * 2;
      const r =
        baseR +
        amp * Math.cos(selected.petals * theta + wavePhase + phaseOffset) +
        (amp * 0.45) * Math.sin(selected.harmonic * theta - wavePhase);
      const x = 140 + r * Math.cos(theta);
      const y = 140 + r * Math.sin(theta);
      pts.push(`${i === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${y.toFixed(1)}`);
    }
    return `${pts.join(' ')} Z`;
  };

  const ampBoost = isActive && breathPhase === 'CHANT' ? 18 : isActive ? 10 : 6;

  return (
    <div className="min-h-screen pt-24 pb-24 px-6 relative bg-transparent selection:bg-amber-400 selection:text-black">
      <div className="fixed inset-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-amber-950/30 via-black to-black -z-60" />

      <div className="max-w-4xl mx-auto relative">
        <div className="flex justify-between items-center mb-10">
          <button
            onClick={() => router.push('/vip-teknolojiler')}
            className="flex items-center text-white/60 hover:text-[#D4AF37] transition-colors cursor-pointer"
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
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#D4AF37]/15 border border-[#D4AF37]/35 text-[#FDE68A] text-xs font-bold uppercase tracking-wider mb-3">
            <Fingerprint size={13} /> Usta Seviyesi • Sufi Habs-i Dem &amp; Chladni Ses Geometrisi
          </span>
          <h1 className="text-3xl md:text-5xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-[#D4AF37] via-amber-100 to-[#D4AF37] py-2 mb-3 tracking-wider uppercase">
            Kimatik Zikir
          </h1>
          <p className="text-amber-100/65 max-w-2xl mx-auto text-sm md:text-base leading-relaxed">
            4-4-8 Sufi kalp nefesiyle (<em>Habs-i Dem</em>) fonetik ses titreşimlerini birleştirerek bedeninizin %70’ini oluşturan hücresel suyu simetrik kimatik mandalalara dönüştürün.
          </p>
        </div>

        {/* Tıklanınca Açılır Başlangıç Rehberi */}
        <div className="mb-6 rounded-2xl border border-[#D4AF37]/40 bg-gradient-to-br from-amber-950/40 via-black/75 to-yellow-950/20 backdrop-blur-xl overflow-hidden">
          <button
            type="button"
            onClick={() => setGuideOpen((o) => !o)}
            className="w-full flex items-center justify-between gap-3 px-5 py-4 text-left hover:bg-white/5 transition-colors cursor-pointer"
          >
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-xl bg-[#D4AF37]/15 border border-[#D4AF37]/40 text-[#FDE68A] shrink-0">
                <BookOpen size={20} />
              </div>
              <div>
                <div className="text-sm md:text-base font-extrabold text-white flex flex-wrap items-center gap-2">
                  <span>Hiç Bilmeyenler İçin Kimatik Zikir &amp; Sufi Nefes Rehberi</span>
                  <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-[#D4AF37]/20 text-[#FDE68A] border border-[#D4AF37]/35">
                    {guideOpen ? 'Kapat' : 'Tıkla & Oku'}
                  </span>
                </div>
                <p className="text-xs text-amber-100/65 mt-0.5">
                  Kimatik (Cymatics) su geometrisi, 4-4-8 Habs-i Dem kalp nefesi ve 5 esmanın okunuş tekniği
                </p>
              </div>
            </div>
            <div className="text-[#FDE68A] shrink-0">
              {guideOpen ? <ChevronUp size={22} /> : <ChevronDown size={22} />}
            </div>
          </button>

          {guideOpen && (
            <div className="px-5 pb-6 pt-3 border-t border-white/10 space-y-3.5 text-xs md:text-sm text-white/80 leading-relaxed">
              <div className="p-3.5 rounded-xl bg-white/[0.04] border border-[#D4AF37]/20">
                <h3 className="font-extrabold text-[#D4AF37] mb-1">1. Kimatik (Cymatics) Zikir Nedir?</h3>
                <p className="text-white/80">
                  Fizik biliminde <em>Kimatik (Chladni Plakaları)</em> deneyleri, saf ses frekanslarının su ve kum taneciklerini kusursuz geometrik mandalalara dönüştürdüğünü kanıtlar. İnsan bedeninin yaklaşık %70&apos;i sudur. Kadim Tasavvuf geleneğindeki <strong className="text-[#FDE68A]">sesli/titreşimli esma nefesi</strong>, göğüs kafesi ve kafatası boşluklarını birer akustik rezonans odası gibi kullanarak hücresel sıvıyı uyumlu bir geometriye hizalar.
                </p>
              </div>
              <div className="p-3.5 rounded-xl bg-white/[0.04] border border-[#D4AF37]/20">
                <h3 className="font-extrabold text-[#D4AF37] mb-1.5">2. 4-4-8 Sufi Kalp Nefesi (Habs-i Dem) Nasıl Uygulanır?</h3>
                <ul className="list-disc pl-5 space-y-1.5 text-white/80">
                  <li><strong className="text-[#FDE68A]">1. Nefes Al (4 sn • Burundan Diyaframa):</strong> Omurganız dik, sağ eliniz isteğe bağlı kalbinizin üzerinde olsun. Burnunuzdan sessizce derin nefes alırken saf nurun kalp merkezinize (<em>Letaif-i Kalb</em>) dolduğunu hayal edin.</li>
                  <li><strong className="text-[#FDE68A]">2. Kalpte Tut – Habs-i Dem (4 sn):</strong> Nefesi boğazınızı sıkmadan kalp merkezinde tutun; seçtiğiniz esmanın anlamına kalbinizle odaklanın.</li>
                  <li><strong className="text-[#FDE68A]">3. Sesli Titreştirerek Ver (8 sn):</strong> Nefesinizi verirken seçtiğiniz esmayı (<strong>Hûûû... / Yâ Hayyyy... / Yâ Nûûûr...</strong>) derin, tok ve kesintisiz bir ses tonuyla (veya hafif fısıltılı göğüs titreşimiyle) 8 saniye boyunca uzatarak okuyun. Ses titreşiminin göğüs kemiğinizden tüm hücrelerinize yayıldığını hissedin. (33 devir tam bir tesbih halkasıdır.)</li>
                </ul>
              </div>
              <div className="p-3.5 rounded-xl bg-white/[0.04] border border-[#D4AF37]/20 text-xs space-y-1.5 text-white/80">
                <div className="font-extrabold text-[#FDE68A] mb-1 text-sm">3. Hangi İhtiyaç İçin Hangi Çakra Frekansı Seçilmeli?</div>
                <p>• <strong className="text-[#FDE68A]">HÛ (432 Hz • Evrensel Öz):</strong> Zihni susturma, merkezlenme ve derin tevhid dinginliği.</p>
                <p>• <strong className="text-yellow-300">YÂ HAYY (528 Hz • 3. Çakra Solar Pleksus):</strong> Yorgunluk giderme, hücresel canlılık ve yaşam enerjisi.</p>
                <p>• <strong className="text-emerald-400">YÂ NÛR (639 Hz • 4. Çakra Kalp):</strong> Kalp ferahlığı, sevgi uyumu ve gönül aydınlanması.</p>
                <p>• <strong className="text-sky-400">YÂ HAKK (741 Hz • 5. Çakra Boğaz):</strong> Kararsızlık ve illüzyonları dağıtma, saf hakikat ve net irade.</p>
                <p>• <strong className="text-violet-400">YÂ KUDDÛS (852 Hz • 6. Çakra Üçüncü Göz):</strong> Ağır duygusal yüklerden arınma ve üst sezgi açıklığı.</p>
              </div>
            </div>
          )}
        </div>

        {/* Mode Selector */}
        <div className="flex flex-wrap justify-center gap-2.5 mb-6">
          {CYMATIC_MODES.map((m) => (
            <button
              key={m.id}
              type="button"
              onClick={() => setSelected(m)}
              className={`px-4 py-2 rounded-full text-xs font-extrabold border transition-all cursor-pointer ${
                selected.id === m.id
                  ? 'bg-[#D4AF37] text-black border-amber-200 shadow-[0_0_20px_rgba(212,175,55,0.4)]'
                  : 'bg-white/5 text-white/75 border-white/10 hover:bg-white/10'
              }`}
            >
              {m.dhikr} • {m.hz} Hz
            </button>
          ))}
        </div>

        <div className="bg-amber-950/20 border border-[#D4AF37]/30 p-4 rounded-2xl flex items-start gap-3 mb-8 text-xs md:text-sm text-amber-100/85">
          <Sparkles size={18} className="text-[#D4AF37] shrink-0 mt-0.5" />
          <div>
            <strong className="text-[#FDE68A]">{selected.dhikr} ({selected.title} • {selected.hz} Hz):</strong>{' '}
            {selected.desc}
          </div>
        </div>

        <div className="bg-black/65 backdrop-blur-2xl border border-[#D4AF37]/25 rounded-[2.5rem] p-6 sm:p-8 md:p-12 shadow-[0_0_90px_rgba(212,175,55,0.12)] flex flex-col items-center justify-center relative overflow-hidden min-h-[510px]">
          <div className="w-full flex flex-wrap items-center justify-between gap-2 text-xs font-bold mb-5 z-20">
            <span className="px-3.5 py-1.5 rounded-full bg-[#D4AF37]/20 border border-[#D4AF37]/45 text-[#FDE68A]">
              Devir: {count} / 33
            </span>
            <span className="px-3.5 py-1.5 rounded-full bg-white/5 border border-white/15 text-white/80">
              {selected.petals} Yapraklı Chladni Rezonansı
            </span>
          </div>

          <div className="text-center mb-4 z-20">
            <h2 className="text-lg md:text-2xl font-extrabold text-white">
              {!isActive
                ? `${selected.dhikr} (${selected.hz} Hz) Rezonansını Başlatın`
                : breathPhase === 'INHALE'
                ? '1. Burundan Derin Nefes Al (4 sn) • Işığı Kalbe Çekin'
                : breathPhase === 'HOLD'
                ? '2. Kalp Merkezinde Tut (4 sn) • Niyeti Sabitleyin'
                : `3. Sesli Titreştirerek Ver (8 sn) • "${selected.dhikr}..."`}
            </h2>
            {isActive && (
              <div className="w-56 h-2 bg-white/10 rounded-full overflow-hidden mx-auto mt-3">
                <div
                  className="h-full transition-all duration-75"
                  style={{ width: `${phaseProgress * 100}%`, backgroundColor: selected.color }}
                />
              </div>
            )}
          </div>

          {/* Live Cymatic Chladni SVG Mandala */}
          <div className="my-3 relative">
            <svg width="280" height="280" viewBox="0 0 280 280" className="overflow-visible">
              <circle cx="140" cy="140" r="118" fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth="1" />
              <path
                d={buildCymaticPath(92, ampBoost, 0)}
                fill={`${selected.color}14`}
                stroke={selected.color}
                strokeWidth="2.2"
              />
              <path
                d={buildCymaticPath(62, ampBoost * 0.7, Math.PI / 4)}
                fill="none"
                stroke={selected.color}
                strokeWidth="1.5"
                opacity="0.75"
              />
              <path
                d={buildCymaticPath(34, ampBoost * 0.45, Math.PI / 2)}
                fill={`${selected.color}25`}
                stroke="#FFFFFF"
                strokeWidth="1.2"
                opacity="0.85"
              />
              <text
                x="140"
                y="145"
                textAnchor="middle"
                fill="#FFFFFF"
                fontSize="15"
                fontWeight="900"
              >
                {selected.dhikr}
              </text>
            </svg>
          </div>

          <div className="flex items-center gap-5 mt-4 z-10">
            <button
              type="button"
              onClick={() => setIsActive((a) => !a)}
              className="p-5 bg-gradient-to-tr from-[#D4AF37] to-amber-300 rounded-full flex items-center justify-center text-black hover:scale-110 transition-transform shadow-[0_0_30px_rgba(212,175,55,0.45)] cursor-pointer"
            >
              {isActive ? <Pause size={30} /> : <Play size={30} className="ml-1" />}
            </button>
            <button
              type="button"
              onClick={() => {
                setIsActive(false);
                setCount(0);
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

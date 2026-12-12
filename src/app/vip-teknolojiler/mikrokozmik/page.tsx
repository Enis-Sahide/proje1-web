"use client";

import React, { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowLeft, Play, Pause, RotateCcw, Volume2, VolumeX, ShieldAlert, BookOpen, ChevronDown, ChevronUp, AlertTriangle } from 'lucide-react';

export default function MicrocosmicOrbitPage() {
  const router = useRouter();
  
  const [isActive, setIsActive] = useState(false);
  const [guideOpen, setGuideOpen] = useState(false);
  const [phase, setPhase] = useState<'IDLE' | 'INHALE' | 'HOLD_TOP' | 'EXHALE' | 'HOLD_BOTTOM'>('IDLE');
  const [progress, setProgress] = useState(0);
  const [timeLeft, setTimeLeft] = useState(0);
  const [cycles, setCycles] = useState(0);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const soundRef = useRef(soundEnabled);

  useEffect(() => {
    soundRef.current = soundEnabled;
  }, [soundEnabled]);

  const playChime = (freq: number) => {
    if (!soundRef.current || typeof window === 'undefined') return;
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
      gain.gain.setValueAtTime(0.08, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.45);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.45);
    } catch {
      // ignore
    }
  };
  
  const INHALE_MS = 6000;
  const HOLD_TOP_MS = 2000;
  const EXHALE_MS = 6000;
  const HOLD_BOTTOM_MS = 2000;

  const phaseRef = useRef(phase);
  const activeRef = useRef(isActive);
  
  useEffect(() => {
    phaseRef.current = phase;
    activeRef.current = isActive;
  }, [phase, isActive]);

  useEffect(() => {
    if (!isActive) {
      setPhase('IDLE');
      setProgress(0);
      setTimeLeft(0);
      setCycles(0);
      return;
    }

    let animationFrame: number;
    let startTime = Date.now();
    let currentDuration = INHALE_MS;
    
    // Start with INHALE if just activated
    if (phaseRef.current === 'IDLE') {
      setPhase('INHALE');
      phaseRef.current = 'INHALE';
      setCycles(0);
      playChime(432);
    } else {
      if (phaseRef.current === 'INHALE') currentDuration = INHALE_MS;
      if (phaseRef.current === 'HOLD_TOP') currentDuration = HOLD_TOP_MS;
      if (phaseRef.current === 'EXHALE') currentDuration = EXHALE_MS;
      if (phaseRef.current === 'HOLD_BOTTOM') currentDuration = HOLD_BOTTOM_MS;
    }

    const tick = () => {
      if (!activeRef.current) return;
      
      const now = Date.now();
      const elapsed = now - startTime;
      let p = elapsed / currentDuration;

      if (p >= 1) {
        // Switch phase
        p = 0;
        startTime = now;
        if (phaseRef.current === 'INHALE') {
          setPhase('HOLD_TOP');
          currentDuration = HOLD_TOP_MS;
          playChime(528);
        } else if (phaseRef.current === 'HOLD_TOP') {
          setPhase('EXHALE');
          currentDuration = EXHALE_MS;
          playChime(396);
        } else if (phaseRef.current === 'EXHALE') {
          setPhase('HOLD_BOTTOM');
          currentDuration = HOLD_BOTTOM_MS;
          playChime(285);
        } else if (phaseRef.current === 'HOLD_BOTTOM') {
          setPhase('INHALE');
          currentDuration = INHALE_MS;
          setCycles(c => c + 1); // Increment completed cycles
          playChime(432);
        }
      }

      setProgress(p);
      setTimeLeft(Math.ceil((currentDuration - elapsed) / 1000));
      animationFrame = requestAnimationFrame(tick);
    };

    animationFrame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(animationFrame);
  }, [isActive]); // Only re-run when isActive changes, handle phase internally

  const getInstruction = () => {
    switch (phase) {
      case 'IDLE': return 'Hazır olduğunuzda Mikrokozmik Yörüngeyi başlatın';
      case 'INHALE': return 'Burundan Nefes Al (6 sn) • Kuyruk Sokumundan Omurgayla Tepeye Çek';
      case 'HOLD_TOP': return 'Tut (2 sn) • Tepe Çakra (Baihui) Noktasında Işığı Topla';
      case 'EXHALE': return 'Burundan Nefes Ver (6 sn) • Alın, Boğaz ve Kalpten Göbek Altına İndir';
      case 'HOLD_BOTTOM': return 'Mühürle (2 sn) • Göbek 3 Parmak Altında (Alt Dantian) Dinlendir';
      default: return '';
    }
  };

  let cx = 150;
  let cy = 250;
  
  if (phase === 'INHALE') {
    const angle = progress * Math.PI; 
    cx = 150 + Math.sin(angle) * 80;
    cy = 250 - progress * 200; 
  } else if (phase === 'HOLD_TOP') {
    cx = 150;
    cy = 50;
  } else if (phase === 'EXHALE') {
    const angle = progress * Math.PI;
    cx = 150 - Math.sin(angle) * 80;
    cy = 50 + progress * 200; 
  } else if (phase === 'HOLD_BOTTOM' || phase === 'IDLE') {
    cx = 150;
    cy = 250;
  }

  return (
    <div className="min-h-screen pt-24 pb-24 px-6 relative bg-transparent selection:bg-blue-500 selection:text-white">
      <div className="fixed inset-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-blue-900/20 via-black to-black -z-60" />
      
      <div className="max-w-4xl mx-auto relative">
        <div className="flex justify-between items-center mb-10">
          <button onClick={() => router.push('/vip-teknolojiler')} className="flex items-center text-white/60 hover:text-blue-400 transition-colors cursor-pointer">
            <ArrowLeft size={20} className="mr-2" /> Kadim Uygulamalara Dön
          </button>
          
          <button onClick={() => setSoundEnabled(!soundEnabled)} className="text-white/60 hover:text-white p-3 bg-white/5 rounded-full backdrop-blur-md cursor-pointer">
            {soundEnabled ? <Volume2 size={20} /> : <VolumeX size={20} />}
          </button>
        </div>

        <div className="text-center mb-7">
          <h1 className="text-3xl md:text-5xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-blue-400 via-purple-300 to-blue-400 py-3 mb-3 tracking-wider uppercase leading-normal">
            Mikrokozmik Yörünge
          </h1>
          <p className="text-blue-200/65 max-w-2xl mx-auto text-sm md:text-base">
            Taoist içsel simyanın (<em>Xiao Zhou Tian</em>) temel pratiği: Yaşam enerjisini (Chi) sırtınızdaki Yang kanalından tepeye yükseltip ön cephedeki Yin kanalından göbek altına indirerek sinir sistemini şifalandırın.
          </p>
        </div>

        {/* Tıklanınca Açılır Başlangıç Rehberi */}
        <div className="mb-6 rounded-2xl border border-blue-400/35 bg-gradient-to-br from-blue-950/40 via-black/75 to-purple-950/25 backdrop-blur-xl overflow-hidden">
          <button
            type="button"
            onClick={() => setGuideOpen((o) => !o)}
            className="w-full flex items-center justify-between gap-3 px-5 py-4 text-left hover:bg-white/5 transition-colors cursor-pointer"
          >
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-xl bg-blue-400/15 border border-blue-400/35 text-blue-300 shrink-0">
                <BookOpen size={20} />
              </div>
              <div>
                <div className="text-sm md:text-base font-extrabold text-white flex flex-wrap items-center gap-2">
                  <span>Mikrokozmik Yörünge Uygulama Protokolü &amp; Püf Noktaları</span>
                  <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-blue-400/20 text-blue-200 border border-blue-400/30">
                    {guideOpen ? 'Kapat' : 'Tıkla & Oku'}
                  </span>
                </div>
                <p className="text-xs text-blue-100/65 mt-0.5">
                  Dil köprüsü sırrı, Du Mai / Ren Mai enerji yolu ve 6-2-6-2 döngüsünün uygulanışı
                </p>
              </div>
            </div>
            <div className="text-blue-300 shrink-0">
              {guideOpen ? <ChevronUp size={22} /> : <ChevronDown size={22} />}
            </div>
          </button>

          {guideOpen && (
            <div className="px-5 pb-6 pt-3 border-t border-white/10 space-y-3.5 text-xs md:text-sm text-white/80 leading-relaxed">
              <div className="p-3.5 rounded-xl bg-white/[0.04] border border-white/10">
                <h3 className="font-extrabold text-blue-300 mb-1">1. Mikrokozmik Yörünge Nedir?</h3>
                <p>
                  Kadim Taoist <em>Nei Dan</em> (İçsel Simya) öğretisinde insan bedeninde iki ana enerji otoyolu vardır: Omurga boyunca yükselen <strong className="text-red-300">Yönetici Kanal (Du Mai • Yang)</strong> ve yüz-göğüs hattından aşağı inen <strong className="text-blue-300">İşlevsel Kanal (Ren Mai • Yin)</strong>. Bu iki kanalı nefes ve odakla kesintisiz bir çember halinde döndürmek baş ağrısı, stres ve enerji tıkanıklıklarını çözer; fazla enerjinin başta sıkışmasını önler.
                </p>
              </div>
              <div className="p-3.5 rounded-xl bg-white/[0.04] border border-white/10">
                <h3 className="font-extrabold text-purple-300 mb-1">2. Oturuş ve &ldquo;Saksağan Köprüsü&rdquo; (Dil Kilidi)</h3>
                <ul className="list-disc pl-5 space-y-1">
                  <li><strong className="text-white">Dik Omurga:</strong> Sandalyede ayaklarınız yere tam basarak veya bağdaş kurarak dik oturun.</li>
                  <li><strong className="text-white">Dil Köprüsü (Çok Önemli):</strong> Çalışma boyunca <strong className="text-blue-200">dilinizin ucunu üst ön dişlerinizin hemen arkasındaki damağa</strong> nazikçe değdirin. Taoizmde buna <em>Saksağan Köprüsü</em> denir; sırttan gelen elektrik devresiyle önden inen devreyi birbirine bağlayan elektrik anahtarıdır.</li>
                </ul>
              </div>
              <div className="p-3.5 rounded-xl bg-white/[0.04] border border-white/10">
                <h3 className="font-extrabold text-blue-300 mb-1">3. 4 Aşamalı Döngü Adım Adım Nasıl Yapılır? (Sadece Burun Nefesi)</h3>
                <ul className="list-disc pl-5 space-y-1.5">
                  <li><strong className="text-red-300">1. Nefes Al (6 sn • Yang Yükselişi):</strong> Burnunuzdan sakin nefes alırken pelvik tabanı çok hafif sıkın; sıcak altın-kırmızı bir ışık topunun kuyruk sokumundan başlayıp bel, kürek kemikleri arası ve enseden geçerek <strong className="text-white">başınızın en tepesine (Taç Çakra)</strong> tırmandığını hayal edin.</li>
                  <li><strong className="text-purple-300">2. Tepede Tut (2 sn):</strong> Nefesi kasmadan yumuşakça tutarken ışığın tepe merkezinde (epifiz/hipofiz üzerinde) parladığını hissedin.</li>
                  <li><strong className="text-blue-300">3. Nefes Ver (6 sn • Yin İnişi):</strong> Burnunuzdan yavaşça nefes verirken ışığın iki kaş arasından, dil köprüsü üzerinden boğaza, kalbin ortasına ve oradan <strong className="text-white">göbek deliğinizin 3 parmak altına (Alt Dantian)</strong> serinletici bir şelale gibi indiğini imgeleyin.</li>
                  <li><strong className="text-amber-300">4. Dantian&apos;da Mühürle (2 sn):</strong> Yeni nefese geçmeden önce ışığın göbek altındaki enerji bataryasında depolandığını hissedin. (9 ila 36 tur önerilir.)</li>
                </ul>
              </div>
              <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-400/30 flex items-start gap-2.5 text-xs text-amber-100/85">
                <AlertTriangle className="text-amber-300 shrink-0 mt-0.5" size={16} />
                <div>
                  <strong className="text-amber-200">Kapanış Kuralı:</strong> Çalışmayı bitirirken enerjiyi asla baş bölgesinde bırakmayın! Son nefes verişle ışığı mutlaka <strong>göbek deliğinin 3 parmak altına</strong> indirin ve ellerinizi göbek altınıza koyup birkaç saniye dinlenin.
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Warning Alert */}
        <div className="bg-blue-900/20 border border-blue-500/30 p-4 rounded-xl flex items-start gap-4 mb-8 backdrop-blur-md">
          <ShieldAlert className="text-blue-400 shrink-0 mt-0.5" size={20} />
          <div className="text-xs md:text-sm text-blue-200/85 leading-relaxed">
            <strong className="text-blue-300">Canlı Hatırlatma:</strong> Dilinizin ucu üst damakta bağlı kalsın. Yalnızca burundan nefes alıp verin; bitişte ışığı mutlaka göbek altına (Alt Dantian) indirerek mühürleyin.
          </div>
        </div>

        {/* Animation & Timer Container */}
        <div className="bg-black/60 backdrop-blur-2xl border border-blue-500/20 rounded-[2.5rem] p-6 sm:p-8 md:p-12 shadow-[0_0_100px_rgba(59,130,246,0.1)] flex flex-col items-center justify-center relative overflow-hidden min-h-[500px]">
          <div className="w-full flex flex-wrap items-center justify-between gap-2 text-xs font-bold mb-5 z-20">
            <span className="bg-blue-500/20 border border-blue-500/50 text-blue-200 px-3.5 py-1.5 rounded-full">
              Tamamlanan Tur: {cycles}
            </span>
            <span className="bg-purple-500/15 border border-purple-400/40 text-purple-200 px-3.5 py-1.5 rounded-full">
              Ritim: 6 sn Al • 2 sn Tut • 6 sn Ver • 2 sn Mühür
            </span>
          </div>

          {/* Breathing Instruction */}
          <div className="text-center z-20 mb-4">
            <h2 className={`text-lg md:text-2xl font-extrabold transition-all duration-500 ${
              phase === 'INHALE' ? 'text-red-400' : 
              phase === 'EXHALE' ? 'text-blue-400' : 
              phase === 'IDLE' ? 'text-white/75' : 'text-purple-300'
            }`}>
              {getInstruction()}
            </h2>
            {isActive && (
              <div className="mt-3 flex flex-col items-center">
                <div className={`text-4xl font-black mb-2 ${phase === 'INHALE' ? 'text-red-400' : phase === 'EXHALE' ? 'text-blue-400' : 'text-purple-400'}`}>
                  {timeLeft} sn
                </div>
                <div className="w-48 h-2 bg-white/10 rounded-full overflow-hidden">
                  <div 
                    className={`h-full transition-all duration-75 ${phase === 'INHALE' ? 'bg-red-500' : phase === 'EXHALE' ? 'bg-blue-500' : 'bg-purple-500'}`} 
                    style={{ width: `${progress * 100}%` }}
                  />
                </div>
              </div>
            )}
          </div>

          {/* SVG Orbit Visualizer */}
          <div className="my-4 relative">
            <div className={`absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-64 h-64 bg-blue-500/20 blur-[100px] rounded-full transition-all duration-1000 ${isActive ? 'opacity-100 scale-150' : 'opacity-0 scale-50'}`} />
            
            <svg width="300" height="300" viewBox="0 0 300 300" className="relative z-10 overflow-visible">
              {/* The Orbit Path */}
              <path d="M 150 250 A 80 100 0 0 0 150 50" fill="none" stroke="rgba(239, 68, 68, 0.3)" strokeWidth="4" strokeDasharray="6,6" />
              <path d="M 150 50 A 80 100 0 0 0 150 250" fill="none" stroke="rgba(59, 130, 246, 0.3)" strokeWidth="4" strokeDasharray="6,6" />

              {/* Chakras / Energy Centers */}
              <circle cx="150" cy="250" r="10" fill="#EF4444" className="animate-pulse" /> {/* Root */}
              <circle cx="150" cy="50" r="10" fill="#A855F7" className="animate-pulse" />  {/* Crown */}
              <circle cx="150" cy="180" r="8" fill="#F59E0B" opacity="0.6" /> {/* Navel / Dantian */}
              <circle cx="150" cy="120" r="8" fill="#10B981" opacity="0.6" /> {/* Heart */}
              <circle cx="150" cy="80" r="8" fill="#3B82F6" opacity="0.6" />  {/* Throat */}

              {/* The Moving Energy Orb */}
              <g style={{ transform: `translate(${cx - 150}px, ${cy - 150}px)` }}>
                <circle cx="150" cy="150" r="14" fill={phase === 'INHALE' ? '#EF4444' : phase === 'EXHALE' ? '#3B82F6' : '#A855F7'} />
                <circle cx="150" cy="150" r="28" fill={phase === 'INHALE' ? '#EF4444' : phase === 'EXHALE' ? '#3B82F6' : '#A855F7'} opacity="0.4" className="animate-ping" />
              </g>
            </svg>
          </div>

          {/* Controls */}
          <div className="flex items-center gap-6 mt-auto z-10">
            <button 
              onClick={() => setIsActive(!isActive)}
              className="w-20 h-20 bg-gradient-to-tr from-blue-600 to-purple-600 rounded-full flex items-center justify-center text-white hover:scale-110 transition-transform shadow-[0_0_30px_rgba(59,130,246,0.5)]"
            >
              {isActive ? <Pause size={32} /> : <Play size={32} className="ml-2" />}
            </button>
            <button 
              onClick={() => { setIsActive(false); setPhase('IDLE'); setProgress(0); setTimeLeft(0); }}
              className="w-14 h-14 bg-white/10 hover:bg-white/20 rounded-full flex items-center justify-center text-white transition-colors"
            >
              <RotateCcw size={24} />
            </button>
          </div>

        </div>
      </div>
    </div>
  );
}

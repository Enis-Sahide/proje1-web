"use client";

import React, { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowLeft, Play, Pause, RotateCcw, Volume2, VolumeX, Droplet, ShieldAlert, BookOpen, ChevronDown, ChevronUp, AlertTriangle } from 'lucide-react';

type MarrowPhase = 'IDLE' | 'ABSORB' | 'COMPRESS' | 'RELEASE';
type TargetZone = 'spine' | 'femur' | 'cranial';

const ZONES: Record<TargetZone, { label: string; hz: number; note: string }> = {
  spine: {
    label: 'Omurga & Merkez İlik',
    hz: 285,
    note: 'Kuyruk sokumundan boyun omurlarına kadar tüm omurga iliğine beyaz-altın yaşam ışığı çekin.',
  },
  femur: {
    label: 'Uzun Kemikler (Bacak & Kol)',
    hz: 396,
    note: 'Ayak tabanları ve avuç içlerinden femur ve humerus kemiklerinin iliğine yoğun prana emilimi yapın.',
  },
  cranial: {
    label: 'Kafatası & Kristal Saray',
    hz: 528,
    note: 'Nefesi kafatası kemikleri üzerinden epifiz ve hipofiz çevresindeki kristal odaya yönlendirin.',
  },
};

export default function BoneMarrowLabPage() {
  const router = useRouter();
  const [zone, setZone] = useState<TargetZone>('spine');
  const [guideOpen, setGuideOpen] = useState(false);
  const [isActive, setIsActive] = useState(false);
  const [phase, setPhase] = useState<MarrowPhase>('IDLE');
  const [progress, setProgress] = useState(0);
  const [timeLeft, setTimeLeft] = useState(0);
  const [cycles, setCycles] = useState(0);
  const [densityScore, setDensityScore] = useState(12);
  const [soundEnabled, setSoundEnabled] = useState(true);

  const activeRef = useRef(isActive);
  const audioCtxRef = useRef<AudioContext | null>(null);

  useEffect(() => {
    activeRef.current = isActive;
  }, [isActive]);

  const playPulse = (freq: number) => {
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
      gain.gain.setValueAtTime(0.1, ctx.currentTime);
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
    if (!isActive) {
      setPhase('IDLE');
      setProgress(0);
      setTimeLeft(0);
      return;
    }

    const ABSORB_MS = 6000;
    const COMPRESS_MS = 6000;
    const RELEASE_MS = 6000;

    let currentPhase: MarrowPhase = 'ABSORB';
    let startTime = Date.now();
    let duration = ABSORB_MS;
    let rafId = 0;

    setPhase('ABSORB');
    playPulse(ZONES[zone].hz);

    const tick = () => {
      if (!activeRef.current) return;
      const now = Date.now();
      const elapsed = now - startTime;
      const p = Math.min(1, elapsed / duration);

      if (elapsed >= duration) {
        startTime = now;
        if (currentPhase === 'ABSORB') {
          currentPhase = 'COMPRESS';
          duration = COMPRESS_MS;
          setPhase('COMPRESS');
          playPulse(ZONES[zone].hz * 1.25);
        } else if (currentPhase === 'COMPRESS') {
          currentPhase = 'RELEASE';
          duration = RELEASE_MS;
          setPhase('RELEASE');
          playPulse(ZONES[zone].hz * 0.9);
        } else {
          currentPhase = 'ABSORB';
          duration = ABSORB_MS;
          setPhase('ABSORB');
          setCycles((c) => c + 1);
          setDensityScore((d) => Math.min(100, d + 11));
          playPulse(ZONES[zone].hz);
        }
        setProgress(0);
      } else {
        setProgress(p);
        setTimeLeft(Math.max(1, Math.ceil((duration - elapsed) / 1000)));
      }
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [isActive, zone]);

  const phaseText = (() => {
    switch (phase) {
      case 'IDLE':
        return 'Bölge seçin ve Kemik İliği Yıkamasını başlatın';
      case 'ABSORB':
        return '1. Gözeneklerden Çekiş (6 sn) • Deriden kemiğe beyaz ışık emilimi';
      case 'COMPRESS':
        return '2. Chi Sıkıştırma / Packing (6 sn) • Kasları kemiğe sarıp iliği titreştirin';
      case 'RELEASE':
        return '3. Hücresel Arınma (6 sn) • Gevşeyin, durgun enerjiyi dışarı bırakın';
    }
  })();

  return (
    <div className="min-h-screen pt-24 pb-24 px-6 relative bg-transparent selection:bg-rose-500 selection:text-white">
      <div className="fixed inset-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-rose-950/30 via-black to-black -z-60" />

      <div className="max-w-4xl mx-auto relative">
        <div className="flex justify-between items-center mb-10">
          <button
            onClick={() => router.push('/vip-teknolojiler')}
            className="flex items-center text-white/60 hover:text-rose-400 transition-colors cursor-pointer"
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
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-rose-500/15 border border-rose-500/35 text-rose-300 text-xs font-bold uppercase tracking-wider mb-3">
            <Droplet size={13} /> Usta Seviyesi • Taoist Xi Sui Jing (Nei Kung)
          </span>
          <h1 className="text-3xl md:text-5xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-rose-300 via-amber-100 to-rose-400 py-2 mb-3 tracking-wider uppercase">
            Kemik İliği Nefesi
          </h1>
          <p className="text-rose-100/65 max-w-2xl mx-auto text-sm md:text-base leading-relaxed">
            Kan ve kök hücre üretiminin merkezi olan kemik iliğini nefes, zihinsel odak ve izometrik Chi sıkıştırmasıyla yıkayarak yaşam enerjisi yoğunluğunu artırın.
          </p>
        </div>

        {/* Tıklanınca Açılır Başlangıç Rehberi */}
        <div className="mb-6 rounded-2xl border border-rose-400/35 bg-gradient-to-br from-rose-950/40 via-black/75 to-amber-950/25 backdrop-blur-xl overflow-hidden">
          <button
            type="button"
            onClick={() => setGuideOpen((o) => !o)}
            className="w-full flex items-center justify-between gap-3 px-5 py-4 text-left hover:bg-white/5 transition-colors cursor-pointer"
          >
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-xl bg-rose-400/15 border border-rose-400/35 text-rose-300 shrink-0">
                <BookOpen size={20} />
              </div>
              <div>
                <div className="text-sm md:text-base font-extrabold text-white flex flex-wrap items-center gap-2">
                  <span>Kemik İliği Nefesi Uygulama Protokolü &amp; Püf Noktaları</span>
                  <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-rose-400/20 text-rose-200 border border-rose-400/30">
                    {guideOpen ? 'Kapat' : 'Tıkla & Oku'}
                  </span>
                </div>
                <p className="text-xs text-rose-100/65 mt-0.5">
                  Xi Sui Jing (Kemik İliği Yıkama) kökeni, gözenek nefesi ve 6-6-6 Chi presleme tekniği
                </p>
              </div>
            </div>
            <div className="text-rose-300 shrink-0">
              {guideOpen ? <ChevronUp size={22} /> : <ChevronDown size={22} />}
            </div>
          </button>

          {guideOpen && (
            <div className="px-5 pb-6 pt-3 border-t border-white/10 space-y-3.5 text-xs md:text-sm text-white/80 leading-relaxed">
              <div className="p-3.5 rounded-xl bg-white/[0.04] border border-white/10">
                <h3 className="font-extrabold text-rose-300 mb-1">1. Kemik İliği Nefesi (Xi Sui Jing) Nedir?</h3>
                <p>
                  Shaolin ve Taoist geleneğin kurucularından Bodhidharma&apos;ya (Da Mo) dayanan <em>Xi Sui Jing (Kemik İliği Yıkama)</em> öğretisine göre yaşlanma, kemik iliğinin kuruması ve kan üretim kalitesinin düşmesiyle başlar. Bu teknik, yaşam enerjisini (Chi) deri gözeneklerinden doğrudan kemiklerin içine çekip sıkıştırarak kemik iliğini canlandırmayı hedefler.
                </p>
              </div>
              <div className="p-3.5 rounded-xl bg-white/[0.04] border border-white/10">
                <h3 className="font-extrabold text-amber-300 mb-1">2. Duruş ve Bölge Seçimi</h3>
                <p>
                  Dik oturun veya dizleriniz çok hafif bükülü ayakta (<em>Zhan Zhuang / Ağaç Duruşu</em>) durun. Önce odaklanacağınız kemik hattını seçin: <strong className="text-white">Omurga</strong> (merkez sinir sistemi), <strong className="text-white">Uzun Kemikler</strong> (kol ve bacaklardaki ana kan üretim kemikleri) veya <strong className="text-white">Kafatası</strong> (epifiz ve hipofiz çevresi).
                </p>
              </div>
              <div className="p-3.5 rounded-xl bg-white/[0.04] border border-white/10">
                <h3 className="font-extrabold text-rose-300 mb-1">3. 3 Aşamalı (6-6-6 sn) Uygulama Nasıl Yapılır?</h3>
                <ul className="list-disc pl-5 space-y-1.5">
                  <li><strong className="text-rose-200">1. Gözeneklerden Emilim (6 sn • Burundan Nefes Al):</strong> Burnunuzdan derin nefes alırken, avuç içlerinizden (<em>Laogong</em>), ayak tabanlarınızdan (<em>Yongquan</em>) ve seçtiğiniz bölgenin üzerindeki tüm deri gözeneklerinden bembeyaz-altın bir ışığın sünger gibi emilip kemiğin dış zarında toplandığını hayal edin.</li>
                  <li><strong className="text-amber-200">2. Chi Sıkıştırma / Packing (6 sn • Nefesi Tut & Kasları Kemiğe Sar):</strong> Nefesinizi içeride tutun. Pelvik tabanı hafifçe yukarı çekin ve seçtiğiniz bölgedeki kasları <strong className="text-white">%40–50 orta güçle kemiğe doğru izometrik olarak sıkın</strong> (kafatası seçiliyse yalnızca dilinizi damağa bastırıp çene/boyun kaslarını zorlamadan içsel odak kurun). Işığın kemik gözeneklerinden içeri, tam iliğin merkezine preslendiğini hissedin.</li>
                  <li><strong className="text-rose-200">3. Hücresel Arınma & Yayılım (6 sn • Burundan/Ağızdan Yumuşak Ver):</strong> Tüm kaslarınızı tamamen gevşetin ve nefesinizi yavaşça bırakın. Kemiklerin içinde tatlı bir sıcaklık ve elektriklenmenin yayıldığını, dumanlı/yorgun enerjinin gözeneklerden dışarı çıktığını imgeleyin.</li>
                </ul>
              </div>
              <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-400/30 flex items-start gap-2.5 text-xs text-amber-100/85">
                <AlertTriangle className="text-amber-300 shrink-0 mt-0.5" size={16} />
                <div>
                  <strong className="text-amber-200">Güvenlik Notu:</strong> Sıkıştırma aşamasında yüzünüze ve şakaklarınıza kan basıncı bindirmeyin; yüksek tansiyonunuz varsa nefesi tutarken aşırı ıkınma yapmadan yalnızca hafif kas tonusu ve zihinsel ışık preslemesi uygulayın.
                </div>
              </div>
            </div>
          )}
        </div>

        <div className="bg-rose-950/25 border border-rose-500/30 p-4 rounded-2xl flex items-start gap-3.5 mb-6 backdrop-blur-md">
          <ShieldAlert className="text-rose-400 shrink-0 mt-0.5" size={20} />
          <div className="text-xs md:text-sm text-rose-100/80 leading-relaxed">
            <strong className="text-rose-300">Odak Rehberi ({ZONES[zone].hz} Hz):</strong> {ZONES[zone].note}
          </div>
        </div>

        {/* Target Zone Selector */}
        <div className="flex flex-wrap items-center justify-center gap-2.5 mb-8">
          {(Object.keys(ZONES) as TargetZone[]).map((z) => (
            <button
              key={z}
              type="button"
              onClick={() => setZone(z)}
              className={`px-4 py-2 rounded-full text-xs font-bold border transition-all cursor-pointer ${
                zone === z
                  ? 'bg-rose-500 text-white border-rose-300 shadow-[0_0_15px_rgba(244,63,94,0.4)]'
                  : 'bg-white/5 text-white/70 border-white/10 hover:bg-white/10'
              }`}
            >
              {ZONES[z].label}
            </button>
          ))}
        </div>

        <div className="bg-black/65 backdrop-blur-2xl border border-rose-500/25 rounded-[2.5rem] p-6 sm:p-8 md:p-12 shadow-[0_0_90px_rgba(244,63,94,0.1)] flex flex-col items-center justify-center relative overflow-hidden min-h-[500px]">
          <div className="w-full flex flex-wrap items-center justify-between gap-2 text-xs font-bold mb-5 z-20">
            <span className="px-3.5 py-1.5 rounded-full bg-rose-500/20 border border-rose-500/40 text-rose-200">
              {cycles} Döngü
            </span>
            <span className="px-3.5 py-1.5 rounded-full bg-amber-500/15 border border-amber-400/35 text-amber-200">
              İlik Işık Yoğunluğu: %{densityScore}
            </span>
          </div>

          <div className="text-center mb-5 z-20">
            <h2 className="text-lg md:text-2xl font-extrabold text-white">{phaseText}</h2>
            {isActive && (
              <div className="mt-3 flex flex-col items-center">
                <div className="text-4xl font-black text-rose-300 mb-2">{timeLeft} sn</div>
                <div className="w-56 h-2 bg-white/10 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-rose-500 via-amber-200 to-white transition-all duration-75"
                    style={{ width: `${progress * 100}%` }}
                  />
                </div>
              </div>
            )}
          </div>

          {/* Crystalline Bone Matrix SVG */}
          <div className="my-4 relative">
            <svg width="265" height="270" viewBox="0 0 260 270" className="overflow-visible">
              {/* Outer Pore Rays during ABSORB */}
              {Array.from({ length: 12 }).map((_, idx) => {
                const ang = (idx * 30 * Math.PI) / 180;
                const rOuter = phase === 'ABSORB' ? 122 - progress * 38 : 116;
                const x1 = 130 + Math.cos(ang) * rOuter;
                const y1 = 135 + Math.sin(ang) * rOuter;
                const x2 = 130 + Math.cos(ang) * 56;
                const y2 = 135 + Math.sin(ang) * 56;
                return (
                  <line
                    key={idx}
                    x1={x1}
                    y1={y1}
                    x2={x2}
                    y2={y2}
                    stroke={phase === 'COMPRESS' ? '#FDE68A' : '#FDA4AF'}
                    strokeWidth={phase === 'COMPRESS' ? '2.5' : '1.3'}
                    strokeDasharray="4 4"
                    opacity={isActive ? 0.75 : 0.25}
                  />
                );
              })}

              {/* Cranial Halo & Pineal Crystal Core */}
              <circle
                cx="130"
                cy="44"
                r="21"
                fill={zone === 'cranial' ? 'rgba(253,230,138,0.32)' : 'rgba(255,255,255,0.06)'}
                stroke={zone === 'cranial' ? '#FDE68A' : 'rgba(255,255,255,0.28)'}
                strokeWidth="2.5"
              />
              <circle
                cx="130"
                cy="42"
                r={zone === 'cranial' ? 6 : 3.5}
                fill={zone === 'cranial' ? '#FEF08A' : 'rgba(253,164,175,0.5)'}
              />

              {/* Shoulder Girdle (Clavicle) */}
              <line
                x1="96"
                y1="80"
                x2="164"
                y2="80"
                stroke={zone === 'femur' ? 'rgba(254,240,138,0.75)' : 'rgba(255,255,255,0.28)'}
                strokeWidth="4.5"
                strokeLinecap="round"
              />

              {/* Left & Right Arm Bones (Humerus + Forearm) */}
              {/* Left Arm */}
              <line
                x1="96"
                y1="80"
                x2="70"
                y2="124"
                stroke={zone === 'femur' || phase === 'COMPRESS' ? '#FEF08A' : 'rgba(255,255,255,0.35)'}
                strokeWidth="7.5"
                strokeLinecap="round"
              />
              <line
                x1="70"
                y1="124"
                x2="54"
                y2="168"
                stroke={zone === 'femur' || phase === 'COMPRESS' ? '#FEF08A' : 'rgba(255,255,255,0.35)'}
                strokeWidth="6.5"
                strokeLinecap="round"
              />
              {/* Right Arm */}
              <line
                x1="164"
                y1="80"
                x2="190"
                y2="124"
                stroke={zone === 'femur' || phase === 'COMPRESS' ? '#FEF08A' : 'rgba(255,255,255,0.35)'}
                strokeWidth="7.5"
                strokeLinecap="round"
              />
              <line
                x1="190"
                y1="124"
                x2="206"
                y2="168"
                stroke={zone === 'femur' || phase === 'COMPRESS' ? '#FEF08A' : 'rgba(255,255,255,0.35)'}
                strokeWidth="6.5"
                strokeLinecap="round"
              />
              {/* Inner Marrow Core Highlights for Arms */}
              {(zone === 'femur' || phase === 'COMPRESS') && (
                <>
                  <line x1="96" y1="80" x2="70" y2="124" stroke="#FB7185" strokeWidth="2.2" strokeLinecap="round" />
                  <line x1="70" y1="124" x2="54" y2="168" stroke="#FB7185" strokeWidth="2" strokeLinecap="round" />
                  <line x1="164" y1="80" x2="190" y2="124" stroke="#FB7185" strokeWidth="2.2" strokeLinecap="round" />
                  <line x1="190" y1="124" x2="206" y2="168" stroke="#FB7185" strokeWidth="2" strokeLinecap="round" />
                </>
              )}
              {/* Shoulder, Elbow & Laogong Palm Energy Nodes */}
              <circle cx="96" cy="80" r="3.8" fill="#FDA4AF" />
              <circle cx="164" cy="80" r="3.8" fill="#FDA4AF" />
              <circle cx="70" cy="124" r="3.6" fill="#FDA4AF" />
              <circle cx="190" cy="124" r="3.6" fill="#FDA4AF" />
              <circle
                cx="52"
                cy="173"
                r="5.2"
                fill={zone === 'femur' ? '#FEF08A' : 'rgba(253,164,175,0.45)'}
                stroke="#FB7185"
                strokeWidth="1.5"
              />
              <circle
                cx="208"
                cy="173"
                r="5.2"
                fill={zone === 'femur' ? '#FEF08A' : 'rgba(253,164,175,0.45)'}
                stroke="#FB7185"
                strokeWidth="1.5"
              />

              {/* Spine Vertebrae Column */}
              {Array.from({ length: 7 }).map((_, v) => (
                <rect
                  key={v}
                  x="119"
                  y={76 + v * 15.5}
                  width="22"
                  height="10.5"
                  rx="5"
                  fill={
                    zone === 'spine' || phase === 'COMPRESS'
                      ? `rgba(254, 240, 138, ${0.42 + (densityScore / 100) * 0.58})`
                      : 'rgba(253,164,175,0.35)'
                  }
                  stroke="#FDA4AF"
                  strokeWidth="1.2"
                />
              ))}

              {/* Pelvic Hip Girdle */}
              <line
                x1="108"
                y1="188"
                x2="152"
                y2="188"
                stroke={zone === 'femur' ? 'rgba(254,240,138,0.75)' : 'rgba(255,255,255,0.28)'}
                strokeWidth="5"
                strokeLinecap="round"
              />

              {/* Left & Right Leg Bones (Femur + Tibia) */}
              <line
                x1="108"
                y1="188"
                x2="94"
                y2="224"
                stroke={zone === 'femur' || phase === 'COMPRESS' ? '#FEF08A' : 'rgba(255,255,255,0.35)'}
                strokeWidth="8.5"
                strokeLinecap="round"
              />
              <line
                x1="94"
                y1="224"
                x2="86"
                y2="254"
                stroke={zone === 'femur' || phase === 'COMPRESS' ? '#FEF08A' : 'rgba(255,255,255,0.35)'}
                strokeWidth="7.2"
                strokeLinecap="round"
              />
              <line
                x1="152"
                y1="188"
                x2="166"
                y2="224"
                stroke={zone === 'femur' || phase === 'COMPRESS' ? '#FEF08A' : 'rgba(255,255,255,0.35)'}
                strokeWidth="8.5"
                strokeLinecap="round"
              />
              <line
                x1="166"
                y1="224"
                x2="174"
                y2="254"
                stroke={zone === 'femur' || phase === 'COMPRESS' ? '#FEF08A' : 'rgba(255,255,255,0.35)'}
                strokeWidth="7.2"
                strokeLinecap="round"
              />
              {/* Inner Marrow Core Highlights for Legs */}
              {(zone === 'femur' || phase === 'COMPRESS') && (
                <>
                  <line x1="108" y1="188" x2="94" y2="224" stroke="#FB7185" strokeWidth="2.4" strokeLinecap="round" />
                  <line x1="94" y1="224" x2="86" y2="254" stroke="#FB7185" strokeWidth="2" strokeLinecap="round" />
                  <line x1="152" y1="188" x2="166" y2="224" stroke="#FB7185" strokeWidth="2.4" strokeLinecap="round" />
                  <line x1="166" y1="224" x2="174" y2="254" stroke="#FB7185" strokeWidth="2" strokeLinecap="round" />
                </>
              )}
              {/* Hip, Knee & Yongquan Sole Energy Nodes */}
              <circle cx="108" cy="188" r="4" fill="#FDA4AF" />
              <circle cx="152" cy="188" r="4" fill="#FDA4AF" />
              <circle cx="94" cy="224" r="3.8" fill="#FDA4AF" />
              <circle cx="166" cy="224" r="3.8" fill="#FDA4AF" />
              <circle
                cx="85"
                cy="258"
                r="5.2"
                fill={zone === 'femur' ? '#FEF08A' : 'rgba(253,164,175,0.45)'}
                stroke="#FB7185"
                strokeWidth="1.5"
              />
              <circle
                cx="175"
                cy="258"
                r="5.2"
                fill={zone === 'femur' ? '#FEF08A' : 'rgba(253,164,175,0.45)'}
                stroke="#FB7185"
                strokeWidth="1.5"
              />
            </svg>
          </div>

          <div className="flex items-center gap-5 mt-4 z-10">
            <button
              type="button"
              onClick={() => setIsActive((a) => !a)}
              className="p-5 bg-gradient-to-tr from-rose-600 to-amber-500 rounded-full flex items-center justify-center text-white hover:scale-110 transition-transform shadow-[0_0_30px_rgba(244,63,94,0.45)] cursor-pointer"
            >
              {isActive ? <Pause size={30} /> : <Play size={30} className="ml-1" />}
            </button>
            <button
              type="button"
              onClick={() => {
                setIsActive(false);
                setCycles(0);
                setDensityScore(12);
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

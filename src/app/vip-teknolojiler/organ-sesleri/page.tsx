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
  Wind,
  BookOpen,
  ChevronDown,
  ChevronUp,
  AlertTriangle,
  Sparkles,
} from 'lucide-react';

type OrganPhase = 'IDLE' | 'INHALE' | 'SOUND_OUT' | 'SMILE_SEAL';

interface HealingOrgan {
  id: string;
  organ: string;
  taoName: string;
  phonetic: string;
  element: string;
  hz: number;
  color: string;
  toxinEmotion: string;
  virtueEmotion: string;
  postureTip: string;
}

const HEALING_ORGANS: HealingOrgan[] = [
  {
    id: 'lung',
    organ: 'Akciğerler',
    taoName: 'SI (Metal Elementi)',
    phonetic: 'Ssssssss...',
    element: 'Metal • Beyaz Kristal Işık',
    hz: 220,
    color: '#E2E8F0',
    toxinEmotion: 'Hüzün, Keder & Yas',
    virtueEmotion: 'Cesaret, Ferahlık & Doğruluk',
    postureTip: 'Dişlerinizi hafifçe birleştirin, dilinizi geride tutun; avuçlarınızı göğüs önünden yukarı/ileri açarak uzun fısıltılı "Ssssss..." sesi çıkarın.',
  },
  {
    id: 'kidney',
    organ: 'Böbrekler',
    taoName: 'CHUI (Su Elementi)',
    phonetic: 'Çuuuuuuu...',
    element: 'Su • Derin Safir Mavi Işık',
    hz: 319.9,
    color: '#38BDF8',
    toxinEmotion: 'Korku, Güvensizlik & Şok',
    virtueEmotion: 'Sükûnet, Bilgelik & Öz İrade',
    postureTip: 'Ellerinizi belinizin arkasındaki böbreklerin üzerine koyup ısıtın; dudaklarınızı mum üfler gibi yuvarlayıp "Çuuuuu..." fısıltısıyla soğuk korkuyu boşaltın.',
  },
  {
    id: 'liver',
    organ: 'Karaciğer',
    taoName: 'XU (Ağaç Elementi)',
    phonetic: 'Şşşşşşşş...',
    element: 'Ağaç • Zümrüt Yeşili Işık',
    hz: 317.8,
    color: '#34D399',
    toxinEmotion: 'Öfke, Kıskançlık & Tahammülsüzlük',
    virtueEmotion: 'Şefkat, Nezaket & Yaratıcılık',
    postureTip: 'Ellerinizi sağ kaburga altınıza (karaciğer üzerine) koyun, gözlerinizi canlı şekilde açarak "Şşşşşş..." fısıltısıyla biriken sıcak öfke buharını bırakın.',
  },
  {
    id: 'heart',
    organ: 'Kalp',
    taoName: 'KE (Ateş Elementi)',
    phonetic: 'Haaaaaaa...',
    element: 'Ateş • Yakut Pembe-Kırmızı Işık',
    hz: 639,
    color: '#FB7185',
    toxinEmotion: 'Sabırsızlık, Acelecilik & Nefret',
    virtueEmotion: 'Koşulsuz Sevgi, Neşe & Huzur',
    postureTip: 'Ellerinizi kalp üzerine yerleştirin; ağzınızı hafifçe aralayarak boğaz arkasından yumuşak fısıltılı "Haaaaa..." sesiyle kalpteki aşırı harareti tahliye edin.',
  },
  {
    id: 'spleen',
    organ: 'Mide & Dalak',
    taoName: 'HU (Toprak Elementi)',
    phonetic: 'Huuuuuuu...',
    element: 'Toprak • Altın Sarısı Işık',
    hz: 117.3,
    color: '#FACC15',
    toxinEmotion: 'Endişe, Kuruntu & Takıntılı Düşünce',
    virtueEmotion: 'Güven, Topraklanma & İçsel Denge',
    postureTip: 'Parmak uçlarınızı sol kaburga altınıza ve mide üstüne nazikçe koyun; dudaklarınızı boru gibi yuvarlayıp gırtlaktan derin fısıltılı "Huuuuu..." sesi verin.',
  },
  {
    id: 'triple',
    organ: 'Üçlü Isıtıcı (Tüm Beden)',
    taoName: 'XI (Termal & Lenf Dengeleyici)',
    phonetic: 'Hiiiiiii...',
    element: 'Eter • Eflatun-İndigo Işık',
    hz: 315.8,
    color: '#A78BFA',
    toxinEmotion: 'Uykusuzluk, Tükenmişlik & İç Sıkıntı',
    virtueEmotion: 'Bütüncül Uyum & Derin Yenilenme',
    postureTip: 'Oturarak veya sırtüstü uzanarak ellerinizi baş hizasından göbek altına doğru indirirken "Hiiiii..." fısıltısıyla üst bedendeki sıcaklığı alt bedene dengeleyin.',
  },
];

export default function SixHealingSoundsPage() {
  const router = useRouter();
  const [selected, setSelected] = useState<HealingOrgan>(HEALING_ORGANS[0]);
  const [guideOpen, setGuideOpen] = useState(false);
  const [isActive, setIsActive] = useState(false);
  const [phase, setPhase] = useState<OrganPhase>('IDLE');
  const [progress, setProgress] = useState(0);
  const [timeLeft, setTimeLeft] = useState(0);
  const [cycles, setCycles] = useState(0);
  const [soundEnabled, setSoundEnabled] = useState(true);

  const activeRef = useRef(isActive);
  const audioRef = useRef<{ ctx: AudioContext; osc: OscillatorNode; gain: GainNode } | null>(null);

  useEffect(() => {
    activeRef.current = isActive;
  }, [isActive]);

  const stopTone = () => {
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
      stopTone();
      return;
    }
    try {
      const Ctx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!Ctx) return;
      stopTone();
      const ctx = new Ctx();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.value = selected.hz;
      gain.gain.value = 0.06;
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      audioRef.current = { ctx, osc, gain };
    } catch {
      // ignore
    }
    return () => stopTone();
  }, [isActive, soundEnabled, selected.hz]);

  useEffect(() => {
    if (!isActive) {
      setPhase('IDLE');
      setProgress(0);
      setTimeLeft(0);
      return;
    }

    const INHALE_MS = 5000;
    const SOUND_MS = 8000;
    const SMILE_MS = 4000;

    let currentPhase: OrganPhase = 'INHALE';
    let start = Date.now();
    let dur = INHALE_MS;
    let rafId = 0;

    setPhase('INHALE');

    const tick = () => {
      if (!activeRef.current) return;
      const now = Date.now();
      const elapsed = now - start;
      const p = Math.min(1, elapsed / dur);

      if (audioRef.current) {
        const target = currentPhase === 'SOUND_OUT' ? 0.12 : currentPhase === 'SMILE_SEAL' ? 0.07 : 0.04;
        audioRef.current.gain.gain.setTargetAtTime(target, audioRef.current.ctx.currentTime, 0.15);
      }

      if (elapsed >= dur) {
        start = now;
        if (currentPhase === 'INHALE') {
          currentPhase = 'SOUND_OUT';
          dur = SOUND_MS;
          setPhase('SOUND_OUT');
        } else if (currentPhase === 'SOUND_OUT') {
          currentPhase = 'SMILE_SEAL';
          dur = SMILE_MS;
          setPhase('SMILE_SEAL');
        } else {
          currentPhase = 'INHALE';
          dur = INHALE_MS;
          setPhase('INHALE');
          setCycles((c) => c + 1);
        }
        setProgress(0);
      } else {
        setProgress(p);
        setTimeLeft(Math.max(1, Math.ceil((dur - elapsed) / 1000)));
      }
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [isActive, selected.id]);

  const phaseTitle = (() => {
    switch (phase) {
      case 'IDLE':
        return `${selected.organ} Arınmasını Başlatın (${selected.hz} Hz)`;
      case 'INHALE':
        return `1. Burundan Nefes Al (5 sn) • ${selected.organ} Merkezine Parlak Işık Çekin`;
      case 'SOUND_OUT':
        return `2. Fısıltıyla Ver (8 sn): "${selected.phonetic}" • ${selected.toxinEmotion} Dumanını Boşaltın`;
      case 'SMILE_SEAL':
        return `3. İçsel Gülümseme (4 sn) • ${selected.organ} İçinde "${selected.virtueEmotion}" Parlıyor`;
    }
  })();

  return (
    <div className="min-h-screen pt-24 pb-24 px-6 relative bg-transparent selection:bg-teal-400 selection:text-black">
      <div className="fixed inset-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-teal-950/35 via-black to-black -z-60" />

      <div className="max-w-4xl mx-auto relative">
        <div className="flex justify-between items-center mb-10">
          <button
            onClick={() => router.push('/breathwork')}
            className="flex items-center text-white/60 hover:text-teal-400 transition-colors cursor-pointer"
          >
            <ArrowLeft size={20} className="mr-2" /> Nefes Çalışmalarına Dön
          </button>

          <button
            onClick={() => setSoundEnabled((s) => !s)}
            className="text-white/60 hover:text-white p-3 bg-white/5 rounded-full backdrop-blur-md cursor-pointer"
          >
            {soundEnabled ? <Volume2 size={20} /> : <VolumeX size={20} />}
          </button>
        </div>

        <div className="text-center mb-7">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-teal-500/15 border border-teal-500/35 text-teal-300 text-xs font-bold uppercase tracking-wider mb-3">
            <Wind size={13} /> Çırak &amp; Üstü • Kadim Taoist Tıbbi Qigong (Liu Zi Jue)
          </span>
          <h1 className="text-3xl md:text-5xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-teal-300 via-emerald-200 to-cyan-300 py-2 mb-3 tracking-wider uppercase">
            6 Şifalı Organ Sesi
          </h1>
          <p className="text-teal-100/65 max-w-2xl mx-auto text-sm md:text-base leading-relaxed">
            Organlarda sıkışan öfke, korku, hüzün ve endişe enerjilerini 6 kadim fonetik fısıltı nefesi ve İçsel Gülümseme simyasıyla temizleyin.
          </p>
        </div>

        {/* Tıklanınca Açılır Uygulama Protokolü */}
        <div className="mb-6 rounded-2xl border border-teal-400/35 bg-gradient-to-br from-teal-950/40 via-black/75 to-emerald-950/25 backdrop-blur-xl overflow-hidden">
          <button
            type="button"
            onClick={() => setGuideOpen((o) => !o)}
            className="w-full flex items-center justify-between gap-3 px-5 py-4 text-left hover:bg-white/5 transition-colors cursor-pointer"
          >
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-xl bg-teal-400/15 border border-teal-400/35 text-teal-300 shrink-0">
                <BookOpen size={20} />
              </div>
              <div>
                <div className="text-sm md:text-base font-extrabold text-white flex flex-wrap items-center gap-2">
                  <span>6 Şifalı Organ Sesi Uygulama Protokolü &amp; Püf Noktaları</span>
                  <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-teal-400/20 text-teal-200 border border-teal-400/30">
                    {guideOpen ? 'Kapat' : 'Tıkla & Oku'}
                  </span>
                </div>
                <p className="text-xs text-teal-100/65 mt-0.5">
                  Beş Element yaratım sırası, fısıltılı (sub-vokal) ses sırrı ve İçsel Gülümseme mühürlemesi
                </p>
              </div>
            </div>
            <div className="text-teal-300 shrink-0">
              {guideOpen ? <ChevronUp size={22} /> : <ChevronDown size={22} />}
            </div>
          </button>

          {guideOpen && (
            <div className="px-5 pb-6 pt-3 border-t border-white/10 space-y-3.5 text-xs md:text-sm text-white/80 leading-relaxed">
              <div className="p-3.5 rounded-xl bg-white/[0.04] border border-white/10">
                <h3 className="font-extrabold text-teal-300 mb-1">1. Liu Zi Jue (6 Şifalı Ses) Nedir?</h3>
                <p>
                  Taoist hekim Sun Simiao tarafından sistemleştirilen bu kadim teknik, her organın kendine özgü bir zar titreşimi olduğunu ve bastırılmış duyguların (karaciğerde öfke, böbrekte korku, akciğerde keder, midede endişe, kalpte sabırsızlık) organları aşırı ısıtarak tıkadığını öğretir. İleri meridyen ve ateş çalışmalarına geçmeden önce organları arındıran ilk simya basamağıdır.
                </p>
              </div>
              <div className="p-3.5 rounded-xl bg-white/[0.04] border border-white/10">
                <h3 className="font-extrabold text-teal-300 mb-1">2. En Önemli Kural: Bağırarak Değil, &ldquo;Fısıltıyla&rdquo; Okuyun!</h3>
                <p>
                  Kadim kurala göre şifalı sesler yüksek sesle bağırarak değil; <strong className="text-white">yalnızca sizin duyabileceğiniz yumuşak, uzun bir hava fısıltısı (sub-vokal titreşim)</strong> şeklinde çıkarılır. Ses tellerini değil dudak, diş ve dil pozisyonunu kullanarak iç organ zarında rezonans oluşturulur.
                </p>
              </div>
              <div className="p-3.5 rounded-xl bg-white/[0.04] border border-white/10">
                <h3 className="font-extrabold text-teal-300 mb-1">3. 5-8-4 Döngüsü Nasıl Uygulanır?</h3>
                <ul className="list-disc pl-5 space-y-1.5">
                  <li><strong className="text-teal-200">1. Nefes Al (5 sn • Burundan):</strong> Seçtiğiniz organın yerini ellerinizle hissedin ve o organın kendi element rengindeki berrak ışığı içine çektiğini hayal edin.</li>
                  <li><strong className="text-teal-200">2. Şifalı Fısıltıyla Ver (8 sn • Ağızdan):</strong> İlgili sesi (<em>Sssss / Çuuuu / Şşşşş / Haaaa / Huuuu / Hiiii</em>) çıkarırken organda birikmiş bulanık gri/koyu duygu dumanının ağzınızdan dışarı atılıp toprağa karıştığını imgeleyin.</li>
                  <li><strong className="text-teal-200">3. İçsel Gülümseme (4 sn • Doğal Dinlenme):</strong> Gözlerinizi kapatıp o organınıza içtenlikle gülümseyin; temizlenen boşluğun şefkat, cesaret ve huzurla parladığını hissedin. (Her organ için 3 veya 6 tekrar idealdir.)</li>
                </ul>
              </div>
              <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-400/30 flex items-start gap-2.5 text-xs text-amber-100/85">
                <AlertTriangle className="text-amber-300 shrink-0 mt-0.5" size={16} />
                <div>
                  <strong className="text-amber-200">Uygulama Sırası Tavsiyesi:</strong> Tüm bedeni baştan sona arındırmak istediğinizde yukarıdaki sekme sırasını (Akciğer → Böbrek → Karaciğer → Kalp → Mide/Dalak → Üçlü Isıtıcı) takip edin; bu sıra Taoist Beş Elementin birbirini besleme sırasıdır.
                </div>
              </div>
            </div>
          )}
        </div>

        {/* 6 Organ Selector */}
        <div className="flex flex-wrap justify-center gap-2 mb-6">
          {HEALING_ORGANS.map((o) => (
            <button
              key={o.id}
              type="button"
              onClick={() => {
                setSelected(o);
                setCycles(0);
              }}
              className={`px-3.5 py-2 rounded-xl text-xs font-extrabold border transition-all cursor-pointer ${
                selected.id === o.id
                  ? 'bg-teal-500/25 border-teal-300 text-white shadow-[0_0_20px_rgba(45,212,191,0.28)]'
                  : 'bg-white/5 border-white/10 text-white/65 hover:bg-white/10'
              }`}
            >
              {o.organ} ({o.phonetic.slice(0, 4)})
            </button>
          ))}
        </div>

        <div className="bg-teal-950/25 border border-teal-500/30 p-4 rounded-2xl flex items-start gap-3 mb-8 text-xs md:text-sm text-teal-100/85">
          <Sparkles size={18} className="text-teal-300 shrink-0 mt-0.5" />
          <div className="space-y-1">
            <div>
              <strong style={{ color: selected.color }}>
                {selected.organ} • {selected.taoName} ({selected.hz} Hz):
              </strong>{' '}
              <span className="text-white/70">Temizlenen Gölge:</span>{' '}
              <strong className="text-rose-300">{selected.toxinEmotion}</strong> →{' '}
              <span className="text-white/70">Uyanan Erdem:</span>{' '}
              <strong className="text-emerald-300">{selected.virtueEmotion}</strong>
            </div>
            <p className="text-white/75 text-xs">{selected.postureTip}</p>
          </div>
        </div>

        <div className="bg-black/65 backdrop-blur-2xl border border-teal-500/25 rounded-[2.5rem] p-6 sm:p-8 md:p-12 shadow-[0_0_90px_rgba(45,212,191,0.12)] flex flex-col items-center justify-center relative overflow-hidden min-h-[520px]">
          <div className="w-full flex flex-wrap items-center justify-between gap-2 text-xs font-bold mb-5 z-20">
            <span className="px-3.5 py-1.5 rounded-full bg-teal-500/20 border border-teal-400/40 text-teal-200">
              {selected.organ} Tekrarı: {cycles} / 6
            </span>
            <span className="px-3.5 py-1.5 rounded-full bg-white/5 border border-white/15 text-white/80">
              {selected.element}
            </span>
          </div>

          <div className="text-center mb-4 z-20">
            <h2 className="text-lg md:text-2xl font-extrabold text-white">{phaseTitle}</h2>
            {isActive && (
              <div className="mt-3 flex flex-col items-center">
                <div className="text-3xl font-black mb-2" style={{ color: selected.color }}>
                  {phase === 'SOUND_OUT' ? `${selected.phonetic} (${timeLeft}s)` : `${timeLeft} sn`}
                </div>
                <div className="w-56 h-2 bg-white/10 rounded-full overflow-hidden">
                  <div
                    className="h-full transition-all duration-75"
                    style={{ width: `${progress * 100}%`, backgroundColor: selected.color }}
                  />
                </div>
              </div>
            )}
          </div>

          {/* Interactive Organ Torso SVG */}
          <div className="my-3 relative">
            <svg width="260" height="275" viewBox="0 0 260 275" className="overflow-visible">
              {/* Meditator Torso Silhouette */}
              <circle cx="130" cy="36" r="19" fill="rgba(255,255,255,0.04)" stroke="rgba(255,255,255,0.22)" strokeWidth="1.5" />
              <path
                d="M90 74 C104 62 156 62 170 74 L188 188 C192 214 176 246 130 246 C84 246 68 214 72 188 Z"
                fill="rgba(255,255,255,0.03)"
                stroke="rgba(255,255,255,0.2)"
                strokeWidth="1.6"
              />

              {/* Triple Warmer Full Axis */}
              <line
                x1="130"
                y1="58"
                x2="130"
                y2="236"
                stroke={selected.id === 'triple' ? '#A78BFA' : 'rgba(255,255,255,0.12)'}
                strokeWidth={selected.id === 'triple' ? '8' : '2'}
                strokeDasharray={selected.id === 'triple' ? undefined : '4 4'}
              />

              {/* Lungs (Left & Right Lobes) */}
              <ellipse
                cx="106"
                cy="108"
                rx="19"
                ry="27"
                fill={selected.id === 'lung' ? 'rgba(226,232,240,0.42)' : 'rgba(255,255,255,0.06)'}
                stroke={selected.id === 'lung' ? '#FFFFFF' : 'rgba(255,255,255,0.2)'}
                strokeWidth={selected.id === 'lung' ? '2.4' : '1.1'}
              />
              <ellipse
                cx="154"
                cy="108"
                rx="19"
                ry="27"
                fill={selected.id === 'lung' ? 'rgba(226,232,240,0.42)' : 'rgba(255,255,255,0.06)'}
                stroke={selected.id === 'lung' ? '#FFFFFF' : 'rgba(255,255,255,0.2)'}
                strokeWidth={selected.id === 'lung' ? '2.4' : '1.1'}
              />

              {/* Heart (Center-Left) */}
              <circle
                cx="134"
                cy="114"
                r={selected.id === 'heart' && phase !== 'IDLE' ? 16 : 13}
                fill={selected.id === 'heart' ? 'rgba(251,113,133,0.55)' : 'rgba(251,113,133,0.12)'}
                stroke={selected.id === 'heart' ? '#FDA4AF' : 'rgba(251,113,133,0.3)'}
                strokeWidth={selected.id === 'heart' ? '2.5' : '1.1'}
              />

              {/* Liver (Viewer's Left = Body's Right Ribcage) */}
              <ellipse
                cx="105"
                cy="154"
                rx="22"
                ry="13"
                fill={selected.id === 'liver' ? 'rgba(52,211,153,0.5)' : 'rgba(52,211,153,0.1)'}
                stroke={selected.id === 'liver' ? '#6EE7B7' : 'rgba(52,211,153,0.28)'}
                strokeWidth={selected.id === 'liver' ? '2.5' : '1.1'}
              />

              {/* Stomach & Spleen (Viewer's Right = Body's Left Ribcage) */}
              <ellipse
                cx="153"
                cy="156"
                rx="20"
                ry="13"
                fill={selected.id === 'spleen' ? 'rgba(250,204,21,0.5)' : 'rgba(250,204,21,0.1)'}
                stroke={selected.id === 'spleen' ? '#FEF08A' : 'rgba(250,204,21,0.28)'}
                strokeWidth={selected.id === 'spleen' ? '2.5' : '1.1'}
              />

              {/* Kidneys (Lower Left & Right) */}
              <ellipse
                cx="108"
                cy="192"
                rx="11"
                ry="16"
                fill={selected.id === 'kidney' ? 'rgba(56,189,248,0.55)' : 'rgba(56,189,248,0.1)'}
                stroke={selected.id === 'kidney' ? '#7DD3FC' : 'rgba(56,189,248,0.28)'}
                strokeWidth={selected.id === 'kidney' ? '2.4' : '1.1'}
              />
              <ellipse
                cx="152"
                cy="192"
                rx="11"
                ry="16"
                fill={selected.id === 'kidney' ? 'rgba(56,189,248,0.55)' : 'rgba(56,189,248,0.1)'}
                stroke={selected.id === 'kidney' ? '#7DD3FC' : 'rgba(56,189,248,0.28)'}
                strokeWidth={selected.id === 'kidney' ? '2.4' : '1.1'}
              />
            </svg>
          </div>

          <div className="flex items-center gap-5 mt-3 z-10">
            <button
              type="button"
              onClick={() => setIsActive((a) => !a)}
              className="p-5 bg-gradient-to-tr from-teal-500 to-emerald-400 rounded-full flex items-center justify-center text-black hover:scale-110 transition-transform shadow-[0_0_30px_rgba(45,212,191,0.45)] cursor-pointer"
            >
              {isActive ? <Pause size={30} /> : <Play size={30} className="ml-1" />}
            </button>
            <button
              type="button"
              onClick={() => {
                setIsActive(false);
                setCycles(0);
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

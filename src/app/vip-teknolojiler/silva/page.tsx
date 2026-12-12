"use client";

import React, { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowLeft, Brain, Sparkles, Volume2, VolumeX, Zap, CheckCircle2, RotateCcw, BookOpen, ChevronDown, ChevronUp } from 'lucide-react';

type SilvaStage = 'DESCENT' | 'BLUE_LASER' | 'WHITE_FRAME' | 'SEALED';

export default function SilvaThetaScreenPage() {
  const router = useRouter();
  const [guideOpen, setGuideOpen] = useState(false);
  const [stage, setStage] = useState<SilvaStage>('DESCENT');
  const [descentNum, setDescentNum] = useState<number>(3);
  const [isDescending, setIsDescending] = useState(false);
  const [thetaToneActive, setThetaToneActive] = useState(false);

  const [shadowInput, setShadowInput] = useState('');
  const [isErasing, setIsErasing] = useState(false);
  const [eraseProgress, setEraseProgress] = useState(0);

  const [newRealityInput, setNewRealityInput] = useState('');
  const audioRef = useRef<{ ctx: AudioContext; osc: OscillatorNode; lfo: OscillatorNode } | null>(null);

  const stopThetaTone = () => {
    try {
      audioRef.current?.osc.stop();
      audioRef.current?.lfo.stop();
      void audioRef.current?.ctx.close();
    } catch {
      // ignore
    }
    audioRef.current = null;
    setThetaToneActive(false);
  };

  const toggleThetaTone = () => {
    if (thetaToneActive) {
      stopThetaTone();
      return;
    }
    try {
      const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!Ctx) return;
      const ctx = new Ctx();
      const osc = ctx.createOscillator();
      const lfo = ctx.createOscillator();
      const lfoGain = ctx.createGain();
      const master = ctx.createGain();

      // 216 Hz taşıyıcı + 6 Hz Teta izokronik puls
      osc.type = 'sine';
      osc.frequency.value = 216;
      lfo.type = 'sine';
      lfo.frequency.value = 6;
      lfoGain.gain.value = 0.05;
      master.gain.value = 0.08;

      lfo.connect(lfoGain);
      lfoGain.connect(master.gain);
      osc.connect(master);
      master.connect(ctx.destination);

      osc.start();
      lfo.start();
      audioRef.current = { ctx, osc, lfo };
      setThetaToneActive(true);
    } catch {
      // ignore
    }
  };

  useEffect(() => {
    return () => stopThetaTone();
  }, []);

  const startDescent = () => {
    setIsDescending(true);
    setDescentNum(3);
    let current = 3;
    const iv = setInterval(() => {
      current -= 1;
      if (current >= 1) {
        setDescentNum(current);
      } else {
        clearInterval(iv);
        setIsDescending(false);
        setStage('BLUE_LASER');
      }
    }, 2800);
  };

  const triggerBlueLaserErase = () => {
    if (!shadowInput.trim() || isErasing) return;
    setIsErasing(true);
    setEraseProgress(0);
    const start = Date.now();
    const duration = 2600;
    const step = () => {
      const p = Math.min(1, (Date.now() - start) / duration);
      setEraseProgress(p);
      if (p < 1) {
        requestAnimationFrame(step);
      } else {
        setIsErasing(false);
        setShadowInput('');
        setStage('WHITE_FRAME');
      }
    };
    requestAnimationFrame(step);
  };

  return (
    <div className="min-h-screen pt-24 pb-24 px-6 relative bg-transparent selection:bg-emerald-400 selection:text-black">
      <div className="fixed inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-emerald-950/35 via-black to-black -z-60" />

      <div className="max-w-4xl mx-auto relative">
        <div className="flex justify-between items-center mb-10">
          <button
            onClick={() => router.push('/vip-teknolojiler')}
            className="flex items-center text-white/60 hover:text-emerald-400 transition-colors cursor-pointer"
          >
            <ArrowLeft size={20} className="mr-2" /> Kadim Uygulamalara Dön
          </button>

          <button
            onClick={toggleThetaTone}
            className={`px-4 py-2 rounded-full text-xs font-bold flex items-center gap-2 border transition-all cursor-pointer ${
              thetaToneActive
                ? 'bg-emerald-500/20 border-emerald-400 text-emerald-300'
                : 'bg-white/5 border-white/10 text-white/65 hover:text-white'
            }`}
          >
            {thetaToneActive ? <Volume2 size={16} /> : <VolumeX size={16} />}
            <span>{thetaToneActive ? '6 Hz Teta Frekansı Açık' : '6 Hz Teta Tonunu Aç'}</span>
          </button>
        </div>

        <div className="text-center mb-7">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/15 border border-emerald-500/35 text-emerald-300 text-xs font-bold uppercase tracking-wider mb-3">
            <Brain size={13} /> Usta Seviyesi • Zihinsel Ayna &amp; 3 Parmak Tekniği
          </span>
          <h1 className="text-3xl md:text-5xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-emerald-300 via-cyan-200 to-emerald-400 py-2 mb-3 tracking-wider uppercase">
            Silva Teta Ekranı
          </h1>
          <p className="text-emerald-100/65 max-w-2xl mx-auto text-sm md:text-base leading-relaxed">
            Göz kapaklarınızı hafifçe 20° yukarı (alın merkezine) yönlendirerek Alfa/Teta dalgasına inin; koyu çerçeveli ekranda eski kalıbı mavi ışık lazeriyle çözündürüp beyaz çerçeveli ekranda yeni gerçekliği mühürleyin.
          </p>
        </div>

        {/* Tıklanınca Açılır Başlangıç Rehberi */}
        <div className="mb-6 rounded-2xl border border-emerald-400/35 bg-gradient-to-br from-emerald-950/40 via-black/75 to-teal-950/25 backdrop-blur-xl overflow-hidden">
          <button
            type="button"
            onClick={() => setGuideOpen((o) => !o)}
            className="w-full flex items-center justify-between gap-3 px-5 py-4 text-left hover:bg-white/5 transition-colors cursor-pointer"
          >
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-xl bg-emerald-400/15 border border-emerald-400/35 text-emerald-300 shrink-0">
                <BookOpen size={20} />
              </div>
              <div>
                <div className="text-sm md:text-base font-extrabold text-white flex flex-wrap items-center gap-2">
                  <span>Silva Teta Ekranı Uygulama Protokolü &amp; Zihin Aynası</span>
                  <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-emerald-400/20 text-emerald-200 border border-emerald-400/30">
                    {guideOpen ? 'Kapat' : 'Tıkla & Oku'}
                  </span>
                </div>
                <p className="text-xs text-emerald-100/65 mt-0.5">
                  20° göz açısı sırrı, 3 Parmak Çapası, 3-2-1 nefes inişi ve Zihin Aynası (Koyu → Beyaz Çerçeve) kuralı
                </p>
              </div>
            </div>
            <div className="text-emerald-300 shrink-0">
              {guideOpen ? <ChevronUp size={22} /> : <ChevronDown size={22} />}
            </div>
          </button>

          {guideOpen && (
            <div className="px-5 pb-6 pt-3 border-t border-white/10 space-y-3.5 text-xs md:text-sm text-white/80 leading-relaxed">
              <div className="p-3.5 rounded-xl bg-white/[0.04] border border-white/10">
                <h3 className="font-extrabold text-emerald-300 mb-1">1. Silva Teta Ekranı (Zihin Aynası) Nedir?</h3>
                <p>
                  José Silva&apos;nın beyin dalgaları araştırmalarına dayanan bu protokol, beyni günlük stresli Beta dalgasından (14–30 Hz) yaratıcı ve bilinçaltı kodlamaya açık <strong className="text-emerald-200">Alfa (8–12 Hz) ve Teta (4–7 Hz)</strong> frekansına indirir. Sağ üstteki <strong className="text-white">6 Hz Teta Tonu</strong> butonunu kulaklıkla açarak inişi hızlandırabilirsiniz.
                </p>
              </div>
              <div className="p-3.5 rounded-xl bg-white/[0.04] border border-white/10">
                <h3 className="font-extrabold text-cyan-300 mb-1">2. İki Fiziksel Anahtar: 20° Göz Açısı &amp; 3 Parmak Çapası</h3>
                <ul className="list-disc pl-5 space-y-1">
                  <li><strong className="text-white">20° Yukarı Bakış:</strong> Gözleriniz kapalıyken (veya ekrana yumuşak bakarken) göz kürelerinizi ufuk çizgisinin hafifçe <strong className="text-emerald-200">20° yukarısına</strong> (kaş ortasına doğru, alnı kasmadan) yönlendirin. Bu göz açısı beynin doğal Alfa/Teta üretimini tetikler.</li>
                  <li><strong className="text-white">3 Parmak Tekniği:</strong> Bir elinizin <strong className="text-emerald-200">başparmak, işaret ve orta parmak</strong> uçlarını birbirine değdirin. Bu el mührü sinir sisteminizde &ldquo;anında derin odak&rdquo; çapası kurar.</li>
                </ul>
              </div>
              <div className="p-3.5 rounded-xl bg-white/[0.04] border border-white/10">
                <h3 className="font-extrabold text-emerald-300 mb-1">3. 3 Aşamalı Uygulama Nasıl Yapılır?</h3>
                <ul className="list-disc pl-5 space-y-1.5">
                  <li><strong className="text-emerald-200">1. Adım – 3-2-1 Nefes İnişi:</strong> Her sayıda burnunuzdan derin bir nefes alıp yavaşça verirken; <strong>3</strong>&apos;te tepeden ayak ucuna tüm kaslarınızı gevşetin, <strong>2</strong>&apos;de zihinsel gürültüyü susturun, <strong>1</strong>&apos;de Teta merkezine yerleşin.</li>
                  <li><strong className="text-cyan-200">2. Adım – Koyu Çerçeve &amp; Mavi Lazer Silme:</strong> Dönüştürmek istediğiniz alışkanlığı, ağrıyı veya korkuyu koyu çerçeveli ekrana yazın ve zihninizde tüm detaylarıyla görün; ardından <strong className="text-white">mavi ışık lazeriyle</strong> tamamen silinip çözüldüğünü izleyin.</li>
                  <li><strong className="text-white">3. Adım – Sol Tarafa Beyaz Çerçeve Mühürleme:</strong> Zihin aynasında gözlerinizi hafifçe <strong className="text-emerald-200">sola</strong> (gelecek/yaratım yönüne) kaydırın. Parlak <strong>beyaz çerçeveli</strong> ekrana, istediğiniz sonucun <em>şu an zaten gerçekleşmiş</em> halini şimdiki zamanda yazıp duyguyla hissederek mühürleyin.</li>
                </ul>
              </div>
            </div>
          )}
        </div>

        {/* Stage Stepper */}
        <div className="grid grid-cols-3 gap-2 max-w-xl mx-auto mb-8 text-center text-xs font-bold">
          {[
            { key: 'DESCENT', label: '1. 3-2-1 Teta İnişi' },
            { key: 'BLUE_LASER', label: '2. Mavi Lazer Silme' },
            { key: 'WHITE_FRAME', label: '3. Beyaz Çerçeve Mühür' },
          ].map((s, idx) => {
            const active =
              stage === s.key || (stage === 'SEALED' && idx === 2);
            return (
              <div
                key={s.key}
                className={`py-2 px-3 rounded-xl border ${
                  active
                    ? 'bg-emerald-500/20 border-emerald-400/60 text-emerald-200'
                    : 'bg-white/5 border-white/10 text-white/45'
                }`}
              >
                {s.label}
              </div>
            );
          })}
        </div>

        <div className="bg-black/70 backdrop-blur-2xl border border-emerald-500/25 rounded-[2.5rem] p-8 md:p-12 shadow-[0_0_90px_rgba(16,185,129,0.12)] min-h-[430px] flex flex-col items-center justify-center text-center">
          {stage === 'DESCENT' && (
            <div className="max-w-md space-y-6">
              <div className="w-36 h-36 rounded-full mx-auto bg-emerald-500/10 border-2 border-emerald-400/45 flex items-center justify-center shadow-[0_0_45px_rgba(16,185,129,0.25)]">
                <span className="text-6xl font-black text-emerald-300">{descentNum}</span>
              </div>
              <h2 className="text-xl md:text-2xl font-bold text-white">
                {isDescending
                  ? descentNum === 3
                    ? '3 • Bedensel Gevşeme: Omuzları ve çeneyi bırakın...'
                    : descentNum === 2
                    ? '2 • Duygusal Dinginlik: Zihin dalgaları yavaşlıyor...'
                    : '1 • Teta Merkezdesiniz: Gözlerinizi hafifçe 20° yukarı odaklayın'
                  : '3-2-1 Alfa / Teta İnişini Başlatın'}
              </h2>
              <p className="text-xs md:text-sm text-white/60 leading-relaxed">
                Başparmak, işaret ve orta parmağınızın uçlarını birleştirin (3 Parmak Çapası). Derin bir nefes alın ve inişi başlatın.
              </p>
              <button
                type="button"
                disabled={isDescending}
                onClick={startDescent}
                className="px-8 py-3.5 rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-400 text-black font-extrabold text-sm hover:brightness-110 transition-all disabled:opacity-50 cursor-pointer"
              >
                {isDescending ? 'Teta Frekansına İniliyor...' : '3-2-1 İnişini Başlat'}
              </button>
            </div>
          )}

          {stage === 'BLUE_LASER' && (
            <div className="w-full max-w-xl space-y-5">
              <span className="text-xs font-bold uppercase tracking-widest text-cyan-300">
                Koyu Çerçeveli Zihin Ekranı (Mevcut Durum / Gölge Kalıp)
              </span>
              <div className="relative rounded-2xl border-2 border-slate-600 bg-slate-950/90 p-6 overflow-hidden">
                <textarea
                  rows={4}
                  value={shadowInput}
                  disabled={isErasing}
                  onChange={(e) => setShadowInput(e.target.value)}
                  placeholder="Hücresel veya zihinsel alandan silmek istediğiniz blokajı, korkuyu veya uyumsuzluğu buraya yazın..."
                  className="w-full bg-transparent text-white/90 placeholder-white/30 text-sm md:text-base focus:outline-none resize-none"
                  style={{
                    opacity: isErasing ? Math.max(0, 1 - eraseProgress) : 1,
                    filter: isErasing ? `blur(${eraseProgress * 8}px)` : 'none',
                  }}
                />
                {isErasing && (
                  <div
                    className="absolute top-0 bottom-0 w-2 bg-cyan-400 shadow-[0_0_30px_#22d3ee,0_0_60px_#38bdf8]"
                    style={{ left: `${eraseProgress * 100}%` }}
                  />
                )}
              </div>
              <button
                type="button"
                disabled={!shadowInput.trim() || isErasing}
                onClick={triggerBlueLaserErase}
                className="px-7 py-3.5 rounded-2xl bg-gradient-to-r from-cyan-500 to-blue-500 text-black font-extrabold text-sm inline-flex items-center gap-2 hover:brightness-110 transition-all disabled:opacity-40 cursor-pointer"
              >
                <Zap size={17} />
                <span>{isErasing ? 'Mavi Lazer Çözündürüyor...' : 'Mavi Zihinsel Lazerle Sil'}</span>
              </button>
            </div>
          )}

          {stage === 'WHITE_FRAME' && (
            <div className="w-full max-w-xl space-y-5">
              <span className="text-xs font-bold uppercase tracking-widest text-white">
                Sol Tarafa Kaydırılmış Beyaz Çerçeveli Ekran (Yeni Gerçeklik)
              </span>
              <div className="rounded-2xl border-2 border-white/90 bg-gradient-to-br from-emerald-950/40 via-black to-cyan-950/40 p-6 shadow-[0_0_35px_rgba(255,255,255,0.18)]">
                <textarea
                  rows={4}
                  value={newRealityInput}
                  onChange={(e) => setNewRealityInput(e.target.value)}
                  placeholder="Şimdi ve burada gerçekleşmiş haliyle yeni sağlıklı, dengeli ve yüksek frekanslı gerçekliğinizi şimdiki zamanda yazın..."
                  className="w-full bg-transparent text-white placeholder-white/35 text-sm md:text-base focus:outline-none resize-none"
                />
              </div>
              <button
                type="button"
                disabled={!newRealityInput.trim()}
                onClick={() => setStage('SEALED')}
                className="px-8 py-3.5 rounded-2xl bg-gradient-to-r from-white via-emerald-200 to-emerald-400 text-black font-extrabold text-sm inline-flex items-center gap-2 hover:brightness-110 transition-all disabled:opacity-40 cursor-pointer"
              >
                <Sparkles size={17} />
                <span>3 Parmak Çapasıyla Teta Alanına Mühürle</span>
              </button>
            </div>
          )}

          {stage === 'SEALED' && (
            <div className="max-w-lg space-y-5">
              <CheckCircle2 size={58} className="text-emerald-400 mx-auto" />
              <h2 className="text-2xl font-extrabold text-white">Teta Programı Mühürlendi</h2>
              <div className="p-5 rounded-2xl border-2 border-white/80 bg-white/[0.04] text-emerald-100 italic text-sm md:text-base leading-relaxed">
                &ldquo;{newRealityInput}&rdquo;
              </div>
              <p className="text-xs text-white/60 leading-relaxed">
                1’den 5’e kadar içinizden sayarak gözlerinizi tazelenmiş, uyanık ve tam dengede açabilirsiniz. &ldquo;Böyle olsun ve öyledir.&rdquo;
              </p>
              <button
                type="button"
                onClick={() => {
                  setNewRealityInput('');
                  setStage('DESCENT');
                }}
                className="px-6 py-2.5 rounded-xl bg-white/10 hover:bg-white/15 text-white text-xs font-bold inline-flex items-center gap-2 cursor-pointer"
              >
                <RotateCcw size={14} /> Yeni Çalışma Başlat
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

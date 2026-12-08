"use client";

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Sparkles, Compass, Fingerprint, Hexagon, MoonStar, Moon, Lock, Activity, Clock, Scroll, TreePine, ChevronRight, Briefcase, KeyRound, BookOpen } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useAnalysisAccess } from '@/hooks/useAnalysisAccess';
import AuthPromptModal from '@/components/AuthPromptModal';

interface ToolItem {
  id: string;
  title: string;
  description?: string;
  icon: React.ReactNode;
  color: string;
  link: string;
  isLocked?: boolean;
  isMasterPreview?: boolean;
}

export default function AnalysisPage() {
  const router = useRouter();
  const { user, role } = useAuth();
  const isAdmin = role === 'admin';
  const isMasterOrAdmin = role === 'master' || role === 'admin';
  const { isUnlocked: isCosmicUnlocked } = useAnalysisAccess('cosmic-matrix');
  const { isUnlocked: isIncarnationUnlocked } = useAnalysisAccess('incarnation');
  const { isUnlocked: isDailyGuideUnlocked } = useAnalysisAccess('daily-guide');
  const [lockedTarget, setLockedTarget] = useState<{ id: string; title: string } | null>(null);
  const [showDailyGuideLockModal, setShowDailyGuideLockModal] = useState(false);
  const [selectedDailyGuidePlan, setSelectedDailyGuidePlan] = useState<'daily-guide-1m' | 'daily-guide-3m' | 'daily-guide-12m'>('daily-guide-12m');
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [pendingCheckoutUrl, setPendingCheckoutUrl] = useState('/checkout/guest');

  const tools: ToolItem[] = [
    {
      id: 'astrology',
      title: 'Doğum Haritası',
      icon: <MoonStar size={22} />,
      color: '#D4AF37',
      link: '/analysis/astrology'
    },
    {
      id: 'transits',
      title: 'Anlık Gökyüzü',
      icon: <Compass size={22} />,
      color: '#32ADE6',
      link: '/analysis/transits'
    },
    {
      id: 'daily-guide',
      title: 'Günlük Meditasyon Rehberi',
      icon: <BookOpen size={22} />,
      color: '#F59E0B',
      link: '/analysis/daily-guide'
    },
    {
      id: 'moon-cycles',
      title: 'Ay Döngüleri & Tutulmalar',
      icon: <Moon size={22} />,
      color: '#E5C158',
      link: '/analysis/moon-cycles'
    },
    {
      id: 'chakra',
      title: 'Çakra Analizi',
      icon: <Sparkles size={22} />,
      color: '#FF2D55',
      link: '/analysis/chakra'
    },
    {
      id: 'frekans-aynasi',
      title: 'Frekans Aynası (Canlı)',
      icon: <Sparkles size={22} />,
      color: '#0EA5E9',
      link: '/analysis/frekans-aynasi'
    },
    {
      id: 'human-design',
      title: 'Human Design (Tasarımınız)',
      icon: <Fingerprint size={22} />,
      color: '#34C759',
      link: '/analysis/human-design'
    },
    {
      id: 'numerology',
      title: 'Numeroloji',
      icon: <Hexagon size={22} />,
      color: '#AF52DE',
      link: '/analysis/numerology'
    },
    ...(isAdmin
      ? [
          {
            id: 'symbol-codes',
            title: 'Üst Benlik Sembol & Kod Analizi',
            icon: <KeyRound size={22} />,
            color: '#F43F5E',
            link: '/analysis/symbol-codes'
          }
        ]
      : []),
    {
      id: 'career',
      title: 'Mesleki Yatkınlık & Kariyer',
      icon: <Briefcase size={22} />,
      color: '#EAB308',
      link: '/analysis/career'
    },
    {
      id: 'kabbalah',
      title: 'Kabalistik 4 Alem',
      icon: <MoonStar size={22} />,
      color: '#D4AF37',
      link: '/analysis/kabbalah'
    },
    {
      id: 'druid-tree',
      title: 'Kelt Druid Ağacı Analizi',
      icon: <TreePine size={22} />,
      color: '#10B981',
      link: '/analysis/druid-tree'
    },
    {
      id: 'rectification',
      title: 'Doğum Saati Keşfi (Beta)',
      icon: <Clock size={22} />,
      color: '#E0AA3E',
      link: '/analysis/rectification'
    },
    {
      id: 'schumann',
      title: 'Schumann Rezonansı',
      icon: <Activity size={22} />,
      color: '#00E5FF',
      link: '/analysis/schumann'
    },
    {
      id: 'cosmic-matrix',
      title: '7Layers Kozmik Matris',
      icon: <Compass size={22} />,
      color: '#F59E0B',
      link: '/analysis/cosmic-matrix',
      isMasterPreview: true
    },
    {
      id: 'incarnation',
      title: 'Karmik & Enkarnasyon',
      icon: <Scroll size={22} />,
      color: '#FFD700',
      link: '/analysis/incarnation',
      isMasterPreview: true
    }
  ];

  const handleToolClick = (tool: ToolItem) => {
    if (tool.id === 'daily-guide' && !isMasterOrAdmin && !isDailyGuideUnlocked) {
      setShowDailyGuideLockModal(true);
      return;
    }
    if (tool.id === 'cosmic-matrix' && !isMasterOrAdmin && !isCosmicUnlocked) {
      setLockedTarget({ id: 'cosmic-matrix', title: tool.title });
      return;
    }
    if (tool.id === 'incarnation' && !isMasterOrAdmin && !isIncarnationUnlocked) {
      setLockedTarget({ id: 'incarnation', title: tool.title });
      return;
    }
    router.push(tool.link);
  };

  const handleProceedToPayment = () => {
    if (!lockedTarget) return;
    const query = new URLSearchParams({
      type: lockedTarget.id,
      email: user?.email || ''
    }).toString();
    const targetUrl = `/checkout/guest?${query}`;
    setLockedTarget(null);
    if (!user) {
      setPendingCheckoutUrl(targetUrl);
      setShowAuthModal(true);
      return;
    }
    router.push(targetUrl);
  };

  return (
    <div className="min-h-screen pt-28 pb-20 px-4 sm:px-6 relative overflow-x-hidden text-white">
      <div className="max-w-6xl mx-auto">
        {/* Başlık Alanı */}
        <div className="text-center mb-10">
          <div className="inline-flex items-center justify-center p-2.5 rounded-2xl bg-[#D4AF37]/10 border border-[#D4AF37]/30 text-[#D4AF37] mb-3 shadow-[0_0_20px_rgba(212,175,55,0.15)]">
            <Sparkles size={24} />
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-[#D4AF37] via-white to-[#D4AF37] mb-2 tracking-tight">
            Ruhsal Analiz Merkezi
          </h1>
          <p className="text-sm text-mystic-text-muted max-w-xl mx-auto">
            Astroloji, Kabala, Numeroloji ve Human Design analizlerinize doğrudan ulaşın.
          </p>
        </div>

        {/* Kompakt ve Net Analiz Izgarası */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3.5">
          {tools.map((tool) => {
            const isItemLocked =
              (tool.id === 'daily-guide' && !isMasterOrAdmin && !isDailyGuideUnlocked) ||
              (tool.id === 'cosmic-matrix' && !isMasterOrAdmin && !isCosmicUnlocked) ||
              (tool.id === 'incarnation' && !isMasterOrAdmin && !isIncarnationUnlocked);
            return (
              <div
                key={tool.id}
                onClick={() => handleToolClick(tool)}
                className="p-4 rounded-2xl bg-white/[0.03] hover:bg-white/[0.08] border border-white/10 hover:border-[#D4AF37]/50 transition-all duration-200 group cursor-pointer flex items-center justify-between gap-3 relative overflow-hidden backdrop-blur-md shadow-sm hover:shadow-[0_0_25px_rgba(212,175,55,0.15)]"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div
                    className="p-2.5 rounded-xl bg-white/5 border border-white/10 transition-transform duration-200 group-hover:scale-105 shrink-0"
                    style={{ color: tool.color }}
                  >
                    {tool.icon}
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <h3 className="text-sm font-bold text-white group-hover:text-[#D4AF37] transition-colors truncate">
                        {tool.title}
                      </h3>
                    </div>
                    {isItemLocked && (
                      <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-amber-400/90 bg-amber-400/10 border border-amber-400/20 px-1.5 py-0.5 rounded-md mt-0.5">
                        <Lock size={10} />
                        Özel Analiz
                      </span>
                    )}
                  </div>
                </div>

                <div className="text-white/30 group-hover:text-[#D4AF37] group-hover:translate-x-0.5 transition-all shrink-0">
                  {isItemLocked ? <Lock size={16} className="text-amber-400/70" /> : <ChevronRight size={18} />}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* 2 Adımlı Mikro-Onay Uyarı Penceresi */}
      {lockedTarget && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm"
          onClick={() => setLockedTarget(null)}
        >
          <div
            className="bg-[#0F111A] border border-[#D4AF37]/40 rounded-3xl max-w-md w-full p-7 text-center shadow-[0_0_40px_rgba(212,175,55,0.2)] relative animate-in fade-in zoom-in duration-200"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="w-14 h-14 rounded-2xl bg-[#D4AF37]/15 border border-[#D4AF37]/35 text-[#D4AF37] mx-auto mb-4 flex items-center justify-center">
              <Lock size={28} />
            </div>
            <h3 className="text-xl font-bold text-white mb-2">
              {lockedTarget.title}
            </h3>
            <p className="text-mystic-text-muted text-sm mb-7 leading-relaxed">
              Bu analizi kullanabilmek için ödeme yapmanız gerekir. Tek ödeme ile 24 saat boyunca hem kendiniz hem yakınlarınız için sınırsız sorgulama yapabilir ve PDF indirebilirsiniz.
            </p>
            <div className="flex items-center gap-3">
              <button
                onClick={() => setLockedTarget(null)}
                className="flex-1 bg-white/5 hover:bg-white/10 border border-white/15 text-gray-300 font-semibold py-3 px-4 rounded-xl transition-all cursor-pointer"
              >
                Çık
              </button>
              <button
                onClick={handleProceedToPayment}
                className="flex-1 bg-gradient-to-r from-[#D4AF37] to-[#B8860B] hover:from-[#E5C158] hover:to-[#D4AF37] text-black font-bold py-3 px-4 rounded-xl transition-all cursor-pointer shadow-lg shadow-[#D4AF37]/20"
              >
                Ödeme Yap
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Günlük Meditasyon Rehberi Lansman Paketleri, Metodoloji Mührü & Erişim Penceresi */}
      {showDailyGuideLockModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-sm overflow-y-auto"
          onClick={() => setShowDailyGuideLockModal(false)}
        >
          <div
            className="bg-[#0F111A] border border-[#D4AF37]/45 rounded-3xl max-w-2xl w-full p-6 sm:p-7 shadow-[0_0_50px_rgba(212,175,55,0.22)] relative animate-in fade-in zoom-in duration-200 my-auto max-h-[92vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="text-center">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-500/20 border border-amber-400/50 text-[#FDE68A] text-[10px] font-black uppercase tracking-wider mb-2">
                <Sparkles size={11} /> 🔥 KURUCU ÜYE LANSMAN FIRSATI • İLK 100 KİŞİYE ÖZEL %30 İNDİRİM
              </span>
              <h3 className="text-xl sm:text-2xl font-extrabold text-white mb-1.5">
                Günlük Meditasyon Rehberi &amp; 365 Günlük 4 Âlem Takvimi
              </h3>
              <p className="text-mystic-text-muted text-xs sm:text-sm mb-3 leading-relaxed max-w-xl mx-auto">
                Kişiye özel 4 Âlem (0°00&apos;) takvimi, canlı Çakra Hz, Swara Nefes Sayacı ve Keldani Gezegen Saatleri reçetenize erişmek için lansman paketinizi seçin:
              </p>
              <div className="p-2.5 sm:p-3 rounded-xl bg-amber-500/10 border border-[#D4AF37]/35 text-[11px] sm:text-xs text-gray-200 leading-relaxed mb-3.5 text-left">
                <strong className="text-[#FDE68A]">⏳ Tam Yaşam Döngüsü (Geçmiş &amp; Gelecek Yıllar) Taraması:</strong>{' '}
                1 aylık pakette dahi erişiminiz boyunca doğum tarihinizden itibaren geçmiş yıllarınızı ve <strong className="text-white">gelecek yıllardaki tüm yaşam döngünüzü (120 yıla kadar)</strong> serbestçe inceleyebilirsiniz. Paket süresi, günlük canlı Çakra Hz, Swara Nefes ve Keldani Saati pratiklerinizin açık kalma süresidir.
              </div>
            </div>

            {/* 3'LÜ LANSMAN FİYATLANDIRMA KARTLARI (SEÇENEK A) */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 mb-4 text-left">
              {[
                {
                  id: 'daily-guide-1m' as const,
                  title: '1 Aylık Lansman',
                  duration: '30 Gün Tam Erişim',
                  oldPrice: '528 TL',
                  price: '369 TL',
                  perMonth: 'Kurucu Üye Özel (%30 İndirim)',
                  badge: 'BAŞLANGIÇ',
                  featured: false,
                },
                {
                  id: 'daily-guide-3m' as const,
                  title: '3 Aylık Mevsimlik',
                  duration: '90 Gün Tam Erişim',
                  oldPrice: '1.584 TL',
                  price: '1.050 TL',
                  perMonth: 'Aylık 350 TL • 1 Mevsim Döngüsü',
                  badge: 'POPÜLER',
                  featured: false,
                },
                {
                  id: 'daily-guide-12m' as const,
                  title: 'Yıllık 365 Günlük',
                  duration: '365 Gün Kesintisiz Tam Erişim',
                  oldPrice: '3.960 TL',
                  price: '2.999 TL',
                  perMonth: 'Aylık 249 TL • 4 Ay Hediye',
                  badge: '⭐ EN AVANTAJLI',
                  featured: true,
                },
              ].map((plan) => {
                const isSel = selectedDailyGuidePlan === plan.id;
                return (
                  <button
                    key={plan.id}
                    type="button"
                    onClick={() => setSelectedDailyGuidePlan(plan.id)}
                    className={`p-3.5 rounded-2xl border text-left transition-all cursor-pointer flex flex-col justify-between relative ${
                      isSel
                        ? 'bg-[#D4AF37]/20 border-[#D4AF37] shadow-[0_0_22px_rgba(212,175,55,0.28)] scale-[1.01]'
                        : plan.featured
                        ? 'bg-amber-500/10 border-amber-400/40 hover:border-[#D4AF37]'
                        : 'bg-white/5 border-white/10 hover:border-white/25'
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between gap-1 mb-1.5">
                        <span
                          className={`text-[9px] font-black uppercase px-2 py-0.5 rounded-full ${
                            plan.featured
                              ? 'bg-[#D4AF37] text-black'
                              : 'bg-white/10 text-gray-300'
                          }`}
                        >
                          {plan.badge}
                        </span>
                        {isSel && (
                          <span className="text-[10px] font-black text-[#FDE68A]">✓ SEÇİLİ</span>
                        )}
                      </div>
                      <div className="text-xs sm:text-sm font-extrabold text-white">{plan.title}</div>
                      <div className="text-[10px] text-gray-400 mb-2">{plan.duration}</div>
                    </div>
                    <div>
                      <div className="flex items-baseline gap-2">
                        <span className="text-[11px] text-gray-400 line-through">{plan.oldPrice}</span>
                        <span className="text-lg font-black text-[#FDE68A]">{plan.price}</span>
                      </div>
                      <div className="text-[10px] text-emerald-300 font-semibold mt-0.5">
                        {plan.perMonth}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>

            {/* USTA ÜYELİK KÖPRÜSÜ (UPSELL) */}
            <div className="p-3 rounded-xl bg-purple-950/35 border border-purple-500/35 mb-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-left">
              <div className="text-xs text-purple-100 leading-snug">
                <strong className="text-purple-300">👑 Usta Seviyesi (999 TL / Ay) Üyelerine Ücretsiz Dahil:</strong>{' '}
                Tüm kadim dersler + 4 boyutlu harita + Günlük Meditasyon Rehberi tek üyelikte açık.
              </div>
              <button
                type="button"
                onClick={() => {
                  setShowDailyGuideLockModal(false);
                  router.push('/membership');
                }}
                className="shrink-0 px-3 py-1.5 rounded-lg bg-purple-500/25 hover:bg-purple-500/40 border border-purple-400/50 text-purple-200 text-[11px] font-extrabold cursor-pointer transition-colors"
              >
                Usta Üyeliği İncele →
              </button>
            </div>

            {/* HERKESE AÇIK KADİM BİLGELİK & METODOLOJİ MÜHRÜ TANITIMI */}
            <div className="text-left bg-gradient-to-br from-[#D4AF37]/10 via-black/70 to-purple-900/15 border border-[#D4AF37]/35 rounded-2xl p-4 sm:p-5 mb-5 space-y-3.5">
              <div className="border-b border-white/10 pb-2.5">
                <span className="text-[10px] font-black uppercase tracking-wider text-[#D4AF37] flex items-center gap-1.5">
                  <Sparkles size={12} /> KADİM BİLGELİK &amp; METODOLOJİ MÜHRÜ (HERKESE AÇIK BİLGİLENDİRME)
                </span>
                <h4 className="text-sm sm:text-base font-extrabold text-white mt-0.5">
                  Bu Analizin Ezoterik Değeri Nedir ve Nasıl Hesaplanır?
                </h4>
                <p className="text-xs text-gray-300 mt-1 leading-relaxed">
                  <strong className="text-[#FDE68A]">7Layers Günlük Meditasyon Rehberi</strong>, standart uygulamalar gibi genel burç yorumu veya herkese aynı jenerik meditasyonu önermez; gökyüzündeki gerçek astronomik veriyi (Swiss Ephemeris &amp; NASA/JPL hassasiyetinde) kişiye özel <strong className="text-white">8 sütunlu bir Teürjik Astro-Simya ve Enerji Tıbbı Reçetesine</strong> dönüştüren 5 kadim disiplinin kesişimidir:
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
                <div className="bg-black/50 border border-white/10 rounded-xl p-3 space-y-1">
                  <strong className="text-[#FDE68A] block">
                    1. Zîc 0°00&apos; Yevmü&apos;l-Kemâl (Tam Derece Zirve) Yasası
                  </strong>
                  <p className="text-gray-300 text-[11px] leading-relaxed">
                    Bîrûnî ve İbn Arabî geleneğine göre bir transit açının enerji bedeninde kapı açtığı tek gerçek gün, gezegenin o açıyı <strong className="text-white">24 saat içinde tam 0°00&apos; sıfır noktasında kestiği</strong> gündür. Tam açı olmayan günlerde sistem gereksiz çakra yüklemesi yaptırmaz ve bedeni <strong className="text-emerald-300">🌿 Doğal Akış (Sushumna)</strong> dinlenmesine alır.
                  </p>
                </div>

                <div className="bg-black/50 border border-white/10 rounded-xl p-3 space-y-1">
                  <strong className="text-purple-300 block">
                    2. Kabalistik 4 Âlem Harita Taraması (Aylık &amp; Yıllık)
                  </strong>
                  <p className="text-gray-300 text-[11px] leading-relaxed">
                    Her gün eşzamanlı olarak <strong className="text-amber-200">1. Beden (Assiah / Tropikal)</strong>, <strong className="text-purple-200">2. Ruh (Yetzirah / Drakonik)</strong>, <strong className="text-indigo-200">3. Zihin (Beriyah / 9. Harmonik)</strong> ve <strong className="text-rose-200">4. Kudret (Atziluth / Güneş Merkezli Heliosentrik)</strong> haritalarınızı tarar; yılın hangi günü hangi haritanızın çalıştığını takvimde listeler.
                  </p>
                </div>

                <div className="bg-black/50 border border-white/10 rounded-xl p-3 space-y-1">
                  <strong className="text-amber-300 block">
                    3. Astronomik Gezegen Saatleri (Hora) &amp; Kraliyet Yıldızları
                  </strong>
                  <p className="text-gray-300 text-[11px] leading-relaxed">
                    Bulunduğunuz şehrin koordinatlarına göre o günkü gerçek <strong className="text-white">Güneş doğuş ve batış saatini</strong> hesaplayıp günü 24 Keldani gezegen saatine böler; aktif çakra devrenizle tam rezonansa giren <strong className="text-[#FDE68A]">Altın Meditasyon Saatini</strong> ve 7 Kraliyet Yıldızı temaslarını çıkarır.
                  </p>
                </div>

                <div className="bg-black/50 border border-white/10 rounded-xl p-3 space-y-1">
                  <strong className="text-cyan-300 block">
                    4. 8 Sütunlu Simya Kilidi &amp; Canlı Seans Modu
                  </strong>
                  <p className="text-gray-300 text-[11px] leading-relaxed">
                    Canlı <strong className="text-white">Solfeggio Çakra Hz Ses Sentezleyicisi</strong>, interaktif <strong className="text-white">Swara Yoga Nefes Sayacı</strong>, Topraklanma süresi, Mudra (parmak mührü), Bija Mantra, Pusula Yönü, Kutsal Geometri, Doğal Taş ve Tütsü reçetesini tek ekranda birleştirir.
                  </p>
                </div>

                <div className="bg-red-950/30 border border-red-500/30 rounded-xl p-3 space-y-1 sm:col-span-2">
                  <strong className="text-rose-300 block">
                    5. Bilinç Seviyesine Göre Güvenlik Yasası (4&apos;lü Çapraz Doğrulama &amp; Şevirat Ha-Kelim Koruması)
                  </strong>
                  <p className="text-gray-200 text-[11px] leading-relaxed">
                    Yalnızca nefes saniyesine bakmaz; <strong className="text-white">1) Akciğer/Kondisyon Adalet Filtresi</strong> (sporcu veya solunum hassasiyeti düzeltmesi), <strong className="text-white">2) Swara Burun Kanalı &amp; Zorlamasız Vagus/BOLT Nefes Eşiği</strong>, <strong className="text-white">3) Somatik Beden Zırhı (Çene/Mide gerilimi)</strong> ve <strong className="text-white">4) Ters Köşe Ruhsal Ego (Klipot) Testi</strong> ile gerçek bilinç katmanınızı doğrular. Stres/savunma yükündeyken sinir sistemini yoracak <strong className="text-white">852/963 Hz üst çakra yüklemesini otomatik filtreleyip</strong> <strong className="text-emerald-300">🛡️ Beden &amp; Duygu Dengeleme Kalkanına</strong> alır; doğrulanmış saf gözlemci bilincindeyken ise <strong className="text-indigo-300">⚡ Üst Bilinç &amp; Sıçrama Modunu</strong> açar.
                  </p>
                </div>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row items-center gap-2.5">
              <button
                onClick={() => setShowDailyGuideLockModal(false)}
                className="w-full sm:flex-1 bg-white/5 hover:bg-white/10 border border-white/15 text-gray-300 font-semibold py-3 px-4 rounded-xl transition-all cursor-pointer text-xs sm:text-sm"
              >
                Kapat
              </button>
              <button
                onClick={() => {
                  setShowDailyGuideLockModal(false);
                  router.push('/analysis/daily-guide');
                }}
                className="w-full sm:flex-1 bg-[#D4AF37]/15 hover:bg-[#D4AF37]/25 border border-[#D4AF37]/45 text-[#FDE68A] font-bold py-3 px-4 rounded-xl transition-all cursor-pointer text-xs sm:text-sm"
              >
                📖 Metodolojiyi Tam Sayfa Gör
              </button>
              <button
                onClick={() => {
                  const query = new URLSearchParams({
                    type: selectedDailyGuidePlan,
                    email: user?.email || '',
                  }).toString();
                  const targetUrl = `/checkout/guest?${query}`;
                  setShowDailyGuideLockModal(false);
                  if (!user) {
                    setPendingCheckoutUrl(targetUrl);
                    setShowAuthModal(true);
                    return;
                  }
                  router.push(targetUrl);
                }}
                className="w-full sm:flex-1 bg-gradient-to-r from-[#D4AF37] to-[#B8860B] hover:from-[#E5C158] hover:to-[#D4AF37] text-black font-extrabold py-3 px-4 rounded-xl transition-all cursor-pointer shadow-lg shadow-[#D4AF37]/20 text-xs sm:text-sm"
              >
                ✨ Seçili Paketi Aktifleştir ({selectedDailyGuidePlan === 'daily-guide-12m' ? '2.999 TL' : selectedDailyGuidePlan === 'daily-guide-3m' ? '1.050 TL' : '369 TL'})
              </button>
            </div>
          </div>
        </div>
      )}

      <AuthPromptModal
        isOpen={showAuthModal}
        onClose={() => setShowAuthModal(false)}
        redirectUrl={pendingCheckoutUrl}
      />
    </div>
  );
}

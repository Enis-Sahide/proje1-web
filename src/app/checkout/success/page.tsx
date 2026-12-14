"use client";

import React, { useEffect, useState, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { ArrowRight, CheckCircle2, Loader2, ShieldAlert, Sparkles } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';

interface ActivationInfo {
  success: boolean;
  analysisType: string;
  email: string;
  expiresAt?: string;
}

function resolveModuleTarget(analysisTypeRaw: string): {
  path: string;
  name: string;
  accessLabel: string;
  ctaLabel: string;
} {
  const t = (analysisTypeRaw || '').toLowerCase();

  if (t === 'membership-master') {
    return {
      path: '/kadim-dersler',
      name: 'Usta Seviyesi (VIP) Üyeliği',
      accessLabel: '30 Gün Tam Akademi & Analiz Erişimi Aktif',
      ctaLabel: 'Kadim Derslere Hemen Başla',
    };
  }
  if (t === 'membership-journeyman') {
    return {
      path: '/kadim-dersler',
      name: 'Kalfa Seviyesi Üyeliği',
      accessLabel: '30 Gün Akademi Erişimi Aktif',
      ctaLabel: 'Kadim Derslere Hemen Başla',
    };
  }
  if (t.startsWith('membership-')) {
    return {
      path: '/kadim-dersler',
      name: 'Çırak Seviyesi Üyeliği',
      accessLabel: '30 Gün Akademi Erişimi Aktif',
      ctaLabel: 'Kadim Derslere Hemen Başla',
    };
  }
  if (t === 'daily-guide-12m') {
    return {
      path: '/analysis/daily-guide?auto=1',
      name: 'Günlük Meditasyon Rehberi (Yıllık 365 Gün)',
      accessLabel: '365 Gün Tam Erişim Aktif',
      ctaLabel: 'Günlük Meditasyon Rehberini Aç',
    };
  }
  if (t === 'daily-guide-3m') {
    return {
      path: '/analysis/daily-guide?auto=1',
      name: 'Günlük Meditasyon Rehberi (3 Aylık Mevsimlik)',
      accessLabel: '90 Gün Tam Erişim Aktif',
      ctaLabel: 'Günlük Meditasyon Rehberini Aç',
    };
  }
  if (t.startsWith('daily-guide')) {
    return {
      path: '/analysis/daily-guide?auto=1',
      name: 'Günlük Meditasyon Rehberi (1 Aylık Lansman)',
      accessLabel: '30 Gün Tam Erişim Aktif',
      ctaLabel: 'Günlük Meditasyon Rehberini Aç',
    };
  }
  if (t === 'symbol-codes' || t === 'symbol_codes') {
    return {
      path: '/analysis/symbol-codes',
      name: 'Üst Benlik Sembol & Mesaj Rehberi',
      accessLabel: '24 Saat Sınırsız Sorgulama & PDF Aktif',
      ctaLabel: 'Analizi Hemen Aç',
    };
  }
  if (t === 'tarot-arcana' || t === 'tarot_arcana') {
    return {
      path: '/analysis/tarot-arcana',
      name: 'Tarot Doğum & Yaşam Arkanası Analizi',
      accessLabel: '24 Saat Sınırsız Sorgulama & PDF Aktif',
      ctaLabel: 'Analizi Hemen Aç',
    };
  }
  if (t === 'rune-talisman' || t === 'rune_talisman') {
    return {
      path: '/analysis/rune-talisman',
      name: 'Kişisel Rune & Tılsım (Bindrune) Analizi',
      accessLabel: '24 Saat Sınırsız Sorgulama & PDF Aktif',
      ctaLabel: 'Analizi Hemen Aç',
    };
  }
  if (t === 'temperament-palmistry' || t === 'temperament_palmistry') {
    return {
      path: '/analysis/temperament-palmistry',
      name: 'Beden Mizacı & Kadim El Analizi',
      accessLabel: '24 Saat Sınırsız Sorgulama & PDF Aktif',
      ctaLabel: 'Analizi Hemen Aç',
    };
  }
  if (t === 'synastry' || t === 'sinastri') {
    return {
      path: '/analysis/synastry',
      name: 'İlişki & Ruhsal Kontrat (Sinastri) Analizi',
      accessLabel: '24 Saat Sınırsız Sorgulama & PDF Aktif',
      ctaLabel: 'Analizi Hemen Aç',
    };
  }
  if (t === 'numerology' || t === 'numeroloji') {
    return {
      path: '/analysis/numerology',
      name: 'Numeroloji & Fonetik Çakra Analizi',
      accessLabel: '24 Saat Sınırsız Sorgulama Aktif',
      ctaLabel: 'Analizi Hemen Aç',
    };
  }
  if (t === 'career' || t === 'kariyer') {
    return {
      path: '/analysis/career',
      name: 'Mesleki Yatkınlık & Kariyer Analizi',
      accessLabel: '24 Saat Sınırsız Sorgulama & PDF Aktif',
      ctaLabel: 'Analizi Hemen Aç',
    };
  }
  if (t === 'kabbalah') {
    return {
      path: '/analysis/kabbalah',
      name: 'Kabalistik 4 Âlem Analizi',
      accessLabel: '24 Saat Sınırsız Sorgulama & PDF Aktif',
      ctaLabel: 'Analizi Hemen Aç',
    };
  }
  if (t === 'human-design' || t === 'human_design') {
    return {
      path: '/analysis/human-design',
      name: 'Human Design Kapsamlı Yaşam Rehberi',
      accessLabel: '24 Saat Sınırsız Sorgulama & PDF Aktif',
      ctaLabel: 'Analizi Hemen Aç',
    };
  }
  if (t === 'incarnation' || t === 'karmic') {
    return {
      path: '/analysis/incarnation',
      name: 'Karmik & Enkarnasyon Analizi',
      accessLabel: '24 Saat Sınırsız Sorgulama & PDF Aktif',
      ctaLabel: 'Analizi Hemen Aç',
    };
  }
  if (t === 'cosmic-matrix' || t === 'cosmic_matrix') {
    return {
      path: '/analysis/cosmic-matrix',
      name: '7Layers Kozmik Matris Sentezi',
      accessLabel: '24 Saat Sınırsız Sorgulama & PDF Aktif',
      ctaLabel: 'Analizi Hemen Aç',
    };
  }
  return {
    path: '/analysis/astrology',
    name: 'Doğum Haritası Kapsamlı Analizi',
    accessLabel: '24 Saat Sınırsız Sorgulama & PDF Aktif',
    ctaLabel: 'Analizi Hemen Aç',
  };
}

function CheckoutSuccessContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const token = searchParams.get('token');
  const { refresh: refreshAuth } = useAuth();

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [orderData, setOrderData] = useState<ActivationInfo | null>(null);

  useEffect(() => {
    if (!token) {
      setError('Aktivasyon belirteci eksik.');
      setLoading(false);
      return;
    }

    const fetchActivation = async () => {
      try {
        const res = await fetch(`/api/astrology/guest-download?token=${encodeURIComponent(token)}`);
        const data = await res.json();

        if (!res.ok || !data.success) {
          throw new Error(data.error || 'Ödeme aktivasyonu doğrulanamadı.');
        }

        setOrderData(data);
        await refreshAuth().catch(() => {});
      } catch (err: unknown) {
        setError(err instanceof Error ? err.message : 'Bir hata oluştu.');
      } finally {
        setLoading(false);
      }
    };

    void fetchActivation();
  }, [token, refreshAuth]);

  if (loading) {
    return (
      <div className="max-w-md w-full bg-black/80 backdrop-blur-xl border border-white/10 p-8 rounded-3xl text-center shadow-2xl flex flex-col items-center relative z-10">
        <Loader2 className="animate-spin text-[#D4AF37] mb-4" size={32} />
        <p className="text-mystic-text-muted">Erişiminiz Hesabınıza Tanımlanıyor...</p>
      </div>
    );
  }

  if (error || !orderData) {
    return (
      <div className="max-w-md w-full bg-black/80 backdrop-blur-xl border border-red-500/20 p-8 rounded-3xl text-center shadow-2xl flex flex-col items-center relative z-10">
        <div className="w-16 h-16 rounded-full bg-red-500/10 border border-red-500/30 flex items-center justify-center mb-6">
          <ShieldAlert size={32} className="text-red-500" />
        </div>
        <h2 className="text-2xl font-bold text-white mb-2">Aktivasyon Doğrulanamadı</h2>
        <p className="text-red-400 text-sm mb-6">{error}</p>
        <button
          onClick={() => router.push('/analysis')}
          className="bg-white/10 hover:bg-white/20 text-white font-medium py-2.5 px-6 rounded-xl transition-all cursor-pointer"
        >
          Analiz Merkezine Dön
        </button>
      </div>
    );
  }

  const target = resolveModuleTarget(orderData.analysisType);
  const isMembership = orderData.analysisType.startsWith('membership-');
  const isDailyGuide = orderData.analysisType.startsWith('daily-guide');

  return (
    <div className="max-w-md w-full bg-black/85 backdrop-blur-xl border border-[#D4AF37]/35 p-8 rounded-3xl text-center shadow-[0_0_50px_rgba(212,175,55,0.12)] flex flex-col items-center relative z-10">
      <div className="w-16 h-16 rounded-full bg-emerald-500/10 border border-emerald-500/35 flex items-center justify-center mb-5">
        <CheckCircle2 size={34} className="text-emerald-400" />
      </div>

      <h1 className="text-2xl font-extrabold text-white mb-2">
        {isMembership
          ? 'Tebrikler! Akademi Dereceniz Açıldı'
          : 'Tebrikler! Analiz Erişiminiz Açıldı'}
      </h1>

      <p className="text-gray-300 text-sm mb-6 leading-relaxed">
        {isMembership
          ? 'Ödemeniz başarıyla tamamlandı. Yeni tekamül derecenizin tüm kadim dersleri, sınavları ve ayrıcalıkları hem Web hem de 7Layers Mobil Uygulamasında anında aktifleştirildi.'
          : isDailyGuide
          ? 'Ödemeniz başarıyla tamamlandı. Günlük Meditasyon Rehberi hesabınıza tanımlandı; hem Web hem Mobil uygulamadan hemen kullanmaya başlayabilirsiniz.'
          : 'Ödemeniz başarıyla tamamlandı. Bu analiz modülü hesabınızda 24 saat boyunca tamamen açık görünecek; hem kendiniz hem de yakınlarınız için dilediğiniz kadar sorgulama yapabilir ve analiz ekranı içinden sınırsız PDF indirebilirsiniz.'}
      </p>

      <div className="w-full bg-white/5 border border-white/10 rounded-2xl p-4 text-left space-y-2.5 mb-6">
        <div className="flex justify-between items-center text-xs gap-2">
          <span className="text-mystic-text-muted shrink-0">Açılan Modül:</span>
          <span className="text-white font-bold text-right">{target.name}</span>
        </div>
        <div className="flex justify-between items-center text-xs gap-2">
          <span className="text-mystic-text-muted shrink-0">Hesap:</span>
          <span className="text-white/85 truncate">{orderData.email}</span>
        </div>
        <div className="flex justify-between items-center text-xs gap-2">
          <span className="text-mystic-text-muted shrink-0">Durum:</span>
          <span className="text-emerald-400 font-bold flex items-center gap-1.5 text-right">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400"></span>
            {target.accessLabel}
          </span>
        </div>
      </div>

      <button
        onClick={() => router.push(target.path)}
        className="w-full bg-gradient-to-r from-[#D4AF37] via-[#F59E0B] to-[#D4AF37] hover:brightness-110 text-black font-extrabold py-4 px-6 rounded-2xl transition-all flex items-center justify-center gap-2 text-base shadow-lg shadow-[#D4AF37]/25 mb-3 cursor-pointer"
      >
        <Sparkles size={18} />
        <span>{target.ctaLabel}</span>
        <ArrowRight size={18} />
      </button>

      <button
        onClick={() => router.push('/analysis')}
        className="w-full bg-white/5 hover:bg-white/10 border border-white/10 text-white/80 font-medium py-3 px-6 rounded-2xl transition-all text-xs cursor-pointer"
      >
        Tüm Analiz Merkezini Gör
      </button>
    </div>
  );
}

export default function CheckoutSuccessPage() {
  return (
    <div className="min-h-screen bg-[#05050A] text-white flex items-center justify-center p-6 relative font-sans">
      <div className="absolute inset-0 bg-[url('/noise.png')] opacity-20 mix-blend-overlay pointer-events-none z-0"></div>
      <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] bg-[#D4AF37] opacity-5 blur-[150px] rounded-full pointer-events-none"></div>
      <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-[#6A0DAD] opacity-10 blur-[150px] rounded-full pointer-events-none"></div>

      <Suspense
        fallback={
          <div className="text-center">
            <Loader2 className="animate-spin text-[#D4AF37] mx-auto mb-4" size={32} />
            <p className="text-mystic-text-muted">Aktivasyon Doğrulanıyor...</p>
          </div>
        }
      >
        <CheckoutSuccessContent />
      </Suspense>
    </div>
  );
}

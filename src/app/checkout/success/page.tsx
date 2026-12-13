"use client";

import React, { useEffect, useState, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { ArrowLeft, CheckCircle2, Download, Loader2, Mail, ShieldAlert } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { downloadKabbalahPDF } from '@/utils/kabbalahPdfGenerator';
import { downloadChartPDF } from '@/utils/pdfGenerator';
import { downloadHumanDesignPDF } from '@/utils/humanDesignPdfGenerator';
import { downloadIncarnationPDF } from '@/utils/incarnationPdfGenerator';
import { downloadCosmicMatrixPDF } from '@/utils/cosmicMatrixPdfGenerator';
import { downloadCareerPDF } from '@/utils/careerPdfGenerator';
import { downloadSymbolCodesPDF } from '@/utils/symbolCodesPdfGenerator';

function CheckoutSuccessContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const token = searchParams.get('token');
  const { refresh: refreshAuth } = useAuth();

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [orderData, setOrderData] = useState<any>(null);
  const [downloading, setDownloading] = useState(false);

  useEffect(() => {
    if (!token) {
      setError('İndirme belirteci eksik.');
      setLoading(false);
      return;
    }

    const fetchOrderData = async () => {
      try {
        const res = await fetch(`/api/astrology/guest-download?token=${encodeURIComponent(token)}`);
        const data = await res.json();
        
        if (!res.ok || !data.success) {
          throw new Error(data.error || 'İndirme verileri yüklenemedi.');
        }

        setOrderData(data);
        if (typeof data?.analysisType === 'string' && data.analysisType.startsWith('membership-')) {
          await refreshAuth().catch(() => {});
        }
      } catch (err: any) {
        setError(err.message || 'Bir hata oluştu.');
      } finally {
        setLoading(false);
      }
    };

    fetchOrderData();
  }, [token]);

  const handleDownload = async () => {
    if (!orderData || downloading) return;
    setDownloading(true);

    try {
      const { analysisType, birthData, result } = orderData;
      const { localDate, localTime, cityData } = birthData;
      
      const dateStr = `${localDate.split('-').reverse().join('.')} ${localTime}`;
      const locationStr = cityData.name;

      if (analysisType === 'kabbalah') {
        await downloadKabbalahPDF(
          result.charts,
          result.kabbalahAnalysis,
          result.interpretations,
          locationStr,
          dateStr
        );
      } else if (analysisType === 'human-design' || analysisType === 'human_design') {
        await downloadHumanDesignPDF(
          result.chartData,
          locationStr,
          dateStr,
          result.gatesData
        );
      } else if (analysisType === 'incarnation' || analysisType === 'karmic') {
        await downloadIncarnationPDF(
          result.incarnation,
          {
            localDate,
            localTime,
            cityName: cityData.name,
            country: cityData.country || 'Türkiye'
          }
        );
      } else if (analysisType === 'cosmic-matrix' || analysisType === 'cosmic_matrix') {
        await downloadCosmicMatrixPDF(
          result.cosmicMatrix,
          result.druidTree || null,
          orderData.name || orderData.birthData?.name || '',
          {
            localDate,
            localTime,
            cityName: cityData.name,
            country: cityData.country || 'Türkiye'
          }
        );
      } else if (analysisType === 'symbol-codes' || analysisType === 'symbol_codes') {
        await downloadSymbolCodesPDF(result.symbolCodesResult, {
          locationName: cityData?.name,
        });
      } else if (analysisType === 'career' || analysisType === 'kariyer') {
        await downloadCareerPDF(
          result.careerResult,
          {
            fullName: orderData.name || orderData.birthData?.fullName || '',
            birthDate: localDate,
            birthTime: localTime,
            cityName: cityData.name,
            country: cityData.country || 'Türkiye'
          }
        );
      } else {
        // Standard Astrology PDF
        downloadChartPDF(
          result.chartData,
          locationStr,
          dateStr
        );
      }
    } catch (err) {
      console.error('PDF download error:', err);
      alert('PDF indirilirken bir hata oluştu.');
    } finally {
      setDownloading(false);
    }
  };

  if (loading) {
    return (
      <div className="max-w-md w-full bg-black/80 backdrop-blur-xl border border-white/10 p-8 rounded-3xl text-center shadow-2xl flex flex-col items-center">
        <Loader2 className="animate-spin text-[#D4AF37] mb-4" size={32} />
        <p className="text-mystic-text-muted">Raporunuz Hazırlanıyor ve Doğrulanıyor...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="max-w-md w-full bg-black/80 backdrop-blur-xl border border-red-500/20 p-8 rounded-3xl text-center shadow-2xl flex flex-col items-center">
        <div className="w-16 h-16 rounded-full bg-red-500/10 border border-red-500/30 flex items-center justify-center mb-6">
          <ShieldAlert size={32} className="text-red-500" />
        </div>
        <h2 className="text-2xl font-bold text-white mb-2">Erişim Hatası</h2>
        <p className="text-red-400 text-sm mb-6">{error}</p>
        <button 
          onClick={() => router.push('/')}
          className="bg-white/10 hover:bg-white/20 text-white font-medium py-2 px-6 rounded-xl transition-all"
        >
          Ana Sayfaya Git
        </button>
      </div>
    );
  }

  const isCareer = orderData?.analysisType === 'career' || orderData?.analysisType === 'kariyer';
  const isSymbolCodes = orderData?.analysisType === 'symbol-codes' || orderData?.analysisType === 'symbol_codes';
  const isNumerology = orderData?.analysisType === 'numerology' || orderData?.analysisType === 'numeroloji';
  const isDailyGuide = typeof orderData?.analysisType === 'string' && orderData.analysisType.startsWith('daily-guide');
  const isMembership = typeof orderData?.analysisType === 'string' && orderData.analysisType.startsWith('membership-');
  const reportPath = isMembership
    ? '/kadim-dersler'
    : isDailyGuide
    ? '/analysis/daily-guide?auto=1'
    : isSymbolCodes
    ? '/analysis/symbol-codes'
    : isNumerology
    ? '/analysis/numerology'
    : isCareer
    ? '/analysis/career'
    : orderData?.analysisType === 'kabbalah'
    ? '/analysis/kabbalah'
    : '/analysis';

  const reportName = isMembership
    ? orderData.analysisType === 'membership-master'
      ? 'Usta Seviyesi (VIP) Üyeliği'
      : orderData.analysisType === 'membership-journeyman'
      ? 'Kalfa Seviyesi Üyeliği'
      : 'Çırak Seviyesi Üyeliği'
    : isDailyGuide
    ? orderData.analysisType === 'daily-guide-12m'
      ? 'Günlük Meditasyon Rehberi (Yıllık 365 Gün)'
      : orderData.analysisType === 'daily-guide-3m'
      ? 'Günlük Meditasyon Rehberi (3 Aylık Mevsimlik)'
      : 'Günlük Meditasyon Rehberi (1 Aylık Lansman)'
    : isSymbolCodes
    ? 'Üst Benlik Sembol & Mesaj Rehberi (24 Saat Sınırsız)'
    : isNumerology
    ? 'Numeroloji & Fonetik Çakra Kapsamlı Analizi'
    : isCareer
    ? 'Kariyer & Mesleki Yatkınlık Raporu'
    : orderData?.analysisType === 'kabbalah' 
    ? 'Kabalistik 4 Alem Harita Analizi Raporu' 
    : (orderData?.analysisType === 'human-design' || orderData?.analysisType === 'human_design')
    ? 'Human Design Kapsamlı Yaşam Rehberi Raporu'
    : (orderData?.analysisType === 'incarnation' || orderData?.analysisType === 'karmic')
    ? 'Karmik & Enkarnasyon Analizi Raporu'
    : (orderData?.analysisType === 'cosmic-matrix' || orderData?.analysisType === 'cosmic_matrix')
    ? '7Layers Kozmik Matris Sentez Raporu'
    : 'Doğum Haritası Analizi Raporu';

  return (
    <div className="max-w-md w-full bg-black/80 backdrop-blur-xl border border-white/10 p-8 rounded-3xl text-center shadow-[0_0_50px_rgba(212,175,55,0.05)] flex flex-col items-center">
      <div className="w-16 h-16 rounded-full bg-green-500/10 border border-green-500/30 flex items-center justify-center mb-5">
        <CheckCircle2 size={32} className="text-green-500" />
      </div>
      
      <h1 className="text-2xl font-bold text-white mb-2">
        {isMembership
          ? 'Tebrikler! Tekamül Dereceniz Aktifleştirildi'
          : isDailyGuide
          ? 'Tebrikler! Erişiminiz Aktif Edildi'
          : 'Tebrikler! Raporunuz Hazır'}
      </h1>
      <p className="text-mystic-text-muted text-sm mb-5 leading-relaxed">
        {isMembership
          ? 'Ödemeniz başarıyla tamamlandı. Yeni tekamül derecenizin tüm kadim dersleri, sınavları, özel Meclis locaları ve ayrıcalıkları hem Web hem de 7Layers Mobil Uygulamasında anında aktifleştirildi.'
          : isDailyGuide
          ? 'Ödemeniz başarıyla tamamlandı. Günlük Meditasyon Rehberi ve 4 Âlem Harita Takvimi hesabınıza anında tanımlandı; hem Web hem Mobil uygulamadan hemen kullanabilirsiniz.'
          : 'Ödemeniz başarıyla tamamlandı. Raporunuzu hemen indirebilirsiniz. Bu analiz modülü hesabınıza 24 saat boyunca sınırsız kullanım hakkıyla tanımlanmıştır; bu süre içinde olası bilgi giriş hatalarını düzeltebilir, kendiniz ve yakınlarınız için dilediğiniz kadar analiz yapıp PDF indirebilirsiniz.'}
      </p>

      {/* Info Box */}
      <div className="w-full bg-white/5 border border-white/5 rounded-2xl p-4 text-left space-y-2.5 mb-6">
        <div className="flex justify-between items-center text-xs">
          <span className="text-mystic-text-muted">{isMembership || isDailyGuide ? 'Paket Türü:' : 'Rapor Türü:'}</span>
          <span className="text-white font-semibold">{reportName}</span>
        </div>
        <div className="flex justify-between items-center text-xs">
          <span className="text-mystic-text-muted">Erişim Durumu:</span>
          <span className="text-green-400 font-semibold flex items-center gap-1">
            <span className="w-1.5 h-1.5 rounded-full bg-green-400"></span>{' '}
            {isMembership
              ? '30 Gün Tam Akademi Erişimi Aktif'
              : isDailyGuide
              ? orderData.analysisType === 'daily-guide-12m'
                ? '365 Gün Tam Erişim Aktif'
                : orderData.analysisType === 'daily-guide-3m'
                ? '90 Gün Tam Erişim Aktif'
                : '30 Gün Tam Erişim Aktif'
              : '24 Saat Boyunca Sınırsız Açık'}
          </span>
        </div>
      </div>

      {isMembership ? (
        <button 
          onClick={() => router.push('/kadim-dersler')}
          className="w-full bg-gradient-to-r from-[#D4AF37] to-[#B8860B] hover:from-[#E5C158] hover:to-[#D4AF37] text-black font-bold py-4 px-6 rounded-2xl transition-all flex items-center justify-center text-base shadow-lg shadow-[#D4AF37]/20 mb-3 cursor-pointer"
        >
          📚 Kadim Derslere Hemen Başla →
        </button>
      ) : isDailyGuide ? (
        <button 
          onClick={() => router.push('/analysis/daily-guide?auto=1')}
          className="w-full bg-gradient-to-r from-[#D4AF37] to-[#B8860B] hover:from-[#E5C158] hover:to-[#D4AF37] text-black font-bold py-4 px-6 rounded-2xl transition-all flex items-center justify-center text-base shadow-lg shadow-[#D4AF37]/20 mb-3 cursor-pointer"
        >
          🧘 Günlük Meditasyon Rehberini Hemen Aç →
        </button>
      ) : isNumerology ? (
        <button 
          onClick={() => router.push(reportPath)}
          className="w-full bg-gradient-to-r from-[#D4AF37] to-[#B8860B] hover:from-[#E5C158] hover:to-[#D4AF37] text-black font-bold py-4 px-6 rounded-2xl transition-all flex items-center justify-center text-base shadow-lg shadow-[#D4AF37]/20 mb-3 cursor-pointer"
        >
          ✨ Kapsamlı Numeroloji Raporunu Hemen Aç →
        </button>
      ) : (
        <button 
          onClick={handleDownload}
          disabled={downloading}
          className="w-full bg-gradient-to-r from-[#D4AF37] to-[#B8860B] hover:from-[#E5C158] hover:to-[#D4AF37] text-black font-bold py-4 px-6 rounded-2xl transition-all disabled:opacity-50 flex items-center justify-center text-base shadow-lg shadow-[#D4AF37]/20 mb-3"
        >
          {downloading ? (
            <><Loader2 className="animate-spin mr-2" size={20} /> PDF Oluşturuluyor...</>
          ) : (
            <><Download className="mr-2" size={20} /> Raporu Hemen İndir (PDF)</>
          )}
        </button>
      )}

      <button
        onClick={() => router.push(reportPath)}
        className="w-full bg-white/10 hover:bg-white/15 text-white/90 font-medium py-3 px-6 rounded-2xl transition-all text-sm mb-2"
      >
        Yeni Analiz Yap / Modüle Git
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
      
      <Suspense fallback={
        <div className="text-center">
          <Loader2 className="animate-spin text-[#D4AF37] mx-auto mb-4" size={32} />
          <p className="text-mystic-text-muted">İndirme Sayfası Hazırlanıyor...</p>
        </div>
      }>
        <CheckoutSuccessContent />
      </Suspense>
    </div>
  );
}

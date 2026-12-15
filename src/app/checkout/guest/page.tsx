"use client";

import React, { useState, useEffect, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import {
  ArrowLeft,
  ShieldCheck,
  Loader2,
  Sparkles,
  CheckCircle2,
  Lock,
  ArrowRight,
  FileText,
  Clock,
  UserCheck,
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import BillingProfileForm, { profileSummary, type BillingProfile } from '@/components/billing/BillingProfileForm';
import { guestCheckoutSchema, formatZodError } from '@/lib/validation';

const inputCls =
  'w-full bg-white/5 border border-white/10 rounded-xl px-3.5 py-2.5 text-sm text-white placeholder-white/30 focus:outline-none focus:border-[#D4AF37] transition-colors';

function normalizeCheckoutType(rawType: string): string {
  const v = rawType.trim().toLowerCase();
  if (v === 'astrology') return 'astrology';
  if (v === 'human-design' || v === 'human_design') return 'human-design';
  if (v === 'incarnation' || v === 'karmic') return 'incarnation';
  if (v === 'cosmic-matrix' || v === 'cosmic_matrix') return 'cosmic-matrix';
  if (v === 'career' || v === 'kariyer') return 'career';
  if (v === 'numerology' || v === 'numeroloji') return 'numerology';
  if (v === 'symbol-codes' || v === 'symbol_codes' || v === 'sembol-kodlari') return 'symbol-codes';
  if (v === 'tarot-arcana' || v === 'tarot_arcana' || v === 'tarot-arkana') return 'tarot-arcana';
  if (v === 'rune-talisman' || v === 'rune_talisman' || v === 'rune-tilsim') return 'rune-talisman';
  if (v === 'temperament-palmistry' || v === 'temperament_palmistry' || v === 'beden-mizac-el') return 'temperament-palmistry';
  if (v === 'synastry' || v === 'sinastri' || v === 'iliski-sinastri') return 'synastry';
  if (v === 'daily-guide-1m' || v === 'daily-guide') return 'daily-guide-1m';
  if (v === 'daily-guide-3m') return 'daily-guide-3m';
  if (v === 'daily-guide-12m') return 'daily-guide-12m';
  return 'kabbalah';
}

const PRODUCT_META: Record<
  string,
  {
    title: string;
    durationLabel: string;
    summary: string;
    highlights: string[];
  }
> = {
  'symbol-codes': {
    title: 'Üst Benlik Sembol & Mesaj Rehberi',
    durationLabel: '24 Saat Sınırsız Erişim',
    summary:
      'Ödemeniz onaylandığı anda Üst Benlik Sembol & Mesaj Rehberi hesabınızda 24 saat boyunca tamamen açık görünür.',
    highlights: [
      '24 saat boyunca hem kendiniz hem yakınlarınız için sınırsız sorgulama',
      'Analiz ekranı içinden dilediğiniz kadar kişisel PDF sözlük indirme',
      'Aynı hesapla hem Web hem Mobil uygulamada ortak erişim • Otomatik yenilenmez',
    ],
  },
  'tarot-arcana': {
    title: 'Tarot Doğum & Yaşam Arkanası Analizi',
    durationLabel: '24 Saat Sınırsız Erişim',
    summary:
      'Ödemeniz onaylandığı anda Tarot Doğum, Öz Ruh, Gölge Öğretmen, İsim İfade Arkanası, 3 Yıllık Dönüşüm Üçlemesi (Geçen Yıl – Bu Yıl – Gelecek Yıl) ve Hayat Ağacı Patika Sentezi hesabınızda 24 saat boyunca tamamen açık görünür.',
    highlights: [
      '24 saat boyunca hem kendiniz hem yakınlarınız için sınırsız Arkana sorgulaması',
      'Analiz ekranı içinden kapsamlı Türkçe PDF rapor indirme',
      'Aynı hesapla hem Web hem Mobil uygulamada ortak erişim • Otomatik yenilenmez',
    ],
  },
  'rune-talisman': {
    title: 'Kişisel Rune & Tılsım (Bindrune) Analizi',
    durationLabel: '24 Saat Sınırsız Erişim',
    summary:
      'Ödemeniz onaylandığı anda Kişisel Doğum, Yükselen ve Ay Runeleriniz, 3 Aett dengeniz ve 6 niyet odağına göre oluşturulan vektörel Bindrune mühürleriniz 24 saat boyunca açık görünür.',
    highlights: [
      '24 saat boyunca 6 farklı niyet için sınırsız kişisel Bindrune oluşturma',
      'Analiz ekranı içinden kişisel vektörel Bindrune PDF raporunu indirme',
      'Aynı hesapla hem Web hem Mobil uygulamada ortak erişim • Otomatik yenilenmez',
    ],
  },
  'temperament-palmistry': {
    title: 'Beden Mizacı & Kadim El Analizi',
    durationLabel: '24 Saat Sınırsız Erişim',
    summary:
      'Ödemeniz onaylandığı anda İbn Sînâ 4 Mizaç terkibiniz, İlm-i Kef avuç çizgileri okumanız, şifalı beslenme/nefes reçeteniz ve doğum haritası çapraz uyumunuz 24 saat boyunca açık görünür.',
    highlights: [
      '24 saat boyunca kendiniz ve yakınlarınız için sınırsız Beden Mizacı & El sorgulaması',
      'Analiz ekranı içinden kapsamlı Türkçe PDF rapor indirme',
      'Aynı hesapla hem Web hem Mobil uygulamada ortak erişim • Otomatik yenilenmez',
    ],
  },
  synastry: {
    title: 'İlişki & Ruhsal Kontrat (Sinastri) Analizi',
    durationLabel: '24 Saat Sınırsız Erişim',
    summary:
      'Ödemeniz onaylandığı anda Astrolojik/Drakonik Sinastri, Human Design Birleşik 9 Merkez Kimyası ve Numeroloji Çakra Tamamlaması çift uyumu modülü 24 saat boyunca açık görünür.',
    highlights: [
      '24 saat boyunca dilediğiniz kadar çift, eş, aile veya iş ortaklığı uyumu sorgulama',
      'Analiz ekranı içinden kapsamlı Türkçe Sinastri PDF raporu indirme',
      'Aynı hesapla hem Web hem Mobil uygulamada ortak erişim • Otomatik yenilenmez',
    ],
  },
  astrology: {
    title: 'Doğum Haritası Kapsamlı Analizi',
    durationLabel: '24 Saat Sınırsız Erişim',
    summary:
      'Ödemeniz onaylandığı anda Doğum Haritası modülündeki tüm gezegen, ev ve açı yorumları hesabınızda 24 saat boyunca tamamen açık görünür.',
    highlights: [
      '24 saat boyunca sınırsız doğum haritası hesaplama ve detaylı yorum okuma',
      'Analiz ekranı içinden kapsamlı Türkçe PDF rapor indirme imkânı',
      'Aynı hesapla hem Web hem Mobil uygulamada ortak erişim • Otomatik yenilenmez',
    ],
  },
  career: {
    title: 'Mesleki Yatkınlık & Kariyer Analizi',
    durationLabel: '24 Saat Sınırsız Erişim',
    summary:
      'Ödemeniz onaylandığı anda Mesleki Yatkınlık & Kariyer Analizi hesabınızda 24 saat boyunca tamamen açık görünür.',
    highlights: [
      '24 saat boyunca kendiniz ve yakınlarınız için sınırsız kariyer & bereket analizi',
      'Analiz ekranı içinden dilediğiniz kadar kapsamlı PDF rapor indirme',
      'Aynı hesapla hem Web hem Mobil uygulamada ortak erişim • Otomatik yenilenmez',
    ],
  },
  numerology: {
    title: 'Numeroloji & Fonetik Çakra Analizi',
    durationLabel: '24 Saat Sınırsız Erişim',
    summary:
      'Ödemeniz onaylandığı anda Numeroloji, İsim Çakra Matrisi, Ek İsim Simülatörü ve Marka Akustiği bölümleri 24 saat boyunca tamamen açık görünür.',
    highlights: [
      '24 saat boyunca sınırsız isim, doğum tarihi, ek isim ve marka simülasyonu',
      'Tüm kilitli çakra, yaşam döngüsü ve bileşik arketip kartlarına tam erişim',
      'Aynı hesapla hem Web hem Mobil uygulamada ortak erişim • Otomatik yenilenmez',
    ],
  },
  'human-design': {
    title: 'Human Design Kapsamlı Yaşam Rehberi',
    durationLabel: '24 Saat Sınırsız Erişim',
    summary:
      'Ödemeniz onaylandığı anda Human Design Beden Grafiği üzerindeki tüm merkez, kanal, kapı ve profil yorumları 24 saat boyunca açık görünür.',
    highlights: [
      '24 saat boyunca sınırsız Beden Grafiği sorgulaması ve tüm kapı/kanal detayları',
      'Analiz ekranı içinden kapsamlı Türkçe PDF yaşam rehberi indirme',
      'Aynı hesapla hem Web hem Mobil uygulamada ortak erişim • Otomatik yenilenmez',
    ],
  },
  incarnation: {
    title: 'Karmik & Enkarnasyon Analizi',
    durationLabel: '24 Saat Sınırsız Erişim',
    summary:
      'Ödemeniz onaylandığı anda Karmik & Enkarnasyon Analizi hesabınızda 24 saat boyunca tamamen açık görünür.',
    highlights: [
      '24 saat boyunca kendiniz ve yakınlarınız için sınırsız karmik harita sorgulaması',
      'Analiz ekranı içinden kapsamlı Türkçe PDF rapor indirme',
      'Tek seferlik ödeme • Süre sonunda otomatik yenilenmez',
    ],
  },
  kabbalah: {
    title: 'Kabalistik 4 Âlem Analizi',
    durationLabel: '24 Saat Sınırsız Erişim',
    summary:
      'Ödemeniz onaylandığı anda Kabalistik 4 Âlem Analizi ve Hayat Ağacı 3 Sütun okumaları hesabınızda 24 saat boyunca tamamen açık görünür.',
    highlights: [
      '24 saat boyunca 4 bilinç âleminde sınırsız harita ve yerleşim sorgulaması',
      'Analiz ekranı içinden kapsamlı Türkçe PDF rapor indirme',
      'Aynı hesapla hem Web hem Mobil uygulamada ortak erişim • Otomatik yenilenmez',
    ],
  },
  'cosmic-matrix': {
    title: '7Layers Kozmik Matris Sentezi',
    durationLabel: '24 Saat Sınırsız Erişim',
    summary:
      'Ödemeniz onaylandığı anda 7Layers Kozmik Matris çapraz sentez ekranı hesabınızda 24 saat boyunca tamamen açık görünür.',
    highlights: [
      '24 saat boyunca 4 bilinç âleminde sınırsız Kozmik Matris sorgulaması',
      'Analiz ekranı içinden kişisel tılsım ve sentez PDF dosyanızı indirme',
      'Tek seferlik ödeme • Süre sonunda otomatik yenilenmez',
    ],
  },
  'daily-guide-1m': {
    title: 'Günlük Meditasyon Rehberi — 1 Aylık Lansman Paketi',
    durationLabel: '30 Gün Tam Erişim',
    summary:
      'Ödemeniz onaylandığı anda Günlük Meditasyon Rehberi ve 4 bilinç katmanı takvimi 30 gün boyunca hesabınızda aktifleşir.',
    highlights: [
      '30 gün boyunca her güne özel canlı Çakra Hz, Nefes Sayacı ve Altın Meditasyon Vakti',
      'Geçmiş ve gelecek yılları kapsayan 4 bilinç katmanı takvim taraması',
      'Aynı hesapla Web + Mobil erişim • Tek seferlik ödeme, otomatik yenilenmez',
    ],
  },
  'daily-guide-3m': {
    title: 'Günlük Meditasyon Rehberi — 3 Aylık Mevsimlik Paket',
    durationLabel: '90 Gün Tam Erişim',
    summary:
      'Ödemeniz onaylandığı anda Günlük Meditasyon Rehberi ve 4 bilinç katmanı takvimi 90 gün boyunca hesabınızda aktifleşir.',
    highlights: [
      '90 gün (1 mevsim döngüsü) boyunca kesintisiz günlük kişisel pratik reçetesi',
      'Geçmiş ve gelecek yılları kapsayan 4 bilinç katmanı takvim taraması',
      'Aynı hesapla Web + Mobil erişim • Tek seferlik ödeme, otomatik yenilenmez',
    ],
  },
  'daily-guide-12m': {
    title: 'Günlük Meditasyon Rehberi — Yıllık 365 Günlük Paket',
    durationLabel: '365 Gün Tam Erişim (4 Ay Hediye)',
    summary:
      'Ödemeniz onaylandığı anda Günlük Meditasyon Rehberi ve 365 günlük 4 bilinç katmanı takvimi 1 yıl boyunca hesabınızda aktifleşir.',
    highlights: [
      '365 gün boyunca her güne özel canlı Çakra Hz, Nefes Sayacı ve Altın Meditasyon Vakti',
      'Geçmiş ve gelecek yılları kapsayan tam yaşam döngüsü takvim taraması',
      'Aynı hesapla Web + Mobil erişim • Tek seferlik ödeme, otomatik yenilenmez',
    ],
  },
};

function AccessCheckoutPanel() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { user, isLoading: authLoading } = useAuth();

  const rawType = searchParams.get('type') || 'kabbalah';
  const analysisType = normalizeCheckoutType(rawType);
  const isDailyGuidePlan = analysisType.startsWith('daily-guide');
  const meta = PRODUCT_META[analysisType] || PRODUCT_META.kabbalah;

  const [step, setStep] = useState<'billing' | 'redirecting'>('billing');
  const [productName, setProductName] = useState<string>(meta.title);
  const [amount, setAmount] = useState<number | null>(null);

  const [profiles, setProfiles] = useState<BillingProfile[] | null>(null);
  const [selectedProfileId, setSelectedProfileId] = useState<string>('');
  const [showNewProfile, setShowNewProfile] = useState(false);
  const [agreedTerms, setAgreedTerms] = useState(false);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Sunucudan güncel ürün adı ve fiyatını oku
  useEffect(() => {
    setProductName(meta.title);
    let cancelled = false;
    fetch('/api/payment/products')
      .then((res) => res.json())
      .then((data) => {
        if (cancelled || !data?.success) return;
        const product = (data.data as Array<{ id: string; name: string; price: string }>).find(
          (p) => p.id === analysisType,
        );
        if (product) {
          setAmount(Number(product.price));
          if (product.name) setProductName(product.name);
        }
      })
      .catch(() => {
        /* fiyat okunamazsa ödeme butonu kilitli kalır */
      });
    return () => {
      cancelled = true;
    };
  }, [analysisType, meta.title]);

  // Kayıtlı fatura profillerini yükle
  useEffect(() => {
    if (!user) return;
    let cancelled = false;
    fetch('/api/billing/profiles', { credentials: 'include' })
      .then((res) => res.json())
      .then((data) => {
        if (cancelled) return;
        const list: BillingProfile[] = data?.data ?? [];
        setProfiles(list);
        const def = list.find((p) => p.isDefault) ?? list[0];
        setSelectedProfileId(def?.id ?? '');
      })
      .catch(() => {
        if (!cancelled) setProfiles([]);
      });
    return () => {
      cancelled = true;
    };
  }, [user]);

  const handleProfileSaved = (p: BillingProfile) => {
    setProfiles((prev) => [p, ...(prev ?? []).filter((x) => x.id !== p.id)]);
    setSelectedProfileId(p.id);
    setShowNewProfile(false);
  };

  const handleProceedToPayment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user?.email) {
      setError('Analiz erişiminin hesabınıza açılabilmesi için lütfen giriş yapın.');
      return;
    }

    const parsed = guestCheckoutSchema.safeParse({
      email: user.email,
      analysisType,
      selectedProfileId,
      agreedTerms,
    });

    if (!parsed.success) {
      setError(formatZodError(parsed.error));
      return;
    }

    setError('');
    setLoading(true);

    try {
      const checkoutRes = await fetch('/api/payment/guest-checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          email: user.email,
          analysisType,
        }),
      });

      const checkoutData = await checkoutRes.json();
      if (!checkoutRes.ok || !checkoutData.success) {
        throw new Error(checkoutData.error || 'Sipariş başlatılamadı.');
      }

      const hppRes = await fetch('/api/payment/treps/create-hpp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          orderId: checkoutData.orderId,
          billingProfileId: selectedProfileId,
        }),
      });

      const hppData = await hppRes.json();
      if (!hppRes.ok || !hppData.success || !hppData.redirectUrl) {
        throw new Error(hppData.error || 'Ödeme sayfası açılamadı.');
      }

      setStep('redirecting');
      window.location.href = hppData.redirectUrl;
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Ödeme altyapısına bağlanırken bir hata oluştu.';
      setError(msg);
      setStep('billing');
    } finally {
      setLoading(false);
    }
  };

  const loginRedirectUrl = `/auth/login?redirect=${encodeURIComponent(`/checkout/guest?type=${analysisType}`)}`;
  const registerRedirectUrl = `/auth/register?redirect=${encodeURIComponent(`/checkout/guest?type=${analysisType}`)}`;

  return (
    <div className="max-w-4xl w-full bg-black/80 backdrop-blur-xl border border-[#D4AF37]/30 rounded-3xl overflow-hidden shadow-2xl flex flex-col md:flex-row relative z-10">
      {/* Sol Panel: Erişim Paketi Özeti */}
      <div className="flex-1 p-7 md:p-8 bg-gradient-to-br from-[#1e1b4b]/30 via-black/60 to-black/90 border-b md:border-b-0 md:border-r border-white/10 flex flex-col justify-between">
        <div>
          <button
            type="button"
            onClick={() => {
              if (step === 'redirecting') {
                setStep('billing');
              } else {
                router.back();
              }
            }}
            className="flex items-center text-mystic-text-muted hover:text-white transition-colors mb-6 text-sm group cursor-pointer"
          >
            <ArrowLeft size={16} className="mr-2 group-hover:-translate-x-1 transition-transform" />
            Geri Dön
          </button>

          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#D4AF37]/15 border border-[#D4AF37]/35 text-[#FDE68A] text-[11px] font-extrabold tracking-wider uppercase mb-4">
            <Sparkles size={13} />
            <span>{isDailyGuidePlan ? 'SÜRELİ REHBER ERİŞİMİ' : '24 SAAT SINIRSIZ ERİŞİM'}</span>
          </div>

          <h1 className="text-2xl md:text-3xl font-extrabold text-white mb-3 tracking-tight leading-tight">
            {productName}
          </h1>

          <p className="text-gray-300 text-xs md:text-sm leading-relaxed mb-5">
            {meta.summary}
          </p>

          <div className="space-y-2.5 mb-6">
            {meta.highlights.map((item, idx) => (
              <div
                key={idx}
                className="flex items-start gap-2.5 bg-white/[0.03] border border-white/10 rounded-xl p-3 text-xs text-gray-200"
              >
                <CheckCircle2 size={15} className="text-amber-400 shrink-0 mt-0.5" />
                <span>{item}</span>
              </div>
            ))}
          </div>

          <div className="space-y-3 pt-5 border-t border-white/10 text-xs">
            <div className="flex justify-between items-center">
              <span className="text-mystic-text-muted flex items-center gap-1.5">
                <Clock size={13} className="text-[#D4AF37]" /> Erişim Süresi
              </span>
              <span className="text-white font-semibold">{meta.durationLabel}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-mystic-text-muted">Aktivasyon</span>
              <span className="text-emerald-400 font-semibold">Ödeme Anında Hesapta Açık</span>
            </div>
            <div className="flex justify-between items-center text-base font-extrabold pt-3 border-t border-white/10">
              <span className="text-white">Toplam Ödeme (KDV Dahil)</span>
              <span className="text-[#D4AF37] text-xl">{amount === null ? '…' : `${amount} TL`}</span>
            </div>
          </div>
        </div>

        <div className="pt-6 mt-6 border-t border-white/10">
          <div className="flex items-center gap-2 text-xs text-mystic-text-muted">
            <ShieldCheck size={16} className="text-emerald-400 shrink-0" />
            <span>Treps 3D Secure • PCI-DSS Level 1 &amp; 256-Bit SSL Koruması</span>
          </div>
        </div>
      </div>

      {/* Sağ Panel: Hesap, Fatura Profili ve Tek Adımda Ödeme */}
      <div className="flex-1 p-6 md:p-8 flex flex-col justify-center">
        {authLoading ? (
          <div className="flex flex-col items-center justify-center py-12 text-center">
            <Loader2 className="animate-spin text-[#D4AF37] mb-3" size={26} />
            <p className="text-xs text-white/60">Hesap bilgileriniz kontrol ediliyor…</p>
          </div>
        ) : !user ? (
          <div className="space-y-5 text-center py-6">
            <div className="w-14 h-14 rounded-2xl bg-[#D4AF37]/15 border border-[#D4AF37]/35 flex items-center justify-center mx-auto text-[#D4AF37]">
              <UserCheck size={26} />
            </div>
            <div className="space-y-2">
              <h2 className="text-xl font-bold text-white">Önce Hesabınıza Giriş Yapın</h2>
              <p className="text-xs sm:text-sm text-gray-300 leading-relaxed">
                Satın aldığınız <strong className="text-white">{meta.durationLabel}</strong> paketinin hem Web hem de Mobil hesabınızda anında açık görünmesi için lütfen giriş yapın veya ücretsiz hesabınızı oluşturun.
              </p>
            </div>
            <div className="space-y-2.5 pt-2">
              <Link
                href={loginRedirectUrl}
                className="w-full py-3.5 px-5 rounded-xl bg-gradient-to-r from-[#D4AF37] via-[#F59E0B] to-[#D4AF37] text-black font-extrabold text-sm inline-flex items-center justify-center gap-2 shadow-lg shadow-[#D4AF37]/20"
              >
                Giriş Yap ve Ödemeye Devam Et
                <ArrowRight size={16} />
              </Link>
              <Link
                href={registerRedirectUrl}
                className="w-full py-3 px-5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/15 text-white font-semibold text-xs inline-flex items-center justify-center"
              >
                Ücretsiz Hesap Oluştur
              </Link>
            </div>
          </div>
        ) : step === 'billing' ? (
          <form onSubmit={handleProceedToPayment} className="space-y-5">
            <div>
              <h2 className="text-lg font-bold text-white mb-1">Hızlı Erişim Aktivasyonu</h2>
              <p className="text-xs text-mystic-text-muted leading-relaxed">
                Ödeme aşamasında analiz bilgisi girmenize gerek yoktur; ödeme tamamlandığı anda analiz ekranı hesabınızda doğrudan açılır.
              </p>
            </div>

            {error && (
              <div className="bg-red-500/10 border border-red-500/25 text-red-300 p-3 rounded-xl text-xs leading-relaxed">
                {error}
              </div>
            )}

            {/* Erişimin Tanımlanacağı Hesap */}
            <div className="rounded-xl bg-emerald-500/5 border border-emerald-500/25 px-3.5 py-3 flex items-center justify-between gap-3">
              <div className="min-w-0">
                <div className="text-[10px] font-bold uppercase tracking-wider text-emerald-300">
                  Erişimin Açılacağı Hesap
                </div>
                <div className="text-xs sm:text-sm font-semibold text-white truncate mt-0.5">
                  {user.email}
                </div>
              </div>
              <CheckCircle2 size={18} className="text-emerald-400 shrink-0" />
            </div>

            {/* Fatura Profili */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-1.5 text-[11px] font-semibold text-[#D4AF37] uppercase tracking-wider">
                  <FileText size={13} /> e-Arşiv Fatura Profili
                </div>
                {profiles && profiles.length > 0 && !showNewProfile && (
                  <button
                    type="button"
                    onClick={() => setShowNewProfile(true)}
                    className="text-[11px] text-[#D4AF37] hover:underline cursor-pointer"
                  >
                    + Yeni profil
                  </button>
                )}
              </div>

              {profiles === null ? (
                <div className="flex items-center gap-2 text-xs text-white/50 py-3">
                  <Loader2 size={14} className="animate-spin text-[#D4AF37]" /> Fatura profilleri yükleniyor…
                </div>
              ) : profiles.length === 0 || showNewProfile ? (
                <div className="rounded-xl border border-[#D4AF37]/25 bg-[#D4AF37]/5 p-3.5">
                  <BillingProfileForm
                    isFirst={profiles.length === 0}
                    onSaved={handleProfileSaved}
                    onCancel={profiles.length > 0 ? () => setShowNewProfile(false) : undefined}
                  />
                </div>
              ) : (
                <>
                  <select
                    value={selectedProfileId}
                    onChange={(e) => setSelectedProfileId(e.target.value)}
                    className={`${inputCls} appearance-none cursor-pointer`}
                  >
                    {profiles.map((p) => (
                      <option key={p.id} value={p.id} className="bg-[#0b0b12] text-white">
                        {p.label} — {p.type === 'company' ? 'Kurumsal' : 'Bireysel'}
                        {p.isDefault ? ' (varsayılan)' : ''}
                      </option>
                    ))}
                  </select>
                  {(() => {
                    const p = profiles.find((x) => x.id === selectedProfileId);
                    if (!p) return null;
                    return (
                      <div className="text-[11px] text-white/60 leading-relaxed rounded-xl bg-white/5 border border-white/10 px-3 py-2.5">
                        <p className="text-white/90 font-medium">{profileSummary(p)}</p>
                        <p>{p.address}</p>
                        {p.taxOffice && <p>Vergi Dairesi: {p.taxOffice}</p>}
                        <Link href="/profile/billing" className="text-[#D4AF37] hover:underline">
                          Profilleri yönet
                        </Link>
                      </div>
                    );
                  })()}
                </>
              )}
              <p className="text-[10px] text-white/40 leading-relaxed">
                Yasal e-Arşiv faturanız ödeme sonrası otomatik düzenlenir; profil sayfanızdan istediğiniz zaman indirebilirsiniz.
              </p>
            </div>

            {/* Sözleşme Onayı */}
            <div className="pt-1">
              <label className="flex items-start gap-2 text-[11px] text-white/75 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={agreedTerms}
                  onChange={(e) => setAgreedTerms(e.target.checked)}
                  className="mt-0.5 rounded border-white/20 text-[#D4AF37] focus:ring-[#D4AF37] accent-[#D4AF37]"
                />
                <span>
                  <Link href="/mesafeli-satis-sozlesmesi" target="_blank" className="text-[#D4AF37] hover:underline">
                    Mesafeli Satış Sözleşmesi
                  </Link>
                  &apos;ni ve{' '}
                  <Link href="/iptal-ve-iade" target="_blank" className="text-[#D4AF37] hover:underline">
                    İptal/İade Koşulları
                  </Link>
                  &apos;nı okudum, kabul ediyorum.
                </span>
              </label>
            </div>

            <button
              type="submit"
              disabled={loading || amount === null || !agreedTerms || !selectedProfileId}
              className="w-full bg-gradient-to-r from-[#D4AF37] via-[#f5db8b] to-[#D4AF37] hover:brightness-110 text-black font-extrabold py-3.5 px-6 rounded-xl transition-all disabled:opacity-50 flex items-center justify-center text-sm shadow-lg shadow-[#D4AF37]/20 cursor-pointer"
            >
              {loading ? (
                <>
                  <Loader2 className="animate-spin mr-2" size={16} /> Güvenli Ödeme Hazırlanıyor...
                </>
              ) : (
                <span className="flex items-center gap-2">
                  <Lock size={15} />
                  Güvenli Ödemeye Geç{amount === null ? '' : ` (${amount} TL)`}
                  <ArrowRight size={16} />
                </span>
              )}
            </button>
          </form>
        ) : (
          <div className="flex flex-col items-center justify-center text-center py-12 animate-in fade-in duration-300">
            <div className="w-16 h-16 rounded-full bg-[#D4AF37]/10 border border-[#D4AF37]/30 flex items-center justify-center mb-6">
              <Lock size={28} className="text-[#D4AF37]" />
            </div>
            <h3 className="text-lg font-bold text-white mb-2">Güvenli Ödeme Sayfasına Yönlendiriliyorsunuz</h3>
            <p className="text-xs text-mystic-text-muted max-w-xs leading-relaxed mb-6">
              Kart bilgileriniz yalnızca Treps&apos;in PCI-DSS sertifikalı 3D Secure sayfasına girilir; sitemize hiçbir zaman ulaşmaz.
            </p>
            <Loader2 className="animate-spin text-[#D4AF37]" size={24} />
          </div>
        )}
      </div>
    </div>
  );
}

export default function GuestCheckoutPage() {
  return (
    <div className="min-h-screen bg-[#05050A] text-white flex items-center justify-center p-4 md:p-6 relative font-sans">
      <div className="absolute inset-0 bg-[url('/noise.png')] opacity-20 mix-blend-overlay pointer-events-none z-0"></div>
      <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] bg-[#D4AF37] opacity-5 blur-[150px] rounded-full pointer-events-none"></div>
      <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-[#6A0DAD] opacity-10 blur-[150px] rounded-full pointer-events-none"></div>

      <Suspense
        fallback={
          <div className="text-center">
            <Loader2 className="animate-spin text-[#D4AF37] mx-auto mb-4" size={32} />
            <p className="text-mystic-text-muted">Ödeme Paneli Yükleniyor...</p>
          </div>
        }
      >
        <AccessCheckoutPanel />
      </Suspense>
    </div>
  );
}

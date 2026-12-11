"use client";

import React, { useEffect, useState, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  FileText,
  Loader2,
  Lock,
  ShieldCheck,
  Smartphone,
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { apiFetch } from '@/lib/apiClient';
import BillingProfileForm, {
  profileSummary,
  type BillingProfile,
} from '@/components/billing/BillingProfileForm';

const TIER_DETAILS: Record<
  'apprentice' | 'journeyman' | 'master',
  {
    productId: string;
    title: string;
    defaultPrice: number;
    role: 'apprentice' | 'journeyman' | 'master';
    summary: string;
  }
> = {
  apprentice: {
    productId: 'membership-apprentice',
    title: 'Çırak Seviyesi Üyeliği (30 Gün)',
    defaultPrice: 396,
    role: 'apprentice',
    summary:
      'Tüm kadim derslerin 1. Derece (Çıraklık) yazılı ve sesli içerikleri, Çıraklık sınavları ve Bilgelik Meydanı Çıraklık Locası erişimi.',
  },
  journeyman: {
    productId: 'membership-journeyman',
    title: 'Kalfa Seviyesi Üyeliği (30 Gün)',
    defaultPrice: 639,
    role: 'journeyman',
    summary:
      'Tüm kadim derslerin 1. ve 2. Derece yazılı ve sesli içerikleri, Kalfalık sınavları, Tummo nefes pratiği ve Kalfalık Locası erişimi.',
  },
  master: {
    productId: 'membership-master',
    title: 'Usta Seviyesi (VIP) Üyeliği (30 Gün)',
    defaultPrice: 999,
    role: 'master',
    summary:
      'Günlük Meditasyon Rehberi, tüm kapsamlı analiz raporları, Kadim Uygulamalar, 1-2-3. Derece tüm dersler ve Ustalık Locası tam erişimi.',
  },
};

function MembershipPaymentContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { user, isLoading: authLoading } = useAuth();

  const rawTier = (searchParams.get('tier') || 'apprentice').toLowerCase();
  const tierKey: 'apprentice' | 'journeyman' | 'master' =
    rawTier === 'master' ? 'master' : rawTier === 'journeyman' ? 'journeyman' : 'apprentice';
  const details = TIER_DETAILS[tierKey];

  const [amount, setAmount] = useState<number>(details.defaultPrice);
  const [eligibility, setEligibility] = useState<{
    loading: boolean;
    eligible: boolean;
    reason: string | null;
  }>({ loading: true, eligible: false, reason: null });

  const [profiles, setProfiles] = useState<BillingProfile[] | null>(null);
  const [selectedProfileId, setSelectedProfileId] = useState<string>('');
  const [showNewProfile, setShowNewProfile] = useState(false);
  const [agreedTerms, setAgreedTerms] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  // Sunucudan canlı ürün fiyatını oku
  useEffect(() => {
    let cancelled = false;
    fetch('/api/payment/products')
      .then((r) => r.json())
      .then((data) => {
        if (cancelled || !data?.success) return;
        const found = (data.data as Array<{ id: string; price: string }>).find(
          (p) => p.id === details.productId
        );
        if (found && Number(found.price) > 0) {
          setAmount(Number(found.price));
        }
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [details.productId]);

  // Sunucudan %80 sınav şartını doğrula
  useEffect(() => {
    if (authLoading) return;
    if (!user) {
      router.replace('/auth/login');
      return;
    }

    let cancelled = false;
    const skuMap: Record<'apprentice' | 'journeyman' | 'master', string> = {
      apprentice: 'gp_sub_apprentice_monthly',
      journeyman: 'gp_sub_journeyman_monthly',
      master: 'gp_sub_master_monthly',
    };

    apiFetch<{ eligible: boolean; reason?: string | null }>(
      `/api/payment/google-play/verify?checkSku=${encodeURIComponent(skuMap[tierKey])}`
    )
      .then((res) => {
        if (cancelled) return;
        setEligibility({
          loading: false,
          eligible: Boolean(res?.eligible),
          reason: res?.reason || null,
        });
      })
      .catch((err) => {
        if (cancelled) return;
        setEligibility({
          loading: false,
          eligible: false,
          reason: err instanceof Error ? err.message : 'Sınav uygunluğu doğrulanamadı.',
        });
      });

    return () => {
      cancelled = true;
    };
  }, [authLoading, user, tierKey, router]);

  // Kayıtlı fatura profillerini yükle
  useEffect(() => {
    if (!user) return;
    let cancelled = false;
    apiFetch<{ data?: BillingProfile[] }>('/api/billing/profiles')
      .then((data) => {
        if (cancelled) return;
        const list = data?.data ?? [];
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

  const handleProceedToTreps = async () => {
    setError('');
    if (!selectedProfileId) {
      setError('Lütfen e-Arşiv faturanız için bir fatura profili seçin veya yeni profil ekleyin.');
      return;
    }
    if (!agreedTerms) {
      setError(
        'Lütfen devam etmek için Mesafeli Satış Sözleşmesi ve İptal/İade Koşullarını onaylayın.'
      );
      return;
    }

    setSubmitting(true);
    try {
      const orderRes = await apiFetch<{
        success: boolean;
        orderId: string;
      }>('/api/payment/membership-order', {
        method: 'POST',
        body: JSON.stringify({ tier: tierKey }),
      });

      if (!orderRes?.orderId) {
        throw new Error('Üyelik siparişi oluşturulamadı.');
      }

      const hppRes = await apiFetch<{
        success: boolean;
        data?: { redirectUrl?: string };
        redirectUrl?: string;
      }>('/api/payment/treps/create-hpp', {
        method: 'POST',
        body: JSON.stringify({
          orderId: orderRes.orderId,
          billingProfileId: selectedProfileId,
        }),
      });

      const redirectUrl = hppRes?.data?.redirectUrl || hppRes?.redirectUrl;
      if (!redirectUrl) {
        throw new Error('3D Secure ödeme sayfası bağlantısı alınamadı.');
      }

      window.location.href = redirectUrl;
    } catch (err: any) {
      setError(err?.message || 'Ödeme sayfası başlatılırken bir hata oluştu.');
      setSubmitting(false);
    }
  };

  if (authLoading || eligibility.loading) {
    return (
      <div className="max-w-md w-full bg-black/80 border border-white/10 rounded-3xl p-8 text-center flex flex-col items-center">
        <Loader2 className="animate-spin text-[#D4AF37] mb-3" size={32} />
        <p className="text-sm text-white/60">Derece ve sınav uygunluğunuz doğrulanıyor...</p>
      </div>
    );
  }

  if (!eligibility.eligible) {
    return (
      <div className="max-w-lg w-full bg-black/80 backdrop-blur-xl border border-amber-500/30 rounded-3xl p-8 text-center shadow-2xl">
        <div className="w-16 h-16 rounded-full bg-amber-500/10 border border-amber-500/30 flex items-center justify-center mx-auto mb-5">
          <Lock className="text-amber-400" size={30} />
        </div>
        <h2 className="text-2xl font-bold text-white mb-3">Sınav Şartı Henüz Tamamlanmadı</h2>
        <p className="text-sm text-white/70 leading-relaxed mb-6">
          {eligibility.reason ||
            'Bu dereceyi aktifleştirebilmek için önceki aşamanın sınavlarını en az %80 başarıyla tamamlamanız gerekmektedir.'}
        </p>
        <div className="flex flex-col sm:flex-row gap-3">
          <Link
            href="/membership"
            className="flex-1 py-3 rounded-xl border border-white/15 text-white/80 hover:bg-white/5 text-xs font-bold uppercase tracking-wider"
          >
            Seviyelere Dön
          </Link>
          <Link
            href="/tests"
            className="flex-1 py-3 rounded-xl bg-[#D4AF37] hover:bg-[#e3be42] text-black text-xs font-extrabold uppercase tracking-wider"
          >
            Sınav Merkezine Git →
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl w-full grid grid-cols-1 md:grid-cols-5 bg-black/75 backdrop-blur-xl border border-white/10 rounded-[2rem] overflow-hidden shadow-2xl">
      {/* Sol Özet Sütunu */}
      <div className="md:col-span-2 p-8 border-b md:border-b-0 md:border-r border-white/10 flex flex-col justify-between bg-gradient-to-b from-white/[0.03] to-transparent">
        <div>
          <Link
            href="/membership"
            className="inline-flex items-center text-white/50 hover:text-white text-xs uppercase tracking-wider font-semibold mb-6 transition-colors"
          >
            <ArrowLeft size={14} className="mr-1.5" /> Seviyelere Dön
          </Link>

          <div className="mb-3">
            <span className="text-[10px] font-bold text-emerald-300 border border-emerald-400/30 bg-emerald-500/10 px-2.5 py-1 rounded-full uppercase tracking-wider">
              ✓ Sınav Şartı Doğrulandı
            </span>
          </div>

          <h2 className="text-2xl font-extrabold text-white mt-3">{details.title}</h2>
          <p className="text-white/60 text-xs mt-2 leading-relaxed">{details.summary}</p>

          <div className="mt-6 bg-white/5 border border-white/10 rounded-2xl p-4 space-y-2">
            <div className="flex justify-between items-center text-xs text-white/60">
              <span>Erişim Süresi</span>
              <span className="text-white font-semibold">30 Gün (Web + Mobil)</span>
            </div>
            <div className="flex justify-between items-center text-xs text-white/60">
              <span>Yenileme Şekli</span>
              <span className="text-emerald-300 font-semibold">Tek Seferlik 30 Gün</span>
            </div>
            <div className="border-t border-white/10 pt-2.5 flex justify-between items-center">
              <span className="text-xs font-bold text-white/80">Ödenecek Tutar (KDV Dahil)</span>
              <span className="text-xl font-extrabold text-[#FDE68A]">{amount} TL</span>
            </div>
          </div>
        </div>

        <div className="mt-6 space-y-3">
          <div className="rounded-xl bg-purple-500/10 border border-purple-400/25 p-3 text-[11px] text-purple-200/85 leading-relaxed flex items-start gap-2">
            <Smartphone size={15} className="shrink-0 mt-0.5 text-purple-300" />
            <span>
              Web ödemeleri Treps 3D Secure ile kart saklamadan <strong>30 günlük dönemlik</strong> çalışır. İptal edene kadar her ay otomatik yenilenen abonelik tercih ederseniz <strong>7Layers Android Uygulaması (Google Play)</strong> üzerinden de abone olabilirsiniz.
            </span>
          </div>

          <div className="flex items-center gap-2 text-[11px] text-white/45">
            <ShieldCheck size={15} className="text-emerald-400 shrink-0" />
            <span>256-Bit SSL &amp; Banka 3D Secure Güvencesi (Kart bilgileriniz sitemizde tutulmaz)</span>
          </div>
        </div>
      </div>

      {/* Sağ Fatura Profili & Treps 3D Secure Yönlendirme Sütunu */}
      <div className="md:col-span-3 p-8 space-y-6">
        <div>
          <h3 className="text-lg font-bold text-white flex items-center gap-2">
            <FileText size={18} className="text-[#D4AF37]" />
            1. Fatura Bilgileriniz (e-Arşiv)
          </h3>
          <p className="text-xs text-white/50 mt-1">
            Ödemeniz tamamlandığında e-Arşiv faturanız seçtiğiniz fatura profiline otomatik düzenlenir.
          </p>
        </div>

        {profiles === null ? (
          <div className="flex items-center gap-2 text-xs text-white/50 py-4">
            <Loader2 size={15} className="animate-spin" /> Fatura profilleriniz yükleniyor...
          </div>
        ) : profiles.length === 0 || showNewProfile ? (
          <div className="bg-white/[0.03] border border-white/10 rounded-2xl p-4">
            <BillingProfileForm
              onSaved={handleProfileSaved}
              onCancel={profiles.length > 0 ? () => setShowNewProfile(false) : undefined}
            />
          </div>
        ) : (
          <div className="space-y-2.5">
            {profiles.map((p) => {
              const active = p.id === selectedProfileId;
              return (
                <label
                  key={p.id}
                  onClick={() => setSelectedProfileId(p.id)}
                  className={`block rounded-2xl border p-3.5 cursor-pointer transition-colors ${
                    active
                      ? 'border-[#D4AF37] bg-[#D4AF37]/10'
                      : 'border-white/10 bg-white/[0.03] hover:border-white/25'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-white flex items-center gap-1.5">
                      {active && <CheckCircle2 size={14} className="text-[#D4AF37]" />}
                      {p.label} — {p.title}
                    </span>
                    <span className="text-[10px] uppercase tracking-wider text-white/45">
                      {p.type === 'company' ? 'Kurumsal' : 'Bireysel'}
                    </span>
                  </div>
                  <p className="text-[11px] text-white/55 mt-1">{profileSummary(p)}</p>
                </label>
              );
            })}

            <button
              type="button"
              onClick={() => setShowNewProfile(true)}
              className="text-xs font-semibold text-[#D4AF37] hover:underline cursor-pointer"
            >
              + Yeni Fatura Profili Ekle
            </button>
          </div>
        )}

        <div className="border-t border-white/10 pt-4 space-y-4">
          <label className="flex items-start gap-2.5 text-xs text-white/75 cursor-pointer select-none leading-relaxed">
            <input
              type="checkbox"
              checked={agreedTerms}
              onChange={(e) => setAgreedTerms(e.target.checked)}
              className="mt-0.5 rounded border-white/20 accent-[#D4AF37] w-4 h-4 shrink-0"
            />
            <span>
              <Link href="/mesafeli-satis-sozlesmesi" target="_blank" className="text-[#D4AF37] hover:underline">
                Mesafeli Satış Sözleşmesi
              </Link>{' '}
              ve{' '}
              <Link href="/iptal-ve-iade" target="_blank" className="text-[#D4AF37] hover:underline">
                İptal &amp; İade Koşullarını
              </Link>{' '}
              okudum ve onaylıyorum.
            </span>
          </label>

          {error && (
            <div className="rounded-xl bg-red-500/10 border border-red-500/30 px-4 py-3 text-xs text-red-300">
              {error}
            </div>
          )}

          <button
            type="button"
            onClick={handleProceedToTreps}
            disabled={submitting || showNewProfile || !selectedProfileId}
            className="w-full py-4 rounded-2xl bg-gradient-to-r from-[#D4AF37] to-amber-500 hover:from-amber-400 hover:to-[#D4AF37] text-black font-extrabold text-sm flex items-center justify-center gap-2 shadow-lg disabled:opacity-50 cursor-pointer transition-all"
          >
            {submitting ? (
              <>
                <Loader2 size={18} className="animate-spin" />
                <span>3D Secure Ödeme Sayfası Açılıyor...</span>
              </>
            ) : (
              <>
                <span>3D Secure Güvenli Ödemeye Geç ({amount} TL)</span>
                <ArrowRight size={17} />
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}

export default function MembershipPaymentPage() {
  return (
    <div className="min-h-screen pt-28 pb-20 px-4 sm:px-6 flex items-center justify-center relative">
      <div className="fixed inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-[#0f0724] via-black to-black -z-50" />
      <Suspense
        fallback={
          <div className="flex items-center gap-2 text-white/60 text-sm">
            <Loader2 className="animate-spin text-[#D4AF37]" size={20} /> Yükleniyor...
          </div>
        }
      >
        <MembershipPaymentContent />
      </Suspense>
    </div>
  );
}

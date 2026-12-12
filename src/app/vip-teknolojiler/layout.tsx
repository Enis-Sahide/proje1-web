"use client";

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Lock, Shield, Sparkles, ArrowLeft } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';

const ROLE_LEVELS: Record<string, number> = {
  free: 0,
  apprentice: 1,
  journeyman: 2,
  master: 3,
  admin: 999,
};

export default function VipTechnologiesLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const { user, role, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-black">
        <div className="w-10 h-10 rounded-full border-2 border-[#D4AF37] border-t-transparent animate-spin" />
      </div>
    );
  }

  // Hub sayfası herkesi /breathwork sayfasına yönlendirir
  if (pathname === '/vip-teknolojiler') {
    return <>{children}</>;
  }

  const requiredRole: 'apprentice' | 'journeyman' | 'master' = pathname?.startsWith(
    '/vip-teknolojiler/organ-sesleri'
  )
    ? 'apprentice'
    : pathname?.startsWith('/vip-teknolojiler/tummo') ||
      pathname?.startsWith('/vip-teknolojiler/mikrokozmik')
    ? 'journeyman'
    : 'master';

  const userLevel = ROLE_LEVELS[role] ?? 0;
  const reqLevel = ROLE_LEVELS[requiredRole] ?? 3;

  if (user && userLevel >= reqLevel) {
    return <>{children}</>;
  }

  const tierLabel =
    requiredRole === 'apprentice'
      ? 'Çırak Seviyesi (1. Derece)'
      : requiredRole === 'journeyman'
      ? 'Kalfa Seviyesi (2. Derece)'
      : 'Usta Seviyesi (3. Derece)';

  return (
    <div className="min-h-screen pt-28 pb-20 px-6 flex items-center justify-center relative">
      <div className="fixed inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-[#110022] via-black to-black -z-50" />
      <div className="max-w-lg w-full bg-black/85 backdrop-blur-2xl border border-[#D4AF37]/35 rounded-3xl p-8 text-center shadow-[0_0_60px_rgba(212,175,55,0.12)]">
        <div className="w-16 h-16 rounded-2xl bg-[#D4AF37]/15 border border-[#D4AF37]/40 flex items-center justify-center text-[#D4AF37] mx-auto mb-5">
          {user ? <Shield size={32} /> : <Lock size={30} />}
        </div>
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#D4AF37]/15 border border-[#D4AF37]/30 text-[#D4AF37] text-xs font-bold uppercase tracking-wider mb-3">
          <Sparkles size={12} />
          <span>{tierLabel}</span>
        </span>
        <h1 className="text-2xl font-extrabold text-white mb-3">
          {!user ? 'Giriş Gerekiyor' : `${tierLabel} Mührü Gerekiyor`}
        </h1>
        <p className="text-sm text-white/65 leading-relaxed mb-7">
          {!user
            ? 'Bu ileri nefes ve içsel simya laboratuvarına erişmek için lütfen hesabınıza giriş yapın.'
            : `Bu interaktif simya laboratuvarı ${tierLabel} ve üzeri inisiyelere açıktır.`}
        </p>
        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <Link
            href="/breathwork"
            className="px-5 py-3 rounded-xl bg-white/10 hover:bg-white/15 text-white font-semibold text-sm inline-flex items-center justify-center gap-2 transition-all"
          >
            <ArrowLeft size={16} />
            <span>Nefes Çalışmalarına Dön</span>
          </Link>
          {!user ? (
            <Link
              href="/auth/login?redirect=/breathwork"
              className="px-6 py-3 rounded-xl bg-gradient-to-r from-[#D4AF37] to-[#B8860B] text-black font-bold text-sm hover:brightness-110 transition-all"
            >
              Giriş Yap
            </Link>
          ) : (
            <Link
              href="/membership"
              className="px-6 py-3 rounded-xl bg-gradient-to-r from-[#D4AF37] to-[#B8860B] text-black font-bold text-sm hover:brightness-110 transition-all"
            >
              Seviyeleri İncele
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}

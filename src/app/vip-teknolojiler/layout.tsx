"use client";

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Lock, Shield, Sparkles, ArrowLeft } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';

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

  const isHubOrTummo =
    pathname === '/vip-teknolojiler' || pathname?.startsWith('/vip-teknolojiler/tummo');

  const isMasterOrAdmin = role === 'master' || role === 'admin';
  const isJourneymanOrAbove = isMasterOrAdmin || role === 'journeyman';

  const hasAccess = isHubOrTummo ? isJourneymanOrAbove : isMasterOrAdmin;

  if (hasAccess) {
    return <>{children}</>;
  }

  return (
    <div className="min-h-screen pt-28 pb-20 px-6 flex items-center justify-center relative">
      <div className="fixed inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-[#110022] via-black to-black -z-50" />
      <div className="max-w-lg w-full bg-black/85 backdrop-blur-2xl border border-[#D4AF37]/35 rounded-3xl p-8 text-center shadow-[0_0_60px_rgba(212,175,55,0.12)]">
        <div className="w-16 h-16 rounded-2xl bg-[#D4AF37]/15 border border-[#D4AF37]/40 flex items-center justify-center text-[#D4AF37] mx-auto mb-5">
          {user ? <Shield size={32} /> : <Lock size={30} />}
        </div>
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#D4AF37]/15 border border-[#D4AF37]/30 text-[#D4AF37] text-xs font-bold uppercase tracking-wider mb-3">
          <Sparkles size={12} />
          <span>{isHubOrTummo ? 'Kalfa & Usta Seviyesi' : 'Usta Seviyesi (3. Derece)'}</span>
        </span>
        <h1 className="text-2xl font-extrabold text-white mb-3">
          {!user
            ? 'Kadim Uygulamalar Giriş Gerektirir'
            : isHubOrTummo
            ? 'Kalfa veya Usta Derecesi Gerekiyor'
            : 'Ustalık Mührü (3. Derece) Gerekiyor'}
        </h1>
        <p className="text-sm text-white/65 leading-relaxed mb-7">
          {!user
            ? 'İçsel Simya Laboratuvarına erişmek için lütfen hesabınıza giriş yapın.'
            : isHubOrTummo
            ? 'Tummo (İçsel Ateş) laboratuvarı Kalfa (2. Derece) ve Usta (3. Derece) üyelerine; diğer 5 ileri simya uygulaması ise Usta Seviyesi üyelerine açıktır.'
            : 'Kalfa derecesiyle Tummo (İçsel Ateş) laboratuvarını kullanabilirsiniz. Mikrokozmik Yörünge, Kemik İliği Nefesi, Silva Teta Ekranı, Merkaba Uyanışı ve Kimatik Zikir laboratuvarları Usta Seviyesi (3. Derece) üyelerine özeldir.'}
        </p>
        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          {!user ? (
            <Link
              href="/auth/login?redirect=/vip-teknolojiler"
              className="px-6 py-3 rounded-xl bg-gradient-to-r from-[#D4AF37] to-[#B8860B] text-black font-bold text-sm hover:brightness-110 transition-all"
            >
              Giriş Yap
            </Link>
          ) : (
            <>
              {role === 'journeyman' && !isHubOrTummo && (
                <Link
                  href="/vip-teknolojiler"
                  className="px-5 py-3 rounded-xl bg-white/10 hover:bg-white/15 text-white font-semibold text-sm inline-flex items-center justify-center gap-2 transition-all"
                >
                  <ArrowLeft size={16} />
                  <span>Kadim Uygulamalara Dön</span>
                </Link>
              )}
              <Link
                href="/membership"
                className="px-6 py-3 rounded-xl bg-gradient-to-r from-[#D4AF37] to-[#B8860B] text-black font-bold text-sm hover:brightness-110 transition-all"
              >
                Seviyeleri İncele
              </Link>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

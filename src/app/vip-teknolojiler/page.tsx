"use client";

import React from 'react';
import { useRouter } from 'next/navigation';
import { Shield, Sparkles, Lock, Droplet, Flame, Brain, Hexagon, Fingerprint, Activity, ArrowLeft } from 'lucide-react';
import Link from 'next/link';
import { useContent } from '@/lib/useContent';
import { useAuth } from '@/context/AuthContext';

// VIP modül listesi DB'den gelir (/api/content/vip-technologies).
// icon ALANI lucide ikon ADIdır → aşağıdaki harita ile component'e çevrilir.
const ICON_MAP: Record<string, any> = { Activity, Droplet, Flame, Brain, Hexagon, Fingerprint };

export default function VIPHubPage() {
  const router = useRouter();
  const { role } = useAuth();
  const isMasterOrAdmin = role === 'master' || role === 'admin';
  const { data: vipData } = useContent<any[]>('/api/content/vip-technologies');
  const VIP_MODULES = vipData ?? [];

  return (
    <div className="min-h-screen pt-24 pb-24 px-6 relative bg-transparent selection:bg-[#D4AF37] selection:text-black">
      {/* Deep premium background */}
      <div className="fixed inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-[#110022] via-black to-black -z-60" />
      
      <div className="max-w-6xl mx-auto relative">
        <button onClick={() => router.push('/')} className="mb-12 flex items-center text-white/50 hover:text-[#D4AF37] transition-colors cursor-pointer">
          <ArrowLeft size={20} className="mr-2" /> Ana Sayfaya Dön
        </button>

        {/* Header */}
        <div className="flex flex-col items-center justify-center text-center mb-16 animate-in fade-in slide-in-from-bottom-8 duration-1000">
          <div className="w-24 h-24 rounded-full bg-[#D4AF37]/10 border-2 border-[#D4AF37]/40 flex items-center justify-center text-[#D4AF37] shadow-[0_0_50px_rgba(212,175,55,0.2)] mb-6 relative">
            <Shield size={48} />
            <div className="absolute inset-0 bg-[#D4AF37] blur-3xl opacity-20 rounded-full animate-pulse" />
          </div>
          <h1 className="text-4xl md:text-5xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-[#D4AF37] via-yellow-200 to-[#D4AF37] py-4 mb-4 tracking-wider uppercase leading-normal">
            Kadim Uygulamalar
          </h1>
          <p className="text-lg text-white/60 max-w-2xl mx-auto leading-relaxed">
            İleri derece inisiyelerin nefes, biyo-enerji, kutsal geometri ve zihinsel frekans yönlendirme pratiklerini deneyimlediği İçsel Simya Laboratuvarı.
          </p>
        </div>

        {/* Modules Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {VIP_MODULES.map((mod, i) => {
            const isKalfaUnlocked = mod.id === 'tummo' && role === 'journeyman';
            const isUnlocked = mod.status === 'ACTIVE' && (isMasterOrAdmin || isKalfaUnlocked);

            return (
              <Link 
                href={isUnlocked ? mod.path : '/membership'}
                key={mod.id} 
                className={`relative group overflow-hidden rounded-3xl p-[1px] transition-all duration-500 ${
                  isUnlocked
                    ? 'hover:scale-105 shadow-2xl hover:shadow-[#D4AF37]/20'
                    : 'opacity-75 hover:opacity-95'
                }`}
                style={{ animationDelay: `${i * 100}ms` }}
              >
                {isUnlocked && (
                  <div className="absolute inset-0 bg-gradient-to-br from-[#D4AF37] via-black to-[#D4AF37] opacity-50 group-hover:opacity-100 transition-opacity duration-500" />
                )}
                
                <div className={`relative h-full bg-black/90 backdrop-blur-xl rounded-3xl p-8 border ${mod.borderColor || 'border-white/10'} flex flex-col justify-between`}>
                  <div>
                    <div className="flex items-start justify-between gap-2 mb-6">
                      <div className={`w-16 h-16 rounded-2xl bg-gradient-to-br ${mod.color} flex items-center justify-center shadow-inner`}>
                        <div className={mod.textColor}>
                          {ICON_MAP[mod.icon] ? React.createElement(ICON_MAP[mod.icon], { size: 32 }) : null}
                        </div>
                      </div>
                      <span
                        className={`text-[10px] font-extrabold uppercase tracking-wider px-2.5 py-1 rounded-full border ${
                          mod.id === 'tummo'
                            ? 'bg-orange-500/15 border-orange-500/40 text-orange-300'
                            : 'bg-purple-500/15 border-purple-500/35 text-purple-300'
                        }`}
                      >
                        {mod.id === 'tummo' ? 'Kalfa & Usta' : 'Usta Seviyesi'}
                      </span>
                    </div>
                    <h3 className={`text-2xl font-bold mb-3 ${isUnlocked ? 'text-white' : 'text-white/70'}`}>
                      {mod.title}
                    </h3>
                    <p className="text-sm text-white/55 leading-relaxed mb-8">
                      {mod.desc || mod.description}
                    </p>
                  </div>

                  <div className="flex items-center justify-between border-t border-white/10 pt-4 mt-auto">
                    {isUnlocked ? (
                      <span className="flex items-center text-sm font-bold text-[#D4AF37] group-hover:translate-x-2 transition-transform">
                        Laboratuvara Gir <Sparkles size={16} className="ml-2" />
                      </span>
                    ) : (
                      <span className="flex items-center text-xs font-bold text-amber-300/90">
                        <Lock size={14} className="mr-2" /> Usta Seviyesi (3. Derece) Gerekiyor
                      </span>
                    )}
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      </div>
    </div>
  );
}

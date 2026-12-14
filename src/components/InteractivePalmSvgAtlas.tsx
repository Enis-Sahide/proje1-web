"use client";

import React, { useState } from 'react';
import { PALM_ATLAS_FEATURES, PalmAtlasFeature } from '@/features/astrology/engine/TemperamentPalmistryEngine';
import { Hand, Sparkles } from 'lucide-react';

interface InteractivePalmSvgAtlasProps {
  highlightedMountId?: string;
  compact?: boolean;
}

const PALM_SILHOUETTE_PATH =
  'M 94 374 C 66 364, 46 334, 38 296 C 32 268, 22 246, 18 224 C 15 206, 28 196, 42 206 C 54 215, 62 230, 68 240 ' +
  'L 72 102 C 72 86, 94 86, 96 102 L 104 166 ' +
  'L 116 72 C 118 56, 142 56, 144 72 L 146 162 ' +
  'L 162 84 C 164 68, 186 70, 186 86 L 184 170 ' +
  'L 204 114 C 208 100, 226 104, 224 120 L 220 212 ' +
  'C 234 252, 238 308, 216 352 C 202 374, 180 384, 152 384 C 126 384, 108 380, 94 374 Z';

export default function InteractivePalmSvgAtlas({
  highlightedMountId,
  compact = false,
}: InteractivePalmSvgAtlasProps) {
  const [selectedId, setSelectedId] = useState<string>(highlightedMountId || 'jupiter');

  const activeFeature: PalmAtlasFeature =
    PALM_ATLAS_FEATURES.find((f) => f.id === selectedId) || PALM_ATLAS_FEATURES[0];

  const mounts = PALM_ATLAS_FEATURES.filter((f) => f.kind === 'mount');
  const lines = PALM_ATLAS_FEATURES.filter((f) => f.kind === 'line');

  return (
    <div className="rounded-3xl bg-black/55 border border-[#D4AF37]/30 p-5 md:p-7 backdrop-blur-xl shadow-[0_0_35px_rgba(212,175,55,0.08)]">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
        <div>
          <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-widest text-[#D4AF37]">
            <Hand size={14} /> İlm-i Kef • İnteraktif Avuç & Gezegen Tepeleri Atlası
          </span>
          <h3 className="text-lg md:text-xl font-bold text-white mt-1">
            7 Gezegen Tepesi & 5 Kadim Hat
          </h3>
        </div>
        <span className="text-xs text-white/50 bg-white/5 border border-white/10 px-3 py-1.5 rounded-full">
          Harita üzerindeki tepelere veya çizgilere dokunun
        </span>
      </div>

      <div className={`grid grid-cols-1 ${compact ? 'lg:grid-cols-12' : 'lg:grid-cols-12'} gap-6 items-center`}>
        {/* Vector Gold-Mystic SVG Palm */}
        <div className="lg:col-span-5 flex flex-col items-center">
          <div className="relative w-full max-w-[300px] aspect-[300/410] rounded-2xl bg-gradient-to-b from-[#161105] via-[#0b0904] to-black border border-[#D4AF37]/25 p-2 shadow-inner">
            <svg viewBox="0 0 265 400" className="w-full h-full select-none">
              <defs>
                <radialGradient id="palmGlow" cx="50%" cy="55%" r="55%">
                  <stop offset="0%" stopColor="#D4AF37" stopOpacity="0.16" />
                  <stop offset="100%" stopColor="#000000" stopOpacity="0" />
                </radialGradient>
              </defs>

              <circle cx="145" cy="245" r="125" fill="url(#palmGlow)" />

              {/* Outer Sacred Geometry Ring */}
              <circle
                cx="145"
                cy="245"
                r="118"
                fill="none"
                stroke="rgba(212,175,55,0.14)"
                strokeDasharray="3 5"
              />

              {/* Anatomical Hand Silhouette */}
              <path
                d={PALM_SILHOUETTE_PATH}
                fill="rgba(212, 175, 55, 0.04)"
                stroke="rgba(212, 175, 55, 0.55)"
                strokeWidth="2"
                strokeLinejoin="round"
              />

              {/* Subtle Finger Joint Creases */}
              <line x1="77" y1="134" x2="97" y2="134" stroke="rgba(212,175,55,0.22)" strokeWidth="1" />
              <line x1="119" y1="116" x2="143" y2="116" stroke="rgba(212,175,55,0.22)" strokeWidth="1" />
              <line x1="163" y1="124" x2="185" y2="125" stroke="rgba(212,175,55,0.22)" strokeWidth="1" />
              <line x1="203" y1="154" x2="221" y2="157" stroke="rgba(212,175,55,0.22)" strokeWidth="1" />

              {/* 5 Major Palm Lines */}
              {lines.map((ln) => {
                const isActive = selectedId === ln.id;
                return (
                  <g
                    key={ln.id}
                    onClick={() => setSelectedId(ln.id)}
                    className="cursor-pointer"
                  >
                    <path
                      d={ln.svgPath}
                      fill="none"
                      stroke="transparent"
                      strokeWidth="14"
                    />
                    <path
                      d={ln.svgPath}
                      fill="none"
                      stroke={isActive ? '#FDE047' : 'rgba(212,175,55,0.52)'}
                      strokeWidth={isActive ? '3.6' : '2'}
                      strokeLinecap="round"
                      strokeDasharray={ln.id === 'fate_line' || ln.id === 'sun_line' ? '4 2.5' : undefined}
                    />
                  </g>
                );
              })}

              {/* 7 Planetary Mounts */}
              {mounts.map((m) => {
                const isActive = selectedId === m.id;
                const isUserPrimary = highlightedMountId === m.id;
                return (
                  <g
                    key={m.id}
                    onClick={() => setSelectedId(m.id)}
                    className="cursor-pointer"
                  >
                    <circle
                      cx={m.cx}
                      cy={m.cy}
                      r={m.r}
                      fill={
                        isActive
                          ? 'rgba(212, 175, 55, 0.34)'
                          : isUserPrimary
                          ? 'rgba(212, 175, 55, 0.18)'
                          : 'rgba(212, 175, 55, 0.08)'
                      }
                      stroke={isActive ? '#FDE047' : 'rgba(212, 175, 55, 0.45)'}
                      strokeWidth={isActive ? '2.2' : '1.2'}
                    />
                    <text
                      x={m.cx}
                      y={(m.cy || 0) + 5}
                      textAnchor="middle"
                      fill={isActive ? '#FEF08A' : '#D4AF37'}
                      fontSize="14"
                      fontWeight="bold"
                    >
                      {m.symbol}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>
        </div>

        {/* Active Mount / Line Detail & Selector Pills */}
        <div className="lg:col-span-7 flex flex-col justify-between space-y-4">
          {/* Quick Selector Pills */}
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider text-white/45 mb-2">
              Gezegen Tepeleri (Cibâl-i Seb’a)
            </p>
            <div className="flex flex-wrap gap-1.5 mb-3">
              {mounts.map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setSelectedId(m.id)}
                  className={`px-2.5 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer border ${
                    selectedId === m.id
                      ? 'bg-[#D4AF37] text-black border-[#D4AF37] shadow-md'
                      : 'bg-white/5 text-white/75 border-white/10 hover:border-[#D4AF37]/40'
                  }`}
                >
                  {m.symbol} {m.title.split(' ')[0]}
                </button>
              ))}
            </div>

            <p className="text-[11px] font-bold uppercase tracking-wider text-white/45 mb-2">
              5 Ana Avuç Hattı (Hutût-ı Hamse)
            </p>
            <div className="flex flex-wrap gap-1.5">
              {lines.map((ln) => (
                <button
                  key={ln.id}
                  type="button"
                  onClick={() => setSelectedId(ln.id)}
                  className={`px-2.5 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer border ${
                    selectedId === ln.id
                      ? 'bg-amber-300 text-black border-amber-300 shadow-md'
                      : 'bg-white/5 text-white/75 border-white/10 hover:border-[#D4AF37]/40'
                  }`}
                >
                  {ln.symbol} {ln.title.split('(')[0].trim()}
                </button>
              ))}
            </div>
          </div>

          {/* Explanation Card */}
          <div className="rounded-2xl bg-gradient-to-br from-[#1b1507] to-black/90 border border-[#D4AF37]/35 p-5 space-y-3">
            <div className="flex items-start justify-between gap-2">
              <div>
                <span className="text-[11px] uppercase tracking-wider text-[#D4AF37] font-bold">
                  {activeFeature.arabicClassicName}
                </span>
                <h4 className="text-lg font-extrabold text-white mt-0.5 flex items-center gap-2">
                  <span>{activeFeature.symbol}</span>
                  <span>{activeFeature.title}</span>
                </h4>
              </div>
              <span className="text-xs font-semibold px-2.5 py-1 rounded-lg bg-[#D4AF37]/15 text-[#D4AF37] border border-[#D4AF37]/30 shrink-0">
                {activeFeature.planetOrRuler}
              </span>
            </div>

            <p className="text-sm text-white/85 leading-relaxed">{activeFeature.summary}</p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
              <div className="rounded-xl bg-emerald-500/10 border border-emerald-500/25 p-3">
                <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-300 flex items-center gap-1 mb-1">
                  <Sparkles size={12} /> Dengeli & Berrak Tezahür
                </span>
                <p className="text-xs text-white/80 leading-relaxed">{activeFeature.balancedTrait}</p>
              </div>
              <div className="rounded-xl bg-amber-500/10 border border-amber-500/25 p-3">
                <span className="text-[11px] font-bold uppercase tracking-wider text-amber-300 block mb-1">
                  ⚖️ Aşırılık veya Zayıflık İkazı
                </span>
                <p className="text-xs text-white/80 leading-relaxed">{activeFeature.excessOrWeakTrait}</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

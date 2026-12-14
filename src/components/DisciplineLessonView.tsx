"use client";

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowLeft, ChevronDown, ChevronUp, Lock, Sparkles, HelpCircle } from 'lucide-react';
import { useContent } from '@/lib/useContent';
import { useAuth } from '@/context/AuthContext';
import LessonAudioPlayer, { buildLessonSpeechText, buildLessonsPlaylist } from '@/components/LessonAudioPlayer';

interface TierIntro {
  title: string;
  description: string;
}

interface DisciplineLessonViewProps {
  discipline: string;
  accessPrefix: string;
  pageTitle: string;
  pageSubtitle: string;
  bgFromHex: string;
  bgViaHex: string;
  loadingLabel: string;
  icon: React.ReactNode;
  visualAtlas?: React.ReactNode;
  intros: {
    cirak: TierIntro;
    kalfa: TierIntro;
    ustat: TierIntro;
  };
}

const renderInline = (text: string) => {
  const parts = text.split(/(\*\*.*?\*\*|\*.*?\*)/g);
  return parts.map((part, idx) => {
    if (part.startsWith('**') && part.endsWith('**')) {
      return (
        <strong key={idx} className="text-mystic-primary font-bold">
          {part.slice(2, -2)}
        </strong>
      );
    }
    if (part.startsWith('*') && part.endsWith('*')) {
      return (
        <em key={idx} className="text-amber-100/80 italic">
          {part.slice(1, -1)}
        </em>
      );
    }
    return <React.Fragment key={idx}>{part}</React.Fragment>;
  });
};

const formatRichText = (text: string) => {
  if (!text) return null;
  const lines = text.split('\n');
  const elements: React.ReactNode[] = [];

  let bqLines: string[] = [];
  let bqType: 'note' | 'tip' | 'important' | 'warning' | 'default' = 'default';

  const flushBq = (keyIdx: number) => {
    if (bqLines.length === 0) return;
    const joined = bqLines.join('\n');
    bqLines = [];
    const meta =
      bqType === 'note'
        ? { cls: 'border-blue-500 bg-blue-500/5', label: '📝 Not' }
        : bqType === 'tip'
        ? { cls: 'border-emerald-500 bg-emerald-500/5', label: '💡 İpucu' }
        : bqType === 'important'
        ? { cls: 'border-amber-400 bg-amber-500/5', label: '⭐ Önemli' }
        : bqType === 'warning'
        ? { cls: 'border-red-500 bg-red-500/5', label: '⚠️ Dikkat' }
        : { cls: 'border-mystic-primary bg-mystic-surface/40', label: '' };

    elements.push(
      <div key={`bq-${keyIdx}`} className={`p-4 my-3 rounded-r-xl border-l-4 border-y border-r border-white/5 ${meta.cls}`}>
        {meta.label && <span className="block text-xs font-extrabold uppercase tracking-wider mb-1 text-white">{meta.label}</span>}
        <p className="text-sm text-mystic-text-muted leading-relaxed whitespace-pre-line">{renderInline(joined)}</p>
      </div>
    );
    bqType = 'default';
  };

  lines.forEach((rawLine, idx) => {
    const trimmed = rawLine.trim();
    if (trimmed.startsWith('>')) {
      const inner = trimmed.slice(1).trim();
      if (/^\[!note\]/i.test(inner)) {
        bqType = 'note';
        return;
      }
      if (/^\[!tip\]/i.test(inner)) {
        bqType = 'tip';
        return;
      }
      if (/^\[!important\]/i.test(inner)) {
        bqType = 'important';
        return;
      }
      if (/^\[!warning\]/i.test(inner)) {
        bqType = 'warning';
        return;
      }
      bqLines.push(inner);
      return;
    }

    flushBq(idx);
    if (!trimmed) {
      elements.push(<div key={`sp-${idx}`} className="h-2" />);
    } else if (trimmed.startsWith('- ')) {
      elements.push(
        <div key={`li-${idx}`} className="flex items-start gap-2 text-sm text-mystic-text-muted leading-relaxed pl-2 my-1">
          <span className="text-mystic-primary mt-0.5">•</span>
          <span>{renderInline(trimmed.slice(2))}</span>
        </div>
      );
    } else {
      elements.push(
        <p key={`p-${idx}`} className="text-sm text-mystic-text-muted leading-relaxed my-1.5">
          {renderInline(trimmed)}
        </p>
      );
    }
  });
  flushBq(lines.length);

  return elements;
};

const LessonAccordion = ({
  lesson,
  isExpanded,
  onToggle,
}: {
  lesson: any;
  isExpanded: boolean;
  onToggle: () => void;
}) => {
  const [openSub, setOpenSub] = useState<number | null>(0);
  if (!lesson) return null;

  return (
    <div className="mb-4 rounded-2xl bg-mystic-surface/70 border border-mystic-primary/25 overflow-hidden shadow-lg transition-all">
      <button
        type="button"
        onClick={onToggle}
        className="w-full px-5 sm:px-6 py-4 sm:py-5 flex items-center justify-between text-left hover:bg-white/[0.03] transition-colors cursor-pointer"
      >
        <span className="text-base sm:text-lg font-bold text-white pr-4">{lesson.title}</span>
        {isExpanded ? (
          <ChevronUp className="text-mystic-primary shrink-0" size={22} />
        ) : (
          <ChevronDown className="text-mystic-primary shrink-0" size={22} />
        )}
      </button>

      {isExpanded && (
        <div className="px-5 sm:px-6 pb-6 pt-3 border-t border-white/10">
          <LessonAudioPlayer
            text={buildLessonSpeechText(lesson)}
            label="Bu Dersi Sesli Dinle"
            className="mb-4"
          />
          {lesson.content && <div className="mb-4">{formatRichText(lesson.content)}</div>}

          {Array.isArray(lesson.items) && lesson.items.length > 0 && (
            <div className="space-y-3 mt-4">
              {lesson.items.map((item: { title: string; content: string }, idx: number) => {
                const subOpen = openSub === idx;
                return (
                  <div key={idx} className="rounded-xl bg-black/40 border border-white/10 overflow-hidden">
                    <button
                      type="button"
                      onClick={() => setOpenSub(subOpen ? null : idx)}
                      className="w-full px-4 py-3.5 flex items-center justify-between text-left hover:bg-white/[0.03] transition-colors cursor-pointer"
                    >
                      <span className="text-sm font-bold text-amber-200 pr-3">{item.title}</span>
                      {subOpen ? (
                        <ChevronUp className="text-mystic-text-muted shrink-0" size={18} />
                      ) : (
                        <ChevronDown className="text-mystic-text-muted shrink-0" size={18} />
                      )}
                    </button>
                    {subOpen && (
                      <div className="px-4 pb-4 pt-1 border-t border-white/5">
                        {formatRichText(item.content)}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default function DisciplineLessonView({
  discipline,
  accessPrefix,
  pageTitle,
  pageSubtitle,
  bgFromHex,
  bgViaHex,
  loadingLabel,
  icon,
  visualAtlas,
  intros,
}: DisciplineLessonViewProps) {
  const router = useRouter();
  const { role, hasAccess } = useAuth();
  const isAdmin = role === 'admin';

  const [activeTab, setActiveTab] = useState<'cirak' | 'kalfa' | 'ustat'>('cirak');
  const [expandedKey, setExpandedKey] = useState<string | null>(null);

  const { data: lessonsData, loading, error } = useContent<Record<string, any>>(
    `/api/content/lessons?discipline=${encodeURIComponent(discipline)}`
  );

  const allKeys = Object.keys(lessonsData ?? {}).sort();
  const cirakKeys = allKeys.filter((k) => k.startsWith('1_') || k.startsWith('ciraklik'));
  const kalfaKeys = allKeys.filter((k) => k.startsWith('2_') || k.startsWith('kalfalik'));
  const ustatKeys = allKeys.filter((k) => k.startsWith('3_') || k.includes('ustat') || k.includes('master'));

  const isKalfaUnlocked = hasAccess(`${accessPrefix}_2`) || isAdmin;
  const isUstatUnlocked = hasAccess(`${accessPrefix}_3`) || isAdmin;

  const handleTabPress = (tab: 'cirak' | 'kalfa' | 'ustat') => {
    if (tab === 'kalfa' && !isKalfaUnlocked) return;
    if (tab === 'ustat' && !isUstatUnlocked) return;
    setActiveTab(tab);
    setExpandedKey(null);
  };

  const activeKeys = activeTab === 'cirak' ? cirakKeys : activeTab === 'kalfa' ? kalfaKeys : ustatKeys;
  const activeIntro = intros[activeTab];

  return (
    <div className="min-h-screen pt-24 px-4 pb-16 relative flex flex-col items-center select-none bg-transparent">
      <div
        className="fixed inset-0 -z-50"
        style={{
          background: `radial-gradient(ellipse at top, ${bgFromHex}, ${bgViaHex}, #000000)`,
        }}
      />

      <div className="max-w-4xl w-full">
        {/* Header */}
        <div className="mb-8 flex items-center">
          <button
            type="button"
            onClick={() => router.push('/kadim-dersler')}
            className="mr-4 p-2 rounded-full hover:bg-mystic-surface-light transition-colors text-white/70 hover:text-white cursor-pointer"
          >
            <ArrowLeft size={24} />
          </button>
          <div>
            <h1 className="text-3xl md:text-4xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-mystic-primary via-yellow-200 to-mystic-primary tracking-wide">
              {pageTitle}
            </h1>
            <p className="text-mystic-text-muted mt-1 text-sm md:text-base italic">{pageSubtitle}</p>
          </div>
        </div>

        {/* 3 Derece Sekmeleri */}
        <div className="flex bg-black/40 border border-white/10 rounded-2xl p-1 mb-8">
          <button
            type="button"
            onClick={() => handleTabPress('cirak')}
            className={`flex-1 py-3 text-center text-sm font-bold rounded-xl transition-all cursor-pointer ${
              activeTab === 'cirak'
                ? 'bg-mystic-primary text-black shadow-md'
                : 'text-mystic-text-muted hover:text-white'
            }`}
          >
            1. Derece
          </button>

          <button
            type="button"
            onClick={() => handleTabPress('kalfa')}
            className={`flex-1 py-3 text-center text-sm font-bold rounded-xl transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
              activeTab === 'kalfa'
                ? 'bg-mystic-primary text-black shadow-md'
                : 'text-mystic-text-muted hover:text-white'
            } ${!isKalfaUnlocked && 'opacity-60 cursor-not-allowed'}`}
          >
            {!isKalfaUnlocked && <Lock size={14} className="text-mystic-primary" />}
            2. Derece
          </button>

          <button
            type="button"
            onClick={() => handleTabPress('ustat')}
            className={`flex-1 py-3 text-center text-sm font-bold rounded-xl transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
              activeTab === 'ustat'
                ? 'bg-mystic-primary text-black shadow-md'
                : 'text-mystic-text-muted hover:text-white'
            } ${!isUstatUnlocked && 'opacity-60 cursor-not-allowed'}`}
          >
            {!isUstatUnlocked && <Lock size={14} className="text-mystic-primary" />}
            3. Derece
          </button>
        </div>

        {loading ? (
          <div className="text-center py-20">
            <div className="inline-block animate-pulse mb-4">{icon}</div>
            <p className="text-mystic-text-muted">{loadingLabel}</p>
          </div>
        ) : error ? (
          <div className="text-center py-20 bg-mystic-surface/30 rounded-2xl border border-red-500/20">
            <HelpCircle className="text-red-500 mx-auto mb-4" size={48} />
            <p className="text-red-400">İçerik yüklenirken bir hata oluştu: {error}</p>
          </div>
        ) : (
          <div className="animate-in fade-in duration-500">
            <div className="mb-8 p-6 md:p-8 bg-mystic-surface/40 border border-mystic-primary/20 rounded-3xl backdrop-blur-md shadow-lg flex flex-col items-center text-center">
              <div className="mb-4">{activeTab === 'cirak' ? icon : <Sparkles className="text-mystic-primary" size={38} />}</div>
              <h2 className="text-xl md:text-2xl font-bold text-mystic-text mb-3">{activeIntro.title}</h2>
              <p className="text-mystic-text-muted leading-relaxed text-sm md:text-base max-w-2xl">
                {activeIntro.description}
              </p>
              {activeKeys.length > 0 && (
                <LessonAudioPlayer
                  playlist={buildLessonsPlaylist(lessonsData, activeKeys)}
                  label={`${activeTab === 'cirak' ? '1.' : activeTab === 'kalfa' ? '2.' : '3.'} Derecenin Tamamını Sesli Dinle`}
                  className="mt-5 w-full max-w-2xl"
                />
              )}
            </div>

            {visualAtlas && <div className="mb-8">{visualAtlas}</div>}

            {activeKeys.length === 0 ? (
              <div className="p-8 bg-mystic-surface/30 border border-white/10 rounded-2xl text-center">
                <p className="text-mystic-text-muted text-sm md:text-base italic">
                  Bu derecenin ders içerikleri hazırlanmaktadır; yakında eklenecektir.
                </p>
              </div>
            ) : (
              activeKeys.map((key) => (
                <LessonAccordion
                  key={key}
                  lesson={lessonsData?.[key]}
                  isExpanded={expandedKey === key}
                  onToggle={() => setExpandedKey((prev) => (prev === key ? null : key))}
                />
              ))
            )}
          </div>
        )}
      </div>
    </div>
  );
}

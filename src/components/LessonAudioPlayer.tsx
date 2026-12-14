"use client";

import React, { useEffect, useId, useMemo, useRef, useState } from 'react';
import {
  Headphones,
  Loader2,
  Pause,
  Play,
  RotateCcw,
  RotateCw,
  SkipBack,
  SkipForward,
  Square,
  Volume2,
} from 'lucide-react';
import { apiFetch } from '@/lib/apiClient';

export interface AudioPlaylistItem {
  title: string;
  text: string;
}

export function buildLessonSpeechText(lesson: {
  title?: string;
  content?: string;
  items?: Array<{ title?: string; content?: string }>;
}): string {
  const parts: string[] = [];
  if (lesson?.title) parts.push(lesson.title);
  if (lesson?.content) parts.push(lesson.content);
  if (Array.isArray(lesson?.items)) {
    for (const item of lesson.items) {
      if (item?.title) parts.push(item.title);
      if (item?.content) parts.push(item.content);
    }
  }
  return parts.join('\n\n').trim();
}

export function buildLessonsPlaylist(
  lessonsData: Record<string, any> | null | undefined,
  keys: string[]
): AudioPlaylistItem[] {
  if (!lessonsData || !Array.isArray(keys)) return [];
  const items: AudioPlaylistItem[] = [];
  for (const key of keys) {
    const lesson = lessonsData[key];
    if (!lesson) continue;
    const text = buildLessonSpeechText(lesson);
    if (text.length >= 4) {
      items.push({
        title: lesson.title || key,
        text,
      });
    }
  }
  return items;
}

interface LessonAudioPlayerProps {
  text?: string;
  playlist?: AudioPlaylistItem[];
  label?: string;
  compact?: boolean;
  className?: string;
}

const SPEEDS = [0.85, 1, 1.15, 1.25];
const EVENT_NAME = '7layers-lesson-audio-start';

function formatClock(sec: number): string {
  if (!Number.isFinite(sec) || sec < 0) return '0:00';
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m}:${s < 10 ? '0' : ''}${s}`;
}

function cleanFallbackText(raw: string): string {
  return raw
    .replace(/!\[.*?\]\(.*?\)/g, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/>\s*\[!(NOTE|TIP|IMPORTANT|WARNING|CAUTION)\]/gi, '')
    .replace(/\*\*(.*?)\*\*/g, '$1')
    .replace(/\*(.*?)\*/g, '$1')
    .replace(/[>#*_`]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export default function LessonAudioPlayer({
  text = '',
  playlist,
  label = 'Dersi Sesli Dinle',
  compact = false,
  className = '',
}: LessonAudioPlayerProps) {
  const playerId = useId();
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const urlCacheRef = useRef<Record<string, string>>({});

  const tracks = useMemo<AudioPlaylistItem[]>(() => {
    if (Array.isArray(playlist) && playlist.length > 0) {
      return playlist.filter((item) => item?.text && item.text.trim().length >= 4);
    }
    if (text && text.trim().length >= 4) {
      return [{ title: '', text }];
    }
    return [];
  }, [playlist, text]);

  const tracksKey = useMemo(
    () => tracks.map((t) => `${t.title}:${t.text.length}:${t.text.slice(0, 32)}`).join('|'),
    [tracks]
  );

  const [trackIndex, setTrackIndex] = useState(0);
  const [voice, setVoice] = useState<'female' | 'male'>('female');
  const [speed, setSpeed] = useState<number>(1);
  const [status, setStatus] = useState<'idle' | 'loading' | 'playing' | 'paused'>('idle');
  const [usingFallback, setUsingFallback] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const tracksRef = useRef(tracks);
  const trackIndexRef = useRef(trackIndex);
  const voiceRef = useRef(voice);
  const speedRef = useRef(speed);
  tracksRef.current = tracks;
  trackIndexRef.current = trackIndex;
  voiceRef.current = voice;
  speedRef.current = speed;

  const stopAll = (resetIndex = false) => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
    }
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setUsingFallback(false);
    setCurrentTime(0);
    setDuration(0);
    if (resetIndex) setTrackIndex(0);
    setStatus('idle');
  };

  // Derece sekmesi değiştiğinde oynatıcıyı sıfırla
  useEffect(() => {
    urlCacheRef.current = {};
    stopAll(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tracksKey]);

  useEffect(() => {
    const onOtherStart = (e: Event) => {
      const detail = (e as CustomEvent<string>).detail;
      if (detail !== playerId) {
        if (audioRef.current && !audioRef.current.paused) {
          audioRef.current.pause();
          setStatus('paused');
        }
        if (usingFallback && typeof window !== 'undefined' && 'speechSynthesis' in window) {
          window.speechSynthesis.cancel();
          setUsingFallback(false);
          setStatus('idle');
        }
      }
    };
    window.addEventListener(EVENT_NAME, onOtherStart);
    return () => {
      window.removeEventListener(EVENT_NAME, onOtherStart);
    };
  }, [playerId, usingFallback]);

  useEffect(() => {
    return () => {
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current.src = '';
      }
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.playbackRate = speed;
    }
  }, [speed]);

  const prefetchTrack = (idx: number, targetVoice: 'female' | 'male') => {
    const item = tracksRef.current[idx];
    if (!item?.text) return;
    const cacheKey = `${targetVoice}:${idx}`;
    if (urlCacheRef.current[cacheKey]) return;
    apiFetch<{ success?: boolean; audioUrl?: string }>('/api/content/tts', {
      method: 'POST',
      body: JSON.stringify({ text: item.text, voice: targetVoice }),
    })
      .then((res) => {
        if (res?.audioUrl) {
          urlCacheRef.current[cacheKey] = res.audioUrl;
        }
      })
      .catch(() => {
        // Arka plan önbellekleme hatası sessizce yoksayılır
      });
  };

  const startBrowserFallback = (idx: number) => {
    const item = tracksRef.current[idx];
    if (!item || typeof window === 'undefined' || !('speechSynthesis' in window)) {
      setErrorMsg('Sesli oynatma bu tarayıcıda desteklenmiyor.');
      setStatus('idle');
      return;
    }
    window.speechSynthesis.cancel();
    const cleaned = cleanFallbackText(item.text);
    const utter = new SpeechSynthesisUtterance(cleaned);
    utter.lang = 'tr-TR';
    utter.rate = speedRef.current;
    const voices = window.speechSynthesis.getVoices();
    const trVoice = voices.find((v) => v.lang.toLowerCase().startsWith('tr'));
    if (trVoice) utter.voice = trVoice;
    utter.onend = () => {
      const nextIdx = idx + 1;
      if (nextIdx < tracksRef.current.length) {
        setTrackIndex(nextIdx);
        startBrowserFallback(nextIdx);
      } else {
        setUsingFallback(false);
        setTrackIndex(0);
        setStatus('idle');
      }
    };
    utter.onerror = () => {
      setUsingFallback(false);
      setStatus('idle');
    };
    setUsingFallback(true);
    setStatus('playing');
    window.speechSynthesis.speak(utter);
  };

  const playTrack = async (idx: number, targetVoice: 'female' | 'male') => {
    const item = tracksRef.current[idx];
    if (!item?.text?.trim()) return;
    setErrorMsg(null);
    setTrackIndex(idx);
    window.dispatchEvent(new CustomEvent(EVENT_NAME, { detail: playerId }));

    if (usingFallback && typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      setUsingFallback(false);
    }

    const ensureAudioElement = () => {
      if (!audioRef.current) {
        const audio = new Audio();
        audio.preload = 'metadata';
        audio.addEventListener('timeupdate', () => setCurrentTime(audio.currentTime || 0));
        audio.addEventListener('loadedmetadata', () => setDuration(audio.duration || 0));
        audio.addEventListener('ended', () => {
          const nextIdx = trackIndexRef.current + 1;
          if (nextIdx < tracksRef.current.length) {
            setCurrentTime(0);
            setDuration(0);
            void playTrack(nextIdx, voiceRef.current);
          } else {
            setStatus('idle');
            setCurrentTime(0);
            setTrackIndex(0);
          }
        });
        audio.addEventListener('error', () => {
          setErrorMsg('Ses dosyası oynatılamadı.');
          setStatus('idle');
        });
        audioRef.current = audio;
      }
      return audioRef.current;
    };

    const cacheKey = `${targetVoice}:${idx}`;
    let audioUrl = urlCacheRef.current[cacheKey];

    if (!audioUrl) {
      setStatus('loading');
      try {
        const res = await apiFetch<{ success?: boolean; audioUrl?: string }>('/api/content/tts', {
          method: 'POST',
          body: JSON.stringify({ text: item.text, voice: targetVoice }),
        });
        if (!res?.audioUrl) {
          throw new Error('Ses URL alınamadı');
        }
        audioUrl = res.audioUrl;
        urlCacheRef.current[cacheKey] = audioUrl;
      } catch {
        startBrowserFallback(idx);
        return;
      }
    }

    try {
      const audio = ensureAudioElement();
      const targetHref = new URL(audioUrl, window.location.origin).href;
      if (audio.src !== targetHref) {
        audio.src = audioUrl;
      }
      audio.currentTime = 0;
      audio.playbackRate = speedRef.current;
      await audio.play();
      setStatus('playing');

      // Sıradaki dersi arka planda hazırla (kesintisiz geçiş için)
      if (idx + 1 < tracksRef.current.length) {
        prefetchTrack(idx + 1, targetVoice);
      }
    } catch {
      startBrowserFallback(idx);
    }
  };

  const handleTogglePlay = async () => {
    if (status === 'loading') return;

    if (status === 'playing') {
      if (usingFallback && typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.pause();
        setStatus('paused');
      } else if (audioRef.current) {
        audioRef.current.pause();
        setStatus('paused');
      }
      return;
    }

    if (status === 'paused') {
      window.dispatchEvent(new CustomEvent(EVENT_NAME, { detail: playerId }));
      if (usingFallback && typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.resume();
        setStatus('playing');
      } else if (audioRef.current) {
        await audioRef.current.play();
        setStatus('playing');
      }
      return;
    }

    await playTrack(trackIndex, voice);
  };

  const handleSwitchVoice = async (nextVoice: 'female' | 'male') => {
    if (nextVoice === voice) return;
    setVoice(nextVoice);
    if (status === 'playing' || status === 'paused') {
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current.currentTime = 0;
      }
      setCurrentTime(0);
      await playTrack(trackIndex, nextVoice);
    }
  };

  const handleStepTrack = async (delta: number) => {
    const nextIdx = trackIndex + delta;
    if (nextIdx < 0 || nextIdx >= tracks.length) return;
    setCurrentTime(0);
    setDuration(0);
    if (status === 'playing' || status === 'paused' || status === 'loading') {
      await playTrack(nextIdx, voice);
    } else {
      setTrackIndex(nextIdx);
    }
  };

  const handleSeek = (deltaSec: number) => {
    if (!audioRef.current || !duration) return;
    const next = Math.max(0, Math.min(duration, audioRef.current.currentTime + deltaSec));
    audioRef.current.currentTime = next;
    setCurrentTime(next);
  };

  const handleScrub = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!audioRef.current) return;
    const next = Number(e.target.value);
    audioRef.current.currentTime = next;
    setCurrentTime(next);
  };

  const cycleSpeed = () => {
    const idx = SPEEDS.indexOf(speed);
    const next = SPEEDS[(idx + 1) % SPEEDS.length];
    setSpeed(next);
  };

  if (tracks.length === 0) return null;

  const isMultiTrack = tracks.length > 1;
  const activeTrack = tracks[trackIndex] || tracks[0];
  const isActive = status === 'playing' || status === 'paused';

  return (
    <div
      className={`rounded-2xl bg-black/45 border border-[#D4AF37]/30 text-left ${
        compact ? 'px-3.5 py-2.5' : 'px-4 py-3'
      } ${className}`}
      onClick={(e) => e.stopPropagation()}
    >
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleTogglePlay}
            disabled={status === 'loading'}
            className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-[#D4AF37] to-amber-500 hover:from-amber-300 hover:to-amber-400 text-black font-extrabold text-xs transition-all cursor-pointer disabled:opacity-60 shadow-[0_0_12px_rgba(212,175,55,0.22)]"
          >
            {status === 'loading' ? (
              <>
                <Loader2 size={14} className="animate-spin" />
                <span>Ses hazırlanıyor...</span>
              </>
            ) : status === 'playing' ? (
              <>
                <Pause size={14} />
                <span>Duraklat</span>
              </>
            ) : status === 'paused' ? (
              <>
                <Play size={14} />
                <span>Devam Et</span>
              </>
            ) : (
              <>
                <Headphones size={14} />
                <span>{label}</span>
              </>
            )}
          </button>

          {isActive && (
            <button
              type="button"
              onClick={() => stopAll(true)}
              className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-gray-300 hover:text-white transition-colors cursor-pointer"
              title="Durdur"
            >
              <Square size={12} />
            </button>
          )}
        </div>

        {/* Voice & Speed Controls */}
        <div className="flex items-center gap-1.5">
          <div className="inline-flex items-center rounded-lg bg-white/5 border border-white/10 p-0.5 text-[10.5px]">
            <button
              type="button"
              onClick={() => handleSwitchVoice('female')}
              className={`px-2 py-0.5 rounded-md font-bold transition-colors cursor-pointer ${
                voice === 'female' ? 'bg-[#D4AF37]/25 text-amber-200' : 'text-gray-400 hover:text-white'
              }`}
            >
              Kadın
            </button>
            <button
              type="button"
              onClick={() => handleSwitchVoice('male')}
              className={`px-2 py-0.5 rounded-md font-bold transition-colors cursor-pointer ${
                voice === 'male' ? 'bg-[#D4AF37]/25 text-amber-200' : 'text-gray-400 hover:text-white'
              }`}
            >
              Erkek
            </button>
          </div>

          <button
            type="button"
            onClick={cycleSpeed}
            className="px-2 py-1 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-[10.5px] font-bold text-amber-200 cursor-pointer"
            title="Okuma Hızı"
          >
            {speed}x
          </button>
        </div>
      </div>

      {/* Multi-Track Degree Chapter Bar */}
      {isMultiTrack && (
        <div className="mt-2.5 pt-2 border-t border-white/10 flex items-center justify-between gap-2">
          <div className="min-w-0 flex-1">
            <span className="text-[11px] text-amber-200/90 font-semibold truncate block">
              Bölüm {trackIndex + 1}/{tracks.length}
              {activeTrack?.title ? ` • ${activeTrack.title}` : ''}
            </span>
          </div>
          <div className="flex items-center gap-1 shrink-0">
            <button
              type="button"
              onClick={() => void handleStepTrack(-1)}
              disabled={trackIndex === 0 || status === 'loading'}
              className="p-1 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-amber-200 disabled:opacity-35 cursor-pointer disabled:cursor-not-allowed"
              title="Önceki Ders"
            >
              <SkipBack size={12} />
            </button>
            <button
              type="button"
              onClick={() => void handleStepTrack(1)}
              disabled={trackIndex >= tracks.length - 1 || status === 'loading'}
              className="p-1 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-amber-200 disabled:opacity-35 cursor-pointer disabled:cursor-not-allowed"
              title="Sonraki Ders"
            >
              <SkipForward size={12} />
            </button>
          </div>
        </div>
      )}

      {/* Progress & Seek Controls */}
      {isActive && !usingFallback && duration > 0 && (
        <div className="mt-2.5 pt-2.5 border-t border-white/10 flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => handleSeek(-15)}
            className="p-1 text-gray-400 hover:text-amber-300 transition-colors cursor-pointer"
            title="15 saniye geri"
          >
            <RotateCcw size={13} />
          </button>

          <span className="text-[10px] font-mono text-gray-400 w-9 text-right">
            {formatClock(currentTime)}
          </span>

          <input
            type="range"
            min={0}
            max={duration}
            step={0.5}
            value={Math.min(currentTime, duration)}
            onChange={handleScrub}
            className="flex-1 h-1 accent-[#D4AF37] cursor-pointer"
          />

          <span className="text-[10px] font-mono text-gray-400 w-9">
            {formatClock(duration)}
          </span>

          <button
            type="button"
            onClick={() => handleSeek(15)}
            className="p-1 text-gray-400 hover:text-amber-300 transition-colors cursor-pointer"
            title="15 saniye ileri"
          >
            <RotateCw size={13} />
          </button>
        </div>
      )}

      {isActive && usingFallback && (
        <div className="mt-2 flex items-center gap-1.5 text-[10px] text-amber-200/75">
          <Volume2 size={12} />
          <span>Cihaz Türkçe ses motoru ile okunuyor...</span>
        </div>
      )}

      {errorMsg && <p className="mt-2 text-[11px] text-rose-300">{errorMsg}</p>}
    </div>
  );
}

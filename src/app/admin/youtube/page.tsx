'use client';

import React, { useEffect, useState, useCallback } from 'react';
import { apiFetch } from '@/lib/apiClient';
import {
  Video,
  Play,
  Send,
  Download,
  Check,
  CheckCircle2,
  AlertCircle,
  RefreshCw,
  Clock,
  Settings,
  Sparkles,
  ExternalLink,
  Loader2,
  ChevronDown,
  ChevronUp,
  ShieldCheck,
  Link2,
  Volume2,
  Trash2,
} from 'lucide-react';

type ConceptId =
  | 'DAILY_SKY'
  | 'WEEKLY_RUNE'
  | 'WEEKLY_TAROT'
  | 'WEEKLY_HD'
  | 'WEEKLY_CALENDAR'
  | 'LUNATION_SPECIAL';

const CONCEPT_TABS: Array<{
  id: ConceptId;
  title: string;
  scheduleBadge: string;
}> = [
  { id: 'DAILY_SKY', title: '🌌 Günün Gökyüzü', scheduleBadge: 'Her Sabah' },
  { id: 'WEEKLY_RUNE', title: 'ᚱ 15° Güneş Runesi Geçişi', scheduleBadge: 'Geçişten 1 Akşam Önce' },
  { id: 'WEEKLY_TAROT', title: '🔮 10° Tarot Dekan Geçişi', scheduleBadge: 'Geçişten 1 Akşam Önce' },
  { id: 'WEEKLY_HD', title: '🧬 Human Design Kapı Geçişi', scheduleBadge: 'Geçişten 1 Akşam Önce' },
  { id: 'WEEKLY_CALENDAR', title: '🗓️ Haftalık Takvim', scheduleBadge: 'Pazar Akşamı' },
  { id: 'LUNATION_SPECIAL', title: '🌕 Yeniay / Dolunay Özel', scheduleBadge: '1 Gün Önceki Akşam' },
];

const CONCEPT_LABELS: Record<string, string> = {
  DAILY_SKY: '🌌 Günün Gökyüzü',
  WEEKLY_RUNE: 'ᚱ 15° Güneş Runesi Geçişi',
  WEEKLY_TAROT: '🔮 10° Tarot Dekan Geçişi',
  WEEKLY_HD: '🧬 Human Design Kapı Geçişi',
  WEEKLY_CALENDAR: '🗓️ Haftalık Takvim',
  LUNATION_SPECIAL: '🌕 Yeniay/Dolunay Özel',
};

interface MaskedYtSettings {
  isEnabled: boolean;
  scheduleTime: string;
  isConceptsEnabled: boolean;
  conceptScheduleTime: string;
  lunationConflictTime: string;
  enableWeeklyRune: boolean;
  enableWeeklyTarot: boolean;
  enableWeeklyHd: boolean;
  enableWeeklyCalendar: boolean;
  enableLunationSpecial: boolean;
  voiceGender: 'male' | 'female';
  privacyStatus: string;
  clientId: string;
  clientSecret: string;
  hasClientSecret: boolean;
  hasRefreshToken: boolean;
  usingEnvGoogleOAuth: boolean;
  hasOAuthCredentials: boolean;
  channelId: string;
  channelTitle: string;
  defaultTags: string;
  lastAutoPostDate: string | null;
}

interface YtPostLog {
  id: string;
  dateStr: string;
  conceptType?: string;
  triggerType: string;
  status: string;
  videoId: string | null;
  videoUrl: string | null;
  title: string;
  errorMessage: string | null;
  createdAt: string;
}

function getLocalTodayStr(): string {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function shiftDate(baseDateStr: string, deltaDays: number): string {
  const parts = baseDateStr.split('-').map(Number);
  const dt =
    parts.length === 3 && !isNaN(parts[0])
      ? new Date(Date.UTC(parts[0], parts[1] - 1, parts[2], 12, 0, 0))
      : new Date();
  dt.setUTCDate(dt.getUTCDate() + deltaDays);
  return dt.toISOString().split('T')[0];
}

export default function AdminYoutubeShortsStudioPage() {
  const [activeConcept, setActiveConcept] = useState<ConceptId>('DAILY_SKY');
  const [targetDate, setTargetDate] = useState<string>(() => getLocalTodayStr());
  const [title, setTitle] = useState<string>('');
  const [description, setDescription] = useState<string>('');
  const [slideNarrations, setSlideNarrations] = useState<string[]>([]);
  const [ambientHz, setAmbientHz] = useState<number>(528);
  const [isConnected, setIsConnected] = useState<boolean>(false);

  const [videoBlobUrl, setVideoBlobUrl] = useState<string | null>(null);
  const [generatingPreviewVideo, setGeneratingPreviewVideo] = useState<boolean>(false);
  const [downloadingVideo, setDownloadingVideo] = useState<boolean>(false);

  const [settings, setSettings] = useState<MaskedYtSettings>({
    isEnabled: false,
    scheduleTime: '07:17',
    isConceptsEnabled: true,
    conceptScheduleTime: '19:17',
    lunationConflictTime: '20:17',
    enableWeeklyRune: true,
    enableWeeklyTarot: true,
    enableWeeklyHd: true,
    enableWeeklyCalendar: true,
    enableLunationSpecial: true,
    voiceGender: 'female',
    privacyStatus: 'public',
    clientId: '',
    clientSecret: '',
    hasClientSecret: false,
    hasRefreshToken: false,
    usingEnvGoogleOAuth: false,
    hasOAuthCredentials: false,
    channelId: '',
    channelTitle: '',
    defaultTags: '',
    lastAutoPostDate: null,
  });
  const [logs, setLogs] = useState<YtPostLog[]>([]);

  const [loadingMeta, setLoadingMeta] = useState<boolean>(true);
  const [publishing, setPublishing] = useState<boolean>(false);
  const [savingSettings, setSavingSettings] = useState<boolean>(false);
  const [testingConn, setTestingConn] = useState<boolean>(false);
  const [deletingLogId, setDeletingLogId] = useState<string | null>(null);
  const [showSetupGuide, setShowSetupGuide] = useState<boolean>(false);

  const [feedback, setFeedback] = useState<{
    type: 'success' | 'error';
    text: string;
    videoUrl?: string;
  } | null>(null);
  const [connInfo, setConnInfo] = useState<{
    ok: boolean;
    message: string;
  } | null>(null);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const sp = new URLSearchParams(window.location.search);
    if (sp.get('connected') === '1') {
      setFeedback({
        type: 'success',
        text: 'YouTube kanalınız başarıyla bağlandı! Artık tek tuşla veya günlük otomatik Shorts yayınlayabilirsiniz.',
      });
    } else if (sp.get('error')) {
      setFeedback({
        type: 'error',
        text: sp.get('error') || 'YouTube bağlantısı sırasında hata oluştu.',
      });
    }
  }, []);

  const loadStudioMeta = useCallback(
    async (concept: ConceptId, dStr: string, overwriteFields = true) => {
      setLoadingMeta(true);
      try {
        const json = await apiFetch<any>(
          `/api/social/youtube-short?mode=meta&concept=${encodeURIComponent(
            concept
          )}&date=${encodeURIComponent(dStr)}`,
          { cache: 'no-store' }
        );
        if (json?.success && json.data) {
          if (overwriteFields) {
            setTitle(json.data.title || '');
            setDescription(json.data.description || '');
          }
          setSlideNarrations(
            Array.isArray(json.data.slideNarrations) ? json.data.slideNarrations : []
          );
          if (json.data.ambientHz) setAmbientHz(json.data.ambientHz);
          setIsConnected(Boolean(json.data.isConnected));
          if (json.data.settings) setSettings(json.data.settings);
          if (Array.isArray(json.data.logs)) setLogs(json.data.logs);
        }
      } catch (err: any) {
        console.error('YouTube studio meta error:', err);
      } finally {
        setLoadingMeta(false);
      }
    },
    []
  );

  useEffect(() => {
    setVideoBlobUrl((prev) => {
      if (prev) window.URL.revokeObjectURL(prev);
      return null;
    });
    void loadStudioMeta(activeConcept, targetDate, true);
  }, [activeConcept, targetDate, loadStudioMeta]);

  const handleGenerateVideoPreview = async () => {
    setGeneratingPreviewVideo(true);
    setFeedback(null);
    try {
      // Önce olası çerez süresi dolmasına karşı hafif meta çağrısıyla oturumu tazele
      await apiFetch(
        `/api/social/youtube-short?mode=meta&concept=${encodeURIComponent(
          activeConcept
        )}&date=${encodeURIComponent(targetDate)}`
      );
      const res = await fetch(
        `/api/social/youtube-short?concept=${encodeURIComponent(
          activeConcept
        )}&date=${encodeURIComponent(targetDate)}&voice=${settings.voiceGender}`,
        { credentials: 'include', cache: 'no-store' }
      );
      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        throw new Error(errData?.error || 'Shorts videosu üretilemedi.');
      }
      const blob = await res.blob();
      const url = window.URL.createObjectURL(blob);
      setVideoBlobUrl((prev) => {
        if (prev) window.URL.revokeObjectURL(prev);
        return url;
      });
    } catch (err: any) {
      setFeedback({
        type: 'error',
        text: err?.message || 'Shorts önizleme videosu üretilirken hata oluştu.',
      });
    } finally {
      setGeneratingPreviewVideo(false);
    }
  };

  const handleDownloadMp4 = async () => {
    setDownloadingVideo(true);
    setFeedback(null);
    try {
      await apiFetch(
        `/api/social/youtube-short?mode=meta&concept=${encodeURIComponent(
          activeConcept
        )}&date=${encodeURIComponent(targetDate)}`
      );
      const res = await fetch(
        `/api/social/youtube-short?concept=${encodeURIComponent(
          activeConcept
        )}&date=${encodeURIComponent(targetDate)}&voice=${settings.voiceGender}&download=1`,
        { credentials: 'include', cache: 'no-store' }
      );
      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        throw new Error(errData?.error || 'MP4 indirilemedi.');
      }
      const blob = await res.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `7layers-shorts-${activeConcept.toLowerCase()}-${targetDate}.mp4`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.URL.revokeObjectURL(url);
      setFeedback({
        type: 'success',
        text: 'Sesli YouTube Shorts (1080×1920 MP4) cihazınıza indirildi! (Aynı videoyu Instagram Reels veya TikTok olarak da paylaşabilirsiniz.)',
      });
    } catch (err: any) {
      setFeedback({
        type: 'error',
        text: err?.message || 'MP4 indirilirken hata oluştu.',
      });
    } finally {
      setDownloadingVideo(false);
    }
  };

  const handlePublishShortNow = async () => {
    setPublishing(true);
    setFeedback(null);
    try {
      const json = await apiFetch<any>('/api/social/youtube-short', {
        method: 'POST',
        body: JSON.stringify({
          concept: activeConcept,
          dateStr: targetDate,
          title,
          description,
          voiceGender: settings.voiceGender,
          privacyStatus: settings.privacyStatus,
        }),
      });
      if (!json?.success) {
        setFeedback({
          type: 'error',
          text: json?.error || 'YouTube Shorts paylaşımı başarısız oldu.',
        });
      } else {
        setFeedback({
          type: 'success',
          text: `${CONCEPT_LABELS[activeConcept]} (${targetDate}) sesli Shorts videosu YouTube kanalınızda başarıyla yayınlandı!`,
          videoUrl: json.data?.videoUrl,
        });
        void loadStudioMeta(activeConcept, targetDate, false);
      }
    } catch (err: any) {
      setFeedback({
        type: 'error',
        text: err?.message || 'YouTube yükleme hatası oluştu.',
      });
    } finally {
      setPublishing(false);
    }
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingSettings(true);
    setFeedback(null);
    try {
      const json = await apiFetch<any>('/api/admin/youtube-settings', {
        method: 'POST',
        body: JSON.stringify(settings),
      });
      if (json?.success && json.data) {
        setSettings(json.data);
        setIsConnected(Boolean(json.data.hasRefreshToken));
        setFeedback({
          type: 'success',
          text: 'YouTube Shorts otomasyon ayarları başarıyla kaydedildi!',
        });
      }
    } catch (err: any) {
      setFeedback({
        type: 'error',
        text: err?.message || 'Ayarlar kaydedilemedi.',
      });
    } finally {
      setSavingSettings(false);
    }
  };

  const handleTestChannel = async () => {
    setTestingConn(true);
    setConnInfo(null);
    try {
      const json = await apiFetch<any>('/api/admin/youtube-settings', {
        method: 'POST',
        body: JSON.stringify({ action: 'test' }),
      });
      if (json?.ok && json.channel) {
        if (json.data) setSettings(json.data);
        setConnInfo({
          ok: true,
          message: `Kanal Doğrulandı: ${json.channel.title} (${
            json.channel.customUrl || json.channel.id
          } • ${json.channel.subscriberCount ?? 0} abone • ${
            json.channel.videoCount ?? 0
          } video)`,
        });
      } else {
        setConnInfo({
          ok: false,
          message: json?.error || 'Kanal doğrulanamadı.',
        });
      }
    } catch (err: any) {
      setConnInfo({
        ok: false,
        message: err?.message || 'Kanal bağlantı testi başarısız.',
      });
    } finally {
      setTestingConn(false);
    }
  };

  const handleDeleteLog = async (logId: string) => {
    setDeletingLogId(logId);
    try {
      const json = await apiFetch<any>('/api/admin/youtube-settings', {
        method: 'POST',
        body: JSON.stringify({ action: 'delete_log', logId }),
      });
      if (json?.success) {
        if (Array.isArray(json.logs)) setLogs(json.logs);
        else setLogs((prev) => prev.filter((l) => l.id !== logId));
        if (json.data) setSettings(json.data);
        setFeedback({
          type: 'success',
          text: 'Paylaşım log kaydı silindi (o güne ait otomatik yayın kilidi sıfırlandı).',
        });
      }
    } catch (err: any) {
      setFeedback({
        type: 'error',
        text: err?.message || 'Log kaydı silinemedi.',
      });
    } finally {
      setDeletingLogId(null);
    }
  };

  return (
    <div className="space-y-8">
      {/* Üst Başlık */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-white/10 pb-5">
        <div className="flex items-center gap-3.5">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-rose-500/20 to-[#D4AF37]/20 border border-rose-500/40 flex items-center justify-center text-rose-400">
            <Video size={24} />
          </div>
          <div>
            <h1 className="text-xl sm:text-2xl font-extrabold text-white">
              YouTube Shorts Stüdyosu &amp; Günlük Otomasyon
            </h1>
            <p className="text-xs sm:text-sm text-mystic-text-muted">
              6 kadim konsepti doğal Türkçe seslendirme + Solfeggio Hz frekans ambiyansıyla 1080×1920 YouTube Shorts videosuna çevirip otomatik yayınlar.
            </p>
          </div>
        </div>

        <span
          className={`px-3 py-1.5 rounded-full text-xs font-bold border flex items-center gap-1.5 self-start md:self-auto ${
            isConnected
              ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-300'
              : 'bg-amber-500/15 border-amber-500/40 text-amber-300'
          }`}
        >
          <Clock size={13} />
          {isConnected
            ? `Kanal Bağlı: ${settings.channelTitle || 'YouTube'} • Sabah ${
                settings.isEnabled ? settings.scheduleTime : 'Kapalı'
              } / Akşam ${settings.isConceptsEnabled ? settings.conceptScheduleTime : 'Kapalı'}`
            : 'Video Motoru Hazır (YouTube Kanal Bağlantısı Bekleniyor)'}
        </span>
      </div>

      {/* Bildirim */}
      {feedback && (
        <div
          className={`p-4 rounded-2xl border flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
            feedback.type === 'success'
              ? 'bg-emerald-500/10 border-emerald-500/35 text-emerald-200'
              : 'bg-rose-500/10 border-rose-500/35 text-rose-200'
          }`}
        >
          <div className="flex items-start gap-2.5 text-xs sm:text-sm font-medium">
            {feedback.type === 'success' ? (
              <CheckCircle2 size={18} className="text-emerald-400 shrink-0 mt-0.5" />
            ) : (
              <AlertCircle size={18} className="text-rose-400 shrink-0 mt-0.5" />
            )}
            <span>{feedback.text}</span>
          </div>
          {feedback.videoUrl && (
            <a
              href={feedback.videoUrl}
              target="_blank"
              rel="noreferrer"
              className="px-3.5 py-1.5 rounded-xl bg-rose-500/20 hover:bg-rose-500/30 border border-rose-400/40 text-xs font-bold text-rose-200 flex items-center gap-1.5 shrink-0"
            >
              <span>YouTube Shorts&apos;ta İzle</span>
              <ExternalLink size={13} />
            </a>
          )}
        </div>
      )}

      {/* BÖLÜM 1: KONSEPT & SESLİ SHORTS VİDEO STÜDYOSU */}
      <div className="bg-[#0A0E17] border border-white/10 rounded-3xl p-5 sm:p-6 space-y-6 shadow-2xl">
        {/* 6 Konsept Sekmesi */}
        <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-2.5">
          {CONCEPT_TABS.map((tab) => {
            const active = activeConcept === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveConcept(tab.id)}
                className={`p-3 rounded-2xl border text-left transition-all cursor-pointer ${
                  active
                    ? 'bg-gradient-to-br from-rose-500/25 to-[#D4AF37]/20 border-[#D4AF37] shadow-lg'
                    : 'bg-black/45 hover:bg-white/5 border-white/10'
                }`}
              >
                <div className="text-xs font-extrabold text-white truncate">{tab.title}</div>
                <div
                  className={`text-[10px] mt-1 font-semibold ${
                    active ? 'text-[#FDE68A]' : 'text-white/45'
                  }`}
                >
                  {tab.scheduleBadge}
                </div>
              </button>
            );
          })}
        </div>

        {/* Tarih & Ses Seçici */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-white/10 pb-4">
          <div>
            <span className="text-[11px] uppercase tracking-widest font-extrabold text-rose-400 flex items-center gap-1.5">
              <Sparkles size={13} /> 1080×1920 (9:16 Dikey Sesli MP4) • {ambientHz} Hz Ambiyans
            </span>
            <h2 className="text-base sm:text-lg font-bold text-white mt-0.5">
              {loadingMeta ? 'Senaryo Hesaplanıyor...' : title}
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <select
              value={settings.voiceGender}
              onChange={(e) =>
                setSettings((s) => ({
                  ...s,
                  voiceGender: e.target.value === 'female' ? 'female' : 'male',
                }))
              }
              className="bg-black/60 border border-white/15 rounded-xl px-3 py-2 text-xs font-bold text-[#FDE68A] focus:outline-none"
            >
              <option value="female">🎙️ Kadın Ses (Emel Neural)</option>
              <option value="male">🎙️ Erkek Ses (Ahmet Neural)</option>
            </select>

            <button
              type="button"
              onClick={() => setTargetDate((d) => shiftDate(d, -1))}
              className="px-3 py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-bold text-white cursor-pointer"
            >
              ◀ -1 Gün
            </button>
            <input
              type="date"
              value={targetDate}
              onChange={(e) => e.target.value && setTargetDate(e.target.value)}
              className="bg-black/60 border border-white/15 rounded-xl px-3 py-2 text-xs sm:text-sm text-white focus:outline-none"
            />
            <button
              type="button"
              onClick={() => setTargetDate(getLocalTodayStr())}
              className="px-3 py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-bold text-[#FDE68A] cursor-pointer"
            >
              Bugün
            </button>
            <button
              type="button"
              onClick={() => setTargetDate((d) => shiftDate(d, 1))}
              className="px-3 py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-bold text-white cursor-pointer"
            >
              +1 Gün ▶
            </button>
          </div>
        </div>

        {/* Sol: 9:16 Video Oynatıcı / Sağ: Seslendirme Senaryosu & YouTube Başlık/Açıklama */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Sol (4 kolon): 9:16 Canlı Video Önizleme */}
          <div className="lg:col-span-4 flex flex-col items-center justify-between bg-black/55 border border-white/10 rounded-2xl p-4 gap-3">
            {videoBlobUrl ? (
              <video
                key={videoBlobUrl}
                src={videoBlobUrl}
                controls
                autoPlay
                className="w-full max-w-[270px] aspect-[9/16] rounded-xl border border-[#D4AF37]/40 bg-black shadow-xl"
              />
            ) : (
              <div className="w-full max-w-[270px] aspect-[9/16] rounded-xl border border-dashed border-white/20 bg-black/60 flex flex-col items-center justify-center p-5 text-center gap-3">
                <Volume2 size={32} className="text-[#D4AF37]" />
                <p className="text-xs font-bold text-white">
                  Sesli 1080×1920 Shorts Önizlemesi
                </p>
                <p className="text-[11px] text-white/55 leading-relaxed">
                  Aşağıdaki butona tıklayarak slaytları Türkçe seslendirme ve {ambientHz} Hz kozmik frekansla birleştirip hemen izleyebilirsiniz (~8 sn).
                </p>
              </div>
            )}

            <button
              type="button"
              disabled={generatingPreviewVideo}
              onClick={handleGenerateVideoPreview}
              className="w-full px-4 py-3 rounded-xl bg-white/10 hover:bg-white/15 border border-[#D4AF37]/40 text-xs font-extrabold text-[#FDE68A] flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
            >
              {generatingPreviewVideo ? (
                <>
                  <Loader2 size={15} className="animate-spin" />
                  <span>Seslendiriliyor &amp; MP4 Üretiliyor...</span>
                </>
              ) : (
                <>
                  <Play size={15} />
                  <span>🎬 Sesli Shorts Videosunu Üret &amp; İzle</span>
                </>
              )}
            </button>
          </div>

          {/* Sağ (8 kolon): Senaryo + YouTube Başlık & Açıklama */}
          <div className="lg:col-span-8 space-y-4">
            <div className="bg-black/45 border border-white/10 rounded-2xl p-4 space-y-2">
              <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#D4AF37]">
                🎙️ Otomatik Slayt Seslendirme Senaryosu ({slideNarrations.length} Sahne)
              </span>
              <ol className="list-decimal list-inside space-y-1.5 text-xs text-gray-300 leading-relaxed">
                {slideNarrations.map((line, i) => (
                  <li key={i}>{line}</li>
                ))}
              </ol>
            </div>

            <div>
              <label className="block text-xs font-extrabold uppercase tracking-wider text-white/80 mb-1">
                YouTube Shorts Başlığı (Maks 100 Karakter • #Shorts Dahil)
              </label>
              <input
                type="text"
                maxLength={100}
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full bg-black/60 border border-white/15 rounded-xl px-3.5 py-2.5 text-xs sm:text-sm text-white focus:outline-none focus:border-[#D4AF37]"
              />
            </div>

            <div>
              <label className="block text-xs font-extrabold uppercase tracking-wider text-white/80 mb-1">
                YouTube Açıklaması &amp; Etiketler
              </label>
              <textarea
                rows={7}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full bg-black/60 border border-white/15 rounded-2xl p-3.5 text-xs text-gray-200 leading-relaxed focus:outline-none focus:border-[#D4AF37]"
              />
            </div>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 pt-1">
              <button
                type="button"
                disabled={publishing}
                onClick={handlePublishShortNow}
                className="flex-1 bg-gradient-to-r from-rose-600 via-red-500 to-amber-500 hover:opacity-95 text-white font-extrabold py-4 px-6 rounded-2xl shadow-lg flex items-center justify-center gap-2.5 text-sm cursor-pointer disabled:opacity-50"
              >
                {publishing ? (
                  <>
                    <Loader2 size={18} className="animate-spin" />
                    <span>MP4 Üretilip YouTube Kanalınıza Yükleniyor...</span>
                  </>
                ) : (
                  <>
                    <Send size={18} />
                    <span>🚀 Tek Tuşla YouTube Shorts Olarak Yayınla</span>
                  </>
                )}
              </button>

              <button
                type="button"
                disabled={downloadingVideo}
                onClick={handleDownloadMp4}
                className="sm:w-auto bg-white/5 hover:bg-white/10 border border-white/15 text-white font-bold py-4 px-5 rounded-2xl flex items-center justify-center gap-2 text-xs sm:text-sm cursor-pointer disabled:opacity-50"
              >
                {downloadingVideo ? (
                  <Loader2 size={16} className="animate-spin" />
                ) : (
                  <Download size={16} className="text-[#0EA5E9]" />
                )}
                <span>Sesli MP4 İndir (Shorts / Reels)</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* BÖLÜM 2: YOUTUBE KANAL BAĞLANTISI & GÜNLÜK OTOMASYON AYARLARI */}
      <form
        onSubmit={handleSaveSettings}
        className="bg-[#0A0E17] border border-white/10 rounded-3xl p-5 sm:p-6 space-y-6 shadow-xl"
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-white/10 pb-4">
          <div className="flex items-center gap-2.5">
            <Settings size={20} className="text-rose-400" />
            <div>
              <h2 className="text-base sm:text-lg font-bold text-white">
                YouTube Kanal Bağlantısı &amp; Otomatik Yayın Takvimi
              </h2>
              <p className="text-xs text-mystic-text-muted">
                Google hesabınızla tek tıkla kanalınızı bağlayın; sabah ve akşam kuşakları otomatik Shorts yayınlasın.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setShowSetupGuide((v) => !v)}
            className="px-3.5 py-2 rounded-xl bg-rose-500/15 hover:bg-rose-500/25 border border-rose-500/35 text-xs font-bold text-rose-200 flex items-center gap-1.5 self-start sm:self-auto cursor-pointer"
          >
            <span>📘 2 Dakikalık YouTube API Bağlantı Rehberi</span>
            {showSetupGuide ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
          </button>
        </div>

        {showSetupGuide && (
          <div className="bg-rose-950/25 border border-rose-500/30 rounded-2xl p-4 sm:p-5 space-y-2.5 text-xs sm:text-sm text-gray-200 leading-relaxed">
            <p className="font-extrabold text-rose-300">
              YouTube Kanalınızı Ücretsiz Google Cloud İle 3 Adımda Bağlama:
            </p>
            <ol className="list-decimal list-inside space-y-1.5 text-gray-300">
              <li>
                <code>console.cloud.google.com</code> adresinde mevcut Google projenizi açıp <strong>APIs &amp; Services → Library</strong> içinden <strong>&ldquo;YouTube Data API v3&rdquo;</strong> servisini <strong>Enable (Etkinleştir)</strong> yapın.
              </li>
              <li>
                <strong>APIs &amp; Services → Credentials</strong> içindeki Web OAuth 2.0 istemcinizin <strong>Authorized redirect URIs</strong> listesine şu adresi ekleyin:
                <br />
                <code className="text-[#FDE68A]">https://7layers.tr/api/social/youtube-oauth/callback</code>
                {' '}(ve yerel test için <code className="text-[#FDE68A]">http://localhost:3000/api/social/youtube-oauth/callback</code>)
              </li>
              <li>
                <em>OAuth consent screen → Test users</em> kısmında YouTube kanalınızın bağlı olduğu Gmail adresinin ekli olduğundan emin olun; ardından aşağıdaki <strong>&ldquo;🔗 Google ile YouTube Kanalını Bağla&rdquo;</strong> butonuna tıklayıp kanalınızı seçin!
              </li>
            </ol>
          </div>
        )}

        {/* Tek Tık OAuth Kanal Bağlama Kartı */}
        <div className="bg-black/50 border border-rose-500/30 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <span className="text-sm font-extrabold text-white block">
              {isConnected
                ? `✅ Bağlı YouTube Kanalı: ${settings.channelTitle || settings.channelId}`
                : '🔗 YouTube Kanalı Henüz Bağlanmadı'}
            </span>
            <span className="text-xs text-mystic-text-muted">
              {settings.usingEnvGoogleOAuth
                ? 'Sunucudaki mevcut Google OAuth kimliği hazır — doğrudan "YouTube Kanalını Bağla" butonuna tıklayabilirsiniz.'
                : 'Aşağıya Google OAuth Client ID & Secret girip kaydettikten sonra tek tıkla kanalınızı bağlayın.'}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <a
              href="/api/social/youtube-oauth/start"
              className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-rose-600 to-amber-500 hover:opacity-95 text-white font-extrabold text-xs flex items-center gap-1.5 shadow-md"
            >
              <Link2 size={14} />
              <span>{isConnected ? 'Kanalı Yeniden Bağla' : 'Google ile YouTube Kanalını Bağla'}</span>
            </a>

            {isConnected && (
              <button
                type="button"
                disabled={testingConn}
                onClick={handleTestChannel}
                className="px-3.5 py-2.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/15 text-xs font-bold text-emerald-300 flex items-center gap-1.5 cursor-pointer"
              >
                {testingConn ? <Loader2 size={14} className="animate-spin" /> : <ShieldCheck size={14} />}
                <span>Kanalı Test Et</span>
              </button>
            )}
          </div>
        </div>

        {connInfo && (
          <div
            className={`p-3.5 rounded-xl border text-xs sm:text-sm font-medium flex items-center gap-2 ${
              connInfo.ok
                ? 'bg-emerald-500/10 border-emerald-500/35 text-emerald-300'
                : 'bg-rose-500/10 border-rose-500/35 text-rose-300'
            }`}
          >
            {connInfo.ok ? <ShieldCheck size={17} /> : <AlertCircle size={17} />}
            <span>{connInfo.message}</span>
          </div>
        )}

        {/* 1. Kuşak Sabah */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 bg-black/45 border border-[#D4AF37]/30 rounded-2xl p-4">
          <label className="flex items-center gap-3 cursor-pointer md:col-span-2">
            <input
              type="checkbox"
              checked={settings.isEnabled}
              onChange={(e) => setSettings((s) => ({ ...s, isEnabled: e.target.checked }))}
              className="w-5 h-5 accent-[#D4AF37] rounded cursor-pointer"
            />
            <div>
              <span className="text-sm font-extrabold text-white block">
                1. Kuşak (Her Sabah): Günün Gökyüzü Sesli YouTube Shorts
              </span>
              <span className="text-xs text-mystic-text-muted">
                Her sabah belirlenen saatte günün gökyüzü ve çakra analizi sesli Shorts videosu olarak yüklenir.
              </span>
            </div>
          </label>

          <div>
            <label className="block text-xs text-mystic-text-muted mb-1 font-semibold">
              Sabah Shorts Saati (TR)
            </label>
            <input
              type="time"
              value={settings.scheduleTime}
              onChange={(e) => setSettings((s) => ({ ...s, scheduleTime: e.target.value }))}
              className="w-full bg-black/70 border border-white/15 rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none"
            />
          </div>
        </div>

        {/* 2. Kuşak Akşam Konseptleri */}
        <div className="bg-black/45 border border-[#0EA5E9]/30 rounded-2xl p-4 space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 items-center">
            <label className="flex items-center gap-3 cursor-pointer md:col-span-2">
              <input
                type="checkbox"
                checked={settings.isConceptsEnabled}
                onChange={(e) =>
                  setSettings((s) => ({ ...s, isConceptsEnabled: e.target.checked }))
                }
                className="w-5 h-5 accent-[#0EA5E9] rounded cursor-pointer"
              />
              <div>
                <span className="text-sm font-extrabold text-white block">
                  2. Kuşak (Akşam • TSİ): Gerçek Astronomik Geçiş Arifeleri &amp; Pazar Takvimi Shorts
                </span>
                <span className="text-xs text-mystic-text-muted">
                  HD Kapısı (~5.7g) • 10° Tarot Dekanı (~10g) • 15° Güneş Runesi (~15g) • Yeniay/Dolunay (1 Akşam Önce) • Pazar Haftalık Takvim.
                </span>
              </div>
            </label>

            <div>
              <label className="block text-xs text-mystic-text-muted mb-1 font-semibold">
                Akşam Shorts Saati (TR)
              </label>
              <input
                type="time"
                value={settings.conceptScheduleTime}
                onChange={(e) =>
                  setSettings((s) => ({ ...s, conceptScheduleTime: e.target.value }))
                }
                className="w-full bg-black/70 border border-white/15 rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs text-mystic-text-muted mb-1 font-semibold">
                Çakışmada 2. Geçiş Saati (TSİ)
              </label>
              <input
                type="time"
                value={settings.lunationConflictTime}
                onChange={(e) =>
                  setSettings((s) => ({ ...s, lunationConflictTime: e.target.value }))
                }
                className="w-full bg-black/70 border border-white/15 rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2.5 pt-2 border-t border-white/10">
            <label className="flex items-center gap-2.5 bg-black/50 border border-white/10 rounded-xl px-3 py-2.5 cursor-pointer">
              <input
                type="checkbox"
                checked={settings.enableWeeklyRune}
                onChange={(e) => setSettings((s) => ({ ...s, enableWeeklyRune: e.target.checked }))}
                className="w-4 h-4 accent-[#F59E0B]"
              />
              <span className="text-xs font-bold text-white">ᚱ 15° Rune Geçişi (1 Gün Önce)</span>
            </label>

            <label className="flex items-center gap-2.5 bg-black/50 border border-white/10 rounded-xl px-3 py-2.5 cursor-pointer">
              <input
                type="checkbox"
                checked={settings.enableWeeklyTarot}
                onChange={(e) =>
                  setSettings((s) => ({ ...s, enableWeeklyTarot: e.target.checked }))
                }
                className="w-4 h-4 accent-[#A855F7]"
              />
              <span className="text-xs font-bold text-white">🔮 10° Tarot Geçişi (1 Gün Önce)</span>
            </label>

            <label className="flex items-center gap-2.5 bg-black/50 border border-white/10 rounded-xl px-3 py-2.5 cursor-pointer">
              <input
                type="checkbox"
                checked={settings.enableWeeklyHd}
                onChange={(e) => setSettings((s) => ({ ...s, enableWeeklyHd: e.target.checked }))}
                className="w-4 h-4 accent-[#0EA5E9]"
              />
              <span className="text-xs font-bold text-white">🧬 HD Kapı Geçişi (1 Gün Önce)</span>
            </label>

            <label className="flex items-center gap-2.5 bg-black/50 border border-white/10 rounded-xl px-3 py-2.5 cursor-pointer">
              <input
                type="checkbox"
                checked={settings.enableWeeklyCalendar}
                onChange={(e) =>
                  setSettings((s) => ({ ...s, enableWeeklyCalendar: e.target.checked }))
                }
                className="w-4 h-4 accent-[#D4AF37]"
              />
              <span className="text-xs font-bold text-white">🗓️ Pazar: Takvim</span>
            </label>

            <label className="flex items-center gap-2.5 bg-black/50 border border-white/10 rounded-xl px-3 py-2.5 cursor-pointer">
              <input
                type="checkbox"
                checked={settings.enableLunationSpecial}
                onChange={(e) =>
                  setSettings((s) => ({ ...s, enableLunationSpecial: e.target.checked }))
                }
                className="w-4 h-4 accent-[#10B981]"
              />
              <span className="text-xs font-bold text-white">🌕 Yeniay/Dolunay</span>
            </label>
          </div>
        </div>

        {/* OAuth & Varsayılan Ses/Gizlilik */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs text-mystic-text-muted mb-1 font-semibold">
              Varsayılan Seslendirmen
            </label>
            <select
              value={settings.voiceGender}
              onChange={(e) =>
                setSettings((s) => ({
                  ...s,
                  voiceGender: e.target.value === 'female' ? 'female' : 'male',
                }))
              }
              className="w-full bg-black/60 border border-white/15 rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none"
            >
              <option value="female">Kadın Ses (tr-TR-EmelNeural)</option>
              <option value="male">Erkek Ses (tr-TR-AhmetNeural)</option>
            </select>
          </div>

          <div>
            <label className="block text-xs text-mystic-text-muted mb-1 font-semibold">
              Yayın Gizlilik Durumu
            </label>
            <select
              value={settings.privacyStatus}
              onChange={(e) => setSettings((s) => ({ ...s, privacyStatus: e.target.value }))}
              className="w-full bg-black/60 border border-white/15 rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none"
            >
              <option value="public">Herkese Açık (Public)</option>
              <option value="unlisted">Liste Dışı (Unlisted — Test İçin)</option>
              <option value="private">Gizli (Private)</option>
            </select>
          </div>

          <div>
            <label className="block text-xs text-mystic-text-muted mb-1 font-semibold">
              Google OAuth Client ID {settings.usingEnvGoogleOAuth ? '(Boşsa Sunucu Varsayılanı Kullanılır)' : ''}
            </label>
            <input
              type="text"
              placeholder="....apps.googleusercontent.com"
              value={settings.clientId}
              onChange={(e) => setSettings((s) => ({ ...s, clientId: e.target.value }))}
              className="w-full bg-black/60 border border-white/15 rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs text-mystic-text-muted mb-1 font-semibold">
              Google OAuth Client Secret
            </label>
            <input
              type="password"
              placeholder="GOCSPX-..."
              value={settings.clientSecret}
              onChange={(e) => setSettings((s) => ({ ...s, clientSecret: e.target.value }))}
              className="w-full bg-black/60 border border-white/15 rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none"
            />
          </div>
        </div>

        <div className="flex justify-end pt-2">
          <button
            type="submit"
            disabled={savingSettings}
            className="px-6 py-3 rounded-xl bg-[#0EA5E9] hover:bg-[#38BDF8] text-black font-extrabold text-xs sm:text-sm flex items-center gap-2 cursor-pointer disabled:opacity-50"
          >
            {savingSettings ? <Loader2 size={16} className="animate-spin" /> : <Check size={16} />}
            <span>YouTube Otomasyon Ayarlarını Kaydet</span>
          </button>
        </div>
      </form>

      {/* BÖLÜM 3: YOUTUBE PAYLAŞIM GEÇMİŞİ */}
      <div className="bg-[#0A0E17] border border-white/10 rounded-3xl p-5 sm:p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1">
          <h3 className="text-sm sm:text-base font-bold text-white">
            Son YouTube Shorts Paylaşımları ({logs.length})
          </h3>
          <span className="text-[11px] text-mystic-text-muted">
            Gece 00:00 sonrası test videosunu YouTube&apos;dan sildiyseniz buradaki kaydını da silerek sabah otomasyonunun tekrar çalışmasını sağlayabilirsiniz.
          </span>
        </div>
        {logs.length === 0 ? (
          <p className="text-xs text-mystic-text-muted">
            Henüz kayıtlı bir YouTube Shorts paylaşımı bulunmuyor.
          </p>
        ) : (
          <div className="space-y-2.5">
            {logs.map((log) => (
              <div
                key={log.id}
                className="bg-black/45 border border-white/10 rounded-2xl p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5"
              >
                <div className="space-y-0.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-xs font-extrabold text-white">{log.dateStr}</span>
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-rose-500/15 text-rose-200 border border-rose-500/30">
                      {CONCEPT_LABELS[log.conceptType || 'DAILY_SKY'] || log.conceptType}
                    </span>
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-white/10 text-gray-300 border border-white/15">
                      {log.triggerType === 'cron' ? '⚡ Otomatik' : '🖐️ Manuel'}
                    </span>
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                        log.status === 'published'
                          ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30'
                          : 'bg-rose-500/15 text-rose-300 border border-rose-500/30'
                      }`}
                    >
                      {log.status === 'published' ? '✓ Yayınlandı' : '✕ Hata'}
                    </span>
                    <span className="text-[10px] text-white/45">
                      {new Date(log.createdAt).toLocaleString('tr-TR')}
                    </span>
                  </div>
                  <p className="text-xs text-gray-300">{log.title}</p>
                  {log.errorMessage && <p className="text-xs text-rose-300">{log.errorMessage}</p>}
                </div>

                <div className="flex items-center gap-3 shrink-0">
                  {log.videoUrl && (
                    <a
                      href={log.videoUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="text-xs font-bold text-rose-400 hover:underline flex items-center gap-1"
                    >
                      <span>YouTube&apos;da İzle</span>
                      <ExternalLink size={13} />
                    </a>
                  )}
                  <button
                    type="button"
                    disabled={deletingLogId === log.id}
                    onClick={() => handleDeleteLog(log.id)}
                    title="Log kaydını sil ve o günün otomasyon kilidini sıfırla"
                    className="px-2.5 py-1.5 rounded-xl bg-white/5 hover:bg-rose-500/20 border border-white/10 hover:border-rose-500/40 text-gray-300 hover:text-rose-200 text-[11px] font-bold flex items-center gap-1 transition cursor-pointer disabled:opacity-50"
                  >
                    {deletingLogId === log.id ? (
                      <Loader2 size={12} className="animate-spin" />
                    ) : (
                      <Trash2 size={12} />
                    )}
                    <span>Kaydı Sil</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

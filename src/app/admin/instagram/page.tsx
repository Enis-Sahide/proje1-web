'use client';

import React, { useEffect, useState, useCallback } from 'react';
import { apiFetch } from '@/lib/apiClient';
import {
  Camera,
  Send,
  Download,
  Copy,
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
  Share2,
  Smartphone,
  Trash2,
  Music,
  Upload,
  Volume2,
} from 'lucide-react';

type MusicPresetId =
  | 'auto_chakra'
  | 'cosmic_432'
  | 'heart_528'
  | 'intuition_852'
  | 'custom_mp3';

const MUSIC_PRESET_OPTIONS: Array<{
  id: MusicPresetId;
  label: string;
  desc: string;
}> = [
  {
    id: 'auto_chakra',
    label: '🌌 Otomatik Kozmik & Çakra Uyumu (7Layers Özel)',
    desc: 'Konsepte ve günün çakra frekansına uyumlu çok katmanlı pad + kristal arp',
  },
  {
    id: 'cosmic_432',
    label: '✨ 432 Hz Derin Uzay & Kristal Arp',
    desc: 'Evrensel 432 Hz akordunda dingin kozmik akorlar ve yıldız tınıları',
  },
  {
    id: 'heart_528',
    label: '💚 528 Hz Kalp Frekansı & Tibet Çanağı',
    desc: 'Şifa ve uyum odaklı sıcak harmonik pad ve yumuşak çanak rezonansı',
  },
  {
    id: 'intuition_852',
    label: '🔮 852 Hz Üçüncü Göz & Mistik Tapınak',
    desc: 'Sezgi, tarot, rune ve dolunay paylaşımlarına uygun derin mistik ambiyans',
  },
  {
    id: 'custom_mp3',
    label: '🎵 Kendi Yüklediğim Özel MP3 Müziğim',
    desc: 'Yüklediğiniz özel MP3 dosyasını tüm kaydırmalı gönderi slaytlarına gömer',
  },
];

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
  defaultSlides: string[];
}> = [
  {
    id: 'DAILY_SKY',
    title: '🌌 Günün Gökyüzü',
    scheduleBadge: 'Her Sabah',
    defaultSlides: [
      '1. Hava Durumu, Element & Çakra',
      '2. 8 Boyutlu Yaşam Pusulası',
      '3. Günün Birleşik Kadim Mührü',
      '4. Bugünün Fırsatları',
      '5. Dikkat Noktaları & Çağrı',
    ],
  },
  {
    id: 'WEEKLY_RUNE',
    title: 'ᚱ 15° Güneş Runesi Geçişi',
    scheduleBadge: 'Geçişten 1 Akşam Önce',
    defaultSlides: [
      '1. Açılan Ana Güneş Runesi',
      '2. Ay Runeleri (1–4. Gün)',
      '3. Ay Runeleri (5–7. Gün)',
      '4. Gölge Uyarısı & Mühür',
    ],
  },
  {
    id: 'WEEKLY_TAROT',
    title: '🔮 10° Tarot Dekan Geçişi',
    scheduleBadge: 'Geçişten 1 Akşam Önce',
    defaultSlides: [
      '1. Açılan Ana Güneş Dekan Kartı',
      '2. Ay Tarot Akışı (1–4. Gün)',
      '3. Ay Tarot Akışı (5–7. Gün)',
      '4. Hermetik Niyet Mührü',
    ],
  },
  {
    id: 'WEEKLY_HD',
    title: '🧬 Human Design Kapı Geçişi',
    scheduleBadge: 'Geçişten 1 Akşam Önce',
    defaultSlides: [
      '1. Açılan Güneş & Dünya Kapısı (TSİ)',
      '2. Gölge → Armağan Dönüşümü',
      '3. 4 Tip İçin Karar Rehberi',
    ],
  },
  {
    id: 'WEEKLY_CALENDAR',
    title: '🗓️ Haftalık Takvim',
    scheduleBadge: 'Pazar Akşamı',
    defaultSlides: [
      '1. Şanslı & Dikkat Günleri Özeti',
      '2. Pazartesi • Salı • Çarşamba',
      '3. Perşembe • Cuma',
      '4. Cumartesi • Pazar',
    ],
  },
  {
    id: 'LUNATION_SPECIAL',
    title: '🌕 Yeniay / Dolunay Özel',
    scheduleBadge: '1 Gün Önceki Akşam',
    defaultSlides: [
      '1. Faz / Tutulma Künyesi',
      '2. Kolektif Mesaj & Ritüel',
      '3. 12 Yükselen Etkisi (Koç–Başak)',
      '4. 12 Yükselen Etkisi (Terazi–Balık)',
    ],
  },
];

const CONCEPT_LABELS: Record<string, string> = {
  DAILY_SKY: '🌌 Günün Gökyüzü',
  WEEKLY_RUNE: 'ᚱ 15° Güneş Runesi Geçişi',
  WEEKLY_TAROT: '🔮 10° Tarot Dekan Geçişi',
  WEEKLY_HD: '🧬 Human Design Kapı Geçişi',
  WEEKLY_CALENDAR: '🗓️ Haftalık Takvim',
  LUNATION_SPECIAL: '🌕 Yeniay/Dolunay Özel',
  DAILY_SKY_STORY: '📸 Hikaye: Günün Gökyüzü',
  WEEKLY_RUNE_STORY: '📸 Hikaye: Güneş Runesi Geçişi',
  WEEKLY_TAROT_STORY: '📸 Hikaye: Tarot Dekan Geçişi',
  WEEKLY_HD_STORY: '📸 Hikaye: Human Design Geçişi',
  WEEKLY_CALENDAR_STORY: '📸 Hikaye: Haftalık Takvim',
  LUNATION_SPECIAL_STORY: '📸 Hikaye: Yeniay/Dolunay',
};

interface MaskedIgSettings {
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
  enableAutoStory: boolean;
  enableCarouselMusic: boolean;
  carouselMusicPreset: MusicPresetId;
  customCarouselMusicUrl: string;
  igUserId: string;
  accessToken: string;
  hasAccessToken: boolean;
  appId: string;
  appSecret: string;
  hasAppSecret: boolean;
  publicBaseUrl: string;
  defaultHashtags: string;
  cronSecret: string;
  hasCronSecret: boolean;
  tokenExpiresAt: string | null;
  lastAutoPostDate: string | null;
}

interface IgPostLog {
  id: string;
  dateStr: string;
  conceptType?: string;
  triggerType: string;
  status: string;
  igMediaId: string | null;
  permalink: string | null;
  caption: string;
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

export default function AdminInstagramStudioPage() {
  const [activeConcept, setActiveConcept] = useState<ConceptId>('DAILY_SKY');
  const [targetDate, setTargetDate] = useState<string>(() => {
    if (typeof window !== 'undefined') {
      const q = new URLSearchParams(window.location.search).get('date');
      if (q && /^\d{4}-\d{2}-\d{2}$/.test(q)) return q;
    }
    return getLocalTodayStr();
  });
  const [targetTime, setTargetTime] = useState<string>(() => {
    if (typeof window !== 'undefined') {
      const q = new URLSearchParams(window.location.search).get('time');
      if (q && /^\d{2}:\d{2}$/.test(q)) return q;
    }
    return '09:00';
  });

  const [previewKey, setPreviewKey] = useState<number>(1);
  const [headline, setHeadline] = useState<string>('');
  const [subHeadline, setSubHeadline] = useState<string>('');
  const [caption, setCaption] = useState<string>('');
  const [slideTitles, setSlideTitles] = useState<string[]>(CONCEPT_TABS[0].defaultSlides);
  const [isConfigured, setIsConfigured] = useState<boolean>(false);

  const [settings, setSettings] = useState<MaskedIgSettings>({
    isEnabled: true,
    scheduleTime: '07:07',
    isConceptsEnabled: true,
    conceptScheduleTime: '19:07',
    lunationConflictTime: '20:07',
    enableWeeklyRune: true,
    enableWeeklyTarot: true,
    enableWeeklyHd: true,
    enableWeeklyCalendar: true,
    enableLunationSpecial: true,
    enableAutoStory: true,
    enableCarouselMusic: true,
    carouselMusicPreset: 'auto_chakra',
    customCarouselMusicUrl: '',
    igUserId: '',
    accessToken: '',
    hasAccessToken: false,
    appId: '',
    appSecret: '',
    hasAppSecret: false,
    publicBaseUrl: 'https://7layers.tr',
    defaultHashtags: '',
    cronSecret: '',
    hasCronSecret: false,
    tokenExpiresAt: null,
    lastAutoPostDate: null,
  });
  const [logs, setLogs] = useState<IgPostLog[]>([]);

  const [loadingPreview, setLoadingPreview] = useState<boolean>(true);
  const [publishing, setPublishing] = useState<boolean>(false);
  const [publishingStory, setPublishingStory] = useState<boolean>(false);
  const [sharingWhatsApp, setSharingWhatsApp] = useState<boolean>(false);
  const [isQuickShareMode, setIsQuickShareMode] = useState<boolean>(false);
  const [downloadingAll, setDownloadingAll] = useState<boolean>(false);
  const [copiedCaption, setCopiedCaption] = useState<boolean>(false);
  const [savingSettings, setSavingSettings] = useState<boolean>(false);
  const [testingConn, setTestingConn] = useState<boolean>(false);
  const [refreshingToken, setRefreshingToken] = useState<boolean>(false);
  const [deletingLogId, setDeletingLogId] = useState<string | null>(null);
  const [showSetupGuide, setShowSetupGuide] = useState<boolean>(false);
  const [uploadingMusic, setUploadingMusic] = useState<boolean>(false);
  const [musicPreviewNonce, setMusicPreviewNonce] = useState<number>(1);

  const [feedback, setFeedback] = useState<{
    type: 'success' | 'error';
    text: string;
    permalink?: string;
  } | null>(null);
  const [connInfo, setConnInfo] = useState<{
    ok: boolean;
    message: string;
  } | null>(null);

  const loadStudioData = useCallback(
    async (concept: ConceptId, dStr: string, tStr: string, overwriteCaption = true) => {
      setLoadingPreview(true);
      const tabFallback =
        CONCEPT_TABS.find((c) => c.id === concept)?.defaultSlides || CONCEPT_TABS[0].defaultSlides;
      setSlideTitles(tabFallback);
      try {
        let json: any;
        try {
          json = await apiFetch<any>(
            `/api/social/instagram-publish?concept=${encodeURIComponent(
              concept
            )}&date=${encodeURIComponent(dStr)}&time=${encodeURIComponent(tStr)}`,
            { cache: 'no-store' }
          );
        } catch {
          await new Promise((r) => setTimeout(r, 800));
          json = await apiFetch<any>(
            `/api/social/instagram-publish?concept=${encodeURIComponent(
              concept
            )}&date=${encodeURIComponent(dStr)}&time=${encodeURIComponent(tStr)}`,
            { cache: 'no-store' }
          );
        }
        if (json?.success && json.data) {
          setHeadline(json.data.headline || '');
          setSubHeadline(json.data.subHeadline || '');
          if (Array.isArray(json.data.slideTitles) && json.data.slideTitles.length > 0) {
            setSlideTitles(json.data.slideTitles);
          }
          if (overwriteCaption) {
            setCaption(json.data.defaultCaption || '');
          }
          setIsConfigured(Boolean(json.data.isConfigured));
          if (json.data.settings) setSettings(json.data.settings);
          if (Array.isArray(json.data.logs)) setLogs(json.data.logs);
          setPreviewKey((k) => k + 1);
        }
      } catch (err: any) {
        setFeedback({
          type: 'error',
          text: err?.message || 'Oturum süresi dolmuş olabilir; lütfen yeniden giriş yapın.',
        });
      } finally {
        setLoadingPreview(false);
      }
    },
    []
  );

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const sp = new URLSearchParams(window.location.search);
      if (sp.get('quickShare') === '1') {
        setIsQuickShareMode(true);
      }
    }
  }, []);

  useEffect(() => {
    void loadStudioData(activeConcept, targetDate, targetTime, true);
  }, [activeConcept, targetDate, targetTime, loadStudioData]);

  const handleCopyCaption = async () => {
    try {
      await navigator.clipboard.writeText(caption);
      setCopiedCaption(true);
      setTimeout(() => setCopiedCaption(false), 2500);
    } catch {
      // ignore
    }
  };

  const handleDownloadAllSlides = async () => {
    setDownloadingAll(true);
    try {
      await navigator.clipboard.writeText(caption).catch(() => {});
      setCopiedCaption(true);
      setTimeout(() => setCopiedCaption(false), 3000);

      for (let s = 1; s <= slideTitles.length; s++) {
        const url = `/api/social/instagram-card?concept=${encodeURIComponent(
          activeConcept
        )}&date=${encodeURIComponent(targetDate)}&time=${encodeURIComponent(
          targetTime
        )}&slide=${s}&download=1`;
        const res = await fetch(url);
        const blob = await res.blob();
        const blobUrl = window.URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = blobUrl;
        link.download = `7layers-${activeConcept.toLowerCase()}-${targetDate}-slayt-${s}.jpg`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        window.URL.revokeObjectURL(blobUrl);
        await new Promise((r) => setTimeout(r, 250));
      }
      setFeedback({
        type: 'success',
        text: `${slideTitles.length} slayt (1080×1350 JPG) cihazınıza indirildi ve gönderi açıklaması panoya kopyalandı!`,
      });
    } catch {
      setFeedback({
        type: 'error',
        text: 'Slaytlar indirilirken bir hata oluştu.',
      });
    } finally {
      setDownloadingAll(false);
    }
  };

  const handlePublishStoryNow = async () => {
    setPublishingStory(true);
    setFeedback(null);
    try {
      const json = await apiFetch<any>('/api/social/instagram-publish', {
        method: 'POST',
        body: JSON.stringify({
          mode: 'story',
          concept: activeConcept,
          dateStr: targetDate,
          timeStr: targetTime,
          slideNum: 1,
        }),
      });
      if (json?.success) {
        setFeedback({
          type: 'success',
          text: json?.data?.isVideo
            ? `${CONCEPT_LABELS[activeConcept]} tüm slaytlarıyla 9:16 seslendirmeli video olarak Instagram Hikayenizde (Story) yayınlandı!`
            : `${CONCEPT_LABELS[activeConcept]} 9:16 kapak görseli Instagram Hikayenizde (Story) yayınlandı!`,
        });
        void loadStudioData(activeConcept, targetDate, targetTime, false);
      } else {
        setFeedback({
          type: 'error',
          text: json?.error || 'Instagram Hikaye paylaşımı başarısız oldu.',
        });
      }
    } catch (err: any) {
      setFeedback({
        type: 'error',
        text: err?.message || 'Instagram Hikaye paylaşımı sırasında hata oluştu.',
      });
    } finally {
      setPublishingStory(false);
    }
  };

  const handleShareWhatsAppStatus = async (allSlides = false) => {
    setSharingWhatsApp(true);
    setFeedback(null);
    try {
      const shortStatusText = `✨ ${headline || CONCEPT_LABELS[activeConcept]}\n📲 Canlı Element Dengesi & Kişisel Haritanız: https://7layers.tr`;
      await navigator.clipboard.writeText(shortStatusText).catch(() => {});

      const count = allSlides ? slideTitles.length : 1;
      const files: File[] = [];
      const blobs: Array<{ blob: Blob; name: string }> = [];

      for (let s = 1; s <= count; s++) {
        const url = `/api/social/instagram-card?concept=${encodeURIComponent(
          activeConcept
        )}&date=${encodeURIComponent(targetDate)}&time=${encodeURIComponent(
          targetTime
        )}&slide=${s}&format=story`;
        const res = await fetch(url);
        if (!res.ok) throw new Error('9:16 Hikaye görseli hazırlanamadı.');
        const blob = await res.blob();
        const fileName = `7layers-${activeConcept.toLowerCase()}-${targetDate}-durum-${s}.jpg`;
        blobs.push({ blob, name: fileName });
        files.push(new File([blob], fileName, { type: 'image/jpeg' }));
      }

      const nav = navigator as Navigator & {
        canShare?: (data?: ShareData) => boolean;
      };

      if (typeof nav.share === 'function' && typeof nav.canShare === 'function' && nav.canShare({ files })) {
        await nav.share({
          files,
          title: headline || '7Layers Kozmik Rehber',
          text: shortStatusText,
        });
        setFeedback({
          type: 'success',
          text: '9:16 Durum görseli telefon paylaşım menüsüne aktarıldı (WhatsApp Business → Durumum seçerek gönderebilirsiniz).',
        });
        return;
      }

      // Masaüstü tarayıcı fallback: 9:16 görselleri indir ve kısa durum açıklamasını panoya kopyala
      for (const item of blobs) {
        const blobUrl = window.URL.createObjectURL(item.blob);
        const link = document.createElement('a');
        link.href = blobUrl;
        link.download = item.name;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        window.URL.revokeObjectURL(blobUrl);
        await new Promise((r) => setTimeout(r, 220));
      }

      setFeedback({
        type: 'success',
        text: `${blobs.length} adet 9:16 (1080×1920) WhatsApp Durum görseli indirildi ve durum linki panoya kopyalandı! (Telefondan açtığınızda doğrudan WhatsApp Business Durum ekranına aktarır.)`,
      });
    } catch (err: any) {
      if (err?.name !== 'AbortError') {
        setFeedback({
          type: 'error',
          text: err?.message || 'WhatsApp Durum paylaşım görseli hazırlanırken hata oluştu.',
        });
      }
    } finally {
      setSharingWhatsApp(false);
    }
  };

  const handleUploadCustomMusic = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setUploadingMusic(true);
    setFeedback(null);
    try {
      const fd = new FormData();
      fd.append('file', file);
      const json = await apiFetch<any>('/api/admin/instagram-music-upload', {
        method: 'POST',
        body: fd,
      });
      if (json?.success && json.data) {
        setSettings(json.data);
        setMusicPreviewNonce((n) => n + 1);
        setFeedback({
          type: 'success',
          text: `"${file.name}" özel kaydırmalı gönderi müziği olarak yüklendi ve aktif edildi!`,
        });
      } else {
        setFeedback({
          type: 'error',
          text: json?.error || 'Özel MP3 dosyası yüklenemedi.',
        });
      }
    } catch (err: any) {
      setFeedback({
        type: 'error',
        text: err?.message || 'MP3 yüklenirken hata oluştu.',
      });
    } finally {
      setUploadingMusic(false);
    }
  };

  const handlePublishNow = async () => {
    setPublishing(true);
    setFeedback(null);
    try {
      const json = await apiFetch<any>('/api/social/instagram-publish', {
        method: 'POST',
        body: JSON.stringify({
          concept: activeConcept,
          dateStr: targetDate,
          timeStr: targetTime,
          caption,
          withMusic: settings.enableCarouselMusic,
          musicPreset: settings.carouselMusicPreset,
        }),
      });
      if (!json?.success) {
        setFeedback({
          type: 'error',
          text: json?.error || 'Instagram paylaşımı başarısız oldu.',
        });
      } else {
        setFeedback({
          type: 'success',
          text: json.data?.isMusicCarousel
            ? `${CONCEPT_LABELS[activeConcept] || activeConcept} (${targetDate}) özel 7Layers müzikli kaydırmalı gönderisi Instagram hesabınızda başarıyla yayınlandı!`
            : `${CONCEPT_LABELS[activeConcept] || activeConcept} (${targetDate}) kaydırmalı gönderisi Instagram hesabınızda başarıyla yayınlandı!`,
          permalink: json.data?.permalink,
        });
        void loadStudioData(activeConcept, targetDate, targetTime, false);
      }
    } catch (err: any) {
      setFeedback({
        type: 'error',
        text: err?.message || 'Sunucu bağlantı hatası oluştu.',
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
      const json = await apiFetch<any>('/api/admin/instagram-settings', {
        method: 'POST',
        body: JSON.stringify(settings),
      });
      if (!json?.success) {
        setFeedback({
          type: 'error',
          text: json?.error || 'Ayarlar kaydedilemedi.',
        });
      } else {
        setSettings(json.data);
        setIsConfigured(Boolean(json.data.igUserId && json.data.hasAccessToken));
        setFeedback({
          type: 'success',
          text: 'Instagram sabah ve akşam konsept otomasyon ayarları başarıyla kaydedildi!',
        });
      }
    } catch (err: any) {
      setFeedback({
        type: 'error',
        text: err?.message || 'Ayarlar kaydedilirken ağ hatası oluştu.',
      });
    } finally {
      setSavingSettings(false);
    }
  };

  const handleTestConnection = async () => {
    setTestingConn(true);
    setConnInfo(null);
    try {
      const json = await apiFetch<any>('/api/admin/instagram-settings', {
        method: 'POST',
        body: JSON.stringify({
          action: 'test',
          igUserId: settings.igUserId,
          accessToken: settings.accessToken,
        }),
      });
      if (json?.ok && json.account) {
        setConnInfo({
          ok: true,
          message: `Bağlantı Başarılı! Hesap: @${json.account.username || json.account.id} (${
            json.account.name || 'Profesyonel Hesap'
          } • ${json.account.mediaCount ?? 0} gönderi)`,
        });
      } else {
        setConnInfo({
          ok: false,
          message: json?.error || 'Bağlantı doğrulanamadı.',
        });
      }
    } catch (err: any) {
      setConnInfo({
        ok: false,
        message: err?.message || 'Bağlantı testi sırasında hata oluştu.',
      });
    } finally {
      setTestingConn(false);
    }
  };

  const handleRefreshToken = async () => {
    setRefreshingToken(true);
    setConnInfo(null);
    try {
      const json = await apiFetch<any>('/api/admin/instagram-settings', {
        method: 'POST',
        body: JSON.stringify({ action: 'refresh_token' }),
      });
      if (json?.success) {
        if (json.data) setSettings(json.data);
        setConnInfo({
          ok: true,
          message: `Token süresi uzatıldı! Yeni bitiş: ${
            json.expiresAt ? new Date(json.expiresAt).toLocaleDateString('tr-TR') : '-'
          }`,
        });
      } else {
        setConnInfo({
          ok: false,
          message: json?.error || 'Token yenilenemedi.',
        });
      }
    } catch (err: any) {
      setConnInfo({
        ok: false,
        message: err?.message || 'Token yenileme hatası.',
      });
    } finally {
      setRefreshingToken(false);
    }
  };

  return (
    <div className="space-y-8">
      {/* Üst Başlık */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-white/10 pb-5">
        <div className="flex items-center gap-3.5">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-[#D4AF37]/20 to-[#0EA5E9]/20 border border-[#D4AF37]/40 flex items-center justify-center text-[#D4AF37]">
            <Camera size={24} />
          </div>
          <div>
            <h1 className="text-xl sm:text-2xl font-extrabold text-white">
              Instagram Çoklu Konsept Stüdyosu &amp; Otomasyon
            </h1>
            <p className="text-xs sm:text-sm text-mystic-text-muted">
              Sabah Günlük Gökyüzü + Akşam Haftalık Rune, Hermetik Tarot, Human Design Kapısı, Haftalık Takvim ve Yeniay/Dolunay Özel otomasyonu.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span
            className={`px-3 py-1.5 rounded-full text-xs font-bold border flex items-center gap-1.5 ${
              (settings.isEnabled || settings.isConceptsEnabled) && isConfigured
                ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-300'
                : isConfigured
                ? 'bg-sky-500/15 border-sky-500/40 text-sky-300'
                : 'bg-amber-500/15 border-amber-500/40 text-amber-300'
            }`}
          >
            <Clock size={13} />
            {isConfigured
              ? `Sabah ${settings.isEnabled ? settings.scheduleTime : 'Kapalı'} • Akşam ${
                  settings.isConceptsEnabled ? settings.conceptScheduleTime : 'Kapalı'
                }`
              : 'API Anahtarı Bekleniyor'}
          </span>
        </div>
      </div>

      {/* Bildirim Kutusu */}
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
          {feedback.permalink && (
            <a
              href={feedback.permalink}
              target="_blank"
              rel="noreferrer"
              className="px-3.5 py-1.5 rounded-xl bg-emerald-500/20 hover:bg-emerald-500/30 border border-emerald-400/40 text-xs font-bold text-emerald-200 flex items-center gap-1.5 shrink-0"
            >
              <span>Gönderiyi Instagram&apos;da Aç</span>
              <ExternalLink size={13} />
            </a>
          )}
        </div>
      )}

      {/* BÖLÜM 1: 6 KONSEPT SEÇİCİ & CANLI TASARIM STÜDYOSU */}
      <div className="bg-[#0A0E17] border border-white/10 rounded-3xl p-5 sm:p-6 space-y-6 shadow-2xl">
        {/* Konsept Sekmeleri */}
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
                    ? 'bg-gradient-to-br from-[#D4AF37]/25 to-[#0EA5E9]/20 border-[#D4AF37] shadow-lg'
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

        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-white/10 pb-4">
          <div>
            <span className="text-[11px] uppercase tracking-widest font-extrabold text-[#D4AF37] flex items-center gap-1.5">
              <Sparkles size={13} /> {slideTitles.length} Slayt • 1080×1350 (4:5 Dikey Kaydırmalı Carousel)
            </span>
            <h2 className="text-base sm:text-lg font-bold text-white mt-0.5">
              {loadingPreview ? 'Tasarım Hesaplanıyor...' : headline || 'Konsept Tasarımı'}
            </h2>
            {subHeadline && <p className="text-xs text-sky-400 mt-0.5">{subHeadline}</p>}
          </div>

          {/* Tarih Seçici */}
          <div className="flex flex-wrap items-center gap-2">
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
              className="bg-black/60 border border-white/15 rounded-xl px-3 py-2 text-xs sm:text-sm text-white focus:outline-none focus:border-[#D4AF37]"
            />
            {activeConcept === 'DAILY_SKY' && (
              <input
                type="time"
                value={targetTime}
                onChange={(e) => e.target.value && setTargetTime(e.target.value)}
                className="bg-black/60 border border-white/15 rounded-xl px-2.5 py-2 text-xs sm:text-sm text-white focus:outline-none focus:border-[#D4AF37]"
              />
            )}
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

        {/* Slayt Görsel Önizleme Izgarası */}
        <div
          className={`grid grid-cols-1 sm:grid-cols-2 ${
            slideTitles.length === 3 ? 'xl:grid-cols-3' : 'xl:grid-cols-4'
          } gap-4`}
        >
          {slideTitles.map((slTitle, idx) => {
            const slideNum = idx + 1;
            const imgSrc = `/api/social/instagram-card?concept=${encodeURIComponent(
              activeConcept
            )}&date=${encodeURIComponent(targetDate)}&time=${encodeURIComponent(
              targetTime
            )}&slide=${slideNum}&k=${previewKey}`;
            const dlHref = `/api/social/instagram-card?concept=${encodeURIComponent(
              activeConcept
            )}&date=${encodeURIComponent(targetDate)}&time=${encodeURIComponent(
              targetTime
            )}&slide=${slideNum}&download=1`;

            return (
              <div
                key={`${activeConcept}-${slideNum}`}
                className="bg-black/60 border border-white/10 rounded-2xl p-2.5 flex flex-col justify-between gap-2.5"
              >
                <div className="flex items-center justify-between px-1 gap-1.5">
                  <span className="text-[11px] font-bold text-white/85 truncate">{slTitle}</span>
                  <div className="flex items-center gap-2 shrink-0">
                    <a
                      href={`${dlHref}&format=story`}
                      className="text-[10px] font-bold text-emerald-400 hover:underline"
                      title="9:16 Hikaye / WhatsApp Durum boyutunda indir (1080×1920)"
                    >
                      9:16
                    </a>
                    <a
                      href={dlHref}
                      className="text-[11px] font-bold text-[#0EA5E9] hover:underline"
                    >
                      İndir
                    </a>
                  </div>
                </div>
                <div className="relative aspect-[4/5] w-full rounded-xl overflow-hidden bg-black/80 border border-white/10">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={imgSrc}
                    alt={slTitle}
                    className="w-full h-full object-cover"
                    loading="eager"
                  />
                </div>
              </div>
            );
          })}
        </div>

        {/* Açıklama (Caption) & Tek Tuş Aksiyonları */}
        <div className="space-y-3 pt-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <label className="text-xs font-extrabold uppercase tracking-wider text-white/80">
              Hazır Instagram Gönderi Açıklaması &amp; Etiketler
            </label>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => void loadStudioData(activeConcept, targetDate, targetTime, true)}
                disabled={loadingPreview}
                className="px-3 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-semibold text-white/80 flex items-center gap-1.5 cursor-pointer"
              >
                <RefreshCw size={12} className={loadingPreview ? 'animate-spin' : ''} />
                <span>Metni Otomatik Yenile</span>
              </button>
              <button
                type="button"
                onClick={handleCopyCaption}
                className="px-3 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-semibold text-[#FDE68A] flex items-center gap-1.5 cursor-pointer"
              >
                {copiedCaption ? <Check size={13} /> : <Copy size={13} />}
                <span>{copiedCaption ? 'Kopyalandı!' : 'Metni Kopyala'}</span>
              </button>
            </div>
          </div>

          <textarea
            rows={9}
            value={caption}
            onChange={(e) => setCaption(e.target.value)}
            className="w-full bg-black/60 border border-white/15 rounded-2xl p-4 text-xs sm:text-sm text-gray-200 leading-relaxed focus:outline-none focus:border-[#D4AF37]"
          />

          {/* Kaydırmalı Gönderi 7Layers Özel Müzik Seçici & Canlı Ses Önizleme Kutusu */}
          <div className="bg-gradient-to-br from-[#D4AF37]/10 via-black/60 to-[#0EA5E9]/10 border border-[#D4AF37]/35 rounded-2xl p-4 space-y-3.5">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
              <label className="flex items-start sm:items-center gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={settings.enableCarouselMusic}
                  onChange={(e) =>
                    setSettings((s) => ({ ...s, enableCarouselMusic: e.target.checked }))
                  }
                  className="w-5 h-5 accent-[#D4AF37] rounded cursor-pointer mt-0.5 sm:mt-0"
                />
                <div>
                  <span className="text-xs sm:text-sm font-extrabold text-white flex items-center gap-2">
                    <Music size={15} className="text-[#D4AF37]" />
                    Kaydırmalı Gönderilere 7Layers Özel Müziği Göm (Müzikli Video Carousel)
                  </span>
                  <span className="text-[11px] text-mystic-text-muted block mt-0.5">
                    Açık olduğunda her 1080×1350 slayt 12 sn müzikli video slayt olarak yüklenir; hem tek tuş hem otomatik (cron) paylaşımlarda telifsiz çalar.
                  </span>
                </div>
              </label>

              <label className="px-3.5 py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/15 text-xs font-bold text-[#FDE68A] flex items-center gap-2 cursor-pointer self-start md:self-auto shrink-0">
                {uploadingMusic ? (
                  <Loader2 size={14} className="animate-spin" />
                ) : (
                  <Upload size={14} />
                )}
                <span>{uploadingMusic ? 'MP3 Yükleniyor...' : 'Özel MP3 Yükle'}</span>
                <input
                  type="file"
                  accept="audio/mpeg,audio/mp3,.mp3"
                  onChange={handleUploadCustomMusic}
                  disabled={uploadingMusic}
                  className="hidden"
                />
              </label>
            </div>

            {settings.enableCarouselMusic && (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 pt-1 items-center">
                <div>
                  <label className="block text-[11px] font-bold text-white/75 mb-1">
                    Aktif Gönderi Müzik Teması (Kaydettiğinizde Otomatik Paylaşımlarda da Kullanılır)
                  </label>
                  <select
                    value={settings.carouselMusicPreset}
                    onChange={(e) =>
                      setSettings((s) => ({
                        ...s,
                        carouselMusicPreset: e.target.value as MusicPresetId,
                      }))
                    }
                    className="w-full bg-black/75 border border-white/15 rounded-xl px-3 py-2.5 text-xs sm:text-sm text-white focus:outline-none focus:border-[#D4AF37]"
                  >
                    {MUSIC_PRESET_OPTIONS.map((opt) => (
                      <option key={opt.id} value={opt.id} className="bg-[#0A0E17] text-white">
                        {opt.label}
                      </option>
                    ))}
                  </select>
                  <p className="text-[11px] text-white/55 mt-1">
                    {
                      MUSIC_PRESET_OPTIONS.find((o) => o.id === settings.carouselMusicPreset)
                        ?.desc
                    }
                    {settings.carouselMusicPreset === 'custom_mp3' &&
                      !settings.customCarouselMusicUrl &&
                      ' (Henüz özel MP3 yüklenmedi; yüklenene kadar otomatik çakra ambiyansı çalar.)'}
                  </p>
                </div>

                <div className="bg-black/60 border border-white/10 rounded-xl p-2.5 space-y-1.5">
                  <div className="flex items-center justify-between px-1">
                    <span className="text-[11px] font-bold text-[#FDE68A] flex items-center gap-1.5">
                      <Volume2 size={13} /> Seçili Konsept Müziğini Dinle (Ön İzleme)
                    </span>
                    <a
                      href={`/api/social/instagram-music?concept=${encodeURIComponent(
                        activeConcept
                      )}&date=${encodeURIComponent(targetDate)}&preset=${encodeURIComponent(
                        settings.carouselMusicPreset
                      )}&download=1`}
                      className="text-[11px] font-bold text-sky-400 hover:underline"
                    >
                      MP3 İndir
                    </a>
                  </div>
                  <audio
                    key={`${activeConcept}-${targetDate}-${settings.carouselMusicPreset}-${musicPreviewNonce}`}
                    controls
                    preload="none"
                    className="w-full h-9"
                    src={`/api/social/instagram-music?concept=${encodeURIComponent(
                      activeConcept
                    )}&date=${encodeURIComponent(targetDate)}&preset=${encodeURIComponent(
                      settings.carouselMusicPreset
                    )}&v=${musicPreviewNonce}`}
                  />
                </div>
              </div>
            )}
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 pt-2">
            <button
              type="button"
              disabled={publishing}
              onClick={handlePublishNow}
              className="flex-1 bg-gradient-to-r from-[#D4AF37] via-[#F59E0B] to-[#D4AF37] hover:opacity-95 text-black font-extrabold py-4 px-6 rounded-2xl shadow-lg flex items-center justify-center gap-2.5 text-sm cursor-pointer disabled:opacity-50"
            >
              {publishing ? (
                <>
                  <Loader2 size={18} className="animate-spin" />
                  <span>
                    {settings.enableCarouselMusic
                      ? `${slideTitles.length} Müzikli Video Slayt Hazırlanıp Instagram'a Yayınlanıyor (~25-40 sn)...`
                      : `${slideTitles.length} Slayt Instagram'a Yüklenip Yayınlanıyor...`}
                  </span>
                </>
              ) : (
                <>
                  <Send size={18} />
                  <span>
                    🚀 Seçili Konsepti ({CONCEPT_LABELS[activeConcept]}){' '}
                    {settings.enableCarouselMusic ? '🎵 Müzikli ' : ''}Tek Tuşla Yayınla
                  </span>
                </>
              )}
            </button>

            <button
              type="button"
              disabled={downloadingAll}
              onClick={handleDownloadAllSlides}
              className="sm:w-auto bg-white/5 hover:bg-white/10 border border-white/15 text-white font-bold py-4 px-5 rounded-2xl flex items-center justify-center gap-2 text-xs sm:text-sm cursor-pointer disabled:opacity-50"
            >
              {downloadingAll ? (
                <Loader2 size={16} className="animate-spin" />
              ) : (
                <Download size={16} className="text-[#0EA5E9]" />
              )}
              <span>{slideTitles.length} Slaytı İndir &amp; Metni Kopyala</span>
            </button>
          </div>

          {/* 9:16 Instagram Hikaye (Story) & WhatsApp Business Durum Hızlı Paylaşım Satırı */}
          <div
            className={`grid grid-cols-1 md:grid-cols-3 gap-3 pt-2 ${
              isQuickShareMode
                ? 'p-3.5 rounded-2xl bg-emerald-950/35 border border-emerald-400/50 shadow-lg'
                : ''
            }`}
          >
            <button
              type="button"
              disabled={publishingStory}
              onClick={handlePublishStoryNow}
              className="bg-gradient-to-r from-pink-600/85 to-purple-600/85 hover:opacity-95 border border-pink-400/40 text-white font-extrabold py-3.5 px-4 rounded-2xl flex items-center justify-center gap-2 text-xs sm:text-sm cursor-pointer disabled:opacity-50"
            >
              {publishingStory ? (
                <>
                  <Loader2 size={16} className="animate-spin" />
                  <span>Sesli Hikaye Hazırlanıp Yayınlanıyor...</span>
                </>
              ) : (
                <>
                  <Camera size={16} />
                  <span>🎬🎙️ Instagram Sesli Hikaye (Story) Yayınla</span>
                </>
              )}
            </button>

            <button
              type="button"
              disabled={sharingWhatsApp}
              onClick={() => void handleShareWhatsAppStatus(false)}
              className="bg-emerald-600/25 hover:bg-emerald-600/35 border border-emerald-400/50 text-emerald-200 font-extrabold py-3.5 px-4 rounded-2xl flex items-center justify-center gap-2 text-xs sm:text-sm cursor-pointer disabled:opacity-50"
            >
              {sharingWhatsApp ? (
                <Loader2 size={16} className="animate-spin" />
              ) : (
                <Share2 size={16} className="text-emerald-400" />
              )}
              <span>🟢 WhatsApp Durum&apos;a Gönder (Kapak 9:16)</span>
            </button>

            <button
              type="button"
              disabled={sharingWhatsApp}
              onClick={() => void handleShareWhatsAppStatus(true)}
              className="bg-emerald-950/50 hover:bg-emerald-900/50 border border-emerald-500/35 text-emerald-100 font-bold py-3.5 px-4 rounded-2xl flex items-center justify-center gap-2 text-xs sm:text-sm cursor-pointer disabled:opacity-50"
            >
              <Smartphone size={16} className="text-emerald-400" />
              <span>🟢 Tüm Slaytları (9:16) Durum&apos;a Gönder</span>
            </button>
          </div>
        </div>
      </div>

      {/* BÖLÜM 2: SABAH & AKŞAM OTOMATİK PAYLAŞIM TAKVİMİ + API AYARLARI */}
      <form
        onSubmit={handleSaveSettings}
        className="bg-[#0A0E17] border border-white/10 rounded-3xl p-5 sm:p-6 space-y-6 shadow-xl"
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-white/10 pb-4">
          <div className="flex items-center gap-2.5">
            <Settings size={20} className="text-[#0EA5E9]" />
            <div>
              <h2 className="text-base sm:text-lg font-bold text-white">
                Otomatik Yayın Takvimi &amp; Instagram API Ayarları
              </h2>
              <p className="text-xs text-mystic-text-muted">
                Sabah günlük gökyüzü kuşağı ile akşam haftalık/özel gün konsept kuşağını ayrı ayrı yönetebilirsiniz.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setShowSetupGuide((v) => !v)}
            className="px-3.5 py-2 rounded-xl bg-[#0EA5E9]/15 hover:bg-[#0EA5E9]/25 border border-[#0EA5E9]/35 text-xs font-bold text-sky-300 flex items-center gap-1.5 self-start sm:self-auto cursor-pointer"
          >
            <span>📘 Meta / Instagram Bağlantı Rehberi</span>
            {showSetupGuide ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
          </button>
        </div>

        {showSetupGuide && (
          <div className="bg-sky-950/30 border border-sky-500/30 rounded-2xl p-4 sm:p-5 space-y-2 text-xs sm:text-sm text-gray-200 leading-relaxed">
            <p className="font-extrabold text-sky-300">Meta Graph API Otomasyon Özeti:</p>
            <p className="text-gray-300">
              <code>developers.facebook.com</code> panelinden alınan <strong>Instagram Account ID</strong> ve ömür boyu / uzun ömürlü <strong>Access Token</strong> ile sistem 7/24 sunucu üzerinden otomatik görsel üretip paylaşım yapar.
            </p>
          </div>
        )}

        {/* 1. Kuşak: Sabah Günlük Gökyüzü */}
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
                1. Kuşak (Her Sabah): Günün Kozmik Gökyüzü Rehberi
              </span>
              <span className="text-xs text-mystic-text-muted">
                Her gün belirlenen sabah saatinde 5 slaytlık Element, Çakra, 8 Boyutlu Pusula, Günün Birleşik Kadim Mührü (HD • Rune • Tarot), Fırsat &amp; Dikkat analizi paylaşılır.
              </span>
            </div>
          </label>

          <div>
            <label className="block text-xs text-mystic-text-muted mb-1 font-semibold">
              Sabah Paylaşım Saati (TR)
            </label>
            <input
              type="time"
              value={settings.scheduleTime}
              onChange={(e) => setSettings((s) => ({ ...s, scheduleTime: e.target.value }))}
              className="w-full bg-black/70 border border-white/15 rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-[#D4AF37]"
            />
          </div>
        </div>

        {/* 2. Kuşak: Akşam Haftalık & Özel Gün Konseptleri */}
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
                  2. Kuşak (Akşam • TSİ): Gerçek Astronomik Geçiş Arifeleri &amp; Pazar Takvimi
                </span>
                <span className="text-xs text-mystic-text-muted">
                  Sabit yapay gün yok! HD Kapısı (~5.7 gün), 10° Tarot Dekanı (~10 gün), 15° Güneş Runesi (~15 gün) ve Yeniay/Dolunay başlamadan 1 akşam önce + Pazar Haftalık Takvim.
                </span>
              </div>
            </label>

            <div>
              <label className="block text-xs text-mystic-text-muted mb-1 font-semibold">
                Akşam Konsept Saati (TR)
              </label>
              <input
                type="time"
                value={settings.conceptScheduleTime}
                onChange={(e) =>
                  setSettings((s) => ({ ...s, conceptScheduleTime: e.target.value }))
                }
                className="w-full bg-black/70 border border-white/15 rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-[#0EA5E9]"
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
                className="w-full bg-black/70 border border-white/15 rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-[#0EA5E9]"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2.5 pt-2 border-t border-white/10">
            <label className="flex items-center gap-2.5 bg-black/50 border border-white/10 rounded-xl px-3 py-2.5 cursor-pointer">
              <input
                type="checkbox"
                checked={settings.enableWeeklyRune}
                onChange={(e) =>
                  setSettings((s) => ({ ...s, enableWeeklyRune: e.target.checked }))
                }
                className="w-4 h-4 accent-[#F59E0B]"
              />
              <div className="text-xs">
                <div className="font-bold text-white">ᚱ 15° Rune Geçişi</div>
                <div className="text-[10px] text-white/50">1 Akşam Önce (~15g)</div>
              </div>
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
              <div className="text-xs">
                <div className="font-bold text-white">🔮 10° Tarot Geçişi</div>
                <div className="text-[10px] text-white/50">1 Akşam Önce (~10g)</div>
              </div>
            </label>

            <label className="flex items-center gap-2.5 bg-black/50 border border-white/10 rounded-xl px-3 py-2.5 cursor-pointer">
              <input
                type="checkbox"
                checked={settings.enableWeeklyHd}
                onChange={(e) =>
                  setSettings((s) => ({ ...s, enableWeeklyHd: e.target.checked }))
                }
                className="w-4 h-4 accent-[#0EA5E9]"
              />
              <div className="text-xs">
                <div className="font-bold text-white">🧬 HD Kapı Geçişi</div>
                <div className="text-[10px] text-white/50">1 Akşam Önce (~5.7g)</div>
              </div>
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
              <div className="text-xs">
                <div className="font-bold text-white">🗓️ Pazar: Takvim</div>
                <div className="text-[10px] text-white/50">Yeni Hafta Özeti</div>
              </div>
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
              <div className="text-xs">
                <div className="font-bold text-white">🌕 Yeniay/Dolunay</div>
                <div className="text-[10px] text-white/50">1 Gün Önceki Akşam</div>
              </div>
            </label>
          </div>
        </div>

        {/* 3. Kuşak: Otomatik 9:16 Instagram Hikaye (Stories) */}
        <div className="bg-black/45 border border-pink-500/30 rounded-2xl p-4">
          <label className="flex items-center gap-3 cursor-pointer">
            <input
              type="checkbox"
              checked={settings.enableAutoStory}
              onChange={(e) => setSettings((s) => ({ ...s, enableAutoStory: e.target.checked }))}
              className="w-5 h-5 accent-pink-500 rounded cursor-pointer"
            />
            <div>
              <span className="text-sm font-extrabold text-white block">
                3. Kuşak: Otomatik 9:16 Seslendirmeli Instagram Hikaye (Video Story) Eşzamanlı Paylaşım
              </span>
              <span className="text-xs text-mystic-text-muted">
                Sabah (07:07) ve akşam (19:07 / 20:07) gönderileri otomatik yayınlandığında, YouTube Shorts ile aynı Türkçe seslendirmeli + Solfeggio Hz frekanslı 9:16 videoyu resmi Meta Graph API (<code>media_type=STORIES</code>) üzerinden otomatik olarak Instagram Hikayenizde de paylaşır. WhatsApp Business Durum için ise üstteki <strong>&ldquo;🟢 WhatsApp Durum&apos;a Gönder&rdquo;</strong> butonunu telefondan tek dokunuşla (%0 numara kapanma riskiyle) kullanabilirsiniz.
              </span>
            </div>
          </label>
        </div>

        {/* API Kimlik Bilgileri */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs text-mystic-text-muted mb-1 font-semibold">
              Instagram Business / Creator Account ID
            </label>
            <input
              type="text"
              placeholder="Örn: 17841424078371362"
              value={settings.igUserId}
              onChange={(e) => setSettings((s) => ({ ...s, igUserId: e.target.value }))}
              className="w-full bg-black/60 border border-white/15 rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-[#0EA5E9]"
            />
          </div>

          <div>
            <label className="block text-xs text-mystic-text-muted mb-1 font-semibold">
              Canlı Site Genel URL
            </label>
            <input
              type="url"
              placeholder="https://7layers.tr"
              value={settings.publicBaseUrl}
              onChange={(e) => setSettings((s) => ({ ...s, publicBaseUrl: e.target.value }))}
              className="w-full bg-black/60 border border-white/15 rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-[#0EA5E9]"
            />
          </div>

          <div className="md:col-span-2">
            <label className="block text-xs text-mystic-text-muted mb-1 font-semibold">
              Meta / Instagram Access Token
            </label>
            <input
              type="password"
              placeholder="EAA... veya IGA... Access Token"
              value={settings.accessToken}
              onChange={(e) => setSettings((s) => ({ ...s, accessToken: e.target.value }))}
              className="w-full bg-black/60 border border-white/15 rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-[#0EA5E9]"
            />
          </div>

          <div className="md:col-span-2">
            <label className="block text-xs text-mystic-text-muted mb-1 font-semibold">
              Varsayılan Instagram Hashtag&apos;leri
            </label>
            <input
              type="text"
              value={settings.defaultHashtags}
              onChange={(e) => setSettings((s) => ({ ...s, defaultHashtags: e.target.value }))}
              className="w-full bg-black/60 border border-white/15 rounded-xl px-3.5 py-2.5 text-xs sm:text-sm text-white focus:outline-none focus:border-[#0EA5E9]"
            />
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

        <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              disabled={testingConn}
              onClick={handleTestConnection}
              className="px-4 py-2.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/15 text-xs font-bold text-white flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
            >
              {testingConn ? (
                <Loader2 size={14} className="animate-spin" />
              ) : (
                <ShieldCheck size={14} className="text-emerald-400" />
              )}
              <span>Bağlantıyı Test Et</span>
            </button>

            {settings.hasAccessToken && (
              <button
                type="button"
                disabled={refreshingToken}
                onClick={handleRefreshToken}
                className="px-4 py-2.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/15 text-xs font-bold text-sky-300 flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
              >
                {refreshingToken ? (
                  <Loader2 size={14} className="animate-spin" />
                ) : (
                  <RefreshCw size={14} />
                )}
                <span>Token Yenile</span>
              </button>
            )}
          </div>

          <button
            type="submit"
            disabled={savingSettings}
            className="px-6 py-3 rounded-xl bg-[#0EA5E9] hover:bg-[#38BDF8] text-black font-extrabold text-xs sm:text-sm flex items-center gap-2 cursor-pointer disabled:opacity-50"
          >
            {savingSettings ? <Loader2 size={16} className="animate-spin" /> : <Check size={16} />}
            <span>Tüm Otomasyon Ayarlarını Kaydet</span>
          </button>
        </div>
      </form>

      {/* BÖLÜM 3: PAYLAŞIM TARİHÇESİ */}
      <div className="bg-[#0A0E17] border border-white/10 rounded-3xl p-5 sm:p-6 space-y-4">
        <h3 className="text-sm sm:text-base font-bold text-white">
          Son Instagram Paylaşımları ({logs.length})
        </h3>
        {logs.length === 0 ? (
          <p className="text-xs text-mystic-text-muted">
            Henüz kayıtlı bir Instagram paylaşımı bulunmuyor.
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
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#D4AF37]/15 text-[#FDE68A] border border-[#D4AF37]/30">
                      {CONCEPT_LABELS[log.conceptType || 'DAILY_SKY'] || log.conceptType}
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
                      {log.triggerType === 'cron' ? '⏰ Otomatik Zamanlayıcı' : '👆 Admin Tek Tuş'} •{' '}
                      {new Date(log.createdAt).toLocaleString('tr-TR')}
                    </span>
                  </div>
                  {log.errorMessage && (
                    <p className="text-xs text-rose-300">{log.errorMessage}</p>
                  )}
                </div>

                <div className="flex items-center gap-3 shrink-0">
                  {log.permalink && (
                    <a
                      href={log.permalink}
                      target="_blank"
                      rel="noreferrer"
                      className="text-xs font-bold text-[#D4AF37] hover:underline flex items-center gap-1"
                    >
                      <span>Instagram&apos;da Gör</span>
                      <ExternalLink size={13} />
                    </a>
                  )}

                  <button
                    type="button"
                    disabled={deletingLogId === log.id}
                    onClick={async () => {
                      if (!window.confirm('Bu paylaşım kaydını geçmişten silmek istediğinize emin misiniz?')) {
                        return;
                      }
                      setDeletingLogId(log.id);
                      try {
                        const res = await apiFetch<{ success: boolean; logs?: IgPostLog[] }>(
                          `/api/admin/instagram-settings?logId=${encodeURIComponent(log.id)}`,
                          { method: 'DELETE' }
                        );
                        if (Array.isArray(res?.logs)) {
                          setLogs(res.logs);
                        } else {
                          setLogs((prev) => prev.filter((item) => item.id !== log.id));
                        }
                      } catch (err: any) {
                        setFeedback({
                          type: 'error',
                          text: err?.message || 'Kayıt silinemedi.',
                        });
                      } finally {
                        setDeletingLogId(null);
                      }
                    }}
                    className="px-2.5 py-1 rounded-lg bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/30 text-[11px] font-bold text-rose-300 flex items-center gap-1 cursor-pointer disabled:opacity-50"
                    title="Kaydı Sil (Otomatik yayın sayacını sıfırlar)"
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

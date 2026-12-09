'use client';

import React, { useEffect, useState, useCallback } from 'react';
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
} from 'lucide-react';

interface MaskedIgSettings {
  isEnabled: boolean;
  scheduleTime: string;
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

const SLIDE_TITLES = [
  { num: 1, title: '1. Kapak: Hava Durumu, Element & Çakra' },
  { num: 2, title: '2. 8 Boyutlu Yaşam & Yetkinlik Pusulası' },
  { num: 3, title: '3. Bugünün Fırsatları & Destekleri' },
  { num: 4, title: '4. Dikkat Edilmesi Gerekenler & Çağrı' },
];

export default function AdminInstagramStudioPage() {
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
  const [isConfigured, setIsConfigured] = useState<boolean>(false);

  const [settings, setSettings] = useState<MaskedIgSettings>({
    isEnabled: false,
    scheduleTime: '08:30',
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
  const [downloadingAll, setDownloadingAll] = useState<boolean>(false);
  const [copiedCaption, setCopiedCaption] = useState<boolean>(false);
  const [savingSettings, setSavingSettings] = useState<boolean>(false);
  const [testingConn, setTestingConn] = useState<boolean>(false);
  const [refreshingToken, setRefreshingToken] = useState<boolean>(false);
  const [showSetupGuide, setShowSetupGuide] = useState<boolean>(false);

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
    async (dStr: string, tStr: string, overwriteCaption = true) => {
      setLoadingPreview(true);
      try {
        const res = await fetch(
          `/api/social/instagram-publish?date=${encodeURIComponent(
            dStr
          )}&time=${encodeURIComponent(tStr)}`,
          { credentials: 'include', cache: 'no-store' }
        );
        const json = await res.json();
        if (res.ok && json?.success && json.data) {
          setHeadline(json.data.headline || '');
          setSubHeadline(json.data.subHeadline || '');
          if (overwriteCaption) {
            setCaption(json.data.defaultCaption || '');
          }
          setIsConfigured(Boolean(json.data.isConfigured));
          if (json.data.settings) setSettings(json.data.settings);
          if (Array.isArray(json.data.logs)) setLogs(json.data.logs);
          setPreviewKey((k) => k + 1);
        }
      } catch (err) {
        console.error('Studio data load error:', err);
      } finally {
        setLoadingPreview(false);
      }
    },
    []
  );

  useEffect(() => {
    void loadStudioData(targetDate, targetTime, true);
  }, [targetDate, targetTime, loadStudioData]);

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

      for (const s of [1, 2, 3, 4]) {
        const url = `/api/social/instagram-card?date=${encodeURIComponent(
          targetDate
        )}&time=${encodeURIComponent(targetTime)}&slide=${s}&download=1`;
        const res = await fetch(url);
        const blob = await res.blob();
        const blobUrl = window.URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = blobUrl;
        link.download = `7layers-gokyuzu-${targetDate}-slayt-${s}.jpg`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        window.URL.revokeObjectURL(blobUrl);
        await new Promise((r) => setTimeout(r, 250));
      }
      setFeedback({
        type: 'success',
        text: '4 slayt (1080×1350 JPG) cihazınıza indirildi ve gönderi açıklaması panoya kopyalandı!',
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

  const handlePublishNow = async () => {
    setPublishing(true);
    setFeedback(null);
    try {
      const res = await fetch('/api/social/instagram-publish', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          dateStr: targetDate,
          timeStr: targetTime,
          caption,
        }),
      });
      const json = await res.json();
      if (!res.ok || !json?.success) {
        setFeedback({
          type: 'error',
          text: json?.error || 'Instagram paylaşımı başarısız oldu.',
        });
      } else {
        setFeedback({
          type: 'success',
          text: `${targetDate} tarihli 4 slaytlık kaydırmalı gönderi Instagram hesabınızda başarıyla yayınlandı!`,
          permalink: json.data?.permalink,
        });
        void loadStudioData(targetDate, targetTime, false);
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
      const res = await fetch('/api/admin/instagram-settings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(settings),
      });
      const json = await res.json();
      if (!res.ok || !json?.success) {
        setFeedback({
          type: 'error',
          text: json?.error || 'Ayarlar kaydedilemedi.',
        });
      } else {
        setSettings(json.data);
        setIsConfigured(Boolean(json.data.igUserId && json.data.hasAccessToken));
        setFeedback({
          type: 'success',
          text: json.data.isEnabled
            ? `Instagram otomasyon ayarları kaydedildi! Sistem her gün saat ${json.data.scheduleTime}'da otomatik paylaşım yapacak.`
            : 'Instagram bağlantı ayarları başarıyla kaydedildi.',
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
      const res = await fetch('/api/admin/instagram-settings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          action: 'test',
          igUserId: settings.igUserId,
          accessToken: settings.accessToken,
        }),
      });
      const json = await res.json();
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
      const res = await fetch('/api/admin/instagram-settings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ action: 'refresh_token' }),
      });
      const json = await res.json();
      if (res.ok && json?.success) {
        if (json.data) setSettings(json.data);
        setConnInfo({
          ok: true,
          message: `Token süresi 60 gün uzatıldı! Yeni bitiş: ${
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
              Instagram Gönderi Stüdyosu &amp; Günlük Otomasyon
            </h1>
            <p className="text-xs sm:text-sm text-mystic-text-muted">
              Anlık Gökyüzü (Element, Çakra, 8 Boyutlu Pusula, Fırsatlar &amp; Dikkat) verilerini 4 slaytlık kaydırmalı gönderi olarak tek tuşla veya her gün otomatik yayınlayın.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <span
            className={`px-3 py-1.5 rounded-full text-xs font-bold border flex items-center gap-1.5 ${
              settings.isEnabled && isConfigured
                ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-300'
                : isConfigured
                ? 'bg-sky-500/15 border-sky-500/40 text-sky-300'
                : 'bg-amber-500/15 border-amber-500/40 text-amber-300'
            }`}
          >
            <Clock size={13} />
            {settings.isEnabled && isConfigured
              ? `Otomatik Paylaşım Aktif (Her Gün ${settings.scheduleTime})`
              : isConfigured
              ? 'API Bağlı (Tek Tuş Modu)'
              : 'Tasarım Hazır (API Anahtarı Bekleniyor)'}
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

      {/* BÖLÜM 1: CANLI TASARIM STÜDYOSU & TEK TUŞLA PAYLAŞ */}
      <div className="bg-[#0A0E17] border border-white/10 rounded-3xl p-5 sm:p-6 space-y-6 shadow-2xl">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-white/10 pb-4">
          <div>
            <span className="text-[11px] uppercase tracking-widest font-extrabold text-[#D4AF37] flex items-center gap-1.5">
              <Sparkles size={13} /> 1080×1350 (4:5 Dikey Kaydırmalı Carousel)
            </span>
            <h2 className="text-base sm:text-lg font-bold text-white mt-0.5">
              {headline || 'Günün Gökyüzü Tasarımı Yükleniyor...'}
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
            <input
              type="time"
              value={targetTime}
              onChange={(e) => e.target.value && setTargetTime(e.target.value)}
              className="bg-black/60 border border-white/15 rounded-xl px-2.5 py-2 text-xs sm:text-sm text-white focus:outline-none focus:border-[#D4AF37]"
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

        {/* 4 Slayt Görsel Önizleme Izgarası */}
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
          {SLIDE_TITLES.map((sl) => {
            const imgSrc = `/api/social/instagram-card?date=${encodeURIComponent(
              targetDate
            )}&time=${encodeURIComponent(targetTime)}&slide=${sl.num}&k=${previewKey}`;
            const dlHref = `/api/social/instagram-card?date=${encodeURIComponent(
              targetDate
            )}&time=${encodeURIComponent(targetTime)}&slide=${sl.num}&download=1`;

            return (
              <div
                key={sl.num}
                className="bg-black/60 border border-white/10 rounded-2xl p-2.5 flex flex-col justify-between gap-2.5"
              >
                <div className="flex items-center justify-between px-1">
                  <span className="text-[11px] font-bold text-white/85 truncate">{sl.title}</span>
                  <a
                    href={dlHref}
                    className="text-[11px] font-bold text-[#0EA5E9] hover:underline shrink-0 ml-1"
                  >
                    İndir
                  </a>
                </div>
                <div className="relative aspect-[4/5] w-full rounded-xl overflow-hidden bg-black/80 border border-white/10">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={imgSrc}
                    alt={sl.title}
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
              Hazır Instagram Gönderi Açıklaması &amp; Etiketler (Paylaşmadan Önce Düzenleyebilirsiniz)
            </label>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => void loadStudioData(targetDate, targetTime, true)}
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
                  <span>4 Slayt Instagram&apos;a Yüklenip Yayınlanıyor...</span>
                </>
              ) : (
                <>
                  <Send size={18} />
                  <span>🚀 Tek Tuşla Instagram&apos;da Gönderi Olarak Yayınla</span>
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
              <span>4 Slaytı İndir &amp; Metni Kopyala</span>
            </button>
          </div>
        </div>
      </div>

      {/* BÖLÜM 2: INSTAGRAM GRAPH API BAĞLANTISI & GÜNLÜK OTOMATİK PAYLAŞIM AYARLARI */}
      <form
        onSubmit={handleSaveSettings}
        className="bg-[#0A0E17] border border-white/10 rounded-3xl p-5 sm:p-6 space-y-6 shadow-xl"
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-white/10 pb-4">
          <div className="flex items-center gap-2.5">
            <Settings size={20} className="text-[#0EA5E9]" />
            <div>
              <h2 className="text-base sm:text-lg font-bold text-white">
                Instagram Hesap Bağlantısı &amp; Her Gün Otomatik Paylaşım
              </h2>
              <p className="text-xs text-mystic-text-muted">
                @7layers.tr profesyonel Instagram hesabınızı bağladığınızda sistem her gün belirlediğiniz saatte otomatik paylaşım yapar.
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
          <div className="bg-sky-950/30 border border-sky-500/30 rounded-2xl p-4 sm:p-5 space-y-2.5 text-xs sm:text-sm text-gray-200 leading-relaxed">
            <p className="font-extrabold text-sky-300">
              Instagram Hesabınızı 3 Adımda Doğrudan Sisteme Bağlama (Ücretsiz Resmi Meta Graph API):
            </p>
            <ol className="list-decimal list-inside space-y-1.5 text-gray-300">
              <li>
                <strong>Profesyonel Hesap:</strong> Instagram hesabınızın (<code>@7layers.tr</code>) <em>İşletme (Business)</em> veya <em>İçerik Üretici (Creator)</em> modunda olduğundan emin olun.
              </li>
              <li>
                <strong>Meta Developer Uygulaması:</strong>{' '}
                <code>developers.facebook.com</code> adresinde bir uygulama oluşturup <strong>Instagram</strong> ürününü ekleyin; <code>instagram_basic</code> ve <code>instagram_content_publish</code> (Facebook Login kullanıyorsanız ek olarak <code>pages_show_list</code>, <code>pages_read_engagement</code>) izinleriyle <strong>Access Token</strong> ve <strong>Instagram Account ID</strong> üretin.
              </li>
              <li>
                <strong>Alan Adı &amp; Otomatik Saat:</strong> Aşağıdaki alanlara Hesap ID ve Token&apos;ı yapıştırıp <strong>&ldquo;Bağlantıyı Test Et&rdquo;</strong> butonuna tıklayın, ardından <strong>&ldquo;Her Gün Otomatik Paylaş&rdquo;</strong> seçeneğini açıp saati (örn. <code>08:30</code>) kaydedin.
              </li>
            </ol>
          </div>
        )}

        {/* Otomasyon Anahtarı & Saat */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 bg-black/45 border border-white/10 rounded-2xl p-4">
          <label className="flex items-center gap-3 cursor-pointer md:col-span-2">
            <input
              type="checkbox"
              checked={settings.isEnabled}
              onChange={(e) => setSettings((s) => ({ ...s, isEnabled: e.target.checked }))}
              className="w-5 h-5 accent-[#D4AF37] rounded cursor-pointer"
            />
            <div>
              <span className="text-sm font-extrabold text-white block">
                Her Gün Otomatik Instagram Gönderisi Paylaş
              </span>
              <span className="text-xs text-mystic-text-muted">
                Aktif edildiğinde her gün belirlenen Türkiye saatinde 4 slaytlık gökyüzü analizi otomatik yayınlanır.
                {settings.lastAutoPostDate ? ` (Son otomatik paylaşım: ${settings.lastAutoPostDate})` : ''}
              </span>
            </div>
          </label>

          <div>
            <label className="block text-xs text-mystic-text-muted mb-1 font-semibold">
              Günlük Paylaşım Saati (TR)
            </label>
            <input
              type="time"
              value={settings.scheduleTime}
              onChange={(e) => setSettings((s) => ({ ...s, scheduleTime: e.target.value }))}
              className="w-full bg-black/70 border border-white/15 rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-[#D4AF37]"
            />
          </div>
        </div>

        {/* API Kimlik Bilgileri */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs text-mystic-text-muted mb-1 font-semibold">
              Instagram Business / Creator Account ID
            </label>
            <input
              type="text"
              placeholder="Örn: 17841400000000000"
              value={settings.igUserId}
              onChange={(e) => setSettings((s) => ({ ...s, igUserId: e.target.value }))}
              className="w-full bg-black/60 border border-white/15 rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-[#0EA5E9]"
            />
          </div>

          <div>
            <label className="block text-xs text-mystic-text-muted mb-1 font-semibold">
              Canlı Site Genel URL (Meta Görsel Çekimi İçin HTTPS)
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
              Meta / Instagram Uzun Ömürlü Access Token{' '}
              {settings.tokenExpiresAt && (
                <span className="text-emerald-400">
                  (Bitiş: {new Date(settings.tokenExpiresAt).toLocaleDateString('tr-TR')})
                </span>
              )}
            </label>
            <input
              type="password"
              placeholder="IGA... veya EAA... ile başlayan Meta Graph API Access Token"
              value={settings.accessToken}
              onChange={(e) => setSettings((s) => ({ ...s, accessToken: e.target.value }))}
              className="w-full bg-black/60 border border-white/15 rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-[#0EA5E9]"
            />
          </div>

          <div>
            <label className="block text-xs text-mystic-text-muted mb-1 font-semibold">
              Meta App ID (Opsiyonel — 60 Günlük Token Otomatik Yenileme İçin)
            </label>
            <input
              type="text"
              placeholder="Opsiyonel Meta App ID"
              value={settings.appId}
              onChange={(e) => setSettings((s) => ({ ...s, appId: e.target.value }))}
              className="w-full bg-black/60 border border-white/15 rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-[#0EA5E9]"
            />
          </div>

          <div>
            <label className="block text-xs text-mystic-text-muted mb-1 font-semibold">
              Meta App Secret (Opsiyonel — Token Yenileme İçin)
            </label>
            <input
              type="password"
              placeholder="Opsiyonel Meta App Secret"
              value={settings.appSecret}
              onChange={(e) => setSettings((s) => ({ ...s, appSecret: e.target.value }))}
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
              {testingConn ? <Loader2 size={14} className="animate-spin" /> : <ShieldCheck size={14} className="text-emerald-400" />}
              <span>Bağlantıyı Test Et</span>
            </button>

            {settings.hasAccessToken && (
              <button
                type="button"
                disabled={refreshingToken}
                onClick={handleRefreshToken}
                className="px-4 py-2.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/15 text-xs font-bold text-sky-300 flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
              >
                {refreshingToken ? <Loader2 size={14} className="animate-spin" /> : <RefreshCw size={14} />}
                <span>60 Günlük Token Süresini Uzat</span>
              </button>
            )}
          </div>

          <button
            type="submit"
            disabled={savingSettings}
            className="px-6 py-3 rounded-xl bg-[#0EA5E9] hover:bg-[#38BDF8] text-black font-extrabold text-xs sm:text-sm flex items-center gap-2 cursor-pointer disabled:opacity-50"
          >
            {savingSettings ? <Loader2 size={16} className="animate-spin" /> : <Check size={16} />}
            <span>Ayarları Kaydet</span>
          </button>
        </div>
      </form>

      {/* BÖLÜM 3: PAYLAŞIM TARİHÇESİ */}
      <div className="bg-[#0A0E17] border border-white/10 rounded-3xl p-5 sm:p-6 space-y-4">
        <h3 className="text-sm sm:text-base font-bold text-white">
          Son Instagram Paylaşımları ({logs.length})
        </h3>
        {logs.length === 0 ? (
          <p className="text-xs text-mystic-text-muted">Henüz kayıtlı bir Instagram paylaşımı bulunmuyor.</p>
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

                {log.permalink && (
                  <a
                    href={log.permalink}
                    target="_blank"
                    rel="noreferrer"
                    className="text-xs font-bold text-[#D4AF37] hover:underline flex items-center gap-1 shrink-0"
                  >
                    <span>Instagram&apos;da Gör</span>
                    <ExternalLink size={13} />
                  </a>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

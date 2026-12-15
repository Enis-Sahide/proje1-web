"use client";

import React, { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import {
  Layers,
  Sparkles,
  Lock,
  Loader2,
  Download,
  CheckCircle2,
  Compass,
  FileText,
  Calendar,
  KeyRound,
  ShieldAlert,
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useAnalysisAccess } from '@/hooks/useAnalysisAccess';
import { apiFetch } from '@/lib/apiClient';
import AuthPromptModal from '@/components/AuthPromptModal';
import AnalysisBackButton from '@/components/ui/AnalysisBackButton';
import type {
  TarotArcanaAnalysisResult,
  MajorArcanaCard,
} from '@/features/astrology/engine/TarotArcanaEngine';
import { downloadTarotArcanaPDF } from '@/utils/tarotArcanaPdfGenerator';
import { splitGivenAndSurname } from '@/utils/numerologyCalculator';

const BOX_TONE_CLASSES: Record<string, { wrap: string; title: string }> = {
  emerald: {
    wrap: 'bg-emerald-500/5 border-emerald-500/25',
    title: 'text-emerald-400',
  },
  rose: {
    wrap: 'bg-rose-500/10 border-rose-500/30',
    title: 'text-rose-400',
  },
  indigo: {
    wrap: 'bg-indigo-500/10 border-indigo-400/25',
    title: 'text-indigo-300',
  },
  amber: {
    wrap: 'bg-amber-500/10 border-amber-400/25',
    title: 'text-amber-300',
  },
  slate: {
    wrap: 'bg-white/[0.04] border-white/15',
    title: 'text-sky-300',
  },
};

export default function TarotArcanaPage() {
  const router = useRouter();
  const { user, isLoading: authLoading, birthProfile } = useAuth();
  const { isUnlocked, loading: accessLoading } = useAnalysisAccess('tarot-arcana');

  const currentYear = new Date().getFullYear();
  const [givenName, setGivenName] = useState('');
  const [surname, setSurname] = useState('');
  const [birthDate, setBirthDate] = useState('');
  const [activeTimelineYear, setActiveTimelineYear] = useState(currentYear);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<TarotArcanaAnalysisResult | null>(null);
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [pendingCheckoutUrl, setPendingCheckoutUrl] = useState('/checkout/guest?type=tarot-arcana');

  const handleUnlockClick = () => {
    const targetUrl = '/checkout/guest?type=tarot-arcana';
    if (!user) {
      setPendingCheckoutUrl(targetUrl);
      setShowAuthModal(true);
      return;
    }
    router.push(targetUrl);
  };

  const profileAppliedRef = useRef(false);
  useEffect(() => {
    if (!birthProfile || profileAppliedRef.current) return;
    if (birthProfile.analysisGivenName || birthProfile.analysisSurname) {
      setGivenName(birthProfile.analysisGivenName || '');
      setSurname(birthProfile.analysisSurname || '');
    } else if (birthProfile.fullName) {
      const sp = splitGivenAndSurname(birthProfile.fullName);
      setGivenName(sp.givenNames);
      setSurname(sp.surname);
    }
    if (birthProfile.birthDate) setBirthDate(birthProfile.birthDate);
    profileAppliedRef.current = true;
  }, [birthProfile]);

  const handleAnalyze = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      setShowAuthModal(true);
      return;
    }
    if (!givenName.trim() || !surname.trim() || !birthDate) {
      setError('Lütfen Öz Adınız (varsa 2. adınız), Soyadınız ve Doğum Tarihi bilgilerinizi eksiksiz girin.');
      return;
    }
    setError(null);
    setIsLoading(true);
    try {
      const res = await apiFetch<TarotArcanaAnalysisResult>('/api/astrology/tarot-arcana', {
        method: 'POST',
        body: JSON.stringify({
          givenName: givenName.trim(),
          surname: surname.trim(),
          birthDate,
        }),
      });
      setResult(res);
      setActiveTimelineYear(res.personalInfo.targetYear);
    } catch (err: any) {
      setError(err?.message || 'Analiz hesaplanırken bir hata oluştu.');
    } finally {
      setIsLoading(false);
    }
  };

  const renderArcanaCard = (badge: string, card: MajorArcanaCard, showFull: boolean) => {
    const summaryText = card.positionSummary || card.essence;
    const primaryTitle = card.primaryBoxTitle || '✓ Işık & Üstatlık Hediyesi';
    const primaryText = card.primaryBoxText || card.lightGift;
    const primaryStyle = BOX_TONE_CLASSES[card.primaryBoxTone || 'emerald'] || BOX_TONE_CLASSES.emerald;

    const secondaryTitle = card.secondaryBoxTitle || '✗ Gölge & Eşik Sınavı';
    const secondaryText = card.secondaryBoxText ?? card.shadowTrap;
    const secondaryStyle = BOX_TONE_CLASSES[card.secondaryBoxTone || 'rose'] || BOX_TONE_CLASSES.rose;

    const practiceTitle = card.practiceTitle || 'Kadim Uygulama Anahtarı';
    const practiceText = card.practiceText ?? card.spiritualPractice;

    return (
      <div
        className="bg-mystic-surface/50 backdrop-blur-md rounded-3xl p-6 border shadow-xl relative overflow-hidden"
        style={{ borderColor: card.color + '55' }}
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
          <div className="flex items-center gap-3.5">
            <div
              className="w-14 h-16 rounded-2xl flex flex-col items-center justify-center font-extrabold border shadow-md shrink-0"
              style={{
                backgroundColor: card.color + '18',
                borderColor: card.color,
                color: card.color,
              }}
            >
              <span className="text-[10px] tracking-widest opacity-80">ARKANA</span>
              <span className={`${card.roman.length > 5 ? 'text-xs' : 'text-lg'} leading-tight text-center px-1`}>
                {card.roman}
              </span>
            </div>
            <div>
              <span className="text-[10px] font-extrabold uppercase tracking-widest text-mystic-primary">
                {card.slotBadgeLabel || badge}
              </span>
              <h3 className="text-lg md:text-xl font-extrabold text-white">{card.name}</h3>
              <p className="text-xs text-mystic-text-muted">{card.subtitle}</p>
              {card.calculationNote && (
                <span className="inline-block mt-1 px-2.5 py-0.5 rounded-md bg-white/[0.05] border border-white/10 text-[10.5px] text-amber-200/90 font-semibold">
                  {card.calculationNote}
                </span>
              )}
            </div>
          </div>
          {showFull && (
            <div className="sm:text-right text-[11px] text-mystic-text-muted space-y-0.5">
              <div className="text-mystic-accent font-bold">{card.hebrewLetter}</div>
              <div>{card.treeOfLifePath}</div>
              <div className="text-white/75">Astroloji: {card.astroCorrespondence}</div>
            </div>
          )}
        </div>

        <p className="text-xs md:text-sm text-mystic-text leading-relaxed mb-4 p-3.5 rounded-xl bg-white/[0.03] border border-white/10">
          {summaryText}
        </p>

        <div className={`grid grid-cols-1 ${showFull && secondaryText ? 'md:grid-cols-2' : ''} gap-3 text-xs`}>
          <div className={`p-3.5 rounded-xl border ${primaryStyle.wrap}`}>
            <strong className={`${primaryStyle.title} block mb-1 uppercase tracking-wider text-[11px]`}>
              {primaryTitle}
            </strong>
            <p className="text-mystic-text leading-relaxed">{primaryText}</p>
          </div>
          {showFull && secondaryText && (
            <div className={`p-3.5 rounded-xl border ${secondaryStyle.wrap}`}>
              <strong className={`${secondaryStyle.title} block mb-1 uppercase tracking-wider text-[11px]`}>
                {secondaryTitle}
              </strong>
              <p className="text-mystic-text leading-relaxed">{secondaryText}</p>
            </div>
          )}
        </div>

        {showFull && practiceText && (
          <div className="mt-3 p-3.5 rounded-xl bg-mystic-primary/5 border border-mystic-primary/20 text-xs">
            <strong className="text-mystic-accent">{practiceTitle}: </strong>
            <span className="text-mystic-text">{practiceText}</span>
          </div>
        )}
      </div>
    );
  };

  if (authLoading || accessLoading) {
    return (
      <div className="min-h-screen bg-mystic-dark flex items-center justify-center pt-24">
        <Loader2 className="animate-spin text-mystic-primary" size={32} />
      </div>
    );
  }

  const activeAnnualCard =
    result?.annualTimeline?.find((x) => x.year === activeTimelineYear)?.arcana || result?.annualArcana;

  return (
    <div className="min-h-screen bg-mystic-dark text-mystic-text pt-28 pb-20 px-4 relative overflow-hidden">
      <div className="max-w-5xl mx-auto relative z-10">
        <AnalysisBackButton
          hasActiveResult={Boolean(result)}
          onResetResult={result ? () => setResult(null) : undefined}
        />

        <div className="text-center mb-10">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-pink-500/10 border border-pink-400/30 text-pink-300 text-xs font-bold uppercase tracking-wider mb-3">
            <Layers size={13} /> 22 Büyük Arkana &amp; Hayat Ağacı Patikaları
          </div>
          <h1 className="text-3xl md:text-4xl font-extrabold text-white tracking-tight">
            Tarot Doğum &amp; Yaşam Arkanası Analizi
          </h1>
          <p className="text-mystic-text-muted text-sm md:text-base max-w-2xl mx-auto mt-2 leading-relaxed">
            Doğum tarihiniz ve isminizde mühürlü olan Kişilik, Öz Ruh, Gölge Öğretmen, İsim İfade Arkanalarınızı ve 3 Yıllık Dönüşüm Üçlemenizi (Geçen Yıl • Bu Yıl • Gelecek Yıl) Hayat Ağacı patikalarıyla birlikte keşfedin.
          </p>
        </div>

        {!isUnlocked ? (
          <div className="space-y-7">
            {/* İÇERİK & METODOLOJİ REHBERİ VİTRİNİ */}
            <div className="bg-mystic-surface/50 backdrop-blur-md border border-mystic-primary/35 rounded-3xl p-6 md:p-9 shadow-2xl space-y-6">
              <div className="border-b border-white/10 pb-4">
                <span className="text-[11px] font-black uppercase tracking-wider text-pink-300 flex items-center gap-1.5">
                  <Sparkles size={14} /> ANALİZ İÇERİĞİ &amp; KADİM METODOLOJİ REHBERİ
                </span>
                <h2 className="text-xl md:text-2xl font-extrabold text-white mt-1">
                  Bu Analizin İçinde Neler Sunuluyor?
                </h2>
                <p className="text-xs md:text-sm text-mystic-text-muted mt-1.5 leading-relaxed">
                  Rastgele kart çekimi yerine; <strong className="text-white">doğum tarihiniz, çift isim / soyisim harf kodlarınız ve klasik 9 Tarot Takımyıldızı matematiğiyle</strong> değişmez arketip haritanız ve 3 yıllık dönüşüm takviminiz çıkarılır:
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="p-5 rounded-2xl bg-white/[0.03] border border-pink-400/25 space-y-2">
                  <div className="inline-flex items-center gap-2 text-xs font-extrabold text-pink-300">
                    <Layers size={16} /> 1. Doğum &amp; Dış Kişilik Arkanası
                  </div>
                  <p className="text-xs md:text-sm text-mystic-text-muted leading-relaxed">
                    Doğum tarihinizin 4 bileşenli kadim indirgemesiyle (<code className="text-amber-200/90">AA + GG + Yüzyıl + YY</code>) dünyaya adım attığınız karakter sahnenizi, karar alma stilinizi, doğal yeteneklerinizi ve dikkat etmeniz gereken eşik tuzaklarını adım adım hesap iziyle ortaya koyar.
                  </p>
                </div>

                <div className="p-5 rounded-2xl bg-white/[0.03] border border-amber-400/25 space-y-2">
                  <div className="inline-flex items-center gap-2 text-xs font-extrabold text-amber-300">
                    <Compass size={16} /> 2. Öz Ruh (Kök) Arkanası
                  </div>
                  <p className="text-xs md:text-sm text-mystic-text-muted leading-relaxed">
                    Görünür kişiliğinizin ardında çalışan saf tek basamaklı ruhsal çekirdeğinizi çözümler; hangi koşullarda içsel huzur bulduğunuzu ve hayat boyu taviz vermemeniz gereken öz misyonunuzu açıklar.
                  </p>
                </div>

                <div className="p-5 rounded-2xl bg-white/[0.03] border border-rose-400/25 space-y-2">
                  <div className="inline-flex items-center gap-2 text-xs font-extrabold text-rose-300">
                    <ShieldAlert size={16} /> 3. Gizli Faktör • Gölge Öğretmen &amp; Gece Kuşağı
                  </div>
                  <p className="text-xs md:text-sm text-mystic-text-muted leading-relaxed">
                    9 Tarot Takımyıldızı ailenizde doğum hesabınızda gizli kalan 3. halkayı (veya XIV–XVIII Gece Kartları kuşağındaki içselleştirilmiş gölge simyasını) tespit ederek en büyük kör noktanızı en güçlü ustalığınıza nasıl çevireceğinizi gösterir.
                  </p>
                </div>

                <div className="p-5 rounded-2xl bg-white/[0.03] border border-emerald-400/25 space-y-2">
                  <div className="inline-flex items-center gap-2 text-xs font-extrabold text-emerald-300">
                    <KeyRound size={16} /> 4. Pisagor Öz Ad &amp; Soyad İfade Arkanası
                  </div>
                  <p className="text-xs md:text-sm text-mystic-text-muted leading-relaxed">
                    Öz adınız (varsa ikinci adınız) ve soyadınız ayrı ayrı kodlanarak her kelimenin Pisagor harf toplamı şeffaf biçimde hesaplanır; isminizin doğum arkanalarınızla kurduğu özel rezonans ve mesleki ifade mührünüz yorumlanır.
                  </p>
                </div>

                <div className="p-5 rounded-2xl bg-white/[0.03] border border-indigo-400/25 space-y-2">
                  <div className="inline-flex items-center gap-2 text-xs font-extrabold text-indigo-300">
                    <Calendar size={16} /> 5. 3 Yıllık Dönüşüm Üçlemesi ({currentYear - 1} • {currentYear} • {currentYear + 1})
                  </div>
                  <p className="text-xs md:text-sm text-mystic-text-muted leading-relaxed">
                    Geçen yıldan ({currentYear - 1}) devraldığınız tecrübeyi, bu yılın ({currentYear}) merkezinde çalışan aktif sınav ve fırsat penceresini ve gelecek yılın ({currentYear + 1}) hazırlık kapısını üç ayrı Büyük Arkana kartıyla detaylı olarak inceler.
                  </p>
                </div>

                <div className="p-5 rounded-2xl bg-white/[0.03] border border-mystic-primary/30 space-y-2">
                  <div className="inline-flex items-center gap-2 text-xs font-extrabold text-mystic-accent">
                    <FileText size={16} /> 6. Hayat Ağacı 22 Patika Sentezi &amp; Tam PDF Raporu
                  </div>
                  <p className="text-xs md:text-sm text-mystic-text-muted leading-relaxed">
                    Her kartınızın İbrani harf karşılığı, Sefirot patikası, astrolojik bağı ve somut günlük uygulama ödevi tek bir yol haritasında birleştirilir. 3 yıllık dönüşüm üçlemenizin tamamını içeren Türkçe PDF raporunu indirip saklayabilirsiniz.
                  </p>
                </div>
              </div>

              {/* SATIN ALMA CTA KARTI */}
              <div className="rounded-2xl bg-gradient-to-r from-mystic-primary/15 via-pink-500/10 to-mystic-primary/15 border border-mystic-primary/40 p-6 flex flex-col md:flex-row items-center justify-between gap-5">
                <div className="text-center md:text-left space-y-1">
                  <div className="text-[11px] font-extrabold uppercase tracking-wider text-amber-200">
                    Tek Seferlik Alım • Otomatik Yenilenmez • Web + Mobil Ortak Erişim
                  </div>
                  <div className="text-2xl sm:text-3xl font-black text-white">
                    333 TL{' '}
                    <span className="text-xs sm:text-sm font-semibold text-mystic-text-muted">
                      / 24 Saat Kendiniz &amp; Yakınlarınız İçin Sınırsız Sorgulama + PDF
                    </span>
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 w-full md:w-auto">
                  <button
                    type="button"
                    onClick={handleUnlockClick}
                    className="px-7 py-4 rounded-2xl bg-gradient-to-r from-mystic-primary to-amber-500 hover:brightness-110 text-black font-extrabold text-sm shadow-lg cursor-pointer inline-flex items-center justify-center gap-2"
                  >
                    <Lock size={16} />
                    <span>Analizi &amp; PDF Raporu Aç (333 TL)</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => router.push('/membership')}
                    className="px-4 py-4 rounded-2xl bg-white/5 hover:bg-white/10 border border-white/15 text-xs font-bold text-amber-200 cursor-pointer text-center"
                  >
                    👑 Usta Üyelikle Ücretsiz Aç
                  </button>
                </div>
              </div>
            </div>
          </div>
        ) : !result ? (
          <form onSubmit={handleAnalyze} className="bg-mystic-surface/40 backdrop-blur-md rounded-3xl p-6 md:p-8 border border-mystic-surface-light space-y-5 max-w-xl mx-auto">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-mystic-text-muted mb-1.5">
                  Öz Adınız (Varsa 2. Adınız) *
                </label>
                <input
                  type="text"
                  required
                  value={givenName}
                  onChange={(e) => setGivenName(e.target.value)}
                  placeholder="Örn: Enis Şahide veya Elif"
                  className="w-full bg-mystic-dark/70 border border-white/10 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-mystic-primary"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-mystic-text-muted mb-1.5">
                  Soyadınız *
                </label>
                <input
                  type="text"
                  required
                  value={surname}
                  onChange={(e) => setSurname(e.target.value)}
                  placeholder="Örn: Kesik veya Demir"
                  className="w-full bg-mystic-dark/70 border border-white/10 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-mystic-primary"
                />
              </div>
            </div>
            <p className="text-[11px] text-mystic-text-muted/80 -mt-2">
              Çift isminiz varsa her iki adınızı da sol kutuya, soyadınızı (veya çift soyadınızı) sağ kutuya yazın.
            </p>
            <div>
              <label className="block text-xs font-bold text-mystic-text-muted mb-1.5">Doğum Tarihi</label>
              <input
                type="date"
                required
                value={birthDate}
                onChange={(e) => setBirthDate(e.target.value)}
                className="w-full bg-mystic-dark/70 border border-white/10 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-mystic-primary [color-scheme:dark]"
              />
            </div>

            {error && (
              <div className="p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={isLoading}
              className="w-full py-3.5 rounded-xl bg-gradient-to-r from-mystic-primary to-pink-500 text-black font-extrabold text-sm flex items-center justify-center gap-2 cursor-pointer"
            >
              {isLoading ? <Loader2 size={18} className="animate-spin" /> : <Sparkles size={18} />}
              {isLoading ? 'Arkana Kapıları Hesaplanıyor...' : 'Doğum & Yaşam Arkanamı Çözümle'}
            </button>
          </form>
        ) : (
          <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => setResult(null)}
                className="px-4 py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/15 text-xs font-bold text-white/80 cursor-pointer"
              >
                ← Farklı Doğum Bilgisi Hesapla
              </button>
              {result.isUnlocked && (
                <button
                  type="button"
                  onClick={() => downloadTarotArcanaPDF(result)}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-mystic-primary text-black font-extrabold text-xs cursor-pointer"
                >
                  <Download size={15} /> Tam PDF Raporu İndir
                </button>
              )}
            </div>

            {renderArcanaCard('1. Doğum & Dış Kişilik Arkanası', result.personalityArcana, Boolean(result.isUnlocked))}

            {result.isUnlocked ? (
              <>
                {result.soulArcana && renderArcanaCard('2. Öz Ruh (Kök) Arkanası', result.soulArcana, true)}
                {result.shadowArcana && renderArcanaCard('3. Gizli Faktör • Gölge Öğretmen Arkanası', result.shadowArcana, true)}
                {result.nameArcana && renderArcanaCard('4. İsim İfade Arkanası', result.nameArcana, true)}

                {activeAnnualCard && (
                  <div className="space-y-3">
                    {result.annualTimeline && result.annualTimeline.length > 1 && (
                      <div className="bg-mystic-surface/40 border border-white/10 rounded-2xl p-4">
                        <span className="block text-[11px] font-extrabold uppercase tracking-wider text-mystic-primary mb-2.5">
                          ✦ 3 Yıllık Dönüşüm Üçlemeniz (Geçen Yıl • Bu Yıl • Gelecek Yıl)
                        </span>
                        <div className="grid grid-cols-3 gap-2.5">
                          {result.annualTimeline.map((item) => (
                            <button
                              key={item.year}
                              type="button"
                              onClick={() => setActiveTimelineYear(item.year)}
                              className={`py-2.5 px-3 rounded-xl text-xs font-extrabold border transition cursor-pointer ${
                                activeTimelineYear === item.year
                                  ? 'bg-mystic-primary/20 border-mystic-primary text-amber-200 shadow-md'
                                  : 'bg-white/[0.03] border-white/10 text-mystic-text-muted hover:text-white'
                              }`}
                            >
                              <div className="text-[10px] uppercase tracking-wider opacity-80">
                                {item.periodLabel}
                              </div>
                              <div className="text-sm mt-0.5">
                                {item.year} • {item.arcana.roman}
                              </div>
                            </button>
                          ))}
                        </div>
                      </div>
                    )}

                    {renderArcanaCard(
                      `5. ${activeTimelineYear} Yıllık Dönüşüm Arkanası`,
                      activeAnnualCard,
                      true
                    )}
                  </div>
                )}

                <div className="bg-mystic-surface/50 rounded-3xl p-6 border border-mystic-primary/40 space-y-4">
                  <h3 className="text-lg font-extrabold text-mystic-accent">
                    ✦ Hayat Ağacı Patika Sentezi &amp; Yol Haritası
                  </h3>
                  <p className="text-xs md:text-sm text-mystic-text leading-relaxed">
                    {result.trinitySynthesis.replace(/\*\*/g, '')}
                  </p>
                  <div className="space-y-2 pt-2 border-t border-white/10">
                    {result.actionGuidance.map((g, i) => (
                      <div key={i} className="flex items-start gap-2 text-xs text-mystic-text">
                        <CheckCircle2 size={15} className="text-emerald-400 shrink-0 mt-0.5" />
                        <span>{g}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </>
            ) : (
              <div className="rounded-3xl bg-gradient-to-br from-mystic-surface/80 to-pink-500/10 border border-mystic-primary/40 p-7 text-center shadow-2xl">
                <Lock className="text-mystic-accent mx-auto mb-3" size={28} />
                <h3 className="text-xl font-extrabold text-white mb-2">
                  Öz Ruh, Gölge Öğretmen, 3 Yıllık Dönüşüm Üçlemesi &amp; Hayat Ağacı Patikaları Kilitli
                </h3>
                <p className="text-xs md:text-sm text-mystic-text-muted max-w-xl mx-auto mb-5 leading-relaxed">
                  Ücretsiz önizlemede yalnızca 1. Kişilik Arkananızın özet başlığı gösterilir. 24 saat boyunca hem kendiniz hem yakınlarınız için 5 katmanlı tam Arkana sentezini, 3 yıllık dönüşüm üçlemesini ve detaylı PDF raporunu açabilirsiniz.
                </p>
                <button
                  type="button"
                  onClick={() => router.push('/checkout/guest?type=tarot-arcana')}
                  className="inline-flex items-center gap-2 px-7 py-3.5 rounded-xl bg-gradient-to-r from-mystic-primary to-amber-500 text-black font-extrabold text-sm cursor-pointer"
                >
                  <Sparkles size={16} />
                  Tam Analizi Aç (333 TL • 24 Saat Sınırsız Erişim)
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      <AuthPromptModal
        isOpen={showAuthModal}
        onClose={() => setShowAuthModal(false)}
        redirectUrl={pendingCheckoutUrl}
      />
    </div>
  );
}

"use client";

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import {
  Sparkles,
  Compass,
  KeyRound,
  BookOpen,
  Clock,
  ChevronDown,
  ChevronUp,
  SlidersHorizontal,
  Lock,
  Download,
  Loader2,
  CheckCircle2,
  FileText
} from 'lucide-react';
import AnalysisBackButton from '@/components/ui/AnalysisBackButton';
import { useAuth } from '@/context/AuthContext';
import { useAnalysisAccess } from '@/hooks/useAnalysisAccess';
import AuthPromptModal from '@/components/AuthPromptModal';
import { downloadSymbolCodesPDF } from '@/utils/symbolCodesPdfGenerator';
import {
  analyzePersonalSymbolCodes,
  splitSymbolGivenAndSurname,
  SymbolCodeAnalysisResult
} from '@/features/numerology/engine/SymbolCodeEngine';

export default function SymbolCodesAnalysisPage() {
  const router = useRouter();
  const { user, birthProfile, isLoading: authLoading } = useAuth();
  const isLoggedIn = Boolean(user);
  const { isUnlocked, loading: accessLoading } = useAnalysisAccess('symbol-codes');

  const [firstName, setFirstName] = useState('');
  const [surname, setSurname] = useState('');
  const [birthDate, setBirthDate] = useState('');
  const [birthTime, setBirthTime] = useState('');
  const [result, setResult] = useState<SymbolCodeAnalysisResult | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [showSources, setShowSources] = useState(false);
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [pendingCheckoutUrl, setPendingCheckoutUrl] = useState('');
  const [downloadingPdf, setDownloadingPdf] = useState(false);
  const profilePrefillRef = React.useRef(false);

  const resolvedBirthLocation = React.useMemo(() => {
    const city = birthProfile?.birthCity;
    if (!city) return undefined;
    const lat = typeof city.lat === 'number' ? city.lat : city.latitude;
    const lon = typeof city.lon === 'number' ? city.lon : city.longitude;
    if (
      typeof lat === 'number' &&
      typeof lon === 'number' &&
      Number.isFinite(lat) &&
      Number.isFinite(lon)
    ) {
      return { lat, lon, name: city.name };
    }
    return undefined;
  }, [birthProfile]);

  useEffect(() => {
    if (!isUnlocked || profilePrefillRef.current) return;
    const fallbackUserName = (user as any)?.fullName || (user as any)?.name || '';
    const rawSavedName = birthProfile?.fullName || fallbackUserName || '';
    const sp = splitSymbolGivenAndSurname(rawSavedName);
    const initGiven = firstName || sp.givenNames;
    const initSurname = surname || sp.surname;
    const initBirth = birthDate || birthProfile?.birthDate || '';
    const initTime = birthTime || birthProfile?.birthTime || '';

    if (!firstName && !surname && rawSavedName) {
      setFirstName(sp.givenNames);
      setSurname(sp.surname);
    }
    if (!birthDate && birthProfile?.birthDate) setBirthDate(birthProfile.birthDate);
    if (!birthTime && birthProfile?.birthTime) setBirthTime(birthProfile.birthTime);

    if (initBirth) {
      const computed = analyzePersonalSymbolCodes(
        initGiven || 'Misafir',
        initBirth,
        initTime || undefined,
        resolvedBirthLocation,
        initSurname
      );
      setResult(computed);
      setShowForm(false);
    } else {
      setShowForm(true);
    }
    profilePrefillRef.current = true;
  }, [isUnlocked, birthProfile, user, resolvedBirthLocation]);

  useEffect(() => {
    if (!isUnlocked || typeof window === 'undefined') return;
    const params = new URLSearchParams(window.location.search);
    const qName = params.get('name');
    const qSurname = params.get('surname');
    const qBirth = params.get('birthDate');
    const qTime = params.get('birthTime');

    if (qBirth) {
      const fallbackName = (user as any)?.name || (user as any)?.fullName || '';
      const sp = splitSymbolGivenAndSurname(qName || fallbackName, qSurname || undefined);
      setFirstName(sp.givenNames);
      setSurname(sp.surname);
      setBirthDate(qBirth);
      if (qTime) setBirthTime(qTime);
      const computed = analyzePersonalSymbolCodes(
        sp.givenNames || 'Misafir',
        qBirth,
        qTime || undefined,
        resolvedBirthLocation,
        sp.surname
      );
      setResult(computed);
      setShowForm(false);
    }
  }, [isUnlocked, user, resolvedBirthLocation]);

  const handlePurchaseSymbolCodes = () => {
    const savedName =
      [firstName.trim(), surname.trim()].filter(Boolean).join(' ') ||
      birthProfile?.fullName ||
      (user as any)?.fullName ||
      '';
    const query = new URLSearchParams({
      type: 'symbol-codes',
      fullName: savedName,
      date: birthDate || birthProfile?.birthDate || '',
      time: birthTime || birthProfile?.birthTime || '12:00',
      email: user?.email || '',
    }).toString();
    const targetUrl = `/checkout/guest?${query}`;

    if (!isLoggedIn) {
      setPendingCheckoutUrl(targetUrl);
      setShowAuthModal(true);
      return;
    }
    router.push(targetUrl);
  };

  const handleDownloadPdf = async () => {
    if (!result || downloadingPdf) return;
    setDownloadingPdf(true);
    try {
      await downloadSymbolCodesPDF(result, {
        locationName: resolvedBirthLocation?.name,
      });
    } catch (err) {
      console.warn('Symbol Codes PDF download error:', err);
    } finally {
      setDownloadingPdf(false);
    }
  };

  const handleAnalyze = (e: React.FormEvent) => {
    e.preventDefault();
    if (!birthDate) return;
    const computed = analyzePersonalSymbolCodes(
      firstName || 'Misafir',
      birthDate,
      birthTime || undefined,
      resolvedBirthLocation,
      surname
    );
    setResult(computed);
    setShowForm(false);
  };

  const renderSourcesAccordion = () => (
    <div className="bg-[#0B0D14]/85 border border-white/10 rounded-2xl overflow-hidden">
      <button
        type="button"
        onClick={() => setShowSources((prev) => !prev)}
        className="w-full px-5 py-4 flex items-center justify-between text-left text-xs sm:text-sm font-bold text-gray-300 hover:text-white transition cursor-pointer"
      >
        <span className="flex items-center gap-2">
          <BookOpen size={15} className="text-[#D4AF37]" />
          Yararlanılan Kaynaklar ve Ekoller
        </span>
        {showSources ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
      </button>
      {showSources && (
        <div className="px-5 pb-5 pt-2 text-xs text-gray-400 leading-relaxed border-t border-white/5">
          Bu rehberdeki sembol ve sayı mesajları; Vedik astronomideki 27 Ay Durağı (Nakşatra) doğa arketipleri, Kaşgarlı Mahmud (<em>Dîvânu Lugâti’t-Türk</em>) ve Yusuf Has Hacib (<em>Kutadgu Bilig</em>) tarafından aktarılan 21 Mart ekinoksu esaslı 12 Hayvanlı Kadim Türk Takvimi, 260 günlük Maya Kutsal Doğum Takvimi (<em>Tzolk&apos;in</em>), Batlamyus ve El-Birûnî&apos;nin astronomik gezegen saatleri sistemi, İhvân-ı Safâ risalelerindeki 7 gezegen sayı kareleri, Pisagor sayı ilkeleri, Antik Çin Lo Shu matrisi, Cheiro&apos;nun Kalde bileşik sembol tabletleri ve Klasik Batı Numerolojisi literatürü (L. Dow Balliett, Juno Jordan, Faith Javane &amp; Dusty Bunker, Matthew O. Goodwin, David A. Phillips) bir arada sentezlenerek hazırlanmıştır.
        </div>
      )}
    </div>
  );

  if (authLoading || accessLoading) {
    return (
      <div className="min-h-screen pt-32 pb-24 px-4 flex items-center justify-center text-white">
        <Loader2 size={28} className="animate-spin text-[#D4AF37]" />
      </div>
    );
  }

  // ============================================================================
  // ERİŞİM KAPALIYSA (!isUnlocked): SADECE İÇERİK TANITIMI & SATIN ALMA VİTRİNİ
  // (Günlük Meditasyon Rehberi ile birebir aynı mimari — kişisel veri/sonuç gösterilmez)
  // ============================================================================
  if (!isUnlocked) {
    return (
      <div className="min-h-screen pt-24 pb-24 px-4 sm:px-6 text-white relative overflow-x-hidden">
        <div className="max-w-5xl mx-auto space-y-8">
          <AnalysisBackButton hasActiveResult={false} />

          {/* ÜST SATIN ALMA KARTI */}
          <div className="bg-black/75 backdrop-blur-xl border border-[#D4AF37]/40 rounded-3xl p-6 sm:p-9 shadow-2xl space-y-6">
            <div className="text-center space-y-3 max-w-3xl mx-auto">
              <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-[#D4AF37]/15 border border-[#D4AF37]/45 text-[#FDE68A] text-[11px] font-black uppercase tracking-widest">
                <Sparkles size={13} /> 333 • KİŞİSEL SEMBOL VE EŞZAMANLI MESAJ SÖZLÜĞÜ
              </span>
              <h1 className="text-2xl sm:text-4xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-[#D4AF37] via-amber-100 to-[#D4AF37] tracking-tight">
                Üst Benlik Sembol &amp; Mesaj Rehberi
              </h1>
              <p className="text-xs sm:text-sm text-gray-300 leading-relaxed">
                Herkes için genel yazılmış standart melek sayısı yorumları yerine; <strong className="text-white">öz adınız, soyadınız, doğum tarihiniz ve doğum dakikanızdan</strong> hesaplanan kişisel <strong className="text-emerald-300">Rehber Erk Hayvanlarınızı</strong>, <strong className="text-[#FDE68A]">Size Özel 6 Saat/Sayı Eşzamanlılık Mesajınızı</strong> ve <strong className="text-teal-300">Gökyüzü Nöbetçi Gezegeninizi</strong> keşfedin.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5 text-xs sm:text-sm text-gray-200">
              {[
                '4 Kadim Kültürden Kişisel Rehber Erk Hayvanınız ve rüya/karşılaşma mesajları',
                'Size özel hesaplanan 6 Saat, Sayı ve Sembol İşareti + o an yapılacak somut adım',
                'Doğduğunuz dakikanın Keldani Gökyüzü Nöbetçi Gezegeni ve mesaj alma kanalınız',
                'Ömür boyu saklanabilir Kişisel PDF Başucu Sözlüğü + 24 saat yakınlarınız için sınırsız sorgulama',
              ].map((feat, idx) => (
                <div
                  key={idx}
                  className="flex items-start gap-2.5 bg-white/[0.04] border border-white/10 rounded-2xl p-3.5"
                >
                  <CheckCircle2 size={17} className="text-emerald-400 shrink-0 mt-0.5" />
                  <span>{feat}</span>
                </div>
              ))}
            </div>

            <div className="bg-gradient-to-r from-[#D4AF37]/15 via-amber-500/10 to-emerald-950/30 border border-[#D4AF37]/40 rounded-2xl p-5 flex flex-col md:flex-row items-center justify-between gap-4">
              <div className="text-center md:text-left space-y-1">
                <div className="text-[11px] font-extrabold uppercase tracking-wider text-[#FDE68A]">
                  Tek Seferlik Alım • Otomatik Yenilenmez • Web + Mobil Erişim
                </div>
                <div className="text-2xl sm:text-3xl font-black text-white">
                  333 TL{' '}
                  <span className="text-xs sm:text-sm font-semibold text-gray-300">
                    / 24 Saat Sınırsız Sorgulama + PDF Sözlük İndirme
                  </span>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 w-full md:w-auto">
                <button
                  type="button"
                  onClick={handlePurchaseSymbolCodes}
                  className="px-7 py-4 rounded-2xl bg-gradient-to-r from-[#D4AF37] via-[#F59E0B] to-[#D4AF37] hover:brightness-110 text-black font-extrabold text-sm shadow-lg shadow-[#D4AF37]/25 cursor-pointer inline-flex items-center justify-center gap-2"
                >
                  <Lock size={16} />
                  <span>Rehberi &amp; PDF Sözlüğü Aç (333 TL)</span>
                </button>
                <button
                  type="button"
                  onClick={() => router.push('/membership')}
                  className="px-4 py-4 rounded-2xl bg-white/5 hover:bg-white/10 border border-white/15 text-xs font-bold text-[#FDE68A] cursor-pointer text-center"
                >
                  👑 Usta (VIP) Üyelikle Ücretsiz Aç
                </button>
              </div>
            </div>
          </div>

          {/* BU REHBERDE NELER VAR? (METODOLOJİ & İÇERİK AÇIKLAMASI) */}
          <div className="bg-gradient-to-br from-[#D4AF37]/10 via-[#0B0F19]/95 to-emerald-950/20 border border-[#D4AF37]/30 rounded-3xl p-6 sm:p-8 shadow-2xl space-y-5">
            <div className="border-b border-white/10 pb-4">
              <span className="text-[11px] font-black uppercase tracking-wider text-[#D4AF37] flex items-center gap-1.5">
                <Sparkles size={14} /> REHBER İÇERİĞİ &amp; KADİM METODOLOJİ
              </span>
              <h2 className="text-lg sm:text-2xl font-extrabold text-white mt-1">
                Bu Rehberin İçinde Neler Var?
              </h2>
              <p className="text-xs sm:text-sm text-gray-300 mt-1 leading-relaxed">
                Üst Benlik Sembol &amp; Mesaj Rehberi, Numeroloji sayfasındaki karakter analizini tekrar etmez; yalnızca günlük hayatta ve rüyalarınızda karşınıza çıkan <strong className="text-white">sembollerin, hayvanların ve sayıların size özel anlık mesajlarını</strong> çözen bir başucu sözlüğüdür:
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="bg-black/45 border border-emerald-500/25 rounded-2xl p-5 space-y-2">
                <div className="inline-flex items-center gap-1.5 text-xs font-extrabold text-emerald-300">
                  <Compass size={15} /> 1. Dört Kadim Gelenekten Rehber Erk Hayvanlarınız
                </div>
                <p className="text-xs sm:text-sm text-gray-300 leading-relaxed">
                  Doğum anınızdaki gerçek Ay boylamına göre <strong className="text-white">Vedik 27 Ay Durağı (Nakşatra Yoni)</strong> hayvanınız, 21 Mart bahar ekinoksu esaslı <strong className="text-white">12 Hayvanlı Kadim Türk Takvimi (Ongun)</strong> rehberiniz, 260 günlük <strong className="text-white">Maya Kutsal Takvimi (Tzolk&apos;in Nagual)</strong> koruyucunuz ve <strong className="text-white">Hermetik 7 Gezegen Elçiniz</strong> hesaplanır. Her birinin rüyada veya gün içinde karşınıza çıktığında size ne mesaj getirdiği ve hangi gölge tuzağa karşı uyardığı açıkça yazılır.
                </p>
              </div>

              <div className="bg-black/45 border border-[#D4AF37]/30 rounded-2xl p-5 space-y-2">
                <div className="inline-flex items-center gap-1.5 text-xs font-extrabold text-[#FDE68A]">
                  <KeyRound size={15} /> 2. Size Özel 6 Canlı Saat, Sayı &amp; Sembol Sözlüğü
                </div>
                <p className="text-xs sm:text-sm text-gray-300 leading-relaxed">
                  Öz adınız, soyadınız ve doğum tarihinizin birleşiminden yalnızca size ait 6 eşzamanlılık kodu çıkarılır: <strong className="text-white">1) Onay &amp; Doğru Yoldasın İşareti, 2) Tekrarlayan Yaşam Sınavı Uyarısı, 3) Kişisel Sınır &amp; Alan Koruma Kodu, 4) Saklı Yeteneği Uyandırma Çağrısı, 5) Kalp ve Mantık Uzlaşma Kodu</strong> ve <strong className="text-white">6) Cheiro Kalde İki Basamaklı Özel Sembol İşaretiniz</strong>. Saatte, plakada veya kapı numarasında gördüğünüz an ne yapmanız gerektiğini adım adım söyler.
                </p>
              </div>

              <div className="bg-black/45 border border-teal-500/25 rounded-2xl p-5 space-y-2">
                <div className="inline-flex items-center gap-1.5 text-xs font-extrabold text-teal-300">
                  <Clock size={15} /> 3. Doğum Dakikası Gökyüzü Nöbetçisi &amp; Mesaj Kanalı
                </div>
                <p className="text-xs sm:text-sm text-gray-300 leading-relaxed">
                  Doğduğunuz şehrin gerçek astronomik gün doğumu ve gün batımı saatlerine göre o dakika gökyüzünde nöbette olan <strong className="text-white">Keldani Gezegen Saati (Hora)</strong> elçiniz tespit edilir. Ayrıca gündüz veya gece doğumunuza göre Üst Benlik mesajlarının size en çok <strong className="text-white">rüyalar ve içe doğuşlarla mı</strong> yoksa <strong className="text-white">dış dünyadaki karşılaşmalar ve sözlerle mi</strong> geldiği açıklanır.
                </p>
              </div>

              <div className="bg-black/45 border border-purple-500/25 rounded-2xl p-5 space-y-2">
                <div className="inline-flex items-center gap-1.5 text-xs font-extrabold text-purple-300">
                  <FileText size={15} /> 4. İndirilebilir PDF Başucu Sözlüğü &amp; 24 Saat Sınırsız Erişim
                </div>
                <p className="text-xs sm:text-sm text-gray-300 leading-relaxed">
                  Rehberi açtığınızda tüm sembol ve sayı kodlarınızı <strong className="text-white">şık bir Türkçe PDF Başucu Sözlüğü</strong> olarak telefonunuza veya bilgisayarınıza indirip ömür boyu saklayabilirsiniz. Üstelik 24 saat boyunca hem Web hem Mobil uygulamadan yakınlarınızın ad, soyad ve doğum bilgileriyle de sınırsız sorgulama yapıp ayrı PDF sözlükler indirebilirsiniz.
                </p>
              </div>
            </div>
          </div>

          {renderSourcesAccordion()}
        </div>

        <AuthPromptModal
          isOpen={showAuthModal}
          onClose={() => setShowAuthModal(false)}
          title="Rehberi Açmak İçin Giriş Yapın"
          description="Satın alacağınız 24 saatlik sınırsız Üst Benlik Sembol & Mesaj Rehberi ve PDF sözlük erişiminin hem Web hem Mobil hesabınıza anında tanımlanması için lütfen giriş yapın veya ücretsiz üye olun."
          redirectUrl={pendingCheckoutUrl || '/analysis/symbol-codes'}
        />
      </div>
    );
  }

  // ============================================================================
  // ERİŞİM AÇIKSA (isUnlocked === true): TAM ANALİZ & PDF BAŞUCU SÖZLÜĞÜ
  // ============================================================================
  const birthTimePortalItem = result?.codes.find((c) => c.id === 'birth-time-portal');

  return (
    <div className="min-h-screen pt-24 pb-24 px-4 sm:px-6 text-white relative overflow-x-hidden">
      <div className="max-w-5xl mx-auto space-y-8">
        <AnalysisBackButton />

        {/* Başlık */}
        <div className="text-center max-w-3xl mx-auto space-y-3">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#D4AF37]/10 border border-[#D4AF37]/30 text-[#D4AF37] text-xs font-bold uppercase tracking-widest">
            <Sparkles size={14} />
            Kişisel Sembol ve Eşzamanlı Mesaj Sözlüğü
          </div>
          <h1 className="text-3xl sm:text-5xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-[#D4AF37] via-amber-100 to-[#D4AF37] tracking-tight">
            Üst Benlik Sembol &amp; Mesaj Rehberi
          </h1>
          <p className="text-sm sm:text-base text-gray-300 leading-relaxed">
            Günlük hayatta ve rüyalarınızda karşınıza çıktığında size özel anlam taşıyan{' '}
            <span className="text-emerald-400 font-semibold">Rehber Erk Hayvanlarınızı</span> ve{' '}
            <span className="text-[#D4AF37] font-semibold">Kişisel Sayı &amp; Sembol Mesajlarınızı</span> inceleyin.
          </p>
        </div>

        {/* Üst Bilgi Çubuğu veya Form */}
        {result && !showForm ? (
          <div className="flex flex-wrap items-center justify-between gap-3 bg-[#0B0D14]/90 border border-white/10 rounded-2xl px-5 py-3.5">
            <div className="text-xs sm:text-sm text-gray-300">
              <span className="text-gray-400">Analiz Bilgisi:</span>{' '}
              {result.fullName && result.fullName !== 'Misafir' ? (
                <>
                  <strong className="text-[#FDE68A]">{result.fullName}</strong>
                  <span className="text-gray-500"> • </span>
                </>
              ) : null}
              <strong className="text-white">{result.birthDate}</strong>
              {result.birthTime ? (
                <span className="text-emerald-300 font-semibold"> • Saat {result.birthTime}</span>
              ) : (
                <span className="text-amber-300/80"> • Saat girilmedi</span>
              )}
              {resolvedBirthLocation?.name ? (
                <span className="text-gray-400"> • {resolvedBirthLocation.name}</span>
              ) : null}
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleDownloadPdf}
                disabled={downloadingPdf}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-gradient-to-r from-[#D4AF37] to-[#B8860B] hover:brightness-110 text-xs font-extrabold text-black shadow-md transition cursor-pointer disabled:opacity-60"
              >
                {downloadingPdf ? (
                  <Loader2 size={14} className="animate-spin" />
                ) : (
                  <Download size={14} />
                )}
                <span>{downloadingPdf ? 'PDF Hazırlanıyor...' : 'PDF Sözlüğümü İndir'}</span>
              </button>
              <button
                type="button"
                onClick={() => setShowForm(true)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/15 text-xs font-bold text-[#FDE68A] transition cursor-pointer"
              >
                <SlidersHorizontal size={14} />
                Bilgileri Değiştir
              </button>
            </div>
          </div>
        ) : (
          <form
            onSubmit={handleAnalyze}
            className="bg-[#0B0D14]/90 border border-[#D4AF37]/30 rounded-3xl p-6 sm:p-8 shadow-xl backdrop-blur-xl space-y-4"
          >
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-4 items-end">
              <div className="lg:col-span-3">
                <label className="block text-xs font-bold uppercase tracking-wider text-amber-300 mb-2">
                  Öz Adınız (Varsa 2. Adınız)
                </label>
                <input
                  type="text"
                  value={firstName}
                  onChange={(e) => setFirstName(e.target.value)}
                  placeholder="Örn: Ahmet veya Mehmet Ali"
                  className="w-full px-4 py-3.5 rounded-xl bg-white/5 border border-white/15 text-white placeholder:text-gray-500 focus:outline-none focus:border-amber-400 transition"
                />
              </div>
              <div className="lg:col-span-3">
                <label className="block text-xs font-bold uppercase tracking-wider text-amber-300 mb-2">
                  Soyadınız
                </label>
                <input
                  type="text"
                  value={surname}
                  onChange={(e) => setSurname(e.target.value)}
                  placeholder="Örn: Yılmaz"
                  className="w-full px-4 py-3.5 rounded-xl bg-white/5 border border-white/15 text-white placeholder:text-gray-500 focus:outline-none focus:border-amber-400 transition"
                />
              </div>
              <div className="lg:col-span-2">
                <label className="block text-xs font-bold uppercase tracking-wider text-sky-400 mb-2">
                  Doğum Tarihiniz
                </label>
                <input
                  type="date"
                  value={birthDate}
                  onChange={(e) => setBirthDate(e.target.value)}
                  className="w-full px-3.5 py-3.5 rounded-xl bg-white/5 border border-white/15 text-white focus:outline-none focus:border-sky-400 transition"
                  required
                />
              </div>
              <div className="lg:col-span-2">
                <label className="block text-xs font-bold uppercase tracking-wider text-teal-400 mb-2">
                  Doğum Saati (Ops.)
                </label>
                <input
                  type="time"
                  value={birthTime}
                  onChange={(e) => setBirthTime(e.target.value)}
                  className="w-full px-3.5 py-3.5 rounded-xl bg-white/5 border border-white/15 text-white focus:outline-none focus:border-teal-400 transition"
                />
              </div>
              <div className="sm:col-span-2 lg:col-span-2 flex gap-2">
                <button
                  type="submit"
                  className="w-full py-3.5 px-4 rounded-xl bg-gradient-to-r from-[#D4AF37] to-[#B8860B] hover:from-[#E5C158] hover:to-[#D4AF37] text-black font-extrabold text-sm shadow-lg transition cursor-pointer flex items-center justify-center gap-1.5"
                >
                  <Sparkles size={16} />
                  Rehberi Aç
                </button>
              </div>
            </div>
          </form>
        )}

        {result && (
          <>
            {/* 1. BÖLÜM: DOĞADA VE RÜYADA KARŞINIZA ÇIKAN 4 REHBER ERK HAYVANINIZ */}
            <div className="bg-gradient-to-br from-[#121626]/95 via-[#0B0D14]/95 to-black border border-emerald-500/30 rounded-3xl p-6 sm:p-8 space-y-6 shadow-xl">
              <div className="border-b border-white/10 pb-4 space-y-2">
                <div className="inline-flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-emerald-300 bg-emerald-500/10 border border-emerald-500/30 px-3 py-1 rounded-full">
                  <Compass size={14} />
                  1. Bölüm • Rehber Erk Hayvanı Mesajlarınız
                </div>
                <h2 className="text-xl sm:text-2xl font-extrabold text-white">
                  Doğada ve Rüyada Size Mesaj Taşıyan 4 Rehber Hayvanınız
                </h2>
                <p className="text-xs sm:text-sm text-gray-300 leading-relaxed">
                  {result.ancientHigherSelf.higherSelfIdentity.philosophicalSummary}
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {result.ancientHigherSelf.powerAnimals.map((pa) => (
                  <div
                    key={pa.id}
                    className="rounded-2xl bg-black/55 border p-5 space-y-3.5 flex flex-col justify-between"
                    style={{ borderColor: `${pa.color}45` }}
                  >
                    <div className="space-y-3">
                      <div className="flex items-center justify-between gap-2">
                        <span
                          className="text-[11px] font-bold px-2.5 py-0.5 rounded-full border"
                          style={{
                            color: pa.color,
                            borderColor: `${pa.color}55`,
                            backgroundColor: `${pa.color}15`
                          }}
                        >
                          {pa.traditionBadge}
                        </span>
                        <span className="text-[11px] text-gray-400">{pa.cosmicCoordinate}</span>
                      </div>

                      <div>
                        <div className="text-xs text-gray-400">{pa.systemTitle}</div>
                        <h3
                          className="text-xl sm:text-2xl font-black mt-0.5"
                          style={{ color: pa.color }}
                        >
                          {pa.animalName}
                        </h3>
                        <div className="text-xs text-amber-200/90 font-medium mt-0.5">
                          {pa.secondaryDetail}
                        </div>
                      </div>

                      <div className="p-3.5 rounded-xl bg-white/[0.03] border border-white/10 text-xs sm:text-sm text-gray-200 leading-relaxed">
                        <strong className="text-white block mb-1">✦ Temsil Ettiği Öz Güç:</strong>
                        {pa.coreGift}
                      </div>

                      <div className="p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-500/25 text-xs sm:text-sm text-emerald-100 leading-relaxed">
                        <strong className="text-emerald-300 block mb-1">
                          🌿 Rüyada veya Günlük Hayatta Karşınıza Çıktığında Mesajı:
                        </strong>
                        {pa.whenYouEncounterIt}
                      </div>

                      <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/20 text-xs text-rose-200 leading-relaxed">
                        <strong className="text-rose-300">Dikkat Uyarısı: </strong>
                        {pa.shadowTest}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* 2. BÖLÜM: KİŞİSEL SAYI VE SEMBOL MESAJ SÖZLÜĞÜNÜZ (6 CANLI İŞARET) */}
            <div className="bg-[#0B0D14]/95 border border-[#D4AF37]/35 rounded-3xl p-6 sm:p-8 space-y-6 shadow-xl">
              <div className="border-b border-white/10 pb-4 space-y-2">
                <div className="inline-flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-[#FDE68A] bg-[#D4AF37]/15 border border-[#D4AF37]/35 px-3 py-1 rounded-full">
                  <KeyRound size={14} />
                  2. Bölüm • Kişisel Sayı &amp; Sembol Mesaj Sözlüğünüz
                </div>
                <h2 className="text-xl sm:text-2xl font-extrabold text-white">
                  Bu Sayı veya Sembolleri Gördüğünüzde Üst Benliğiniz Ne Mesaj Veriyor?
                </h2>
                <p className="text-xs sm:text-sm text-gray-300 leading-relaxed">
                  Saatte, plakada, kapı numarasında, fişte veya rüyanızda size özel aşağıdaki 6 işaret dikkat çekecek şekilde karşınıza çıktığında, o anki anlamı ve uygulamanız gereken adım:
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {result.higherSelfSignMessages.map((msg) => (
                  <div
                    key={msg.id}
                    className="p-5 rounded-2xl bg-black/50 border space-y-3.5 flex flex-col justify-between"
                    style={{ borderColor: `${msg.color}45` }}
                  >
                    <div className="space-y-3">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span
                          className="text-[11px] font-bold px-2.5 py-0.5 rounded-full border"
                          style={{
                            color: msg.color,
                            borderColor: `${msg.color}55`,
                            backgroundColor: `${msg.color}15`
                          }}
                        >
                          {msg.roleBadge}
                        </span>
                        <span
                          className="px-3 py-1 rounded-xl font-mono text-xs sm:text-sm font-black border"
                          style={{
                            color: '#FDE68A',
                            borderColor: `${msg.color}65`,
                            backgroundColor: 'rgba(212,175,55,0.12)'
                          }}
                        >
                          {msg.signCode}
                        </span>
                      </div>

                      <div>
                        <h3 className="text-lg font-extrabold text-white">{msg.title}</h3>
                        <div className="text-xs text-amber-200/90 font-medium mt-0.5">
                          Eşlik Eden Sembol: <span className="text-white">{msg.associatedSymbol}</span>
                        </div>
                      </div>

                      <div className="p-3.5 rounded-xl bg-white/[0.03] border border-white/10 text-xs sm:text-sm text-gray-200 leading-relaxed">
                        <strong className="text-[#FDE68A] block mb-1">
                          ✦ Karşınıza Çıktığında Üst Benliğinizin Mesajı:
                        </strong>
                        {msg.whenSeenMessage}
                      </div>

                      <div className="p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-500/25 text-xs sm:text-sm text-emerald-100 leading-relaxed">
                        <strong className="text-emerald-300 block mb-1">
                          ➜ O An Yapmanız Gereken Adım:
                        </strong>
                        {msg.immediateAction}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* 3. BÖLÜM: DOĞDUĞUNUZ DAKİKANIN GÖKYÜZÜ ELÇİSİ & MESAJ VAKİTLERİ */}
            {birthTimePortalItem ? (
              <div className="bg-[#0B0D14]/95 border border-teal-500/35 rounded-3xl p-6 sm:p-8 space-y-4">
                <div className="inline-flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-teal-300 bg-teal-500/10 border border-teal-500/30 px-3 py-1 rounded-full">
                  <Clock size={14} />
                  3. Bölüm • Doğduğunuz Dakikanın Mesaj Kanalı
                </div>
                <h2 className="text-xl sm:text-2xl font-extrabold text-white">
                  Gökyüzü Nöbetçi Gezegeniniz:{' '}
                  <span className="text-teal-300">
                    {result.summaryMetrics.chaldeanHourPlanet}
                  </span>{' '}
                  ({result.summaryMetrics.isDayBirth ? 'Gündüz Doğumu' : 'Gece Doğumu'})
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs sm:text-sm text-gray-200 leading-relaxed">
                  <div className="p-4 rounded-2xl bg-white/[0.03] border border-white/10">
                    <strong className="text-teal-300 block mb-1">
                      ✦ İşaretlerin En Açık Geldiği Vakitler:
                    </strong>
                    Doğduğunuz dakika gökyüzünde nöbette olan{' '}
                    <strong className="text-white">
                      {result.summaryMetrics.chaldeanHourPlanet}
                    </strong>{' '}
                    gezegeni sizin özel haberleşme kanalınızdır. Gün içinde bu gezegenin saatlerinde aklınıza düşen ani fikirler, gelen telefonlar ve karşılaştığınız semboller doğrudan yol gösterici mesaj taşır.
                  </div>
                  <div className="p-4 rounded-2xl bg-white/[0.03] border border-white/10">
                    <strong className="text-amber-300 block mb-1">
                      ✦ {result.summaryMetrics.isDayBirth ? 'Gündüz Doğumu Mesaj Biçimi:' : 'Gece Doğumu Mesaj Biçimi:'}
                    </strong>
                    {result.summaryMetrics.isDayBirth
                      ? 'Güneş ufkun üzerindeyken doğduğunuz için üst benlik mesajlarınız size çoğunlukla dış dünyadan; insanların kurduğu bir cümle, karşınıza çıkan açık bir fırsat veya görsel bir sembol üzerinden gelir.'
                      : 'Güneş battıktan sonra doğduğunuz için en güçlü üst benlik mesajlarınız rüyalar, uykuya geçiş anındaki içe doğuşlar ve yalnız kaldığınızda beliren sessiz sezgiler üzerinden gelir.'}
                  </div>
                </div>
              </div>
            ) : (
              <div className="bg-teal-500/5 border border-dashed border-teal-500/30 rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3 text-xs sm:text-sm text-gray-300">
                <div className="flex items-center gap-2">
                  <Clock size={16} className="text-teal-400 shrink-0" />
                  <span>
                    Doğum saatinizi biliyorsanız ekleyerek <strong>Doğum Dakikası Gökyüzü Elçinizi</strong> ve <strong>Mesaj Alma Biçiminizi</strong> de görebilirsiniz.
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setShowForm(true)}
                  className="px-3 py-1.5 rounded-xl bg-teal-500/15 border border-teal-400/35 text-teal-300 text-xs font-bold cursor-pointer"
                >
                  Saat Ekle
                </button>
              </div>
            )}

            {renderSourcesAccordion()}
          </>
        )}
      </div>
    </div>
  );
}

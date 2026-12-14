"use client";

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { 
  Heart, 
  Activity, 
  Network, 
  Compass, 
  Fingerprint, 
  Shapes, 
  Calculator, 
  Gem, 
  Layers, 
  Sparkles, 
  Wrench, 
  ArrowLeft,
  X,
  Smartphone,
  Award,
  Book,
  ExternalLink,
  Flame,
  MoonStar,
  ScrollText,
  Hand
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useContent } from '@/lib/useContent';

interface LessonCategory {
  id: string;
  title: string;
  desc: string;
  icon: React.ReactNode;
  route: string;
  isUnderConstruction?: boolean;
}

const ROLE_LEVELS: Record<string, number> = {
  free: 0,
  seeker: 0,
  apprentice: 1,
  journeyman: 2,
  master: 3,
  admin: 4,
};

export default function KadimDerslerPage() {
  const router = useRouter();
  const { role } = useAuth();
  const isAdmin = role === 'admin';
  const [selectedConstruction, setSelectedConstruction] = useState<LessonCategory | null>(null);
  
  const { data: resourcesData } = useContent<any[]>('/api/content/resources');
  const userLvl = ROLE_LEVELS[role || 'free'] ?? 0;
  const filteredResources = (resourcesData ?? []).filter((r) => r.level <= userLvl);

  const categories: LessonCategory[] = [
    { 
      id: 'duygusal-hastaliklar', 
      title: 'Hastalıkların Duygusal Nedenleri', 
      desc: 'Bedenimizdeki rahatsızlıkların ardında yatan zihinsel ve ruhsal sebepleri ve iyileştirici telkinleri keşfedin.',
      icon: <Heart size={28} className="text-red-400" />, 
      route: '/kadim-dersler/duygusal-hastaliklar' 
    },
    { 
      id: 'numeroloji', 
      title: 'Numeroloji ve Sayıların Sırrı', 
      desc: 'Pisagor ve Keldani ekolleriyle kader sayılarınızı, ruh güdülerinizi ve yaşam döngülerinizi hesaplamayı öğrenin.',
      icon: <Calculator size={28} className="text-yellow-400" />, 
      route: '/kadim-dersler/numeroloji'
    },
    { 
      id: 'astroloji', 
      title: 'Ezoterik Astroloji', 
      desc: '4 boyutlu ruhsal doğum haritası okuma sanatı. Gezegenler, evler ve burçların derin ezoterik anlamları.',
      icon: <Compass size={28} className="text-blue-400" />, 
      route: '/kadim-dersler/astroloji'
    },
    { 
      id: 'human', 
      title: 'Human Design (Kozmik Tasarım)', 
      desc: 'Genetik şifrelerinizi ve orijinal tasarımınızı keşfedin. Tipler, otoriteler ve 9 enerji merkezinin mekaniği.',
      icon: <Fingerprint size={28} className="text-purple-400" />, 
      route: '/kadim-dersler/human-design'
    },
    { 
      id: 'rune', 
      title: 'Rune Tılsımları', 
      desc: '24 Elder Futhark sembolünün kozmik enerjileri, tılsımlı bağlamalar oluşturma ve ritüel yöntemleri.',
      icon: <Gem size={28} className="text-emerald-400" />, 
      route: '/kadim-dersler/rune'
    },
    { 
      id: 'yoga', 
      title: 'Yoga Asanaları ve Nadiler', 
      desc: 'Ashtanga 8 basamaklı yol, asanalar, enerji kilitleri (bandhalar) ve pranayama nefes kontrol yöntemleri.',
      icon: <Sparkles size={28} className="text-cyan-400" />, 
      route: '/kadim-dersler/yoga'
    },
    { 
      id: 'kabbalah', 
      title: 'Evrensel Kabbalah', 
      desc: 'Hayat ağacı (Sephiroth), 10 ilahi küre, kozmik enerjiler ve tekamül yollarının sırları.',
      icon: <Network size={28} className="text-indigo-400" />, 
      route: '/kadim-dersler/kabbalah'
    },
    { 
      id: 'akupunktur', 
      title: 'Akupunktur ve Meridyenler', 
      desc: 'Bedenimizdeki enerji kanalları (meridyenler), akupresür noktaları ve element dengeleri.',
      icon: <Activity size={28} className="text-teal-400" />, 
      route: '/kadim-dersler/akupunktur'
    },
    { 
      id: 'sembolizm', 
      title: 'Kadim Sembolizm', 
      desc: 'Ezoterik semboller, geometriler ve evrensel arketiplerin taşıdığı gizli frekanslar.',
      icon: <Shapes size={28} className="text-orange-400" />, 
      route: '/kadim-dersler/sembolizm'
    },
    { 
      id: 'tarot', 
      title: 'Tarot ve Büyük Arkana', 
      desc: '78 kartın taşıdığı arketipsel enerjiler, açılım şablonları ve kadersel yol göstericiler.',
      icon: <Layers size={28} className="text-pink-400" />, 
      route: '/kadim-dersler/tarot'
    },
    {
      id: 'hermetizm',
      title: 'Hermetizm & İçsel Simya',
      desc: 'Corpus Hermeticum, Zümrüt Tablet, 7 Evrensel Yasa (Kybalion) ve Magnum Opus dönüşüm aşamaları.',
      icon: <Flame size={28} className="text-amber-400" />,
      route: '/kadim-dersler/hermetizm'
    },
    {
      id: 'tasavvuf',
      title: 'Tasavvuf İrfanı & 7 Mertebe',
      desc: 'Nefsin 7 Mertebesi (Etvar-ı Seb’a), İbn Arabî’de Vahdet-i Vücud, İlm-i Huruf ve Letâif-i Seb’a.',
      icon: <MoonStar size={28} className="text-emerald-400" />,
      route: '/kadim-dersler/tasavvuf'
    },
    {
      id: 'tabletler',
      title: 'Kadim Tabletler & Yazıtlar',
      desc: 'Sümer çivi yazılı yaratılış ve tufan tabletlerinden (Atrahasis, Gılgamış, İnanna’nın 7 Kapısı) Babil MUL.APIN gök atlasına, Şabaka Taşı ve Pert Em Hru papirüslerine uzanan yazılı insanlık hafızası.',
      icon: <ScrollText size={28} className="text-amber-300" />,
      route: '/kadim-dersler/tabletler'
    },
    {
      id: 'ilm-i-kiyafet',
      title: 'İlm-i Kıyâfet, El & Beden Mizacı',
      desc: 'İbn Sînâ’nın 4 Mizaç (Demevî, Safravî, Balgamî, Sevdavî) ilmi, Marifetnâme fizyonomisi ve İlm-i Kef interaktif avuç içi 7 gezegen tepesi ile çizgi okuma sanatı.',
      icon: <Hand size={28} className="text-amber-400" />,
      route: '/kadim-dersler/ilm-i-kiyafet'
    },
  ];

  const handlePress = (cat: LessonCategory) => {
    const isApprenticeOrHigher = role && role !== 'free';
    console.log("Web handlePress click:", { catId: cat.id, role, isApprenticeOrHigher });
    if (cat.id !== 'duygusal-hastaliklar' && !isApprenticeOrHigher && role !== 'admin') {
      return;
    }

    if (cat.isUnderConstruction && !isAdmin) {
      setSelectedConstruction(cat);
      return;
    }
    router.push(cat.route);
  };

  return (
    <div className="min-h-screen pt-32 pb-24 px-4 sm:px-6 lg:px-8 relative bg-transparent selection:bg-[#D4AF37] selection:text-black">
      {/* Mystical deep background */}
      <div className="fixed inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-[#110022] via-black to-black -z-50" />
      
      <div className="max-w-6xl mx-auto relative">
        {/* Back Button */}
        <button onClick={() => router.push('/')} className="mb-8 flex items-center text-white/50 hover:text-[#D4AF37] transition-colors">
          <ArrowLeft size={20} className="mr-2" /> Tapınağa Dön
        </button>

        {/* Header */}
        <div className="text-center mb-16 animate-in fade-in duration-1000">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#D4AF37]/10 border border-[#D4AF37]/30 text-[#D4AF37] text-xs font-semibold tracking-wider uppercase mb-4 shadow-[0_0_15px_rgba(212,175,55,0.15)]">
            <Sparkles size={14} className="text-[#D4AF37]" />
            <span>7Layers Ancient Knowledge Realm • Kadim Bilgiler Alanı</span>
          </div>
          <h1 className="text-4xl md:text-5xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-[#D4AF37] via-yellow-200 to-[#D4AF37] py-4 mb-4 tracking-wider uppercase leading-normal">
            Okült İlimler Kütüphanesi
          </h1>
          <p className="text-lg text-white/60 max-w-2xl mx-auto leading-relaxed">
            Ruhsal tekamülünüzü destekleyecek, binlerce yıllık kadim bilgileri barındıran ezoterik öğretilerimiz.
          </p>
        </div>

        {/* Categories Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {categories.map((cat, i) => {
            const showConstruction = cat.isUnderConstruction && !isAdmin;
            const isApprenticeOrHigher = role && role !== 'free';
            const isLocked = cat.id !== 'duygusal-hastaliklar' && !isApprenticeOrHigher && !isAdmin;
            return (
              <div 
                key={cat.id} 
                onClick={() => handlePress(cat)}
                className={`relative group overflow-hidden rounded-3xl p-[1px] cursor-pointer transition-all duration-500 hover:scale-[1.02] ${
                  showConstruction || isLocked ? 'opacity-75 hover:opacity-100' : 'shadow-2xl hover:shadow-[#D4AF37]/15'
                }`}
                style={{ animationDelay: `${i * 80}ms` }}
              >
                {/* Golden Animated Border on Hover */}
                <div className="absolute inset-0 bg-gradient-to-br from-[#D4AF37] via-black/40 to-[#D4AF37] opacity-20 group-hover:opacity-100 transition-opacity duration-500" />
                
                <div className="relative h-full bg-black/90 backdrop-blur-xl rounded-3xl p-6 md:p-8 border border-white/10 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between mb-6">
                      <div className="w-14 h-14 rounded-2xl bg-white/5 flex items-center justify-center border border-white/10">
                        {cat.icon}
                      </div>

                    </div>

                    <h3 className="text-xl font-bold text-white mb-3 group-hover:text-[#D4AF37] transition-colors">
                      {cat.title}
                    </h3>
                    <p className="text-sm text-white/50 leading-relaxed mb-6">
                      {cat.desc}
                    </p>
                  </div>

                  <div className="flex items-center justify-between border-t border-white/5 pt-4">
                    {isLocked ? (
                      <span className="text-xs font-semibold text-red-400 flex items-center">
                        Derece Kilitli 🔒
                      </span>
                    ) : cat.isUnderConstruction ? (
                      <span className="text-xs font-semibold text-mystic-accent flex items-center">
                        {isAdmin ? 'Erişime Açık (Admin) →' : 'Dersi İncele 🔒'}
                      </span>
                    ) : (
                      <span className="text-xs font-semibold text-[#D4AF37] flex items-center group-hover:translate-x-1 transition-transform">
                        Eğitime Başla <Sparkles size={12} className="ml-1.5" />
                      </span>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Seviyeye Uygun Kaynaklar */}
        {isAdmin && (
          <div className="mt-16 bg-black/40 backdrop-blur-md border border-white/10 rounded-3xl p-6 md:p-8">
            <div className="flex items-center gap-4 mb-6">
              <div className="w-12 h-12 rounded-2xl bg-[#D4AF37]/10 border border-[#D4AF37]/30 flex items-center justify-center text-[#D4AF37]">
                <Book size={24} />
              </div>
              <div>
                <h2 className="text-2xl font-bold text-white">Seviyeye Uygun Kaynaklar</h2>
                <p className="text-white/50 text-sm">
                  Tekamül derecenize göre erişiminize açılan kitaplar, rehberler ve araştırma konuları.
                </p>
              </div>
            </div>

            {filteredResources.length === 0 ? (
              <p className="text-white/40 text-sm italic">Henüz bu seviyeye uygun bir kaynak tanımlanmamış.</p>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {filteredResources.map((res: any) => {
                  const isPdf = res.type === 'pdf';
                  const isBook = res.type === 'book';
                  return (
                    <div 
                      key={res.id} 
                      className="p-5 rounded-2xl bg-white/5 border border-white/5 hover:border-[#D4AF37]/30 transition-all flex flex-col justify-between"
                    >
                      <div>
                        <div className="flex items-center justify-between mb-3">
                          <span className={`text-[10px] uppercase font-bold tracking-wider px-2.5 py-1 rounded-full ${
                            isPdf ? 'bg-red-500/10 text-red-400 border border-red-500/20' : 
                            isBook ? 'bg-blue-500/10 text-blue-400 border border-blue-500/20' : 
                            'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                          }`}>
                            {res.type === 'pdf' ? 'PDF Rehber' : res.type === 'book' ? 'Kitap' : 'Araştırma'}
                          </span>
                          <span className="text-[10px] text-white/40">Derece Seviyesi: {res.level}</span>
                        </div>
                        <h3 className="text-base font-bold text-white mb-2">{res.title}</h3>
                        <p className="text-xs text-white/50 leading-relaxed mb-4">{res.description}</p>
                      </div>
                      {res.fileUrl ? (
                        <a 
                          href={res.fileUrl} 
                          target="_blank" 
                          rel="noopener noreferrer" 
                          className="text-xs font-bold text-[#D4AF37] hover:text-yellow-200 transition-colors flex items-center mt-2 cursor-pointer self-start"
                        >
                          {isPdf ? 'Dosyayı İndir' : 'Kaynağa Git'} <ExternalLink size={12} className="ml-1.5" />
                        </a>
                      ) : (
                        <span className="text-xs text-white/30 italic mt-2">Arayış ve Keşif Kaynağı (Bireysel Araştırma)</span>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* Exams Banner */}
        <div className="mt-16 bg-gradient-to-r from-mystic-surface/40 via-mystic-primary/5 to-mystic-surface/40 border border-mystic-primary/20 rounded-3xl p-8 backdrop-blur-md flex flex-col md:flex-row justify-between items-center gap-6 shadow-[0_0_30px_rgba(212,175,55,0.05)] hover:border-mystic-primary/40 transition-all duration-300">
          <div className="flex items-center gap-5 text-center md:text-left flex-col md:flex-row">
            <div className="w-16 h-16 rounded-full bg-mystic-primary/10 border border-mystic-primary/30 flex items-center justify-center shrink-0">
              <Award className="text-mystic-primary" size={32} />
            </div>
            <div>
              <h2 className="text-2xl font-bold text-white mb-2">Sınavlar ve Derece Değerlendirmeleri</h2>
              <p className="text-mystic-text-muted text-sm max-w-xl">
                Dersleri tamamladıktan sonra seviyenizi test etmek, derece atlamak ve yeni kilitleri açmak için sınavlar merkezini ziyaret edin.
              </p>
            </div>
          </div>
          <button 
            onClick={() => router.push('/tests')}
            className="px-8 py-4 bg-gradient-to-r from-mystic-primary to-mystic-accent text-black font-extrabold text-sm rounded-2xl hover:shadow-[0_0_20px_rgba(212,175,55,0.4)] transition-all shrink-0 cursor-pointer w-full md:w-auto"
          >
            Sınavlara Git
          </button>
        </div>
      </div>

      {/* Under Construction Popup Modal */}
      {selectedConstruction && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-300">
          <div className="bg-mystic-surface border border-mystic-primary/30 rounded-3xl p-8 max-w-md w-full text-center relative overflow-hidden shadow-[0_0_50px_rgba(212,175,55,0.15)]">
            {/* Glow */}
            <div className="absolute -top-20 -left-20 w-40 h-40 bg-mystic-primary/10 rounded-full blur-3xl pointer-events-none" />
            
            <button 
              onClick={() => setSelectedConstruction(null)}
              className="absolute top-4 right-4 text-white/40 hover:text-white transition-colors"
            >
              <X size={24} />
            </button>

            <div className="w-16 h-16 rounded-full bg-[#D4AF37]/10 border border-[#D4AF37]/30 flex items-center justify-center mx-auto mb-6">
              <Wrench className="text-[#D4AF37]" size={30} />
            </div>

            <h3 className="text-2xl font-bold text-white mb-2">{selectedConstruction.title}</h3>
            <p className="text-[#D4AF37] text-xs font-bold uppercase tracking-wider mb-4">Hazırlık Aşamasında</p>
            
            <p className="text-mystic-text-muted text-sm leading-relaxed mb-6">
              Sümer, Babil ve Hermetik tablet çevirileri ile ders içerikleri titizlikle hazırlanmaktadır. Çok yakında erişime açılacaktır.
            </p>

            <button 
              onClick={() => setSelectedConstruction(null)}
              className="bg-gradient-to-r from-mystic-primary to-mystic-accent text-black font-bold px-8 py-3 rounded-full hover:shadow-[0_0_20px_rgba(212,175,55,0.4)] transition-all duration-300 w-full"
            >
              Anladım
            </button>
          </div>
        </div>
      )}    </div>
  );
}

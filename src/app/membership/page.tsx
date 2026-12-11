"use client";

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { 
  Wrench, 
  ArrowLeft, 
  Crown, 
  Plus, 
  Trash2, 
  Edit3, 
  Check, 
  X, 
  Save, 
  ShieldCheck,
  AlertCircle,
  Loader2
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { motion, AnimatePresence } from 'framer-motion';

interface Tier {
  id: string;
  level: number;
  title: string;
  price: string;
  description: string;
  benefits: string[];
  color: string;
  borderColor: string;
  textColor: string;
  glowColor: string;
}

const ROLE_LEVELS: Record<string, number> = {
  free: 0,
  apprentice: 1,
  journeyman: 2,
  master: 3,
  admin: 999,
};

const LEVEL_1_EXAMS = ['akupunktur_1', 'kabbalah_1', 'astroloji_1', 'human_1', 'numeroloji_1', 'rune1', 'yoga_1'];
const LEVEL_2_EXAMS = ['akupunktur_2', 'kabbalah_2', 'astroloji_2', 'human_2', 'numeroloji_2', 'rune2', 'yoga_2'];
const ENTRY_EXAMS = ['aura', 'duygusal_hastaliklar_50'];

const INITIAL_TIERS: Tier[] = [
  {
    id: 'apprentice',
    level: 1,
    title: 'Çırak Seviyesi',
    price: '396 TL / Ay',
    description: 'Ezoterik akademiye ilk adımınızı atın. 1. Derece kadim dersler, sesli anlatımlar ve Çıraklık locası.',
    benefits: [
      'Tüm kadim derslerin 1. Derece (Çıraklık) yazılı ve sesli içerikleri',
      '1. Derece Çıraklık sınavlarına giriş hakkı',
      'Ezoterik Meclis — Çıraklık Özel Kitap & Tefekkür Locası',
      'Çıraklık derecesine özel kadim kitap ve kaynak önerileri',
      'Arayış derecesindeki tüm temel araç ve pratiklere erişim'
    ],
    color: 'from-red-500/20 to-rose-500/20',
    borderColor: 'border-red-500/30',
    textColor: 'text-red-400',
    glowColor: 'rgba(239,68,68,0.15)'
  },
  {
    id: 'journeyman',
    level: 2,
    title: 'Kalfa Seviyesi',
    price: '639 TL / Ay',
    description: 'İlmî derinliğinizi artırın. 2. Derece ileri dersler, Tummo nefes pratiği ve Kalfalık locası.',
    benefits: [
      'Tüm kadim derslerin 1. ve 2. Derece (Çıraklık & Kalfalık) yazılı ve sesli içerikleri',
      '2. Derece Kalfalık sınavlarına giriş hakkı',
      'İleri seviye nefes pratiği: Tummo (İçsel Ateş) Nefes Tekniği',
      'Ezoterik Meclis — Kalfalık ve Çıraklık Özel Kitap & Tefekkür Locaları',
      'Kalfalık derecesine özel ileri kaynak ve eser önerileri'
    ],
    color: 'from-green-500/20 to-emerald-500/20',
    borderColor: 'border-green-500/30',
    textColor: 'text-green-400',
    glowColor: 'rgba(34,197,94,0.15)'
  },
  {
    id: 'master',
    level: 3,
    title: 'Usta Seviyesi',
    price: '999 TL / Ay',
    description: 'Üstatlık mührüne ulaşın. Günlük Meditasyon Rehberi, tüm kapsamlı analizler, 3. Derece dersler ve Kadim Uygulamalar dahil.',
    benefits: [
      'Günlük Meditasyon Rehberi & 365 Günlük 4 Âlem Takvimi (Ücretsiz Dahil)',
      'Tüm kapsamlı analiz raporlarına sınırsız erişim (Doğum Haritası, Kabalistik 4 Âlem, Kariyer, Human Design, Numeroloji, Karmik & Enkarnasyon, Kozmik Matris)',
      'Kadim Uygulamalar (Mikrokozmik Yörünge ve ileri inisiyasyon pratikleri)',
      'Tüm kadim derslerin 1., 2. ve 3. Derece (Ustalık) yazılı ve sesli içerikleri',
      '3. Derece Ustalık sınavlarına giriş hakkı',
      'Ezoterik Meclis — Ustalık, Kalfalık ve Çıraklık Özel Localarına tam erişim',
      'Ustalık derecesine özel başucu kaynak ve eser önerileri'
    ],
    color: 'from-purple-500/20 to-fuchsia-500/20',
    borderColor: 'border-purple-500/30',
    textColor: 'text-purple-400',
    glowColor: 'rgba(168,85,247,0.15)'
  }
];

const getTierHexColor = (textColor: string) => {
  if (textColor.includes('red')) return '#EF4444';
  if (textColor.includes('green')) return '#22C55E';
  if (textColor.includes('purple')) return '#A855F7';
  if (textColor.includes('#D4AF37')) return '#D4AF37';
  if (textColor.includes('blue')) return '#3B82F6';
  return '#F59E0B'; // default amber/yellow
};

export default function MembershipPage() {
  const router = useRouter();
  const { role, user, passedExams, isLoading } = useAuth();
  const isAdmin = role === 'admin';
  const userLevel = ROLE_LEVELS[role] ?? 0;

  // Determine exam completion status
  const hasPassedEntry = ENTRY_EXAMS.every(id => passedExams.includes(id));
  const hasPassedLevel1 = LEVEL_1_EXAMS.every(id => passedExams.includes(id));
  const hasPassedLevel2 = LEVEL_2_EXAMS.every(id => passedExams.includes(id));

  // Load from localStorage or default (with version control to override stale cache)
  const [tiers, setTiers] = useState<Tier[]>(() => {
    if (typeof window !== 'undefined') {
      const version = localStorage.getItem('membership_tiers_version');
      if (version !== 'v5') {
        localStorage.removeItem('membership_tiers');
        localStorage.setItem('membership_tiers_version', 'v5');
        return INITIAL_TIERS;
      }
      const saved = localStorage.getItem('membership_tiers');
      if (saved) {
        try {
          return JSON.parse(saved);
        } catch (e) {
          console.error(e);
        }
      }
    }
    return INITIAL_TIERS;
  });

  const [editingTier, setEditingTier] = useState<Tier | null>(null);
  const [newBenefit, setNewBenefit] = useState('');

  const saveTiersToStorage = (updatedTiers: Tier[]) => {
    setTiers(updatedTiers);
    localStorage.setItem('membership_tiers', JSON.stringify(updatedTiers));
  };

  const handleEditClick = (tier: Tier) => {
    setEditingTier({ ...tier, benefits: [...tier.benefits] });
    setNewBenefit('');
  };

  const handleSaveEdit = () => {
    if (!editingTier) return;
    const updated = tiers.map(t => t.id === editingTier.id ? editingTier : t);
    saveTiersToStorage(updated);
    setEditingTier(null);
  };

  const handleAddBenefit = () => {
    if (!editingTier || !newBenefit.trim()) return;
    setEditingTier({
      ...editingTier,
      benefits: [...editingTier.benefits, newBenefit.trim()]
    });
    setNewBenefit('');
  };

  const handleRemoveBenefit = (index: number) => {
    if (!editingTier) return;
    const updatedBenefits = editingTier.benefits.filter((_, i) => i !== index);
    setEditingTier({
      ...editingTier,
      benefits: updatedBenefits
    });
  };

  // Filter visible tiers based on current role and passing status
  const getVisibleTiers = () => {
    if (isAdmin) return tiers;

    const visible: Tier[] = [];

    if (userLevel === 0) {
      // Free: show Çırak card if entry exams are passed
      if (hasPassedEntry) {
        const apprenticeTier = tiers.find(t => t.id === 'apprentice');
        if (apprenticeTier) visible.push(apprenticeTier);
      }
    } else if (userLevel === 1) {
      // Apprentice: show Çırak card (as Current)
      const apprenticeTier = tiers.find(t => t.id === 'apprentice');
      if (apprenticeTier) visible.push(apprenticeTier);

      // Show Kalfa card (with Upgrade action) only if all Level 1 exams are passed
      if (hasPassedLevel1) {
        const journeymanTier = tiers.find(t => t.id === 'journeyman');
        if (journeymanTier) visible.push(journeymanTier);
      }
    } else if (userLevel === 2) {
      // Journeyman: show Kalfa card (as Current)
      const journeymanTier = tiers.find(t => t.id === 'journeyman');
      if (journeymanTier) visible.push(journeymanTier);

      // Show Usta card (with Upgrade action) only if all Level 2 exams are passed
      if (hasPassedLevel2) {
        const masterTier = tiers.find(t => t.id === 'master');
        if (masterTier) visible.push(masterTier);
      }
    } else if (userLevel === 3) {
      // Master: show Usta card (as Current)
      const masterTier = tiers.find(t => t.id === 'master');
      if (masterTier) visible.push(masterTier);
    }

    return visible;
  };

  const visibleTiers = getVisibleTiers();

  // Lock the page for everyone except admin
  React.useEffect(() => {
    if (!isLoading && role !== 'admin') {
      router.push('/');
    }
  }, [role, isLoading, router]);

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center text-white bg-mystic-dark">
        <Loader2 className="animate-spin text-mystic-primary" size={36} />
      </div>
    );
  }

  if (role !== 'admin') {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center text-white bg-mystic-dark p-6 text-center">
        {/* Background radial gradient */}
        <div className="fixed inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-[#0f0724] via-black to-black -z-50" />
        
        <div className="max-w-md bg-black/60 backdrop-blur-md border border-red-500/20 rounded-3xl p-8 shadow-2xl">
          <AlertCircle className="text-red-500 mx-auto mb-4" size={48} />
          <h1 className="text-2xl font-bold mb-3 text-white">Erişim Engellendi</h1>
          <p className="text-white/60 text-sm leading-relaxed mb-6">
            Bu sayfa geçici olarak bakımdadır ve yalnızca yöneticilerin erişimine açıktır.
          </p>
          <button 
            onClick={() => router.push('/')} 
            className="w-full bg-gradient-to-r from-red-600 to-rose-600 hover:from-rose-600 hover:to-red-600 text-white font-bold py-3.5 rounded-xl transition-all flex justify-center items-center shadow-lg cursor-pointer text-xs uppercase tracking-wider"
          >
            Ana Sayfaya Dön
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen pt-32 pb-24 px-6 relative bg-transparent">
      {/* Background radial gradient */}
      <div className="fixed inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-[#0f0724] via-black to-black -z-50" />
      
      <div className="max-w-6xl mx-auto relative">
        {/* Header */}
        <div className="flex flex-col md:flex-row justify-between items-center mb-12 gap-6">
          <div>
            {isAdmin ? (
              <>
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-red-500/30 bg-red-500/5 text-red-400 text-xs font-semibold uppercase tracking-wider mb-4">
                  <ShieldCheck size={14} /> Admin Düzenleme Modu
                </div>
                <h1 className="text-3xl md:text-4xl font-extrabold text-white tracking-wider uppercase leading-none">
                  Seviyeler Yönetimi
                </h1>
                <p className="text-sm text-white/50 mt-2">
                  Seviye kartlarını düzenleyin ve kaydedin. Değişiklikler tarayıcıda kalıcı olarak saklanır.
                </p>
              </>
            ) : (
              <>
                <h1 className="text-3xl md:text-4xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-mystic-primary to-mystic-accent tracking-wider uppercase leading-none pb-2">
                  Üyelik Seviyeleri
                </h1>
                <p className="text-sm text-white/50 mt-2">
                  Ruhsal yolculuğunuzda yükselmek ve ezoterik kapıları açmak için size en uygun seviyeyi seçin.
                </p>
              </>
            )}
          </div>
        </div>

        {/* Empty state for free users who haven't passed entry exams */}
        {!isAdmin && userLevel === 0 && !hasPassedEntry && (
          <div className="max-w-2xl mx-auto bg-black/40 backdrop-blur-md border border-[#D4AF37]/20 rounded-3xl p-8 text-center shadow-lg">
            <div className="w-16 h-16 rounded-full bg-[#D4AF37]/10 border border-[#D4AF37]/30 flex items-center justify-center mx-auto mb-6">
              <AlertCircle className="text-[#D4AF37]" size={32} />
            </div>
            <h3 className="text-xl font-bold text-white mb-3">Seviyeler Henüz Açılmadı</h3>
            <p className="text-white/60 text-sm leading-relaxed mb-8">
              Üyelik seviyelerine (Çırak, Kalfa, Usta) katılabilmek için öncelikle Giriş Sınavlarını (Aura & Çakra Sınavı ve Hastalıkların Duygusal Nedenleri Sınavı) başarıyla tamamlamanız gerekmektedir.
            </p>
            <Link 
              href="/tests"
              className="inline-flex bg-gradient-to-r from-[#D4AF37] to-amber-500 text-black font-bold px-8 py-3 rounded-full hover:shadow-[0_0_20px_rgba(212,175,55,0.4)] transition-all uppercase tracking-wider text-xs"
            >
              Sınav Merkezine Git
            </Link>
          </div>
        )}

        {/* Tiers Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 justify-center">
          {visibleTiers.map((tier) => {
            const tierLevel = tier.level;
            let buttonText = "Yükselt";
            let isCurrent = false;
            let isUnlocked = false;

            if (userLevel === tierLevel) {
              buttonText = "MEVCUT SEVİYENİZ";
              isCurrent = true;
            } else if (userLevel > tierLevel) {
              buttonText = "ERİŞİME AÇIK";
              isUnlocked = true;
            } else {
              buttonText = `${tier.title.split(' ')[0].toUpperCase()} OL`;
            }

            return (
              <div 
                key={tier.id}
                className={`relative overflow-hidden rounded-3xl p-[1px] group transition-all duration-300 ${!isAdmin ? 'hover:-translate-y-2' : ''}`}
                style={{
                  background: `linear-gradient(135deg, ${getTierHexColor(tier.textColor)}30, rgba(255,255,255,0.05))`
                }}
              >
                {/* Card Body */}
                <div className="relative h-full bg-black/80 backdrop-blur-xl rounded-3xl p-8 flex flex-col justify-between min-h-[500px]">
                  <div 
                    className="absolute inset-0 opacity-10 pointer-events-none blur-3xl rounded-3xl"
                    style={{ backgroundColor: tier.glowColor }}
                  />

                  {/* Edit Badge */}
                  {isAdmin && (
                    <button 
                      onClick={() => handleEditClick(tier)}
                      className="absolute top-6 right-6 p-2 rounded-full bg-white/5 border border-white/10 text-white/60 hover:text-[#D4AF37] hover:border-[#D4AF37]/30 hover:bg-[#D4AF37]/5 transition-all cursor-pointer z-10 animate-pulse"
                      title="Düzenle"
                    >
                      <Edit3 size={16} />
                    </button>
                  )}

                  <div>
                    <div className={`inline-flex items-center justify-center p-3 rounded-2xl bg-white/5 border border-white/10 mb-6 ${tier.textColor}`}>
                      <Crown size={24} />
                    </div>
                    
                    <h3 className="text-2xl font-bold text-white mb-2">{tier.title}</h3>
                    <div className={`text-xl font-extrabold mb-4 ${tier.textColor}`}>{tier.price}</div>
                    
                    <p className="text-white/60 text-sm leading-relaxed mb-6">
                      {tier.description}
                    </p>
                  </div>

                  <div>
                    <div className="border-t border-white/5 pt-6 space-y-3">
                      {tier.benefits.map((benefit, idx) => (
                        <div key={idx} className="flex items-start gap-3 text-xs text-white/80">
                          <Check size={14} className={`mt-0.5 shrink-0 ${tier.textColor}`} />
                          <span>{benefit}</span>
                        </div>
                      ))}
                    </div>

                    {!isAdmin && (
                      <button 
                        disabled={isCurrent || isUnlocked}
                        onClick={() => router.push(`/membership/payment?tier=${tier.id}`)}
                        className={`w-full mt-8 py-3 rounded-xl font-bold text-xs uppercase tracking-wider transition-all duration-300 border ${
                          isCurrent 
                            ? 'bg-white/10 text-white/40 border-white/5 cursor-default'
                            : isUnlocked
                              ? 'bg-green-500/10 text-green-400 border-green-500/20 cursor-default'
                              : 'bg-blue-600 hover:bg-blue-500 text-white border-blue-600 hover:shadow-xl hover:scale-[1.02] cursor-pointer'
                        }`}
                      >
                        {buttonText}
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Edit Modal */}
        <AnimatePresence>
          {editingTier && (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
              <motion.div 
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="max-w-lg w-full bg-mystic-surface border border-white/10 p-8 rounded-3xl shadow-2xl relative overflow-hidden max-h-[85vh] overflow-y-auto"
              >
                <div className="flex justify-between items-center mb-6">
                  <h3 className="text-xl font-bold text-white flex items-center gap-2">
                    <Edit3 size={20} className="text-[#D4AF37]" /> Kartı Düzenle: {editingTier.title}
                  </h3>
                  <button 
                    onClick={() => setEditingTier(null)}
                    className="text-white/40 hover:text-white transition-colors cursor-pointer"
                  >
                    <X size={20} />
                  </button>
                </div>

                <div className="space-y-5">
                  <div>
                    <label className="block text-xs font-semibold text-white/50 uppercase tracking-wider mb-2">Başlık</label>
                    <input 
                      type="text" 
                      value={editingTier.title}
                      onChange={(e) => setEditingTier({ ...editingTier, title: e.target.value })}
                      className="w-full px-4 py-3 bg-black/40 border border-white/10 rounded-xl text-white text-sm focus:border-[#D4AF37] outline-none transition-all"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-white/50 uppercase tracking-wider mb-2">Fiyat</label>
                    <input 
                      type="text" 
                      value={editingTier.price}
                      onChange={(e) => setEditingTier({ ...editingTier, price: e.target.value })}
                      className="w-full px-4 py-3 bg-black/40 border border-white/10 rounded-xl text-white text-sm focus:border-[#D4AF37] outline-none transition-all"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-white/50 uppercase tracking-wider mb-2">Açıklama</label>
                    <textarea 
                      value={editingTier.description}
                      onChange={(e) => setEditingTier({ ...editingTier, description: e.target.value })}
                      rows={3}
                      className="w-full px-4 py-3 bg-black/40 border border-white/10 rounded-xl text-white text-sm focus:border-[#D4AF37] outline-none transition-all resize-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-white/50 uppercase tracking-wider mb-2">Özellikler / Ayrıcalıklar</label>
                    <div className="space-y-2 mb-3">
                      {editingTier.benefits.map((benefit, index) => (
                        <div key={index} className="flex items-center justify-between gap-3 bg-white/5 border border-white/5 px-3 py-2 rounded-lg text-xs text-white/80">
                          <span>{benefit}</span>
                          <button 
                            onClick={() => handleRemoveBenefit(index)}
                            className="text-red-400 hover:text-red-500 p-1 rounded transition-colors cursor-pointer"
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      ))}
                    </div>

                    <div className="flex gap-2">
                      <input 
                        type="text" 
                        placeholder="Yeni özellik ekle..."
                        value={newBenefit}
                        onChange={(e) => setNewBenefit(e.target.value)}
                        onKeyDown={(e) => e.key === 'Enter' && handleAddBenefit()}
                        className="flex-grow px-4 py-2 bg-black/40 border border-white/10 rounded-xl text-white text-sm focus:border-[#D4AF37] outline-none transition-all"
                      />
                      <button 
                        onClick={handleAddBenefit}
                        className="px-4 py-2 bg-[#D4AF37] hover:bg-yellow-500 text-black font-bold rounded-xl text-xs uppercase tracking-wider transition-all cursor-pointer flex items-center gap-1 shrink-0"
                      >
                        <Plus size={14} /> Ekle
                      </button>
                    </div>
                  </div>
                </div>

                <div className="flex gap-4 mt-8 pt-6 border-t border-white/5">
                  <button 
                    onClick={() => setEditingTier(null)}
                    className="flex-1 py-3 border border-white/10 text-white hover:bg-white/5 rounded-xl font-bold text-xs uppercase tracking-wider transition-all cursor-pointer"
                  >
                    İptal
                  </button>
                  <button 
                    onClick={handleSaveEdit}
                    className="flex-1 py-3 bg-gradient-to-r from-mystic-primary to-mystic-accent text-black font-bold rounded-xl text-xs uppercase tracking-wider hover:shadow-[0_0_20px_rgba(212,175,55,0.3)] transition-all cursor-pointer flex items-center justify-center gap-2"
                  >
                    <Save size={14} /> Kaydet
                  </button>
                </div>
              </motion.div>
            </div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

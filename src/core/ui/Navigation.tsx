"use client";

import React, { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { usePathname, useRouter } from 'next/navigation';
import { Menu, X, Sparkles, User, LogIn, Lock, Wrench, LogOut, Home, Compass, Activity, Bell, CheckCheck, MessageSquareReply, MessageSquare, Smartphone } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '@/context/AuthContext';
import { openPwaInstallModal } from '@/components/InstallPwaPrompt';

interface ChatNotificationItem {
  id: string;
  type?: 'announcement' | 'chat_reply';
  announcementId?: string;
  title?: string;
  body?: string;
  roomId: string;
  roomTitle: string;
  roomIcon: string;
  senderName: string;
  messageId: string;
  messagePreview: string;
  isRead: boolean;
  createdAt: string;
}

const ROLE_SHORT_LABELS: Record<string, string> = {
  free: 'Ücretsiz',
  apprentice: 'Çırak',
  journeyman: 'Kalfa',
  master: 'Usta',
  admin: 'Admin',
};

const ROLE_BADGE_STYLES: Record<string, string> = {
  free: 'bg-white/5 border-white/10 text-mystic-text-muted',
  apprentice: 'bg-amber-500/10 border-amber-500/30 text-amber-400 border-amber-500/20',
  journeyman: 'bg-blue-500/10 border-blue-500/30 text-blue-400 border-blue-500/20',
  master: 'bg-mystic-primary/10 border-mystic-primary/30 text-mystic-primary border-mystic-primary/20',
  admin: 'bg-red-500/10 border-red-500/30 text-red-400 border-red-500/20',
};

interface NavItem {
  name: string;
  href: string;
  requiresAuth?: boolean;
  isLockedForNonAdmin?: boolean;
  isUnderConstruction?: boolean;
}

export default function Navigation() {
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [notifications, setNotifications] = useState<ChatNotificationItem[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [liveToast, setLiveToast] = useState<ChatNotificationItem | null>(null);
  const [activeAnnouncement, setActiveAnnouncement] = useState<ChatNotificationItem | null>(null);
  const seenNotifIdsRef = useRef<Set<string>>(new Set());
  const unreadReplyCount = notifications.filter((n) => !n.isRead && n.type !== 'announcement').length;
  const initialFetchDoneRef = useRef(false);
  const pathname = usePathname();
  const router = useRouter();

  const { user, role, logout } = useAuth();
  const isLoggedIn = !!user;
  const isAdmin = role === 'admin';

  const getDisplayName = () => {
    if (!user) return '';
    const fullName = user.fullName || user.user_metadata?.full_name;
    if (fullName) {
      return fullName.trim().split(/\s+/)[0];
    }
    return user.email.split('@')[0];
  };

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    if (!isLoggedIn) {
      setNotifications([]);
      setUnreadCount(0);
      seenNotifIdsRef.current.clear();
      initialFetchDoneRef.current = false;
      return;
    }

    let active = true;

    const fetchNotifications = async () => {
      try {
        const res = await fetch('/api/chat/notifications?v=2', { cache: 'no-store' });
        const data = await res.json();
        if (!active || !data.success) return;

        const list: ChatNotificationItem[] = data.notifications || [];
        setNotifications(list);
        setUnreadCount(data.unreadCount || 0);

        if (!initialFetchDoneRef.current) {
          list.forEach((n) => seenNotifIdsRef.current.add(n.id));
          initialFetchDoneRef.current = true;
        } else {
          const newestUnread = list.find((n) => !n.isRead && !seenNotifIdsRef.current.has(n.id));
          list.forEach((n) => seenNotifIdsRef.current.add(n.id));
          if (newestUnread) {
            setLiveToast(newestUnread);
            setTimeout(() => {
              setLiveToast((prev) => (prev?.id === newestUnread.id ? null : prev));
            }, 6500);
          }
        }
      } catch {
        // ignore transient network errors
      }
    };

    void fetchNotifications();
    const timer = setInterval(fetchNotifications, 8000);
    return () => {
      active = false;
      clearInterval(timer);
    };
  }, [isLoggedIn]);

  const handleNotificationClick = async (notif: ChatNotificationItem) => {
    setNotifOpen(false);
    setLiveToast(null);
    const isAnnouncement = notif.type === 'announcement';
    if (!notif.isRead) {
      setNotifications((prev) => prev.map((n) => (n.id === notif.id ? { ...n, isRead: true } : n)));
      setUnreadCount((prev) => Math.max(0, prev - 1));
      try {
        await fetch('/api/chat/notifications', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(
            isAnnouncement
              ? { action: 'mark_read', announcementId: notif.announcementId || notif.messageId }
              : { action: 'mark_read', notificationId: notif.id }
          ),
        });
      } catch {
        // ignore
      }
    }
    if (isAnnouncement) {
      setActiveAnnouncement({ ...notif, isRead: true });
      return;
    }
    router.push(`/meclis?room=${encodeURIComponent(notif.roomId)}`);
  };

  const handleMarkAllRead = async () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
    setUnreadCount(0);
    try {
      await fetch('/api/chat/notifications', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'mark_read' }),
      });
    } catch {
      // ignore
    }
  };

  const baseLinks: NavItem[] = [
    { name: 'Ana Sayfa', href: '/' },
    { name: 'Frekans Odası', href: '/meditation' },
    { name: 'Nefes', href: '/breathwork' },
    { name: 'Analiz', href: '/analysis' },
    { name: 'Meydan', href: '/meclis' },
    { name: 'Blog', href: '/blog' },
    { name: 'Dersler', href: '/kadim-dersler', requiresAuth: true },
    { name: 'Seviyeler', href: '/membership', requiresAuth: true },
    { name: 'İletişim', href: '/iletisim' },
  ];

  const isMaster = role === 'master';
  const isJourneymanOrAbove = isAdmin || isMaster || role === 'journeyman';

  const hidden =
    pathname?.startsWith('/admin') ||
    pathname?.startsWith('/checkout/iframe') ||
    pathname?.startsWith('/indir') ||
    pathname?.startsWith('/links');
  if (hidden) {
    return null;
  }

  const navLinks: NavItem[] = [
    ...(isAdmin ? [{ name: 'Admin Paneli', href: '/admin/dashboard' }] : []),
    ...(isJourneymanOrAbove ? [{ name: 'Kadim Uygulamalar', href: '/vip-teknolojiler' }] : []),
    ...baseLinks
  ];

  return (
    <header 
      className={`fixed top-0 w-full z-50 transition-all duration-300 ${
        isScrolled ? `bg-mystic-dark/95 ${isAdmin ? 'xl:backdrop-blur-md' : 'lg:backdrop-blur-md'} border-b border-mystic-surface-light shadow-lg py-3` : 'bg-transparent py-5'
      }`}
    >
      <div className="max-w-[90rem] mx-auto px-4 sm:px-6 lg:px-8 flex justify-between items-center">
        {/* Logo */}
        <Link href={isAdmin ? "/admin/dashboard" : "/"} className="flex items-center gap-2.5 group shrink-0 mr-2 lg:mr-4 xl:mr-8">
          <div className="relative shrink-0 transition-transform duration-300 group-hover:scale-105">
            <Image src="/gold-logo.png" alt="7Layers Ancient Knowledge Realm" width={38} height={38} className="rounded-full block" />
          </div>
          <div className="flex flex-col">
            <span className="text-lg xl:text-xl font-extrabold bg-clip-text text-transparent bg-gradient-to-r from-mystic-primary via-mystic-accent to-mystic-primary whitespace-nowrap tracking-wide leading-none">
              7LAYERS
            </span>
            <span className="text-[7.5px] xl:text-[8.5px] tracking-[0.16em] uppercase text-mystic-primary/80 font-medium whitespace-nowrap mt-1 group-hover:text-mystic-accent transition-colors">
              Ancient Knowledge Realm
            </span>
          </div>
        </Link>

        {/* Mobile Profile / Auth (Mobile Viewports) */}
        <div className={`items-center gap-2 ml-auto ${
          isAdmin ? 'flex xl:hidden' : 'flex lg:hidden'
        }`}>
          {isLoggedIn ? (
            <>
              <button
                onClick={() => setNotifOpen((prev) => !prev)}
                className="relative w-8 h-8 rounded-full bg-white/5 border border-white/10 flex items-center justify-center text-mystic-primary hover:bg-white/10 transition-colors"
                title="Bilgelik Meydanı Bildirimleri"
              >
                <Bell size={14} />
                {unreadCount > 0 && (
                  <span className="absolute -top-1 -right-1 min-w-[16px] h-4 px-1 rounded-full bg-amber-500 text-black text-[9px] font-extrabold flex items-center justify-center shadow">
                    {unreadCount > 9 ? '9+' : unreadCount}
                  </span>
                )}
              </button>
              <Link 
                href="/profile"
                className="flex items-center gap-2 text-mystic-text-muted hover:text-mystic-accent transition-colors"
              >
                <div className="flex flex-col items-end leading-none">
                  <span className="text-[11px] font-semibold text-white truncate max-w-[70px] mb-0.5">{getDisplayName()}</span>
                  <span className={`px-1.5 py-0.5 rounded text-[8px] font-extrabold uppercase tracking-widest scale-90 origin-right ${ROLE_BADGE_STYLES[role] || ROLE_BADGE_STYLES.free}`}>
                    {ROLE_SHORT_LABELS[role] || 'Üye'}
                  </span>
                </div>
                <div className="w-8 h-8 rounded-full bg-white/5 border border-white/10 flex items-center justify-center text-mystic-primary shadow-inner shrink-0">
                  <User size={14} />
                </div>
              </Link>
            </>
          ) : (
            <Link 
              href="/auth/login" 
              className="flex items-center gap-1 px-2.5 py-1.5 rounded-full border border-mystic-primary text-mystic-primary hover:bg-mystic-primary hover:text-white transition-all text-[10px] font-bold uppercase tracking-wider"
            >
              <LogIn size={11} />
              <span>Giriş</span>
            </Link>
          )}
        </div>

        {/* Right side container */}
        <div className={`items-center gap-2 xl:gap-3 2xl:gap-6 ml-auto ${
          isAdmin ? 'hidden xl:flex' : 'hidden lg:flex'
        }`}>
          {/* Desktop Nav */}
          <nav className="flex items-center gap-1 xl:gap-1.5 2xl:gap-3">
            {navLinks.map((link) => {
              const isLocked = link.requiresAuth && !isLoggedIn;
              const isConstruction = link.isUnderConstruction && !isAdmin;
              const isLockedForNonAdmin = link.isLockedForNonAdmin && !isAdmin;
              
              if (isConstruction) {
                return (
                  <div 
                    key={link.name} 
                    className={`text-[10px] xl:text-[11px] 2xl:text-xs uppercase tracking-wider font-medium text-mystic-text-muted/40 flex items-center gap-0.5 cursor-not-allowed whitespace-nowrap`}
                    title="Yapım Aşamasında"
                  >
                    {link.name}
                    <Wrench size={9} className="opacity-70" />
                  </div>
                );
              }

              if (isLockedForNonAdmin) {
                return (
                  <div 
                    key={link.name} 
                    className={`text-[10px] xl:text-[11px] 2xl:text-xs uppercase tracking-wider font-medium text-mystic-text-muted/40 flex items-center gap-0.5 cursor-not-allowed whitespace-nowrap`}
                    title="Geçici Olarak Kapalı"
                  >
                    {link.name}
                    <Lock size={9} className="opacity-70" />
                  </div>
                );
              }

              return isLocked ? (
                <Link 
                  key={link.name} 
                  href="/auth/login"
                  className={`text-[10px] xl:text-[11px] 2xl:text-xs uppercase tracking-wider font-medium transition-colors hover:text-mystic-accent text-mystic-text-muted/50 flex items-center gap-0.5 whitespace-nowrap`}
                  title="Üyelik Gerektirir"
                >
                  {link.name}
                  <Lock size={9} className="opacity-70" />
                </Link>
              ) : (
                <Link 
                  key={link.name} 
                  href={link.href}
                  className={`text-[10px] xl:text-[11px] 2xl:text-xs uppercase tracking-wider font-medium transition-colors hover:text-mystic-accent whitespace-nowrap flex items-center gap-1 ${
                    pathname === link.href ? 'text-mystic-accent border-b border-mystic-accent pb-1' : 'text-mystic-text-muted'
                  }`}
                >
                  <span>{link.name}</span>
                  {link.href === '/meclis' && unreadReplyCount > 0 && (
                    <span className="px-1.5 py-0.2 rounded-full bg-amber-500 text-black text-[9px] font-extrabold leading-tight">
                      {unreadReplyCount}
                    </span>
                  )}
                </Link>
              );
            })}
          </nav>

          {/* Auth / Profile (Desktop) */}
          <div className="flex items-center gap-1.5 xl:gap-2">
              {isLoggedIn ? (
                <div className="flex items-center gap-1.5 xl:gap-2">
                  <button
                    onClick={() => setNotifOpen((prev) => !prev)}
                    className="relative w-8 h-8 rounded-full bg-white/5 hover:bg-white/10 border border-white/10 flex items-center justify-center text-mystic-primary transition-colors"
                    title="Bildirimler & Duyurular"
                  >
                    <Bell size={14} />
                    {unreadCount > 0 && (
                      <span className="absolute -top-1 -right-1 min-w-[16px] h-4 px-1 rounded-full bg-amber-500 text-black text-[9px] font-extrabold flex items-center justify-center shadow">
                        {unreadCount > 9 ? '9+' : unreadCount}
                      </span>
                    )}
                  </button>
                  <Link 
                    href="/profile"
                    className="text-mystic-text-muted hover:text-mystic-accent text-[11px] xl:text-xs flex items-center gap-1 transition-colors cursor-pointer group shrink-0"
                    title={user.user_metadata?.full_name || user.email}
                  >
                    <User size={12} className="opacity-70 group-hover:text-mystic-accent shrink-0" />
                    <span className="hidden xl:inline truncate max-w-[80px] 2xl:max-w-[120px]">{getDisplayName()}</span>
                  </Link>
                  <button 
                    onClick={() => logout()}
                    className="flex items-center gap-1 bg-white/5 hover:bg-white/10 px-2.5 py-1.5 xl:px-3.5 xl:py-2 rounded-full border border-white/10 transition-colors text-[10px] xl:text-xs font-medium whitespace-nowrap"
                  >
                    <LogOut size={13} /> Çıkış Yap
                  </button>
                </div>
              ) : (
              <Link 
                href="/auth/login" 
                className="flex items-center gap-2 px-3 py-1.5 xl:px-4 xl:py-2 rounded-full border border-mystic-primary text-mystic-primary hover:bg-mystic-primary hover:text-white transition-all text-[10px] xl:text-xs font-medium"
              >
                <LogIn size={14} />
                <span>Giriş Yap</span>
              </Link>
            )}
          </div>
        </div>

      </div>

      {/* Notification Dropdown Panel */}
      <AnimatePresence>
        {notifOpen && isLoggedIn && (
          <>
            <div
              className="fixed inset-0 z-40"
              onClick={() => setNotifOpen(false)}
            />
            <motion.div
              initial={{ opacity: 0, y: -8, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -8, scale: 0.97 }}
              className="fixed right-4 top-16 w-[22rem] max-w-[calc(100vw-2rem)] bg-[#0E0E18]/98 backdrop-blur-xl border border-amber-500/25 rounded-2xl shadow-2xl z-50 overflow-hidden"
            >
              <div className="px-4 py-3 border-b border-white/10 flex items-center justify-between bg-white/[0.02]">
                <div className="flex items-center gap-2">
                  <Bell size={14} className="text-amber-400" />
                  <span className="text-xs font-bold uppercase tracking-wider text-white">
                    Bildirimler & Duyurular
                  </span>
                  {unreadCount > 0 && (
                    <span className="px-1.5 py-0.5 rounded-full bg-amber-500/20 border border-amber-500/40 text-amber-300 text-[10px] font-bold">
                      {unreadCount} Yeni
                    </span>
                  )}
                </div>
                {unreadCount > 0 && (
                  <button
                    onClick={handleMarkAllRead}
                    className="text-[10px] text-amber-400 hover:text-amber-300 flex items-center gap-1 font-medium"
                  >
                    <CheckCheck size={12} />
                    Tümünü Okundu Say
                  </button>
                )}
              </div>

              <div className="max-h-80 overflow-y-auto divide-y divide-white/5">
                {notifications.length === 0 ? (
                  <div className="py-8 px-4 text-center text-xs text-white/40">
                    Henüz yeni bir duyuru veya yanıt bildirimi bulunmuyor.
                  </div>
                ) : (
                  notifications.map((n) => {
                    const isAnn = n.type === 'announcement';
                    return (
                      <button
                        key={n.id}
                        onClick={() => handleNotificationClick(n)}
                        className={`w-full text-left px-4 py-3 transition-colors hover:bg-white/5 flex items-start gap-3 ${
                          !n.isRead ? 'bg-amber-500/[0.08]' : ''
                        }`}
                      >
                        <span className="text-lg shrink-0 mt-0.5">{n.roomIcon || (isAnn ? '✨' : '🏛️')}</span>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center justify-between gap-2">
                            <span className={`text-[11px] font-bold truncate ${isAnn ? 'text-[#D4AF37]' : 'text-amber-300'}`}>
                              {isAnn ? (n.title || '7Layers Duyuru') : `@${n.senderName} yanıtladı`}
                            </span>
                            {!n.isRead && (
                              <span className="w-2 h-2 rounded-full bg-amber-400 shrink-0" />
                            )}
                          </div>
                          <p className="text-xs text-white/85 line-clamp-2 mt-0.5">
                            {isAnn ? n.messagePreview : <>&ldquo;{n.messagePreview}&rdquo;</>}
                          </p>
                          <span className="text-[10px] text-white/45 mt-1 block">
                            {isAnn ? '7Layers Sistem Duyurusu • Detayı Oku →' : n.roomTitle}
                          </span>
                        </div>
                      </button>
                    );
                  })
                )}
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Live Incoming Reply Toast */}
      <AnimatePresence>
        {liveToast && (
          <motion.div
            initial={{ opacity: 0, y: -20, x: 20 }}
            animate={{ opacity: 1, y: 0, x: 0 }}
            exit={{ opacity: 0, y: -20, x: 20 }}
            className="fixed top-20 right-4 z-50 max-w-sm bg-[#121220]/95 backdrop-blur-xl border border-amber-500/40 rounded-2xl p-3.5 shadow-[0_10px_30px_rgba(0,0,0,0.75)] flex items-start gap-3"
          >
            <div className="w-9 h-9 rounded-xl bg-amber-500/15 border border-amber-500/30 flex items-center justify-center text-amber-400 shrink-0">
              <MessageSquareReply size={18} />
            </div>
            <div
              onClick={() => handleNotificationClick(liveToast)}
              className="flex-1 min-w-0 cursor-pointer"
            >
              <div className="text-[10px] font-extrabold uppercase tracking-wider text-amber-400">
                {liveToast.roomIcon} {liveToast.roomTitle} • Yeni Yanıt
              </div>
              <div className="text-xs font-bold text-white mt-0.5">
                @{liveToast.senderName} mesajınıza yanıt verdi:
              </div>
              <p className="text-xs text-white/75 line-clamp-2 mt-0.5">
                &ldquo;{liveToast.messagePreview}&rdquo;
              </p>
              <span className="inline-block mt-1 text-[10px] text-amber-300 font-semibold underline">
                Odaya Git &rarr;
              </span>
            </div>
            <button
              onClick={() => setLiveToast(null)}
              className="text-white/40 hover:text-white p-1"
            >
              <X size={14} />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* System Announcement Detail Modal */}
      <AnimatePresence>
        {activeAnnouncement && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[70] bg-black/75 backdrop-blur-sm flex items-center justify-center p-4"
            onClick={() => setActiveAnnouncement(null)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 10 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-lg rounded-3xl bg-[#0D101B] border border-[#D4AF37]/40 shadow-[0_20px_60px_rgba(0,0,0,0.85)] overflow-hidden"
            >
              <div className="px-6 py-4 border-b border-white/10 flex items-start justify-between gap-3 bg-gradient-to-r from-[#D4AF37]/15 via-transparent to-transparent">
                <div className="space-y-1">
                  <span className="inline-flex items-center gap-1.5 text-[10px] font-extrabold uppercase tracking-widest text-[#D4AF37]">
                    <Sparkles size={12} />
                    7Layers Sistem Duyurusu
                  </span>
                  <h3 className="text-base sm:text-lg font-extrabold text-white leading-snug">
                    {activeAnnouncement.title || activeAnnouncement.roomTitle}
                  </h3>
                </div>
                <button
                  onClick={() => setActiveAnnouncement(null)}
                  className="p-1.5 rounded-lg text-gray-400 hover:text-white hover:bg-white/10 transition cursor-pointer"
                >
                  <X size={16} />
                </button>
              </div>

              <div className="px-6 py-5 max-h-[60vh] overflow-y-auto space-y-3 text-xs sm:text-sm text-gray-200 leading-relaxed whitespace-pre-line">
                {activeAnnouncement.body || activeAnnouncement.messagePreview}
              </div>

              <div className="px-6 py-4 border-t border-white/10 bg-black/40 flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  {isAdmin && (
                    <button
                      type="button"
                      onClick={() => {
                        setActiveAnnouncement(null);
                        router.push('/analysis/symbol-codes');
                      }}
                      className="px-3.5 py-2 rounded-xl bg-[#D4AF37]/15 hover:bg-[#D4AF37]/25 border border-[#D4AF37]/40 text-[#D4AF37] text-xs font-bold transition cursor-pointer"
                    >
                      Sembol Analizine Git
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      setActiveAnnouncement(null);
                      router.push('/analysis/numerology');
                    }}
                    className="px-3.5 py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/15 text-gray-200 text-xs font-bold transition cursor-pointer"
                  >
                    Numerolojiye Git
                  </button>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveAnnouncement(null)}
                  className="px-4 py-2 rounded-xl bg-[#D4AF37] hover:bg-[#E5C158] text-black text-xs font-extrabold transition cursor-pointer"
                >
                  Anladım
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Mobile Bottom Navigation Bar (Footer Bar) */}
      <div className={`fixed bottom-4 left-1/2 -translate-x-1/2 w-[calc(100%-2rem)] max-w-md bg-mystic-dark/95 backdrop-blur-xl border border-white/10 rounded-2xl py-2 px-3 shadow-[0_10px_35px_rgba(0,0,0,0.8),0_0_20px_rgba(212,175,55,0.05)] z-50 justify-between items-center ${
        isAdmin ? 'flex xl:hidden' : 'flex lg:hidden'
      }`}>
        <Link 
          href="/" 
          onClick={() => setMobileMenuOpen(false)}
          className={`flex flex-col items-center justify-center flex-1 py-1 transition-colors ${
            pathname === '/' ? 'text-mystic-accent' : 'text-mystic-text-muted hover:text-white'
          }`}
        >
          <Home size={18} />
          <span className="text-[9px] mt-1 font-semibold uppercase tracking-wider">Ana Sayfa</span>
        </Link>
        
        <Link 
          href="/meditation" 
          onClick={() => setMobileMenuOpen(false)}
          className={`flex flex-col items-center justify-center flex-1 py-1 transition-colors ${
            pathname === '/meditation' ? 'text-mystic-accent' : 'text-mystic-text-muted hover:text-white'
          }`}
        >
          <Sparkles size={18} />
          <span className="text-[9px] mt-1 font-semibold uppercase tracking-wider">Frekans</span>
        </Link>
        
        <Link 
          href="/meclis" 
          onClick={() => setMobileMenuOpen(false)}
          className={`relative flex flex-col items-center justify-center flex-1 py-1 transition-colors ${
            pathname === '/meclis' ? 'text-mystic-accent' : 'text-mystic-text-muted hover:text-white'
          }`}
        >
          <div className="relative">
            <MessageSquare size={18} />
            {unreadCount > 0 && (
              <span className="absolute -top-1.5 -right-2 min-w-[14px] h-[14px] px-0.5 rounded-full bg-amber-500 text-black text-[9px] font-extrabold flex items-center justify-center shadow">
                {unreadCount > 9 ? '9+' : unreadCount}
              </span>
            )}
          </div>
          <span className="text-[9px] mt-1 font-semibold uppercase tracking-wider">Meydan</span>
        </Link>
        
        <Link 
          href="/analysis" 
          onClick={() => setMobileMenuOpen(false)}
          className={`flex flex-col items-center justify-center flex-1 py-1 transition-colors ${
            pathname === '/analysis' ? 'text-mystic-accent' : 'text-mystic-text-muted hover:text-white'
          }`}
        >
          <Compass size={18} />
          <span className="text-[9px] mt-1 font-semibold uppercase tracking-wider">Analiz</span>
        </Link>
        
        <button 
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          className={`flex flex-col items-center justify-center flex-1 py-1 transition-colors ${
            mobileMenuOpen ? 'text-mystic-accent' : 'text-mystic-text-muted hover:text-white'
          }`}
        >
          {mobileMenuOpen ? <X size={18} /> : <Menu size={18} />}
          <span className="text-[9px] mt-1 font-semibold uppercase tracking-wider">Menü</span>
        </button>
      </div>

      {/* Mobile Nav Slide-Up Drawer */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <>
            {/* Backdrop Overlay */}
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileMenuOpen(false)}
              className={`fixed inset-0 bg-black/60 backdrop-blur-sm z-40 ${
                isAdmin ? 'xl:hidden' : 'lg:hidden'
              }`}
            />
            
            {/* Drawer Container */}
            <motion.div 
              initial={{ y: "100%" }}
              animate={{ y: 0 }}
              exit={{ y: "100%" }}
              transition={{ type: "spring", damping: 25, stiffness: 220 }}
              className={`fixed bottom-0 left-0 w-full bg-mystic-surface border-t border-mystic-surface-light rounded-t-[2.5rem] flex flex-col px-6 pt-6 pb-28 shadow-2xl z-40 max-h-[80vh] overflow-y-auto ${
                isAdmin ? 'xl:hidden' : 'lg:hidden'
              }`}
            >
              {/* Drag Handle Indicator */}
              <div className="w-12 h-1 bg-white/20 rounded-full mx-auto mb-6 shrink-0" />
              
              <div className="flex justify-between items-center mb-6 shrink-0">
                <span className="text-sm font-bold text-mystic-primary uppercase tracking-wider">Hızlı Navigasyon</span>
                <button onClick={() => setMobileMenuOpen(false)} className="text-white/40 hover:text-white">
                  <X size={20} />
                </button>
              </div>

              <div className="flex flex-col gap-1 overflow-y-auto">
                {navLinks.map((link) => {
                  const isLocked = link.requiresAuth && !isLoggedIn;
                  const isConstruction = link.isUnderConstruction && !isAdmin;
                  const isLockedForNonAdmin = link.isLockedForNonAdmin && !isAdmin;

                  if (isConstruction) {
                    return (
                      <div 
                        key={link.name} 
                        className="text-base py-3 border-b border-mystic-dark/30 text-mystic-text-muted/40 flex items-center justify-between cursor-not-allowed"
                        title="Yapım Aşamasında"
                      >
                        <span>{link.name}</span>
                        <Wrench size={14} className="opacity-70" />
                      </div>
                    );
                  }

                  if (isLockedForNonAdmin) {
                    return (
                      <div 
                        key={link.name} 
                        className="text-base py-3 border-b border-mystic-dark/30 text-mystic-text-muted/40 flex items-center justify-between cursor-not-allowed"
                        title="Geçici Olarak Kapalı"
                      >
                        <span>{link.name}</span>
                        <Lock size={14} className="opacity-70" />
                      </div>
                    );
                  }

                  return isLocked ? (
                    <Link 
                      key={link.name} 
                      href="/auth/login"
                      onClick={() => setMobileMenuOpen(false)}
                      className="text-base py-3 border-b border-mystic-dark/30 text-mystic-text-muted/60 flex items-center justify-between"
                    >
                      <span>{link.name}</span>
                      <Lock size={14} className="opacity-70" />
                    </Link>
                  ) : (
                    <Link 
                      key={link.name} 
                      href={link.href}
                      onClick={() => setMobileMenuOpen(false)}
                      className={`text-base py-3 border-b border-mystic-dark/30 flex items-center justify-between ${
                        pathname === link.href ? 'text-mystic-accent font-semibold' : 'text-mystic-text'
                      }`}
                    >
                      <span>{link.name}</span>
                      {link.href === '/meclis' && unreadReplyCount > 0 && (
                        <span className="px-2 py-0.5 rounded-full bg-amber-500 text-black text-xs font-extrabold">
                          {unreadReplyCount} Yanıt
                        </span>
                      )}
                    </Link>
                  );
                })}
              </div>
              
              <div className="mt-6 shrink-0">
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    openPwaInstallModal();
                  }}
                  className="mb-3 w-full py-2.5 px-4 rounded-xl bg-[#D4AF37]/15 border border-[#D4AF37]/40 text-[#FDE68A] text-xs font-extrabold flex items-center justify-center gap-2 hover:bg-[#D4AF37]/25 transition-colors"
                >
                  <Smartphone size={15} />
                  <span>📱 iPhone &amp; Telefona Uygulama Olarak Ekle</span>
                </button>
                {isLoggedIn ? (
                  <div className="pt-4 border-t border-mystic-surface-light flex flex-col gap-4">
                    <Link 
                      href="/profile"
                      onClick={() => setMobileMenuOpen(false)}
                      className="text-mystic-text-muted hover:text-mystic-accent text-sm text-center flex items-center justify-center gap-2 transition-colors cursor-pointer"
                    >
                      <User size={16} />
                      <span>{getDisplayName()}</span>
                    </Link>
                    <button 
                      onClick={() => {
                        logout();
                        setMobileMenuOpen(false);
                      }}
                      className="flex items-center justify-center gap-2 bg-white/5 px-6 py-3 rounded-xl border border-white/10 text-mystic-text-muted w-full"
                    >
                      <LogOut size={18} /> Çıkış Yap
                    </button>
                  </div>
                ) : (
                  <Link 
                    href="/auth/login" 
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex items-center justify-center gap-2 w-full py-3 bg-mystic-primary rounded-lg text-white font-medium"
                  >
                    <LogIn size={18} />
                    <span>Giriş Yap / Üye Ol</span>
                  </Link>
                )}
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </header>
  );
}

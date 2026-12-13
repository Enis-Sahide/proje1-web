import { pgTable, text, integer, numeric, serial, jsonb, timestamp, uuid, uniqueIndex, boolean } from 'drizzle-orm/pg-core';
import { users } from './auth';

// Daha önce sayfalara gömülü (inline) olan içerikler.

// breathwork TECHNIQUES
export const breathworkTechniques = pgTable('breathwork_techniques', {
  id: text('id').primaryKey(),
  name: text('name').notNull(),
  description: text('description'),
  instruction: text('instruction'),
  phases: jsonb('phases').notNull(), // [{ name, time }]
  requiredRole: text('required_role'),
  sort: integer('sort').notNull().default(0),
});

// meditation FREQUENCIES + ORGAN_FREQUENCIES
export const meditationFrequencies = pgTable('meditation_frequencies', {
  id: text('id').primaryKey(),
  kind: text('kind').notNull(), // 'chakra' | 'organ'
  hz: numeric('hz').notNull(),
  name: text('name').notNull(),
  description: text('description'),
  intent: text('intent'),
  color: text('color'),
  sort: integer('sort').notNull().default(0),
});

// VIP_MODULES (modül listesi; interaktif sayfalar kodda kalır)
export const vipTechnologies = pgTable('vip_technologies', {
  id: text('id').primaryKey(), // slug
  title: text('title').notNull(),
  description: text('description'),
  icon: text('icon'), // lucide ikon adı
  color: text('color'),
  borderColor: text('border_color'),
  textColor: text('text_color'),
  status: text('status'),
  path: text('path'),
  sort: integer('sort').notNull().default(0),
});

// MOON_PHASES_2026
export const moonPhases = pgTable('moon_phases', {
  id: serial('id').primaryKey(),
  utcDate: text('utc_date').notNull(),
  phase: text('phase').notNull(), // new_moon | full_moon | solar_eclipse | lunar_eclipse
  phaseName: text('phase_name'),
  sign: text('sign'),
  signSymbol: text('sign_symbol'),
  degree: text('degree'),
  sort: integer('sort').notNull().default(0),
});

// RACES (onboarding ırk seçimi)
export const races = pgTable('races', {
  id: text('id').primaryKey(),
  name: text('name').notNull(),
  description: text('description'),
  avatarUrl: text('avatar_url'),
  sort: integer('sort').notNull().default(0),
});

// SCHUMANN_RULES
export const schumannRules = pgTable('schumann_rules', {
  id: serial('id').primaryKey(),
  minScore: numeric('min_score', { precision: 3, scale: 1 }).notNull(),
  title: text('title').notNull(),
  science: text('science').notNull(),
  symptoms: text('symptoms').notNull(),
  spiritual: text('spiritual').notNull(),
});

// GUEST_ORDERS (ziyaretçi ödemeli PDF siparişleri)
export const guestOrders = pgTable('guest_orders', {
  id: text('id').primaryKey(), // Benzersiz UUID / Sipariş Kodu
  email: text('email').notNull(),
  analysisType: text('analysis_type').notNull(), // 'astrology' | 'kabbalah'
  birthData: jsonb('birth_data').notNull(), // Doğum detayları JSON
  amount: integer('amount').notNull(), // Ücret (TL)
  paymentStatus: text('payment_status').notNull().default('pending'), // 'pending' | 'success' | 'failed'
  downloadToken: text('download_token'), // Tek kullanımlık indirme belirteci
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

// DAILY_RESONANCE_LOGS (Günlük Meditasyon Rehberi 3 Saniyelik Rezonans Aynası - Kalıcı Yıllık Günlük)
export const dailyResonanceLogs = pgTable(
  'daily_resonance_logs',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    userId: uuid('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    dateStr: text('date_str').notNull(), // YYYY-MM-DD
    rating: text('rating').notNull(), // 'EXACT' | 'PARTIAL' | 'DIFFERENT'
    note: text('note').notNull().default(''),
    worldLabel: text('world_label').notNull().default(''),
    sefirahName: text('sefirah_name').notNull().default(''),
    tarotCard: text('tarot_card').notNull().default(''),
    runeName: text('rune_name').notNull().default(''),
    sealSummary: text('seal_summary').notNull().default(''),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [uniqueIndex('daily_resonance_logs_user_date_uidx').on(table.userId, table.dateStr)]
);

// INSTAGRAM_SETTINGS (Günlük Anlık Gökyüzü + Haftalık Konsept Otomatik & Tek Tuşla Instagram Ayarları)
export const instagramSettings = pgTable('instagram_settings', {
  provider: text('provider').primaryKey(), // 'meta_graph'
  isEnabled: boolean('is_enabled').notNull().default(false),
  scheduleTime: text('schedule_time').notNull().default('07:07'), // HH:MM (Europe/Istanbul)
  isConceptsEnabled: boolean('is_concepts_enabled').notNull().default(true),
  conceptScheduleTime: text('concept_schedule_time').notNull().default('19:07'),
  lunationConflictTime: text('lunation_conflict_time').notNull().default('20:07'),
  enableWeeklyRune: boolean('enable_weekly_rune').notNull().default(true),
  enableWeeklyTarot: boolean('enable_weekly_tarot').notNull().default(true),
  enableWeeklyHd: boolean('enable_weekly_hd').notNull().default(true),
  enableWeeklyCalendar: boolean('enable_weekly_calendar').notNull().default(true),
  enableLunationSpecial: boolean('enable_lunation_special').notNull().default(true),
  enableAutoStory: boolean('enable_auto_story').notNull().default(true),
  enableCarouselMusic: boolean('enable_carousel_music').notNull().default(true),
  carouselMusicPreset: text('carousel_music_preset').notNull().default('auto_chakra'),
  customCarouselMusicUrl: text('custom_carousel_music_url'),
  igUserId: text('ig_user_id'),
  accessToken: text('access_token'),
  appId: text('app_id'),
  appSecret: text('app_secret'),
  publicBaseUrl: text('public_base_url').notNull().default('https://7layers.tr'),
  defaultHashtags: text('default_hashtags'),
  cronSecret: text('cron_secret'),
  tokenExpiresAt: timestamp('token_expires_at', { withTimezone: true }),
  lastAutoPostDate: text('last_auto_post_date'),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
});

// INSTAGRAM_POST_LOGS (Instagram Paylaşım Tarihçesi)
export const instagramPostLogs = pgTable('instagram_post_logs', {
  id: uuid('id').primaryKey().defaultRandom(),
  dateStr: text('date_str').notNull(), // YYYY-MM-DD
  conceptType: text('concept_type').notNull().default('DAILY_SKY'),
  triggerType: text('trigger_type').notNull().default('manual'), // 'manual' | 'cron'
  status: text('status').notNull(), // 'published' | 'failed'
  igMediaId: text('ig_media_id'),
  permalink: text('permalink'),
  caption: text('caption').notNull().default(''),
  errorMessage: text('error_message'),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
});

// YOUTUBE_SETTINGS (Günlük & Haftalık Otomatik YouTube Shorts Ayarları)
export const youtubeSettings = pgTable('youtube_settings', {
  provider: text('provider').primaryKey(), // 'google_youtube_v3'
  isEnabled: boolean('is_enabled').notNull().default(false),
  scheduleTime: text('schedule_time').notNull().default('07:17'), // HH:MM (Europe/Istanbul)
  isConceptsEnabled: boolean('is_concepts_enabled').notNull().default(true),
  conceptScheduleTime: text('concept_schedule_time').notNull().default('19:17'),
  lunationConflictTime: text('lunation_conflict_time').notNull().default('20:17'),
  enableWeeklyRune: boolean('enable_weekly_rune').notNull().default(true),
  enableWeeklyTarot: boolean('enable_weekly_tarot').notNull().default(true),
  enableWeeklyHd: boolean('enable_weekly_hd').notNull().default(true),
  enableWeeklyCalendar: boolean('enable_weekly_calendar').notNull().default(true),
  enableLunationSpecial: boolean('enable_lunation_special').notNull().default(true),
  voiceGender: text('voice_gender').notNull().default('female'), // 'female' (Emel) | 'male' (Ahmet)
  privacyStatus: text('privacy_status').notNull().default('public'), // 'public' | 'unlisted' | 'private'
  clientId: text('client_id'),
  clientSecret: text('client_secret'),
  refreshToken: text('refresh_token'),
  channelId: text('channel_id'),
  channelTitle: text('channel_title'),
  defaultTags: text('default_tags'),
  lastAutoPostDate: text('last_auto_post_date'),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
});

// YOUTUBE_POST_LOGS (YouTube Shorts Paylaşım Tarihçesi)
export const youtubePostLogs = pgTable('youtube_post_logs', {
  id: uuid('id').primaryKey().defaultRandom(),
  dateStr: text('date_str').notNull(),
  conceptType: text('concept_type').notNull().default('DAILY_SKY'),
  triggerType: text('trigger_type').notNull().default('manual'),
  status: text('status').notNull(), // 'published' | 'failed'
  videoId: text('video_id'),
  videoUrl: text('video_url'),
  title: text('title').notNull().default(''),
  errorMessage: text('error_message'),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
});

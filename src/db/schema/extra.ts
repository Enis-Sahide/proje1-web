import { pgTable, text, integer, numeric, serial, jsonb, timestamp, uuid, uniqueIndex } from 'drizzle-orm/pg-core';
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

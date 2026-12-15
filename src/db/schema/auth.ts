import { sql } from 'drizzle-orm';
import { pgTable, uuid, text, timestamp, jsonb, boolean, integer } from 'drizzle-orm/pg-core';

// Supabase auth yerine kendi kullanıcı tablomuz.
export const users = pgTable('users', {
  id: uuid('id').primaryKey().defaultRandom(),
  email: text('email').notNull().unique(),
  passwordHash: text('password_hash').notNull(),
  fullName: text('full_name'),
  emailVerified: boolean('email_verified').notNull().default(false),
  emailVerifiedAt: timestamp('email_verified_at', { withTimezone: true }),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
});

// E-posta doğrulama kodları (OTP) ve geçici ön kayıt
export const emailVerifications = pgTable('email_verifications', {
  id: uuid('id').primaryKey().defaultRandom(),
  email: text('email').notNull(),
  code: text('code').notNull(),
  passwordHash: text('password_hash'),
  fullName: text('full_name'),
  // Yanlış kod denemesi sayısı; MAX_OTP_ATTEMPTS'e ulaşınca kod iptal edilir.
  attempts: integer('attempts').notNull().default(0),
  expiresAt: timestamp('expires_at', { withTimezone: true }).notNull(),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
});

// Rol ve profil bilgisi (eski public.profiles karşılığı).
export const profiles = pgTable('profiles', {
  userId: uuid('user_id')
    .primaryKey()
    .references(() => users.id, { onDelete: 'cascade' }),
  role: text('role').notNull().default('free'), // free | apprentice | journeyman | master | admin
  race: text('race'), // onboarding (race-reveal)
  avatarUrl: text('avatar_url'),
  analysisFullName: text('analysis_full_name'), // Analizlerde kullanılacak birleşik kimlik Ad Soyad (geriye dönük uyumlu)
  analysisGivenName: text('analysis_given_name'), // Analizlerde kullanılacak Öz Ad (varsa 2. ad)
  analysisSurname: text('analysis_surname'), // Analizlerde kullanılacak Soyad (varsa çift soyad)
  birthDate: text('birth_date'), // YYYY-MM-DD (isteğe bağlı, analizlerde otomatik doldurma için)
  birthTime: text('birth_time'), // HH:MM
  birthCity: jsonb('birth_city'), // AstroCity JSON
  currentCity: jsonb('current_city'), // AstroCity JSON (gezegen saatleri & günlük rehber)
});

// İlerleme: açılan tier'lar + sınav denemeleri (eski user_metadata karşılığı).
export const userProgress = pgTable('user_progress', {
  userId: uuid('user_id')
    .primaryKey()
    .references(() => users.id, { onDelete: 'cascade' }),
  unlockedTiers: text('unlocked_tiers')
    .array()
    .notNull()
    .default(sql`'{}'::text[]`),
  // Seviye-bazlı model: kullanıcının ≥%80 GEÇTİĞİ sınav id'leri. Rol bundan hesaplanır.
  passedExams: text('passed_exams')
    .array()
    .notNull()
    .default(sql`'{}'::text[]`),
  examAttempts: jsonb('exam_attempts').notNull().default({}), // { "<quizId>": "YYYY-MM-DD" }
  activeExam: jsonb('active_exam'), // { examId, startTime, device } | null
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
});

// Refresh token oturumları (rotasyon + iptal).
export const sessions = pgTable('sessions', {
  id: uuid('id').primaryKey().defaultRandom(),
  userId: uuid('user_id')
    .notNull()
    .references(() => users.id, { onDelete: 'cascade' }),
  refreshTokenHash: text('refresh_token_hash').notNull(),
  expiresAt: timestamp('expires_at', { withTimezone: true }).notNull(),
  revokedAt: timestamp('revoked_at', { withTimezone: true }),
  userAgent: text('user_agent'),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
});

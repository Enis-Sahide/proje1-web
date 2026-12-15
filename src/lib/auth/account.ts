import { eq } from 'drizzle-orm';
import { db, isTransientDbError } from '@/db/client';
import { users, profiles, userProgress } from '@/db/schema';
import { deriveRole, ROLE_LEVELS, ADMIN_EMAIL } from './roles';
import { computeRole, roleLevel } from '@/lib/levels';

export interface BirthCityProfile {
  name: string;
  country?: string;
  admin1?: string;
  lat: number;
  lon: number;
  tz?: string;
  latitude?: number;
  longitude?: number;
  timezone?: string;
}

export interface BirthProfileData {
  fullName: string | null;
  analysisFullName: string | null;
  analysisGivenName: string | null;
  analysisSurname: string | null;
  birthDate: string | null;
  birthTime: string | null;
  birthCity: BirthCityProfile | null;
  currentCity: BirthCityProfile | null;
}

export interface Account {
  id: string;
  email: string;
  fullName: string | null;
  role: string;
  level: number;
  race: string | null;
  avatarUrl: string | null;
  analysisFullName: string | null;
  analysisGivenName: string | null;
  analysisSurname: string | null;
  birthDate: string | null;
  birthTime: string | null;
  birthCity: BirthCityProfile | null;
  currentCity: BirthCityProfile | null;
  unlockedTiers: string[];
  passedExams: string[];
  examAttempts: Record<string, any>;
  activeExam: unknown;
}

// Profil/ilerleme satırlarını garanti et (self-healing) + admin email'i admin yap.
export async function ensureProfileAndProgress(userId: string, email: string) {
  const isAdmin = email.toLowerCase() === ADMIN_EMAIL;
  await db.insert(profiles).values({ userId, role: isAdmin ? 'admin' : 'free' }).onConflictDoNothing();
  await db.insert(userProgress).values({ userId }).onConflictDoNothing();
  if (isAdmin) {
    await db.update(profiles).set({ role: 'admin' }).where(eq(profiles.userId, userId));
  }
}

async function getAccountOnce(userId: string): Promise<Account | null> {
  const [u] = await db.select().from(users).where(eq(users.id, userId));
  if (!u) return null;
  await ensureProfileAndProgress(userId, u.email);
  const [p] = await db.select().from(profiles).where(eq(profiles.userId, userId));
  const [pr] = await db.select().from(userProgress).where(eq(userProgress.userId, userId));
  const passedExams = pr?.passedExams ?? [];

  // Rolü doğrudan profiles tablosundan oku (sınavlardan otomatik yükseltme kaldırıldı).
  // Admin rolü korunur.
  const role =
    p?.role === 'admin' || u.email.toLowerCase() === ADMIN_EMAIL ? 'admin' : (p?.role || 'free');

  return {
    id: u.id,
    email: u.email,
    fullName: u.fullName,
    role,
    level: roleLevel(role),
    race: p?.race ?? null,
    avatarUrl: p?.avatarUrl ?? null,
    analysisFullName: p?.analysisFullName ?? null,
    analysisGivenName: p?.analysisGivenName ?? null,
    analysisSurname: p?.analysisSurname ?? null,
    birthDate: p?.birthDate ?? null,
    birthTime: p?.birthTime ?? null,
    birthCity: (p?.birthCity as BirthCityProfile | null) ?? null,
    currentCity: (p?.currentCity as BirthCityProfile | null) ?? null,
    unlockedTiers: pr?.unlockedTiers ?? [],
    passedExams,
    examAttempts: (pr?.examAttempts as Record<string, any>) ?? {},
    activeExam: pr?.activeExam ?? null,
  };
}

export async function getAccount(userId: string): Promise<Account | null> {
  try {
    return await getAccountOnce(userId);
  } catch (err) {
    if (isTransientDbError(err)) {
      await new Promise((r) => setTimeout(r, 350));
      return getAccountOnce(userId);
    }
    throw err;
  }
}

// unlockedTiers değiştiğinde rolü yükselt (asla düşürme).
export async function syncRoleFromTiers(userId: string, email: string, unlockedTiers: string[]) {
  const newRole = deriveRole(unlockedTiers, email);
  const [p] = await db.select().from(profiles).where(eq(profiles.userId, userId));
  const current = p?.role || 'free';
  if ((ROLE_LEVELS[newRole] ?? 0) > (ROLE_LEVELS[current] ?? 0)) {
    await db.update(profiles).set({ role: newRole }).where(eq(profiles.userId, userId));
    return newRole;
  }
  return current;
}

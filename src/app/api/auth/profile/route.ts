import { eq } from 'drizzle-orm';
import { db } from '@/db/client';
import { users, profiles } from '@/db/schema';
import { json, errorJson, preflight } from '@/lib/http/cors';
import { getAuthPayload } from '@/lib/auth/session';
import { getAccount } from '@/lib/auth/account';
import { publicUser } from '@/lib/auth/respond';

export const dynamic = 'force-dynamic';

export async function PATCH(request: Request) {
  const payload = await getAuthPayload(request);
  if (!payload) return errorJson('Yetkisiz', 401);
  const {
    fullName,
    race,
    avatarUrl,
    analysisFullName,
    analysisGivenName,
    analysisSurname,
    birthDate,
    birthTime,
    birthCity,
    currentCity,
  } = await request
    .json()
    .catch(() => ({}));

  if (birthDate !== undefined && birthDate !== null && String(birthDate).trim() !== '') {
    const bd = String(birthDate).trim();
    const m = bd.match(/^(\d{4})-(\d{2})-(\d{2})$/);
    const yr = m ? Number(m[1]) : NaN;
    const maxYear = new Date().getFullYear();
    if (!m || !Number.isFinite(yr) || yr < 1900 || yr > maxYear) {
      return errorJson(`Lütfen 4 haneli geçerli bir doğum yılı girin (1900 – ${maxYear}).`, 400);
    }
  }

  if (birthTime !== undefined && birthTime !== null && String(birthTime).trim() !== '') {
    const bt = String(birthTime).trim();
    if (!/^\d{2}:\d{2}$/.test(bt)) {
      return errorJson('Lütfen doğum saatini SS:DD formatında girin (örn. 14:30).', 400);
    }
  }

  if (fullName !== undefined) {
    await db
      .update(users)
      .set({ fullName: String(fullName).trim() || null, updatedAt: new Date() })
      .where(eq(users.id, payload.sub));
  }
  if (
    race !== undefined ||
    avatarUrl !== undefined ||
    analysisFullName !== undefined ||
    analysisGivenName !== undefined ||
    analysisSurname !== undefined ||
    birthDate !== undefined ||
    birthTime !== undefined ||
    birthCity !== undefined ||
    currentCity !== undefined
  ) {
    const patch: Record<string, unknown> = {};
    if (race !== undefined) patch.race = race;
    if (avatarUrl !== undefined) patch.avatarUrl = avatarUrl;
    if (analysisGivenName !== undefined || analysisSurname !== undefined) {
      const cleanGiven = analysisGivenName ? String(analysisGivenName).trim() : '';
      const cleanSur = analysisSurname ? String(analysisSurname).trim() : '';
      patch.analysisGivenName = cleanGiven || null;
      patch.analysisSurname = cleanSur || null;
      const combined = [cleanGiven, cleanSur].filter(Boolean).join(' ');
      patch.analysisFullName = combined || (analysisFullName ? String(analysisFullName).trim() : null);
    } else if (analysisFullName !== undefined) {
      patch.analysisFullName = analysisFullName ? String(analysisFullName).trim() : null;
    }
    if (birthDate !== undefined) patch.birthDate = birthDate ? String(birthDate).trim() : null;
    if (birthTime !== undefined) patch.birthTime = birthTime ? String(birthTime).trim() : null;
    if (birthCity !== undefined) patch.birthCity = birthCity || null;
    if (currentCity !== undefined) patch.currentCity = currentCity || null;
    await db.update(profiles).set(patch).where(eq(profiles.userId, payload.sub));
  }

  const account = await getAccount(payload.sub);
  if (!account) return errorJson('Kullanıcı bulunamadı', 404);
  return json({
    user: publicUser(account),
    birthProfile: {
      fullName: account.analysisFullName || account.fullName,
      analysisFullName: account.analysisFullName,
      analysisGivenName: account.analysisGivenName,
      analysisSurname: account.analysisSurname,
      birthDate: account.birthDate,
      birthTime: account.birthTime,
      birthCity: account.birthCity,
      currentCity: account.currentCity,
    },
  });
}

export async function DELETE(request: Request) {
  const payload = await getAuthPayload(request);
  if (!payload) return errorJson('Yetkisiz', 401);

  const [existing] = await db.select().from(users).where(eq(users.id, payload.sub));
  if (!existing) return errorJson('Kullanıcı bulunamadı', 404);

  // Cascade delete removes profiles, user_progress, and sessions automatically
  await db.delete(users).where(eq(users.id, payload.sub));

  return json({
    success: true,
    message: 'Hesabınız ve tüm kişisel verileriniz kalıcı olarak silindi.'
  });
}

export const OPTIONS = preflight;

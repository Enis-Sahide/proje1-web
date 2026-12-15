import { json, errorJson, preflight } from '@/lib/http/cors';
import { getAuthPayload } from '@/lib/auth/session';
import { getAccount } from '@/lib/auth/account';
import { publicUser } from '@/lib/auth/respond';
import { syncUserGooglePlaySubscriptions } from '@/lib/payment/googlePlay';

export const dynamic = 'force-dynamic';

export async function GET(request: Request) {
  const payload = await getAuthPayload(request);
  if (!payload) return errorJson('Yetkisiz', 401);
  await syncUserGooglePlaySubscriptions(payload.sub).catch(() => null);
  const account = await getAccount(payload.sub);
  if (!account) return errorJson('Kullanıcı bulunamadı', 404);
  return json({
    user: publicUser(account),
    role: account.role,
    level: account.level,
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
    unlockedTiers: account.unlockedTiers,
    passedExams: account.passedExams,
    examAttempts: account.examAttempts,
    activeExam: account.activeExam,
  });
}

export const OPTIONS = preflight;

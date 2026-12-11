import { db } from '@/db/client';
import { profiles } from '@/db/schema';
import { json, errorJson, preflight } from '@/lib/http/cors';
import { requireAdmin } from '@/lib/auth/requireAdmin';
import { eq } from 'drizzle-orm';

const ALLOWED_ROLES = new Set(['free', 'apprentice', 'journeyman', 'master', 'admin']);

export const OPTIONS = preflight;

export async function POST(request: Request) {
  const admin = await requireAdmin(request);
  if (!admin) {
    return errorJson('Bu uç nokta yalnızca yönetici yetkisiyle kullanılabilir.', 403);
  }

  const { targetRole, userId } = await request.json().catch(() => ({}));
  if (!targetRole || !ALLOWED_ROLES.has(String(targetRole))) {
    return errorJson('Geçersiz hedef rol.', 400);
  }

  const targetUserId = typeof userId === 'string' && userId.trim() ? userId.trim() : admin.id;

  await db
    .update(profiles)
    .set({ role: String(targetRole) })
    .where(eq(profiles.userId, targetUserId));

  return json({ success: true, role: String(targetRole) });
}

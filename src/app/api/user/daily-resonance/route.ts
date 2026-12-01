import { NextRequest } from 'next/server';
import { and, desc, eq, sql } from 'drizzle-orm';
import { db } from '@/db/client';
import { dailyResonanceLogs } from '@/db/schema';
import { getAuthPayload } from '@/lib/auth/session';
import { verifyAccessToken } from '@/lib/auth/jwt';
import { json, errorJson, preflight } from '@/lib/http/cors';

export const dynamic = 'force-dynamic';

let tableEnsured = false;

async function ensureResonanceTable() {
  if (tableEnsured) return;
  try {
    await db.execute(sql`
      CREATE TABLE IF NOT EXISTS "daily_resonance_logs" (
        "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
        "user_id" uuid NOT NULL REFERENCES "users"("id") ON DELETE CASCADE,
        "date_str" text NOT NULL,
        "rating" text NOT NULL,
        "note" text NOT NULL DEFAULT '',
        "world_label" text NOT NULL DEFAULT '',
        "sefirah_name" text NOT NULL DEFAULT '',
        "tarot_card" text NOT NULL DEFAULT '',
        "rune_name" text NOT NULL DEFAULT '',
        "seal_summary" text NOT NULL DEFAULT '',
        "created_at" timestamp with time zone DEFAULT now() NOT NULL,
        "updated_at" timestamp with time zone DEFAULT now() NOT NULL
      )
    `);
    await db.execute(sql`
      CREATE UNIQUE INDEX IF NOT EXISTS "daily_resonance_logs_user_date_uidx"
        ON "daily_resonance_logs" ("user_id", "date_str")
    `);
    tableEnsured = true;
  } catch (err) {
    console.error('[daily-resonance] ensureTable error:', err);
  }
}

async function resolveUserId(req: NextRequest): Promise<string | null> {
  let payload = await getAuthPayload(req);
  if (!payload) {
    const cookieToken = req.cookies.get('access_token')?.value;
    if (cookieToken) {
      payload = await verifyAccessToken(cookieToken);
    }
  }
  return payload?.sub || null;
}

function scoreRating(rating: string): number {
  if (rating === 'EXACT') return 1;
  if (rating === 'PARTIAL') return 0.5;
  return 0;
}

function buildPatternAnalytics(
  entries: Array<{
    dateStr: string;
    rating: string;
    sefirahName: string;
    worldLabel: string;
    tarotCard: string;
    runeName: string;
  }>
) {
  const total = entries.length;
  const years = Array.from(
    new Set(entries.map((e) => e.dateStr.slice(0, 4)).filter((y) => /^\d{4}$/.test(y)))
  ).sort((a, b) => b.localeCompare(a));

  if (total === 0) {
    return {
      total: 0,
      overallRate: 0,
      exactCount: 0,
      partialCount: 0,
      differentCount: 0,
      availableYears: years,
      topSefirah: null as { name: string; rate: number; count: number } | null,
      topWorld: null as { name: string; rate: number; count: number } | null,
    };
  }

  let scoreSum = 0;
  let exactCount = 0;
  let partialCount = 0;
  let differentCount = 0;
  const sefirahMap = new Map<string, { score: number; count: number }>();
  const worldMap = new Map<string, { score: number; count: number }>();

  for (const e of entries) {
    const s = scoreRating(e.rating);
    scoreSum += s;
    if (e.rating === 'EXACT') exactCount += 1;
    else if (e.rating === 'PARTIAL') partialCount += 1;
    else differentCount += 1;

    if (e.sefirahName) {
      const prev = sefirahMap.get(e.sefirahName) || { score: 0, count: 0 };
      sefirahMap.set(e.sefirahName, { score: prev.score + s, count: prev.count + 1 });
    }
    if (e.worldLabel) {
      const cleanWorld = e.worldLabel.split('(')[0].trim();
      const prev = worldMap.get(cleanWorld) || { score: 0, count: 0 };
      worldMap.set(cleanWorld, { score: prev.score + s, count: prev.count + 1 });
    }
  }

  const pickTop = (m: Map<string, { score: number; count: number }>) => {
    let best: { name: string; rate: number; count: number } | null = null;
    for (const [name, v] of m.entries()) {
      const rate = Math.round((v.score / v.count) * 100);
      if (!best || v.score > (best.rate / 100) * best.count || (v.count > best.count && rate >= best.rate)) {
        best = { name, rate, count: v.count };
      }
    }
    return best;
  };

  return {
    total,
    overallRate: Math.round((scoreSum / total) * 100),
    exactCount,
    partialCount,
    differentCount,
    availableYears: years,
    topSefirah: pickTop(sefirahMap),
    topWorld: pickTop(worldMap),
  };
}

export async function OPTIONS() {
  return preflight();
}

export async function GET(req: NextRequest) {
  try {
    const userId = await resolveUserId(req);
    if (!userId) {
      return errorJson('Oturum gerekli.', 401, { success: false });
    }

    await ensureResonanceTable();

    const yearParam = req.nextUrl.searchParams.get('year');
    const allRows = await db
      .select()
      .from(dailyResonanceLogs)
      .where(eq(dailyResonanceLogs.userId, userId))
      .orderBy(desc(dailyResonanceLogs.dateStr));

    const filteredRows =
      yearParam && /^\d{4}$/.test(yearParam)
        ? allRows.filter((r) => r.dateStr.startsWith(`${yearParam}-`))
        : allRows;

    const allAnalytics = buildPatternAnalytics(allRows);
    const filteredAnalytics = buildPatternAnalytics(filteredRows);

    return json({
      success: true,
      entries: filteredRows.map((r) => ({
        dateStr: r.dateStr,
        rating: r.rating,
        note: r.note,
        worldLabel: r.worldLabel,
        sefirahName: r.sefirahName,
        tarotCard: r.tarotCard,
        runeName: r.runeName,
        sealSummary: r.sealSummary,
        updatedAt: r.updatedAt.toISOString(),
      })),
      analytics: {
        ...filteredAnalytics,
        availableYears: allAnalytics.availableYears,
      },
    });
  } catch (err: any) {
    console.error('[GET /api/user/daily-resonance] error:', err);
    return errorJson(err?.message || 'Rezonans kayıtları yüklenemedi.', 500, { success: false });
  }
}

export async function POST(req: NextRequest) {
  try {
    const userId = await resolveUserId(req);
    if (!userId) {
      return errorJson('Kayıt için oturum açmalısınız.', 401, { success: false });
    }

    const body = await req.json();
    const dateStr = String(body?.dateStr || '').trim();
    const rating = String(body?.rating || '').trim().toUpperCase();
    const note = String(body?.note || '').trim().slice(0, 500);
    const worldLabel = String(body?.worldLabel || '').trim().slice(0, 160);
    const sefirahName = String(body?.sefirahName || '').trim().slice(0, 80);
    const tarotCard = String(body?.tarotCard || '').trim().slice(0, 80);
    const runeName = String(body?.runeName || '').trim().slice(0, 80);
    const sealSummary = String(body?.sealSummary || '').trim().slice(0, 200);

    if (!/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) {
      return errorJson('Geçersiz tarih formatı (YYYY-AA-GG).', 400, { success: false });
    }
    if (!['EXACT', 'PARTIAL', 'DIFFERENT'].includes(rating)) {
      return errorJson('Geçersiz rezonans seçimi.', 400, { success: false });
    }

    await ensureResonanceTable();

    const now = new Date();
    const [saved] = await db
      .insert(dailyResonanceLogs)
      .values({
        userId,
        dateStr,
        rating,
        note,
        worldLabel,
        sefirahName,
        tarotCard,
        runeName,
        sealSummary,
        createdAt: now,
        updatedAt: now,
      })
      .onConflictDoUpdate({
        target: [dailyResonanceLogs.userId, dailyResonanceLogs.dateStr],
        set: {
          rating,
          note,
          worldLabel,
          sefirahName,
          tarotCard,
          runeName,
          sealSummary,
          updatedAt: now,
        },
      })
      .returning();

    return json({
      success: true,
      entry: {
        dateStr: saved.dateStr,
        rating: saved.rating,
        note: saved.note,
        worldLabel: saved.worldLabel,
        sefirahName: saved.sefirahName,
        tarotCard: saved.tarotCard,
        runeName: saved.runeName,
        sealSummary: saved.sealSummary,
        updatedAt: saved.updatedAt.toISOString(),
      },
    });
  } catch (err: any) {
    console.error('[POST /api/user/daily-resonance] error:', err);
    return errorJson(err?.message || 'Rezonans kaydı yapılamadı.', 500, { success: false });
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const userId = await resolveUserId(req);
    if (!userId) {
      return errorJson('Silme işlemi için oturum açmalısınız.', 401, { success: false });
    }

    const dateStr = String(req.nextUrl.searchParams.get('dateStr') || '').trim();
    if (!/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) {
      return errorJson('Geçersiz tarih formatı (YYYY-AA-GG).', 400, { success: false });
    }

    await ensureResonanceTable();

    await db
      .delete(dailyResonanceLogs)
      .where(
        and(
          eq(dailyResonanceLogs.userId, userId),
          eq(dailyResonanceLogs.dateStr, dateStr)
        )
      );

    return json({ success: true, deletedDateStr: dateStr });
  } catch (err: any) {
    console.error('[DELETE /api/user/daily-resonance] error:', err);
    return errorJson(err?.message || 'Rezonans kaydı silinemedi.', 500, { success: false });
  }
}

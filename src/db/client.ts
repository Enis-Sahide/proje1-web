import 'server-only';
import { drizzle } from 'drizzle-orm/node-postgres';
import { Pool } from 'pg';
import * as schema from './schema';

// HMR/Fast-Refresh ve production ortamında bağlantı havuzunun tekil kalmasını sağla
const globalForDb = globalThis as unknown as { __pgPool?: Pool };

function createPool(): Pool {
  const p = new Pool({
    connectionString: process.env.DATABASE_URL,
    max: 15,
    connectionTimeoutMillis: 15000,
    idleTimeoutMillis: 25000,
    keepAlive: true,
    keepAliveInitialDelayMillis: 10000,
    query_timeout: 20000,
  });
  p.on('error', (err) => {
    console.warn('[pgPool] Unexpected idle client error:', err?.message || err);
  });
  return p;
}

export function isTransientDbError(err: unknown): boolean {
  const msg = String(
    (err as any)?.cause?.message || (err as any)?.message || err || ''
  ).toLowerCase();
  return (
    msg.includes('connection terminated') ||
    msg.includes('connection timeout') ||
    msg.includes('econnreset') ||
    msg.includes('etimedout') ||
    msg.includes('57p01')
  );
}

export function sanitizeApiErrorMessage(err: unknown, fallback: string): string {
  const raw = String((err as any)?.message || '').trim();
  if (!raw) return fallback;
  if (/^failed query:\s/i.test(raw) || /\bselect\s+".+"\s+from\s+"/i.test(raw)) {
    return isTransientDbError(err)
      ? 'Veritabanı bağlantısı yoğunluk nedeniyle anlık gecikti, lütfen tekrar deneyin.'
      : fallback;
  }
  return raw;
}

const pool = globalForDb.__pgPool ?? createPool();
globalForDb.__pgPool = pool;

export const db = drizzle(pool, { schema });
export type DB = typeof db;

/**
 * Çoklu konteyner veya çakışan süreçlerde aynı arka plan görevinin (örn. otomatik Instagram/YouTube yayını)
 * iki kez çalışmasını engellemek için PostgreSQL oturum bazlı advisory lock alır.
 */
export async function tryWithPgAdvisoryLock<T>(
  lockId: number,
  fn: () => Promise<T>
): Promise<{ acquired: boolean; result?: T }> {
  const client = await pool.connect();
  let locked = false;
  try {
    const res = await client.query<{ locked: boolean }>(
      'SELECT pg_try_advisory_lock($1) AS locked',
      [lockId]
    );
    locked = Boolean(res.rows?.[0]?.locked);
    if (!locked) {
      return { acquired: false };
    }
    const result = await fn();
    return { acquired: true, result };
  } finally {
    if (locked) {
      await client.query('SELECT pg_advisory_unlock($1)', [lockId]).catch(() => null);
    }
    client.release();
  }
}

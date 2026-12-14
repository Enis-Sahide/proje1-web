const fs = require('fs');
const path = require('path');
const { Client } = require('pg');

const hermetizm1 = require('./hermetizmLessonsPart1.cjs');
const hermetizm2 = require('./hermetizmLessonsPart2.cjs');
const tasavvuf1 = require('./tasavvufLessonsPart1.cjs');
const tasavvuf2 = require('./tasavvufLessonsPart2.cjs');
const tabletler1 = require('./tabletlerLessonsPart1.cjs');
const tabletler2 = require('./tabletlerLessonsPart2.cjs');

function resolveDatabaseUrl() {
  if (process.env.DATABASE_URL) return process.env.DATABASE_URL;
  const envPath = path.join(__dirname, '..', '..', '..', '.env.local');
  const envText = fs.readFileSync(envPath, 'utf8');
  const match = envText.match(/^DATABASE_URL=(.+)$/m);
  if (!match) throw new Error('DATABASE_URL not found');
  return match[1].trim().replace(/^["']|["']$/g, '');
}

async function main() {
  const client = new Client({ connectionString: resolveDatabaseUrl() });
  await client.connect();
  try {
    const allLessons = [
      ...[...hermetizm1, ...hermetizm2].map((l) => ({ ...l, discipline: 'hermetizm' })),
      ...[...tasavvuf1, ...tasavvuf2].map((l) => ({ ...l, discipline: 'tasavvuf' })),
      ...[...tabletler1, ...tabletler2].map((l) => ({ ...l, discipline: 'tabletler' })),
    ];

    for (const item of allLessons) {
      const id = `${item.discipline}:${item.lessonKey}`;
      await client.query(
        `INSERT INTO lessons (id, discipline, lesson_key, tier, title, image_url, data)
         VALUES ($1, $2, $3, $4, $5, NULL, $6::jsonb)
         ON CONFLICT (id) DO UPDATE SET
           tier = EXCLUDED.tier,
           title = EXCLUDED.title,
           data = EXCLUDED.data`,
        [id, item.discipline, item.lessonKey, item.tier, item.title, JSON.stringify(item.data)]
      );
    }

    const audit = await client.query(`
      SELECT
        discipline,
        COUNT(*)::int AS lesson_count,
        ROUND(AVG(LENGTH(data::text)))::int AS avg_chars,
        SUM(LENGTH(data::text))::int AS total_chars
      FROM lessons
      GROUP BY discipline
      ORDER BY total_chars DESC
    `);
    console.table(audit.rows);
  } finally {
    await client.end();
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});

-- Günlük Meditasyon Rehberi — 3 Saniyelik Rezonans Aynası (Kalıcı Kişisel Yıllık Günlük)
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
);

CREATE UNIQUE INDEX IF NOT EXISTS "daily_resonance_logs_user_date_uidx"
  ON "daily_resonance_logs" ("user_id", "date_str");

CREATE INDEX IF NOT EXISTS "daily_resonance_logs_user_date_desc_idx"
  ON "daily_resonance_logs" ("user_id", "date_str" DESC);

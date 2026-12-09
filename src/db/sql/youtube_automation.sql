CREATE TABLE IF NOT EXISTS "youtube_settings" (
  "provider" text PRIMARY KEY NOT NULL,
  "is_enabled" boolean DEFAULT false NOT NULL,
  "schedule_time" text DEFAULT '07:17' NOT NULL,
  "is_concepts_enabled" boolean DEFAULT true NOT NULL,
  "concept_schedule_time" text DEFAULT '19:17' NOT NULL,
  "lunation_conflict_time" text DEFAULT '21:17' NOT NULL,
  "enable_weekly_rune" boolean DEFAULT true NOT NULL,
  "enable_weekly_tarot" boolean DEFAULT true NOT NULL,
  "enable_weekly_hd" boolean DEFAULT true NOT NULL,
  "enable_weekly_calendar" boolean DEFAULT true NOT NULL,
  "enable_lunation_special" boolean DEFAULT true NOT NULL,
  "voice_gender" text DEFAULT 'female' NOT NULL,
  "privacy_status" text DEFAULT 'public' NOT NULL,
  "client_id" text,
  "client_secret" text,
  "refresh_token" text,
  "channel_id" text,
  "channel_title" text,
  "default_tags" text,
  "last_auto_post_date" text,
  "updated_at" timestamp with time zone DEFAULT now() NOT NULL
);

CREATE TABLE IF NOT EXISTS "youtube_post_logs" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  "date_str" text NOT NULL,
  "concept_type" text DEFAULT 'DAILY_SKY' NOT NULL,
  "trigger_type" text DEFAULT 'manual' NOT NULL,
  "status" text NOT NULL,
  "video_id" text,
  "video_url" text,
  "title" text DEFAULT '' NOT NULL,
  "error_message" text,
  "created_at" timestamp with time zone DEFAULT now() NOT NULL
);

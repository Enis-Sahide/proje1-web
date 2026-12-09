CREATE TABLE IF NOT EXISTS "instagram_settings" (
  "provider" text PRIMARY KEY NOT NULL,
  "is_enabled" boolean DEFAULT false NOT NULL,
  "schedule_time" text DEFAULT '08:30' NOT NULL,
  "ig_user_id" text,
  "access_token" text,
  "app_id" text,
  "app_secret" text,
  "public_base_url" text DEFAULT 'https://7layers.tr' NOT NULL,
  "default_hashtags" text,
  "cron_secret" text,
  "token_expires_at" timestamp with time zone,
  "last_auto_post_date" text,
  "updated_at" timestamp with time zone DEFAULT now() NOT NULL
);

CREATE TABLE IF NOT EXISTS "instagram_post_logs" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  "date_str" text NOT NULL,
  "trigger_type" text DEFAULT 'manual' NOT NULL,
  "status" text NOT NULL,
  "ig_media_id" text,
  "permalink" text,
  "caption" text DEFAULT '' NOT NULL,
  "error_message" text,
  "created_at" timestamp with time zone DEFAULT now() NOT NULL
);

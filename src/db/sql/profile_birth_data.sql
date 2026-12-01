-- Profil Ayarları — İsteğe Bağlı Analiz Doğum Bilgileri (Ad Soyad users.full_name'den gelir)
ALTER TABLE "profiles" ADD COLUMN IF NOT EXISTS "birth_date" text;
ALTER TABLE "profiles" ADD COLUMN IF NOT EXISTS "birth_time" text;
ALTER TABLE "profiles" ADD COLUMN IF NOT EXISTS "birth_city" jsonb;
ALTER TABLE "profiles" ADD COLUMN IF NOT EXISTS "current_city" jsonb;

import { NextRequest } from 'next/server';
import { eq } from 'drizzle-orm';
import { db } from '@/db/client';
import { instagramSettings } from '@/db/schema';
import { requireAdmin } from '@/lib/auth/requireAdmin';
import { json, errorJson, preflight } from '@/lib/http/cors';
import {
  ensureInstagramTables,
  getInstagramSettings,
  maskInstagramSettings,
  uploadCustomMusicMp3ToSupabaseCdn,
} from '@/lib/social/instagramPublisher';

export const dynamic = 'force-dynamic';

export async function OPTIONS() {
  return preflight();
}

export async function POST(request: NextRequest) {
  try {
    if (!(await requireAdmin(request))) {
      return errorJson('Bu işlem için yönetici yetkisi gerekiyor.', 403);
    }

    await ensureInstagramTables();
    const formData = await request.formData();
    const file = formData.get('file');

    if (!(file instanceof File)) {
      return errorJson('Lütfen bir MP3 ses dosyası seçiniz.', 400);
    }

    if (file.size > 20 * 1024 * 1024) {
      return errorJson('MP3 dosya boyutu en fazla 20 MB olabilir.', 400);
    }

    const buf = Buffer.from(await file.arrayBuffer());
    if (buf.length < 1024) {
      return errorJson('Seçilen ses dosyası boş veya geçersiz.', 400);
    }

    const publicUrl = await uploadCustomMusicMp3ToSupabaseCdn(buf, file.name || '7layers-music.mp3');
    if (!publicUrl) {
      return errorJson('MP3 dosyası bulut depolamaya yüklenemedi.', 500);
    }

    const existing = await getInstagramSettings();
    if (existing) {
      await db
        .update(instagramSettings)
        .set({
          enableCarouselMusic: true,
          carouselMusicPreset: 'custom_mp3',
          customCarouselMusicUrl: publicUrl,
          updatedAt: new Date(),
        })
        .where(eq(instagramSettings.provider, 'meta_graph'));
    } else {
      await db.insert(instagramSettings).values({
        provider: 'meta_graph',
        enableCarouselMusic: true,
        carouselMusicPreset: 'custom_mp3',
        customCarouselMusicUrl: publicUrl,
      });
    }

    const updated = await getInstagramSettings();
    return json({
      success: true,
      musicUrl: publicUrl,
      data: maskInstagramSettings(updated),
    });
  } catch (err: any) {
    console.error('[admin/instagram-music-upload] POST error:', err);
    return errorJson(err?.message || 'Özel MP3 yüklenirken hata oluştu.', 500);
  }
}

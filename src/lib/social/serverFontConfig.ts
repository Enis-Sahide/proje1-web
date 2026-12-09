import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { Resvg } from '@resvg/resvg-js';

export const SOCIAL_FONT_SANS =
  "'Liberation Sans', 'DejaVu Sans', 'Segoe UI', Roboto, Arial, sans-serif";

let cachedFontFiles: string[] | null = null;
let fontConfigInitialized = false;

function resolveBundledFontFiles(): string[] {
  if (cachedFontFiles) return cachedFontFiles;

  const candidateDirs = [
    path.join(process.cwd(), 'public', 'fonts'),
    path.resolve(__dirname, '../../../../public/fonts'),
    path.resolve(__dirname, '../../../public/fonts'),
    '/app/public/fonts',
  ];

  for (const dir of candidateDirs) {
    const reg = path.join(dir, 'LiberationSans-Regular.ttf');
    const bold = path.join(dir, 'LiberationSans-Bold.ttf');
    if (fs.existsSync(reg) && fs.existsSync(bold)) {
      cachedFontFiles = [reg, bold];
      return cachedFontFiles;
    }
  }

  cachedFontFiles = [];
  return cachedFontFiles;
}

/**
 * Linux sunucu konteynerlerinde sistem fontu kurulu olmasa dahi fontconfig'e
 * projedeki public/fonts dizinini tanıtır (ek güvenlik katmanı).
 */
export function ensureServerFontConfig(): void {
  if (fontConfigInitialized) return;
  fontConfigInitialized = true;

  const fontFiles = resolveBundledFontFiles();
  if (process.platform === 'win32' || fontFiles.length === 0) return;

  try {
    const fontsDir = path.dirname(fontFiles[0]);
    const tmpDir = os.tmpdir();
    const cacheDir = path.join(tmpDir, '7layers-fontcache');
    const confPath = path.join(tmpDir, '7layers-fonts.conf');

    fs.mkdirSync(cacheDir, { recursive: true });

    // Kullanıcı yerel font dizinine de kopyala (standart fontconfig varsayılan olarak tarar)
    try {
      const userFontsDir = path.join(os.homedir(), '.local', 'share', 'fonts');
      fs.mkdirSync(userFontsDir, { recursive: true });
      for (const f of fontFiles) {
        const dest = path.join(userFontsDir, path.basename(f));
        if (!fs.existsSync(dest)) {
          fs.copyFileSync(f, dest);
        }
      }
    } catch {
      // salt-okunur ev dizini ise yoksay
    }

    if (!process.env.FONTCONFIG_FILE) {
      const xml = `<?xml version="1.0"?>
<!DOCTYPE fontconfig SYSTEM "fonts.dtd">
<fontconfig>
  <dir>${fontsDir}</dir>
  <dir>/usr/share/fonts</dir>
  <dir>/usr/local/share/fonts</dir>
  <cachedir>${cacheDir}</cachedir>
</fontconfig>
`;
      fs.writeFileSync(confPath, xml, 'utf8');
      process.env.FONTCONFIG_FILE = confPath;
    }
  } catch (err) {
    console.warn('[serverFontConfig] fontconfig init warning:', err);
  }
}

/**
 * LiberationSans içinde bulunmayan sembolleri (✓, ★, ⊕) güvenli gliflere çevirir
 * ve @resvg/resvg-js ile doğrudan gömülü .ttf dosyalarından PNG tamponu üretir.
 * Böylece Linux Docker / Alpine / Debian sunucularında sistem fontu hiç kurulu olmasa bile
 * hiçbir zaman kutucuk (□□□□) oluşmaz.
 */
export function renderSocialSvgToPng(svg: string): Buffer {
  ensureServerFontConfig();

  const normalizedSvg = svg
    .replace(/✓/g, '+')
    .replace(/★/g, '•')
    .replace(/⊕/g, '+');

  const fontFiles = resolveBundledFontFiles();

  const resvg = new Resvg(normalizedSvg, {
    font: {
      fontFiles,
      loadSystemFonts: fontFiles.length === 0,
      defaultFontFamily: 'Liberation Sans',
      sansSerifFamily: 'Liberation Sans',
    },
  });

  return Buffer.from(resvg.render().asPng());
}

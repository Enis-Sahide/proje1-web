import jsPDF from 'jspdf';
import type { SymbolCodeAnalysisResult } from '@/features/numerology/engine/SymbolCodeEngine';

const arrayBufferToBase64 = (buffer: ArrayBuffer): string => {
  let binary = '';
  const bytes = new Uint8Array(buffer);
  for (let i = 0; i < bytes.byteLength; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return typeof window !== 'undefined'
    ? window.btoa(binary)
    : Buffer.from(binary, 'binary').toString('base64');
};

// LiberationSans TTF fontunda bulunmayan emoji / nadir Unicode işaretlerini temizle
const sanitizePdfText = (raw: string): string => {
  return (raw || '')
    .replace(/\r\n/g, '\n')
    .replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}\u{FE0F}]/gu, '')
    .replace(/[✦🌿➜👉]/g, '')
    .replace(/['’]/g, "'")
    .replace(/[“”]/g, '"')
    .replace(/[ \t]+/g, ' ')
    .trim();
};

const drawTextWithBold = (
  doc: jsPDF,
  text: string,
  x: number,
  y: number,
  maxWidth: number,
  lineHeight = 5.8,
  maxY = 268,
  startY = 26,
  onPageBreak?: () => void
): number => {
  let curX = x;
  let curY = y;
  const activeColor = (doc as any).getTextColor ? (doc as any).getTextColor() : '#0f172a';

  if (curY > maxY) {
    doc.addPage();
    if (onPageBreak) onPageBreak();
    curY = startY;
    doc.setTextColor(activeColor);
  }

  const sanitized = sanitizePdfText(text)
    .replace(/\*\*\*(.*?)\*\*\*/g, '**$1**')
    .replace(/(?<!\*)\*([^*\n]+?)\*(?!\*)/g, '**$1**');

  const parts = sanitized.split(/(\s+|\*\*)/);
  let isBold = false;

  for (const part of parts) {
    if (part === '**') {
      isBold = !isBold;
      doc.setFont('LiberationSans', isBold ? 'bold' : 'normal');
      continue;
    }
    if (part.includes('\n')) {
      const nlCount = (part.match(/\n/g) || []).length;
      curX = x;
      for (let i = 0; i < nlCount; i++) {
        curY += lineHeight;
        if (curY > maxY) {
          doc.addPage();
          if (onPageBreak) onPageBreak();
          curY = startY;
          doc.setTextColor(activeColor);
          doc.setFont('LiberationSans', isBold ? 'bold' : 'normal');
        }
      }
      continue;
    }
    if (part === '') continue;

    const cleanWord = part.replace(/\*/g, '');
    if (!cleanWord && part !== '') continue;

    const wordWidth = doc.getTextWidth(cleanWord);
    if (curX + wordWidth > x + maxWidth && cleanWord.trim() !== '') {
      curX = x;
      curY += lineHeight;
      if (curY > maxY) {
        doc.addPage();
        if (onPageBreak) onPageBreak();
        curY = startY;
        doc.setTextColor(activeColor);
        doc.setFont('LiberationSans', isBold ? 'bold' : 'normal');
      }
    }

    doc.text(cleanWord, curX, curY);
    curX += wordWidth;
  }

  doc.setFont('LiberationSans', 'normal');
  return curY + lineHeight;
};

export const downloadSymbolCodesPDF = async (
  data: SymbolCodeAnalysisResult,
  meta?: {
    locationName?: string;
  }
) => {
  const doc = new jsPDF();

  const slateDark: [number, number, number] = [15, 23, 42];
  const slateBody: [number, number, number] = [30, 41, 59];
  const slateMuted: [number, number, number] = [100, 116, 139];
  const goldAccent: [number, number, number] = [146, 108, 21];
  const emeraldDark: [number, number, number] = [6, 95, 70];
  const roseDark: [number, number, number] = [159, 18, 57];

  try {
    const [regularRes, boldRes] = await Promise.all([
      fetch('/fonts/LiberationSans-Regular.ttf'),
      fetch('/fonts/LiberationSans-Bold.ttf'),
    ]);
    const [regularBuf, boldBuf] = await Promise.all([
      regularRes.arrayBuffer(),
      boldRes.arrayBuffer(),
    ]);

    doc.addFileToVFS('LiberationSans-Regular.ttf', arrayBufferToBase64(regularBuf));
    doc.addFont('LiberationSans-Regular.ttf', 'LiberationSans', 'normal');
    doc.addFileToVFS('LiberationSans-Bold.ttf', arrayBufferToBase64(boldBuf));
    doc.addFont('LiberationSans-Bold.ttf', 'LiberationSans', 'bold');
    doc.setFont('LiberationSans', 'normal');
  } catch (err) {
    console.warn('Custom font load warning for Symbol Codes PDF:', err);
  }

  const displayName =
    data.fullName && data.fullName !== 'Misafir' ? data.fullName : 'Kişisel Sembol Rehberi';

  const drawHeader = () => {
    doc.setDrawColor(203, 213, 225);
    doc.setLineWidth(0.5);
    doc.line(15, 15, 195, 15);
    doc.line(15, 285, 195, 285);

    doc.setFont('LiberationSans', 'bold');
    doc.setFontSize(9.5);
    doc.setTextColor(...slateDark);
    doc.text('7LAYERS | ÜST BENLİK SEMBOL & MESAJ REHBERİ', 15, 11);

    doc.setFont('LiberationSans', 'normal');
    doc.setFontSize(8.5);
    doc.setTextColor(...slateMuted);
    doc.text('Kişisel Erk Hayvanları & Sayı İşaretleri Başucu Sözlüğü', 195, 11, {
      align: 'right',
    });
  };

  let curY = 26;

  const ensureSpace = (needed: number) => {
    if (curY + needed > 268) {
      doc.addPage();
      drawHeader();
      curY = 26;
    }
  };

  const renderText = (
    text: string,
    x: number,
    y: number,
    maxWidth = 180,
    lineHeight = 5.6
  ): number => {
    return drawTextWithBold(doc, text, x, y, maxWidth, lineHeight, 268, 26, drawHeader);
  };

  // ================= KAPAK BAŞLIĞI & KÜNYE =================
  drawHeader();

  doc.setFillColor(248, 250, 252);
  doc.setDrawColor(212, 175, 55);
  doc.setLineWidth(0.6);
  doc.roundedRect(15, curY - 4, 180, 32, 3, 3, 'FD');

  doc.setFont('LiberationSans', 'bold');
  doc.setFontSize(16);
  doc.setTextColor(...slateDark);
  doc.text(sanitizePdfText(displayName), 20, curY + 5);

  doc.setFont('LiberationSans', 'normal');
  doc.setFontSize(9.5);
  doc.setTextColor(...slateMuted);
  const nameDetailParts: string[] = [];
  if (data.givenNames) nameDetailParts.push(`Öz Ad: ${data.givenNames}`);
  if (data.surname) nameDetailParts.push(`Soyad: ${data.surname}`);
  nameDetailParts.push(`Doğum Tarihi: ${data.birthDate}`);
  if (data.birthTime) nameDetailParts.push(`Saat: ${data.birthTime}`);
  if (meta?.locationName) nameDetailParts.push(`Konum: ${meta.locationName}`);
  doc.text(sanitizePdfText(nameDetailParts.join('  •  ')), 20, curY + 13);

  doc.setFont('LiberationSans', 'bold');
  doc.setFontSize(9.5);
  doc.setTextColor(...goldAccent);
  doc.text(
    sanitizePdfText(
      `Birincil Rehber Gezegen: ${data.ancientHigherSelf.higherSelfIdentity.primaryPlanet}  •  Yaşam Yolu Elçisi: ${data.ancientHigherSelf.higherSelfIdentity.pathPlanet}`
    ),
    20,
    curY + 21
  );

  curY += 36;

  // ================= 1. BÖLÜM: 4 KADİM REHBER ERK HAYVANI =================
  doc.setFont('LiberationSans', 'bold');
  doc.setFontSize(12.5);
  doc.setTextColor(...emeraldDark);
  doc.text('1. BÖLÜM: DOĞADA VE RÜYADA SİZE MESAJ TAŞIYAN 4 REHBER ERK HAYVANINIZ', 15, curY);
  curY += 6;

  doc.setFont('LiberationSans', 'normal');
  doc.setFontSize(9.5);
  doc.setTextColor(...slateBody);
  curY = renderText(data.ancientHigherSelf.higherSelfIdentity.philosophicalSummary, 15, curY, 180, 5.4);
  curY += 4;

  data.ancientHigherSelf.powerAnimals.forEach((pa, idx) => {
    ensureSpace(44);

    doc.setDrawColor(203, 213, 225);
    doc.setLineWidth(0.35);
    doc.line(15, curY - 2, 195, curY - 2);
    curY += 3;

    doc.setFont('LiberationSans', 'bold');
    doc.setFontSize(11);
    doc.setTextColor(...slateDark);
    doc.text(
      sanitizePdfText(`${idx + 1}. ${pa.animalName} — ${pa.systemTitle} (${pa.traditionBadge})`),
      15,
      curY
    );
    curY += 5;

    doc.setFont('LiberationSans', 'normal');
    doc.setFontSize(8.8);
    doc.setTextColor(...goldAccent);
    doc.text(
      sanitizePdfText(`${pa.secondaryDetail}  •  ${pa.cosmicCoordinate}`),
      15,
      curY
    );
    curY += 5.5;

    doc.setFontSize(9.3);
    doc.setTextColor(...slateBody);
    curY = renderText(`**Temsil Ettiği Öz Güç:** ${pa.coreGift}`, 15, curY, 180, 5.3);
    curY += 1.5;

    doc.setTextColor(...emeraldDark);
    curY = renderText(
      `**Rüyada veya Günlük Hayatta Karşınıza Çıktığında Mesajı:** ${pa.whenYouEncounterIt}`,
      15,
      curY,
      180,
      5.3
    );
    curY += 1.5;

    doc.setTextColor(...roseDark);
    curY = renderText(`**Dikkat Uyarısı:** ${pa.shadowTest}`, 15, curY, 180, 5.3);
    curY += 4;
  });

  // ================= 2. BÖLÜM: 6 KİŞİSEL SAYI VE SEMBOL MESAJ SÖZLÜĞÜ =================
  ensureSpace(26);
  curY += 3;
  doc.setFont('LiberationSans', 'bold');
  doc.setFontSize(12.5);
  doc.setTextColor(...goldAccent);
  doc.text('2. BÖLÜM: KİŞİSEL SAYI & SEMBOL MESAJ SÖZLÜĞÜNÜZ (6 CANLI İŞARET)', 15, curY);
  curY += 6;

  doc.setFont('LiberationSans', 'normal');
  doc.setFontSize(9.3);
  doc.setTextColor(...slateBody);
  curY = renderText(
    'Saatte, plakada, kapı numarasında, fişte veya rüyanızda size özel aşağıdaki 6 işaret dikkat çekecek şekilde karşınıza çıktığında Üst Benliğinizin o anki mesajı ve uygulamanız gereken adım:',
    15,
    curY,
    180,
    5.4
  );
  curY += 4;

  data.higherSelfSignMessages.forEach((msg) => {
    ensureSpace(38);

    doc.setDrawColor(226, 232, 240);
    doc.setLineWidth(0.35);
    doc.line(15, curY - 2, 195, curY - 2);
    curY += 3;

    doc.setFont('LiberationSans', 'bold');
    doc.setFontSize(10.8);
    doc.setTextColor(...slateDark);
    doc.text(
      sanitizePdfText(`${msg.roleBadge}  |  İşaret Kodu: [ ${msg.signCode} ]`),
      15,
      curY
    );
    curY += 5;

    doc.setFont('LiberationSans', 'bold');
    doc.setFontSize(9.5);
    doc.setTextColor(...goldAccent);
    doc.text(
      sanitizePdfText(`${msg.title}  •  Eşlik Eden Sembol: ${msg.associatedSymbol}`),
      15,
      curY
    );
    curY += 5.5;

    doc.setFont('LiberationSans', 'normal');
    doc.setFontSize(9.3);
    doc.setTextColor(...slateBody);
    curY = renderText(
      `**Karşınıza Çıktığında Üst Benliğinizin Mesajı:** ${msg.whenSeenMessage}`,
      15,
      curY,
      180,
      5.3
    );
    curY += 1.5;

    doc.setTextColor(...emeraldDark);
    curY = renderText(`**O An Yapmanız Gereken Adım:** ${msg.immediateAction}`, 15, curY, 180, 5.3);
    curY += 4;
  });

  // ================= 3. BÖLÜM: DOĞUM DAKİKASI GÖKYÜZÜ ELÇİSİ =================
  if (data.summaryMetrics.chaldeanHourPlanet) {
    ensureSpace(40);
    curY += 3;
    doc.setFont('LiberationSans', 'bold');
    doc.setFontSize(12);
    doc.setTextColor(...slateDark);
    doc.text(
      sanitizePdfText(
        `3. BÖLÜM: DOĞUM DAKİKASI GÖKYÜZÜ NÖBETÇİ GEZEGENİNİZ — ${data.summaryMetrics.chaldeanHourPlanet.toLocaleUpperCase('tr-TR')} (${
          data.summaryMetrics.isDayBirth ? 'Gündüz Doğumu' : 'Gece Doğumu'
        })`
      ),
      15,
      curY
    );
    curY += 6;

    doc.setFont('LiberationSans', 'normal');
    doc.setFontSize(9.3);
    doc.setTextColor(...slateBody);
    curY = renderText(
      `**İşaretlerin En Açık Geldiği Vakitler:** Doğduğunuz dakika gökyüzünde nöbette olan **${data.summaryMetrics.chaldeanHourPlanet}** gezegeni sizin özel haberleşme kanalınızdır. Gün içinde bu gezegenin saatlerinde aklınıza düşen ani fikirler, gelen telefonlar ve karşılaştığınız semboller doğrudan yol gösterici mesaj taşır.`,
      15,
      curY,
      180,
      5.4
    );
    curY += 2;

    const sectText = data.summaryMetrics.isDayBirth
      ? '**Gündüz Doğumu Mesaj Biçimi:** Güneş ufkun üzerindeyken doğduğunuz için üst benlik mesajlarınız size çoğunlukla dış dünyadan; insanların kurduğu bir cümle, karşınıza çıkan açık bir fırsat veya görsel bir sembol üzerinden gelir.'
      : '**Gece Doğumu Mesaj Biçimi:** Güneş battıktan sonra doğduğunuz için en güçlü üst benlik mesajlarınız rüyalar, uykuya geçiş anındaki içe doğuşlar ve yalnız kaldığınızda beliren sessiz sezgiler üzerinden gelir.';
    curY = renderText(sectText, 15, curY, 180, 5.4);
    curY += 4;
  }

  // ================= KAYNAKÇA & ALT MÜHÜR =================
  ensureSpace(36);
  curY += 3;
  doc.setDrawColor(203, 213, 225);
  doc.line(15, curY, 195, curY);
  curY += 5;

  doc.setFont('LiberationSans', 'normal');
  doc.setFontSize(8);
  doc.setTextColor(...slateMuted);
  curY = renderText(
    "**Yararlanılan Kaynaklar ve Ekoller:** Vedik astronomideki 27 Ay Durağı (Nakşatra) doğa arketipleri, Kaşgarlı Mahmud (Dîvânu Lugâti't-Türk) ve Yusuf Has Hacib (Kutadgu Bilig) tarafından aktarılan 21 Mart ekinoksu esaslı 12 Hayvanlı Kadim Türk Takvimi, 260 günlük Maya Kutsal Doğum Takvimi (Tzolk'in), Batlamyus ve El-Birûnî'nin astronomik gezegen saatleri sistemi, İhvân-ı Safâ risalelerindeki 7 gezegen sayı kareleri, Pisagor sayı ilkeleri, Antik Çin Lo Shu matrisi, Cheiro'nun Kalde bileşik sembol tabletleri ve Klasik Batı Numerolojisi literatürü (L. Dow Balliett, Juno Jordan, Faith Javane & Dusty Bunker, Matthew O. Goodwin, David A. Phillips).",
    15,
    curY,
    180,
    4.6
  );

  curY += 3;
  ensureSpace(16);
  doc.setFillColor(15, 23, 42);
  doc.roundedRect(15, curY, 180, 8.5, 2, 2, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFont('LiberationSans', 'bold');
  doc.setFontSize(8.5);
  doc.text(
    'www.7layers.tr  •  Kişiye Özel Kadim Analizler & Günlük Kozmik Meditasyon Rehberi',
    105,
    curY + 5.6,
    { align: 'center' }
  );

  // Sayfa numaraları
  const totalPages = doc.getNumberOfPages();
  for (let p = 1; p <= totalPages; p++) {
    doc.setPage(p);
    doc.setFont('LiberationSans', 'normal');
    doc.setFontSize(8);
    doc.setTextColor(...slateMuted);
    doc.text(`Sayfa ${p} / ${totalPages}  •  © 7Layers (7layers.tr)`, 105, 290, {
      align: 'center',
    });
  }

  const safeSlug = sanitizePdfText(displayName)
    .replace(/[^A-Za-z0-9ÇĞİÖŞÜçğıöşü_-]+/g, '_')
    .replace(/^_+|_+$/g, '');
  const filename = `7Layers_Ust_Benlik_Sembol_Sozlugu_${safeSlug || 'Rehber'}.pdf`;

  const ua = typeof navigator !== 'undefined' ? navigator.userAgent || '' : '';
  const isInAppWebView = /Instagram|FBAN|FBAV/i.test(ua);
  if (isInAppWebView && typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
    try {
      const pdfBlob = doc.output('blob');
      const pdfFile = new File([pdfBlob], filename, { type: 'application/pdf' });
      if (!navigator.canShare || navigator.canShare({ files: [pdfFile] })) {
        await navigator.share({
          files: [pdfFile],
          title: '7Layers Üst Benlik Sembol & Mesaj Sözlüğü',
        });
        return;
      }
    } catch {
      // fallback to doc.save
    }
  }

  doc.save(filename);
};

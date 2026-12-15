import jsPDF from 'jspdf';
import type {
  RuneTalismanResult,
  RuneItemDetail,
  BindruneSealItem,
} from '@/features/astrology/engine/RuneTalismanEngine';

const arrayBufferToBase64 = (buffer: ArrayBuffer): string => {
  let binary = '';
  const bytes = new Uint8Array(buffer);
  for (let i = 0; i < bytes.byteLength; i++) binary += String.fromCharCode(bytes[i]);
  return typeof window !== 'undefined' ? window.btoa(binary) : Buffer.from(binary, 'binary').toString('base64');
};

const sanitize = (raw: string): string =>
  (raw || '')
    .replace(/\r\n/g, '\n')
    .replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}\u{FE0F}]/gu, '')
    .replace(/[\u16A0-\u16FF]/g, '')
    .replace(/\*\*/g, '')
    .replace(/[✦•↑→◯]/g, '-')
    .replace(/\(\s*\)/g, '')
    .replace(/\(\s+/g, '(')
    .replace(/\s+\)/g, ')')
    .replace(/[ \t]{2,}/g, ' ')
    .trim();

export async function downloadRuneTalismanPDF(data: RuneTalismanResult) {
  const doc = new jsPDF();

  try {
    const [regRes, boldRes] = await Promise.all([
      fetch('/fonts/LiberationSans-Regular.ttf'),
      fetch('/fonts/LiberationSans-Bold.ttf'),
    ]);
    const [regBuf, boldBuf] = await Promise.all([regRes.arrayBuffer(), boldRes.arrayBuffer()]);
    doc.addFileToVFS('LiberationSans-Regular.ttf', arrayBufferToBase64(regBuf));
    doc.addFont('LiberationSans-Regular.ttf', 'LiberationSans', 'normal');
    doc.addFileToVFS('LiberationSans-Bold.ttf', arrayBufferToBase64(boldBuf));
    doc.addFont('LiberationSans-Bold.ttf', 'LiberationSans', 'bold');
    doc.setFont('LiberationSans', 'normal');
  } catch (e) {
    console.warn('Rune PDF font warning:', e);
  }

  doc.setFillColor(15, 18, 30);
  doc.rect(0, 0, 210, 42, 'F');
  doc.setFont('LiberationSans', 'bold');
  doc.setFontSize(10);
  doc.setTextColor(212, 175, 55);
  doc.text('7LAYERS KADİM BİLGİLER AKADEMİSİ - ELDER FUTHARK & 6 BİNDRUNE KOLEKSİYONU', 15, 14);
  doc.setFontSize(17);
  doc.setTextColor(255, 255, 255);
  doc.text('Kişisel Rune & 6 Niyet Tılsımı (Bindrune) Raporu', 15, 24);
  doc.setFont('LiberationSans', 'normal');
  doc.setFontSize(10);
  doc.setTextColor(226, 232, 240);
  doc.text(
    sanitize(`${data.personalInfo.fullName} - ${data.personalInfo.birthDate} ${data.personalInfo.birthTime} (${data.personalInfo.cityName})`),
    15,
    34
  );

  let y = 52;
  const writeLines = (txt: string, x = 15, w = 180, lh = 5.1) => {
    const lines = doc.splitTextToSize(sanitize(txt), w);
    for (const ln of lines) {
      if (y > 274) {
        doc.addPage();
        y = 22;
      }
      doc.text(ln, x, y);
      y += lh;
    }
  };

  // Part 1: Personal Immutable Birth Runes & 3 Aett Distribution
  const renderRuneBlock = (heading: string, r: RuneItemDetail | null) => {
    if (!r) return;
    if (y > 236) {
      doc.addPage();
      y = 22;
    }
    doc.setFillColor(248, 246, 238);
    doc.roundedRect(15, y - 4, 180, 10, 2, 2, 'F');
    doc.setFont('LiberationSans', 'bold');
    doc.setFontSize(10.6);
    doc.setTextColor(146, 108, 21);
    doc.text(sanitize(`${heading}: ${r.name} (${r.aettName})`), 18, y + 2.5);
    y += 11;

    doc.setFont('LiberationSans', 'normal');
    doc.setFontSize(9.1);
    doc.setTextColor(71, 85, 105);
    writeLines(
      `Element: ${r.element} | Doğal Taş: ${r.stone} | Bitki & Ağaç: ${r.plant}${r.tarot ? ` | Büyük Arkana: ${r.tarot}` : ''}`
    );
    if (r.astrology) {
      writeLines(`Astronomik & Gezegensel Karşılık: ${r.astrology}`);
    }
    doc.setTextColor(15, 23, 42);
    writeLines(`Öz Anlam: ${r.meaning}`);
    if (r.usage) {
      doc.setTextColor(6, 95, 70);
      writeLines(`Kullanım & Şifa Alanı: ${r.usage}`);
    }
    if (r.ritual) {
      doc.setTextColor(51, 65, 85);
      writeLines(`Kadim Rehberlik: ${r.ritual}`);
    }
    y += 3;
  };

  renderRuneBlock('1. Öz Güneş (Doğum) Runeniz', data.birthSolarRune);
  renderRuneBlock('2. Yükselen (Saat & Dış Aura) Runeniz', data.ascendantHourRune);
  renderRuneBlock('3. Ruhsal Ay (İç Sezgi) Runeniz', data.soulLunarRune);

  if (data.aettBalance) {
    if (y > 245) {
      doc.addPage();
      y = 22;
    }
    doc.setFillColor(244, 247, 252);
    doc.roundedRect(15, y - 4, 180, 9, 2, 2, 'F');
    doc.setFont('LiberationSans', 'bold');
    doc.setFontSize(10.5);
    doc.setTextColor(15, 23, 42);
    doc.text(sanitize(`3 Rune Ailesi (Aett = Sekizli Kuşak) Dağılımı: ${data.aettBalance.dominantAettTitle}`), 18, y + 2);
    y += 10;
    doc.setFont('LiberationSans', 'normal');
    doc.setFontSize(9.1);
    doc.setTextColor(51, 65, 85);
    writeLines(
      `1. Madde & Bereket Ailesi (Freya, 1-8): %${data.aettBalance.freyaPercent} | 2. Sınav & Dönüşüm Ailesi (Heimdall, 9-16): %${data.aettBalance.heimdallPercent} | 3. Bilgelik & Ustalık Ailesi (Tyr, 17-24): %${data.aettBalance.tyrPercent}`
    );
    writeLines(data.aettBalance.dominantAettSummary);
    y += 4;
  }

  // Part 2: Universal Drawing Direction, Thickness & Open-Field Doctrine
  const sampleDoctrine = data.allBindrunes?.[0]?.drawingDoctrine || data.bindrune?.drawingDoctrine;
  if (sampleDoctrine) {
    if (y > 210) {
      doc.addPage();
      y = 22;
    }
    doc.setFillColor(254, 249, 235);
    doc.roundedRect(15, y - 4, 180, 9.5, 2, 2, 'F');
    doc.setFont('LiberationSans', 'bold');
    doc.setFontSize(10.3);
    doc.setTextColor(146, 108, 21);
    doc.text(sanitize(sampleDoctrine.heading), 18, y + 2.2);
    y += 10;
    doc.setFont('LiberationSans', 'normal');
    doc.setFontSize(8.8);
    doc.setTextColor(30, 41, 59);
    writeLines(sampleDoctrine.rootToCrownRule, 15, 180, 4.7);
    y += 1;
    writeLines(sampleDoctrine.crownToRootMasterRule, 15, 180, 4.7);
    y += 1;
    doc.setFont('LiberationSans', 'bold');
    doc.setTextColor(153, 27, 27);
    writeLines(sampleDoctrine.egoInertWarning, 15, 180, 4.7);
    y += 1;
    doc.setFont('LiberationSans', 'normal');
    doc.setTextColor(6, 95, 70);
    writeLines(
      '4. Kadim Çizgi Kalınlığı Yasası (Ana Omurga & Yan Dallar): Dikey ana çıta, iki runenin ortak birleşim kenarı ve her niyetin hedef runesi kalemle üzerinden iki kez geçilerek daha kalın; yardımcı yan dallar ise tek ve daha zarif çizgiyle işlenir.',
      15,
      180,
      4.7
    );
    y += 1;
    doc.setTextColor(30, 64, 175);
    writeLines(
      sampleDoctrine.openFieldNoCircleRule ||
        '5. Çembersiz Açık Çizim Yasası: Kağıda veya doğal malzemeye işlerken sembolün etrafına kapalı daire/çember çizmeyin; kapalı çember frekansı kendi içine hapseder. Enerjinin serbestçe yayılması için yalnızca merkezdeki birleşik rün çizgilerini açık olarak çizin.',
      15,
      180,
      4.7
    );
    y += 5;
  }

  // Part 3: All 6 Personal Vector Bindrune Seals
  const seals: BindruneSealItem[] =
    data.allBindrunes && data.allBindrunes.length > 0
      ? data.allBindrunes
      : data.bindrune
      ? [data.bindrune]
      : [];

  if (seals.length > 0) {
    doc.addPage();
    y = 20;
    doc.setFillColor(15, 18, 30);
    doc.roundedRect(15, y - 5, 180, 12, 2, 2, 'F');
    doc.setFont('LiberationSans', 'bold');
    doc.setFontSize(11.5);
    doc.setTextColor(212, 175, 55);
    doc.text('KİŞİSEL 6 NİYET BİNDRUNE TILSIM KOLEKSİYONUNUZ', 19, y + 2.8);
    y += 14;

    seals.forEach((seal, idx) => {
      if (y > 224) {
        doc.addPage();
        y = 20;
      }

      // Draw Vector Seal Box (48x48mm — open field without enclosing gold circle)
      const boxSize = 48;
      doc.setFillColor(15, 23, 42);
      doc.roundedRect(15, y, boxSize, boxSize, 3.5, 3.5, 'F');
      doc.setDrawColor(212, 175, 55);

      for (const seg of seal.segments) {
        const lw =
          seg.weightTier === 'stafr' ? 1.38 : seg.weightTier === 'dominant' ? 1.0 : 0.65;
        doc.setLineWidth(lw);
        const sx1 = 15 + (seg.x1 / 200) * boxSize;
        const sy1 = y + (seg.y1 / 200) * boxSize;
        const sx2 = 15 + (seg.x2 / 200) * boxSize;
        const sy2 = y + (seg.y2 / 200) * boxSize;
        doc.line(sx1, sy1, sx2, sy2);
      }

      // Seal Description on the right
      let rightY = y + 4.5;
      doc.setFont('LiberationSans', 'bold');
      doc.setFontSize(10.3);
      doc.setTextColor(146, 108, 21);
      doc.text(sanitize(`${idx + 1}. ${seal.intentionLabel} - ${seal.title}`), 68, rightY);
      rightY += 5.5;

      doc.setFontSize(9.1);
      doc.setTextColor(15, 23, 42);
      doc.text(
        sanitize(`Merkez Denge & Ortak-Gövde Birleşimi: ${seal.formulaNames.join(' + ')}`),
        68,
        rightY
      );
      rightY += 5.2;

      doc.setFont('LiberationSans', 'normal');
      doc.setFontSize(8.5);
      doc.setTextColor(51, 65, 85);
      for (const st of seal.jointFlowSteps || []) {
        const stLines = doc.splitTextToSize(sanitize(st), 126);
        for (const ln of stLines) {
          doc.text(ln, 68, rightY);
          rightY += 4.2;
        }
      }

      doc.setFont('LiberationSans', 'bold');
      doc.setTextColor(6, 95, 70);
      const advLines = doc.splitTextToSize(sanitize(`Uygulama & Taşıma: ${seal.carryingAdvice}`), 126);
      for (const ln of advLines) {
        doc.text(ln, 68, rightY + 0.8);
        rightY += 4.3;
      }

      y = Math.max(y + boxSize + 7, rightY + 6);
    });
  }

  doc.save(`7layers-kisisel-rune-6-tilsim-${data.personalInfo.fullName.toLowerCase().replace(/\s+/g, '-')}.pdf`);
}

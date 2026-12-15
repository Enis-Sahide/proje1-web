import jsPDF from 'jspdf';
import type { RuneTalismanResult, RuneItemDetail } from '@/features/astrology/engine/RuneTalismanEngine';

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
    .replace(/[✦•]/g, '-')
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
  doc.text('7LAYERS KADIM BILGILER AKADEMISI • ELDER FUTHARK RAPORU', 15, 14);
  doc.setFontSize(17);
  doc.setTextColor(255, 255, 255);
  doc.text('Kisisel Rune & Tilsim (Bindrune) Analizi', 15, 24);
  doc.setFont('LiberationSans', 'normal');
  doc.setFontSize(10);
  doc.setTextColor(226, 232, 240);
  doc.text(
    sanitize(`${data.personalInfo.fullName} • ${data.personalInfo.birthDate} (${data.personalInfo.cityName}) • Niyet: ${data.personalInfo.intentionLabel}`),
    15,
    34
  );

  let y = 52;
  const writeLines = (txt: string, x = 15, w = 180, lh = 5.3) => {
    const lines = doc.splitTextToSize(sanitize(txt), w);
    for (const ln of lines) {
      if (y > 272) { doc.addPage(); y = 22; }
      doc.text(ln, x, y);
      y += lh;
    }
  };

  // Draw Geometric Bindrune Seal right on Page 1 if present
  if (data.bindrune) {
    doc.setFillColor(15, 23, 42);
    doc.roundedRect(15, y - 4, 54, 54, 4, 4, 'F');
    doc.setDrawColor(212, 175, 55);
    doc.setLineWidth(0.5);
    doc.circle(42, y + 23, 23, 'S');
    for (const seg of data.bindrune.segments) {
      const lw =
        seg.weightTier === 'stafr' ? 1.45 : seg.weightTier === 'dominant' ? 1.05 : 0.68;
      doc.setLineWidth(lw);
      const sx1 = 15 + (seg.x1 / 200) * 54;
      const sy1 = (y - 4) + (seg.y1 / 200) * 54;
      const sx2 = 15 + (seg.x2 / 200) * 54;
      const sy2 = (y - 4) + (seg.y2 / 200) * 54;
      doc.line(sx1, sy1, sx2, sy2);
    }

    doc.setFont('LiberationSans', 'bold');
    doc.setFontSize(11);
    doc.setTextColor(146, 108, 21);
    doc.text(sanitize(data.bindrune.title), 74, y + 2);
    doc.setFontSize(9.5);
    doc.setTextColor(15, 23, 42);
    doc.text(sanitize(`Eklem Akisi (Kok -> Kalp -> Tac): ${data.bindrune.formulaNames.join(' -> ')}`), 74, y + 9);

    doc.setFont('LiberationSans', 'normal');
    doc.setFontSize(9);
    doc.setTextColor(51, 65, 85);
    let rightY = y + 16;
    const consLines = doc.splitTextToSize(sanitize(data.bindrune.consecrationGuide), 120);
    for (const ln of consLines) {
      doc.text(ln, 74, rightY);
      rightY += 4.8;
    }
    if (data.bindrune.jointFlowSteps) {
      for (const st of data.bindrune.jointFlowSteps) {
        const stLines = doc.splitTextToSize(sanitize(st), 120);
        for (const ln of stLines) {
          doc.text(ln, 74, rightY + 1);
          rightY += 4.6;
        }
      }
    }
    const advLines = doc.splitTextToSize(sanitize(`Uygulama: ${data.bindrune.carryingAdvice}`), 120);
    doc.setTextColor(6, 95, 70);
    for (const ln of advLines) {
      doc.text(ln, 74, rightY + 2);
      rightY += 4.8;
    }
    y = Math.max(y + 56, rightY + 8);

    if (data.bindrune.drawingDoctrine) {
      if (y > 225) { doc.addPage(); y = 22; }
      doc.setFillColor(254, 249, 235);
      doc.roundedRect(15, y - 4, 180, 9, 2, 2, 'F');
      doc.setFont('LiberationSans', 'bold');
      doc.setFontSize(10);
      doc.setTextColor(146, 108, 21);
      doc.text(sanitize(data.bindrune.drawingDoctrine.heading), 18, y + 2);
      y += 10;
      doc.setFont('LiberationSans', 'normal');
      doc.setFontSize(8.8);
      doc.setTextColor(30, 41, 59);
      writeLines(data.bindrune.drawingDoctrine.rootToCrownRule, 15, 180, 4.7);
      y += 1;
      writeLines(data.bindrune.drawingDoctrine.crownToRootMasterRule, 15, 180, 4.7);
      y += 1;
      doc.setFont('LiberationSans', 'bold');
      doc.setTextColor(153, 27, 27);
      writeLines(data.bindrune.drawingDoctrine.egoInertWarning, 15, 180, 4.7);
      if (data.bindrune.drawingDoctrine.thicknessHierarchyRule) {
        y += 1;
        doc.setFont('LiberationSans', 'normal');
        doc.setTextColor(6, 95, 70);
        writeLines(data.bindrune.drawingDoctrine.thicknessHierarchyRule, 15, 180, 4.7);
      }
      y += 4;
    }
  }

  const renderRuneBlock = (heading: string, r: RuneItemDetail | null) => {
    if (!r) return;
    if (y > 236) { doc.addPage(); y = 22; }
    doc.setFillColor(248, 246, 238);
    doc.roundedRect(15, y - 4, 180, 10, 2, 2, 'F');
    doc.setFont('LiberationSans', 'bold');
    doc.setFontSize(10.8);
    doc.setTextColor(146, 108, 21);
    doc.text(sanitize(`${heading}: ${r.name} (${r.aettName})`), 18, y + 2.5);
    y += 11;

    doc.setFont('LiberationSans', 'normal');
    doc.setFontSize(9.1);
    doc.setTextColor(71, 85, 105);
    writeLines(`Element: ${r.element} | Tas: ${r.stone} | Bitki: ${r.plant} | Erk Hayvani: ${r.animal}`);
    doc.setTextColor(15, 23, 42);
    writeLines(`Oz Anlam: ${r.meaning}`);
    if (r.usage) {
      doc.setTextColor(6, 95, 70);
      writeLines(`Kullanim & Sifa Alani: ${r.usage}`);
    }
    if (r.ritual) {
      doc.setTextColor(51, 65, 85);
      writeLines(`Kadim Mesaj: ${r.ritual}`);
    }
    y += 3;
  };

  renderRuneBlock('1. Oz Gunes (Dogum) Runeniz', data.birthSolarRune);
  renderRuneBlock('2. Yukselen (Saat & Dis Aura) Runeniz', data.ascendantHourRune);
  renderRuneBlock('3. Ruhsal Ay (Ic Sezgi) Runeniz', data.soulLunarRune);

  if (data.aettBalance) {
    if (y > 245) { doc.addPage(); y = 22; }
    doc.setFont('LiberationSans', 'bold');
    doc.setFontSize(11);
    doc.setTextColor(15, 23, 42);
    doc.text(sanitize(`3 Aett Dagilimi: ${data.aettBalance.dominantAettTitle}`), 15, y);
    y += 6;
    doc.setFont('LiberationSans', 'normal');
    doc.setFontSize(9.3);
    doc.setTextColor(51, 65, 85);
    writeLines(
      `Freya Aett: %${data.aettBalance.freyaPercent} | Heimdall Aett: %${data.aettBalance.heimdallPercent} | Tyr Aett: %${data.aettBalance.tyrPercent}`
    );
    writeLines(data.aettBalance.dominantAettSummary);
  }

  doc.save(`7layers-kisisel-rune-${data.personalInfo.fullName.toLowerCase().replace(/\s+/g, '-')}.pdf`);
}

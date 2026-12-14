import jsPDF from 'jspdf';
import type { SynastryAnalysisResult } from '@/features/astrology/engine/SynastryEngine';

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

const sanitizePdfText = (raw: string): string =>
  (raw || '')
    .replace(/\r\n/g, '\n')
    .replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}\u{FE0F}]/gu, '')
    .replace(/[✦⚡↔•]/g, '-')
    .replace(/['’]/g, "'")
    .replace(/[“”]/g, '"')
    .replace(/[ \t]+/g, ' ')
    .trim();

const drawParagraph = (
  doc: jsPDF,
  text: string,
  x: number,
  y: number,
  maxWidth: number,
  lineHeight = 5.6,
  maxY = 272
): number => {
  let curY = y;
  const clean = sanitizePdfText(text).replace(/\*\*/g, '');
  const lines = doc.splitTextToSize(clean, maxWidth);
  for (const line of lines) {
    if (curY > maxY) {
      doc.addPage();
      curY = 22;
    }
    doc.text(line, x, curY);
    curY += lineHeight;
  }
  return curY;
};

export async function downloadSynastryPDF(data: SynastryAnalysisResult) {
  const doc = new jsPDF();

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
    console.warn('Font load warning in Synastry PDF:', err);
  }

  // Cover Header
  doc.setFillColor(15, 18, 30);
  doc.rect(0, 0, 210, 44, 'F');
  doc.setFont('LiberationSans', 'bold');
  doc.setFontSize(10);
  doc.setTextColor(212, 175, 55);
  doc.text('7LAYERS KADIM BILGILER AKADEMISI • OZEL SENTEZ RAPORU', 15, 14);

  doc.setFontSize(17);
  doc.setTextColor(255, 255, 255);
  doc.text('Iliski & Ruhsal Kontrat (Sinastri) Analizi', 15, 24);

  doc.setFont('LiberationSans', 'normal');
  doc.setFontSize(10.5);
  doc.setTextColor(226, 232, 240);
  doc.text(
    sanitizePdfText(`${data.personA.fullName}  &  ${data.personB.fullName}  (${data.contextLabel})`),
    15,
    34
  );

  let y = 54;

  // Contract Archetype Box
  doc.setFillColor(248, 245, 235);
  doc.roundedRect(15, y - 5, 180, 26, 3, 3, 'F');
  doc.setFont('LiberationSans', 'bold');
  doc.setFontSize(12);
  doc.setTextColor(146, 108, 21);
  doc.text(sanitizePdfText(`${data.contractArchetype} — Uyum Rezonansi: %${data.overallScore}`), 20, y + 3);
  doc.setFont('LiberationSans', 'normal');
  doc.setFontSize(9.5);
  doc.setTextColor(51, 65, 85);
  y = drawParagraph(doc, data.contractMotto, 20, y + 10, 170, 5);
  y += 8;

  // Profiles Summary
  doc.setFont('LiberationSans', 'bold');
  doc.setFontSize(11);
  doc.setTextColor(15, 23, 42);
  doc.text('1. Iki Ruhun Temel Kozmik Imzasi', 15, y);
  y += 6;
  doc.setFont('LiberationSans', 'normal');
  doc.setFontSize(9.5);
  doc.setTextColor(30, 41, 59);
  y = drawParagraph(
    doc,
    `${data.personA.fullName}: Gunes ${data.personA.sunSign}, Ay ${data.personA.moonSign}, Yukselen ${data.personA.ascSign}, Ruh (Drakonik) Gunesi ${data.personA.draconicSunSign} | Human Design: ${data.personA.hdType} (${data.personA.hdProfile}, ${data.personA.hdAuthority}) | Yasam Yolu: ${data.personA.lifePath}`,
    15,
    y,
    180
  );
  y = drawParagraph(
    doc,
    `${data.personB.fullName}: Gunes ${data.personB.sunSign}, Ay ${data.personB.moonSign}, Yukselen ${data.personB.ascSign}, Ruh (Drakonik) Gunesi ${data.personB.draconicSunSign} | Human Design: ${data.personB.hdType} (${data.personB.hdProfile}, ${data.personB.hdAuthority}) | Yasam Yolu: ${data.personB.lifePath}`,
    15,
    y + 2,
    180
  );
  y = drawParagraph(doc, data.executiveSummary, 15, y + 3, 180);
  y += 5;

  // Karmic & Draconic Section
  const karmicAll = [...data.astroSynastry.draconicSoulBridges, ...data.astroSynastry.karmicContractItems];
  if (karmicAll.length > 0) {
    if (y > 248) { doc.addPage(); y = 22; }
    doc.setFont('LiberationSans', 'bold');
    doc.setFontSize(11);
    doc.setTextColor(146, 108, 21);
    doc.text('2. Ruhsal Kontrat, Karmik Dugumler & Drakonik Kopruler', 15, y);
    y += 6;
    for (const item of karmicAll) {
      if (y > 255) { doc.addPage(); y = 22; }
      doc.setFont('LiberationSans', 'bold');
      doc.setFontSize(9.8);
      doc.setTextColor(15, 23, 42);
      y = drawParagraph(doc, `${item.title} (Orb: ${item.orb}°)`, 15, y, 180, 5.2);
      doc.setFont('LiberationSans', 'normal');
      doc.setFontSize(9.2);
      doc.setTextColor(51, 65, 85);
      y = drawParagraph(doc, item.interpretation, 15, y, 180, 5.2);
      y += 2.5;
    }
    y += 3;
  }

  // Astrological Synastry Aspects
  if (y > 248) { doc.addPage(); y = 22; }
  doc.setFont('LiberationSans', 'bold');
  doc.setFontSize(11);
  doc.setTextColor(15, 23, 42);
  doc.text('3. Astrolojik Sinastri & Ev Izdusumleri', 15, y);
  y += 6;
  doc.setFont('LiberationSans', 'normal');
  doc.setFontSize(9.3);
  doc.setTextColor(51, 65, 85);
  y = drawParagraph(doc, data.astroSynastry.elementHarmonySummary, 15, y, 180, 5.2);
  for (const ov of data.astroSynastry.houseOverlayHighlights) {
    y = drawParagraph(doc, `- ${ov}`, 17, y + 1, 178, 5.2);
  }
  y += 3;
  for (const asp of data.astroSynastry.keyAspects) {
    if (y > 255) { doc.addPage(); y = 22; }
    doc.setFont('LiberationSans', 'bold');
    doc.setFontSize(9.6);
    doc.setTextColor(15, 23, 42);
    y = drawParagraph(doc, asp.title, 15, y, 180, 5.2);
    doc.setFont('LiberationSans', 'normal');
    doc.setFontSize(9.2);
    doc.setTextColor(51, 65, 85);
    y = drawParagraph(doc, asp.interpretation, 15, y, 180, 5.2);
    y += 2;
  }

  // Human Design Composite
  if (y > 245) { doc.addPage(); y = 22; }
  y += 4;
  doc.setFont('LiberationSans', 'bold');
  doc.setFontSize(11);
  doc.setTextColor(146, 108, 21);
  doc.text(`4. Human Design Cift Mekanigi (${data.hdComposite.compositeFormula})`, 15, y);
  y += 6;
  doc.setFont('LiberationSans', 'normal');
  doc.setFontSize(9.3);
  doc.setTextColor(30, 41, 59);
  y = drawParagraph(doc, data.hdComposite.compositeFormulaMeaning, 15, y, 180, 5.2);
  y = drawParagraph(doc, data.hdComposite.typeAndAuthorityGuide, 15, y + 2, 180, 5.2);
  y += 2;
  for (const conn of data.hdComposite.connections) {
    if (y > 255) { doc.addPage(); y = 22; }
    doc.setFont('LiberationSans', 'bold');
    doc.setFontSize(9.5);
    doc.setTextColor(15, 23, 42);
    y = drawParagraph(doc, `${conn.connectionLabel}: ${conn.gates[0]}-${conn.gates[1]} (${conn.ownerNote})`, 15, y, 180, 5.2);
    doc.setFont('LiberationSans', 'normal');
    doc.setFontSize(9.1);
    doc.setTextColor(51, 65, 85);
    y = drawParagraph(doc, conn.interpretation, 15, y, 180, 5.2);
    y += 2;
  }

  // Numerology & Golden Rules
  if (y > 240) { doc.addPage(); y = 22; }
  y += 4;
  doc.setFont('LiberationSans', 'bold');
  doc.setFontSize(11);
  doc.setTextColor(15, 23, 42);
  doc.text(`5. Numeroloji & Isim Cakra Tamamlamasi`, 15, y);
  y += 6;
  doc.setFont('LiberationSans', 'normal');
  doc.setFontSize(9.3);
  doc.setTextColor(51, 65, 85);
  y = drawParagraph(doc, `${data.numerologyHarmony.lifePathSynergyTitle}: ${data.numerologyHarmony.lifePathSynergyText}`, 15, y, 180, 5.2);
  for (const ch of data.numerologyHarmony.chakraCompletionList) {
    y = drawParagraph(doc, `- ${ch.effect}`, 17, y + 1, 178, 5.2);
  }

  if (y > 240) { doc.addPage(); y = 22; }
  y += 4;
  doc.setFont('LiberationSans', 'bold');
  doc.setFontSize(11);
  doc.setTextColor(6, 95, 70);
  doc.text('6. Iliskinin Altin Kurallari & Golge Uyarilari', 15, y);
  y += 6;
  doc.setFont('LiberationSans', 'normal');
  doc.setFontSize(9.3);
  doc.setTextColor(30, 41, 59);
  for (const gr of data.goldenRules) {
    y = drawParagraph(doc, `+ ${gr}`, 15, y + 1, 180, 5.2);
  }
  doc.setTextColor(159, 18, 57);
  for (const sw of data.shadowWarnings) {
    y = drawParagraph(doc, `! ${sw}`, 15, y + 1, 180, 5.2);
  }

  const slug = `${data.personA.fullName}-${data.personB.fullName}`
    .toLowerCase()
    .replace(/[^a-z0-9ğüşöçı]/gi, '-')
    .replace(/-+/g, '-');
  doc.save(`7layers-iliski-ruhsal-kontrat-${slug}.pdf`);
}

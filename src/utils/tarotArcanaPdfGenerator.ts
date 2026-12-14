import jsPDF from 'jspdf';
import type { TarotArcanaAnalysisResult, MajorArcanaCard } from '@/features/astrology/engine/TarotArcanaEngine';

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
    .replace(/[\u0590-\u05FF]/g, '')
    .replace(/[✦•]/g, '-')
    .replace(/\*\*/g, '')
    .trim();

export async function downloadTarotArcanaPDF(data: TarotArcanaAnalysisResult) {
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
    console.warn('Tarot PDF font warning:', e);
  }

  doc.setFillColor(15, 18, 30);
  doc.rect(0, 0, 210, 42, 'F');
  doc.setFont('LiberationSans', 'bold');
  doc.setFontSize(10);
  doc.setTextColor(212, 175, 55);
  doc.text('7LAYERS KADIM BILGILER AKADEMISI • HERMETIK ARKANA RAPORU', 15, 14);
  doc.setFontSize(17);
  doc.setTextColor(255, 255, 255);
  doc.text('Tarot Dogum & Yasam Arkanasi Analizi', 15, 24);
  doc.setFont('LiberationSans', 'normal');
  doc.setFontSize(10);
  doc.setTextColor(226, 232, 240);
  doc.text(sanitize(`${data.personalInfo.fullName} • Dogum: ${data.personalInfo.birthDate} • Yil: ${data.personalInfo.targetYear}`), 15, 34);

  let y = 52;
  const writeLines = (txt: string, x = 15, w = 180, lh = 5.4) => {
    const lines = doc.splitTextToSize(sanitize(txt), w);
    for (const ln of lines) {
      if (y > 272) { doc.addPage(); y = 22; }
      doc.text(ln, x, y);
      y += lh;
    }
  };

  const renderCardSection = (heading: string, card: MajorArcanaCard | null) => {
    if (!card) return;
    if (y > 238) { doc.addPage(); y = 22; }
    doc.setFillColor(248, 246, 238);
    doc.roundedRect(15, y - 4, 180, 10, 2, 2, 'F');
    doc.setFont('LiberationSans', 'bold');
    doc.setFontSize(11);
    doc.setTextColor(146, 108, 21);
    doc.text(sanitize(`${heading}: ${card.roman} - ${card.name}`), 18, y + 2.5);
    y += 11;

    doc.setFont('LiberationSans', 'normal');
    doc.setFontSize(9.2);
    doc.setTextColor(71, 85, 105);
    writeLines(`${card.subtitle} | ${card.treeOfLifePath} | ${card.astroCorrespondence}`);
    doc.setTextColor(15, 23, 42);
    writeLines(`Oz Anlam: ${card.essence}`);
    doc.setTextColor(6, 95, 70);
    writeLines(`Isik Hediyesi: ${card.lightGift}`);
    doc.setTextColor(159, 18, 57);
    writeLines(`Golge Sinavi: ${card.shadowTrap}`);
    doc.setTextColor(30, 41, 59);
    writeLines(`Uygulama Pratigi: ${card.spiritualPractice}`);
    y += 4;
  };

  renderCardSection('1. Dogum & Kisilik Arkanasi', data.personalityArcana);
  renderCardSection('2. Oz Ruh Arkanasi', data.soulArcana);
  renderCardSection('3. Golge & Karmik Esik Arkanasi', data.shadowArcana);
  renderCardSection('4. Isim Ifade Arkanasi', data.nameArcana);
  renderCardSection(`5. ${data.personalInfo.targetYear} Yillik Donusum Arkanasi`, data.annualArcana);

  if (data.trinitySynthesis) {
    if (y > 245) { doc.addPage(); y = 22; }
    doc.setFont('LiberationSans', 'bold');
    doc.setFontSize(11);
    doc.setTextColor(15, 23, 42);
    doc.text('Hayat Agaci Patika Sentezi & Yol Haritasi', 15, y);
    y += 6;
    doc.setFont('LiberationSans', 'normal');
    doc.setFontSize(9.4);
    doc.setTextColor(30, 41, 59);
    writeLines(data.trinitySynthesis);
    y += 2;
    for (const g of data.actionGuidance) {
      writeLines(`+ ${g}`);
    }
  }

  doc.save(`7layers-tarot-arkana-${data.personalInfo.fullName.toLowerCase().replace(/\s+/g, '-')}.pdf`);
}

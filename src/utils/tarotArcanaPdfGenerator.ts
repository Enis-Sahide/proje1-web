import jsPDF from 'jspdf';
import type {
  TarotArcanaAnalysisResult,
  MajorArcanaCard,
} from '@/features/astrology/engine/TarotArcanaEngine';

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
    .replace(/[✦•✓✗⇄→]/g, '-')
    .replace(/−/g, '-')
    .replace(/\*\*/g, '')
    .replace(/\(\s*-\s*/g, '(')
    .replace(/\(\s*\)/g, '')
    .replace(/\(\s+/g, '(')
    .replace(/\s+\)/g, ')')
    .replace(/[ \t]{2,}/g, ' ')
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
  doc.text('7LAYERS KADİM BİLGİLER AKADEMİSİ - HERMETİK 22 ARKANA RAPORU', 15, 14);
  doc.setFontSize(17);
  doc.setTextColor(255, 255, 255);
  doc.text('Tarot Doğum & Yaşam Arkanası Analizi', 15, 24);
  doc.setFont('LiberationSans', 'normal');
  doc.setFontSize(10);
  doc.setTextColor(226, 232, 240);
  doc.text(
    sanitize(`${data.personalInfo.fullName} - Doğum: ${data.personalInfo.birthDate} - Odak Yılı: ${data.personalInfo.targetYear}`),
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

  const renderCardSection = (heading: string, card: MajorArcanaCard | null) => {
    if (!card) return;
    if (y > 232) {
      doc.addPage();
      y = 22;
    }
    doc.setFillColor(248, 246, 238);
    doc.roundedRect(15, y - 4, 180, 10, 2, 2, 'F');
    doc.setFont('LiberationSans', 'bold');
    doc.setFontSize(10.8);
    doc.setTextColor(146, 108, 21);
    const effectiveHeading = card.slotBadgeLabel || heading;
    doc.text(sanitize(`${effectiveHeading}: ${card.roman} - ${card.name}`), 18, y + 2.5);
    y += 11;

    doc.setFont('LiberationSans', 'normal');
    doc.setFontSize(9.0);
    doc.setTextColor(71, 85, 105);
    writeLines(
      `${card.calculationNote ? `${card.calculationNote} | ` : ''}${card.treeOfLifePath} | Astroloji: ${card.astroCorrespondence}`
    );

    doc.setTextColor(15, 23, 42);
    writeLines(card.positionSummary || card.essence);

    const pTitle = card.primaryBoxTitle || 'Işık & Üstatlık Hediyesi';
    const pText = card.primaryBoxText || card.lightGift;
    doc.setTextColor(card.primaryBoxTone === 'rose' ? 159 : 6, card.primaryBoxTone === 'rose' ? 18 : 95, card.primaryBoxTone === 'rose' ? 57 : 70);
    writeLines(`${pTitle}: ${pText}`);

    const sTitle = card.secondaryBoxTitle || 'Gölge & Eşik Sınavı';
    const sText = card.secondaryBoxText || card.shadowTrap;
    if (sText) {
      doc.setTextColor(card.secondaryBoxTone === 'emerald' ? 6 : 146, card.secondaryBoxTone === 'emerald' ? 95 : 64, card.secondaryBoxTone === 'emerald' ? 70 : 14);
      writeLines(`${sTitle}: ${sText}`);
    }

    const prTitle = card.practiceTitle || 'Uygulama Anahtarı';
    const prText = card.practiceText || card.spiritualPractice;
    if (prText) {
      doc.setTextColor(30, 41, 59);
      writeLines(`${prTitle}: ${prText}`);
    }
    y += 3.5;
  };

  renderCardSection('1. Doğum & Dış Kişilik Arkanası', data.personalityArcana);
  renderCardSection('2. Öz Ruh (Kök) Arkanası', data.soulArcana);
  renderCardSection('3. Gizli Faktör & Gölge Öğretmen Arkanası', data.shadowArcana);
  renderCardSection('4. İsim İfade Arkanası', data.nameArcana);
  renderCardSection(`5. ${data.personalInfo.targetYear} Yıllık Dönüşüm Arkanası`, data.annualArcana);

  if (data.annualTimeline && data.annualTimeline.length > 1) {
    if (y > 235) {
      doc.addPage();
      y = 22;
    }
    doc.setFillColor(244, 247, 252);
    doc.roundedRect(15, y - 4, 180, 9.5, 2, 2, 'F');
    doc.setFont('LiberationSans', 'bold');
    doc.setFontSize(10.5);
    doc.setTextColor(15, 23, 42);
    doc.text('6 Yıllık Kişisel Dönüşüm Arkanası Takviminiz', 18, y + 2.2);
    y += 10;
    doc.setFont('LiberationSans', 'normal');
    doc.setFontSize(9.0);
    doc.setTextColor(30, 41, 59);
    for (const item of data.annualTimeline) {
      writeLines(
        `${item.year} Yılı: ${item.arcana.roman} - ${item.arcana.name} (${item.arcana.subtitle})`
      );
    }
    y += 3;
  }

  if (data.trinitySynthesis) {
    if (y > 238) {
      doc.addPage();
      y = 22;
    }
    doc.setFillColor(254, 249, 235);
    doc.roundedRect(15, y - 4, 180, 9.5, 2, 2, 'F');
    doc.setFont('LiberationSans', 'bold');
    doc.setFontSize(10.6);
    doc.setTextColor(146, 108, 21);
    doc.text('Hayat Ağacı Patika Sentezi & 4 Adımlı Yol Haritası', 18, y + 2.2);
    y += 10;
    doc.setFont('LiberationSans', 'normal');
    doc.setFontSize(9.2);
    doc.setTextColor(30, 41, 59);
    writeLines(data.trinitySynthesis);
    y += 2;
    for (const g of data.actionGuidance) {
      writeLines(`+ ${g}`);
    }
  }

  doc.save(`7layers-tarot-arkana-${data.personalInfo.fullName.toLowerCase().replace(/\s+/g, '-')}.pdf`);
}

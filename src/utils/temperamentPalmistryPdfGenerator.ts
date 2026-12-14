import jsPDF from 'jspdf';
import type { TemperamentPalmistryResult } from '@/features/astrology/engine/TemperamentPalmistryEngine';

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
    .replace(/\*\*/g, '')
    .replace(/[✦•〰⚚♡↑♃♄☉☿♀☽♂]/g, '-')
    .trim();

export async function downloadTemperamentPalmistryPDF(data: TemperamentPalmistryResult) {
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
    console.warn('Temperament PDF font warning:', e);
  }

  doc.setFillColor(15, 18, 30);
  doc.rect(0, 0, 210, 42, 'F');
  doc.setFont('LiberationSans', 'bold');
  doc.setFontSize(10);
  doc.setTextColor(212, 175, 55);
  doc.text('7LAYERS KADIM BILGILER AKADEMISI • ILM-I KIYAFET & KEF RAPORU', 15, 14);
  doc.setFontSize(17);
  doc.setTextColor(255, 255, 255);
  doc.text('Beden Mizaci & Kadim El Analizi', 15, 24);
  doc.setFont('LiberationSans', 'normal');
  doc.setFontSize(10);
  doc.setTextColor(226, 232, 240);
  doc.text(
    sanitize(
      `${data.personalInfo.fullName}${data.personalInfo.birthDate ? ` • ${data.personalInfo.birthDate}` : ''}${
        data.personalInfo.cityName ? ` (${data.personalInfo.cityName})` : ''
      }`
    ),
    15,
    34
  );

  let y = 52;
  const writeLines = (txt: string, x = 15, w = 180, lh = 5.4) => {
    const lines = doc.splitTextToSize(sanitize(txt), w);
    for (const ln of lines) {
      if (y > 272) {
        doc.addPage();
        y = 22;
      }
      doc.text(ln, x, y);
      y += lh;
    }
  };

  const section = (title: string) => {
    if (y > 255) {
      doc.addPage();
      y = 22;
    }
    doc.setFillColor(246, 243, 232);
    doc.rect(14, y - 5, 182, 8.5, 'F');
    doc.setFont('LiberationSans', 'bold');
    doc.setFontSize(11);
    doc.setTextColor(145, 108, 18);
    doc.text(sanitize(title), 17, y + 0.8);
    y += 9;
    doc.setFont('LiberationSans', 'normal');
    doc.setFontSize(10);
    doc.setTextColor(30, 35, 45);
  };

  section(`1. Ana Beden Mizaciniz: ${data.primaryTemperament.title}`);
  writeLines(
    `Dort Hilt Dagilimi: Demevi %${data.scores.demevi} | Safravi %${data.scores.safravi} | Balgami %${data.scores.balgami} | Sevdavi %${data.scores.sevdavi}`
  );
  writeLines(`Klasik Tanim: ${data.primaryTemperament.ottomanTitle} (${data.primaryTemperament.qualities})`);
  writeLines(`Ayurveda Karsiligi: ${data.primaryTemperament.ayurvedaDosha}`);
  y += 2;
  writeLines(data.primaryTemperament.summary);
  if (data.primaryTemperament.physicalSigns) {
    y += 2;
    writeLines(`Fiziksel Gostergeler: ${data.primaryTemperament.physicalSigns}`);
  }
  if (data.primaryTemperament.psychologicalStrengths) {
    writeLines(`Fitrattaki Guclu Yonler: ${data.primaryTemperament.psychologicalStrengths}`);
  }
  if (data.primaryTemperament.imbalanceShadow) {
    writeLines(`Dengesizlik / Golge Uyari: ${data.primaryTemperament.imbalanceShadow}`);
  }
  y += 3;

  if (data.secondaryTemperament) {
    section(`2. Yardimci Mizac Terkibi: ${data.secondaryTemperament.title}`);
    writeLines(data.secondaryTemperament.blendSynthesis);
    y += 3;
  }

  if (data.palmReading) {
    section(`3. Ilm-i Kef: El Formu & Gezegen Tepeleri`);
    writeLines(`${data.palmReading.handShape.title} (${data.palmReading.handShape.classicName})`);
    writeLines(`Yapisal Ozellik: ${data.palmReading.handShape.morphology}`);
    writeLines(`Fitrattaki Huner: ${data.palmReading.handShape.gift}`);
    writeLines(`Tekamul Dersi: ${data.palmReading.handShape.lesson}`);
    y += 2;
    writeLines(
      `Baskin Gezegen Tepesi: ${data.palmReading.dominantMount.title} (${data.palmReading.dominantMount.arabicClassicName}) — ${data.palmReading.dominantMount.balancedTrait}`
    );
    if (data.palmReading.secondaryMount) {
      writeLines(
        `Destekleyici Tepe: ${data.palmReading.secondaryMount.title} — ${data.palmReading.secondaryMount.summary}`
      );
    }
    y += 2;
    writeLines(data.palmReading.linesSynthesis.lifeLineInterpretation);
    writeLines(data.palmReading.linesSynthesis.headLineInterpretation);
    writeLines(data.palmReading.linesSynthesis.heartLineInterpretation);
    y += 3;
  }

  if (data.primaryTemperament.nutritionAndHerbs) {
    section('4. Ibn Sina Beslenme, Sifali Bitki & Pranayama Recetesi');
    writeLines(`Beslenme & Bitkisel Denge: ${data.primaryTemperament.nutritionAndHerbs}`);
    if (data.primaryTemperament.breathAndSpiritualPractice) {
      y += 1.5;
      writeLines(`Nefes & Tefekkur Uygulamasi: ${data.primaryTemperament.breathAndSpiritualPractice}`);
    }
    y += 3;
  }

  if (data.natalCrossCheck) {
    section('5. Goksel Dogum Haritasi & Fiziksel Beden Capraz Uyumu');
    writeLines(data.natalCrossCheck.harmonyVerdict);
    y += 1.5;
    writeLines(data.natalCrossCheck.integrationAdvice);
  }

  const safeName = (data.personalInfo.fullName || '7Layers').replace(/\s+/g, '_');
  doc.save(`7Layers_Beden_Mizaci_El_Analizi_${safeName}.pdf`);
}

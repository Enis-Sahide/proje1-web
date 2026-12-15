export interface RuneQuestion {
  id: string;
  question: string;
  options: string[];
  correctAnswerIndex: number;
  explanation: string;
}

export interface RuneQuiz {
  id: string;
  title: string;
  description: string;
  questions: RuneQuestion[];
}

/**
 * Legacy training quiz questions have been purged.
 * Brand-new 7Layers authentic Rune exams will be authored after the new Rune curriculum is written.
 */
export const runeQuizzes: Record<string, RuneQuiz> = {
  rune1: {
    id: 'rune1',
    title: '1. Derece: Elder Futhark Kozmolojisi Sınavı (Yenileniyor)',
    description: '7Layers özgün Elder Futhark ders müfredatı tamamlandığında yeni sınav soruları aktif edilecektir.',
    questions: [],
  },
  rune2: {
    id: 'rune2',
    title: '2. Derece: Ortak-Gövde Bindrune & Ligatür Sınavı (Yenileniyor)',
    description: '7Layers özgün Bindrune ligatür müfredatı tamamlandığında yeni sınav soruları aktif edilecektir.',
    questions: [],
  },
  runeFinal: {
    id: 'runeFinal',
    title: '3. Derece: Üstat Rune & Galdrastafir Sınavı (Yenileniyor)',
    description: '7Layers Üstat Rune müfredatı tamamlandığında yeni sınav soruları aktif edilecektir.',
    questions: [],
  },
};

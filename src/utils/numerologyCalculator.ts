export const reduceToSingleDigit = (num: number): number => {
  let sum = num;
  // Reduce until it's 1-9. Astroseek mostly reduces master numbers for the main text too,
  // but we can keep 11, 22, 33 if we want. Let's just follow standard 1-9 reduction for the Astroseek style
  // unless it matches exactly 11, 22, 33.
  while (sum > 9 && sum !== 11 && sum !== 22 && sum !== 33) {
    sum = sum.toString().split('').reduce((a, b) => a + parseInt(b), 0);
  }
  return sum;
};

// Also sometimes we need absolute single digit (like personal year)
export const absoluteSingleDigit = (num: number): number => {
  let sum = num;
  while (sum > 9) {
    sum = sum.toString().split('').reduce((a, b) => a + parseInt(b), 0);
  }
  return sum;
};

const isMasterNum = (num: number): boolean => num === 11 || num === 22 || num === 33;

const buildReductionChain = (initialSum: number, keepMaster: boolean): string => {
  let curr = initialSum;
  const parts: string[] = [String(curr)];
  while (curr > 9 && !(keepMaster && isMasterNum(curr))) {
    const digits = curr.toString().split('');
    const next = digits.reduce((a, b) => a + parseInt(b, 10), 0);
    parts.push(digits.join(' + '));
    parts.push(String(next));
    curr = next;
  }
  const chain = parts.join(' = ');
  return keepMaster && isMasterNum(curr) ? `${chain} (Üstat Sayısı)` : chain;
};

export const calculateLifePath = (dateStr: string) => {
  // dateStr format: YYYY-MM-DD
  const parts = dateStr.split('-');
  const year = parseInt(parts[0], 10);
  const month = parseInt(parts[1], 10);
  const day = parseInt(parts[2], 10);

  const sum = year.toString().split('').reduce((a, b) => a + parseInt(b, 10), 0) +
              month.toString().split('').reduce((a, b) => a + parseInt(b, 10), 0) +
              day.toString().split('').reduce((a, b) => a + parseInt(b, 10), 0);

  const reduced = reduceToSingleDigit(sum);
  return {
    rawSum: sum,
    number: reduced,
    lifePathRaw: `${sum}/${reduced}`,
    calculationString: `${day}.${month}.${year} = ${day.toString().split('').join(' + ')} + ${month.toString().split('').join(' + ')} + ${year.toString().split('').join(' + ')} = ${buildReductionChain(sum, true)}`
  };
};

export const calculatePersonalYear = (dateStr: string, currentYear: number = new Date().getFullYear()) => {
  const parts = dateStr.split('-');
  const month = parseInt(parts[1], 10);
  const day = parseInt(parts[2], 10);

  const sum = currentYear.toString().split('').reduce((a, b) => a + parseInt(b, 10), 0) +
              month.toString().split('').reduce((a, b) => a + parseInt(b, 10), 0) +
              day.toString().split('').reduce((a, b) => a + parseInt(b, 10), 0);

  return {
    number: absoluteSingleDigit(sum),
    calculationString: `${day}.${month}.${currentYear} = ${day.toString().split('').join(' + ')} + ${month.toString().split('').join(' + ')} + ${currentYear.toString().split('').join(' + ')} = ${buildReductionChain(sum, false)}`
  };
};

export const calculateArrows = (dateStr: string) => {
  const digits = dateStr.replace(/\D/g, '').split('').map(d => parseInt(d, 10)).filter(d => !isNaN(d) && d !== 0);
  const hasDigit = (d: number) => digits.includes(d);
  const arrowKeys = [];
  const emptyArrowKeys = [];

  if (hasDigit(1) && hasDigit(5) && hasDigit(9)) arrowKeys.push("1-5-9");
  if (hasDigit(3) && hasDigit(5) && hasDigit(7)) arrowKeys.push("3-5-7");
  if (hasDigit(1) && hasDigit(2) && hasDigit(3)) arrowKeys.push("1-2-3");
  if (hasDigit(4) && hasDigit(5) && hasDigit(6)) arrowKeys.push("4-5-6");
  if (hasDigit(7) && hasDigit(8) && hasDigit(9)) arrowKeys.push("7-8-9");
  if (hasDigit(1) && hasDigit(4) && hasDigit(7)) arrowKeys.push("1-4-7");
  if (hasDigit(2) && hasDigit(5) && hasDigit(8)) arrowKeys.push("2-5-8");
  if (hasDigit(3) && hasDigit(6) && hasDigit(9)) arrowKeys.push("3-6-9");

  if (!hasDigit(1) && !hasDigit(5) && !hasDigit(9)) emptyArrowKeys.push("1-5-9");
  if (!hasDigit(3) && !hasDigit(5) && !hasDigit(7)) emptyArrowKeys.push("3-5-7");
  if (!hasDigit(1) && !hasDigit(2) && !hasDigit(3)) emptyArrowKeys.push("1-2-3");
  if (!hasDigit(4) && !hasDigit(5) && !hasDigit(6)) emptyArrowKeys.push("4-5-6");
  if (!hasDigit(7) && !hasDigit(8) && !hasDigit(9)) emptyArrowKeys.push("7-8-9");
  if (!hasDigit(1) && !hasDigit(4) && !hasDigit(7)) emptyArrowKeys.push("1-4-7");
  if (!hasDigit(2) && !hasDigit(5) && !hasDigit(8)) emptyArrowKeys.push("2-5-8");
  if (!hasDigit(3) && !hasDigit(6) && !hasDigit(9)) emptyArrowKeys.push("3-6-9");

  // Format the date string for arrow visual: e.g. 17.3.1995 -> 1 7 . 3 . 1 9 9 5
  const parts = dateStr.split('-');
  const visualString = `${parseInt(parts[2]).toString().split('').join(' ')} . ${parseInt(parts[1]).toString().split('').join(' ')} . ${parts[0].split('').join(' ')}`;

  return {
    arrowKeys,
    emptyArrowKeys,
    visualString
  };
};

export const getBirthdayNumber = (dateStr: string) => {
  const parts = dateStr.split('-');
  return parseInt(parts[2]);
};

const LETTER_VALUES: Record<string, number> = {
  A: 1, J: 1, S: 1, Ş: 1,
  B: 2, K: 2, T: 2,
  C: 3, Ç: 3, L: 3, U: 3, Ü: 3,
  D: 4, M: 4, V: 4,
  E: 5, N: 5, W: 5,
  F: 6, O: 6, Ö: 6, X: 6,
  G: 7, Ğ: 7, P: 7, Y: 7,
  H: 8, Q: 8, Z: 8,
  I: 9, İ: 9, R: 9
};

const VOWELS = ['A', 'E', 'I', 'İ', 'O', 'Ö', 'U', 'Ü'];

const isMaster = (num: number) => num === 11 || num === 22 || num === 33;

const reduceNumber = (num: number): number => {
  if (isMaster(num)) return num;
  let sum = num;
  while (sum > 9 && !isMaster(sum)) {
    sum = sum.toString().split('').reduce((a, b) => a + parseInt(b), 0);
  }
  return sum;
};

export function splitGivenAndSurname(
  fullNameOrGiven: string,
  explicitSurname?: string
): { givenNames: string; surname: string; fullCombined: string } {
  const cleanGivenInput = (fullNameOrGiven || '').trim().replace(/\s+/g, ' ');
  const cleanExplicitSurname = (explicitSurname || '').trim().replace(/\s+/g, ' ');

  if (cleanExplicitSurname) {
    const combined = [cleanGivenInput, cleanExplicitSurname].filter(Boolean).join(' ');
    return {
      givenNames: cleanGivenInput,
      surname: cleanExplicitSurname,
      fullCombined: combined
    };
  }

  const parts = cleanGivenInput.split(' ').filter(Boolean);
  if (parts.length <= 1) {
    return {
      givenNames: cleanGivenInput,
      surname: '',
      fullCombined: cleanGivenInput
    };
  }

  const surname = parts[parts.length - 1];
  const givenNames = parts.slice(0, -1).join(' ');
  return {
    givenNames,
    surname,
    fullCombined: `${givenNames} ${surname}`
  };
}

function computeWordReducedMetrics(words: string[]) {
  let rawAllSum = 0;
  let rawVowelSum = 0;
  let rawConsonantSum = 0;

  let wordReducedDestinySum = 0;
  let wordReducedSoulSum = 0;
  let wordReducedPersonaSum = 0;

  const wordBreakdown: Array<{ word: string; rawSum: number; reduced: number }> = [];

  for (const rawWord of words) {
    const cleanWord = rawWord.toLocaleUpperCase('tr-TR').replace(/[^A-ZÇĞİÖŞÜ]/g, '');
    if (!cleanWord) continue;

    let wAll = 0;
    let wVowel = 0;
    let wCons = 0;

    for (const ch of cleanWord) {
      const val = LETTER_VALUES[ch] || 0;
      if (!val) continue;
      wAll += val;
      if (VOWELS.includes(ch)) {
        wVowel += val;
      } else {
        wCons += val;
      }
    }

    rawAllSum += wAll;
    rawVowelSum += wVowel;
    rawConsonantSum += wCons;

    const wReduced = wAll > 0 ? reduceNumber(wAll) : 0;
    if (wAll > 0) {
      wordReducedDestinySum += wReduced;
      wordBreakdown.push({ word: cleanWord, rawSum: wAll, reduced: wReduced });
    }
    if (wVowel > 0) wordReducedSoulSum += reduceNumber(wVowel);
    if (wCons > 0) wordReducedPersonaSum += reduceNumber(wCons);
  }

  const useWordMethod = wordBreakdown.length > 1;
  const effectiveDestinyUnreduced = useWordMethod ? wordReducedDestinySum : rawAllSum;
  const effectiveSoulUnreduced = useWordMethod ? wordReducedSoulSum : rawVowelSum;
  const effectivePersonaUnreduced = useWordMethod ? wordReducedPersonaSum : rawConsonantSum;

  return {
    rawAllSum,
    rawVowelSum,
    rawConsonantSum,
    wordReducedDestinySum,
    wordReducedSoulSum,
    wordReducedPersonaSum,
    effectiveDestinyUnreduced,
    effectiveSoulUnreduced,
    effectivePersonaUnreduced,
    wordBreakdown,
    destiny: effectiveDestinyUnreduced > 0 ? reduceNumber(effectiveDestinyUnreduced) : 1,
    soulUrge: effectiveSoulUnreduced > 0 ? reduceNumber(effectiveSoulUnreduced) : 1,
    personality: effectivePersonaUnreduced > 0 ? reduceNumber(effectivePersonaUnreduced) : 1
  };
}

export function checkKarmicDebtNumber(unreduced: number): string | null {
  let curr = Math.abs(unreduced);
  while (curr > 9) {
    if (curr === 13) return '13/4';
    if (curr === 14) return '14/5';
    if (curr === 16) return '16/7';
    if (curr === 19) return '19/1';
    curr = curr
      .toString()
      .split('')
      .reduce((a, b) => a + (parseInt(b, 10) || 0), 0);
  }
  return null;
}

export const calculateNameAnalysis = (
  name: string,
  lifePathNum?: number,
  explicitSurname?: string
) => {
  const { givenNames, surname, fullCombined } = splitGivenAndSurname(name, explicitSurname);
  const givenWords = givenNames.split(/[\s-]+/).filter(Boolean);
  const surnameWords = surname.split(/[\s-]+/).filter(Boolean);
  const allWords = [...givenWords, ...surnameWords];

  const matrix = [0, 0, 0, 0, 0, 0, 0, 0, 0];
  const upperCombined = fullCombined.toLocaleUpperCase('tr-TR').replace(/[^A-ZÇĞİÖŞÜ]/g, '');
  for (const ch of upperCombined) {
    const val = LETTER_VALUES[ch];
    if (val) {
      matrix[val - 1]++;
    }
  }

  const fullMetrics = computeWordReducedMetrics(allWords);
  const givenMetrics = givenWords.length > 0 ? computeWordReducedMetrics(givenWords) : null;
  const surnameMetrics = surnameWords.length > 0 ? computeWordReducedMetrics(surnameWords) : null;

  // Klasik Pisagor Olgunluk / Varoluş Amacı Formülü: Yaşam Yolu + İsim Kader Sayısı
  const purpose =
    lifePathNum !== undefined
      ? reduceNumber(absoluteSingleDigit(lifePathNum) + absoluteSingleDigit(fullMetrics.destiny))
      : reduceNumber(fullMetrics.destiny + fullMetrics.soulUrge);

  const missing: number[] = [];
  matrix.forEach((count, idx) => {
    if (count === 0) missing.push(idx + 1);
  });
  const challenges = missing.length > 0 ? missing.join('-') : 'Yok';

  const nameKarmicDebts: string[] = [];
  for (const candidate of [
    fullMetrics.effectiveDestinyUnreduced,
    fullMetrics.effectiveSoulUnreduced,
    fullMetrics.effectivePersonaUnreduced
  ]) {
    const kd = checkKarmicDebtNumber(candidate);
    if (kd && !nameKarmicDebts.includes(kd)) {
      nameKarmicDebts.push(kd);
    }
  }

  return {
    givenNames,
    surname,
    fullCombined,
    rawAllSum: fullMetrics.rawAllSum,
    givenRawSum: givenMetrics ? givenMetrics.rawAllSum : 0,
    surnameRawSum: surnameMetrics ? surnameMetrics.rawAllSum : 0,
    givenWordsBreakdown: givenMetrics ? givenMetrics.wordBreakdown : [],
    surnameWordsBreakdown: surnameMetrics ? surnameMetrics.wordBreakdown : [],
    destinySum: fullMetrics.effectiveDestinyUnreduced,
    soulUrgeSum: fullMetrics.effectiveSoulUnreduced,
    personalitySum: fullMetrics.effectivePersonaUnreduced,
    destiny: fullMetrics.destiny,
    soulUrge: fullMetrics.soulUrge,
    personality: fullMetrics.personality,
    givenNamesDestiny: givenMetrics ? givenMetrics.destiny : fullMetrics.destiny,
    surnameHeritage: surnameMetrics ? surnameMetrics.destiny : null,
    nameKarmicDebts,
    purpose,
    challenges,
    chakraMatrix: matrix
  };
};

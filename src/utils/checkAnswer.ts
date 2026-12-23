const CYRILLIC_LOOKALIKES: Record<string, string> = {
  а: 'a',
  о: 'o',
  с: 'c',
  е: 'e',
  р: 'p',
  х: 'x',
};

const SUPERSCRIPTS = '⁰¹²³⁴⁵⁶⁷⁸⁹';

/**
 * Normalizes student input and canonical answers using the exact rules
 * from the original study script:
 * - Converts Unicode superscript digits to ^digits (e.g. 3⁵ -> 3^5)
 * - NFKC normalizes and lowercases
 * - Unifies minus/en-dash characters
 * - Strips whitespace, multiplication dots/symbols, and quotes
 * - Strips trailing sentence punctuation
 * - Maps Cyrillic lookalike letters (а, о, с, е, р, х) to Latin
 */
export function normalizeAnswer(value: string): string {
  return value
    .replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹]+/g, (match) => {
      const digits = [...match].map((ch) => SUPERSCRIPTS.indexOf(ch)).join('');
      return '^' + digits;
    })
    .normalize('NFKC')
    .toLowerCase()
    .replace(/[−–]/g, '-')
    .replace(/[\s·*×«»"'’]/g, '')
    .replace(/[.!?]+$/g, '')
    .replace(/[аосерх]/g, (ch) => CYRILLIC_LOOKALIKES[ch] ?? ch);
}

/**
 * Checks whether a user's answer matches the expected answer.
 * Also accepts bare numeric answers when the canonical answer has units/symbols
 * (e.g. "30" matches "30%", "68000" matches "68000₮", "5" matches "5 м/с").
 */
export function checkAnswer(userInput: string, expectedAnswer: string): boolean {
  const normalizedUser = normalizeAnswer(userInput);
  if (!normalizedUser) return false;

  const normalizedExpected = normalizeAnswer(expectedAnswer);
  if (normalizedUser === normalizedExpected) return true;

  // Accept bare number when answer includes trailing space, %, or ₮
  const numMatch = expectedAnswer.match(/^([\d.,]+)[ %₮]/);
  if (numMatch) {
    const normalizedNum = normalizeAnswer(numMatch[1]);
    if (normalizedUser === normalizedNum) return true;
    // Allow dot/comma interchangeability for decimal numbers (e.g. 0.25 vs 0,25)
    if (normalizedUser.replace(',', '.') === normalizedNum.replace(',', '.')) {
      return true;
    }
  }

  // Allow dot/comma interchangeability on exact decimal answers
  if (
    /^[-+]?[\d.,]+$/.test(normalizedExpected) &&
    /^[-+]?[\d.,]+$/.test(normalizedUser) &&
    normalizedUser.replace(',', '.') === normalizedExpected.replace(',', '.')
  ) {
    return true;
  }

  return false;
}

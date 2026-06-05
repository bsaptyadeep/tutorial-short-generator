/** Splits caption copy into animated word tokens (keeps punctuation attached). */
export function splitCaptionWords(text: string): string[] {
  const trimmed = text.trim();
  if (!trimmed) return [];

  return trimmed.split(/(\s+)/).filter((part) => part.trim().length > 0);
}

export function isEmphasisWord(word: string, pattern?: RegExp): boolean {
  if (pattern?.test(word)) return true;
  return /\d/.test(word) || /^[#@]/.test(word);
}

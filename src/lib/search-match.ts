/** Lower case without accents, so "resume" finds "Résumé". */
const plain = (text: string) =>
  text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "");

const toWords = (text: string) => plain(text).split(/[^a-z0-9+#]+/).filter(Boolean);

/** How well one search word matches some text. 0 is no match. */
function matchWord(word: string, words: string[]): number {
  if (words.includes(word)) return 4;
  if (words.some((other) => other.startsWith(word))) return 3;
  // Longer words can also match inside one: "script" finds "TypeScript".
  if (word.length >= 4 && words.some((other) => other.includes(word))) return 1;
  return 0;
}

/**
 * Scores a search result. 0 means it doesn't match. Every word you type has
 * to be found, and matches in the title count most. Letters scattered across
 * the text don't count, because they made almost everything match.
 */
export function matchScore(query: string, title: string, details: string): number {
  const search = toWords(query);
  if (search.length === 0) return 0;
  const titleWords = toWords(title);
  const detailWords = toWords(details);
  // The first letters of the title, so "cwv" finds "Core Web Vitals".
  const initials = titleWords.map((word) => word[0]).join("");

  let total = 0;
  for (const word of search) {
    const inTitle = matchWord(word, titleWords) || (word.length >= 3 && initials.includes(word) ? 2 : 0);
    const score = inTitle * 10 || matchWord(word, detailWords);
    if (score === 0) return 0;
    total += score;
  }
  return total;
}

/**
 * Text matching for the public search. A guest who types "midon" instead of
 * "Midoun" should still find the stays, so the search compares cleaned words
 * and allows one small spelling mistake on longer words.
 */

/** Lower case, no accents or punctuation, single spaces. */
export function normalizeSearch(value: string): string {
  return (value || "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, " ")
    .trim()
    .replace(/\s+/g, " ");
}

/**
 * Number of single-letter changes needed to turn one word into the other. A
 * swapped pair of letters counts as one change, because "mdioun" for "midoun"
 * is a very common typing mistake.
 */
export function editDistance(a: string, b: string): number {
  if (a === b) return 0;
  if (a.length === 0) return b.length;
  if (b.length === 0) return a.length;

  const rows: number[][] = [];
  for (let i = 0; i <= a.length; i += 1) {
    rows.push(Array.from({ length: b.length + 1 }, (_, j) => (i === 0 ? j : 0)));
    rows[i][0] = i;
  }

  for (let i = 1; i <= a.length; i += 1) {
    for (let j = 1; j <= b.length; j += 1) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      let value = Math.min(
        rows[i - 1][j] + 1,
        rows[i][j - 1] + 1,
        rows[i - 1][j - 1] + cost
      );
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) {
        value = Math.min(value, rows[i - 2][j - 2] + 1);
      }
      rows[i][j] = value;
    }
  }
  return rows[a.length][b.length];
}

/** How many mistakes we forgive: one for short words, two for long ones. */
function allowedMistakes(token: string): number {
  if (token.length <= 3) return 0;
  if (token.length <= 6) return 1;
  return 2;
}

function wordMatches(word: string, token: string): boolean {
  if (word === token) return true;
  // The guest is still typing: "houm" finds "Houmt".
  if (token.length >= 2 && word.startsWith(token)) return true;

  const allowed = allowedMistakes(token);
  if (allowed === 0) return false;
  if (Math.abs(word.length - token.length) > allowed) return false;
  return editDistance(word, token) <= allowed;
}

/**
 * True when the text fits the query. Every word the guest typed must match a
 * word in the text, so extra words narrow the result instead of widening it.
 */
export function matchesText(text: string, query: string): boolean {
  const tokens = normalizeSearch(query).split(" ").filter(Boolean);
  if (tokens.length === 0) return true;

  const words = normalizeSearch(text).split(" ").filter(Boolean);
  if (words.length === 0) return false;

  return tokens.every((token) => words.some((word) => wordMatches(word, token)));
}

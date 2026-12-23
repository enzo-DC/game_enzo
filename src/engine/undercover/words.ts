/** Entier au hasard entre 0 inclus et `max` exclu. Fourni par l'appelant. */
export type Rng = (max: number) => number;

export type WordPair = { id: string; words: readonly [string, string] };
export type DealtWords = { id: string; civil: string; undercover: string };

export const MAX_WORD_LENGTH = 30;
export type PairProblem = "empty" | "long" | "same" | "duplicate";

const ARTICLES = /^(le|la|les|l|un|une|des|du|de|d) /;

/** Forme de comparaison : sans majuscule, accent, article, ponctuation ni pluriel simple. */
export function normalizeWord(raw: string): string {
  let text = raw
    .toLocaleLowerCase("fr")
    .replace(/œ/g, "oe")
    .replace(/æ/g, "ae")
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .trim();
  while (ARTICLES.test(text)) text = text.replace(ARTICLES, "");
  if (/^(le|la|les|l|un|une|des|du|de|d)$/.test(text)) return "";
  return text
    .split(" ")
    .map((word) => (word.length > 3 ? word.replace(/[sx]$/, "") : word))
    .join(" ");
}

function distance(a: string, b: string): number {
  let row = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const next = [i];
    for (let j = 1; j <= b.length; j++) {
      next[j] = Math.min(row[j] + 1, next[j - 1] + 1, row[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    }
    row = next;
  }
  return row[b.length];
}

const allowedTypos = (length: number) => (length >= 8 ? 2 : length >= 5 ? 1 : 0);

export function isGoodGuess(guess: string, words: Pick<DealtWords, "civil" | "undercover">): boolean {
  const said = normalizeWord(guess);
  const civil = normalizeWord(words.civil);
  if (!said) return false;
  if (said === civil) return true;
  const gap = distance(said, civil);
  // Boisson / Poisson : une « faute » qui mène plutôt à l'autre mot n'en est pas une.
  return gap <= allowedTypos(civil.length) && gap < distance(said, normalizeWord(words.undercover));
}

/** `played` va de la plus ancienne à la plus récente, tous thèmes confondus. */
export function drawPair(pool: readonly WordPair[], played: readonly string[], rng: Rng): { pair: DealtWords; played: string[] } {
  if (pool.length === 0) throw new Error("Aucune paire de mots");
  let past = [...played];
  let choices = pool.filter((p) => !past.includes(p.id));
  if (choices.length === 0) {
    const ids = new Set(pool.map((p) => p.id));
    const last = past.findLast((id) => ids.has(id));
    past = past.filter((id) => !ids.has(id));
    choices = pool.length > 1 ? pool.filter((p) => p.id !== last) : [...pool];
  }
  const { id, words } = choices[rng(choices.length)];
  const swap = rng(2);
  return { pair: { id, civil: words[swap], undercover: words[1 - swap] }, played: [...past, id] };
}

const pairKey = (a: string, b: string) => [normalizeWord(a), normalizeWord(b)].sort().join("|");

export function checkPair(pairs: readonly WordPair[], a: string, b: string, exceptId?: string): PairProblem | null {
  if (!normalizeWord(a) || !normalizeWord(b)) return "empty";
  if (a.trim().length > MAX_WORD_LENGTH || b.trim().length > MAX_WORD_LENGTH) return "long";
  if (normalizeWord(a) === normalizeWord(b)) return "same";
  const key = pairKey(a, b);
  return pairs.some((p) => p.id !== exceptId && pairKey(...(p.words as [string, string])) === key) ? "duplicate" : null;
}

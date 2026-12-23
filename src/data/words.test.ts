import { expect, it } from "vitest";
import { checkPair, isGoodGuess, type WordPair } from "@/engine/undercover/words";
import { themeIds, themePairs } from "./words";

const all = themeIds.flatMap(themePairs);

it("contient 10 thèmes d'au moins 30 paires", () => {
  expect(themeIds).toHaveLength(10);
  for (const id of themeIds) expect(themePairs(id).length, id).toBeGreaterThanOrEqual(30);
});

it("n'a ni doublon, ni mot trop long, ni mots identiques", () => {
  const seen: WordPair[] = [];
  for (const pair of all) {
    expect(checkPair(seen, ...pair.words), pair.id).toBeNull();
    seen.push(pair);
  }
});

it("n'utilise jamais un même mot dans deux paires", () => {
  const words = all.flatMap((p) => p.words);
  expect(words.filter((w, i) => words.indexOf(w) !== i)).toEqual([]);
});

it("ne confond jamais les deux mots quand Mister White devine", () => {
  for (const { words: [a, b], id } of all) {
    expect(isGoodGuess(a, { civil: a, undercover: b }), id).toBe(true);
    expect(isGoodGuess(b, { civil: a, undercover: b }), id).toBe(false);
  }
});

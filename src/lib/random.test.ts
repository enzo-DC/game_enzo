import { describe, expect, it } from "vitest";
import { randomInt, shuffle } from "./random";

describe("randomInt", () => {
  it("reste entre 0 et max exclu et atteint toutes les valeurs", () => {
    const seen = new Set(Array.from({ length: 500 }, () => randomInt(5)));
    expect([...seen].sort()).toEqual([0, 1, 2, 3, 4]);
  });
  it("rejette les tirages qui favoriseraient certaines valeurs", () => {
    const draws = [0xffffffff, 7];
    expect(randomInt(10, () => draws.shift()!)).toBe(7);
    expect(draws).toEqual([]);
  });
  it("refuse un maximum invalide", () => {
    for (const bad of [0, -1, 1.5, NaN]) expect(() => randomInt(bad)).toThrow(RangeError);
  });
});

describe("shuffle", () => {
  it("garde tous les éléments et ne modifie pas la liste", () => {
    const list = [1, 2, 3, 4, 5, 6];
    expect(shuffle(list).sort()).toEqual(list);
    expect(list).toEqual([1, 2, 3, 4, 5, 6]);
  });
  it("donne les 6 ordres de 3 éléments à fréquence proche", () => {
    const counts = new Map<string, number>();
    for (let i = 0; i < 6000; i++) {
      const k = shuffle(["a", "b", "c"]).join("");
      counts.set(k, (counts.get(k) ?? 0) + 1);
    }
    expect(counts.size).toBe(6);
    for (const n of counts.values()) expect(Math.abs(n - 1000)).toBeLessThan(250);
  });
});

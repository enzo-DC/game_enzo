import { describe, expect, it } from "vitest";
import { randomInt } from "@/lib/random";
import { balance, centerCards, compositionProblem, drawComposition, styles, wolvesFor } from "./composition";
import { roleOf, roles } from "./roles";
import type { RoleId } from "./types";

const count = (list: readonly RoleId[], id: RoleId) => list.filter((r) => r === id).length;
const fill = (n: number, ...special: RoleId[]): RoleId[] => [...special, ...Array<RoleId>(n - special.length).fill("villageois")];

describe("fiches de rôle", () => {
  it("sont complètes et sans doublon", () => {
    expect(new Set(roles.map((r) => r.id)).size).toBe(roles.length);
    for (const r of roles) for (const text of [r.name, r.power, r.when, r.tip]) expect(text.length, r.id).toBeGreaterThan(3);
  });
});

describe("composition", () => {
  it("suit le tableau des loups", () => {
    const table = { 6: 1, 7: 2, 11: 2, 12: 3, 16: 3, 17: 4, 21: 4, 22: 5, 24: 5 };
    for (const [n, wolves] of Object.entries(table)) expect(wolvesFor(Number(n)), n).toBe(wolves);
  });

  it("tire toujours une partie valable et équilibrée, dans les 3 styles, de 6 à 24", () => {
    for (let n = 6; n <= 24; n++) for (const style of styles) for (let k = 0; k < 60; k++) {
      const drawn = drawComposition(n, style, randomInt);
      const label = `${n} ${style} ${drawn.join()}`;
      expect(compositionProblem(n, drawn), label).toBeNull();
      expect(balance(drawn).verdict, label).toBe("equilibre");
      expect(drawn.filter((r) => roleOf(r).category === "loups").length, label).toBe(wolvesFor(n));
      expect(count(drawn, "loup-garou"), label).toBeGreaterThan(0);
      expect(count(drawn, "voyante") + count(drawn, "sorciere"), label).toBeGreaterThan(0);
      if (n >= 8 && style !== "chaos") expect(count(drawn, "voyante") + count(drawn, "sorciere"), label).toBe(2);
      if (style !== "chaos") expect(count(drawn, "villageois"), label).toBeGreaterThanOrEqual(Math.floor(n / 5));
      for (const r of drawn) expect(roleOf(r).minPlayers, label).toBeLessThanOrEqual(n);
    }
  });

  it("varie d'une partie à l'autre", () => {
    const seen = new Set(Array.from({ length: 80 }, () => [...drawComposition(10, "equilibre", randomInt)].sort().join()));
    expect(seen.size).toBeGreaterThan(5);
  });

  it("signale un déséquilibre sans le bloquer", () => {
    const wolves = fill(6, "loup-garou", "loup-garou", "loup-garou");
    expect(balance(wolves)).toEqual({ score: -15, verdict: "loups" });
    expect(compositionProblem(6, wolves)).toBeNull();
    expect(balance(fill(10, "loup-garou", "voyante")).verdict).toBe("village");
  });

  it("bloque ce qui est injouable", () => {
    expect(compositionProblem(5, fill(5, "loup-garou"))).toBe("players");
    expect(compositionProblem(25, fill(25, "loup-garou"))).toBe("players");
    expect(compositionProblem(7, fill(6, "loup-garou"))).toBe("count");
    expect(compositionProblem(6, fill(6, "voyante"))).toBe("no-wolf");
    expect(compositionProblem(6, fill(6, "loup-garou", "voyante", "voyante"))).toBe("duplicate");
  });

  it("met deux cartes de côté pour le Voleur, dont un rôle absent", () => {
    expect(centerCards(fill(8, "loup-garou", "voyante"), randomInt)).toEqual([]);
    const composition = fill(8, "loup-garou", "voleur", "voyante");
    const seen = new Set<RoleId>();
    for (let i = 0; i < 100; i++) {
      const [a, b] = centerCards(composition, randomInt);
      expect(a).toBe("villageois");
      expect(composition).not.toContain(b);
      expect(roleOf(b).category).toBe("village");
      seen.add(b);
    }
    expect(seen.size).toBeGreaterThan(2);
    const all = fill(12, "loup-garou", "voleur", "voyante", "sorciere", "chasseur", "cupidon", "petite-fille");
    expect(centerCards(all, () => 0)).toHaveLength(2);
  });
});

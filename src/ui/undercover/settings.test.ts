import { expect, it } from "vitest";
import { readSettings } from "./settings";

it("propose les réglages par défaut", () => {
  for (const nothing of [undefined, null, "x", {}]) {
    expect(readSettings(nothing, 5)).toMatchObject({ undercovers: 1, whites: 1, newWordEachRound: false, revealRoles: true, own: true });
    expect(readSettings(nothing, 5).themes).toHaveLength(10);
  }
});

it("garde les choix, sauf la répartition si le nombre de joueurs change", () => {
  const saved = { players: 7, undercovers: 3, whites: 0, newWordEachRound: true, revealRoles: false, themes: ["sport", "inconnu"], own: false };
  expect(readSettings(saved, 7)).toEqual({ ...saved, themes: ["sport"] });
  expect(readSettings(saved, 8)).toMatchObject({ players: 8, undercovers: 2, whites: 1, newWordEachRound: true });
});

it("ignore une répartition abîmée", () => {
  expect(readSettings({ players: 5, undercovers: 9, whites: 0 }, 5)).toMatchObject({ undercovers: 1, whites: 1 });
  expect(readSettings({ players: 5, undercovers: "x" }, 5)).toMatchObject({ undercovers: 1, whites: 1 });
});

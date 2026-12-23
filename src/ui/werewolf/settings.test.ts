import { describe, expect, it } from "vitest";
import { compositionProblem } from "@/engine/werewolf/composition";
import { randomInt } from "@/lib/random";
import { drawRoles, fullComposition, readSettings } from "./settings";

describe("réglages du Loup-Garou", () => {
  it("complète avec des Villageois", () => {
    expect(fullComposition(["loup-garou", "voyante"], 6)).toEqual(["loup-garou", "voyante", "villageois", "villageois", "villageois", "villageois"]);
    expect(fullComposition(["loup-garou", "voyante"], 1)).toHaveLength(2);
  });
  it("tire une composition jouable, sans y écrire les Villageois", () => {
    const roles = drawRoles(10, "equilibre", randomInt);
    expect(roles).not.toContain("villageois");
    expect(compositionProblem(10, fullComposition(roles, 10))).toBeNull();
  });
  it("garde la composition choisie, sauf si la table a changé ou si elle est illisible", () => {
    const saved = { style: "chaos", players: 8, roles: ["loup-garou", "loup-garou", "loup-garou"], captain: false, revealRoles: false };
    expect(readSettings(saved, 8, randomInt)).toEqual(saved);
    expect(readSettings(saved, 9, randomInt).roles).not.toEqual(saved.roles);
    expect(readSettings({ ...saved, roles: ["loup-garou", "inconnu"] }, 8, randomInt).roles).not.toContain("inconnu");
    expect(readSettings("??", 8, randomInt)).toMatchObject({ style: "equilibre", captain: true, revealRoles: true });
  });
  it("ne tire rien quand la table est trop petite ou trop grande", () => {
    expect(readSettings(undefined, 3, randomInt).roles).toEqual([]);
    expect(readSettings(undefined, 30, randomInt).roles).toEqual([]);
  });
});

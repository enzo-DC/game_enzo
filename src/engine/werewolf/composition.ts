import { roleOf, roles } from "./roles";
import type { RoleId, RoleSheet, Rng } from "./types";
import { MAX_SCORE, MIN_SCORE, weights } from "./weights";

export const MIN_PLAYERS = 6;
export const MAX_PLAYERS = 24;

export const styles = ["decouverte", "equilibre", "chaos"] as const;
export type Style = (typeof styles)[number];

export type CompositionProblem = "players" | "count" | "no-wolf" | "duplicate";

export const wolvesFor = (players: number) => (players <= 6 ? 1 : players <= 11 ? 2 : players <= 16 ? 3 : players <= 21 ? 4 : 5);

export function balance(composition: readonly RoleId[]): { score: number; verdict: "loups" | "equilibre" | "village" } {
  const score = composition.reduce((sum, id) => sum + weights[id], 0);
  return { score, verdict: score < MIN_SCORE ? "loups" : score > MAX_SCORE ? "village" : "equilibre" };
}

export function compositionProblem(players: number, composition: readonly RoleId[]): CompositionProblem | null {
  if (players < MIN_PLAYERS || players > MAX_PLAYERS) return "players";
  if (composition.length !== players) return "count";
  if (!composition.some((id) => roleOf(id).category === "loups")) return "no-wolf";
  if (composition.some((id, i) => !roleOf(id).many && composition.indexOf(id) !== i)) return "duplicate";
  return null;
}

function shuffled<T>(list: readonly T[], rng: Rng): T[] {
  const result = [...list];
  for (let i = result.length - 1; i > 0; i--) {
    const j = rng(i + 1);
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

/** Tire des compositions jusqu'à en trouver une équilibrée. */
export function drawComposition(players: number, style: Style, rng: Rng): RoleId[] {
  if (players < MIN_PLAYERS || players > MAX_PLAYERS) throw new Error("Nombre de joueurs impossible");
  const wolfCount = wolvesFor(players);
  const free = players - wolfCount;
  const minVillagers = style === "chaos" ? 0 : Math.floor(players / 5);
  const allowed = (role: RoleSheet) =>
    !role.many && role.minPlayers <= players && (style !== "decouverte" || role.group === "base");
  const seers: RoleId[] = ["voyante", "sorciere"];
  const bothSeers = players >= 8 && style !== "chaos";
  const specials = roles.filter((r) => allowed(r) && r.category !== "loups" && !seers.includes(r.id)).map((r) => r.id);

  for (let attempt = 0; attempt < 5000; attempt++) {
    const wanted = bothSeers ? seers : shuffled(seers, rng).slice(0, 1 + rng(2));
    const room = Math.max(0, free - wanted.length - minVillagers);
    const extras = shuffled(specials, rng).slice(0, rng(Math.min(room, specials.length) + 1));
    const villagers = free - wanted.length - extras.length;
    const composition: RoleId[] = [
      ...Array<RoleId>(wolfCount).fill("loup-garou"),
      ...wanted,
      ...extras,
      ...Array<RoleId>(villagers).fill("villageois"),
    ];
    if (balance(composition).verdict === "equilibre") return composition;
  }
  throw new Error("Aucune composition équilibrée trouvée");
}

/** Les deux cartes du Voleur : un Villageois et un rôle du village absent de la partie. */
export function centerCards(composition: readonly RoleId[], rng: Rng): RoleId[] {
  if (!composition.includes("voleur")) return [];
  const absent = roles.filter((r) => r.category === "village" && !r.many && !composition.includes(r.id));
  return ["villageois", absent.length ? absent[rng(absent.length)].id : "villageois"];
}

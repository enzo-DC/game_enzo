import { shuffle } from "@/lib/random";
import { roleOf, roles } from "./roles";
import type { RoleId, RoleSheet, Rng } from "./types";
import { MAX_SCORE, MIN_SCORE, weights } from "./weights";

export const MIN_PLAYERS = 6;
export const MAX_PLAYERS = 24;

export const styles = ["decouverte", "equilibre", "chaos"] as const;
export type Style = (typeof styles)[number];

export type CompositionProblem = "players" | "count" | "no-wolf" | "duplicate" | "incomplete";

export const wolvesFor = (players: number) => (players <= 6 ? 1 : players <= 11 ? 2 : players <= 16 ? 3 : players <= 21 ? 4 : 5);

export function balance(composition: readonly RoleId[]): { score: number; verdict: "loups" | "equilibre" | "village" } {
  const score = composition.reduce((sum, id) => sum + weights[id], 0);
  return { score, verdict: score < MIN_SCORE ? "loups" : score > MAX_SCORE ? "village" : "equilibre" };
}

export function compositionProblem(players: number, composition: readonly RoleId[]): CompositionProblem | null {
  if (players < MIN_PLAYERS || players > MAX_PLAYERS) return "players";
  if (composition.length !== players) return "count";
  if (!composition.some((id) => roleOf(id).category === "loups")) return "no-wolf";
  for (const id of new Set(composition)) {
    const { many, copies = 1 } = roleOf(id);
    const count = composition.filter((c) => c === id).length;
    if (!many && count > copies) return "duplicate";
    if (!many && count < copies) return "incomplete";
  }
  return null;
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
  const specials = roles.filter((r) => allowed(r) && !seers.includes(r.id));
  const maxSolitary = players <= 17 ? 1 : 2;
  const maxExtensions = style === "equilibre" ? Math.ceil(players / 4) : players;

  for (let attempt = 0; attempt < 5000; attempt++) {
    const wanted = bothSeers ? seers : shuffle(seers, rng).slice(0, 1 + rng(2));
    const room = Math.max(0, free - wanted.length - minVillagers);
    // Chaos : la plupart des places libres vont à des rôles à pouvoir.
    const least = style === "chaos" ? Math.ceil(room * 0.6) : 0;
    const target = least + rng(room - least + 1);
    const wolves: RoleId[] = [];
    const extras: RoleId[] = [];
    let solitary = 0;
    let extensions = 0;
    for (const role of shuffle(specials, rng)) {
      const { copies = 1 } = role;
      const isPack = role.category === "loups";
      // Toujours au moins un Loup-Garou simple.
      if (isPack ? wolves.length >= wolfCount - 1 || rng(2) === 0 : extras.length + copies > target) continue;
      if (role.camp === "solitaire" && solitary >= maxSolitary) continue;
      if (role.group !== "base" && extensions + copies > maxExtensions) continue;
      if (role.camp === "solitaire") solitary++;
      if (role.group !== "base") extensions += copies;
      (isPack ? wolves : extras).push(...Array<RoleId>(copies).fill(role.id));
    }
    const composition: RoleId[] = [
      ...Array<RoleId>(wolfCount - wolves.length).fill("loup-garou"),
      ...wolves,
      ...wanted,
      ...extras,
      ...Array<RoleId>(free - wanted.length - extras.length).fill("villageois"),
    ];
    if (balance(composition).verdict === "equilibre") return composition;
  }
  throw new Error("Aucune composition équilibrée trouvée");
}

const playable: readonly RoleId[] = ["voyante", "salvateur", "renard", "corbeau", "montreur-ours", "chasseur"];

/** Les trois rôles du Comédien : tous absents de la partie. */
export const actorRoles = (composition: readonly RoleId[], center: readonly RoleId[], rng: Rng): RoleId[] =>
  composition.includes("comedien")
    ? shuffle(playable.filter((id) => !composition.includes(id) && !center.includes(id)), rng).slice(0, 3)
    : [];

/** Les deux cartes du Voleur : un Villageois et un rôle du village absent de la partie. */
export function centerCards(composition: readonly RoleId[], rng: Rng): RoleId[] {
  if (!composition.includes("voleur")) return [];
  const absent = roles.filter((r) => r.category === "village" && !r.many && !r.copies && r.id !== "villageois-villageois" && !composition.includes(r.id));
  return ["villageois", absent.length ? absent[rng(absent.length)].id : "villageois"];
}

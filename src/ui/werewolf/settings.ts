import { compositionProblem, drawComposition, MAX_PLAYERS, MIN_PLAYERS, styles, type Style } from "@/engine/werewolf/composition";
import { roles as sheets } from "@/engine/werewolf/roles";
import type { GameOptions, RoleId, Rng } from "@/engine/werewolf/types";

export type Settings = GameOptions & {
  style: Style;
  /** Nombre de joueurs pour lequel les cartes ont été choisies. */
  players: number;
  /** Cartes choisies, sans les Villageois : ils complètent. */
  roles: RoleId[];
};

export const fullComposition = (roles: readonly RoleId[], players: number): RoleId[] => [
  ...roles,
  ...Array<RoleId>(Math.max(0, players - roles.length)).fill("villageois"),
];

export function drawRoles(players: number, style: Style, rng: Rng): RoleId[] {
  if (players < MIN_PLAYERS || players > MAX_PLAYERS) return [];
  return drawComposition(players, style, rng).filter((id) => id !== "villageois");
}

export function readSettings(saved: unknown, players: number, rng: Rng): Settings {
  const s = (typeof saved === "object" && saved !== null ? saved : {}) as Partial<Settings>;
  const style = styles.find((x) => x === s.style) ?? "equilibre";
  const known = Array.isArray(s.roles) && s.roles.every((id) => id !== "villageois" && sheets.some((r) => r.id === id));
  const keep = s.players === players && known && compositionProblem(players, fullComposition(s.roles!, players)) === null;
  return {
    style,
    players,
    roles: keep ? s.roles! : drawRoles(players, style, rng),
    captain: s.captain !== false,
    revealRoles: s.revealRoles !== false,
  };
}

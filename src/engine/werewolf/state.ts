import type { RoleId, State } from "./types";

export const holders = (state: State, role: RoleId) => state.players.filter((id) => state.roles[id] === role);

export const living = (state: State, ids: readonly string[]) => ids.filter((id) => state.alive.includes(id));

export const wolves = (state: State) => state.alive.filter((id) => state.camps[id] === "loups");

export const hasUsed = (state: State, id: string, power: string) => state.used[id]?.includes(power) ?? false;

export const spend = (state: State, id: string, power: string): State => ({
  ...state,
  used: { ...state.used, [id]: [...(state.used[id] ?? []), power] },
});

/** Voisins vivants autour de la table, le précédent puis le suivant. */
export function neighbours(state: State, id: string): string[] {
  const at = state.players.indexOf(id);
  const others = state.players.map((_, i) => state.players[(at + i) % state.players.length]).slice(1);
  const around = living(state, others);
  return around.length < 2 ? around : [around.at(-1)!, around[0]];
}

import type { RoleId, State } from "./types";

export const holders = (state: State, role: RoleId) => state.players.filter((id) => state.roles[id] === role);

export const living = (state: State, ids: readonly string[]) => ids.filter((id) => state.alive.includes(id));

/** Le Loup-Garou Blanc joue seul, mais c'est un loup pour tous les pouvoirs. */
export const isWolf = (state: State, id: string) => state.camps[id] === "loups" || state.roles[id] === "loup-blanc";

export const wolves = (state: State) => state.alive.filter((id) => isWolf(state, id));

export const prey = (state: State) => state.alive.filter((id) => !isWolf(state, id));

export const wolfDied = (state: State) => state.deaths.some((d) => isWolf(state, d.id));

export const isLonely = (state: State, id: string) => state.camps[id] === "solitaire";

/** Rôles dont un joueur a le pouvoir en ce moment, emprunt du Comédien compris. */
export const powersOf = (state: State, id: string): RoleId[] =>
  state.powerless.includes(id) ? [] : [state.roles[id], ...(state.borrowed?.id === id ? [state.borrowed.role] : [])];

export const inPlay = (state: State, role: RoleId) => state.deck.includes(role) || state.center.includes(role);

/** Tous ceux qui ont eu ce rôle sont morts, et la table le sait. */
export function knownDead(state: State, role: RoleId): boolean {
  const owners = holders(state, role);
  return state.options.revealRoles && owners.length > 0 && living(state, owners).length === 0;
}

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

import { roleOf } from "./roles";
import type { Cause, State } from "./types";

const moment = (state: State) => `${state.stage === "nuit" ? "nuit" : "jour"} ${state.night.number}`;

/** Fait mourir un joueur et ceux que sa mort entraîne. Sans effet s'il est déjà mort. */
export function kill(state: State, id: string, cause: Cause): State {
  if (!state.alive.includes(id)) return state;
  let next: State = {
    ...state,
    alive: state.alive.filter((p) => p !== id),
    deaths: [...state.deaths, { id, cause, when: moment(state) }],
    unannounced: [...state.unannounced, id],
  };
  if (roleOf(next.roles[id]).lastWords && !next.powerless.includes(id)) next = { ...next, lastWords: [...next.lastWords, id] };
  if (next.captain === id) next = { ...next, captain: null, succession: id };
  if (next.lovers.includes(id)) for (const lover of next.lovers) next = kill(next, lover, "chagrin");
  return next;
}

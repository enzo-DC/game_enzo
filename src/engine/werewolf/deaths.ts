import { roleOf } from "./roles";
import { powersOf } from "./state";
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
  for (const role of powersOf(next, id)) {
    const { lastWords, onDeath } = roleOf(role);
    if (lastWords && (lastWords.when?.(cause) ?? true)) next = { ...next, lastWords: [...next.lastWords, { id, role }] };
    if (onDeath) next = onDeath(next, id, cause);
  }
  if (next.captain === id) next = { ...next, captain: null, succession: id };
  for (const [child, model] of Object.entries(next.models)) {
    if (model !== id || !next.alive.includes(child) || next.roles[child] !== "enfant-sauvage" || next.camps[child] === "loups") continue;
    next = { ...next, camps: { ...next.camps, [child]: "loups" }, turned: [...next.turned, child] };
  }
  if (next.lovers.includes(id)) for (const lover of next.lovers) next = kill(next, lover, "chagrin");
  return next;
}

import { kill } from "./deaths";
import type { Outcome, State } from "./types";

/**
 * Règle les intentions de la nuit, dans l'ordre du cahier des charges.
 * La protection passe avant la potion de vie ; la potion de mort ignore les deux.
 */
export function resolveDawn(state: State): State {
  const { attacks, shields, healed, poisoned, number } = state.night;
  let next: State = { ...state, report: [] };
  const note = (player: string, outcome: Outcome) => {
    next = { ...next, report: [...next.report, { player, outcome }] };
  };

  for (const id of new Set(attacks)) {
    if (shields.includes(id)) note(id, "shielded");
    else if (healed.includes(id)) note(id, "saved");
    else {
      note(id, "killed");
      next = kill(next, id, "loups");
    }
  }
  for (const id of poisoned) {
    note(id, "poisoned");
    next = kill(next, id, "potion");
  }
  for (const { id } of state.delayed.filter((d) => d.night === number)) {
    if (!next.alive.includes(id)) continue;
    note(id, "delayed");
    next = kill(next, id, "differee");
  }
  return { ...next, delayed: next.delayed.filter((d) => d.night !== number) };
}

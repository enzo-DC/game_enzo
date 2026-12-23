import { kill } from "./deaths";
import { answerOf } from "./spirits";
import { hasUsed, inPlay, isWolf, knownDead, neighbours, powersOf, spend } from "./state";
import type { News, Outcome, State } from "./types";

/**
 * Règle les intentions de la nuit, dans l'ordre du cahier des charges.
 * La protection passe avant la potion de vie ; la potion de mort ignore les deux.
 */
export function resolveDawn(state: State): State {
  const { attacks, shields, healed, poisoned, infected, number } = state.night;
  let next: State = { ...state, report: [], news: [] };
  const note = (player: string, outcome: Outcome) => {
    next = { ...next, report: [...next.report, { player, outcome }] };
  };

  /** L'Ancien encaisse la première attaque des loups, infection comprise. */
  const absorbs = (id: string) => {
    if (next.roles[id] !== "ancien" || next.powerless.includes(id) || hasUsed(next, id, "seconde-vie")) return false;
    next = spend(next, id, "seconde-vie");
    note(id, "survived");
    return true;
  };

  for (const id of infected) {
    if (shields.includes(id)) note(id, "shielded");
    else if (!absorbs(id)) {
      note(id, "infected");
      next = { ...next, camps: { ...next.camps, [id]: "loups" }, infected: [...next.infected, id] };
    }
  }
  for (const id of new Set(attacks)) {
    if (shields.includes(id)) note(id, "shielded");
    else if (healed.includes(id)) note(id, "saved");
    else if (!absorbs(id)) {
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
  return { ...next, delayed: next.delayed.filter((d) => d.night !== number), news: newsOf(next) };
}

/** Annonces publiques, une fois toutes les morts de la nuit connues. */
function newsOf(state: State): News[] {
  const news: News[] = [];
  const keepers = state.alive.filter((id) => powersOf(state, id).includes("montreur-ours"));
  if (keepers.length || (inPlay(state, "montreur-ours") && !knownDead(state, "montreur-ours") && !(state.elderFell && state.options.revealRoles))) {
    news.push({ key: "ours", growls: keepers.some((id) => [id, ...neighbours(state, id)].some((p) => isWolf(state, p))) });
  }
  const { question } = state.night;
  if (question) news.push({ key: "esprits", question, answer: answerOf(state, question) });
  if (state.raven && state.alive.includes(state.raven)) news.push({ key: "corbeau", player: state.raven });
  return news;
}

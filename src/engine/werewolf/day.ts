import { kill } from "./deaths";
import { roleOf } from "./roles";
import type { State, Step } from "./types";
import { wolvesCanFinish } from "./victory";

/** Compte des voix. `votes` : votant vers joueur visé. La voix du Capitaine compte double. */
export function tally(state: State, votes: Readonly<Record<string, string>>): { counts: Record<string, number>; top: string[] } {
  const counts: Record<string, number> = {};
  for (const [voter, target] of Object.entries(votes)) {
    if (!state.alive.includes(voter) || !state.alive.includes(target)) continue;
    counts[target] = (counts[target] ?? 0) + (voter === state.captain ? 2 : 1);
  }
  const most = Math.max(...Object.values(counts));
  return { counts, top: state.alive.filter((id) => counts[id] === most) };
}

/** Ce qui doit être réglé avant de passer à la suite de la journée. */
function urgent(state: State): "annonce" | "dernier-mot" | "succession" | "fin-anticipee" | null {
  if (state.dawn || state.unannounced.length) return "annonce";
  if (state.lastWords.length) return "dernier-mot";
  if (state.succession) return "succession";
  if (wolvesCanFinish(state) && state.playOnAt !== state.deaths.length) return "fin-anticipee";
  return null;
}

export const isSettled = (state: State) => !state.dawn && !state.unannounced.length && !state.lastWords.length && !state.succession;

export function dayStep(state: State): Step {
  const step = (key: string, say: string, rest: Pick<Step, "choice"> & Partial<Step>): Step => ({
    // Le nombre de morts distingue deux annonces ou deux tirs du même jour.
    id: `jour-${state.night.number}-${key}-${state.deaths.length}-${state.lastWords.length}`,
    key, say, actors: [], bluff: false, notes: [], ...rest,
  });
  switch (urgent(state)) {
    case "annonce":
      return state.dawn
        ? step("matin", state.unannounced.length ? "Le village se réveille, mais il manque quelqu’un." : "Le village se réveille. Personne n’est mort cette nuit.", { choice: { type: "ack" }, deaths: state.unannounced })
        : step("annonce", "Le village compte ses morts.", { choice: { type: "ack" }, deaths: state.unannounced });
    case "dernier-mot": {
      const id = state.lastWords[0];
      const { say, targets } = roleOf(state.roles[id]).lastWords!;
      return step(state.roles[id], say, { actors: [id], choice: { type: "players", from: state.alive, min: targets, max: targets } });
    }
    case "succession":
      return step("succession", "Le Capitaine désigne son successeur.", { actors: [state.succession!], choice: { type: "players", from: state.alive, min: 1, max: 1 } });
    case "fin-anticipee":
      return step("fin-anticipee", "Les loups sont au moins aussi nombreux que les autres.", {
        notes: ["Une potion ou un tir peut encore tout changer : à toi de décider."],
        choice: { type: "options", from: ["terminer", "continuer"], min: 1, max: 1 },
      });
  }
  switch (state.task) {
    case "election":
      return step("election", "Le village élit son Capitaine. Sa voix comptera double.", { choice: { type: "players", from: state.alive, min: 1, max: 1 } });
    case "second-vote":
      return step("second-vote", "Égalité. Le village revote entre ces joueurs.", {
        notes: ["Nouvelle égalité : personne ne meurt."],
        choice: { type: "players", from: state.tied, min: 0, max: state.tied.length },
      });
    default:
      return step("vote", "Le village vote. Qui est désigné ?", {
        notes: ["Plusieurs joueurs touchés : égalité entre eux."],
        choice: { type: "players", from: state.alive, min: 0, max: state.alive.length },
      });
  }
}

export function answerDay(state: State, step: Step, picked: readonly string[]): State {
  switch (step.key) {
    case "matin":
    case "annonce":
      return { ...state, dawn: false, unannounced: [] };
    case "succession":
      return { ...state, succession: null, captain: picked[0] };
    case "fin-anticipee":
      return picked[0] === "terminer"
        ? { ...state, stage: "fin", winner: { side: "loups", players: state.players.filter((id) => state.camps[id] === "loups") } }
        : { ...state, playOnAt: state.deaths.length };
    case "election":
      return { ...state, captain: picked[0], task: "vote" };
    case "vote":
      if (picked.length > 1) return { ...state, task: "second-vote", tied: picked };
      return eliminate(state, picked);
    case "second-vote":
      return eliminate(state, picked.length > 1 ? [] : picked);
    default: {
      const [id, ...rest] = state.lastWords;
      const { cause } = roleOf(state.roles[id]).lastWords!;
      return picked.reduce<State>((s, target) => kill(s, target, cause), { ...state, lastWords: rest });
    }
  }
}

function eliminate(state: State, picked: readonly string[]): State {
  const next: State = { ...state, task: "nuit", tied: [] };
  return picked.length ? kill(next, picked[0], "vote") : next;
}

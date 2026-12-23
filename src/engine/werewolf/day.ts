import { kill } from "./deaths";
import { roleOf } from "./roles";
import { holders, inPlay, knownDead, living, powersOf } from "./state";
import type { Cause, State, Step } from "./types";
import { wolvesCanFinish } from "./victory";

export function canVote({ alive, unmasked, voters, night }: State, id: string): boolean {
  return alive.includes(id) && !unmasked.includes(id) && (voters?.day !== night.number || voters.ids.includes(id));
}

/** Compte des voix. `votes` : votant vers joueur visé. La voix du Capitaine compte double, le Corbeau ajoute deux voix. */
export function tally(state: State, votes: Readonly<Record<string, string>>): { counts: Record<string, number>; top: string[] } {
  const counts: Record<string, number> = {};
  if (state.raven && state.alive.includes(state.raven)) counts[state.raven] = 2;
  for (const [voter, target] of Object.entries(votes)) {
    if (!canVote(state, voter) || !state.alive.includes(target)) continue;
    counts[target] = (counts[target] ?? 0) + (voter === state.captain ? 2 : 1);
  }
  const most = Math.max(...Object.values(counts));
  return { counts, top: state.alive.filter((id) => counts[id] === most) };
}

/** Faut-il demander à la Servante si elle prend la carte du désigné ? */
function maidCall(state: State, condemned: string): "act" | "bluff" | "skip" {
  if (!inPlay(state, "servante") || state.veiled.length || knownDead(state, "servante")) return "skip";
  if (state.elderFell && state.options.revealRoles) return "skip";
  return maidOf(state, condemned) ? "act" : "bluff";
}

const maidOf = (state: State, condemned: string) =>
  living(state, holders(state, "servante")).find((id) => id !== condemned && powersOf(state, id).length && !state.lovers.includes(id));

/** Ce qui doit être réglé avant de passer à la suite de la journée. */
function urgent(state: State): "servante" | "idiot" | "annonce" | "dernier-mot" | "succession" | "fin-anticipee" | null {
  if (state.condemned) return "servante";
  if (state.fool) return "idiot";
  if (state.dawn || state.unannounced.length) return "annonce";
  if (state.lastWords.length) return "dernier-mot";
  if (state.succession) return "succession";
  if (wolvesCanFinish(state) && state.playOnAt !== state.deaths.length) return "fin-anticipee";
  return null;
}

export const isSettled = (state: State) =>
  !state.condemned && !state.fool && !state.dawn && !state.unannounced.length && !state.lastWords.length && !state.succession;

export function dayStep(state: State): Step {
  const step = (key: string, say: string, rest: Pick<Step, "choice"> & Partial<Step>): Step => ({
    // Le nombre de morts distingue deux annonces ou deux tirs du même jour.
    id: `jour-${state.night.number}-${key}-${state.deaths.length}-${state.lastWords.length}-${state.ballots}`,
    key, say, actors: [], bluff: false, notes: [], ...rest,
  });
  const { turned, news } = state;
  switch (urgent(state)) {
    case "servante": {
      const say = "La Servante dévouée veut-elle prendre cette carte ?";
      const maid = maidOf(state, state.condemned!.id);
      return maid
        ? step("servante", say, { actors: [maid], notes: ["Elle doit se déclarer devant tout le monde, avant la révélation."], choice: { type: "options", from: ["non", "oui"], min: 1, max: 1 } })
        : step("servante", say, { bluff: true, notes: ["Fais semblant : attends quelques secondes."], choice: { type: "ack" } });
    }
    case "idiot":
      return step("idiot", "C’est l’Idiot du village ! Il reste parmi nous, mais il ne votera plus.", { actors: [state.fool!], choice: { type: "ack" } });
    case "annonce":
      return state.dawn
        ? step("matin", state.unannounced.length ? "Le village se réveille, mais il manque quelqu’un." : "Le village se réveille. Personne n’est mort cette nuit.", { choice: { type: "ack" }, deaths: state.unannounced, news, turned })
        : step("annonce", "Le village compte ses morts.", { choice: { type: "ack" }, deaths: state.unannounced, turned, maid: state.maid });
    case "dernier-mot": {
      const { id, role } = state.lastWords[0];
      const { say, choice } = roleOf(role).lastWords!;
      return step(role, say, { actors: [id], choice: choice(state) });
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
        judge: judgeOf(state) !== undefined,
        choice: { type: "players", from: state.tied, min: 0, max: state.tied.length },
      });
    default:
      return step("vote", state.rushed ? "Le Juge bègue exige un second vote, tout de suite. Qui est désigné ?" : "Le village vote. Qui est désigné ?", {
        rushed: state.rushed,
        notes: ["Plusieurs joueurs touchés : égalité entre eux."],
        judge: judgeOf(state) !== undefined,
        choice: { type: "players", from: state.alive, min: 0, max: state.alive.length },
      });
  }
}

export function answerDay(state: State, step: Step, picked: readonly string[]): State {
  switch (step.key) {
    case "matin":
    case "annonce":
      return { ...state, dawn: false, unannounced: [], turned: [], maid: null };
    case "idiot":
      return { ...state, fool: null };
    case "servante": {
      const { id, cause } = state.condemned!;
      const next: State = { ...state, condemned: null };
      return picked[0] === "oui" ? kill(takeCard(next, step.actors[0], id), id, cause) : execute(next, id, cause);
    }
    case "succession":
      return { ...state, succession: null, captain: picked[0] };
    case "fin-anticipee":
      return picked[0] === "terminer"
        ? { ...state, stage: "fin", winner: { side: "loups", players: state.players.filter((id) => state.camps[id] === "loups") } }
        : { ...state, playOnAt: state.deaths.length };
    case "election":
      return { ...state, captain: picked[0], task: "vote" };
    case "vote": {
      const held: State = { ...state, ballots: state.ballots + 1 };
      if (picked.length < 2) return eliminate(held, picked[0], "vote");
      const scapegoat = scapegoatOf(state);
      return scapegoat ? eliminate(held, scapegoat, "egalite") : { ...held, task: "second-vote", tied: picked };
    }
    case "second-vote":
      return eliminate({ ...state, ballots: state.ballots + 1 }, picked.length === 1 ? picked[0] : undefined, "vote");
    default: {
      const [{ role }, ...rest] = state.lastWords;
      const words = roleOf(role).lastWords!;
      const next: State = { ...state, lastWords: rest };
      return "apply" in words ? words.apply(next, picked) : picked.reduce<State>((s, target) => kill(s, target, words.cause), next);
    }
  }
}

function eliminate(state: State, id: string | undefined, cause: Cause): State {
  const next: State = { ...state, task: "nuit", tied: [] };
  if (!id) return next;
  return maidCall(next, id) === "skip" ? execute(next, id, cause) : { ...next, condemned: { id, cause } };
}

function execute(state: State, id: string, cause: Cause): State {
  if (cause !== "vote" || !powersOf(state, id).includes("idiot") || state.unmasked.includes(id)) return kill(state, id, cause);
  return { ...state, fool: id, unmasked: [...state.unmasked, id], captain: state.captain === id ? null : state.captain };
}

/** La Servante prend la carte du désigné, avec des pouvoirs neufs. Il part sans révéler son rôle. */
function takeCard(state: State, maid: string, from: string): State {
  const role = state.roles[from];
  const without = (list: readonly string[]) => list.filter((id) => id !== maid);
  const models = { ...state.models };
  if (role === "enfant-sauvage" && models[from] && models[from] !== maid) models[maid] = models[from];
  // Ces deux rôles ont déjà choisi leur camp ; une infection, elle, ne se transmet pas.
  const chosen = ["chien-loup", "enfant-sauvage"].includes(role) && !state.infected.includes(from);
  return {
    ...state,
    models,
    maid,
    roles: { ...state.roles, [maid]: role, [from]: "servante" },
    camps: { ...state.camps, [maid]: chosen ? state.camps[from] : roleOf(role).camp },
    used: { ...state.used, [maid]: [] },
    charmed: without(state.charmed),
    infected: without(state.infected),
    sect: role === "sectaire" ? without(state.sect) : state.sect,
    veiled: [...state.veiled, from],
  };
}

/** Celui qui meurt à la place des autres en cas d'égalité au premier vote. */
export const scapegoatOf = (state: State) => living(state, holders(state, "bouc-emissaire")).find((id) => powersOf(state, id).length);

export const judgeOf = (state: State) =>
  state.judge ? undefined : living(state, holders(state, "juge-begue")).find((id) => powersOf(state, id).length && !state.used[id]?.includes("second-vote"));

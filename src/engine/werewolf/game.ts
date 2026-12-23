import { emptyDeal, markSeen, pickCard } from "@/lib/deal";
import { shuffle } from "@/lib/random";
import { actorRoles, centerCards, compositionProblem } from "./composition";
import { answerDay, dayStep, isSettled, judgeOf } from "./day";
import { resolveDawn } from "./dawn";
import { answerNight, newNight, nightStep, seekStep } from "./night";
import { roleOf } from "./roles";
import type { GameOptions, RoleId, Rng, State, Step } from "./types";
import { isLonely, spend } from "./state";
import { findWinner } from "./victory";

/** Tout ce qui se passe dans une partie, tirages compris : rejouer la liste redonne le même état. */
export type WolfEvent =
  /** `turns` : ordre de passage du téléphone, tiré au sort. Absent des anciennes sauvegardes. */
  | { type: "start"; players: readonly string[]; turns?: readonly string[]; deck: readonly RoleId[]; center: readonly RoleId[]; /** Rôles du Comédien. */ troupe?: readonly RoleId[]; options: GameOptions }
  | { type: "pick"; id: string; card: number }
  | { type: "seen"; id: string }
  /** Réponse du narrateur à l'étape en cours. */
  | { type: "answer"; step: string; picked: readonly string[] }
  /** Le Juge bègue a fait son signe pendant le vote. */
  | { type: "judge" }
  /** Corrections à la main, sans effet en chaîne. */
  | { type: "correct"; id: string; alive: boolean }
  | { type: "captain"; id: string | null };

export function createGame(players: readonly string[], composition: readonly RoleId[], options: GameOptions, rng: Rng): WolfEvent[] {
  const problem = compositionProblem(players.length, composition);
  if (problem) throw new Error(`Composition impossible : ${problem}`);
  if (new Set(players).size !== players.length) throw new Error("Joueur en double");
  const center = centerCards(composition, rng);
  return [{
    type: "start",
    players: [...players],
    turns: shuffle(players, rng),
    deck: shuffle(composition, rng),
    center,
    troupe: actorRoles(composition, center, rng),
    options,
  }];
}

/** Étape à afficher au narrateur. `null` pendant la distribution et en fin de partie. */
export function currentStep(state: State): Step | null {
  if (state.stage === "nuit") return nightStep(state);
  return state.stage === "jour" ? dayStep(state) : null;
}

function beginNight(state: State, number: number): State {
  // L'Ange n'a pas réussi à mourir le premier jour : il devient un villageois ordinaire.
  const angels = number === 2 ? state.players.filter((id) => state.roles[id] === "ange" && isLonely(state, id)) : [];
  return {
    ...state,
    stage: "nuit",
    night: { ...newNight(number), captain: state.captain },
    camps: { ...state.camps, ...Object.fromEntries(angels.map((id) => [id, "village" as const])) },
    raven: null,
    rushed: false,
    borrowed: null,
    report: [],
    news: [],
  };
}

/** Enchaîne tout ce qui n'attend pas de décision, jusqu'à la prochaine étape. */
function settle(state: State): State {
  let s = state;
  for (;;) {
    if (s.stage === "cartes") {
      if (!s.players.every((id) => s.deal.seen.includes(id))) return s;
      s = beginNight(s, 1);
    } else if (s.stage === "nuit") {
      const next = seekStep(s);
      if (next) return next;
      const first = s.options.captain && s.night.number === 1;
      s = { ...resolveDawn(s), stage: "jour", dawn: true, task: first ? "election" : "vote" };
    } else if (s.stage === "jour") {
      // Plus personne à viser ou à qui succéder : l'effet tombe.
      if (s.alive.length === 0 && (s.lastWords.length || s.succession)) s = { ...s, lastWords: [], succession: null };
      if (!isSettled(s)) return s;
      const winner = findWinner(s);
      if (winner) return { ...s, stage: "fin", winner };
      if (s.task !== "nuit" || dayStep(s).key === "fin-anticipee") return s;
      if (s.judge) {
        s = { ...s, judge: false, rushed: true, raven: null, task: "vote" };
        continue;
      }
      s = beginNight(s, s.night.number + 1);
    } else return s;
  }
}

function checkAnswer(step: Step, picked: readonly string[]) {
  const { choice } = step;
  if (choice.type === "ack") {
    if (picked.length) throw new Error("Cette étape n'attend pas de choix");
    return;
  }
  if (picked.length < choice.min || picked.length > choice.max) throw new Error("Nombre de choix impossible");
  if (new Set(picked).size !== picked.length || picked.some((p) => !choice.from.includes(p))) throw new Error("Choix impossible");
}

export function apply(state: State, event: WolfEvent): State {
  switch (event.type) {
    case "start":
      throw new Error("La partie a déjà commencé");
    case "pick": {
      const role = state.deck[event.card];
      if (state.stage !== "cartes" || !role || !state.players.includes(event.id)) throw new Error("Carte ou joueur inconnu");
      return {
        ...state,
        deal: pickCard(state.deal, event.id, event.card),
        roles: { ...state.roles, [event.id]: role },
        camps: { ...state.camps, [event.id]: roleOf(role).camp },
      };
    }
    case "seen":
      if (state.stage !== "cartes") throw new Error("La distribution est finie");
      return settle({ ...state, deal: markSeen(state.deal, event.id) });
    case "answer": {
      const step = currentStep(state);
      if (!step || step.id !== event.step) throw new Error("Cette étape est déjà passée");
      checkAnswer(step, event.picked);
      return settle(state.stage === "nuit" ? answerNight(state, step, event.picked) : answerDay(state, step, event.picked));
    }
    case "judge": {
      const judge = judgeOf(state);
      if (state.stage !== "jour" || !judge || !currentStep(state)?.judge) throw new Error("Le Juge ne peut pas agir maintenant");
      return { ...spend(state, judge, "second-vote"), judge: true };
    }
    case "correct":
      return settle(correct(state, event.id, event.alive));
    case "captain":
      assertCorrectable(state);
      if (event.id !== null && !state.alive.includes(event.id)) throw new Error("Le Capitaine doit être en vie");
      return settle({ ...state, captain: event.id, succession: null });
  }
}

function assertCorrectable(state: State) {
  if (state.stage !== "nuit" && state.stage !== "jour") throw new Error("Rien à corriger pour l'instant");
}

function correct(state: State, id: string, alive: boolean): State {
  assertCorrectable(state);
  if (!state.players.includes(id) || state.alive.includes(id) === alive) throw new Error("Correction sans effet");
  const without = (list: readonly string[]) => list.filter((p) => p !== id);
  const cleaned: State = {
    ...state,
    unannounced: without(state.unannounced),
    lastWords: state.lastWords.filter((w) => w.id !== id),
    condemned: state.condemned?.id === id ? null : state.condemned,
    fool: state.fool === id ? null : state.fool,
    turned: without(state.turned),
    tied: without(state.tied),
    succession: state.succession === id ? null : state.succession,
  };
  if (alive) {
    return {
      ...cleaned,
      alive: state.players.filter((p) => p === id || state.alive.includes(p)),
      deaths: state.deaths.filter((d) => d.id !== id),
      captain: state.succession === id ? id : state.captain,
    };
  }
  return {
    ...cleaned,
    alive: without(state.alive),
    captain: state.captain === id ? null : state.captain,
    deaths: [...state.deaths, { id, cause: "narrateur", when: `${state.stage} ${state.night.number}` }],
  };
}

export function replay(events: readonly WolfEvent[]): State {
  const [start, ...rest] = events;
  if (start?.type !== "start") throw new Error("Partie sans début");
  return rest.reduce(apply, {
    options: start.options,
    players: start.players,
    turns: start.turns ?? start.players,
    deck: start.deck,
    center: start.center,
    deal: emptyDeal,
    roles: {},
    camps: {},
    alive: start.players,
    lovers: [],
    captain: null,
    used: {},
    powerless: [],
    elderFell: false,
    charmed: [],
    infected: [],
    models: {},
    lastProtected: {},
    sect: [],
    troupe: start.troupe ?? [],
    borrowed: null,
    raven: null,
    unmasked: [],
    voters: null,
    judge: false,
    rushed: false,
    maid: null,
    veiled: [],
    ballots: 0,
    condemned: null,
    fool: null,
    turned: [],
    news: [],
    delayed: [],
    stage: "cartes",
    night: newNight(0),
    task: "vote",
    tied: [],
    deaths: [],
    dawn: false,
    report: [],
    unannounced: [],
    lastWords: [],
    succession: null,
    playOnAt: -1,
    winner: null,
  });
}

/** Retire la dernière action du narrateur. `null` s'il n'y a rien à annuler : une carte vue ne s'annule pas. */
export function undo(events: readonly WolfEvent[]): WolfEvent[] | null {
  const last = events.at(-1);
  return last && ["answer", "judge", "correct", "captain"].includes(last.type) ? events.slice(0, -1) : null;
}

/**
 * Phrase qui rendort le rôle précédent, à lire avant l'étape en cours.
 * Absente si ce joueur vient de regarder l'écran : il se rendort alors sur un écran à part.
 */
export function pendingSleep(events: readonly WolfEvent[]): string | undefined {
  const answered = events.findLastIndex((e) => e.type === "answer");
  if (answered < 0) return undefined;
  const step = currentStep(replay(events.slice(0, answered)));
  return step?.screenShown ? undefined : step?.sleep;
}

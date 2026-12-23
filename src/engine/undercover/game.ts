import { emptyDeal, markSeen, pickCard, type DealState } from "@/lib/deal";
import { configProblem } from "./setup";
import type { DealtWords, Rng } from "./words";

export type Role = "civil" | "undercover" | "white";
export type Winner = "civils" | "infiltres" | "white";
export type Direction = 1 | -1;

export type Config = {
  undercovers: number;
  whites: number;
  newWordEachRound: boolean;
  revealRoles: boolean;
};

/** Tout ce qui se passe dans une partie, tirages compris : rejouer la liste redonne le même état. */
export type UndercoverEvent =
  | { type: "start"; players: readonly string[]; deck: readonly Role[]; words: DealtWords; config: Config }
  | { type: "pick"; id: string; card: number }
  | { type: "seen"; id: string }
  | { type: "round"; first: string; direction: Direction }
  | { type: "eliminate"; id: string }
  | { type: "nobody" }
  | { type: "guess"; text: string; correct: boolean }
  | { type: "contest" }
  | { type: "accept" }
  | { type: "words"; words: DealtWords };

/**
 * deal : les cartes tournent. talk : indices et vote. out : résultat du vote, avant la manche suivante.
 * guess : Mister White devine. missed : il a raté mais peut contester. end : partie finie.
 */
export type Phase = "deal" | "talk" | "out" | "guess" | "missed" | "end";

export type State = {
  config: Config;
  /** Ordre de la table, sens horaire. */
  players: readonly string[];
  deck: readonly Role[];
  roles: Readonly<Record<string, Role>>;
  alive: readonly string[];
  deal: DealState;
  words: DealtWords;
  /** Toutes les paires de la partie, dans l'ordre. */
  history: readonly DealtWords[];
  round: number;
  order: readonly string[];
  direction: Direction;
  phase: Phase;
  /** Dernier éliminé, `null` si personne. */
  lastOut: string | null;
  guess: string | null;
  winner: Winner | null;
};

export function createGame(players: readonly string[], config: Config, words: DealtWords, rng: Rng): UndercoverEvent[] {
  if (configProblem(players.length, config)) throw new Error("Répartition impossible");
  if (new Set(players).size !== players.length) throw new Error("Joueur en double");
  const deck = players.map((_, i): Role =>
    i < config.undercovers ? "undercover" : i < config.undercovers + config.whites ? "white" : "civil",
  );
  for (let i = deck.length - 1; i > 0; i--) {
    const j = rng(i + 1);
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  return [{ type: "start", players: [...players], deck, words, config }];
}

export function speakingOrder(players: readonly string[], alive: readonly string[], first: string, direction: Direction): string[] {
  const start = players.indexOf(first);
  return players
    .map((_, i) => players[(start + i * direction + players.length) % players.length])
    .filter((id) => alive.includes(id));
}

const everyoneSaw = (state: State) => state.alive.every((id) => state.deal.seen.includes(id));

function assertRoundCanBegin(state: State) {
  const fresh = state.phase === "deal" && everyoneSaw(state);
  const sameWord = state.phase === "out" && !state.config.newWordEachRound;
  if (!fresh && !sameWord) throw new Error("La manche ne peut pas commencer");
}

/** Tire le premier joueur et le sens. Mister White ne commence pas : il n'aurait aucun indice à imiter. */
export function beginRound(state: State, rng: Rng): UndercoverEvent {
  assertRoundCanBegin(state);
  const others = state.alive.filter((id) => state.roles[id] !== "white");
  const candidates = others.length ? others : state.alive;
  return { type: "round", first: candidates[rng(candidates.length)], direction: rng(2) ? 1 : -1 };
}

function winnerOf({ alive, roles }: State): Winner | null {
  const civils = alive.filter((id) => roles[id] === "civil").length;
  if (civils === alive.length) return "civils";
  return civils <= 1 ? "infiltres" : null;
}

function settle(state: State): State {
  const winner = winnerOf(state);
  return { ...state, winner, phase: winner ? "end" : "out" };
}

function expectPhase(state: State, ...phases: Phase[]) {
  if (!phases.includes(state.phase)) throw new Error(`Action impossible pendant « ${state.phase} »`);
}

export function apply(state: State, event: UndercoverEvent): State {
  switch (event.type) {
    case "start":
      throw new Error("La partie a déjà commencé");
    case "pick": {
      expectPhase(state, "deal");
      const role = state.deck[event.card];
      if (!role || !state.alive.includes(event.id)) throw new Error("Carte ou joueur inconnu");
      return { ...state, deal: pickCard(state.deal, event.id, event.card), roles: { ...state.roles, [event.id]: role } };
    }
    case "seen":
      expectPhase(state, "deal");
      return { ...state, deal: markSeen(state.deal, event.id) };
    case "round":
      assertRoundCanBegin(state);
      if (!state.alive.includes(event.first)) throw new Error("Joueur inconnu ou éliminé");
      return {
        ...state,
        phase: "talk",
        round: state.round + 1,
        direction: event.direction,
        order: speakingOrder(state.players, state.alive, event.first, event.direction),
        lastOut: null,
        guess: null,
      };
    case "eliminate": {
      expectPhase(state, "talk");
      if (!state.alive.includes(event.id)) throw new Error("Joueur inconnu ou éliminé");
      const next = { ...state, alive: state.alive.filter((id) => id !== event.id), lastOut: event.id };
      return state.roles[event.id] === "white" ? { ...next, phase: "guess" } : settle(next);
    }
    case "nobody":
      expectPhase(state, "talk");
      return { ...state, phase: "out", lastOut: null };
    case "guess":
      expectPhase(state, "guess");
      return event.correct
        ? { ...state, guess: event.text, winner: "white", phase: "end" }
        : { ...state, guess: event.text, phase: "missed" };
    case "contest":
      expectPhase(state, "missed");
      return { ...state, winner: "white", phase: "end" };
    case "accept":
      expectPhase(state, "missed");
      return settle(state);
    case "words":
      expectPhase(state, "out");
      if (!state.config.newWordEachRound) throw new Error("Cette partie garde le même mot");
      return {
        ...state,
        phase: "deal",
        words: event.words,
        history: [...state.history, event.words],
        deal: { ...state.deal, seen: [] },
      };
  }
}

export function replay(events: readonly UndercoverEvent[]): State {
  const [start, ...rest] = events;
  if (start?.type !== "start") throw new Error("Partie sans début");
  return rest.reduce(apply, {
    config: start.config,
    players: start.players,
    deck: start.deck,
    roles: {},
    alive: start.players,
    deal: emptyDeal,
    words: start.words,
    history: [start.words],
    round: 0,
    order: [],
    direction: 1,
    phase: "deal",
    lastOut: null,
    guess: null,
    winner: null,
  });
}

/** Mot affiché sur la carte, ou `null` pour Mister White. */
export function wordFor(state: State, id: string): string | null {
  const role = state.roles[id];
  if (!role) throw new Error("Ce joueur n'a pas de carte");
  return role === "white" ? null : state.words[role];
}

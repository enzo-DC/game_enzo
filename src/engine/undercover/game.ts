import { emptyDeal, markSeen, pickCard, type DealState } from "@/lib/deal";
import { shuffle } from "@/lib/random";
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
  /** `turns` : ordre de passage du téléphone, tiré au sort. Absent des anciennes sauvegardes. */
  | { type: "start"; players: readonly string[]; turns?: readonly string[]; deck: readonly Role[]; words: DealtWords; config: Config }
  | { type: "pick"; id: string; card: number }
  | { type: "seen"; id: string }
  | { type: "round"; first: string; direction: Direction }
  | { type: "eliminate"; id: string }
  | { type: "nobody" }
  | { type: "guess"; text: string; correct: boolean }
  | { type: "contest" }
  | { type: "accept" }
  | { type: "words"; words: DealtWords; turns?: readonly string[] };

/**
 * deal : les cartes tournent. talk : indices et vote. out : résultat du vote, avant la manche suivante.
 * guess : Mister White devine. missed : il a raté mais peut contester. end : partie finie.
 */
export type Phase = "deal" | "talk" | "out" | "guess" | "missed" | "end";

export type State = {
  config: Config;
  /** Ordre de la table, sens horaire. */
  players: readonly string[];
  /** Ordre de passage du téléphone. */
  turns: readonly string[];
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
  const cards = players.map((_, i): Role =>
    i < config.undercovers ? "undercover" : i < config.undercovers + config.whites ? "white" : "civil",
  );
  return [{ type: "start", players: [...players], turns: shuffle(players, rng), deck: shuffle(cards, rng), words, config }];
}

/** Nouveau mot : le téléphone refait un tour, dans un nouvel ordre. */
export const dealWords = (state: State, words: DealtWords, rng: Rng): UndercoverEvent => ({
  type: "words",
  words,
  turns: shuffle(state.alive, rng),
});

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
        turns: event.turns ?? state.alive,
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
    turns: start.turns ?? start.players,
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

/** Retire la dernière action de la table. `null` s'il n'y a rien à annuler : une carte vue ne s'annule pas. */
export function undo(events: readonly UndercoverEvent[]): UndercoverEvent[] | null {
  const last = events.at(-1);
  if (!last || !["round", "eliminate", "nobody", "guess", "contest", "accept"].includes(last.type)) return null;
  // Début de manche juste après la distribution : il n'y a que des cartes derrière.
  return events.at(-2)?.type === "seen" && last.type === "round" ? null : events.slice(0, -1);
}

/** Mot affiché sur la carte, ou `null` pour Mister White. */
export function wordFor(state: State, id: string): string | null {
  const role = state.roles[id];
  if (!role) throw new Error("Ce joueur n'a pas de carte");
  return role === "white" ? null : state.words[role];
}

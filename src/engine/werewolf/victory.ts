import { living, wolves } from "./state";
import type { State, Winner } from "./types";

const ofCamp = (state: State, camp: "loups" | "village") => state.players.filter((id) => state.camps[id] === camp);

const mixedCouple = ({ lovers: [a, b], camps }: State) => a !== undefined && (camps[a] !== camps[b] || camps[a] === "solitaire");

/** Conditions testées dans cet ordre : la première remplie l'emporte. */
const conditions: readonly ((state: State) => Winner | null)[] = [
  (s) => (s.alive.length === 0 ? { side: "personne", players: [] } : null),
  (s) => (mixedCouple(s) && s.alive.length === 2 && living(s, s.lovers).length === 2 ? { side: "amoureux", players: s.lovers } : null),
  (s) => (wolves(s).length === s.alive.length ? { side: "loups", players: ofCamp(s, "loups") } : null),
  (s) => (wolves(s).length === 0 ? { side: "village", players: ofCamp(s, "village") } : null),
];

export function findWinner(state: State): Winner | null {
  for (const condition of conditions) {
    const winner = condition(state);
    if (winner) return winner;
  }
  return null;
}

/** Les loups ne peuvent plus perdre au vote : le narrateur peut arrêter là. */
export function wolvesCanFinish(state: State): boolean {
  const count = wolves(state).length;
  return count > 0 && count >= state.alive.length - count;
}

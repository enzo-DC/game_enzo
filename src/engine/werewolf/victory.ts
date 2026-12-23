import { isLonely, living, wolves } from "./state";
import type { RoleId, State, Winner } from "./types";

const ofCamp = (state: State, camp: "loups" | "village") => state.players.filter((id) => state.camps[id] === camp);

const mixedCouple = ({ lovers: [a, b], camps }: State) => a !== undefined && (camps[a] !== camps[b] || camps[a] === "solitaire");

/** Un solitaire infecté a rejoint les loups : il ne peut plus gagner seul. */
const alone = (state: State, role: RoleId) => state.players.find((id) => state.roles[id] === role && isLonely(state, id));

const early = ["nuit 1", "jour 1"];

/** Conditions testées dans cet ordre : la première remplie l'emporte. */
const conditions: readonly ((state: State) => Winner | null)[] = [
  (s) => (s.alive.length === 0 ? { side: "personne", players: [] } : null),
  (s) => {
    const angel = alone(s, "ange");
    return angel && s.deaths.some((d) => d.id === angel && early.includes(d.when) && d.cause !== "narrateur") ? { side: "ange", players: [angel] } : null;
  },
  (s) => (mixedCouple(s) && s.alive.length === 2 && living(s, s.lovers).length === 2 ? { side: "amoureux", players: s.lovers } : null),
  (s) => {
    const piper = alone(s, "joueur-flute");
    return piper && s.alive.includes(piper) && s.alive.every((id) => id === piper || s.charmed.includes(id)) ? { side: "flute", players: [piper] } : null;
  },
  (s) => {
    const zealot = alone(s, "sectaire");
    return zealot && s.alive.includes(zealot) && s.sect.length > 0 && living(s, s.sect).length === 0 ? { side: "sectaire", players: [zealot] } : null;
  },
  (s) => {
    const white = alone(s, "loup-blanc");
    return white && s.alive.length === 1 && s.alive[0] === white ? { side: "loup-blanc", players: [white] } : null;
  },
  // Le Loup Blanc vivant n'est pas du camp des loups : il les empêche de gagner.
  (s) => (s.alive.every((id) => s.camps[id] === "loups") ? { side: "loups", players: ofCamp(s, "loups") } : null),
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
  if (wolves(state).some((id) => isLonely(state, id))) return false;
  return count > 0 && count >= state.alive.length - count;
}

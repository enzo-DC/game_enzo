import { describe, expect, it } from "vitest";
import { compositionProblem, drawComposition, styles } from "./composition";
import { apply, createGame, currentStep, replay, undo, type WolfEvent } from "./game";
import { roles } from "./roles";
import type { RoleId, Rng, State } from "./types";

/** Hasard reproductible : un échec se rejoue avec la même graine. */
function seeded(seed: number) {
  let s = seed;
  return (max: number) => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) % max;
  };
}

/** Vérifie sans `expect`, trop lent pour des millions d'appels. */
function check(ok: boolean, label: string) {
  if (!ok) throw new Error(label);
}

function checkState(state: State, label: string) {
  const dead = state.deaths.map((d) => d.id);
  check(new Set(dead).size === dead.length, `${label} : mort deux fois`);
  check(state.alive.length + dead.length === state.players.length, `${label} : joueur perdu`);
  check(dead.every((id) => !state.alive.includes(id)), `${label} : mort et vivant`);
  check(state.captain === null || state.alive.includes(state.captain), `${label} : Capitaine mort`);
}

/** N'importe quel mélange jouable, même très déséquilibré : c'est là que se cachent les bugs. */
function anyComposition(size: number, rng: Rng): RoleId[] {
  const cards: RoleId[] = [["loup-garou", "loup-blanc", "infect-pere", "grand-mechant"][rng(4)] as RoleId];
  const others = roles.filter((r) => !r.many && !cards.includes(r.id));
  while (others.length) {
    const [{ id, copies = 1 }] = others.splice(rng(others.length), 1);
    if (cards.length + copies <= size && rng(6) > 0) cards.push(...Array<RoleId>(copies).fill(id));
  }
  while (cards.length < size) cards.push(rng(4) ? "villageois" : "loup-garou");
  return cards;
}

function play(size: number, seed: number) {
  const rng = seeded(size * 100_000 + seed);
  const label = `${size} joueurs, partie ${seed}`;
  const players = Array.from({ length: size }, (_, i) => `j${i}`);
  const composition = seed % 2 ? anyComposition(size, rng) : drawComposition(size, styles[rng(3)], rng);
  check(compositionProblem(size, composition) === null, `${label} : composition impossible`);
  const events: WolfEvent[] = createGame(players, composition, { captain: rng(2) === 0, revealRoles: rng(2) === 0 }, rng);
  players.forEach((id, card) => events.push({ type: "pick", id, card }, { type: "seen", id }));
  let state = replay(events);
  const steps = new Set<string>();

  while (state.stage !== "fin") {
    const step = currentStep(state);
    check(step !== null, `${label} : partie bloquée`);
    check(!steps.has(step!.id), `${label} : étape répétée ${step!.id}`);
    check(steps.size < 1000, `${label} : partie sans fin`);
    steps.add(step!.id);
    if (state.stage === "nuit") check(step!.actors.every((id) => state.alive.includes(id)), `${label} : un mort agit à ${step!.key}`);
    if (step!.judge && rng(4) === 0) {
      events.push({ type: "judge" });
      state = apply(state, events.at(-1)!);
    }
    const { choice } = step!;
    let picked: string[] = [];
    if (choice.type !== "ack") {
      check(choice.from.length >= choice.min && choice.max >= choice.min, `${label} : choix impossible à ${step!.key}`);
      // Surtout des votes à un seul nom, parfois une égalité.
      const most = Math.min(choice.max, choice.from.length, rng(6) === 0 ? 3 : Math.max(1, choice.min));
      const wanted = Math.max(choice.min, rng(8) === 0 ? 0 : most);
      const left = [...choice.from];
      while (picked.length < wanted) picked = [...picked, ...left.splice(rng(left.length), 1)];
    }
    const event: WolfEvent = { type: "answer", step: step!.id, picked };
    events.push(event);
    state = apply(state, event);
    checkState(state, label);
  }
  check(state.winner !== null, `${label} : pas de gagnant`);
  for (const id of state.winner!.players) check(players.includes(id), `${label} : gagnant inconnu`);
  return { events, state };
}

const sides = new Map<string, number>();

describe("simulation", () => {
  it.each(Array.from({ length: 19 }, (_, i) => i + 6))("1 000 parties à %i joueurs se terminent proprement", (size) => {
    const winners = new Set<string>();
    for (let seed = 0; seed < 1000; seed++) {
      const { events, state } = play(size, seed);
      winners.add(state.winner!.side);
      sides.set(state.winner!.side, (sides.get(state.winner!.side) ?? 0) + 1);
      if (seed % 50 === 0) {
        expect(replay(events)).toEqual(state);
        const before = undo(events)!;
        expect(apply(replay(before), events.at(-1)!)).toEqual(state);
      }
    }
    expect(winners).toContain("village");
    expect(winners).toContain("loups");
  }, 60_000);

  it("chaque façon de gagner arrive vraiment", () => {
    expect([...sides.keys()].sort()).toEqual(["amoureux", "ange", "flute", "loup-blanc", "loups", "personne", "sectaire", "village"]);
  });
});

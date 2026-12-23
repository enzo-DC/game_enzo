import { expect } from "vitest";
import { currentStep, replay, type WolfEvent } from "./game";
import type { GameOptions, RoleId, State } from "./types";

const options: GameOptions = { captain: false, revealRoles: true };

/** Partie de test : le joueur « a » reçoit le premier rôle, « b » le deuxième, etc. */
export class TestGame {
  events: WolfEvent[];
  constructor(roles: RoleId[], overrides: Partial<GameOptions> = {}, center: RoleId[] = [], troupe: RoleId[] = []) {
    const players = roles.map((_, i) => String.fromCharCode(97 + i));
    this.events = [
      { type: "start", players, deck: roles, center, troupe, options: { ...options, ...overrides } },
      ...players.flatMap((id, card): WolfEvent[] => [{ type: "pick", id, card }, { type: "seen", id }]),
    ];
  }
  get state(): State {
    return replay(this.events);
  }
  get step() {
    return currentStep(this.state);
  }
  get key() {
    return this.step?.key;
  }
  /** Répond à l'étape en cours, qui doit être `key`. */
  do(key: string, ...picked: string[]) {
    const step = this.step;
    expect(step?.key).toBe(key);
    this.events = [...this.events, { type: "answer", step: step!.id, picked }];
    replay(this.events);
    return this;
  }
  /** Joue la nuit : `{ loups: "a" }`. Sans consigne, ne rien faire ou prendre le premier choix. Renvoie les étapes vues. */
  night(answers: Record<string, string | string[]> = {}) {
    const seen: string[] = [];
    const left = new Set(Object.keys(answers));
    while (this.state.stage === "nuit") {
      const { key, choice, bluff } = this.step!;
      seen.push(bluff ? `(${key})` : key);
      left.delete(key);
      const fallback = choice.type === "ack" ? [] : choice.from.slice(0, choice.min);
      this.do(key, ...[answers[key] ?? fallback].flat());
    }
    expect([...left], "étapes jamais proposées").toEqual([]);
    return seen;
  }
  /** Le Juge bègue fait son signe pendant le vote. */
  judge() {
    this.events = [...this.events, { type: "judge" }];
    replay(this.events);
    return this;
  }
  /** Passe les annonces. */
  skip() {
    while (this.key === "matin" || this.key === "annonce") this.do(this.key);
    return this;
  }
  /** Vote ; plusieurs noms = égalité. */
  vote(...picked: string[]) {
    this.skip().do("vote", ...picked);
    return this.skip();
  }
  get dead() {
    return this.state.players.filter((id) => !this.state.alive.includes(id)).join("");
  }
}

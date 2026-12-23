import { describe, expect, it } from "vitest";
import { randomInt } from "@/lib/random";
import { apply, beginRound, createGame, dealWords, replay, speakingOrder, undo, type Config, type Role, type UndercoverEvent } from "./game";
import { recommended } from "./setup";

const words = { id: "p", civil: "Café", undercover: "Thé" };
const base: Config = { undercovers: 1, whites: 1, newWordEachRound: false, revealRoles: true };
const ids = (n: number) => Array.from({ length: n }, (_, i) => `j${i}`);

/** Partie où le joueur i reçoit le rôle i, prête pour la première manche. */
function started(roles: Role[], config: Partial<Config> = {}) {
  const players = ids(roles.length);
  const events: UndercoverEvent[] = [
    { type: "start", players, deck: roles, words, config: { ...base, ...config } },
    ...players.flatMap((id, card): UndercoverEvent[] => [{ type: "pick", id, card }, { type: "seen", id }]),
  ];
  return [...events, beginRound(replay(events), () => 0)];
}
const after = (events: UndercoverEvent[], ...more: UndercoverEvent[]) => replay([...events, ...more]);
const five: Role[] = ["civil", "civil", "civil", "undercover", "white"];
const out = (id: string): UndercoverEvent => ({ type: "eliminate", id });

describe("distribution", () => {
  it("crée le bon nombre de cartes de chaque rôle, dans un ordre tiré au sort", () => {
    const seen = new Set<string>();
    for (let i = 0; i < 60; i++) {
      const [event] = createGame(ids(5), base, words, randomInt);
      if (event.type !== "start") throw new Error();
      expect([...event.deck].sort()).toEqual([...five].sort());
      seen.add(event.deck.join());
    }
    expect(seen.size).toBeGreaterThan(5);
  });
  it("refuse une répartition impossible", () => {
    expect(() => createGame(ids(3), base, words, () => 0)).toThrow();
    expect(() => createGame(["a", "a", "b"], { ...base, whites: 0 }, words, () => 0)).toThrow();
  });
  it("donne le rôle de la carte choisie, et rien à Mister White", () => {
    const state = after(started(five));
    expect(state.roles).toEqual({ j0: "civil", j1: "civil", j2: "civil", j3: "undercover", j4: "white" });
    expect(state.phase).toBe("talk");
  });
  it("attend que tout le monde ait vu sa carte", () => {
    const events = started(five).slice(0, -2);
    expect(replay(events).phase).toBe("deal");
    expect(() => beginRound(replay(events), () => 0)).toThrow();
  });
});

describe("ordre de parole", () => {
  it("suit la table dans les deux sens en sautant les éliminés", () => {
    expect(speakingOrder(["a", "b", "c", "d"], ["a", "b", "d"], "b", 1)).toEqual(["b", "d", "a"]);
    expect(speakingOrder(["a", "b", "c", "d"], ["a", "b", "d"], "b", -1)).toEqual(["b", "a", "d"]);
  });
  it("ne fait jamais commencer Mister White, et utilise les deux sens", () => {
    const events = started(five).slice(0, -1);
    const firsts = new Set<string>();
    const directions = new Set<number>();
    for (let i = 0; i < 200; i++) {
      const event = beginRound(replay(events), randomInt);
      if (event.type !== "round") throw new Error();
      firsts.add(event.first);
      directions.add(event.direction);
    }
    expect([...firsts].sort()).toEqual(["j0", "j1", "j2", "j3"]);
    expect(directions.size).toBe(2);
  });
});

describe("éliminations et victoire", () => {
  it("continue tant que rien n'est décidé, avec le même mot par défaut", () => {
    const events = [...started(five), out("j0")];
    const state = replay(events);
    expect(state).toMatchObject({ phase: "out", lastOut: "j0", winner: null });
    const next = after(events, beginRound(state, () => 0));
    expect(next).toMatchObject({ phase: "talk", round: 2, words });
    expect(next.order).not.toContain("j0");
  });
  it("les Civils gagnent quand le dernier infiltré sort", () => {
    const state = after(started(["civil", "civil", "undercover"], { whites: 0 }), out("j2"));
    expect(state).toMatchObject({ phase: "end", winner: "civils" });
  });
  it("les infiltrés gagnent quand il reste un seul Civil", () => {
    let events = [...started(five), out("j0")];
    events = [...events, beginRound(replay(events), () => 0), out("j1")];
    expect(replay(events)).toMatchObject({ phase: "end", winner: "infiltres" });
  });
  it("personne ne sort : la manche suivante est possible", () => {
    const events: UndercoverEvent[] = [...started(five), { type: "nobody" }];
    const state = replay(events);
    expect(state).toMatchObject({ phase: "out", lastOut: null });
    expect(state.alive).toHaveLength(5);
    expect(after(events, beginRound(state, () => 0)).round).toBe(2);
  });
  it("refuse les actions impossibles", () => {
    const events = started(five);
    expect(() => after(events, out("j0"), out("j1"))).toThrow();
    expect(() => after(events, out("inconnu"))).toThrow();
    expect(() => after(events, { type: "guess", text: "Café", correct: true })).toThrow();
  });
});

describe("Mister White éliminé", () => {
  const events = [...started(five), out("j4")];
  it("doit deviner avant la suite, même si les Civils auraient gagné", () => {
    expect(replay(events).phase).toBe("guess");
    expect(after(started(["civil", "civil", "white"], { undercovers: 0 }), out("j2")).phase).toBe("guess");
  });
  it("gagne s'il a juste", () => {
    expect(after(events, { type: "guess", text: "café", correct: true })).toMatchObject({ phase: "end", winner: "white", lastOut: "j4" });
  });
  it("peut contester une réponse refusée", () => {
    const missed: UndercoverEvent = { type: "guess", text: "kawa", correct: false };
    expect(after(events, missed)).toMatchObject({ phase: "missed", guess: "kawa" });
    expect(after(events, missed, { type: "contest" })).toMatchObject({ phase: "end", winner: "white" });
  });
  it("s'il rate, la partie continue ou les Civils gagnent", () => {
    const missed: UndercoverEvent[] = [{ type: "guess", text: "x", correct: false }, { type: "accept" }];
    expect(after(events, ...missed)).toMatchObject({ phase: "out", winner: null });
    expect(after(started(["civil", "civil", "white"], { undercovers: 0 }), out("j2"), ...missed)).toMatchObject({ phase: "end", winner: "civils" });
  });
});

describe("nouveau mot à chaque manche", () => {
  const next = { id: "q", civil: "Chien", undercover: "Loup" };
  it("change le mot, garde les rôles et refait passer le téléphone aux vivants", () => {
    const events: UndercoverEvent[] = [...started(five, { newWordEachRound: true }), out("j0")];
    const before = replay(events);
    expect(() => beginRound(before, () => 0)).toThrow();
    const dealt = after(events, { type: "words", words: next });
    expect(dealt).toMatchObject({ phase: "deal", words: next, roles: before.roles });
    expect(dealt.deal.seen).toEqual([]);
    const seen = dealt.alive.map((id): UndercoverEvent => ({ type: "seen", id }));
    const ready = after(events, { type: "words", words: next }, ...seen);
    expect(beginRound(ready, () => 0).type).toBe("round");
    expect(ready.history.map((w) => w.id)).toEqual(["p", "q"]);
  });
  it("n'est pas possible sans l'option", () => {
    expect(() => after(started(five), out("j0"), { type: "words", words: next })).toThrow();
  });
});

it("1 700 parties au hasard finissent toutes, sans qu'un éliminé rejoue", () => {
  for (let n = 3; n <= 20; n++) for (let k = 0; k < 95; k++) {
    const config = { ...base, ...recommended(n), newWordEachRound: k % 2 === 0 };
    const events = createGame(ids(n), config, words, randomInt);
    let s = replay(events);
    const play = (event: UndercoverEvent) => {
      events.push(event);
      s = apply(s, event);
    };
    while (s.phase !== "end") {
      if (events.length > 2000) throw new Error("partie sans fin");
      if (s.phase === "deal") {
        const id = s.alive.find((p) => !s.deal.seen.includes(p));
        if (!id) play(beginRound(s, randomInt));
        else {
          const free = s.deck.map((_, i) => i).filter((i) => !Object.values(s.deal.picks).includes(i));
          if (!(id in s.deal.picks)) play({ type: "pick", id, card: free[randomInt(free.length)] });
          play({ type: "seen", id });
        }
      } else if (s.phase === "talk") {
        if ([...s.order].sort().join() !== [...s.alive].sort().join()) throw new Error("ordre incomplet");
        if (s.roles[s.order[0]] === "white") throw new Error("Mister White commence");
        play(randomInt(6) ? out(s.alive[randomInt(s.alive.length)]) : { type: "nobody" });
      } else if (s.phase === "guess") play({ type: "guess", text: "?", correct: randomInt(4) === 0 });
      else if (s.phase === "missed") play({ type: "accept" });
      else play(config.newWordEachRound ? { type: "words", words } : beginRound(s, randomInt));
    }
    if (k === 0) expect(replay(events)).toEqual(s);
  }
});

describe("ordre de passage du téléphone", () => {
  const firsts = (run: () => readonly string[]) => new Set(Array.from({ length: 200 }, () => run()[0]));

  it("est tiré au sort à chaque partie, sans oublier personne ni changer la table", () => {
    const run = () => {
      const state = replay(createGame(ids(5), base, words, randomInt));
      expect([...state.turns].sort()).toEqual(ids(5));
      expect(state.players).toEqual(ids(5));
      return state.turns;
    };
    expect(firsts(run).size).toBe(5);
  });

  it("est tiré de nouveau avec un nouveau mot, entre les joueurs restants", () => {
    const state = { ...replay(createGame(ids(5), { ...base, newWordEachRound: true }, words, randomInt)), phase: "out" as const, alive: ["j0", "j2", "j3"] };
    const run = () => {
      const { turns } = apply(state, dealWords(state, words, randomInt));
      expect([...turns].sort()).toEqual(["j0", "j2", "j3"]);
      return turns;
    };
    expect(firsts(run).size).toBe(3);
  });

  it("suit la table pour une partie sauvegardée avant ce tirage", () => {
    expect(replay([{ type: "start", players: ids(3), deck: ["civil", "civil", "undercover"], words, config: base }]).turns).toEqual(ids(3));
  });
});

describe("annuler", () => {
  const events = started(five);
  const step = (list: UndercoverEvent[]) => list.at(-1)!.type;

  it("revient au vote après une élimination, même si elle a fini la partie", () => {
    expect(undo([...events, out("j0")])).toEqual(events);
    const won: UndercoverEvent[] = [...events, out("j4"), { type: "guess", text: "x", correct: false }, { type: "accept" }, { type: "round", first: "j0", direction: 1 }, out("j3")];
    expect(replay(won).phase).toBe("end");
    expect(replay(undo(won)!).phase).toBe("talk");
  });
  it("remonte une étape à la fois, jusqu'au début de la première manche", () => {
    let list: UndercoverEvent[] | null = [...events, out("j4"), { type: "guess", text: "x", correct: false }, { type: "accept" }, { type: "round", first: "j0", direction: 1 }];
    const phases: string[] = [];
    while ((list = undo(list!))) phases.push(replay(list).phase);
    expect(phases).toEqual(["out", "missed", "guess", "talk"]);
  });
  it("n'annule jamais une carte déjà vue", () => {
    expect(undo(events)).toBeNull();
    expect(undo(events.slice(0, 3))).toBeNull();
    const config = { newWordEachRound: true };
    const dealt = [...started(five, config), out("j0"), { type: "words", words } as UndercoverEvent];
    expect(step(dealt)).toBe("words");
    expect(undo(dealt)).toBeNull();
  });
});

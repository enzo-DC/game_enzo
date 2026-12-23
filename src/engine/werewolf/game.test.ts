import { describe, expect, it } from "vitest";
import { randomInt } from "@/lib/random";
import { compositionProblem } from "./composition";
import { currentStep, createGame, pendingSleep, replay, undo, type WolfEvent } from "./game";
import { journal } from "./journal";
import { roles as sheets } from "./roles";
import { neighbours } from "./state";
import { TestGame } from "./testing";
import { resolveDawn } from "./dawn";
import { tally } from "./day";
import type { RoleId } from "./types";

const L = "loup-garou", V = "villageois";
/** a: loup, b: loup, c: voyante, d: sorcière, e: chasseur, f à h: villageois */
const classic: RoleId[] = [L, L, "voyante", "sorciere", "chasseur", V, V, V];

describe("création", () => {
  it("distribue toute la composition au hasard et refuse l'impossible", () => {
    const players = [..."abcdefgh"];
    const [event] = createGame(players, classic, { captain: true, revealRoles: true }, randomInt);
    if (event.type !== "start") throw new Error();
    expect([...event.deck].sort()).toEqual([...classic].sort());
    expect(() => createGame(players.slice(1), classic, { captain: true, revealRoles: true }, randomInt)).toThrow();
    expect(() => createGame([..."aabcdefg"], classic, { captain: true, revealRoles: true }, randomInt)).toThrow();
  });
  it("tire au sort l'ordre de passage du téléphone, sans changer la table", () => {
    const players = [..."abcdefgh"];
    const firsts = new Set<string>();
    for (let i = 0; i < 300; i++) {
      const state = replay(createGame(players, classic, { captain: true, revealRoles: true }, randomInt));
      expect([...state.turns].sort()).toEqual(players);
      expect(state.players).toEqual(players);
      firsts.add(state.turns[0]);
    }
    expect(firsts.size).toBe(8);
    expect(new TestGame(classic).state.turns).toEqual(players);
  });
  it("commence la nuit quand tout le monde a vu sa carte", () => {
    const game = new TestGame(classic);
    expect(replay(game.events.slice(0, -1)).stage).toBe("cartes");
    expect(game.state).toMatchObject({ stage: "nuit", night: { number: 1 } });
  });
});

describe("ordre de la nuit", () => {
  it("appelle les rôles dans l'ordre, et Cupidon la première nuit seulement", () => {
    const game = new TestGame([L, "cupidon", "voyante", "sorciere", V, V, V, V]);
    expect(game.night({ cupidon: ["e", "f"], loups: "g" })).toEqual(["cupidon", "amoureux", "voyante", "vision", "loups", "potion-vie", "potion-mort"]);
    game.vote();
    expect(game.night({ loups: "h" })).toEqual(["voyante", "vision", "loups", "potion-vie", "potion-mort"]);
  });
  it("réveille les bons joueurs et montre le rôle vu par la Voyante", () => {
    const game = new TestGame(classic);
    expect(game.step).toMatchObject({ key: "voyante", actors: ["c"], bluff: false });
    game.do("voyante", "a");
    expect(game.step).toMatchObject({ key: "vision", show: { player: "a", role: L } });
    game.do("vision");
    expect(game.step).toMatchObject({ key: "loups", actors: ["a", "b"] });
    expect(game.step!.choice).toMatchObject({ from: [..."cdefgh"], min: 0, max: 1 });
  });
  it("rappelle la Petite Fille au narrateur tant qu'elle est en vie", () => {
    const game = new TestGame([L, "petite-fille", V, V, V, V, V]);
    expect(game.step!.notes.join()).toContain("Petite Fille");
    game.night({ loups: "b" });
    game.vote();
    expect(game.step).toMatchObject({ key: "loups", notes: [] });
  });
  it("laisse agir un joueur attaqué cette nuit", () => {
    const game = new TestGame(classic);
    game.do("voyante", "a").do("vision").do("loups", "d");
    expect(game.step).toMatchObject({ key: "potion-vie", actors: ["d"], bluff: false });
    game.do("potion-vie", "d");
    game.night();
    expect(game.dead).toBe("");
  });
  it("refuse une réponse périmée ou hors choix", () => {
    const game = new TestGame(classic);
    const { id } = game.step!;
    const answer = (step: string, ...picked: string[]): WolfEvent => ({ type: "answer", step, picked });
    expect(() => replay([...game.events, answer("autre", "a")])).toThrow();
    expect(() => replay([...game.events, answer(id)])).toThrow();
    expect(() => replay([...game.events, answer(id, "c")])).toThrow();
    expect(() => replay([...game.events, answer(id, "a", "b")])).toThrow();
    expect(() => replay([...game.events, answer(id, "a"), answer(id, "a")])).toThrow();
  });
});

describe("faire semblant", () => {
  const roles: RoleId[] = [L, "voyante", V, V, V, V, V];
  it("saute un rôle mort si les rôles sont révélés, l'appelle sinon", () => {
    for (const revealRoles of [true, false]) {
      const game = new TestGame(roles, { revealRoles });
      game.night({ loups: "b" });
      game.vote();
      expect(game.night()).toEqual(revealRoles ? ["loups"] : ["(voyante)", "loups"]);
    }
  });
  it("appelle toujours une Sorcière sans potion", () => {
    const game = new TestGame([L, "sorciere", V, V, V, V, V, V]);
    game.night({ loups: "c", "potion-vie": "c", "potion-mort": "d" });
    game.vote();
    expect(game.night({ loups: "e" })).toEqual(["loups", "(potion-vie)"]);
  });
  it("ne propose que la potion restante", () => {
    const life = new TestGame([L, "sorciere", V, V, V, V, V, V]);
    life.night({ loups: "c", "potion-mort": "d" });
    life.vote();
    expect(life.night()).toEqual(["loups", "potion-vie"]);
    const death = new TestGame([L, "sorciere", V, V, V, V, V, V]);
    death.night({ loups: "c", "potion-vie": "c" });
    death.vote();
    expect(death.night()).toEqual(["loups", "potion-mort"]);
  });
  it("appelle un rôle resté dans les cartes du Voleur", () => {
    const game = new TestGame([L, "voleur", V, V, V, V, V, V], {}, [V, "voyante"]);
    expect(game.night()).toEqual(["voleur", "(voyante)", "loups"]);
  });
});

describe("Voleur", () => {
  const roles: RoleId[] = [L, "voleur", V, V, V, V, V, V];
  it("prend un rôle et le joue dès cette nuit", () => {
    const game = new TestGame(roles, {}, [V, "cupidon"]);
    expect(game.step!.choice).toEqual({ type: "roles", from: [V, "cupidon"], min: 0, max: 1 });
    game.do("voleur", "cupidon");
    expect(game.state.roles.b).toBe("cupidon");
    expect(game.state.center).toEqual([V, "voleur"]);
    expect(game.step).toMatchObject({ key: "cupidon", actors: ["b"], bluff: false });
  });
  it("peut garder sa carte", () => {
    const game = new TestGame(roles, {}, [V, "voyante"]);
    game.do("voleur");
    expect(game.state.roles.b).toBe("voleur");
  });
});

describe("matin", () => {
  it("cas 1 : la potion de vie sauve la victime", () => {
    const game = new TestGame(classic);
    game.night({ loups: "f", "potion-vie": "f" });
    expect(game.dead).toBe("");
    expect(game.step).toMatchObject({ key: "matin", deaths: [] });
    expect(game.state.report).toEqual([{ player: "f", outcome: "saved" }]);
  });
  it("la Sorcière voit la victime, ou apprend qu'il n'y en a pas", () => {
    const game = new TestGame(classic);
    game.do("voyante", "a").do("vision").do("loups", "f");
    expect(game.step!.choice).toMatchObject({ from: ["f"], min: 0, max: 1 });
    const calm = new TestGame(classic);
    calm.do("voyante", "a").do("vision").do("loups");
    expect(game.step!.notes.join()).toContain("du doigt");
    expect(calm.step!.notes.join()).toContain("Aucune victime");
    expect(calm.step!.choice).toMatchObject({ from: [], min: 0 });
  });
  it("la potion de mort tue même le joueur sauvé des loups", () => {
    const game = new TestGame(classic);
    game.night({ loups: "f", "potion-vie": "f", "potion-mort": "f" });
    expect(game.dead).toBe("f");
    expect(game.state.report.map((r) => r.outcome)).toEqual(["saved", "poisoned"]);
  });
  it("un joueur attaqué et empoisonné ne meurt qu'une fois", () => {
    const game = new TestGame(classic);
    game.night({ loups: "f", "potion-mort": "f" });
    expect(game.state.deaths).toEqual([{ id: "f", cause: "loups", when: "nuit 1" }]);
  });
  it("cas 2 : la protection bloque les loups, pas la potion", () => {
    const base = new TestGame(classic).state;
    const night = { ...base.night, attacks: ["f", "g"], shields: ["f", "g"], poisoned: ["f"] };
    const after = resolveDawn({ ...base, night });
    expect(after.deaths.map((d) => d.id)).toEqual(["f"]);
    expect(after.report.map((r) => r.outcome)).toEqual(["shielded", "shielded", "poisoned"]);
  });
  it("applique une mort différée la bonne nuit", () => {
    const base = new TestGame(classic).state;
    const delayed = [{ id: "a", night: 1 }, { id: "b", night: 2 }];
    const after = resolveDawn({ ...base, delayed });
    expect(after.deaths.map((d) => d.id)).toEqual(["a"]);
    expect(after.delayed).toEqual([{ id: "b", night: 2 }]);
  });
});

describe("morts en chaîne", () => {
  it("cas 5 : l'autre Amoureux meurt de chagrin et tire s'il est Chasseur", () => {
    const game = new TestGame([L, L, "cupidon", "chasseur", V, V, V, V]);
    game.night({ cupidon: ["d", "e"], loups: "e" });
    expect(game.dead).toBe("de");
    expect(game.step).toMatchObject({ key: "matin", deaths: ["e", "d"] });
    game.do("matin");
    expect(game.step).toMatchObject({ key: "chasseur", actors: ["d"] });
    game.do("chasseur", "a");
    expect(game.step).toMatchObject({ key: "annonce", deaths: ["a"] });
    game.do("annonce");
    expect(game.dead).toBe("ade");
    expect(game.key).toBe("vote");
  });
  it("cas 6 : Capitaine, Chasseur et Amoureux liés : une seule succession, aucune boucle", () => {
    const game = new TestGame([L, L, "cupidon", "chasseur", V, V, V, V, V], { captain: true });
    game.night({ cupidon: ["d", "e"], loups: "f" });
    game.do("matin").do("election", "e").do("vote", "d");
    // Le Chasseur entraîne le Capitaine, son Amoureux ; il tire avant la succession.
    game.do("annonce");
    expect(game.dead).toBe("def");
    game.do("chasseur", "g").do("annonce");
    expect(game.step).toMatchObject({ key: "succession", actors: ["e"] });
    expect(game.step!.choice).toMatchObject({ from: [..."abchi"] });
    game.do("succession", "h");
    expect(game.state.captain).toBe("h");
    expect(game.state.stage).toBe("nuit");
  });
  it("deux Amoureux Chasseur et victime ne se tuent qu'une fois", () => {
    const game = new TestGame([L, "cupidon", "chasseur", V, V, V, V, V]);
    game.night({ cupidon: ["c", "d"], loups: "c" });
    game.do("matin");
    expect(game.step!.choice).toMatchObject({ from: [..."abefgh"] });
    expect(game.state.deaths.map((d) => d.cause)).toEqual(["loups", "chagrin"]);
  });
});

describe("journée", () => {
  it("élit le Capitaine le premier jour seulement, si l'option est active", () => {
    const game = new TestGame(classic, { captain: true });
    game.night({ loups: "f" });
    game.do("matin").do("election", "g").do("vote");
    game.night({ loups: "h" });
    expect(game.do("matin").key).toBe("vote");
    const without = new TestGame(classic);
    without.night();
    expect(without.do("matin").key).toBe("vote");
  });
  it("cas 13 : après une égalité, revote entre ex æquo, puis personne", () => {
    const game = new TestGame(classic);
    game.night();
    game.skip().do("vote", "a", "f");
    expect(game.step).toMatchObject({ key: "second-vote", choice: { from: ["a", "f"] } });
    const second = game.events;
    game.do("second-vote", "a", "f");
    expect(game.dead).toBe("");
    expect(game.state).toMatchObject({ stage: "nuit", night: { number: 2 } });
    game.events = second;
    game.do("second-vote", "a").skip();
    expect(game.dead).toBe("a");
  });
  it("compte la voix double du Capitaine et ignore les votes impossibles", () => {
    const { state } = new TestGame(classic);
    const captain = { ...state, captain: "c", alive: [..."abcdefg"] };
    expect(tally(captain, { a: "f", b: "f", c: "a" })).toEqual({ counts: { f: 2, a: 2 }, top: ["a", "f"] });
    expect(tally(captain, { a: "f", h: "a", b: "h" })).toEqual({ counts: { f: 1 }, top: ["f"] });
    expect(tally(captain, {})).toEqual({ counts: {}, top: [] });
  });
});

describe("cas 16 : victoire", () => {
  it("village", () => {
    const game = new TestGame([L, V, V, V, V, V]);
    game.night({ loups: "b" });
    game.vote("a");
    expect(game.state).toMatchObject({ stage: "fin", winner: { side: "village", players: [..."bcdef"] } });
    expect(game.step).toBeNull();
  });
  it("loups, en laissant le narrateur décider d'arrêter plus tôt", () => {
    const game = new TestGame([L, L, V, V, V, V, V]);
    game.night({ loups: "c" });
    game.vote("d");
    game.night({ loups: "e" });
    game.skip();
    expect(game.key).toBe("fin-anticipee");
    const proposed = game.events;
    game.do("fin-anticipee", "terminer");
    expect(game.state.winner).toEqual({ side: "loups", players: ["a", "b"] });
    game.events = proposed;
    game.do("fin-anticipee", "continuer").do("vote", "f").skip();
    game.do("fin-anticipee", "continuer");
    game.night({ loups: "g" });
    game.skip();
    expect(game.state.winner?.side).toBe("loups");
  });
  it("cas 15 : le couple loup et villageois, seuls survivants", () => {
    const game = new TestGame([L, "cupidon", V, V, V, V]);
    game.night({ cupidon: ["a", "c"], loups: "b" });
    game.vote("d");
    game.night({ loups: "e" });
    game.vote("f");
    expect(game.state.winner).toEqual({ side: "amoureux", players: ["a", "c"] });
  });
  it("un couple du même camp ne gagne pas seul", () => {
    const game = new TestGame([L, "cupidon", V, V, V, V]);
    game.night({ cupidon: ["c", "d"], loups: "b" });
    game.vote("a");
    expect(game.state.winner?.side).toBe("village");
  });
  it("personne : le dernier loup et le Chasseur s'emportent", () => {
    const game = new TestGame([L, "chasseur", V, V, V, V]);
    game.night({ loups: "c" });
    game.vote("d");
    game.night({ loups: "e" });
    game.vote("f");
    game.do("fin-anticipee", "continuer");
    game.night({ loups: "b" });
    game.skip().do("chasseur", "a").skip();
    expect(game.state.winner).toEqual({ side: "personne", players: [] });
  });
  it("attend le tir du Chasseur avant de conclure", () => {
    const game = new TestGame([L, "chasseur", V, V, V, V]);
    game.night({ loups: "c" });
    game.vote("b");
    expect(game.key).toBe("chasseur");
    game.do("chasseur", "a").skip();
    expect(game.state.winner?.side).toBe("village");
  });
});

describe("annuler et corriger", () => {
  it("cas 17 : annuler puis refaire donne le même état", () => {
    const game = new TestGame(classic, { captain: true });
    const cards = game.events.length;
    game.night({ loups: "e", "potion-mort": "f" });
    game.do("matin").do("chasseur", "a").do("annonce").do("election", "g").do("vote", "g").do("annonce").do("succession", "h");
    for (let events = game.events; events.length > cards; events = undo(events)!) {
      const before = undo(events)!;
      expect(before).toHaveLength(events.length - 1);
      expect(replay([...before, events.at(-1)!])).toEqual(replay(events));
    }
    expect(undo(game.events.slice(0, cards))).toBeNull();
  });
  it("annule une mort de la nuit et tout ce qu'elle a provoqué", () => {
    const game = new TestGame(classic);
    game.do("voyante", "a").do("vision").do("loups", "e").do("potion-vie").do("potion-mort");
    expect(game.dead).toBe("e");
    game.events = undo(undo(game.events)!)!;
    game.do("potion-vie", "e").do("potion-mort");
    expect(game.dead).toBe("");
  });
  it("corrige à la main un joueur ou le Capitaine", () => {
    const game = new TestGame(classic, { captain: true });
    game.night({ loups: "e" });
    game.do("matin");
    expect(game.key).toBe("chasseur");
    game.events = [...game.events, { type: "correct", id: "e", alive: true }];
    expect(game.state.deaths).toEqual([]);
    expect(game.key).toBe("election");
    game.do("election", "f");
    game.events = [...game.events, { type: "correct", id: "f", alive: false }];
    expect(game.state).toMatchObject({ captain: null, alive: [..."abcdegh"] });
    game.events = [...game.events, { type: "captain", id: "g" }];
    expect(game.state.captain).toBe("g");
    expect(() => replay([...game.events, { type: "captain", id: "f" }])).toThrow();
    expect(undo(game.events)).toHaveLength(game.events.length - 1);
  });
});

it("le journal raconte chaque choix, avec son moment et son auteur", () => {
  const game = new TestGame(classic);
  game.do("voyante", "a").do("vision").do("loups", "f").do("potion-vie").do("potion-mort", "b");
  game.do("matin");
  game.events = [...game.events, { type: "correct", id: "b", alive: true }, { type: "captain", id: "c" }];
  game.do("vote", "a");
  expect(journal(game.events)).toEqual([
    { when: "nuit 1", key: "voyante", actors: ["c"], picked: ["a"] },
    { when: "nuit 1", key: "loups", actors: ["a", "b"], picked: ["f"] },
    { when: "nuit 1", key: "potion-vie", actors: ["d"], picked: [] },
    { when: "nuit 1", key: "potion-mort", actors: ["d"], picked: ["b"] },
    { when: "jour 1", key: "en-vie", actors: [], picked: ["b"] },
    { when: "jour 1", key: "capitaine", actors: [], picked: ["c"] },
    { when: "jour 1", key: "vote", actors: [], picked: ["a"] },
  ]);
});

it("cas 12 : les voisins sautent les morts et le dernier touche le premier", () => {
  const { state } = new TestGame(classic);
  expect(neighbours(state, "a")).toEqual(["h", "b"]);
  expect(neighbours({ ...state, alive: [..."acdefg"] }, "a")).toEqual(["g", "c"]);
  expect(neighbours({ ...state, alive: ["a", "c"] }, "a")).toEqual(["c"]);
  expect(neighbours({ ...state, alive: ["a"] }, "a")).toEqual([]);
});

it("l'étape en cours est toujours jouable", () => {
  const game = new TestGame(classic);
  expect(compositionProblem(8, classic)).toBeNull();
  expect(currentStep(game.state)).toEqual(game.step);
});

describe("phrase pour rendormir", () => {
  it("se lit au début de l'étape suivante, matin compris", () => {
    const game = new TestGame([L, "cupidon", "salvateur", V, V, V, V, V]);
    expect(pendingSleep(game.events)).toBeUndefined();
    game.do("cupidon", "d", "e");
    expect(pendingSleep(game.events)).toBe("Cupidon se rendort.");
    game.do("amoureux").do("salvateur", "d");
    expect(pendingSleep(game.events)).toBe("Le Salvateur se rendort.");
    game.do("loups", "f");
    expect(game.key).toBe("matin");
    expect(pendingSleep(game.events)).toBe("Les Loups-Garous se rendorment.");
    game.do("matin");
    expect(pendingSleep(game.events)).toBeUndefined();
  });
  it("survit à une correction faite entre deux", () => {
    const game = new TestGame([L, "salvateur", V, V, V, V, V, V]).do("salvateur", "d");
    expect(pendingSleep([...game.events, { type: "captain", id: "c" }])).toBe("Le Salvateur se rendort.");
  });
  it("attend sur un écran à part si le joueur vient de regarder le téléphone", () => {
    const game = new TestGame([L, "voyante", V, V, V, V, V, V]).do("voyante", "a");
    expect(game.step).toMatchObject({ key: "vision", screenShown: true, sleep: "La Voyante se rendort." });
    game.do("vision");
    expect(game.key).toBe("loups");
    expect(pendingSleep(game.events)).toBeUndefined();
  });
  it("concerne tous les rôles à qui le narrateur montre l'écran", () => {
    const { state: start } = new TestGame(classic);
    const state = { ...start, night: { ...start.night, answers: { renard: [] } } };
    const told = sheets.flatMap((r) => r.night ?? []).filter((a) => a.notes?.(state).some((n) => n.includes("l’écran")));
    expect(told.map((a) => a.key).sort()).toEqual(["comedien", "gitane", "voleur"]);
    expect(told.every((a) => a.screenShown)).toBe(true);
  });
});

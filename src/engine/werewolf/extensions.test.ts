import { describe, expect, it } from "vitest";
import { randomInt } from "@/lib/random";
import { balance, centerCards, compositionProblem, drawComposition, styles } from "./composition";
import { createGame, replay, undo } from "./game";
import { roleOf, roles } from "./roles";
import { canVote, tally } from "./day";
import { TestGame } from "./testing";
import type { RoleId } from "./types";

const L: RoleId = "loup-garou", V: RoleId = "villageois";
const outcomes = (game: TestGame) => game.state.report.map((r) => `${r.player}:${r.outcome}`);

describe("Salvateur", () => {
  const roles: RoleId[] = [L, L, "salvateur", "sorciere", V, V, V, V, V];
  it("bloque les loups, mais jamais deux nuits de suite sur le même joueur", () => {
    const game = new TestGame(roles);
    game.night({ salvateur: "e", loups: "e" });
    expect(game.dead).toBe("");
    expect(outcomes(game)).toEqual(["e:shielded"]);
    game.vote();
    expect(game.step!.choice).toMatchObject({ from: [..."abcdfghi"], min: 0 });
    game.night({ salvateur: "c" });
    game.vote();
    expect(game.step!.choice).toMatchObject({ from: [..."abdefghi"] });
  });
  it("cas 2 : la potion de mort passe la protection", () => {
    const game = new TestGame(roles);
    game.night({ salvateur: "e", loups: "e", "potion-mort": "e" });
    expect(game.dead).toBe("e");
  });
});

describe("Ancien", () => {
  const roles: RoleId[] = [L, L, "ancien", "sorciere", "voyante", "chasseur", V, V, V];
  it("cas 3 : survit à la première attaque seulement", () => {
    const game = new TestGame(roles);
    game.night({ loups: "c" });
    expect(game.dead).toBe("");
    expect(outcomes(game)).toEqual(["c:survived"]);
    game.vote();
    game.night({ loups: "c" });
    expect(game.dead).toBe("c");
    expect(game.state.powerless).toEqual([]);
  });
  it("garde sa vie quand la Sorcière le sauve", () => {
    const game = new TestGame(roles);
    game.night({ loups: "c", "potion-vie": "c" });
    game.vote();
    game.night({ loups: "c" });
    expect(outcomes(game)).toEqual(["c:survived"]);
  });
  it("cas 4 : éliminé par le village, tout le village perd ses pouvoirs", () => {
    const game = new TestGame(roles);
    game.night();
    game.vote("c");
    expect(game.night({ loups: "f" })).toEqual(["loups"]);
    // Le Chasseur ne tire plus.
    expect(game.skip().key).toBe("vote");
  });
  it("cas 4 : rôles cachés, on continue de faire semblant", () => {
    const game = new TestGame(roles, { revealRoles: false });
    game.night();
    game.vote("c");
    expect(game.night()).toEqual(["(voyante)", "loups", "(potion-vie)"]);
  });
  it("la potion et le tir du Chasseur ont le même effet que le vote", () => {
    const potion = new TestGame(roles);
    potion.night({ "potion-mort": "c" });
    expect(potion.state.powerless).toContain("e");
    const shot = new TestGame(roles);
    shot.night();
    shot.vote("f").do("chasseur", "c");
    expect(shot.state.powerless).toContain("d");
  });
});

describe("Bouc émissaire", () => {
  const roles: RoleId[] = [L, L, "bouc-emissaire", V, V, V, V, V, V];
  it("cas 13 : meurt à l'égalité, puis choisit les votants du lendemain", () => {
    const game = new TestGame(roles, { captain: true });
    game.night();
    game.do("matin").do("election", "d").do("vote", "d", "e").do("annonce");
    expect(game.dead).toBe("c");
    expect(game.step!.choice).toMatchObject({ from: [..."abdefghi"], min: 1, max: 8 });
    game.do("bouc-emissaire", "a", "e");
    game.night();
    expect([..."abdefghi"].filter((id) => canVote(game.state, id))).toEqual(["a", "e"]);
    expect(tally(game.state, { a: "e", b: "a", d: "a", e: "a" }).counts).toEqual({ e: 1, a: 1 });
    game.vote();
    game.night();
    expect([..."abdefghi"].every((id) => canVote(game.state, id))).toBe(true);
  });
  it("cas 13 : une fois mort, on revote", () => {
    const game = new TestGame(roles);
    game.night({ loups: "c" });
    game.skip().do("vote", "a", "e");
    expect(game.key).toBe("second-vote");
  });
  it("éliminé normalement, il ne choisit personne", () => {
    const game = new TestGame(roles);
    game.night();
    game.vote("c");
    expect(game.state.stage).toBe("nuit");
  });
});

describe("Idiot du village", () => {
  const roles: RoleId[] = [L, L, "idiot", "chasseur", V, V, V, V];
  it("survit au premier vote, perd sa voix et le titre de Capitaine", () => {
    const game = new TestGame(roles, { captain: true });
    game.night();
    game.do("matin").do("election", "c").do("vote", "c");
    expect(game.step).toMatchObject({ key: "idiot", actors: ["c"] });
    game.do("idiot");
    expect(game.dead).toBe("");
    expect(game.state).toMatchObject({ captain: null, stage: "nuit" });
    expect(canVote(game.state, "c")).toBe(false);
    game.night();
    game.vote("c");
    expect(game.dead).toBe("c");
  });
  it("meurt normalement la nuit ou sous le tir du Chasseur", () => {
    const game = new TestGame(roles);
    game.night({ loups: "c" });
    expect(game.dead).toBe("c");
    const shot = new TestGame(roles);
    shot.night({ loups: "d" });
    shot.skip().do("chasseur", "c");
    expect(shot.dead).toBe("cd");
  });
});

describe("Corbeau", () => {
  it("ajoute deux voix au vote suivant, pas au-delà", () => {
    const game = new TestGame([L, L, "corbeau", V, V, V, V, V, V]);
    game.night({ corbeau: "e" });
    expect(game.step!.news).toEqual([{ key: "corbeau", player: "e" }]);
    expect(tally(game.state, { a: "d" })).toEqual({ counts: { e: 2, d: 1 }, top: ["e"] });
    game.vote();
    game.night();
    expect(tally(game.state, { a: "d" }).counts).toEqual({ d: 1 });
  });
  it("n'accuse pas un mort", () => {
    const game = new TestGame([L, L, "corbeau", V, V, V, V, V, V]);
    game.night({ corbeau: "e", loups: "e" });
    expect(game.step!.news).toEqual([]);
    expect(tally(game.state, {}).top).toEqual([]);
  });
});

it("Villageois-Villageois : son nom est donné dès le début", () => {
  const game = new TestGame([L, "villageois-villageois", "voyante", V, V, V, V, V]);
  expect(game.step).toMatchObject({ key: "villageois-villageois", actors: ["b"] });
  expect(game.night()[1]).toBe("voyante");
});

describe("Renard", () => {
  const roles: RoleId[] = [L, L, V, V, "renard", V, V, V, V, V];
  it("cas 12 : flaire le joueur et ses voisins vivants, autour de la table", () => {
    const game = new TestGame(roles);
    game.do("renard", "j");
    expect(game.step).toMatchObject({ key: "flair", flair: { players: ["j", "i", "a"], wolf: true } });
    game.night();
    expect(game.state.powerless).toEqual([]);
  });
  it("perd son pouvoir s'il ne sent aucun loup, et on fait semblant ensuite", () => {
    const game = new TestGame(roles);
    game.do("renard", "g");
    expect(game.step).toMatchObject({ flair: { players: ["g", "f", "h"], wolf: false } });
    game.night();
    game.vote();
    expect(game.night()).toEqual(["(renard)", "loups"]);
  });
});

describe("Montreur d'ours", () => {
  it("cas 12 : grogne pour un voisin vivant, une fois les morts sautés", () => {
    const game = new TestGame([L, L, V, "montreur-ours", V, V, V, V, V, V]);
    game.night();
    expect(game.step!.news).toEqual([{ key: "ours", growls: false }]);
    game.vote();
    game.night({ loups: "c" });
    expect(game.step!.news).toEqual([{ key: "ours", growls: true }]);
    game.vote();
    game.night({ loups: "d" });
    expect(game.step!.news).toEqual([]);
  });
  it("grogne quand son maître est infecté", () => {
    const game = new TestGame([L, "infect-pere", V, V, V, "montreur-ours", V, V, V, V, V, V]);
    game.night({ loups: "f", "infect-pere": "f" });
    expect(game.step!.news).toEqual([{ key: "ours", growls: true }]);
  });
});

describe("Chevalier à l'épée rouillée", () => {
  const roles: RoleId[] = [L, V, V, "chevalier", V, L, V, V, L, V];
  it("cas 11 : le premier loup à sa gauche meurt la nuit suivante", () => {
    const game = new TestGame(roles);
    game.night({ loups: "d" });
    expect(game.dead).toBe("d");
    game.vote();
    game.night();
    expect(game.dead).toBe("df");
    expect(outcomes(game)).toEqual(["f:delayed"]);
  });
  it("sans effet s'il meurt au vote", () => {
    const game = new TestGame(roles);
    game.night();
    game.vote("d");
    expect(game.state.delayed).toEqual([]);
  });
});

describe("Juge bègue", () => {
  const roles: RoleId[] = [L, L, "juge-begue", V, V, V, V, V, V];
  it("déclenche un second vote le même jour, une seule fois", () => {
    const game = new TestGame(roles);
    expect(game.night()).toEqual(["juge-begue", "loups"]);
    game.skip();
    expect(game.step!.judge).toBe(true);
    game.judge();
    expect(game.step!.judge).toBe(false);
    game.vote("d");
    expect(game.key).toBe("vote");
    game.vote("e");
    expect(game.dead).toBe("de");
    expect(game.state.stage).toBe("nuit");
    game.night();
    game.skip();
    expect(game.step!.judge).toBe(false);
    expect(() => game.judge()).toThrow();
  });
  it("accepte deux votes blancs de suite, et s'annule", () => {
    const game = new TestGame(roles);
    game.night();
    game.skip().judge();
    expect(replay(undo(game.events)!).judge).toBe(false);
    game.vote().vote();
    expect(game.state.stage).toBe("nuit");
  });
});

describe("Sœurs et Frères", () => {
  it("se réveillent les nuits impaires", () => {
    const game = new TestGame([L, L, "deux-soeurs", "deux-soeurs", "trois-freres", "trois-freres", "trois-freres", V, V, V]);
    expect(game.night()).toEqual(["deux-soeurs", "trois-freres", "loups"]);
    game.vote();
    expect(game.night()).toEqual(["loups"]);
    game.vote("c");
    // Une Sœur seule n'a plus personne à retrouver.
    expect(game.night()).toEqual(["trois-freres", "loups"]);
  });
  it("vont par deux et par trois", () => {
    const with_ = (...special: RoleId[]) => compositionProblem(10, [L, L, ...special, ...Array<RoleId>(8 - special.length).fill(V)]);
    expect(with_("deux-soeurs")).toBe("incomplete");
    expect(with_("trois-freres", "trois-freres")).toBe("incomplete");
    expect(with_("deux-soeurs", "deux-soeurs", "trois-freres", "trois-freres", "trois-freres")).toBeNull();
  });
});

describe("Grand Méchant Loup", () => {
  const roles: RoleId[] = [L, "grand-mechant", "sorciere", V, V, V, V, V, V, V];
  it("cas 10 : dévore une seconde victime tant qu'aucun loup n'est mort", () => {
    const game = new TestGame(roles);
    game.do("loups", "d");
    expect(game.step).toMatchObject({ key: "grand-mechant", choice: { from: [..."cefghij"] } });
    game.do("grand-mechant", "e");
    expect(game.step!.choice).toMatchObject({ from: ["d", "e"], max: 1 });
    game.night();
    expect(game.dead).toBe("de");
    game.vote("a");
    expect(game.night()).toEqual(["loups", "potion-vie", "potion-mort"]);
  });
});

describe("Infect Père des Loups", () => {
  const roles: RoleId[] = [L, "infect-pere", "salvateur", "ancien", "voyante", "sorciere", V, V, V, V, V, V];
  it("transforme la victime, qui garde son rôle et chasse avec les loups", () => {
    const game = new TestGame(roles);
    game.do("voyante", "a").do("vision").do("salvateur").do("loups", "e").do("infect-pere", "e");
    // La Sorcière ne voit pas une victime infectée.
    expect(game.step!.choice).toMatchObject({ from: [] });
    game.night();
    expect(game.dead).toBe("");
    expect(outcomes(game)).toEqual(["e:infected"]);
    expect(game.state.camps.e).toBe("loups");
    game.vote();
    expect(game.night()).toEqual(["voyante", "vision", "salvateur", "loups", "(infect-pere)", "potion-vie", "potion-mort"]);
  });
  it("cas 7 : sans effet sur un joueur protégé, et le pouvoir est perdu", () => {
    const game = new TestGame(roles);
    game.night({ salvateur: "e", loups: "e", "infect-pere": "e" });
    expect(outcomes(game)).toEqual(["e:shielded"]);
    expect(game.state.camps.e).toBe("village");
    expect(game.state.used.b).toEqual(["infection"]);
  });
  it("cas 8 : coûte sa vie à l'Ancien sans l'infecter", () => {
    const game = new TestGame(roles);
    game.night({ loups: "d", "infect-pere": "d" });
    expect(outcomes(game)).toEqual(["d:survived"]);
    expect(game.state.camps.d).toBe("village");
    game.vote();
    game.night({ loups: "d" });
    expect(game.dead).toBe("d");
  });
});

describe("Loup-Garou Blanc", () => {
  const roles: RoleId[] = [L, "loup-blanc", L, V, V, V, V, V, V, V, V, V];
  it("chasse avec les loups et peut en dévorer un les nuits paires", () => {
    const game = new TestGame(roles);
    expect(game.step).toMatchObject({ key: "loups", actors: ["a", "b", "c"] });
    expect(game.night()).toEqual(["loups"]);
    game.vote();
    game.do("loups", "d");
    expect(game.step).toMatchObject({ key: "loup-blanc", choice: { from: ["a", "c"], min: 0 } });
    game.do("loup-blanc", "a");
    expect(game.dead).toBe("ad");
  });
  it("cas 16 : gagne seul, et empêche les loups et le village de gagner avant", () => {
    const game = new TestGame([L, "loup-blanc", V, V, V, V]);
    game.night({ loups: "c" });
    game.vote("d");
    game.night({ loups: "e", "loup-blanc": "a" });
    game.skip();
    // Un villageois et le Loup Blanc : ni le village ni les loups n'ont gagné, et pas de fin anticipée.
    expect(game.key).toBe("vote");
    game.vote();
    game.night({ loups: "f" });
    game.skip();
    expect(game.state.winner).toEqual({ side: "loup-blanc", players: ["b"] });
  });
});

describe("Enfant sauvage et Chien-Loup", () => {
  it("cas 9 : l'Enfant sauvage devient loup quand son modèle meurt", () => {
    const game = new TestGame([L, L, "enfant-sauvage", V, V, V, V, V, V]);
    game.night({ "enfant-sauvage": "d", loups: "d" });
    expect(game.state.camps.c).toBe("loups");
    expect(game.step!.turned).toEqual(["c"]);
    game.vote();
    expect(game.step).toMatchObject({ key: "loups", actors: ["a", "b", "c"] });
  });
  it("le Chien-Loup choisit son camp la première nuit", () => {
    const roles: RoleId[] = [L, L, "chien-loup", V, V, V, V, V, V];
    const wolf = new TestGame(roles);
    wolf.do("chien-loup", "loups");
    expect(wolf.step).toMatchObject({ key: "loups", actors: ["a", "b", "c"] });
    const dog = new TestGame(roles);
    dog.do("chien-loup", "village");
    expect(dog.step).toMatchObject({ actors: ["a", "b"] });
  });
});

describe("Servante dévouée", () => {
  const roles: RoleId[] = [L, L, "servante", "sorciere", "cupidon", "ange", V, V, V, V];
  it("cas 14 : prend le rôle avec des potions neuves, sans révéler ni déclencher le mort", () => {
    const game = new TestGame(roles);
    game.night({ loups: "g", "potion-vie": "g", "potion-mort": "h" });
    game.skip().do("vote", "d");
    expect(game.step).toMatchObject({ key: "servante", actors: ["c"], bluff: false });
    game.do("servante", "oui").skip();
    expect(game.dead).toBe("dh");
    expect(game.state).toMatchObject({ roles: { c: "sorciere" }, veiled: ["d"] });
    expect(game.night({ loups: "g" })).toEqual(["loups", "potion-vie", "potion-mort"]);
    expect(game.step!.key).toBe("matin");
    // Déjà utilisée : la question n'est plus posée.
    game.vote("i");
    expect(game.dead).toBe("dghi");
  });
  it("refuse : le vote suit son cours", () => {
    const game = new TestGame(roles);
    game.night();
    game.skip().do("vote", "d").do("servante", "non").skip();
    expect(game.dead).toBe("d");
    expect(game.state.roles.c).toBe("servante");
  });
  it("ne peut pas agir si elle est Amoureuse : on fait semblant", () => {
    const game = new TestGame(roles);
    game.night({ cupidon: ["c", "g"] });
    game.skip().do("vote", "d");
    expect(game.step).toMatchObject({ key: "servante", bluff: true, actors: [] });
  });
  it("prive l'Ange de sa victoire et le Capitaine nomme son successeur", () => {
    const game = new TestGame(roles, { captain: true });
    game.night();
    game.do("matin").do("election", "f").do("vote", "f").do("servante", "oui").do("annonce");
    expect(game.key).toBe("succession");
    game.do("succession", "a");
    expect(game.state).toMatchObject({ stage: "nuit", winner: null });
  });
  it("prend un loup et rejoint la meute", () => {
    const game = new TestGame(roles);
    game.night({ cupidon: ["g", "h"] });
    game.skip().do("vote", "a").do("servante", "oui").skip();
    expect(game.step).toMatchObject({ key: "loups", actors: ["b", "c"] });
  });
});

describe("Comédien", () => {
  const roles: RoleId[] = [L, L, "comedien", V, V, V, V, V, V, V, V, V];
  const game = () => new TestGame(roles, {}, [], ["voyante", "renard", "chasseur"]);
  it("joue aussitôt le pouvoir choisi, puis le perd", () => {
    const g = game();
    expect(g.night({ comedien: "voyante" })).toEqual(["comedien", "voyante", "vision", "loups"]);
    g.vote();
    expect(g.step!.choice).toMatchObject({ type: "roles", from: ["renard", "chasseur"], min: 0 });
    expect(g.night({ comedien: "renard", renard: "g" })).toEqual(["comedien", "renard", "flair", "loups"]);
    // Il ne perd pas ses autres rôles si le Renard ne sent rien.
    expect(g.state.powerless).toEqual([]);
    g.vote();
    g.night({ comedien: "chasseur" });
    g.vote("c");
    expect(g.key).toBe("chasseur");
  });
  it("n'emprunte que des rôles absents, sans ceux du Voleur", () => {
    for (let i = 0; i < 50; i++) {
      const composition: RoleId[] = [L, L, "comedien", "voleur", "voyante", V, V, V, V, V, V, V];
      const state = replay(createGame([..."abcdefghijkl"], composition, { captain: false, revealRoles: true }, randomInt));
      expect(state.troupe).toHaveLength(3);
      for (const id of state.troupe) expect([...composition, ...state.center]).not.toContain(id);
    }
  });
});

describe("Gitane", () => {
  const roles: RoleId[] = [L, L, L, "gitane", "voyante", V, V, V, V, V, V, V];
  it("reçoit une réponse publique, chaque question une seule fois", () => {
    const game = new TestGame(roles);
    game.do("voyante", "a").do("vision").do("loups", "e");
    // Ni Capitaine, ni solitaire, ni Amoureux : trois questions sans objet.
    expect(game.step!.choice).toMatchObject({ type: "options", from: ["trois-loups", "voyante-en-vie"], min: 0 });
    game.do("gitane", "voyante-en-vie");
    expect(game.step!.news).toEqual([{ key: "esprits", question: "voyante-en-vie", answer: false }]);
    game.vote();
    expect(game.night({ gitane: "trois-loups" })).toContain("gitane");
    expect(game.step!.news).toEqual([{ key: "esprits", question: "trois-loups", answer: true }]);
    game.vote();
    expect(game.night()).toEqual(["loups", "(gitane)"]);
  });
  it("sait répondre sur le Capitaine et les Amoureux", () => {
    const game = new TestGame([L, L, "gitane", "cupidon", V, V, V, V, V, V, V], { captain: true });
    game.night({ cupidon: ["a", "e"], gitane: "couple-uni" });
    expect(game.step!.news).toEqual([{ key: "esprits", question: "couple-uni", answer: false }]);
    game.do("matin").do("election", "c").do("vote");
    game.night({ gitane: "capitaine-entoure" });
    expect(game.step!.news).toEqual([{ key: "esprits", question: "capitaine-entoure", answer: true }]);
  });
});

describe("Joueur de Flûte", () => {
  it("cas 16 : gagne quand tous les autres vivants sont charmés", () => {
    const game = new TestGame([L, "joueur-flute", V, V, V, V]);
    game.do("loups", "c");
    expect(game.step!.choice).toMatchObject({ from: [..."acdef"], min: 2, max: 2 });
    game.do("joueur-flute", "a", "d");
    expect(game.step).toMatchObject({ key: "charmes", actors: ["a", "d"] });
    game.do("charmes");
    game.vote("e");
    game.night({ "joueur-flute": "f" });
    game.skip();
    expect(game.state.winner).toEqual({ side: "flute", players: ["b"] });
  });
  it("infecté, il ne gagne plus seul", () => {
    const game = new TestGame([L, "joueur-flute", "infect-pere", V, V, V, V]);
    game.night({ loups: "b", "infect-pere": "b", "joueur-flute": ["a", "c"] });
    game.vote();
    game.night({ "joueur-flute": ["d", "e"] });
    game.vote();
    game.night({ "joueur-flute": ["f", "g"] });
    game.skip();
    expect(game.state.winner).toBeNull();
  });
});

describe("Ange", () => {
  const roles: RoleId[] = [L, L, "ange", V, V, V, V, V, V];
  it("cas 16 : gagne s'il meurt la première nuit ou le premier jour", () => {
    for (const night of [true, false]) {
      const game = new TestGame(roles);
      game.night(night ? { loups: "c" } : {});
      if (night) game.skip();
      else game.vote("c");
      expect(game.state.winner).toEqual({ side: "ange", players: ["c"] });
    }
  });
  it("devient un villageois ensuite", () => {
    const game = new TestGame(roles);
    game.night();
    game.vote();
    expect(game.state.camps.c).toBe("village");
    game.night({ loups: "c" });
    game.skip();
    expect(game.state.winner).toBeNull();
  });
  it("cas 16 : deux conditions à la fois, l'Ange passe avant le village", () => {
    const game = new TestGame([L, "ange", "chasseur", V, V, V, V]);
    game.night({ loups: "c" });
    game.skip().do("chasseur", "a").skip();
    expect(game.state.winner?.side).toBe("village");
    const both = new TestGame([L, "ange", "cupidon", V, V, V, V]);
    both.night({ cupidon: ["a", "b"], loups: "b" });
    both.skip();
    expect(both.state.winner?.side).toBe("ange");
  });
});

describe("Abominable Sectaire", () => {
  it("cas 16 : gagne quand le groupe opposé est éliminé", () => {
    const game = new TestGame([L, "sectaire", V, V, V, V, V, V]);
    expect(game.step!.choice).toMatchObject({ from: [..."acdefgh"], min: 3, max: 7 });
    game.night({ sectaire: ["c", "d", "e"], loups: "c" });
    game.vote("d");
    game.night({ loups: "e" });
    game.skip();
    expect(game.state.winner).toEqual({ side: "sectaire", players: ["b"] });
  });
});

describe("composition avec les extensions", () => {
  const cards = (list: RoleId[], ok: (id: RoleId) => boolean) => list.filter(ok).length;
  it("compte 31 rôles, tous atteignables par le tirage Chaos", () => {
    expect(roles).toHaveLength(31);
    const seen = new Set<RoleId>();
    for (let i = 0; i < 4000 && seen.size < 31; i++) drawComposition(12 + (i % 13), "chaos", randomInt).forEach((id) => seen.add(id));
    expect(roles.filter((r) => !seen.has(r.id)).map((r) => r.id)).toEqual([]);
  });
  it("respecte les styles, les groupes et le nombre de solitaires", () => {
    for (let n = 6; n <= 24; n++) for (const style of styles) for (let k = 0; k < 40; k++) {
      const drawn = drawComposition(n, style, randomInt);
      const label = `${n} ${style} ${drawn}`;
      expect(compositionProblem(n, drawn), label).toBeNull();
      const solitary = cards(drawn, (id) => roleOf(id).camp === "solitaire");
      expect(solitary, label).toBeLessThanOrEqual(style === "decouverte" ? 0 : n <= 17 ? 1 : 2);
      const extensions = cards(drawn, (id) => roleOf(id).group !== "base");
      if (style === "decouverte") expect(extensions, label).toBe(0);
      // « Presque tout le monde peut avoir un pouvoir. »
      if (style === "chaos" && n >= 10) expect(cards(drawn, (id) => id === V), label).toBeLessThanOrEqual(Math.ceil(n * 0.4));
      if (style === "equilibre") expect(extensions, label).toBeLessThanOrEqual(Math.ceil(n / 4) + 2);
    }
  });
  it("compte les Sœurs et les Frères une seule fois dans l'équilibre", () => {
    expect(balance(["deux-soeurs", "deux-soeurs"]).score).toBe(4);
    expect(balance(["trois-freres", "trois-freres", "trois-freres"]).score).toBe(6);
  });
  it("ne met pas de Sœurs, de Frères ni de Villageois-Villageois au centre", () => {
    for (let i = 0; i < 300; i++) {
      const [, card] = centerCards([L, "voleur", V, V, V, V, V, V], randomInt);
      expect(["deux-soeurs", "trois-freres", "villageois-villageois"]).not.toContain(card);
    }
  });
});

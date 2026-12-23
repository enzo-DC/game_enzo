import { describe, expect, it } from "vitest";
import { checkPair, drawPair, isGoodGuess, type WordPair } from "./words";

const pair = (id: string): WordPair => ({ id, words: [`${id}1`, `${id}2`] });

describe("réponse de Mister White", () => {
  const good = (guess: string, civil: string, other = "Zzz") => isGoodGuess(guess, { civil, undercover: other });
  it("ignore majuscules, accents, articles, pluriels et ponctuation", () => {
    expect(good("  le CAFE ", "Café")).toBe(true);
    expect(good("l'école", "École")).toBe(true);
    expect(good("des crêpes", "Crêpe")).toBe(true);
    expect(good("gateaux", "Gâteau")).toBe(true);
    expect(good("pomme-de-terre", "Pomme de terre")).toBe(true);
    expect(good("coeur", "Cœur")).toBe(true);
  });
  it("accepte une petite faute sur un mot assez long", () => {
    expect(good("chocolla", "Chocolat")).toBe(true);
    expect(good("elefant", "Éléphant")).toBe(true);
    expect(good("rat", "Chat")).toBe(false);
  });
  it("refuse le vide, un autre mot, et le mot des Undercovers même s'il ressemble", () => {
    expect(good("", "Café")).toBe(false);
    expect(good("le", "Café")).toBe(false);
    expect(good("Thé", "Café")).toBe(false);
    expect(good("Poisson", "Boisson", "Poisson")).toBe(false);
    expect(good("Boisson", "Boisson", "Poisson")).toBe(true);
  });
});

describe("tirage des paires", () => {
  const pool = [pair("a"), pair("b"), pair("c")];
  it("évite les paires jouées", () => {
    const { pair: drawn, played } = drawPair(pool, ["a", "c"], () => 0);
    expect(drawn.id).toBe("b");
    expect(played).toEqual(["a", "c", "b"]);
  });
  it("repart de zéro quand tout est joué, sans oublier les autres thèmes", () => {
    const { pair: drawn, played } = drawPair(pool, ["a", "autre", "b", "c"], () => 0);
    // La dernière jouée ne revient pas tout de suite.
    expect(drawn.id).toBe("a");
    expect(played).toEqual(["autre", "a"]);
  });
  it("tire au sort quel mot va aux Civils", () => {
    expect(drawPair([pair("a")], [], () => 0).pair).toEqual({ id: "a", civil: "a1", undercover: "a2" });
    const draws = [0, 1];
    expect(drawPair([pair("a")], [], () => draws.shift()!).pair).toEqual({ id: "a", civil: "a2", undercover: "a1" });
  });
  it("refuse une liste vide", () => expect(() => drawPair([], [], () => 0)).toThrow());
});

describe("paire ajoutée", () => {
  it("vérifie les deux mots", () => {
    expect(checkPair([], "Café", " ")).toBe("empty");
    expect(checkPair([], "Café", "le cafe")).toBe("same");
    expect(checkPair([], "a".repeat(31), "b")).toBe("long");
    expect(checkPair([{ id: "x", words: ["Thé", "Café"] }], "cafe", "THE")).toBe("duplicate");
    expect(checkPair([{ id: "x", words: ["Thé", "Café"] }], "cafe", "THE", "x")).toBeNull();
    expect(checkPair([], "Café", "Thé")).toBeNull();
  });
});

import { describe, expect, it } from "vitest";
import { addPlayer, checkName, FACE_COUNT, freeFace, movePlayer, presentPlayers, removePlayer, renamePlayer, setFace, setPresent, withFaces, type Player } from "./players";

const table = (...names: string[]): Player[] => names.reduce<Player[]>((list, n) => addPlayer(list, n, n), []);
const names = (list: Player[]) => list.map((p) => p.name);

describe("noms", () => {
  it("nettoie les espaces", () => expect(names(table("  Léa   B "))).toEqual(["Léa B"]));
  it("refuse un nom vide", () => expect(checkName([], "   ")).toBe("empty"));
  it("accepte 16 caractères, refuse 17, compte un accent ou un emoji pour un", () => {
    expect(checkName([], "a".repeat(16))).toBeNull();
    expect(checkName([], "a".repeat(17))).toBe("long");
    expect(checkName([], "👩‍🚀".repeat(16))).toBeNull();
    expect(checkName([], "e\u0301".repeat(16))).toBeNull();
  });
  it("refuse un doublon sans tenir compte des majuscules", () => {
    expect(checkName(table("Léa"), "LÉA ")).toBe("duplicate");
    expect(checkName(table("Léa"), "Lea")).toBeNull();
  });
  it("permet de renommer un joueur avec son propre nom", () => {
    expect(names(renamePlayer(table("Léa", "Tom"), "Léa", "léa"))).toEqual(["léa", "Tom"]);
  });
  it("lève une erreur si on force un nom invalide", () => {
    expect(() => addPlayer(table("Tom"), "tom", "x")).toThrow();
    expect(() => renamePlayer(table("Tom", "Léa"), "Léa", "Tom")).toThrow();
  });
});

describe("table", () => {
  it("déplace vers une position, bornée aux extrémités", () => {
    const list = table("A", "B", "C", "D");
    expect(names(movePlayer(list, "A", 2))).toEqual(["B", "C", "A", "D"]);
    expect(names(movePlayer(list, "D", 0))).toEqual(["D", "A", "B", "C"]);
    expect(names(movePlayer(list, "A", 99))).toEqual(["B", "C", "D", "A"]);
    expect(names(movePlayer(list, "A", -1))).toEqual(["A", "B", "C", "D"]);
    expect(movePlayer(list, "inconnu", 1)).toEqual(list);
    expect(names(list)).toEqual(["A", "B", "C", "D"]);
  });
  it("met de côté un absent sans le perdre", () => {
    const list = setPresent(table("A", "B"), "A", false);
    expect(names(presentPlayers(list))).toEqual(["B"]);
    expect(names(list)).toEqual(["A", "B"]);
  });
  it("supprime", () => expect(names(removePlayer(table("A", "B"), "A"))).toEqual(["B"]));
});

describe("têtes dessinées", () => {
  const faces = (list: Player[]) => list.map((p) => p.face);
  const crowd = (n: number) => table(...Array.from({ length: n }, (_, i) => `J${i}`));

  it("donne une tête différente à chacun tant qu'il en reste", () => {
    expect(new Set(faces(crowd(FACE_COUNT))).size).toBe(FACE_COUNT);
    const full = faces(crowd(FACE_COUNT + 4));
    expect(Math.max(...full.map((f) => full.filter((x) => x === f).length))).toBe(2);
  });
  it("complète une ancienne liste sans changer les têtes déjà données", () => {
    const old: Player[] = [{ id: "a", name: "A", present: true }, { id: "b", name: "B", present: true, face: 0 }, { id: "c", name: "C", present: true }];
    expect(faces(withFaces(old))).toEqual([1, 0, 2]);
  });
  it("prend la tête choisie, même déjà portée, et se change ensuite", () => {
    const list = addPlayer(crowd(2), "Zoé", "z", 0);
    expect(faces(list)).toEqual([0, 1, 0]);
    expect(faces(setFace(list, "z", 7))).toEqual([0, 1, 7]);
    expect(freeFace(list)).toBe(2);
  });
});

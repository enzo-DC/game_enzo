import "fake-indexeddb/auto";
import { beforeEach, describe, expect, it } from "vitest";
import { clearAll, clearGame, loadGame, loadOwnPairs, loadPlayedPairs, loadPlayers, loadSettings, saveGame, saveOwnPairs, savePlayedPairs, savePlayers, saveSettings } from ".";

const lea = { id: "1", name: "Léa", present: true };

beforeEach(clearAll);

describe("stockage", () => {
  it("part de vide", async () => {
    expect(await loadPlayers()).toEqual([]);
    expect(await loadGame("undercover")).toBeUndefined();
    expect(await loadSettings("undercover")).toBeUndefined();
  });
  it("garde les joueurs dans l'ordre", async () => {
    const list = [lea, { id: "2", name: "Tom", present: false, face: 4 }];
    await savePlayers(list);
    expect(await loadPlayers()).toEqual(list);
  });
  it("garde la dernière de plusieurs sauvegardes rapides", async () => {
    await Promise.all(["A", "B", "C"].map((name) => savePlayers([{ ...lea, name }])));
    expect((await loadPlayers())[0].name).toBe("C");
  });
  it("efface les photos d'une ancienne version", async () => {
    await savePlayers([{ ...lea, photo: "data:image/jpeg;base64,x" } as never]);
    expect(await loadPlayers()).toEqual([lea]);
    expect(await loadPlayers()).not.toHaveProperty("0.photo");
  });
  it("ignore des joueurs abîmés", async () => {
    await savePlayers([lea, { id: 3 } as never, null as never]);
    expect(await loadPlayers()).toEqual([lea]);
  });
  it("sépare les deux jeux", async () => {
    await saveGame("undercover", { events: [1] });
    await saveGame("loup-garou", { events: [2] });
    await saveSettings("undercover", { reveal: true });
    await clearGame("undercover");
    expect(await loadGame("undercover")).toBeUndefined();
    expect(await loadGame("loup-garou")).toEqual({ events: [2] });
    expect(await loadSettings("undercover")).toEqual({ reveal: true });
  });
  it("garde les mots ajoutés et les paires jouées, sans les données abîmées", async () => {
    const own = { id: "x", words: ["Café", "Thé"] as const };
    await saveOwnPairs([own, { id: "y", words: ["seul"] } as never]);
    await savePlayedPairs(["a", 3 as never, "b"]);
    expect(await loadOwnPairs()).toEqual([own]);
    expect(await loadPlayedPairs()).toEqual(["a", "b"]);
  });
  it("efface tout", async () => {
    await savePlayers([lea]);
    await saveGame("undercover", {});
    await clearAll();
    expect(await loadPlayers()).toEqual([]);
    expect(await loadGame("undercover")).toBeUndefined();
  });
});

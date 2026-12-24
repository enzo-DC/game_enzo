import type { Page } from "@playwright/test";
import { beginRound, createGame as createSpyGame, replay, type UndercoverEvent } from "../../src/engine/undercover/game";
import { createGame as createWolfGame, currentStep, replay as replayWolf, type WolfEvent } from "../../src/engine/werewolf/game";
import type { RoleId } from "../../src/engine/werewolf/types";
import { expect } from "./test";

const names = ["Ana", "Bob", "Cléo", "Dan", "Eva", "Fanny", "Gus", "Hugo", "Inès", "Jade", "Karim", "Léa", "Marc", "Nina", "Omar", "Paul", "Quentin", "Rose", "Sami", "Tom"];
/** Tirages toujours identiques, pour comparer deux captures. */
const seeded = (seed: number) => {
  let s = seed;
  return (max: number) => {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    return Math.floor((s / 2 ** 32) * max);
  };
};
const people = (count: number) => names.slice(0, count).map((name, i) => ({ id: `p${i}`, name, present: true, face: (i * 5) % 32 }));

/** Undercover : cartes à distribuer, ou déjà toutes vues. */
export function spyGame(count: number, word: string, dealt: boolean) {
  const players = people(count);
  const config = { undercovers: 1, whites: count > 3 ? 1 : 0, newWordEachRound: false, revealRoles: true };
  const events: UndercoverEvent[] = createSpyGame(players.map((p) => p.id), config, { civil: word, undercover: word, id: "x" }, seeded(3));
  if (dealt) {
    replay(events).turns.forEach((id, card) => events.push({ type: "pick", id, card }, { type: "seen", id }));
    events.push(beginRound(replay(events), seeded(5)));
  }
  return { "game:undercover": { players, events, themes: ["soiree"], own: false }, players };
}

/** Loup-Garou : chacun a vu sa carte, la première nuit commence. `until` : joue jusqu'à cette étape, avec ces réponses ou en ne faisant rien. */
export function wolfGame(roles: RoleId[], until?: string, answers: Record<string, string[]> = {}) {
  const players = people(roles.length);
  const events: WolfEvent[] = createWolfGame(players.map((p) => p.id), roles, { captain: false, revealRoles: true }, seeded(1));
  const free = (events[0] as Extract<WolfEvent, { type: "start" }>).deck.map((role, card) => ({ role, card }));
  roles.forEach((role, i) => {
    const [{ card }] = free.splice(free.findIndex((c) => c.role === role), 1);
    events.push({ type: "pick", id: `p${i}`, card }, { type: "seen", id: `p${i}` });
  });
  while (until) {
    const step = currentStep(replayWolf(events))!;
    if (step.key === until) break;
    const { choice } = step;
    events.push({ type: "answer", step: step.id, picked: answers[step.key] ?? (choice.type === "ack" ? [] : choice.from.slice(0, choice.min)) });
  }
  return { "game:loup-garou": { players, events }, players };
}

/** Remplace la sauvegarde du téléphone. */
export async function save(page: Page, saved: Record<string, unknown>) {
  await page.goto("/joueurs/");
  await expect(page.getByLabel("Nom du joueur")).toBeVisible();
  await page.evaluate(
    (entries) =>
      new Promise<void>((resolve, reject) => {
        const open = indexedDB.open("jeux-soiree");
        open.onerror = () => reject(open.error);
        open.onsuccess = () => {
          const change = open.result.transaction("kv", "readwrite");
          for (const [key, value] of Object.entries(entries)) change.objectStore("kv").put(value, key);
          change.oncomplete = () => { open.result.close(); resolve(); };
        };
      }),
    saved,
  );
}

/** Remplace la sauvegarde du téléphone, puis reprend la partie. */
export async function resume(page: Page, path: string, saved: Record<string, unknown>) {
  await save(page, saved);
  await page.goto(path);
  await page.getByRole("button", { name: "Reprendre la partie", exact: true }).click();
}

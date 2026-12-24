import type { Page } from "@playwright/test";
import { createGame, type WolfEvent } from "../../src/engine/werewolf/game";
import type { GameOptions, RoleId, Rng } from "../../src/engine/werewolf/types";
import { expect, test } from "./test";

const L: RoleId = "loup-garou", V: RoleId = "villageois";
const names = ["Ana", "Bob", "Cléo", "Dan", "Eva", "Fanny", "Gus", "Hugo", "Inès", "Jade", "Karim", "Léa", "Maximilien-Marie", "Nina", "Omar", "Paul"];
const button = (page: Page, name: string | RegExp) => page.getByRole("button", { name, exact: typeof name === "string" });
const tap = (page: Page, name: string | RegExp) => button(page, name).click();
const says = (page: Page, text: string | RegExp) => expect(page.getByText(text)).toBeVisible();

function seeded(seed: number): Rng {
  let s = seed;
  return (max) => {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    return Math.floor((s / 2 ** 32) * max);
  };
}

/** Ouvre une partie déjà distribuée : Ana a le premier rôle, Bob le deuxième… */
async function open(page: Page, roles: RoleId[], options: GameOptions, rng: Rng) {
  const players = roles.map((_, i) => ({ id: `p${i}`, name: names[i], present: true }));
  const events = createGame(players.map((p) => p.id), roles, options, rng);
  const start = events[0] as Extract<WolfEvent, { type: "start" }>;
  const free = start.deck.map((role, card) => ({ role, card }));
  for (const [i, role] of roles.entries()) {
    const [{ card }] = free.splice(free.findIndex((c) => c.role === role), 1);
    events.push({ type: "pick", id: `p${i}`, card }, { type: "seen", id: `p${i}` });
  }
  await page.goto("/loup-garou/");
  await expect(page.getByLabel("Nom du joueur")).toBeVisible();
  await page.evaluate((game) => new Promise<void>((resolve, reject) => {
    const request = indexedDB.open("jeux-soiree");
    request.onerror = () => reject(request.error);
    request.onsuccess = () => {
      const save = request.result.transaction("kv", "readwrite");
      save.objectStore("kv").put(game, "game:loup-garou");
      save.oncomplete = () => { request.result.close(); resolve(); };
      save.onerror = () => reject(save.error);
    };
  }), { players, events });
  await page.reload();
  await tap(page, "Reprendre la partie");
  await tap(page, "Je suis le narrateur");
}

async function choose(page: Page, name: string, action: string) {
  await page.getByRole("group", { name: "Joueurs" }).getByRole("button", { name }).click();
  await tap(page, action);
}

test("Renard, Ours, Corbeau, Juge et Servante dans la même partie", async ({ page }) => {
  test.setTimeout(60_000);
  await open(page, [L, "renard", V, "montreur-ours", L, "corbeau", "juge-begue", "servante", V, V], { captain: false, revealRoles: true }, seeded(1));

  await says(page, "me montre son signe secret");
  await tap(page, "Continuer");
  await choose(page, "Ana", "Flairer Ana");
  await says(page, "Lève le pouce");
  await expect(page.getByRole("list", { name: "Joueurs flairés" })).toHaveText("AnaJadeBob");
  await tap(page, "Continuer");
  await choose(page, "Inès", "Dévorer Inès");
  await choose(page, "Cléo", "Accuser Cléo");
  await tap(page, "Réveiller le village");
  await says(page, "L’ours grogne !");
  await says(page, "Le Corbeau accuse Cléo");
  await tap(page, "Continuer");
  await tap(page, "Passer au vote");
  await says(page, "Le Corbeau ajoute deux voix contre Cléo.");

  // Signe du Juge : annulé, puis refait, sans quitter l'écran du vote.
  await tap(page, "Autre résultat");
  await tap(page, "Le Juge a fait son signe");
  await says(page, "un second vote suivra");
  await tap(page, "Annuler");
  await tap(page, "Autre résultat");
  await tap(page, "Le Juge a fait son signe");
  await says(page, "un second vote suivra");
  await tap(page, "Autre résultat");
  await expect(button(page, "Il y a égalité")).toBeVisible();
  await expect(button(page, "Le Juge a fait son signe")).toBeHidden();
  await tap(page, "Revenir au vote");
  await choose(page, "Bob", "Éliminer Bob");

  // La Servante prend la carte du Renard, qui n'est pas révélée.
  await tap(page, "La Servante prend la carte");
  await says(page, "Son rôle reste secret.");
  await tap(page, "Montrer sa nouvelle carte à Hugo");
  await tap(page, "Je suis Hugo");
  await button(page, "Maintiens pour voir ta carte").focus();
  await page.keyboard.down("Enter");
  await expect(page.getByTestId("secret").locator("strong")).toHaveText("Renard");
  await page.keyboard.up("Enter");
  await tap(page, "C’est bon");
  await tap(page, "Je suis le narrateur");
  await tap(page, "Continuer");

  // Second vote, sans débat.
  await says(page, /Le Juge bègue exige un second vote/);
  await choose(page, "Ana", "Éliminer Ana");
  await tap(page, "Continuer");
  await expect(page.getByRole("heading", { name: "Nuit 2" })).toBeVisible();
  await says(page, /Le Renard se réveille/);
  await tap(page, "Table");
  await says(page, "Le Renard flaire : Ana");
  await says(page, "Le Juge bègue fait son signe");
  await says(page, /Mort, Servante dévouée, Rôle inconnu de la table/);
});

/** Joue au hasard jusqu'à la fin, en vérifiant chaque écran. */
async function autoplay(page: Page, rng: Rng) {
  const heard = new Set<string>();
  for (let i = 0; i < 700; i++) {
    await page.clock.runFor(400);
    const { wide, small, headings } = await page.evaluate(() => ({
      wide: document.documentElement.scrollWidth,
      small: [...document.querySelectorAll("button, a")]
        .filter((e) => { const r = e.getBoundingClientRect(); return r.width > 0 && (r.width < 48 || r.height < 48); })
        .map((e) => e.outerHTML.slice(0, 90)),
      headings: [...document.querySelectorAll("h2")].map((e) => e.textContent!),
    }));
    expect(wide, `trop large : ${headings}`).toBeLessThanOrEqual(320);
    expect(small, `boutons trop petits : ${headings}`).toEqual([]);
    headings.forEach((h) => heard.add(h));
    if (await button(page, "Rejouer avec les mêmes").isVisible()) return heard;

    const dock = page.locator("fieldset").last();
    const main = dock.locator(".btn:not(.btn-text)").last();
    const other = dock.locator(".btn-text, .btn-quiet");
    const choices = page.locator("[role=group] button[aria-pressed]");
    if (!(await main.isEnabled())) {
      const count = await choices.count();
      for (let k = 0; k < count && !(await main.isEnabled()); k++) await choices.nth(k).click();
    } else if (rng(5) === 0 && (await other.count()) > 0) {
      await other.first().click();
      continue;
    }
    await main.click();
  }
  throw new Error("Partie sans fin");
}

const games: [string, RoleId[], GameOptions, string[]][] = [
  ["les loups spéciaux et leurs adversaires", [L, "salvateur", "grand-mechant", "ancien", "infect-pere", "renard", "loup-blanc", "montreur-ours", "corbeau", "gitane", "juge-begue", "sorciere", "servante", "idiot"], { captain: true, revealRoles: true },
    ["Le Salvateur", "Le Grand Méchant Loup", "L’Infect Père", "Le Loup-Garou Blanc", "Le Corbeau", "La Gitane", "La Servante"]],
  ["les familles, les indécis et les solitaires", [L, "deux-soeurs", "deux-soeurs", "trois-freres", "trois-freres", "trois-freres", "comedien", "voleur", "enfant-sauvage", "chien-loup", "sectaire", "joueur-flute", "ange", "bouc-emissaire", "chevalier", "villageois-villageois"], { captain: false, revealRoles: false },
    ["Les Deux Sœurs", "Les Trois Frères", "Le Comédien", "L’Enfant sauvage", "Le Chien-Loup", "Le Sectaire", "Le Joueur de Flûte", "Villageois-Villageois", "Je touche l’épaule"]],
];
for (const [title, roles, options, expected] of games) {
  test(`une partie entière en 320 px : ${title}`, async ({ page }) => {
    test.setTimeout(90_000);
    const errors: string[] = [];
    page.on("pageerror", (e) => errors.push(e.message));
    await page.setViewportSize({ width: 320, height: 568 });
    await page.clock.install();
    const rng = seeded(7);
    await open(page, roles, options, rng);
    const heard = [...(await autoplay(page, rng))].join("\n");
    for (const text of expected) expect(heard).toContain(text);
    expect(errors).toEqual([]);
  });
}

test("les 31 cartes tiennent sur le plus petit téléphone", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 568 });
  await page.goto("/demo-roles/");
  const cards = page.getByTestId("cartes").getByRole("button");
  await expect(cards).toHaveCount(31);
  for (let i = 0; i < 31; i++) {
    await cards.nth(i).focus();
    await page.keyboard.down("Enter");
    const secret = page.getByTestId("secret");
    const [role, over] = await secret.evaluate((e) => [e.querySelector("strong")!.textContent, Math.max(e.scrollHeight - e.clientHeight, e.scrollWidth - e.clientWidth)]);
    expect.soft(over, `la carte ${role} déborde`).toBeLessThanOrEqual(0);
    await page.keyboard.up("Enter");
  }
});

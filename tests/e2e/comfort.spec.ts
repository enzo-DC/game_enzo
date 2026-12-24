import type { Page } from "@playwright/test";
import { resume, save, spyGame, wolfGame } from "./saved";
import { expect, test } from "./test";

const button = (page: Page, name: string | RegExp) => page.getByRole("button", { name, exact: typeof name === "string" });
const quit = (page: Page) => page.getByRole("dialog", { name: "Quitter la partie ?" });
const village = ["loup-garou", "loup-garou", "villageois", "villageois", "villageois", "chasseur", "villageois", "villageois"] as const;

test.use({ contextOptions: { reducedMotion: "reduce" } });

test("le geste « retour » demande avant de quitter, et garde le moment de la partie", async ({ page }) => {
  await page.goto("/");
  await resume(page, "/undercover/", spyGame(6, "Loup", true));
  await button(page, "Passer au vote").click();
  await button(page, "Bob").click();
  for (let i = 0; i < 2; i++) {
    await page.goBack();
    await expect(quit(page)).toBeVisible();
    await button(page, "Continuer à jouer").click();
    await expect(quit(page)).toBeHidden();
    await expect(button(page, "Éliminer Bob")).toBeVisible();
  }
  await page.goBack();
  await page.getByRole("link", { name: "Revenir à l’accueil" }).click();
  await expect(page).toHaveURL(/\/$/);
  await expect(page.getByRole("heading", { name: "Jeux de soirée" })).toBeVisible();
});

test("au Loup-Garou, « retour » ferme la table, puis demande avant de quitter", async ({ page }) => {
  await resume(page, "/loup-garou/", wolfGame([...village]));
  await button(page, "Je suis le narrateur").click();
  await button(page, "Table").click();
  await page.goBack();
  await expect(page.getByRole("heading", { name: "Nuit 1" })).toBeVisible();
  await expect(quit(page)).toBeHidden();
  await page.goBack();
  await expect(quit(page)).toBeVisible();
  // Partie abandonnée : « retour » marche de nouveau normalement, du premier coup.
  await button(page, "Abandonner la partie").click();
  await expect(quit(page)).toBeHidden();
  await expect.poll(() => page.evaluate(() => history.state?.partie)).toBeUndefined();
});

test("l'accueil montre la partie en cours, pas une partie finie", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByText("Démasque l’intrus")).toBeVisible();
  await save(page, { ...spyGame(6, "Loup", true), "game:loup-garou": { players: [], events: "abîmé" } });
  await page.goto("/");
  await expect(page.getByRole("link", { name: /Undercover.*Partie en cours/ })).toBeVisible();
  await expect(page.getByRole("link", { name: /Loup-Garou.*Survis à la nuit/ })).toBeVisible();

  await resume(page, "/undercover/", spyGame(3, "Loup", true));
  await button(page, "Passer au vote").click();
  await page.getByRole("group", { name: "Joueurs" }).getByRole("button").first().click();
  await button(page, /^Éliminer /).click();
  // À trois, la partie finit au premier vote.
  await expect(page.getByRole("heading", { name: "Fin de partie" })).toBeVisible();
  await page.goto("/");
  await expect(page.getByRole("link", { name: /Undercover.*Démasque l’intrus/ })).toBeVisible();
});

test("la distribution dit où on en est, et l'avertissement d'écran ne passe qu'une fois", async ({ page }) => {
  await page.addInitScript(() => Object.defineProperty(navigator, "wakeLock", { value: { request: () => Promise.reject(new Error("refusé")) } }));
  await resume(page, "/undercover/", spyGame(5, "Loup", false));
  const warning = page.getByText("L’écran peut s’éteindre");
  await expect(warning).toBeVisible();
  for (let i = 1; i <= 5; i++) {
    await expect(page.getByText(`${i} sur 5`)).toBeVisible();
    if (i > 1) await expect(warning).toBeHidden();
    await button(page, /^Je suis /).click();
    await button(page, /^Carte \d/).first().click();
    await button(page, "Maintiens pour voir ta carte").focus();
    await page.keyboard.press("Enter");
    await button(page, /J’ai vu/).click();
  }
  await expect(button(page, "Passer au vote")).toBeVisible();
  await expect(warning).toBeHidden();
});

for (const [name, roles, until, labels] of [
  ["Chien-Loup", ["loup-garou", "loup-garou", "chien-loup", "villageois", "villageois", "villageois", "villageois", "villageois", "villageois"], "chien-loup", ["Le village", "Les loups"]],
  ["fin anticipée", ["loup-garou", "loup-garou", "loup-garou", "villageois", "villageois", "villageois", "villageois", "villageois"], "fin-anticipee", ["Terminer, les loups gagnent", "Continuer la partie"]],
] as const) {
  test(`un vrai choix ne prend pas la place de « Continuer » : ${name}`, async ({ page }) => {
    // Le bouton du bas, sur un écran ordinaire.
    await resume(page, "/loup-garou/", wolfGame([...village], "matin"));
    await button(page, "Je suis le narrateur").click();
    const usual = (await button(page, "Réveiller le village").boundingBox())!;

    await resume(page, "/loup-garou/", wolfGame([...roles], until, { loups: ["p7"], vote: ["p6"] }));
    await button(page, "Je suis le narrateur").click();
    const boxes = await Promise.all(labels.map(async (label) => (await button(page, label).boundingBox())!));
    for (const box of boxes) expect(box.y + box.height).toBeLessThan(usual.y);
    // Deux réponses de même poids.
    expect(boxes[0].width).toBeCloseTo(boxes[1].width, 0);
    const papers = await Promise.all(labels.map((label) => button(page, label).evaluate((e) => getComputedStyle(e, "::before").backgroundColor)));
    expect(papers[0]).toBe(papers[1]);
  });
}

test("ordre de parole à 20 : les numéros tiennent sur une ligne", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 640 });
  await resume(page, "/undercover/", spyGame(20, "Loup", true));
  const heights = await page.locator("ol li").evaluateAll((all) => all.map((e) => Math.round(e.getBoundingClientRect().height)));
  expect(heights).toHaveLength(19);
  expect(new Set(heights).size).toBe(1);
});

test("texte agrandi : les noms longs restent entiers dans la liste", async ({ page }) => {
  await page.addInitScript(() => document.addEventListener("DOMContentLoaded", () => { document.documentElement.style.fontSize = "130%"; }));
  await page.setViewportSize({ width: 360, height: 740 });
  await save(page, { players: ["Maximilien-Marie", "Jean-Christophe", "MMMMMMMMMMMMMMMM"].map((name, i) => ({ id: `p${i}`, name, present: true, face: i })) });
  await page.goto("/joueurs/");
  await expect(page.getByRole("listitem")).toHaveCount(3);
  for (const row of await page.getByRole("listitem").all()) {
    const inside = await row.evaluate((e) => {
      const name = e.querySelector("button:nth-of-type(2) > :last-child")!;
      const [a, b] = [name.getBoundingClientRect(), e.getBoundingClientRect()];
      return a.top >= b.top && a.bottom <= b.bottom && name.scrollWidth <= name.clientWidth + 1;
    });
    expect(inside, await row.innerText()).toBe(true);
  }
});

test("téléphone couché : l'app demande de le remettre droit, mais pas quand le clavier s'ouvre", async ({ page }) => {
  const message = page.getByText("Remets le téléphone droit");
  await page.goto("/joueurs/");
  await expect(message).toBeHidden();
  await page.setViewportSize({ width: 740, height: 340 });
  await expect(message).toBeVisible();
  await expect(page.getByLabel("Nom du joueur")).toBeHidden();
  await page.setViewportSize({ width: 390, height: 330 });
  await expect(message).toBeHidden();
  await expect(page.getByLabel("Nom du joueur")).toBeVisible();
});

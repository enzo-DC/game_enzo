import type { Page } from "@playwright/test";
import { expect, settle, test } from "./test";

const card = (page: Page) => page.getByRole("button", { name: "Maintiens pour voir ta carte" });
const secret = (page: Page) => page.getByTestId("secret");
const next = (page: Page) => page.getByRole("button", { name: /J’ai vu/ });

async function hold(page: Page) {
  await settle(page);
  await card(page).hover();
  await page.mouse.down();
  await expect(secret(page)).toBeVisible();
}
async function pick(page: Page, name: string, index: number) {
  await page.getByRole("button", { name: `Je suis ${name}` }).click();
  await page.getByRole("button", { name: `Carte ${index}`, exact: true }).click();
}

test.beforeEach(async ({ page }) => {
  await page.goto("/demo-distribution/");
});

test("fait le tour de la table sans rien montrer en dehors de l'appui", async ({ page }) => {
  const words = ["Café", "Thé", "Chocolat"];
  for (const [i, name] of ["Léa", "Tom", "Inès"].entries()) {
    await pick(page, name, i + 1);
    await expect(secret(page)).toHaveCount(0);
    await expect(next(page)).toHaveCount(0);
    await settle(page);
    await card(page).hover(); // La carte est arrivée.
    const back = await card(page).boundingBox();
    await hold(page);
    await expect(secret(page)).toHaveText(words[i]);
    await settle(page);
    // La carte occupe exactement la même place, quel que soit son contenu.
    expect(await secret(page).boundingBox()).toEqual(back);
    await page.mouse.up();
    await expect(secret(page)).toHaveCount(0);
    expect(await page.content()).not.toContain(`<strong>${words[i]}`);
    await next(page).click();
  }
  await expect(page.getByText("Tout le monde a vu sa carte.")).toBeVisible();
});

test("cache la carte si on change d'app pendant l'appui", async ({ page }) => {
  await pick(page, "Léa", 1);
  await hold(page);
  await page.evaluate(() => document.dispatchEvent(new Event("visibilitychange")));
  await expect(secret(page)).toHaveCount(0);
  await page.mouse.up();
  await hold(page);
  await page.evaluate(() => window.dispatchEvent(new Event("blur")));
  await expect(secret(page)).toHaveCount(0);
});

test("le bouton retour et le rechargement repassent par « Passe le téléphone »", async ({ page }) => {
  await pick(page, "Léa", 2);
  await hold(page);
  await page.mouse.up();
  await next(page).click();
  await expect(page.getByRole("button", { name: "Je suis Tom" })).toBeVisible();
  await page.goto("/");
  await page.goBack();
  await expect(page.getByRole("button", { name: "Je suis Tom" })).toBeVisible();
  await pick(page, "Tom", 1);
  await expect(card(page)).toBeVisible();
  await page.reload();
  await expect(page.getByRole("button", { name: "Je suis Tom" })).toBeVisible();
  await expect(secret(page)).toHaveCount(0);
});

test("une carte prise n'est plus proposée", async ({ page }) => {
  await pick(page, "Léa", 2);
  await hold(page);
  await page.mouse.up();
  await next(page).click();
  await page.getByRole("button", { name: "Je suis Tom" }).click();
  await expect(page.getByRole("button", { name: /^Carte \d$/ })).toHaveCount(2);
});

test("un appui un peu long sur une carte en vol la prend quand même", async ({ page }) => {
  await page.getByRole("button", { name: /^Je suis / }).click();
  const card = page.getByRole("button", { name: "Carte 1", exact: true });
  await expect(card).toBeAttached();
  // Presque arrêtée en plein vol, loin de sa place, pour que l'essai ne dépende pas de la vitesse du PC.
  const spot = await card.evaluate((node) => {
    const [flight] = node.getAnimations();
    flight.currentTime = Number(flight.effect!.getComputedTiming().delay) + 100;
    flight.playbackRate = 0.01;
    const { x, y, width, height } = node.getBoundingClientRect();
    return { x: x + width / 2, y: y + height / 2 };
  });
  await page.mouse.move(spot.x, spot.y);
  await page.mouse.down();
  await page.waitForTimeout(400);
  await page.mouse.up();
  await expect(page.getByRole("button", { name: "Maintiens pour voir ta carte" })).toBeVisible();
});

test("un appui compte même si la carte a bougé sous le doigt", async ({ page }) => {
  await page.getByRole("button", { name: /^Je suis / }).click();
  await settle(page);
  const card = page.getByRole("button", { name: "Carte 1", exact: true });
  await card.hover();
  await page.mouse.down();
  await card.evaluate((node) => { node.style.translate = "0 -200px"; });
  await page.mouse.up();
  await expect(page.getByRole("button", { name: "Maintiens pour voir ta carte" })).toBeVisible();
});

import type { Page } from "@playwright/test";
import { expect, test } from "./test";

async function add(page: Page, ...names: string[]) {
  const input = page.getByLabel("Nom du joueur");
  for (const name of names) {
    await input.fill(name);
    await input.press("Enter");
    await expect(page.getByRole("button", { name: `Modifier ${name}` })).toBeVisible();
  }
}
const names = (page: Page) => page.getByRole("button", { name: /^Modifier / }).evaluateAll((b) => b.map((x) => x.getAttribute("aria-label")!.replace("Modifier ", "")));

test.beforeEach(async ({ page }) => {
  await page.goto("/joueurs/");
});

test("garde les joueurs, l'ordre et les absents après un rechargement", async ({ page }) => {
  await add(page, "Léa", "Tom", "Inès");
  await page.getByRole("button", { name: /Déplacer Inès/ }).press("ArrowUp");
  await page.getByRole("checkbox", { name: /Tom/ }).uncheck();
  await expect.poll(() => names(page)).toEqual(["Léa", "Inès", "Tom"]);
  await page.reload();
  await expect.poll(() => names(page)).toEqual(["Léa", "Inès", "Tom"]);
  await expect(page.getByRole("checkbox", { name: /Tom/ })).not.toBeChecked();
  await page.getByRole("link", { name: "Retour" }).click();
  await expect(page.getByRole("link", { name: "Joueurs (2 à table)" })).toBeVisible();
});

test("explique pourquoi un nom est refusé", async ({ page }) => {
  await add(page, "Léa");
  const input = page.getByLabel("Nom du joueur");
  await input.fill("LÉA");
  await input.press("Enter");
  await expect(page.getByText("Ce nom est déjà pris")).toBeVisible();
  await input.fill("a".repeat(17));
  await input.press("Enter");
  await expect(page.getByText("16 caractères maximum")).toBeVisible();
  expect(await names(page)).toEqual(["Léa"]);
});

test("réordonne par glisser, et Échap annule", async ({ page }) => {
  await add(page, "Ana", "Bob", "Cléo", "Dan");
  const grab = async (name: string) => {
    const box = (await page.getByRole("button", { name: new RegExp(`Déplacer ${name}`) }).boundingBox())!;
    await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
    await page.mouse.down();
    return box;
  };
  const start = await grab("Ana");
  await page.mouse.move(start.x + 20, start.y + 72 * 2 + 40, { steps: 6 });
  await page.mouse.up();
  await expect.poll(() => names(page)).toEqual(["Bob", "Cléo", "Ana", "Dan"]);

  await page.waitForTimeout(250);
  const again = await grab("Dan");
  await page.mouse.move(again.x + 20, again.y - 200, { steps: 6 });
  await page.keyboard.press("Escape");
  await page.mouse.up();
  expect(await names(page)).toEqual(["Bob", "Cléo", "Ana", "Dan"]);
});

test("ajoute une photo, la garde, et signale un fichier illisible", async ({ page }) => {
  await add(page, "Léa");
  await page.getByRole("button", { name: "Modifier Léa" }).click();
  await page.getByTestId("photo-input").setInputFiles("public/icons/icon-512.png");
  await expect(page.getByRole("dialog").locator("img")).toBeVisible();
  const size = await page.getByRole("dialog").locator("img").evaluate((i: HTMLImageElement) => [i.naturalWidth, i.naturalHeight]);
  expect(size).toEqual([256, 256]);
  await page.getByTestId("photo-input").setInputFiles({ name: "x.jpg", mimeType: "image/jpeg", buffer: Buffer.from("non") });
  await expect(page.getByText("Cette photo est illisible")).toBeVisible();
  await page.reload();
  await expect(page.locator("ol img")).toBeVisible();
});

test("renomme, déplace, supprime et efface tout", async ({ page }) => {
  await add(page, "Léa", "Tom", "Zoé");
  await page.getByRole("button", { name: "Modifier Tom" }).click();
  await page.getByRole("button", { name: "Monter" }).click();
  await expect(page.getByText("Place 1 sur 3")).toBeVisible();
  await page.getByLabel("Nom", { exact: true }).fill("Tomas");
  await page.getByRole("button", { name: "Enregistrer" }).click();
  await expect.poll(() => names(page)).toEqual(["Tomas", "Léa", "Zoé"]);
  await page.getByRole("button", { name: "Modifier Léa" }).click();
  await page.getByRole("button", { name: "Supprimer" }).click();
  await page.getByRole("button", { name: "Oui, supprimer Léa" }).click();
  await expect.poll(() => names(page)).toEqual(["Tomas", "Zoé"]);
  await page.getByRole("button", { name: "Tout effacer" }).click();
  await page.getByRole("dialog").getByRole("button", { name: "Tout effacer" }).click();
  await expect(page.getByText("Ajoute les joueurs dans l’ordre")).toBeVisible();
  await page.reload();
  await expect(page.getByText("Ajoute les joueurs dans l’ordre")).toBeVisible();
});

import { expect, test } from "./test";

const pages = ["/", "/joueurs/", "/undercover/", "/loup-garou/"];

test.describe("hors ligne", () => {
  // Seul test qui a besoin d'un vrai serveur.
  test.use({ fromDisk: false, serviceWorkers: "allow" });
  test.setTimeout(45_000);

  test("s'ouvre sans réseau après une première visite", async ({ page, context }) => {
    await page.goto("/");
    await page.evaluate(() => navigator.serviceWorker.ready);
    await context.setOffline(true);
    // Preuve que le réseau est bien coupé : ce fichier n'est pas en cache.
    expect(await page.evaluate(() => fetch("/absent.txt").then(() => "réseau", () => "coupé"))).toBe("coupé");
    for (const url of pages) {
      await page.goto(url);
      await expect(page.locator("h1")).toBeVisible();
    }
    // L'app est vivante hors ligne : navigation interne et sauvegarde.
    await page.goto("/");
    await page.getByRole("link", { name: "Ajouter les joueurs" }).click();
    await page.getByLabel("Nom du joueur").fill("Léa");
    await page.getByRole("button", { name: "Ajouter" }).click();
    await expect(page.getByRole("button", { name: "Modifier Léa" })).toBeVisible();
    await page.reload();
    await expect(page.getByRole("button", { name: "Modifier Léa" })).toBeVisible();
    expect(await page.evaluate(() => document.fonts.ready.then((f) => [...f].some((x) => x.status === "loaded")))).toBe(true);
  });
});

test("ne charge rien depuis un autre site et n'a pas d'erreur", async ({ page, baseURL }) => {
  const outside: string[] = [];
  const errors: string[] = [];
  page.on("request", (r) => { if (!r.url().startsWith(baseURL!) && !/^(data|blob):/.test(r.url())) outside.push(r.url()); });
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => { if (m.type() === "error") errors.push(m.text()); });
  for (const url of pages) await page.goto(url, { waitUntil: "networkidle" });
  expect(outside).toEqual([]);
  expect(errors).toEqual([]);
});

for (const width of [320, 360]) {
  test(`tient en ${width} px avec des boutons assez grands`, async ({ page }) => {
    await page.setViewportSize({ width, height: 640 });
    await page.goto("/joueurs/");
    await page.getByLabel("Nom du joueur").fill("W".repeat(16));
    await page.getByRole("button", { name: "Ajouter" }).click();
    for (const url of [...pages, "/demo-distribution/"]) {
      await page.goto(url);
      await expect(page.locator("h1")).toBeVisible();
      expect(await page.evaluate(() => document.documentElement.scrollWidth), url).toBeLessThanOrEqual(width);
      const small = await page.locator("button, a, label:has(input), input:not([type=checkbox])").evaluateAll((all) =>
        all.filter((e) => { const r = e.getBoundingClientRect(); return r.width > 0 && (r.width < 48 || r.height < 48); }).map((e) => e.outerHTML.slice(0, 90)));
      expect(small, url).toEqual([]);
    }
  });
}

test("propose l'installation avec les bonnes instructions", async ({ page }, info) => {
  await page.goto("/");
  await page.getByRole("button", { name: /Installer/ }).click();
  await expect(page.getByRole("dialog")).toContainText(info.project.name === "iphone" ? "Partager" : "menu du navigateur");
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog")).toHaveCount(0);
});

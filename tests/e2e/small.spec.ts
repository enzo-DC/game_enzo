import type { Page } from "@playwright/test";
import { resume, spyGame, wolfGame } from "./saved";
import { expect, test } from "./test";

/** Hauteur vraiment libre sur de petits téléphones, barre du navigateur déduite. */
const phones = {
  "iPhone SE dans Safari": { width: 375, height: 553 },
  "très petit téléphone": { width: 320, height: 568 },
  "petit Android": { width: 360, height: 640 },
  "iPhone 14 dans Safari": { width: 390, height: 664 },
};
const button = (page: Page, name: string | RegExp) => page.getByRole("button", { name, exact: typeof name === "string" });

/** Boutons du groupe qui se voient en entier au-dessus de la barre du bas, sans défiler. */
async function seen(page: Page, group: string, action: string) {
  // Les crocs du bas, quand il y en a, cachent le bord des tuiles.
  const bar = await button(page, action).evaluate((e) => e.parentElement!.getBoundingClientRect().top);
  const teeth = await button(page, action).evaluate((e) => Math.max(0, ...[...e.parentElement!.querySelectorAll(":scope > svg")].map((svg) => svg.getBoundingClientRect().height)));
  return page.getByRole("group", { name: group, exact: true }).getByRole("button").evaluateAll((all, bar) => all.filter((e) => e.getBoundingClientRect().bottom <= bar + 4).length, bar - teeth);
}

test.use({ contextOptions: { reducedMotion: "reduce" } });

// Le téléphone accepte de garder l'écran allumé, comme un vrai : pas d'avertissement en bas de page.
test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => {
    const lock = Object.assign(new EventTarget(), { released: false, release: async () => {} });
    Object.defineProperty(navigator, "wakeLock", { value: { request: async () => lock } });
  });
});

for (const [phone, viewport] of Object.entries(phones)) {
  test.describe(phone, () => {
    test.use({ viewport });

    for (const word of ["Le Seigneur des anneaux", "Bienvenue chez les Ch'tis", "Enterrement de vie de garçon", "Pain au chocolat"]) {
      test(`le mot secret se lit en entier : ${word}`, async ({ page }) => {
        await resume(page, "/undercover/", spyGame(5, word, false));
        for (;;) {
          await button(page, /^Je suis /).click();
          await button(page, /^Carte \d/).first().click();
          await button(page, "Maintiens pour voir ta carte").focus();
          await page.keyboard.down("Enter");
          const secret = page.getByTestId("secret");
          const next = await button(page, /J’ai vu/).boundingBox();
          // Le mot et la consigne : tout est au-dessus du bouton.
          for (const text of [secret.locator("strong"), secret.locator("strong + span")]) {
            const box = (await text.boundingBox())!;
            expect(box.y + box.height).toBeLessThanOrEqual(next!.y + 1);
          }
          expect(await secret.locator("strong").evaluate((e) => parseFloat(getComputedStyle(e).fontSize))).toBeGreaterThanOrEqual(22);
          const mine = await secret.locator("strong").innerText();
          await page.keyboard.up("Enter");
          if (mine === word) break;
          await button(page, /J’ai vu/).click();
        }
      });
    }

    test("au vote de l'Undercover, on voit les joueurs, même avec le compte à rebours", async ({ page }) => {
      await resume(page, "/undercover/", spyGame(8, "Loup", true));
      await button(page, "Passer au vote").click();
      const wanted = viewport.height > 560 ? 8 : 4;
      await expect.poll(() => seen(page, "Joueurs", "Choisis un joueur")).toBeGreaterThanOrEqual(wanted);
      const before = await button(page, "Ana").boundingBox();
      await button(page, "2 min").click();
      await expect(page.getByRole("timer")).toBeVisible();
      expect(await seen(page, "Joueurs", "Choisis un joueur")).toBeGreaterThanOrEqual(wanted);
      // Lancer le compte à rebours ne déplace pas les joueurs sous le doigt.
      expect(await button(page, "Ana").boundingBox()).toEqual(before);
    });

    test("au tour des loups, on voit les victimes possibles", async ({ page }) => {
      await resume(page, "/loup-garou/", wolfGame(["loup-garou", "loup-garou", "villageois", "villageois", "villageois", "chasseur", "villageois", "villageois"]));
      await button(page, "Je suis le narrateur").click();
      await expect.poll(() => seen(page, "Joueurs", "Choisis un joueur")).toBeGreaterThanOrEqual(viewport.height > 600 ? 6 : 4);
    });

    test("le matin, toutes les annonces se lisent au-dessus du bouton", async ({ page }) => {
      const roles = ["loup-garou", "loup-garou", "montreur-ours", "gitane", "corbeau", "villageois", "villageois", "villageois"] as const;
      await resume(page, "/loup-garou/", wolfGame([...roles], "matin", { loups: ["p5"], gitane: ["trois-loups"], corbeau: ["p6"] }));
      await button(page, "Je suis le narrateur").click();
      await button(page, "Réveiller le village").click();
      const last = page.getByText("Le Corbeau accuse Gus");
      await expect(last).toBeVisible();
      await expect(page.getByText("Ils répondent")).toBeVisible();
      const bar = await button(page, "Continuer").evaluate((e) => e.parentElement!.getBoundingClientRect().top);
      const { y, height } = (await last.boundingBox())!;
      // Sur les deux plus petits, seule la fin de la dernière annonce peut demander de défiler.
      expect(viewport.height > 600 ? y + height : y).toBeLessThanOrEqual(bar);
    });

    for (const [role, count] of [["voleur", 2], ["comedien", 3]] as const) {
      test(`toutes les cartes proposées se voient d'un coup : ${role}`, async ({ page }) => {
        await resume(page, "/loup-garou/", wolfGame(["loup-garou", "loup-garou", role, "villageois", "villageois", "chasseur", "villageois", "villageois"]));
        await button(page, "Je suis le narrateur").click();
        await expect.poll(() => seen(page, "Cartes", "Choisis une carte")).toBe(count);
      });
    }
  });
}

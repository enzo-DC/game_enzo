import type { Page } from "@playwright/test";
import { watchEffects } from "./spy";
import { expect, settle, test } from "./test";

const table = ["Ana", "Bob", "Cléo", "Dan", "Eva", "Fanny", "Gus", "Maximilien"];
const button = (page: Page, name: string | RegExp) => page.getByRole("button", { name, exact: typeof name === "string" });
const tap = (page: Page, name: string | RegExp) => button(page, name).click();

async function setUp(page: Page, wanted: Record<string, number>) {
  await page.goto("/loup-garou/");
  await expect(page.getByText("Le narrateur ne joue pas")).toBeVisible();
  for (const name of table) {
    await page.getByLabel("Nom du joueur").fill(name);
    await page.getByLabel("Nom du joueur").press("Enter");
    await expect(button(page, `Modifier ${name}`)).toBeVisible();
  }
  await tap(page, `Continuer avec ${table.length} joueurs`);
  await page.getByText("Personnaliser", { exact: true }).click();
  // Le tirage du départ est au hasard : on remet chaque carte au nombre voulu.
  const groups = page.locator("details details > summary");
  await expect(groups).toHaveCount(4);
  for (const group of await groups.all()) await group.click();
  const names = await page.locator("details [role=group]").evaluateAll((all) => all.map((e) => e.getAttribute("aria-label")!));
  expect(names).toHaveLength(30);
  for (const role of names) {
    const count = page.getByRole("group", { name: role, exact: true }).getByRole("status");
    const target = wanted[role] ?? 0;
    for (let now = Number(await count.innerText()); now !== target; now += now < target ? 1 : -1) {
      await tap(page, `${now < target ? "Plus" : "Moins"} de ${role}`);
      await expect(count).toHaveText(String(now < target ? now + 1 : now - 1));
    }
  }
}

/** Fait tourner le téléphone. Renvoie le nom des joueurs par rôle. */
async function deal(page: Page) {
  await tap(page, "Distribuer les cartes");
  const byRole: Record<string, string[]> = {};
  const seen = new Set<string>();
  while (seen.size < table.length) {
    // L'ordre de passage est tiré au sort : on lit à qui est le tour.
    const name = (await button(page, /^Je suis /).innerText()).replace("Je suis ", "");
    expect(table).toContain(name);
    expect(seen).not.toContain(name);
    seen.add(name);
    await tap(page, `Je suis ${name}`);
    await page.getByRole("button", { name: /^Carte \d+$/ }).first().click();
    await settle(page);
    await button(page, "Maintiens pour voir ta carte").hover();
    await page.mouse.down();
    const secret = page.getByTestId("secret");
    const role = await secret.locator("strong").innerText();
    expect(await secret.evaluate((e) => e.scrollHeight - e.clientHeight), `la carte ${role} déborde`).toBeLessThanOrEqual(0);
    await page.mouse.up();
    await tap(page, /J’ai vu/);
    (byRole[role] ??= []).push(name);
  }
  // Rien ne s'affiche avant que le narrateur ait repris le téléphone.
  await expect(page.getByRole("heading", { name: "Rends le téléphone au narrateur" })).toBeVisible();
  await tap(page, "Je suis le narrateur");
  return byRole;
}

const pick = (page: Page, name: string) => page.getByRole("group", { name: "Joueurs" }).getByRole("button", { name }).click();
const heading = (page: Page, name: string | RegExp) => expect(page.getByRole("heading", { name })).toBeVisible();

/** Choisit un joueur et valide. */
async function choose(page: Page, name: string, action: string) {
  await pick(page, name);
  await tap(page, `${action} ${name}`);
}

test("la Sorcière sauve la victime, avec une annulation et un rechargement en pleine nuit", async ({ page }) => {
  test.setTimeout(60_000);
  await setUp(page, { "Loup-Garou": 2, Voyante: 1, "Sorcière": 1 });
  const roles = await deal(page);
  const [wolf, wolf2] = roles["Loup-Garou"];
  const [victim, other, third] = roles.Villageois;

  await heading(page, "Nuit 1");
  await choose(page, wolf, "Voir la carte de");
  await tap(page, `Afficher la carte de ${wolf}`);
  await heading(page, "Loup-Garou");
  await tap(page, "C’est vu");
  // La Voyante a l'écran sous les yeux : les loups ne s'affichent qu'après « Suivant ».
  await expect(page.locator("main")).not.toContainText(wolf2);
  await tap(page, "Suivant");

  // Erreur du narrateur : il valide le mauvais joueur, annule, puis corrige.
  await choose(page, other, "Dévorer");
  await expect(button(page, `Sauver ${other}`)).toBeVisible();
  await tap(page, "Annuler");
  await choose(page, victim, "Dévorer");
  await expect(button(page, `Sauver ${victim}`)).toBeVisible();

  // Attendre la sauvegarde avant de recharger.
  await expect.poll(() => lastPick(page)).toBe("nuit-1-loups");
  await page.reload();
  await tap(page, "Reprendre la partie");
  await tap(page, "Je suis le narrateur");
  await tap(page, `Sauver ${victim}`);
  await tap(page, "Garder la potion");

  await expect(page.getByText("sa potion de vie")).toBeVisible();
  await tap(page, "Réveiller le village");
  await heading(page, /Personne n’est mort/);
  await tap(page, "Continuer");
  await choose(page, third, "Élire");
  await tap(page, "Passer au vote");
  await expect(page.getByText(`${third} est Capitaine`)).toBeVisible();
  await choose(page, wolf, "Éliminer");
  await tap(page, "Continuer");

  // Le tableau garde la trace de tout.
  await heading(page, "Nuit 2");
  await tap(page, "Table");
  await expect(button(page, new RegExp(`${wolf} ?Mort, Loup-Garou`))).toBeVisible();
  await expect(page.getByText(`Potion de vie : ${victim}`)).toBeVisible();
  await tap(page, new RegExp(`^${roles["Sorcière"][0]}`));
  await expect(page.getByRole("dialog")).toContainText("Potion de vie utilisée");
  await tap(page, "Fermer");
  await tap(page, "Revenir à la partie");

  await choose(page, other, "Voir la carte de");
  await tap(page, `Afficher la carte de ${other}`);
  await tap(page, "C’est vu");
  await tap(page, "Suivant");
  await tap(page, "Ne rien faire");
  await choose(page, wolf2, "Empoisonner");
  await tap(page, "Réveiller le village");
  await tap(page, "Continuer");
  await heading(page, "Le village gagne");

  await tap(page, "Rejouer avec les mêmes");
  await expect(button(page, /^Je suis /)).toBeVisible();
});

test("le Chasseur Capitaine meurt au vote compté dans l'app, puis tire", async ({ page }) => {
  test.setTimeout(60_000);
  await setUp(page, { "Loup-Garou": 2, Chasseur: 1 });
  const roles = await deal(page);
  const [hunter] = roles.Chasseur;
  const [wolf, wolf2] = roles["Loup-Garou"];
  const [first, heir] = roles.Villageois;

  await choose(page, first, "Dévorer");
  await expect(page.getByText(`${first} : victime des loups`)).toBeVisible();
  await tap(page, "Réveiller le village");
  await expect(page.getByText("Villageois", { exact: true })).toBeVisible();
  await tap(page, "Continuer");
  await choose(page, hunter, "Élire");
  await tap(page, "5 min");
  await expect(page.getByRole("timer")).toHaveText(/^[45]:\d\d$/);
  await tap(page, "Passer au vote");

  await tap(page, "Autre résultat");
  await tap(page, "Compter les voix dans l’app");
  const voters = table.filter((n) => n !== first);
  for (const [i, voter] of voters.entries()) {
    await heading(page, `${voter} vote contre…`);
    if (voter === hunter) {
      await expect(page.getByText("sa voix compte double")).toBeVisible();
      await pick(page, wolf);
    } else if (i % 7 === 6) await tap(page, "Ne vote pas");
    else await pick(page, hunter);
  }
  await tap(page, `Éliminer ${hunter}`);
  await tap(page, "Continuer");
  await choose(page, wolf, "Tirer sur");
  await tap(page, "Continuer");
  await choose(page, heir, "Nommer");

  await heading(page, "Nuit 2");
  await tap(page, "Ne rien faire");
  await expect(page.getByText("Les Loups-Garous se rendorment.")).toBeVisible();
  await expect(page.getByText("Nuit calme")).toBeVisible();
  await tap(page, "Réveiller le village");
  await tap(page, "Continuer");
  await tap(page, "Passer au vote");
  await tap(page, "Autre résultat");
  await tap(page, "Il y a égalité");
  await pick(page, wolf2);
  await pick(page, heir);
  await tap(page, "Égalité, on revote");
  await choose(page, wolf2, "Éliminer");
  await tap(page, "Continuer");
  await heading(page, "Le village gagne");
});

test("première nuit avec Voleur, Cupidon et rôles cachés, puis corrections à la main", async ({ page }) => {
  test.setTimeout(60_000);
  await setUp(page, { "Loup-Garou": 1, Cupidon: 1, Voleur: 1, "Petite Fille": 1 });
  await page.getByLabel(/Révéler le rôle des morts/).uncheck();
  const roles = await deal(page);
  const [wolf] = roles["Loup-Garou"];
  const [lover] = roles.Villageois;

  await page.getByRole("group", { name: "Cartes" }).getByRole("button", { name: /^Villageois/ }).click();
  await tap(page, "Prendre Villageois");
  await tap(page, "Suivant");
  await pick(page, wolf);
  await expect(button(page, "Choisis 2 joueurs")).toBeDisabled();
  await pick(page, lover);
  await tap(page, `Unir ${wolf} et ${lover}`);
  await expect(page.getByText("Cupidon se rendort.")).toBeVisible();
  await tap(page, "Continuer");

  // Le rôle laissé par le Voleur est appelé pour de faux, sauf s'il n'agit pas la nuit.
  if (await page.getByText("Fais semblant").isVisible()) {
    await tap(page, "Continuer");
  }
  await expect(page.getByText("La Petite Fille a le droit d’espionner")).toBeVisible();

  await tap(page, "Table");
  await tap(page, new RegExp(`^${lover}`));
  await tap(page, "Marquer comme mort");
  await tap(page, new RegExp(`^${lover} ?Mort`));
  await tap(page, "Remettre en vie");
  await tap(page, new RegExp(`^${lover}`));
  await tap(page, "Revoir sa carte");
  await tap(page, `Je suis ${lover}`);
  await tap(page, "C’est bon");
  await tap(page, "Je suis le narrateur");

  await choose(page, roles.Cupidon[0], "Dévorer");
  const night = page.getByRole("button", { name: /^(Ne rien faire|Garder la potion|Continuer|Suivant)$/ });
  await expect(night.or(button(page, "Réveiller le village")).first()).toBeVisible();
  while (!(await button(page, "Réveiller le village").isVisible())) await night.click();
  await tap(page, "Réveiller le village");
  await expect(page.getByText("Son rôle reste secret.")).toBeVisible();
});

test("tout tient en 320 px, avec des boutons assez grands", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 568 });
  await setUp(page, { "Loup-Garou": 2, Voyante: 1, "Sorcière": 1 });
  const fits = async (label: string) => {
    expect(await page.evaluate(() => document.documentElement.scrollWidth), label).toBeLessThanOrEqual(320);
    const small = await page.locator("button, a").evaluateAll((all) =>
      all.filter((e) => { const r = e.getBoundingClientRect(); return r.width > 0 && (r.width < 48 || r.height < 48); }).map((e) => e.outerHTML.slice(0, 90)));
    expect(small, label).toEqual([]);
  };
  await fits("réglages");
  // Aucun nom de rôle coupé au milieu d'un mot.
  const cut = await page.locator("details [role=group] > span:first-child").evaluateAll((all) =>
    all.filter((e) => { const s = (e as HTMLElement).style; s.overflowWrap = "normal"; const over = e.scrollWidth > e.clientWidth; s.overflowWrap = ""; return over; }).map((e) => e.textContent));
  expect(cut).toEqual([]);
  await tap(page, "Règles");
  await expect(page.getByText("Un narrateur garde le téléphone")).toBeInViewport({ ratio: 1 });
  await tap(page, "Compris");
  const roles = await deal(page);
  await fits("nuit");
  await choose(page, roles["Loup-Garou"][0], "Voir la carte de");
  await tap(page, "Table");
  await fits("table");
});

/** Dernière étape enregistrée sur le téléphone. */
function lastPick(page: Page) {
  return page.evaluate(
    () =>
      new Promise((resolve, reject) => {
        const open = indexedDB.open("jeux-soiree");
        open.onerror = () => reject(open.error);
        open.onsuccess = () => {
          const get = open.result.transaction("kv").objectStore("kv").get("game:loup-garou");
          get.onerror = () => reject(get.error);
          get.onsuccess = () => {
            open.result.close();
            resolve(get.result?.events.at(-1)?.step);
          };
        };
      }),
  );
}

test("la nuit ne montre rien, puis le jour se lève et un appui termine la scène", async ({ page }) => {
  test.setTimeout(60_000);
  const effects = await watchEffects(page);
  await setUp(page, { "Loup-Garou": 2 });
  const roles = await deal(page);
  const [victim] = roles.Villageois;
  await expect.poll(effects.scenes).toEqual(["crepuscule"]);
  await settle(page);
  const lullaby = await effects.sounds();

  await choose(page, victim, "Dévorer");
  await expect(page.getByText(`${victim} : victime des loups`)).toBeVisible();
  expect(await effects.scenes(), "rien ne se voit avant le réveil").toEqual(["crepuscule"]);
  // Tout le monde a encore les yeux fermés : l'écran reste sombre.
  await heading(page, "Nuit 1");
  await expect(page.locator("main")).not.toHaveAttribute("data-time", "jour");
  expect(await effects.sounds(), "aucun son avant le réveil").toBe(lullaby);

  await tap(page, "Réveiller le village");
  // Un appui par scène : le jour se lève, puis on voit qui a été dévoré.
  await expect(page.locator('[data-scene="aube"]')).toBeAttached();
  await page.mouse.click(180, 300);
  await expect(page.locator('[data-manner="devore"][data-scene]')).toBeAttached({ timeout: 300 });
  await page.mouse.click(180, 300);
  await expect(page.locator("[data-scene]")).toHaveCount(0, { timeout: 300 });
  await heading(page, "Jour 1");
  await expect(page.locator("main")).toHaveAttribute("data-time", "jour");
  expect(await effects.scenes()).toEqual(["crepuscule", "aube", "devore"]);
  if (await effects.audible()) expect(await effects.sounds()).toBeGreaterThan(lullaby);

  // Regarder la table ne rejoue pas la mort.
  await tap(page, "Table");
  await tap(page, "Revenir à la partie");
  await expect(button(page, "Continuer")).toBeVisible();
  expect(await effects.scenes()).toHaveLength(3);
});

import type { Page } from "@playwright/test";
import { watchEffects } from "./spy";
import { expect, settle, test } from "./test";

const table = ["Ana", "Bob", "Cléo", "Dan", "Eva"];
const button = (page: Page, name: string | RegExp) => page.getByRole("button", { name, exact: typeof name === "string" });

async function setUp(page: Page, names = table) {
  await page.goto("/undercover/");
  // Sans joueurs, le jeu s'ouvre directement sur les noms.
  await expect(page.getByText("Il faut au moins 3 joueurs")).toBeVisible();
  for (const name of names) {
    await page.getByLabel("Nom du joueur").fill(name);
    await page.getByLabel("Nom du joueur").press("Enter");
    await expect(button(page, `Modifier ${name}`)).toBeVisible();
  }
  await button(page, `Continuer avec ${names.length} joueurs`).click();
  await expect(button(page, "Distribuer les cartes")).toBeEnabled();
}

const customize = (page: Page) => page.getByText("Personnaliser", { exact: true }).click();

/** L'ordre de passage est tiré au sort : on lit à qui est le tour. */
async function nextPlayer(page: Page) {
  return (await button(page, /^Je suis /).innerText()).replace("Je suis ", "");
}

/** Fait passer le téléphone et lit chaque carte, comme les joueurs. `null` = Mister White. */
async function readCards(page: Page, names: string[], choose: boolean) {
  const cards: Record<string, string | null> = {};
  while (Object.keys(cards).length < names.length) {
    const name = await nextPlayer(page);
    expect(names).toContain(name);
    expect(cards).not.toHaveProperty(name);
    await button(page, `Je suis ${name}`).click();
    if (choose) await page.getByRole("button", { name: /^Carte \d+$/ }).last().click();
    await settle(page);
    await button(page, "Maintiens pour voir ta carte").hover();
    await page.mouse.down();
    const secret = page.getByTestId("secret");
    const text = await secret.innerText();
    cards[name] = text.includes("Tu n’as pas de mot") ? null : await secret.locator("strong").innerText();
    // Ni Civil ni Undercover n'apprend son rôle.
    expect(text).not.toMatch(/civil|undercover/i);
    await page.mouse.up();
    await button(page, /J’ai vu/).click();
  }
  return cards;
}

function rolesOf(cards: Record<string, string | null>) {
  const names = Object.keys(cards);
  const count = (w: string) => names.filter((n) => cards[n] === w).length;
  const words = [...new Set(Object.values(cards).filter((w) => w !== null))].sort((a, b) => count(b) - count(a));
  return {
    civil: words[0],
    civils: names.filter((n) => cards[n] === words[0]),
    undercover: names.find((n) => cards[n] === words[1])!,
    white: names.find((n) => cards[n] === null)!,
  };
}

/** La sauvegarde finit un instant après l'appui : l'attendre avant de recharger la page. */
function lastSavedEvent(page: Page) {
  return page.evaluate(
    () =>
      new Promise((resolve, reject) => {
        const open = indexedDB.open("jeux-soiree");
        open.onerror = () => reject(open.error);
        open.onsuccess = () => {
          const get = open.result.transaction("kv").objectStore("kv").get("game:undercover");
          get.onerror = () => reject(get.error);
          get.onsuccess = () => {
            open.result.close();
            resolve(get.result?.events.at(-1)?.type);
          };
        };
      }),
  );
}

async function eliminate(page: Page, name: string) {
  await button(page, "Passer au vote").click();
  await page.getByRole("group", { name: "Joueurs" }).getByRole("button", { name }).click();
  await button(page, `Éliminer ${name}`).click();
}

test("partie normale : Mister White rate, l'Undercover tombe, puis on rejoue", async ({ page }) => {
  await setUp(page);
  await button(page, "Distribuer les cartes").click();
  const cards = await readCards(page, table, true);
  const { civil, civils, undercover, white } = rolesOf(cards);
  expect(civils).toHaveLength(3);
  await expect(page.getByRole("heading", { name: "Manche 1" })).toBeVisible();
  await expect(page.getByRole("heading", { name: `${white} commence` })).toHaveCount(0);

  await eliminate(page, white);
  await page.getByLabel("Quel est le mot des Civils ?").fill("zzzzzz");
  await button(page, "Valider la réponse").click();
  // Le mot ne doit pas apparaître devant tout le monde.
  await expect(page.getByText("c’est raté")).toBeVisible();
  expect(await page.locator("main").innerText()).not.toContain(civil);
  await button(page, "Continuer").click();

  // La partie survit à la fermeture de l'app.
  await expect.poll(() => lastSavedEvent(page)).toBe("accept");
  await page.reload();
  await button(page, "Reprendre la partie").click();
  await button(page, "Manche suivante").click();
  await expect(page.getByRole("heading", { name: "Manche 2" })).toBeVisible();
  await eliminate(page, undercover);
  await expect(page.getByRole("heading", { name: "Les Civils gagnent" })).toBeVisible();
  await expect(page.getByText(civil, { exact: true })).toBeVisible();

  await button(page, "Rejouer avec les mêmes").click();
  await expect(button(page, /^Je suis /)).toBeVisible();
  const again = rolesOf(await readCards(page, table, true));
  expect(again.civil).not.toBe(civil);
});

test("nouveau mot à chaque manche : les rôles restent jusqu'à la fin", async ({ page }) => {
  await setUp(page);
  await customize(page);
  await page.getByLabel(/Nouveau mot à chaque manche/).check();
  await button(page, "Distribuer les cartes").click();
  const before = rolesOf(await readCards(page, table, true));
  await eliminate(page, before.civils[0]);
  await expect(page.getByText("Son rôle : Civil")).toBeVisible();
  await button(page, "Distribuer le nouveau mot").click();
  await expect(page.getByText("chacun garde le même rôle")).toBeVisible();

  const left = table.filter((n) => n !== before.civils[0]);
  const cards = await readCards(page, left, false);
  expect(cards[before.white]).toBeNull();
  expect(cards[before.civils[1]]).toBe(cards[before.civils[2]]);
  expect(cards[before.undercover]).not.toBe(cards[before.civils[1]]);
  expect(cards[before.civils[1]]).not.toBe(before.civil);

  await eliminate(page, before.civils[1]);
  await expect(page.getByRole("heading", { name: "Les infiltrés gagnent" })).toBeVisible();
  await expect(page.getByText("Les mots joués")).toBeVisible();
});

test("Mister White gagne en trouvant le mot, ou en contestant", async ({ page }) => {
  await setUp(page);
  await button(page, "Distribuer les cartes").click();
  let { civil, white } = rolesOf(await readCards(page, table, true));
  await eliminate(page, white);
  await page.getByLabel("Quel est le mot des Civils ?").fill(`les ${civil.toUpperCase()} !`);
  await button(page, "Valider la réponse").click();
  await expect(page.getByRole("heading", { name: "Mister White gagne" })).toBeVisible();

  await button(page, "Rejouer avec les mêmes").click();
  ({ civil, white } = rolesOf(await readCards(page, table, true)));
  await eliminate(page, white);
  await page.getByLabel("Quel est le mot des Civils ?").fill("zzzzzz");
  await button(page, "Valider la réponse").click();
  await button(page, "Vérifier en secret").click();
  await expect(button(page, "C’était la même chose")).toHaveCount(0);
  await button(page, "Maintiens pour voir ta carte").press("Enter");
  await button(page, "C’était la même chose").click();
  await expect(page.getByRole("heading", { name: "Mister White gagne" })).toBeVisible();
});

test("rôles cachés, égalité, revoir une carte et abandon", async ({ page }) => {
  await setUp(page);
  await customize(page);
  await page.getByLabel(/Révéler le rôle/).uncheck();
  await button(page, "Distribuer les cartes").click();
  const cards = await readCards(page, table, true);
  const { civils } = rolesOf(cards);
  await button(page, "Passer au vote").click();
  await button(page, "Personne ne sort").click();
  await expect(page.getByText("5 joueurs encore en jeu")).toBeVisible();
  await button(page, "Manche suivante").click();

  await button(page, "Revoir une carte").click();
  await page.getByRole("button", { name: civils[0] }).click();
  await button(page, `Je suis ${civils[0]}`).click();
  await button(page, "Maintiens pour voir ta carte").focus();
  await page.keyboard.down("Enter");
  await expect(page.getByTestId("secret")).toContainText(cards[civils[0]]!);
  await page.keyboard.up("Enter");
  await button(page, "C’est bon").click();

  await eliminate(page, civils[0]);
  await expect(page.getByText("Son rôle reste secret.")).toBeVisible();
  await button(page, "Retour").click();
  await button(page, "Abandonner la partie").click();
  await expect(button(page, "Distribuer les cartes")).toBeVisible();
  await expect(page.getByLabel(/Révéler le rôle/)).not.toBeChecked();
});

test("réglages : bloque une répartition impossible et joue avec ses propres mots", async ({ page }) => {
  await setUp(page, ["Ana", "Bob", "Cléo"]);
  await customize(page);
  await button(page, "Plus de Undercover").click();
  await expect(page.getByText("Il faut plus de Civils que d’infiltrés.")).toBeVisible();
  await expect(button(page, "Distribuer les cartes")).toBeDisabled();
  await button(page, "Répartition conseillée").click();

  await button(page, "Ajouter mes mots").click();
  await page.getByLabel("Premier mot").fill("Café");
  await page.getByLabel("Deuxième mot").fill("the");
  await button(page, "Ajouter la paire").click();
  await expect(page.getByText("Cette paire existe déjà.")).toBeVisible();
  await page.getByLabel("Premier mot").fill("Kévin");
  await page.getByLabel("Deuxième mot").fill("Jordan");
  await button(page, "Ajouter la paire").click();
  await button(page, "Modifier Kévin et Jordan").click();
  await page.getByLabel("Deuxième mot").fill("Dylan");
  await button(page, "Enregistrer").click();
  await expect(button(page, "Modifier Kévin et Dylan")).toBeVisible();
  await button(page, "Retour").click();

  await expect(page.getByLabel(/Mes mots/)).toBeChecked();
  for (const theme of await page.locator("label").filter({ hasText: /^(Nourriture|Animaux|Objets|Lieux|Métiers|Films et séries|Sport|Musique|Vie quotidienne|Soirée)$/ }).all()) await theme.click();
  await page.getByLabel(/Mes mots/).uncheck();
  await expect(page.getByText("Choisis au moins un thème de mots.")).toBeVisible();
  await page.getByLabel(/Mes mots/).check();
  await button(page, "Distribuer les cartes").click();
  const cards = await readCards(page, ["Ana", "Bob", "Cléo"], true);
  expect([...new Set(Object.values(cards))].sort()).toEqual(["Dylan", "Kévin"]);
});

test("annuler : une élimination, une manche ou un vote, mais jamais une carte vue", async ({ page }) => {
  await setUp(page);
  await button(page, "Distribuer les cartes").click();
  const { civils } = rolesOf(await readCards(page, table, true));
  await expect(page.getByRole("heading", { name: "Manche 1" })).toBeVisible();
  await expect(button(page, "Annuler")).toHaveCount(0);

  await button(page, "Passer au vote").click();
  await button(page, "Annuler").click();
  await expect(button(page, "Passer au vote")).toBeVisible();

  // Mauvais joueur touché : on revient au vote, et il est de nouveau en jeu.
  await eliminate(page, civils[0]);
  await expect(page.getByText("Son rôle : Civil")).toBeVisible();
  await button(page, "Annuler").click();
  await page.getByRole("group", { name: "Joueurs" }).getByRole("button", { name: civils[0] }).click();
  await expect(button(page, `Éliminer ${civils[0]}`)).toBeEnabled();
  await button(page, "Personne ne sort").click();
  await expect(page.getByText("5 joueurs encore en jeu")).toBeVisible();
});

test("effacer une partie en cours demande une confirmation", async ({ page }) => {
  await setUp(page);
  await button(page, "Distribuer les cartes").click();
  await expect.poll(() => lastSavedEvent(page)).toBe("start");
  await page.reload();
  await button(page, "Commencer une autre partie").click();
  await expect(page.getByRole("dialog")).toContainText("Tu ne pourras plus la reprendre.");
  await page.keyboard.press("Escape");
  await expect(button(page, "Reprendre la partie")).toBeVisible();
  await button(page, "Commencer une autre partie").click();
  await button(page, "Effacer et recommencer").click();
  await expect(button(page, "Distribuer les cartes")).toBeVisible();
});

test("réglages courts, règles à portée de main, et retour aux noms", async ({ page }) => {
  await setUp(page);
  // L'essentiel tient sans ouvrir « Personnaliser ».
  await expect(button(page, "Plus de Undercover")).toBeHidden();
  await button(page, "Règles").click();
  await expect(page.getByRole("dialog")).toContainText("sans le dire");
  await button(page, "Compris").click();
  await button(page, "Modifier les joueurs").click();
  await button(page, "Continuer avec 5 joueurs").click();
  await expect(button(page, "Distribuer les cartes")).toBeVisible();
});

test("son coupé : les ciseaux passent sans bruit, même après un rechargement", async ({ page }) => {
  const effects = await watchEffects(page);
  await page.goto("/");
  await button(page, "Couper le son").click();
  await expect(button(page, "Remettre le son")).toBeVisible();
  await setUp(page);
  await button(page, "Distribuer les cartes").click();
  const { civils } = rolesOf(await readCards(page, table, true));
  await eliminate(page, civils[0]);
  await expect(page.getByText("Son rôle : Civil")).toBeVisible();
  expect(await effects.scenes()).toEqual(["innocent"]);
  expect(await effects.sounds()).toBe(0);
  expect(await effects.music()).toBe(0);
  await page.goto("/");
  await expect(button(page, "Remettre le son")).toBeVisible();
});

test("les cartes ne font aucun bruit, l'élimination si", async ({ page }) => {
  const effects = await watchEffects(page);
  await setUp(page);
  await button(page, "Distribuer les cartes").click();
  const { civils } = rolesOf(await readCards(page, table, true));
  expect(await effects.sounds()).toBe(0);
  await eliminate(page, civils[0]);
  if (await effects.audible()) await expect.poll(effects.sounds).toBeGreaterThan(0);
});

test("le compte à rebours s'emballe, puis explose", async ({ page }) => {
  await page.clock.install();
  const effects = await watchEffects(page);
  await setUp(page);
  await button(page, "Distribuer les cartes").click();
  await readCards(page, table, true);
  await button(page, "Passer au vote").click();
  await button(page, "1 min").click();
  await page.clock.runFor(45_000);
  await expect(page.getByRole("timer")).toHaveText("0:15");
  expect(await effects.sounds()).toBe(0);
  await page.clock.runFor(8_000);
  await expect(page.getByRole("timer")).toHaveText("7");
  const ticks = await effects.sounds();
  if (await effects.audible()) expect(ticks).toBeGreaterThan(0);
  await page.clock.runFor(7_200);
  await expect.poll(effects.scenes).toEqual(["boum"]);
  await expect(page.getByText("Temps écoulé !")).toBeVisible();
  if (await effects.audible()) expect(await effects.sounds()).toBeGreaterThan(ticks);
  await expect(button(page, "Choisis un joueur")).toBeVisible();
});

test("chaque jeu a sa musique, et la partie se joue sans", async ({ page }) => {
  const effects = await watchEffects(page);
  await page.goto("/");
  test.skip(!(await effects.audible()), "pas de son dans ce navigateur");
  await page.getByRole("heading", { name: "Jeux de soirée" }).click();
  await expect.poll(effects.music).toBe(1);
  await page.getByRole("link", { name: /Undercover/ }).click();
  await expect.poll(effects.music).toBe(2);
  await page.getByLabel("Nom du joueur").click();
  await page.waitForTimeout(500);
  expect(await effects.music()).toBe(2);
  expect(await effects.sounds()).toBe(0);
});

test("rien ne bouge si le téléphone demande moins d'animations", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await expect(page.getByRole("link", { name: /Undercover/ })).toBeVisible();
  expect(await page.evaluate(() => document.getAnimations().filter((a) => a.playState === "running").length)).toBe(0);
});

import { mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import type { Page } from "@playwright/test";
import { expect, test } from "../../../tests/e2e/test";

const dir = path.join("test-results", "audit");
const names = ["Ana", "Bob", "Cléo", "Dan", "Eva", "Fanny", "Gus", "Maximilien"];

/** Parcourt l'app comme un joueur : compte les appuis, photographie et mesure. */
class Visit {
  taps = 0;
  private shots: object[] = [];
  private seen = new Set<string>();
  constructor(readonly page: Page, private readonly file: string, private next: number) {}

  button = (name: string | RegExp) => this.page.getByRole("button", { name, exact: typeof name === "string" });
  async tap(name: string | RegExp) {
    this.taps++;
    await this.button(name).first().click();
  }

  async shot(name: string) {
    if (this.seen.has(name)) return;
    this.seen.add(name);
    await this.page.waitForTimeout(450);
    const id = `${String(this.next++).padStart(2, "0")}-${name}`;
    await this.page.screenshot({ path: path.join(dir, `${id}.png`) });
    const measures = await this.page.evaluate(measure);
    if (measures.ecrans > 1.05) await this.page.screenshot({ path: path.join(dir, `${id}-entier.png`), fullPage: true, style: "[class*=dock] { position: relative !important }" });
    this.shots.push({ ecran: id, appuis: this.taps, ...measures });
    writeFileSync(path.join(dir, `mesures-${this.file}.json`), JSON.stringify(this.shots));
  }

  /** Photographie une fenêtre, puis la ferme : un détour, qui ne compte pas dans les appuis. */
  async look(opener: string, name: string) {
    await this.button(opener).click();
    await this.shot(name);
    await this.page.keyboard.press("Escape");
  }

  async addPlayers(list: string[]) {
    for (const name of list) {
      await this.page.getByLabel("Nom du joueur").fill(name);
      await this.page.getByLabel("Nom du joueur").press("Enter");
      this.taps++;
      await expect(this.button(`Modifier ${name}`)).toBeVisible();
    }
  }

  /** Tour de distribution complet. Renvoie le texte de chaque carte. */
  async deal(count: number, prefix: string) {
    const cards: Record<string, string> = {};
    for (let i = 0; i < count; i++) {
      const name = (await this.button(/^Je suis /).innerText()).replace("Je suis ", "");
      await this.shot(`${prefix}-passe-telephone`);
      await this.tap(`Je suis ${name}`);
      await this.shot(`${prefix}-choix-carte`);
      await this.tap(/^Carte \d+$/);
      await this.shot(`${prefix}-carte-cachee`);
      const box = (await this.button("Maintiens pour voir ta carte").boundingBox())!;
      await this.page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
      await this.page.mouse.down();
      this.taps++;
      cards[name] = await this.page.getByTestId("secret").innerText();
      await this.shot(`${prefix}-carte-vue`);
      await this.page.mouse.up();
      await this.shot(`${prefix}-carte-suite`);
      await this.tap(/J’ai vu/);
    }
    return cards;
  }
}

/** Exécuté dans la page. */
function measure() {
  const visible = (e: Element) => {
    const r = e.getBoundingClientRect();
    const s = getComputedStyle(e);
    // Le contenu d'un volet fermé garde une taille, mais ne se voit pas.
    if (!e.checkVisibility()) return false;
    return r.width > 1 && r.height > 1 && s.visibility !== "hidden" && s.opacity !== "0";
  };
  const root = document.querySelector("dialog[open]") ?? document.body;
  const label = (e: Element) => (e.getAttribute("aria-label") ?? e.textContent ?? "").trim().replace(/\s+/g, " ").slice(0, 40);
  const targets = [...root.querySelectorAll("button, a, summary, label:has(input[type=checkbox]), label:has(input[type=radio]), input:not([type=checkbox]):not([type=radio]):not([hidden])")].filter(visible);
  const boxes = targets.map((e) => e.getBoundingClientRect());

  const canvas = document.createElement("canvas").getContext("2d", { willReadFrequently: true })!;
  const rgba = (color: string) => {
    canvas.clearRect(0, 0, 1, 1);
    canvas.fillStyle = color;
    canvas.fillRect(0, 0, 1, 1);
    return [...canvas.getImageData(0, 0, 1, 1).data];
  };
  const luminance = (c: number[]) => {
    const [r, g, b] = c.map((v) => (v / 255 <= 0.04045 ? v / 255 / 12.92 : ((v / 255 + 0.055) / 1.055) ** 2.4));
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  };
  const background = (e: Element | null): number[] => {
    for (; e; e = e.parentElement) {
      // Une feuille de papier est peinte par ::after, sous le texte.
      const paper = getComputedStyle(e, "::after");
      for (const s of paper.content === "none" ? [getComputedStyle(e)] : [paper, getComputedStyle(e)]) {
        const c = rgba(s.backgroundColor);
        if (c[3] > 250) return c;
      }
    }
    return [255, 255, 255, 255];
  };
  const texts = [...root.querySelectorAll("*")].filter(
    (e) => !e.closest("svg, .visually-hidden, script, style, select") && visible(e) && [...e.childNodes].some((n) => n.nodeType === 3 && n.textContent!.trim()),
  );
  const contrasts = texts.map((e) => {
    const s = getComputedStyle(e);
    const [a, b] = [luminance(rgba(s.color).slice(0, 3)), luminance(background(e).slice(0, 3))].sort((x, y) => y - x);
    const size = parseFloat(s.fontSize);
    const large = size >= 24 || (size >= 18.66 && Number(s.fontWeight) >= 700);
    return { texte: label(e), rapport: Math.round(((a + 0.05) / (b + 0.05)) * 10) / 10, large, size, off: !!e.closest(":disabled") };
  });
  const tight: string[] = [];
  boxes.forEach((a, i) => boxes.forEach((b, j) => {
    if (j <= i || targets[i].contains(targets[j]) || targets[j].contains(targets[i])) return;
    // Le bouton collé en bas passe au-dessus de la page : pas un vrai voisin.
    if ((targets[i].closest("[class*=dock]") === null) !== (targets[j].closest("[class*=dock]") === null)) return;
    const dx = Math.max(a.left, b.left) - Math.min(a.right, b.right), dy = Math.max(a.top, b.top) - Math.min(a.bottom, b.bottom);
    const gap = Math.max(dx, dy);
    if (gap >= 0 && gap < 7.5) tight.push(`${label(targets[i])} | ${label(targets[j])} : ${Math.round(gap)} px`);
  }));
  const mains = targets.filter((e) => e.matches(".btn:not(.btn-quiet, .btn-danger, .btn-text)"));
  return {
    ecrans: Math.round((document.documentElement.scrollHeight / innerHeight) * 10) / 10,
    mots: (root as HTMLElement).innerText.split(/\s+/).filter((w) => /[\p{L}\d]/u.test(w)).length,
    cibles: targets.length,
    principaux: mains.map((e) => `${label(e)} (${Math.round(e.getBoundingClientRect().top)} px${(e as HTMLButtonElement).disabled ? ", inactif" : ""})`),
    petits: targets.filter((_, i) => boxes[i].width < 47.5 || boxes[i].height < 47.5).map(label),
    serres: tight.slice(0, 8),
    contrastesFaibles: contrasts.filter((c) => !c.off && c.rapport < (c.large ? 3 : 4.5)).map((c) => `${c.texte} : ${c.rapport}`),
    plusPetitTexte: Math.min(...contrasts.map((c) => c.size)),
  };
}

test.beforeAll(() => mkdirSync(dir, { recursive: true }));

test.beforeEach(async ({ page }) => {
  // Même hasard à chaque audit : les captures se comparent d'une fois sur l'autre.
  await page.addInitScript(() => {
    // Un vrai téléphone sait garder l'écran allumé, le navigateur de test non.
    const lock = Object.assign(new EventTarget(), { released: false, type: "screen", release: async () => {} });
    Object.defineProperty(navigator, "wakeLock", { value: { request: async () => lock } });
    let s = 11;
    crypto.getRandomValues = ((array: Uint32Array) => {
      for (let i = 0; i < array.length; i++) array[i] = s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
      return array;
    }) as typeof crypto.getRandomValues;
  });
});

test("accueil, joueurs et Undercover", async ({ page }) => {
  const v = new Visit(page, "1-undercover", 1);
  await page.goto("/");
  await v.shot("accueil-premiere-fois");
  v.taps++;
  await page.getByRole("link", { name: /Undercover/ }).click();
  await expect(page.getByLabel("Nom du joueur")).toBeVisible();
  await v.shot("joueurs-vide");
  await v.addPlayers(names.slice(0, 6));
  await v.shot("joueurs-six");
  await v.tap("Modifier Cléo");
  await v.shot("joueur-fiche");
  await page.keyboard.press("Escape");
  v.taps--;
  await v.tap("Continuer avec 6 joueurs");
  await expect(v.button("Distribuer les cartes")).toBeEnabled();
  await v.shot("uc-reglages");
  await v.look("Règles", "uc-regles");
  await v.tap("Distribuer les cartes");
  const cards = await v.deal(6, "uc");
  await v.shot("uc-indices");
  await v.tap("Passer au vote");
  await v.shot("uc-vote");

  const words = Object.fromEntries(Object.entries(cards).map(([n, t]) => [n, t.split("\n").filter(Boolean)[1]]));
  const count = (w: string) => Object.values(words).filter((x) => x === w).length;
  const white = Object.keys(words).find((n) => words[n] === "Mister White");
  const spy = Object.keys(words).find((n) => n !== white && count(words[n]) === 1)!;
  const vote = async (name: string) => {
    await page.getByRole("group", { name: "Joueurs" }).getByRole("button", { name }).click();
    v.taps++;
    await v.shot("uc-vote-choisi");
    await v.tap(`Éliminer ${name}`);
  };
  if (white) {
    await vote(white);
    await v.shot("uc-mister-white-devine");
    await page.getByLabel("Quel est le mot des Civils ?").fill("zèbre");
    await v.tap("Valider la réponse");
    await v.shot("uc-mister-white-rate");
    await v.tap("Continuer");
    await v.shot("uc-elimination");
    await v.tap("Manche suivante");
    await v.tap("Passer au vote");
  }
  await page.getByRole("button", { name: "Retour" }).click();
  await v.shot("uc-quitter");
  await v.tap("Continuer à jouer");
  await vote(spy);
  await v.shot("uc-fin");
  await page.goto("/");
  await expect(page.getByRole("link", { name: /Joueurs \(6/ })).toBeVisible();
  await v.shot("accueil-avec-joueurs");
});

test("Loup-Garou", async ({ page }) => {
  const v = new Visit(page, "2-loup", 40);
  await page.goto("/");
  v.taps++;
  await page.getByRole("link", { name: /Loup-Garou/ }).click();
  await v.addPlayers(names);
  await v.tap(`Continuer avec ${names.length} joueurs`);
  await expect(v.button("Distribuer les cartes")).toBeEnabled();
  await v.shot("lg-reglages");
  await v.look("Règles", "lg-regles");
  await v.tap("Distribuer les cartes");
  await v.deal(names.length, "lg");
  await v.shot("lg-rends-telephone");
  await v.tap("Je suis le narrateur");

  let turn = 0, day = 0;
  for (; turn < 150 && !(await v.button("Rejouer avec les mêmes").isVisible()); turn++) {
    const when = (await page.locator("h1").innerText()).toLowerCase().replace(" ", "-");
    const text = (await page.locator("h2").first().innerText()).normalize("NFD").replace(/[^\p{L} ]/gu, "").trim().toLowerCase().split(/\s+/).slice(0, 6).join("-");
    if (/-1$/.test(when)) await v.shot(`lg-${when}-${text}`);
    const dock = page.locator("fieldset").last();
    const main = dock.locator(".btn:not(.btn-text)").last();
    await expect(page.locator("fieldset[data-waiting]")).toHaveCount(0);
    if (when === "jour-1" && (await v.button("Autre résultat").isVisible()) && !day++) {
      await v.tap("Autre résultat");
      await v.shot("lg-autre-resultat");
      await expect(page.locator("fieldset[data-waiting]")).toHaveCount(0);
      await v.tap("Compter les voix dans l’app");
      await v.shot("lg-compter-les-voix");
      while (await v.button("Ne vote pas").isVisible()) {
        await expect(page.locator("fieldset[data-waiting]")).toHaveCount(0);
        await page.getByRole("group", { name: "Joueurs" }).getByRole("button").first().click();
      }
      await v.shot("lg-resultat-du-vote");
      await v.tap("Annuler");
      await v.tap("Passer au vote");
      await v.tap("Table");
      await v.shot("lg-table");
      await v.tap(/Ana/);
      await v.shot("lg-table-joueur");
      await v.tap("Fermer");
      await v.tap("Revenir à la partie");
      await expect(page.locator("fieldset[data-waiting]")).toHaveCount(0);
    }
    const choices = page.locator("[role=group] button[aria-pressed]");
    const picks = await choices.count();
    for (let k = picks - 1; k >= 0 && !(await main.isEnabled()); k--) { await choices.nth(k).click(); v.taps++; }
    v.taps++;
    await main.click();
  }
  await v.shot("lg-fin");
});

test("Loup-Garou : réglages avancés et petit téléphone", async ({ page }) => {
  const v = new Visit(page, "3-divers", 80);
  await page.goto("/loup-garou/");
  await v.addPlayers(names);
  await v.tap(`Continuer avec ${names.length} joueurs`);
  await page.getByText("Chaos", { exact: true }).click();
  await v.shot("lg-reglages-chaos");
  await page.getByText("Personnaliser", { exact: true }).click();
  await v.shot("lg-personnaliser");
  await page.locator("details details > summary").nth(1).click();
  await page.locator("details details > summary").nth(1).scrollIntoViewIfNeeded();
  await v.shot("lg-choix-a-la-main");
  await page.goto("/undercover/");
  await page.getByText("Personnaliser", { exact: true }).click();
  await v.shot("uc-personnaliser");
  await v.tap("Ajouter mes mots");
  await v.shot("uc-mes-mots");
  await page.setViewportSize({ width: 320, height: 568 });
  await page.goto("/");
  await v.shot("petit-accueil");
  await page.goto("/loup-garou/");
  await expect(v.button("Distribuer les cartes")).toBeVisible();
  await v.shot("petit-lg-reglages");
  await page.getByText("Personnaliser", { exact: true }).click();
  await page.locator("details details > summary").nth(1).click();
  await page.locator("details details > summary").nth(1).scrollIntoViewIfNeeded();
  await v.shot("petit-lg-choix-a-la-main");
  await page.goto("/undercover/");
  await expect(v.button("Distribuer les cartes")).toBeVisible();
  await v.shot("petit-uc-reglages");
  await v.tap("Distribuer les cartes");
  await v.shot("petit-passe-telephone");
  await page.goto("/undercover/");
  await expect(v.button("Reprendre la partie")).toBeVisible();
  await v.shot("petit-reprendre");
  await v.look("Commencer une autre partie", "petit-effacer");
});

import type { Page } from "@playwright/test";

type Spy = { __sounds: number; __music: number; __scenes: string[] };

/** À appeler avant d'ouvrir l'app : compte les sons lancés et note les scènes jouées, même très courtes. */
export async function watchEffects(page: Page) {
  await page.addInitScript(() => {
    const spy = window as unknown as Spy;
    spy.__sounds = 0;
    spy.__music = 0;
    spy.__scenes = [];
    // Le Safari de test sous Windows n'a pas de son.
    for (const type of typeof AudioContext === "undefined" ? [] : [AudioScheduledSourceNode, AudioBufferSourceNode]) {
      const { start } = type.prototype;
      type.prototype.start = function (this: AudioScheduledSourceNode, ...args: [number?]) {
        // La musique est d'abord calculée à part, puis lancée en boucle : ce n'est pas un bruit du jeu.
        const { loop, buffer } = this as AudioBufferSourceNode;
        if (loop && buffer && buffer.duration > 3) spy.__music++;
        else if (this.context instanceof AudioContext) spy.__sounds++;
        return start.apply(this, args);
      };
    }
    new MutationObserver((changes) => {
      for (const node of changes.flatMap((c) => [...c.addedNodes])) {
        if (!(node instanceof Element)) continue;
        for (const e of [node, ...node.querySelectorAll("[data-scene]")]) {
          if (e instanceof HTMLElement && e.dataset.scene) spy.__scenes.push(e.dataset.manner ?? e.dataset.scene);
        }
      }
    }).observe(document, { childList: true, subtree: true });
  });
  return {
    /** Faux dans un navigateur sans son : rien à compter. */
    audible: () => page.evaluate(() => typeof AudioContext !== "undefined"),
    /** Musiques lancées. */
    music: () => page.evaluate(() => (window as unknown as Spy).__music),
    sounds: () => page.evaluate(() => (window as unknown as Spy).__sounds),
    scenes: () => page.evaluate(() => (window as unknown as Spy).__scenes),
  };
}

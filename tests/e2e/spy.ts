import type { Page } from "@playwright/test";

type Spy = { __sounds: number; __scenes: string[] };

/** À appeler avant d'ouvrir l'app : compte les sons lancés et note les scènes jouées, même très courtes. */
export async function watchEffects(page: Page) {
  await page.addInitScript(() => {
    const spy = window as unknown as Spy;
    spy.__sounds = 0;
    spy.__scenes = [];
    // Le Safari de test sous Windows n'a pas de son.
    for (const type of typeof AudioContext === "undefined" ? [] : [AudioScheduledSourceNode, AudioBufferSourceNode]) {
      const { start } = type.prototype;
      type.prototype.start = function (this: AudioScheduledSourceNode, ...args: [number?]) {
        spy.__sounds++;
        return start.apply(this, args);
      };
    }
    new MutationObserver((changes) => {
      for (const node of changes.flatMap((c) => [...c.addedNodes])) {
        if (!(node instanceof Element)) continue;
        for (const e of [node, ...node.querySelectorAll("[data-scene], [data-snip]")]) {
          if (!(e instanceof HTMLElement)) continue;
          if (e.dataset.scene) spy.__scenes.push(e.dataset.scene);
          if (e.dataset.snip) spy.__scenes.push("ciseaux");
        }
      }
    }).observe(document, { childList: true, subtree: true });
  });
  return {
    /** Faux dans un navigateur sans son : rien à compter. */
    audible: () => page.evaluate(() => typeof AudioContext !== "undefined"),
    sounds: () => page.evaluate(() => (window as unknown as Spy).__sounds),
    scenes: () => page.evaluate(() => (window as unknown as Spy).__scenes),
  };
}

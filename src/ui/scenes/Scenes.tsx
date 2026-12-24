"use client";

import { useEffect, useState } from "react";
import type { Player } from "@/lib/players";
import { Art, Shapes } from "@/ui/art/Art";
import { Cut } from "@/ui/art/Cut";
import { disc, type Drawing } from "@/ui/art/paper";
import { village } from "@/ui/art/scenes";
import { useSound } from "@/ui/motion/sound";
import { Boom } from "./Boom";
import { Death } from "./Death";
import type { Manner } from "./manners";
import styles from "./scenes.module.css";

export type Scene = { name: "crepuscule" } | { name: "aube" } | { name: "boum" } | { name: "mort"; player: Player; manner: Manner; hushed?: boolean };

/** Durée de chaque scène, en millisecondes. La feuille se soulève pendant la fin. */
const lengths: Record<Scene["name"], number> = { crepuscule: 1900, aube: 1200, boum: 1600, mort: 2100 };

const night: Drawing = [["paille", disc(195, 420, 640, 40, 4)]];
const dark: Drawing = [["aubergine", disc(195, 420, 640, 40, 4)]];
const sun: Drawing = [["corail", disc(195, 300, 120, 26, 4)]];
const moon: Drawing = [["paille", disc(268, 96, 46, 24, 6)]];
const stars: Drawing = [["blanc", "M100,60 L104,69 L114,72 L104,76 L100,86 L96,76 L86,72 L96,69Z M150,132 L153,139 L161,142 L153,145 L150,153 L147,145 L139,142 L147,139Z M190,38 L193,45 L201,48 L193,51 L190,59 L187,51 L179,48 L187,45Z M296,176 L299,183 L307,186 L299,189 L296,197 L293,189 L285,186 L293,183Z"]];

/** Scènes à jouer l'une après l'autre. Chacune ne passe qu'une fois : revenir en arrière ne la rejoue pas. */
export function useScenes() {
  const [seen, setSeen] = useState<readonly string[]>([]);
  const [queue, setQueue] = useState<readonly Scene[]>([]);
  return {
    queue,
    next: () => setQueue((q) => q.slice(1)),
    clear: () => setQueue([]),
    /** À appeler pendant l'affichage : `key` dit de quel moment de la partie il s'agit. */
    cue(key: string, scenes: readonly Scene[]) {
      if (seen.includes(key)) return;
      setSeen([...seen, key]);
      setQueue(scenes);
    },
  };
}

type Props = { scenes: ReturnType<typeof useScenes> };

/** Grandes scènes devant l'écran suivant, déjà prêt dessous. Un appui termine celle en cours et ne touche rien d'autre. */
export function Scenes({ scenes: { queue, next, clear } }: Props) {
  if (!queue.length) return null;
  return <Playing key={queue.length} scene={queue[0]} last={queue.length === 1} onDone={next} onSkip={clear} />;
}

export function Playing({ scene, last, onDone, onSkip }: { scene: Scene; last: boolean; onDone: () => void; onSkip: () => void }) {
  const length = lengths[scene.name];
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return onSkip();
    // Filet de sécurité : une scène ne doit jamais bloquer la partie.
    const timer = setTimeout(onDone, length + 1000);
    return () => clearTimeout(timer);
    // Une scène ne change pas pendant qu'elle joue.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return (
    <div
      className={styles.scene}
      data-scene={scene.name}
      data-manner={scene.name === "mort" ? scene.manner : undefined}
      data-last={last || undefined}
      style={{ "--length": `${length}ms` } as React.CSSProperties}
      aria-hidden="true"
      onAnimationEnd={(e) => e.target === e.currentTarget && onDone()}
    >
      {scene.name === "aube" ? <Dawn /> : scene.name === "crepuscule" ? <Dusk /> : scene.name === "boum" ? <Boom /> : <Death {...scene} />}
    </div>
  );
}

function Dawn() {
  useSound("cloches", 200);
  return (
    <Art box="390 520" fit="xMidYMax slice" className={styles.sky}>
      <Shapes of={night} className={styles.light} />
      <Shapes of={sun} className={styles.sun} />
      <path fill="var(--encre)" d="M-200,470 H590 V540 H-200Z" />
      <Shapes of={village} at="translate(0 330)" />
    </Art>
  );
}

/** Le contraire de l'aube : le soleil se couche, la nuit gagne, les fenêtres s'éteignent une à une. */
function Dusk() {
  useSound("berceuse", 150);
  return (
    <>
      <Art box="390 520" fit="xMidYMax slice" className={styles.sky}>
        <Shapes of={sun} className={styles.setting} />
        <Shapes of={dark} className={styles.dark} />
        <Shapes of={moon} className={styles.moonrise} />
        <Shapes of={stars} className={styles.stars} />
        <path fill="var(--encre)" d="M-200,470 H590 V540 H-200Z" />
        <Shapes of={village} at="translate(0 330)" />
        <g transform="translate(0 330)" fill="var(--encre)">
          {["M54,50 L68,49 L68,68 L55,69Z", "M114,62 L128,61 L129,78 L115,79Z", "M188,44 L200,43 L201,64 L189,65Z", "M254,54 L268,53 L269,72 L255,73Z"].map((d, i) => (
            <path key={d} d={d} className={styles.shutter} style={{ "--turn": i } as React.CSSProperties} />
          ))}
        </g>
      </Art>
      <Cut size={4} className={styles.caption}>Le village s’endort</Cut>
    </>
  );
}

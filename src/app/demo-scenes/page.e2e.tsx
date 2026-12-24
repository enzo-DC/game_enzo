"use client";

import { useState } from "react";
import { FACE_COUNT } from "@/lib/players";
import { looks, type Manner } from "@/ui/scenes/manners";
import { Playing, type Scene } from "@/ui/scenes/Scenes";

const manners = Object.keys(looks) as Manner[];
const scenes: Record<string, Scene> = {
  crepuscule: { name: "crepuscule" },
  aube: { name: "aube" },
  boum: { name: "boum" },
  ...Object.fromEntries(manners.map((manner, i): [string, Scene] => [manner, { name: "mort", manner, player: { id: "x", name: "Maximilien", present: true, face: (i * 7 + 4) % FACE_COUNT } }])),
};

/** Toutes les grandes scènes, une par bouton. Elles restent sur leur dernière image. */
export default function Page() {
  const [name, setName] = useState<string | null>(null);
  return (
    <main data-world="loup-garou">
      {Object.keys(scenes).map((key) => <button key={key} type="button" className="btn btn-quiet" onClick={() => setName(key)}>{key}</button>)}
      {name && <Playing key={name} scene={scenes[name]} last onDone={() => {}} onSkip={() => {}} />}
    </main>
  );
}

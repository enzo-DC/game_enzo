"use client";

import { useEffect, useState } from "react";
import { balance, compositionProblem, MAX_PLAYERS, MIN_PLAYERS, styles as drawStyles, type Style } from "@/engine/werewolf/composition";
import { roles as sheets } from "@/engine/werewolf/roles";
import type { RoleId } from "@/engine/werewolf/types";
import { presentPlayers, type Player } from "@/lib/players";
import { randomInt } from "@/lib/random";
import { loadPlayers, loadSettings, saveSettings } from "@/storage";
import { Avatar } from "@/ui/shared/players/Avatar";
import { Stepper } from "@/ui/shared/Stepper";
import { RoleArt } from "./art";
import { drawRoles, fullComposition, readSettings, type Settings } from "./settings";
import styles from "./werewolf.module.css";

const styleText: Record<Style, [name: string, text: string]> = {
  decouverte: ["Découverte", "Les rôles de base, pour apprendre."],
  equilibre: ["Équilibré", "Un peu de tout, avec quelques Villageois."],
  chaos: ["Chaos", "Presque tout le monde peut avoir un pouvoir."],
};
// Sans rôle d'extension, « Découverte » donnerait les mêmes parties qu'« Équilibré ».
const offered = drawStyles.filter((s) => s !== "decouverte" || sheets.some((r) => r.group !== "base"));

const verdicts = { loups: "Avantage loups", equilibre: "Équilibré", village: "Avantage village" } as const;

type Props = { onPlayers: () => void; onStart: (players: Player[], settings: Settings, composition: RoleId[]) => void };

export function Setup({ onPlayers, onStart }: Props) {
  const [players, setPlayers] = useState<Player[] | null>(null);
  const [settings, setSettings] = useState<Settings | null>(null);

  useEffect(() => {
    let active = true;
    Promise.all([loadPlayers().catch(() => []), loadSettings("loup-garou").catch(() => undefined)]).then(([all, saved]) => {
      if (!active) return;
      const present = presentPlayers(all);
      setPlayers(present);
      setSettings(readSettings(saved, present.length, randomInt));
    });
    return () => {
      active = false;
    };
  }, []);

  if (!players || !settings) return null;

  const { roles, style } = settings;
  const size = players.length;
  const composition = fullComposition(roles, size);
  const problem = compositionProblem(size, composition);
  const { verdict } = balance(composition);
  const enough = size >= MIN_PLAYERS && size <= MAX_PLAYERS;
  const extra = roles.length - size;
  const problemText =
    size < MIN_PLAYERS ? `Il faut au moins ${MIN_PLAYERS} joueurs, en plus du narrateur.`
    : size > MAX_PLAYERS ? `Décoche des joueurs : ${MAX_PLAYERS} maximum.`
    : problem === "count" ? `Retire ${extra} ${extra > 1 ? "cartes" : "carte"}.`
    : problem === "no-wolf" ? "Il faut au moins un Loup-Garou."
    : null;

  function edit(change: Partial<Settings>) {
    const next = { ...settings!, ...change };
    setSettings(next);
    void saveSettings("loup-garou", next).catch(() => {});
  }
  const draw = (s: Style) => edit({ style: s, roles: drawRoles(size, s, randomInt) });
  const setCount = (id: RoleId, n: number) => edit({ roles: [...roles.filter((r) => r !== id), ...Array<RoleId>(n).fill(id)] });

  return (
    <>
      <section className={styles.block} aria-labelledby="who">
        <h2 id="who">Autour de la table</h2>
        <p>Le narrateur ne joue pas : ne l’ajoute pas à la liste.</p>
        {size > 0 && (
          <ul className={styles.guests}>
            {players.map((p) => <li key={p.id}><Avatar player={p} /><span>{p.name}</span></li>)}
          </ul>
        )}
        <button type="button" className={`btn ${size < MIN_PLAYERS ? "" : "btn-quiet"}`} onClick={onPlayers}>
          {size ? "Modifier les joueurs" : "Ajouter les joueurs"}
        </button>
      </section>

      {enough && (
        <>
          <section className={styles.block} aria-labelledby="roles">
            <h2 id="roles">Les cartes</h2>
            <div className={styles.styles} role="radiogroup" aria-label="Style de partie">
              {offered.map((s) => (
                <label key={s} className={styles.style}>
                  <input type="radio" name="style" checked={style === s} onChange={() => draw(s)} />
                  <span><strong>{styleText[s][0]}</strong>{styleText[s][1]}</span>
                </label>
              ))}
            </div>
            <button type="button" className="btn btn-quiet" onClick={() => draw(style)}>Tirer d’autres cartes</button>
            <p className={styles.balance} data-verdict={verdict} role="status">{verdicts[verdict]}</p>
            <div className={styles.cards}>
              {sheets.filter((r) => r.id !== "villageois").map((r) => (
                <div key={r.id} className={styles.row}>
                  <span className={styles.seatArt}><RoleArt role={r.id} /></span>
                  <Stepper label={r.name} value={roles.filter((id) => id === r.id).length} max={r.many ? size : 1} onChange={(n) => setCount(r.id, n)} />
                </div>
              ))}
              <div className={styles.row}>
                <span className={styles.seatArt}><RoleArt role="villageois" /></span>
                <p className={styles.fill}><span>Villageois<small>Ils complètent la table.</small></span><strong>{Math.max(0, size - roles.length)}</strong></p>
              </div>
            </div>
          </section>

          <section className={styles.block} aria-labelledby="options">
            <h2 id="options">Les options</h2>
            <label className={styles.toggle}>
              <span>Élire un Capitaine<small>Le premier jour. Sa voix compte double.</small></span>
              <input type="checkbox" checked={settings.captain} onChange={(e) => edit({ captain: e.target.checked })} />
            </label>
            <label className={styles.toggle}>
              <span>Révéler le rôle des morts<small>Sinon, le narrateur continue de les appeler la nuit.</small></span>
              <input type="checkbox" checked={settings.revealRoles} onChange={(e) => edit({ revealRoles: e.target.checked })} />
            </label>
          </section>
        </>
      )}

      <div className={styles.dock}>
        {problemText && <p role="alert">{problemText}</p>}
        <button type="button" className="btn btn-wide" disabled={problem !== null} onClick={() => onStart(players, settings, composition)}>Distribuer les cartes</button>
      </div>
    </>
  );
}

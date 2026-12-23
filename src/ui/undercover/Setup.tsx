"use client";

import { useEffect, useState } from "react";
import { themeIds, themeLabel, type ThemeId } from "@/data/words";
import { configProblem, MAX_PLAYERS, recommended, type ConfigProblem } from "@/engine/undercover/setup";
import { presentPlayers, type Player } from "@/lib/players";
import { loadOwnPairs, loadPlayers, loadSettings, saveSettings } from "@/storage";
import { Avatar } from "@/ui/shared/players/Avatar";
import { readSettings, type Settings } from "./settings";
import { Stepper } from "@/ui/shared/Stepper";
import styles from "./undercover.module.css";

const problemText: Record<ConfigProblem, string> = {
  "few-players": "Il faut au moins 3 joueurs à table.",
  "many-players": `Décoche des joueurs : ${MAX_PLAYERS} maximum.`,
  "no-infiltrator": "Il faut au moins un Undercover ou un Mister White.",
  "few-civilians": "Il faut plus de Civils que d’infiltrés.",
};

type Props = {
  onPlayers: () => void;
  onWords: () => void;
  onStart: (players: Player[], settings: Settings) => void;
};

export function Setup({ onPlayers, onWords, onStart }: Props) {
  const [players, setPlayers] = useState<Player[] | null>(null);
  const [settings, setSettings] = useState<Settings | null>(null);
  const [ownCount, setOwnCount] = useState(0);

  useEffect(() => {
    let active = true;
    Promise.all([
      loadPlayers().catch(() => []),
      loadSettings("undercover").catch(() => undefined),
      loadOwnPairs().catch(() => []),
    ]).then(([all, saved, own]) => {
      if (!active) return;
      const present = presentPlayers(all);
      setPlayers(present);
      setSettings(readSettings(saved, present.length));
      setOwnCount(own.length);
    });
    return () => {
      active = false;
    };
  }, []);

  if (!players || !settings) return null;

  const { undercovers, whites, themes } = settings;
  const problem = configProblem(players.length, settings);
  const useOwn = settings.own && ownCount > 0;
  const noWords = themes.length === 0 && !useOwn;
  const advice = recommended(players.length);
  const isAdvice = advice.undercovers === undercovers && advice.whites === whites;

  function edit(change: Partial<Settings>) {
    const next = { ...settings!, ...change };
    setSettings(next);
    void saveSettings("undercover", next).catch(() => {});
  }
  const toggleTheme = (id: ThemeId) =>
    edit({ themes: themes.includes(id) ? themes.filter((t) => t !== id) : [...themes, id] });

  return (
    <>
      <section className={styles.block} aria-labelledby="who">
        <h2 id="who">Autour de la table</h2>
        {players.length > 0 && (
          <ul className={styles.guests}>
            {players.map((p) => (
              <li key={p.id}><Avatar player={p} /><span>{p.name}</span></li>
            ))}
          </ul>
        )}
        <button type="button" className={`btn ${players.length < 3 ? "" : "btn-quiet"}`} onClick={onPlayers}>
          {players.length ? "Modifier les joueurs" : "Ajouter les joueurs"}
        </button>
      </section>

      {players.length >= 3 && (
        <>
          <section className={styles.block} aria-labelledby="roles">
            <h2 id="roles">Les rôles</h2>
            <p className={styles.civils}><strong>{Math.max(0, players.length - undercovers - whites)}</strong> Civils</p>
            <Stepper label="Undercover" value={undercovers} max={players.length} onChange={(n) => edit({ undercovers: n })} />
            <Stepper label="Mister White" value={whites} max={players.length} onChange={(n) => edit({ whites: n })} />
            {!isAdvice && (
              <button type="button" className="btn btn-quiet" onClick={() => edit(advice)}>Répartition conseillée</button>
            )}
          </section>

          <section className={styles.block} aria-labelledby="options">
            <h2 id="options">Les options</h2>
            <label className={styles.toggle}>
              <span>Nouveau mot à chaque manche<small>Les rôles restent, le téléphone refait un tour.</small></span>
              <input type="checkbox" checked={settings.newWordEachRound} onChange={(e) => edit({ newWordEachRound: e.target.checked })} />
            </label>
            <label className={styles.toggle}>
              <span>Révéler le rôle des éliminés<small>Mister White est toujours révélé.</small></span>
              <input type="checkbox" checked={settings.revealRoles} onChange={(e) => edit({ revealRoles: e.target.checked })} />
            </label>
          </section>

          <section className={styles.block} aria-labelledby="themes">
            <h2 id="themes">Les mots</h2>
            <div className={styles.themes}>
              {themeIds.map((id) => (
                <label key={id} className={styles.theme}>
                  <input type="checkbox" checked={themes.includes(id)} onChange={() => toggleTheme(id)} />
                  {themeLabel(id)}
                </label>
              ))}
              {ownCount > 0 && (
                <label className={styles.theme}>
                  <input type="checkbox" checked={settings.own} onChange={(e) => edit({ own: e.target.checked })} />
                  Mes mots ({ownCount})
                </label>
              )}
            </div>
            <button type="button" className="btn btn-quiet" onClick={onWords}>{ownCount ? "Modifier mes mots" : "Ajouter mes mots"}</button>
          </section>
        </>
      )}

      <div className={styles.dock}>
        {(problem || noWords) && <p role="alert">{problem ? problemText[problem] : "Choisis au moins un thème de mots."}</p>}
        <button type="button" className="btn btn-wide" disabled={problem !== null || noWords} onClick={() => onStart(players, settings)}>
          Distribuer les cartes
        </button>
      </div>
    </>
  );
}

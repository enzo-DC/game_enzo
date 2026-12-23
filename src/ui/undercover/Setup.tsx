"use client";

import { useEffect, useState } from "react";
import { themeIds, themeLabel, type ThemeId } from "@/data/words";
import { configProblem, MAX_PLAYERS, MIN_PLAYERS, recommended, type ConfigProblem } from "@/engine/undercover/setup";
import type { Player } from "@/lib/players";
import { Art, Shapes } from "@/ui/art/Art";
import { blankSheet, civilian, infiltrator } from "@/ui/art/scenes";
import { loadOwnPairs, loadSettings, saveSettings } from "@/storage";
import { Customize } from "@/ui/shared/Customize";
import { Stepper } from "@/ui/shared/Stepper";
import { TableSummary } from "@/ui/shared/TableSummary";
import { readSettings, type Settings } from "./settings";
import styles from "./undercover.module.css";

const problemText: Record<ConfigProblem, string> = {
  "few-players": `Il faut au moins ${MIN_PLAYERS} joueurs à table.`,
  "many-players": `Décoche des joueurs : ${MAX_PLAYERS} maximum.`,
  "no-infiltrator": "Il faut au moins un Undercover ou un Mister White.",
  "few-civilians": "Il faut plus de Civils que d’infiltrés.",
};

type Props = {
  /** Joueurs à table, en nombre suffisant. */
  players: Player[];
  custom: boolean;
  onCustom: (open: boolean) => void;
  onPlayers: () => void;
  onWords: () => void;
  onStart: (players: Player[], settings: Settings) => void;
};

export function Setup({ players, custom, onCustom, onPlayers, onWords, onStart }: Props) {
  const size = players.length;
  const [settings, setSettings] = useState<Settings | null>(null);
  const [ownCount, setOwnCount] = useState(0);

  useEffect(() => {
    let active = true;
    Promise.all([
      loadSettings("undercover").catch(() => undefined),
      loadOwnPairs().catch(() => []),
    ]).then(([saved, own]) => {
      if (!active) return;
      setSettings(readSettings(saved, size));
      setOwnCount(own.length);
    });
    return () => {
      active = false;
    };
  }, [size]);

  if (!settings) return null;

  const { undercovers, whites, themes } = settings;
  const problem = configProblem(size, settings);
  const useOwn = settings.own && ownCount > 0;
  const noWords = themes.length === 0 && !useOwn;
  const advice = recommended(size);
  const isAdvice = advice.undercovers === undercovers && advice.whites === whites;

  function edit(change: Partial<Settings>) {
    const next = { ...settings!, ...change };
    setSettings(next);
    void saveSettings("undercover", next).catch(() => {});
  }
  const toggleTheme = (id: ThemeId) =>
    edit({ themes: themes.includes(id) ? themes.filter((t) => t !== id) : [...themes, id] });

  const civils = Math.max(0, size - undercovers - whites);

  return (
    <>
      <TableSummary players={players} onEdit={onPlayers} />

      <section className={styles.block} aria-labelledby="roles">
        <h2 id="roles" className="visually-hidden">Dans cette partie</h2>
        <ul className={styles.roles}>
          <li className={`strip ${styles.roleRow}`}>
            <strong>{civils}</strong>
            <span>Civils<small>tous le même mot</small></span>
            {/* Autant de têtes que de Civils, tant qu'il y a la place. */}
            <Art box="176 124" className={`${styles.figure} ${styles.crowd}`} fit="xMaxYMax meet">
              {Array.from({ length: Math.min(civils, 3) }, (_, i) => <Shapes key={i} of={civilian} at={`translate(${70 - i * 34} ${i % 2 ? 4 : 0})`} />).reverse()}
            </Art>
          </li>
          {undercovers > 0 && (
            <li className={`strip ${styles.roleRow} ${styles.spy}`}>
              <strong>{undercovers}</strong>
              <span>{undercovers > 1 ? "Undercovers" : "Undercover"}<small>un mot presque pareil</small></span>
              <Art box="110 124" className={styles.figure}><Shapes of={infiltrator} /></Art>
            </li>
          )}
          {whites > 0 && (
            <li className={`strip ${styles.roleRow} ${styles.white}`}>
              <strong>{whites}</strong>
              <span>Mister White<small>pas de mot du tout</small></span>
              <Art box="110 124" className={styles.figure}><Shapes of={blankSheet} /></Art>
            </li>
          )}
        </ul>
      </section>

      <Customize summary="rôles, mots, options" open={custom} onToggle={onCustom}>
        <section className={styles.block} aria-labelledby="counts">
          <h2 id="counts">Les rôles</h2>
          <Stepper label="Undercover" value={undercovers} max={size} onChange={(n) => edit({ undercovers: n })} />
          <Stepper label="Mister White" value={whites} max={size} onChange={(n) => edit({ whites: n })} />
          {!isAdvice && (
            <button type="button" className="btn btn-quiet" onClick={() => edit(advice)}>Répartition conseillée</button>
          )}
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
      </Customize>

      <div className={styles.dock}>
        {(problem || noWords) && <p role="alert">{problem ? problemText[problem] : "Choisis au moins un thème de mots."}</p>}
        <button type="button" className="btn btn-wide" disabled={problem !== null || noWords} onClick={() => onStart(players, settings)}>
          Distribuer les cartes
        </button>
      </div>
    </>
  );
}

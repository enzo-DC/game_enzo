"use client";

import { useEffect, useState } from "react";
import { balance, compositionProblem, styles as drawStyles, type Style } from "@/engine/werewolf/composition";
import { roles as sheets } from "@/engine/werewolf/roles";
import type { RoleCategory, RoleId, RoleSheet } from "@/engine/werewolf/types";
import type { Player } from "@/lib/players";
import { randomInt } from "@/lib/random";
import { loadSettings, saveSettings } from "@/storage";
import { Customize } from "@/ui/shared/Customize";
import { Rules } from "@/ui/shared/Rules";
import { Screen } from "@/ui/shared/Screen";
import { Stepper } from "@/ui/shared/Stepper";
import { TableSummary } from "@/ui/shared/TableSummary";
import { Icon } from "@/ui/art/Icon";
import { RoleArt } from "./art";
import { categoryName } from "./labels";
import { drawRoles, fullComposition, readSettings, type Settings } from "./settings";
import styles from "./werewolf.module.css";

const styleText: Record<Style, [name: string, text: string]> = {
  decouverte: ["Découverte", "Les rôles de base, pour apprendre."],
  equilibre: ["Équilibré", "Un peu de tout."],
  chaos: ["Chaos", "Presque tout le monde a un pouvoir."],
};
const categories: readonly RoleCategory[] = ["loups", "village", "changeant", "solitaire"];

const verdicts = { loups: "Avantage loups", equilibre: "Forces égales", village: "Avantage village" } as const;

export const rules = [
  "Un narrateur garde le téléphone et ne joue pas. L’app lui dit quoi lire et quoi toucher.",
  "La nuit, tout le monde ferme les yeux. Les loups choisissent une victime, et chaque rôle utilise son pouvoir.",
  "Le jour, le village découvre les morts, débat, puis vote pour éliminer un suspect.",
  "Le village gagne quand tous les loups sont morts. Les loups gagnent quand il ne reste qu’eux.",
];

type Props = { /** Joueurs à table, en nombre suffisant. */ players: Player[]; onPlayers: () => void; onStart: (players: Player[], settings: Settings, composition: RoleId[]) => void };

export function Setup({ players, onPlayers, onStart }: Props) {
  const size = players.length;
  const [custom, setCustom] = useState(false);
  const [settings, setSettings] = useState<Settings | null>(null);

  useEffect(() => {
    let active = true;
    loadSettings("loup-garou").catch(() => undefined).then((saved) => {
      if (active) setSettings(readSettings(saved, size, randomInt));
    });
    return () => {
      active = false;
    };
  }, [size]);

  if (!settings) return <Screen title="Loup-Garou" world="loup-garou" cover>{null}</Screen>;

  const { roles, style } = settings;
  const composition = fullComposition(roles, size);
  const problem = compositionProblem(size, composition);
  const { verdict } = balance(composition);
  const extra = roles.length - size;
  const problemText =
    problem === "count" ? `Retire ${extra} ${extra > 1 ? "cartes" : "carte"}.`
    : problem === "no-wolf" ? "Il faut au moins un loup."
    : null;

  function edit(change: Partial<Settings>) {
    const next = { ...settings!, ...change };
    setSettings(next);
    void saveSettings("loup-garou", next).catch(() => {});
  }
  const draw = (s: Style) => edit({ style: s, roles: drawRoles(size, s, randomInt) });
  const setCount = (id: RoleId, n: number) => edit({ roles: [...roles.filter((r) => r !== id), ...Array<RoleId>(n).fill(id)] });
  const countOf = (id: RoleId) => composition.filter((r) => r === id).length;
  const chosen = sheets.filter((r) => countOf(r.id) > 0);
  /** Les Sœurs et les Frères s'ajoutent ensemble. */
  const row = ({ id, name, many, copies = 1, power, minPlayers }: RoleSheet) => (
    <div key={id} className={styles.row}>
      <span className={styles.seatArt}><RoleArt role={id} /></span>
      <Stepper
        label={name}
        hint={size < minPlayers ? `${power} Conseillé à partir de ${minPlayers} joueurs.` : power}
        value={countOf(id) / copies}
        max={many ? size : 1}
        onChange={(n) => setCount(id, n * copies)}
      />
    </div>
  );

  const help = (
    <Rules steps={rules}>
      <h3 className={styles.rolesTitle}>Les cartes de cette partie</h3>
      <dl className={styles.powers}>
        {chosen.map(({ id, name, power }) => <div key={id}><dt>{name}</dt><dd>{power}</dd></div>)}
      </dl>
    </Rules>
  );

  return (
    <Screen title="Loup-Garou" world="loup-garou" cover actions={help}>
      <TableSummary players={players} note="Le narrateur ne joue pas." onEdit={onPlayers} />

      <section className={styles.block} aria-labelledby="roles">
        <h2 id="roles">Dans cette partie</h2>
        <div className={styles.styles} role="radiogroup" aria-label="Style de partie">
          {drawStyles.map((s) => (
            <label key={s} className={`paper ${styles.style}`}>
              <input type="radio" name="style" className="visually-hidden" checked={style === s} onChange={() => draw(s)} />
              {styleText[s][0]}
            </label>
          ))}
        </div>
        <p className={styles.styleText}>{styleText[style][1]}</p>
        <ul className={styles.deck} aria-label="Cartes de la partie">
          {chosen.map(({ id, name }) => (
            <li key={id}><RoleArt role={id} /><span>{name}{countOf(id) > 1 && <strong>{`\u00a0×\u00a0${countOf(id)}`}</strong>}</span></li>
          ))}
        </ul>
        <div className={styles.redraw}>
          <p className={`paper ${styles.balance}`} data-verdict={verdict} role="status">{verdicts[verdict]}</p>
          <button type="button" className="btn btn-text" onClick={() => draw(style)}>Autres cartes</button>
        </div>
      </section>

      <Customize summary="cartes, options" open={custom} onToggle={setCustom}>
        <section className={styles.block} aria-labelledby="by-hand">
          <h2 id="by-hand">Choisir les cartes</h2>
          <p>Les Villageois complètent la table.</p>
          {categories.map((category) => {
            const list = sheets.filter((r) => r.category === category && r.id !== "villageois");
            const count = roles.filter((id) => list.some((r) => r.id === id)).length;
            return (
              <details key={category} className={styles.group}>
                <summary className="strip"><span>{categoryName[category]}</span><small>{count ? `${count} ${count > 1 ? "cartes" : "carte"}` : "aucune carte"}</small><Icon name="suite" /></summary>
                <div className={styles.cards}>{list.map(row)}</div>
              </details>
            );
          })}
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
      </Customize>

      <div className={styles.dock}>
        {problemText && <p role="alert">{problemText}</p>}
        <button type="button" className="btn btn-wide" disabled={problem !== null} onClick={() => onStart(players, settings, composition)}>Distribuer les cartes</button>
      </div>
    </Screen>
  );
}

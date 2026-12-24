"use client";

import { useEffect, useState } from "react";
import { canVote, scapegoatOf } from "@/engine/werewolf/day";
import { roleOf } from "@/engine/werewolf/roles";
import type { RoleId, State, Step } from "@/engine/werewolf/types";
import type { Player } from "@/lib/players";
import { Art, Shapes } from "@/ui/art/Art";
import { Cut } from "@/ui/art/Cut";
import { fit } from "@/ui/art/fit";
import { mawTeeth, mawTop } from "@/ui/art/scenes";
import { Fallen } from "@/ui/scenes/Fallen";
import { mannerOf } from "@/ui/scenes/manners";
import { Countdown } from "@/ui/shared/Countdown";
import { Modal } from "@/ui/shared/Modal";
import { Avatar } from "@/ui/shared/players/Avatar";
import { RoleArt, RoleFigure } from "./art";
import { Count } from "./Count";
import { actionLabel, callerName, causeName, list, newsText, optionLabel, outcomeText, passLabel, roleForStep, spoken, targetsTitle, tieLabel } from "./labels";
import { Ready } from "./Ready";
import { Targets } from "./Targets";
import styles from "./werewolf.module.css";

export type PhaseName = "resume" | "debat" | "agir" | "preparer" | "montrer" | "dormir";

/**
 * Écrans successifs d'une étape : une seule chose à faire sur chacun.
 * « dormir » a son écran seulement si un joueur regardait le téléphone : l'étape suivante lui montrerait d'autres rôles.
 * Sinon, la phrase se lit au début de l'étape suivante (`before`).
 */
export function phasesOf(step: Step): PhaseName[] {
  if (step.key === "matin") return ["resume", "agir"];
  if (step.key === "vote" && !step.rushed) return ["debat", "agir"];
  return [...(step.show ? (["preparer", "montrer"] as const) : (["agir"] as const)), ...(step.sleep && step.screenShown ? (["dormir"] as const) : [])];
}

type Props = {
  state: State;
  step: Step;
  phase: PhaseName;
  picked: readonly string[];
  /** Phrase qui rendort le rôle d'avant, à lire en premier. */
  before?: string;
  player: (id: string) => Player;
  /** Passe à l'écran suivant, ou répond si c'était le dernier. */
  onNext: (picked: readonly string[]) => void;
  /** Le Juge bègue vient de faire son signe. */
  onJudge: () => void;
  /** Montre sa carte à un joueur, en secret. */
  onReview: (id: string) => void;
};

export function StepView(props: Props) {
  return (
    <>
      {props.before && <p className={styles.before}>{spoken(props.before)}</p>}
      <Phase {...props} />
    </>
  );
}

function Phase(props: Props) {
  const { state, step, phase, picked, player, onNext } = props;
  // Accolades nécessaires : Chrome récent renvoie une promesse, que React prendrait pour un nettoyage.
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);
  const next = (label: string) => (
    <Ready dock>
      <button type="button" className="btn btn-wide" onClick={() => onNext(picked)}>{label}</button>
    </Ready>
  );

  switch (phase) {
    case "resume":
      return (
        <>
          <Cut size={2.8} className={styles.heading}>Pour toi seulement</Cut>
          <Summary state={state} player={player} />
          {next("Réveiller le village")}
        </>
      );
    case "debat":
      return (
        <>
          <Cut size={3.8} className={styles.heading}>Le village débat</Cut>
          <p className={styles.note}>Qui se cache parmi vous ? Lance un minuteur si vous voulez.</p>
          <Countdown minutes={[2, 3, 5]} />
          {next("Passer au vote")}
        </>
      );
    case "preparer":
      return (
        <>
          <section className={styles.center}>
            {roleForStep(step.key) && <div className={styles.shown}><RoleArt role={roleForStep(step.key)!} /></div>}
            <h2 className={styles.say}>{step.say}</h2>
          </section>
          {next(`Afficher la carte de ${player(step.show!.player).name}`)}
        </>
      );
    case "montrer":
      return (
        <>
          <section className={styles.center}>
            <p className={styles.shownName}>{player(step.show!.player).name}</p>
            <div className={styles.shown}><RoleArt role={step.show!.role} /></div>
            <Cut size={3.4}>{roleOf(step.show!.role).name}</Cut>
          </section>
          {next("C’est vu")}
        </>
      );
    case "dormir":
      return (
        <>
          <section className={styles.center}><h2 className={styles.say}>{spoken(step.sleep!)}</h2></section>
          {next("Suivant")}
        </>
      );
    case "agir":
      return step.deaths ? <Deaths {...props} /> : <Act {...props} />;
  }
}

const turnedText = "son modèle est mort, ce joueur devient loup. Préviens-le en secret";

/** Ce qui s'est passé cette nuit, avec les raisons. */
function Summary({ state, player }: Pick<Props, "state" | "player">) {
  const { turned } = state;
  const lines = [
    ...state.report.map((r) => [r.player, outcomeText[r.outcome]] as const),
    ...state.deaths
      .filter((d) => state.unannounced.includes(d.id) && !state.report.some((r) => r.player === d.id))
      .map((d) => [d.id, `mort par ${causeName[d.cause]}`] as const),
    ...turned.map((id) => [id, turnedText] as const),
  ];
  if (!lines.length) return <p>Nuit calme : personne n’a été visé.</p>;
  return (
    <ul className={styles.summary}>
      {lines.map(([id, text], i) => <li key={i}><Avatar player={player(id)} /><span><strong>{player(id).name}</strong> : {text}.</span></li>)}
    </ul>
  );
}

function Deaths({ state, step, player, onNext, onReview }: Props) {
  const shown = (id: string) => state.options.revealRoles && !state.veiled.includes(id);
  // Le matin, le narrateur l'a déjà lu sur l'écran d'avant.
  const turned = step.key === "matin" ? [] : (step.turned ?? []);
  return (
    <>
      <section className={styles.center}>
        <h2 className={styles.say}>{spoken(step.say)}</h2>
        <ul className={styles.dead} data-many={step.deaths!.length > 1 || undefined} data-news={!!step.news?.length || undefined}>
          {step.deaths!.map(player).map((p) => (
            <li key={p.id}>
              <Fallen player={p} manner={mannerOf[state.deaths.find((d) => d.id === p.id)!.cause]} />
              <strong style={fit(p.name)}>{p.name}</strong>
              <span className={styles.wasRole}>{shown(p.id) && <RoleArt role={state.roles[p.id]} />}<span>{shown(p.id) ? roleOf(state.roles[p.id]).name : "Son rôle reste secret."}</span></span>
            </li>
          ))}
        </ul>
        {!!step.news?.length && (
          <ul className={styles.news}>
            {step.news.map((n) => <li key={n.key}>{spoken(newsText(n, (id) => player(id).name))}</li>)}
          </ul>
        )}
      </section>
      {turned.map((id) => <p key={id} className={styles.note}>Pour toi seulement : {player(id).name}, {turnedText}.</p>)}
      <Ready dock>
        <button type="button" className="btn btn-wide" onClick={() => onNext([])}>Continuer</button>
        {step.maid && <button type="button" className="btn btn-wide btn-text" onClick={() => onReview(step.maid!)}>Montrer sa nouvelle carte à {player(step.maid).name}</button>}
      </Ready>
    </>
  );
}

/** Étapes où l'écran devient la gueule du loup. */
const devouring = ["loups", "grand-mechant", "loup-blanc", "infect-pere"];

function Act({ state, step, picked: initial, player, onNext, onJudge }: Props) {
  const { choice, key } = step;
  const only = choice.type === "players" && choice.max === 1 && choice.from.length === 1;
  const [picked, setPicked] = useState<readonly string[]>(initial.length ? initial : only ? choice.from : []);
  const [tie, setTie] = useState(initial.length > 1);
  const [counting, setCounting] = useState(false);
  /** Fenêtre « Autre résultat » du vote. */
  const [other, setOther] = useState(false);
  const voting = key === "vote" || key === "second-vote";

  if (counting && choice.type === "players") {
    return (
      <Count state={state} player={player} candidates={choice.from} second={key === "second-vote"} onResult={onNext} onCancel={() => setCounting(false)} />
    );
  }

  const art = roleForStep(key);
  const actors = list(step.actors.map((id) => player(id).name));
  const devours = devouring.includes(key);
  const names = choice.type === "options" ? "" : list(picked.map((id) => (choice.type === "roles" ? roleOf(id as RoleId).name : player(id).name)));
  const empty = choice.type === "ack" || choice.max === 0;
  const max = empty ? 0 : voting && !tie ? 1 : choice.max;
  const min = empty ? 0 : tie ? 2 : Math.max(1, choice.min);
  const silent = voting ? state.alive.filter((id) => !canVote(state, id)) : [];
  const scapegoat = key === "vote" && scapegoatOf(state) !== undefined;
  // Une question à choisir puis à valider. Sinon, deux réponses de même poids, loin de la place habituelle de « Continuer ».
  const longOptions = choice.type === "options" && choice.min === 0;
  // Le pouvoir de la carte touchée prend la place de la consigne : les cartes restent sous les yeux.
  const power = choice.type === "roles" && picked.length > 0 ? roleOf(picked[0] as RoleId).power : undefined;
  const notes = [
    ...(power ? [power] : step.notes.filter(() => !voting)),
    ...(voting && state.captain ? [`${player(state.captain).name} est Capitaine : sa voix compte double.`] : []),
    ...(voting && state.raven && state.alive.includes(state.raven) ? [`Le Corbeau ajoute deux voix contre ${player(state.raven).name}.`] : []),
    ...(silent.length ? [`Ne ${silent.length > 1 ? "votent" : "vote"} pas : ${list(silent.map((id) => player(id).name))}.`] : []),
    ...(voting && state.judge ? ["Le Juge a fait son signe : un second vote suivra."] : []),
    ...(tie ? ["Touche tous les joueurs à égalité."] : []),
  ];

  return (
    <>
      {/* Sans la lune : elle effacerait le titre écrit dessus. */}
      {devours && <Art box="0 0 390 344" fit="none" className={styles.maw}><Shapes of={mawTop.slice(1)} /></Art>}
      {(art || step.actors.length > 0) && (
        <div className={devours ? styles.pack : `strip ${styles.caller}`}>
          {art && !devours && <RoleFigure role={art} className={styles.figure} />}
          <p>{callerName(state, step)}{step.actors.length > 0 && <strong style={fit(actors)}>{actors}</strong>}</p>
        </div>
      )}
      <h2 className={styles.say}>{spoken(step.say)}</h2>
      {step.flair && (
        <ul className={styles.guests} aria-label="Joueurs flairés">
          {step.flair.players.map(player).map((p) => <li key={p.id}><Avatar player={p} /><span>{p.name}</span></li>)}
        </ul>
      )}
      {choice.type === "roles" ? <p className={styles.power} aria-live="polite">{notes.join(" ")}</p> : notes.map((note) => <p key={note} className={styles.note}>{note}</p>)}

      {choice.type === "players" && choice.from.length > 0 && (
        <div className={styles.aim}>
          {step.actors.length > 0 && !devours && <h3>{targetsTitle(step, max, choice.from.length)}</h3>}
          <Targets players={choice.from.map(player)} picked={picked} max={max} prey={devours} onChange={setPicked} />
        </div>
      )}
      {choice.type === "roles" && (
        <div className={styles.offers} role="group" aria-label="Cartes">
          {[...new Set(choice.from)].map((id) => {
            const role = roleOf(id as RoleId);
            return (
              <button key={id} type="button" className={styles.offer} aria-pressed={picked.includes(id)} onClick={() => setPicked([id])}>
                <RoleArt role={role.id} /><strong style={fit(role.name)}>{role.name}</strong>
              </button>
            );
          })}
        </div>
      )}

      {longOptions && (
        <div className={styles.block} role="group" aria-label="Réponses">
          {choice.from.map((id) => (
            <button key={id} type="button" className={`btn btn-wide btn-quiet ${styles.option}`} aria-pressed={picked.includes(id)} onClick={() => setPicked([id])}>{optionLabel[id]}</button>
          ))}
        </div>
      )}

      {choice.type === "options" && !longOptions ? (
        <div className={styles.answers}>
          <Ready>
            {choice.from.map((id) => <button key={id} type="button" className="btn btn-wide btn-quiet" onClick={() => onNext([id])}>{optionLabel[id] ?? id}</button>)}
          </Ready>
        </div>
      ) : (
      <Ready dock>
        {devours && <Art box="0 658 390 66" fit="none" className={styles.fangs}><Shapes of={mawTeeth} /></Art>}
        {empty ? (
          <button type="button" className="btn btn-wide" onClick={() => onNext([])}>Continuer</button>
        ) : (
          <>
            <button type="button" className="btn btn-wide" disabled={picked.length < min} onClick={() => onNext(picked)}>
              {picked.length < min
                ? choice.type === "roles" ? "Choisis une carte" : longOptions ? "Choisis une question" : min > 1 ? `Choisis ${max > min && !tie ? "au moins " : ""}${min} joueurs` : "Choisis un joueur"
                : tie ? tieLabel(scapegoat) : longOptions ? "Poser cette question" : actionLabel(key, names)}
            </button>
            {choice.min === 0 && !voting && <button type="button" className="btn btn-wide btn-text" onClick={() => onNext([])}>{passLabel(key)}</button>}
            {voting && !tie && <button type="button" className="btn btn-wide btn-text" onClick={() => setOther(true)}>Autre résultat</button>}
            {tie && <button type="button" className="btn btn-wide btn-text" onClick={() => { setTie(false); setPicked([]); }}>Pas d’égalité</button>}
          </>
        )}
      </Ready>
      )}

      {other && (
        <Modal title="Autre résultat" onClose={() => setOther(false)}>
          <Ready>
            {key === "vote" && <button type="button" className="btn btn-wide btn-quiet" onClick={() => { setTie(true); setOther(false); }}>Il y a égalité</button>}
            {step.judge && <button type="button" className="btn btn-wide btn-quiet" onClick={onJudge}>Le Juge a fait son signe</button>}
            <button type="button" className="btn btn-wide btn-quiet" onClick={() => { setOther(false); setCounting(true); }}>Compter les voix dans l’app</button>
            <button type="button" className="btn btn-wide btn-quiet" onClick={() => onNext([])}>
              {key === "second-vote" ? "Encore égalité, personne ne meurt" : "Personne ne meurt"}
            </button>
            <button type="button" className="btn btn-wide btn-text" onClick={() => setOther(false)}>Revenir au vote</button>
          </Ready>
        </Modal>
      )}
    </>
  );
}

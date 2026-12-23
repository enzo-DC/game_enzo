"use client";

import { useEffect, useState } from "react";
import { roleOf } from "@/engine/werewolf/roles";
import type { RoleId, State, Step } from "@/engine/werewolf/types";
import type { Player } from "@/lib/players";
import { Avatar } from "@/ui/shared/players/Avatar";
import { RoleArt } from "./art";
import { Count } from "./Count";
import { actionLabel, causeName, list, optionLabel, outcomeText, roleForStep, spoken } from "./labels";
import { Ready } from "./Ready";
import { Targets } from "./Targets";
import { Timer } from "./Timer";
import styles from "./werewolf.module.css";

export type Phase = "resume" | "debat" | "agir" | "preparer" | "montrer" | "dormir";

/** Écrans successifs d'une étape : une seule chose à faire sur chacun. */
export function phasesOf(step: Step): Phase[] {
  if (step.key === "matin") return ["resume", "agir"];
  if (step.key === "vote") return ["debat", "agir"];
  return [...(step.show ? (["preparer", "montrer"] as const) : (["agir"] as const)), ...(step.sleep ? (["dormir"] as const) : [])];
}

type Props = {
  state: State;
  step: Step;
  phase: Phase;
  picked: readonly string[];
  player: (id: string) => Player;
  /** Passe à l'écran suivant, ou répond si c'était le dernier. */
  onNext: (picked: readonly string[]) => void;
};

export function StepView(props: Props) {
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
          <h2 className={styles.subtitle}>Pour toi seulement</h2>
          <Summary state={state} player={player} />
          {next("Réveiller le village")}
        </>
      );
    case "debat":
      return (
        <>
          <h2 className={styles.say}>Le village débat</h2>
          <p className={styles.note}>Qui se cache parmi vous ? Lance un minuteur si vous voulez.</p>
          <Timer />
          {next("Passer au vote")}
        </>
      );
    case "preparer":
      return (
        <>
          <section className={styles.center}><h2>{step.say}</h2></section>
          {next(`Afficher la carte de ${player(step.show!.player).name}`)}
        </>
      );
    case "montrer":
      return (
        <>
          <section className={styles.center}>
            <p>{player(step.show!.player).name}</p>
            <div className={styles.shown}><RoleArt role={step.show!.role} /></div>
            <h2 className={styles.roleTitle}>{roleOf(step.show!.role).name}</h2>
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

/** Ce qui s'est passé cette nuit, avec les raisons. */
function Summary({ state, player }: Pick<Props, "state" | "player">) {
  const lines = [
    ...state.report.map((r) => [r.player, outcomeText[r.outcome]] as const),
    ...state.deaths
      .filter((d) => state.unannounced.includes(d.id) && !state.report.some((r) => r.player === d.id))
      .map((d) => [d.id, `mort par ${causeName[d.cause]}`] as const),
  ];
  if (!lines.length) return <p>Nuit calme : personne n’a été visé.</p>;
  return (
    <ul className={styles.summary}>
      {lines.map(([id, text], i) => <li key={i}><Avatar player={player(id)} /><span><strong>{player(id).name}</strong> : {text}.</span></li>)}
    </ul>
  );
}

function Deaths({ state, step, player, onNext }: Props) {
  return (
    <>
      <section className={styles.center}>
        <h2 className={styles.say}>{spoken(step.say)}</h2>
        <ul className={styles.dead}>
          {step.deaths!.map(player).map((p) => (
            <li key={p.id}>
              {state.options.revealRoles ? <div className={styles.deadArt}><RoleArt role={state.roles[p.id]} /></div> : <Avatar player={p} large />}
              <strong>{p.name}</strong>
              <span>{state.options.revealRoles ? roleOf(state.roles[p.id]).name : "Son rôle reste secret."}</span>
            </li>
          ))}
        </ul>
      </section>
      <Ready dock>
        <button type="button" className="btn btn-wide" onClick={() => onNext([])}>Continuer</button>
      </Ready>
    </>
  );
}

function Act({ state, step, picked: initial, player, onNext }: Props) {
  const { choice, key } = step;
  const only = choice.type === "players" && choice.max === 1 && choice.from.length === 1;
  const [picked, setPicked] = useState<readonly string[]>(initial.length ? initial : only ? choice.from : []);
  const [tie, setTie] = useState(initial.length > 1);
  const [counting, setCounting] = useState(false);
  const voting = key === "vote" || key === "second-vote";

  if (counting && choice.type === "players") {
    return (
      <Count state={state} player={player} candidates={choice.from} second={key === "second-vote"} onResult={onNext} onCancel={() => setCounting(false)} />
    );
  }

  const art = roleForStep(key);
  const names = list(picked.map((id) => (choice.type === "roles" ? roleOf(id as RoleId).name : player(id).name)));
  const empty = choice.type === "ack" || choice.max === 0;
  const max = empty ? 0 : voting && !tie ? 1 : choice.max;
  const min = empty ? 0 : tie ? 2 : Math.max(1, choice.min);
  const notes = [
    ...step.notes.filter(() => !voting),
    ...(voting && state.captain ? [`${player(state.captain).name} est Capitaine : sa voix compte double.`] : []),
    ...(tie ? ["Touche tous les joueurs à égalité."] : []),
  ];

  return (
    <>
      <div className={styles.call}>
        {art && <div className={styles.callArt}><RoleArt role={art} /></div>}
        <h2 className={styles.say}>{spoken(step.say)}</h2>
      </div>
      {step.actors.length > 0 && (
        <ul className={styles.guests} aria-label="Joueurs concernés">
          {step.actors.map(player).map((p) => <li key={p.id}><Avatar player={p} /><span>{p.name}</span></li>)}
        </ul>
      )}
      {notes.map((note) => <p key={note} className={styles.note}>{note}</p>)}

      {choice.type === "players" && choice.from.length > 0 && (
        <Targets players={choice.from.map(player)} picked={picked} max={max} onChange={setPicked} />
      )}
      {choice.type === "roles" && (
        <div className={styles.offers} role="group" aria-label="Cartes">
          {[...new Set(choice.from)].map((id) => {
            const role = roleOf(id as RoleId);
            return (
              <button key={id} type="button" className={styles.offer} aria-pressed={picked.includes(id)} onClick={() => setPicked([id])}>
                <RoleArt role={role.id} /><strong>{role.name}</strong><span>{role.power}</span>
              </button>
            );
          })}
        </div>
      )}

      {voting && (
        <div className={styles.block}>
          {!tie && key === "vote" && <button type="button" className="btn btn-wide btn-quiet" onClick={() => setTie(true)}>Il y a égalité</button>}
          {tie && <button type="button" className="btn btn-wide btn-quiet" onClick={() => { setTie(false); setPicked([]); }}>Pas d’égalité</button>}
          <button type="button" className="btn btn-wide btn-quiet" onClick={() => setCounting(true)}>Compter les voix dans l’app</button>
          <button type="button" className="btn btn-wide btn-quiet" onClick={() => onNext([])}>
            {key === "second-vote" ? "Encore égalité, personne ne meurt" : "Personne ne meurt"}
          </button>
        </div>
      )}

      <Ready dock>
        {choice.type === "options" ? (
          [...choice.from].reverse().map((id, i) => (
            <button key={id} type="button" className={`btn btn-wide ${i ? "" : "btn-quiet"}`} onClick={() => onNext([id])}>{optionLabel[id] ?? id}</button>
          ))
        ) : empty ? (
          <button type="button" className="btn btn-wide" onClick={() => onNext([])}>Continuer</button>
        ) : (
          <>
            {choice.min === 0 && !voting && <button type="button" className="btn btn-wide btn-quiet" onClick={() => onNext([])}>Ne rien faire</button>}
            <button type="button" className="btn btn-wide" disabled={picked.length < min} onClick={() => onNext(picked)}>
              {picked.length < min
                ? choice.type === "roles" ? "Choisis une carte" : min > 1 ? `Choisis ${min} joueurs` : "Choisis un joueur"
                : tie ? "Égalité, on revote" : actionLabel(key, names)}
            </button>
          </>
        )}
      </Ready>
    </>
  );
}

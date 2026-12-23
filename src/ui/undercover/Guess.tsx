"use client";

import { useState } from "react";
import { isGoodGuess, type DealtWords } from "@/engine/undercover/words";
import type { Player } from "@/lib/players";
import { Cut } from "@/ui/art/Cut";
import { Avatar } from "@/ui/shared/players/Avatar";
import { SecretCard } from "@/ui/shared/SecretCard";
import { SecretWord } from "./SecretWord";
import styles from "./undercover.module.css";

export function Guess({ player, words, onGuess }: { player: Player; words: DealtWords; onGuess: (text: string, correct: boolean) => void }) {
  const [text, setText] = useState("");
  return (
    <section className={styles.center}>
      <Avatar player={player} large />
      <Cut size={2.6}>{`${player.name} était Mister White`}</Cut>
      <p>Dernière chance : s’il trouve le mot des Civils, il gagne la partie.</p>
      <form
        className={styles.guess}
        onSubmit={(e) => {
          e.preventDefault();
          if (text.trim()) onGuess(text.trim(), isGoodGuess(text, words));
        }}
      >
        <label htmlFor="guess">Quel est le mot des Civils ?</label>
        <span className={`paper ${styles.field}`}><input id="guess" className={styles.input} value={text} onChange={(e) => setText(e.target.value)} autoComplete="off" autoCorrect="off" enterKeyHint="done" /></span>
        <button type="submit" className="btn btn-wide" disabled={!text.trim()}>Valider la réponse</button>
      </form>
    </section>
  );
}

type MissedProps = { player: Player; guess: string; word: string; onContest: () => void; onAccept: () => void };

/** Le mot reste caché aux autres : la partie peut continuer avec. */
export function Missed({ player, guess, word, onContest, onAccept }: MissedProps) {
  const [checking, setChecking] = useState(false);
  const [seen, setSeen] = useState(false);
  if (!checking) {
    return (
      <>
        <section className={styles.center}>
          <Avatar player={player} large out />
          <Cut size={2.8}>{`«\u00a0${guess}\u00a0», c’est raté`}</Cut>
          <p>{player.name}, tu peux vérifier le mot en secret. Ne le dis pas : la partie continue peut-être.</p>
        </section>
        <div className={styles.dock}>
          <button type="button" className="btn btn-wide" onClick={onAccept}>Continuer</button>
          <button type="button" className="btn btn-wide btn-text" onClick={() => setChecking(true)}>Vérifier en secret</button>
        </div>
      </>
    );
  }
  return (
    <>
    <section className={styles.secret}>
      <SecretCard title={`Pour ${player.name} seulement`} look="espion" onSeen={() => setSeen(true)}>
        <SecretWord intro="Le mot des Civils" word={word} help={`Ta réponse : ${guess}`} />
      </SecretCard>
      <button type="button" className="btn btn-wide" onClick={onAccept}>J’avais faux, continuer</button>
    </section>
    {seen && <button type="button" className="btn btn-wide btn-quiet" onClick={onContest}>C’était la même chose</button>}
    </>
  );
}

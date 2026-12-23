"use client";

import { useState } from "react";
import { isGoodGuess, type DealtWords } from "@/engine/undercover/words";
import type { Player } from "@/lib/players";
import { Avatar } from "@/ui/shared/players/Avatar";
import { SecretCard } from "@/ui/shared/SecretCard";
import styles from "./undercover.module.css";

export function Guess({ player, words, onGuess }: { player: Player; words: DealtWords; onGuess: (text: string, correct: boolean) => void }) {
  const [text, setText] = useState("");
  return (
    <section className={styles.center}>
      <Avatar player={player} large />
      <h2>{player.name} était Mister White</h2>
      <p>Dernière chance : s’il trouve le mot des Civils, il gagne la partie.</p>
      <form
        className={styles.guess}
        onSubmit={(e) => {
          e.preventDefault();
          if (text.trim()) onGuess(text.trim(), isGoodGuess(text, words));
        }}
      >
        <label htmlFor="guess">Quel est le mot des Civils ?</label>
        <input id="guess" className={styles.input} value={text} onChange={(e) => setText(e.target.value)} autoComplete="off" autoCorrect="off" enterKeyHint="done" />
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
      <section className={styles.center}>
        <h2>« {guess} », c’est raté</h2>
        <p>{player.name}, tu peux vérifier le mot en secret. Ne le dis pas : la partie continue peut-être.</p>
        <button type="button" className="btn btn-wide" onClick={onAccept}>Continuer</button>
        <button type="button" className="btn btn-wide btn-quiet" onClick={() => setChecking(true)}>Vérifier en secret</button>
      </section>
    );
  }
  return (
    <section className={styles.block}>
      <h2>Pour {player.name} seulement</h2>
      <SecretCard onSeen={() => setSeen(true)}>
        <span className={styles.wordIntro}>Le mot des Civils</span>
        <strong className={styles.word}>{word}</strong>
        <span className={styles.wordHelp}>Ta réponse : {guess}</span>
      </SecretCard>
      <button type="button" className="btn btn-wide" onClick={onAccept}>J’avais faux, continuer</button>
      {seen && <button type="button" className="btn btn-wide btn-quiet" onClick={onContest}>C’était la même chose</button>}
    </section>
  );
}

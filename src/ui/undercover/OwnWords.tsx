"use client";

import { useEffect, useRef, useState } from "react";
import { themeIds, themePairs } from "@/data/words";
import { checkPair, MAX_WORD_LENGTH, type PairProblem, type WordPair } from "@/engine/undercover/words";
import { loadOwnPairs, saveOwnPairs } from "@/storage";
import { Icon } from "@/ui/art/Icon";
import styles from "./undercover.module.css";

const problemText: Record<PairProblem, string> = {
  empty: "Écris les deux mots.",
  long: `${MAX_WORD_LENGTH} caractères maximum par mot.`,
  same: "Les deux mots doivent être différents.",
  duplicate: "Cette paire existe déjà.",
};
const builtIn = themeIds.flatMap(themePairs);

export function OwnWords() {
  const [pairs, setPairs] = useState<WordPair[] | null>(null);
  const [first, setFirst] = useState("");
  const [second, setSecond] = useState("");
  const [editing, setEditing] = useState<string | null>(null);
  const [problem, setProblem] = useState<string | null>(null);
  const firstInput = useRef<HTMLInputElement>(null);

  useEffect(() => {
    let active = true;
    loadOwnPairs().catch(() => []).then((loaded) => active && setPairs(loaded));
    return () => {
      active = false;
    };
  }, []);
  if (!pairs) return null;

  function store(next: WordPair[]) {
    setPairs(next);
    saveOwnPairs(next).catch(() => setProblem("Le téléphone n’a pas pu enregistrer ces mots."));
  }
  function fill(a: string, b: string, id: string | null) {
    setFirst(a);
    setSecond(b);
    setEditing(id);
    setProblem(null);
  }
  function submit(event: React.FormEvent) {
    event.preventDefault();
    const found = checkPair([...pairs!, ...builtIn], first, second, editing ?? undefined);
    if (found) return setProblem(problemText[found]);
    const pair: WordPair = { id: editing ?? `own:${crypto.randomUUID()}`, words: [first.trim(), second.trim()] };
    store(editing ? pairs!.map((p) => (p.id === editing ? pair : p)) : [pair, ...pairs!]);
    fill("", "", null);
    firstInput.current?.focus();
  }

  return (
    <>
      <p>Deux mots proches, mais pas synonymes. Celui qui écrit une paire la reconnaîtra en jouant.</p>
      <form className={styles.block} onSubmit={submit} noValidate>
        <label htmlFor="word-1">Premier mot</label>
        <span className={`paper ${styles.field}`}><input id="word-1" ref={firstInput} className={styles.input} value={first} onChange={(e) => { setFirst(e.target.value); setProblem(null); }} autoComplete="off" enterKeyHint="next" /></span>
        <label htmlFor="word-2">Deuxième mot</label>
        <span className={`paper ${styles.field}`}><input id="word-2" className={styles.input} value={second} onChange={(e) => { setSecond(e.target.value); setProblem(null); }} autoComplete="off" enterKeyHint="done" /></span>
        {problem && <p role="alert" className={styles.problem}>{problem}</p>}
        <button type="submit" className="btn btn-wide">{editing ? "Enregistrer" : "Ajouter la paire"}</button>
        {editing && <button type="button" className="btn btn-wide btn-quiet" onClick={() => fill("", "", null)}>Annuler</button>}
      </form>
      <ul className={styles.pairs}>
        {pairs.map((pair) => (
          <li key={pair.id} className="strip">
            <button type="button" className={styles.pair} aria-label={`Modifier ${pair.words.join(" et ")}`} onClick={() => { fill(...pair.words, pair.id); firstInput.current?.focus(); }}>
              {pair.words[0]} / {pair.words[1]}
            </button>
            <button type="button" className={styles.remove} aria-label={`Supprimer ${pair.words.join(" et ")}`} onClick={() => { store(pairs.filter((p) => p.id !== pair.id)); if (editing === pair.id) fill("", "", null); }}>
              <Icon name="enlever" size={22} />
            </button>
          </li>
        ))}
      </ul>
    </>
  );
}

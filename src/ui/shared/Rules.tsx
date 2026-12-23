"use client";

import { useState } from "react";
import { Modal } from "./Modal";
import styles from "./game.module.css";

/** Bouton « Règles » de l'en-tête. `steps` : le jeu en quelques phrases, dans l'ordre. */
export function Rules({ steps, children }: { steps: readonly string[]; children?: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button type="button" className="paper" onClick={() => setOpen(true)}>Règles</button>
      {open && (
        <Modal title="Comment jouer ?" onClose={() => setOpen(false)}>
          <ol className={styles.steps}>{steps.map((s) => <li key={s}>{s}</li>)}</ol>
          {children}
          <button type="button" className="btn btn-wide" onClick={() => setOpen(false)}>Compris</button>
        </Modal>
      )}
    </>
  );
}

"use client";

import { useEffect, useId, useRef } from "react";
import { Cut } from "@/ui/art/Cut";
import styles from "./Modal.module.css";

type Props = { title: string; onClose: () => void; children: React.ReactNode };

/** À monter pour ouvrir, à démonter dans `onClose`. */
export function Modal({ title, onClose, children }: Props) {
  const ref = useRef<HTMLDialogElement>(null);
  const heading = useRef<HTMLDivElement>(null);
  const titleId = useId();

  useEffect(() => {
    const dialog = ref.current;
    dialog?.showModal();
    // Fenêtre plus haute que l'écran : le navigateur descend jusqu'au premier bouton, on revient au début.
    if (dialog && dialog.scrollHeight > dialog.clientHeight) {
      heading.current?.focus();
      dialog.scrollTop = 0;
    }
    return () => dialog?.close();
  }, []);

  return (
    <dialog ref={ref} className={styles.modal} aria-labelledby={titleId} onCancel={(e) => { e.preventDefault(); onClose(); }}>
      <div ref={heading} tabIndex={-1} className={styles.title}><Cut id={titleId} size={2.1}>{title}</Cut></div>
      {children}
    </dialog>
  );
}

type ConfirmProps = {
  title: string;
  message: string;
  confirmLabel: string;
  onConfirm: () => void;
  onCancel: () => void;
};

export function ConfirmModal({ title, message, confirmLabel, onConfirm, onCancel }: ConfirmProps) {
  return (
    <Modal title={title} onClose={onCancel}>
      <p>{message}</p>
      <button type="button" className="btn btn-wide" onClick={onCancel}>Annuler</button>
      <button type="button" className="btn btn-wide btn-danger" onClick={onConfirm}>{confirmLabel}</button>
    </Modal>
  );
}

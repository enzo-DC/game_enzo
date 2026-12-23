"use client";

import { useEffect, useId, useRef } from "react";
import styles from "./Modal.module.css";

type Props = { title: string; onClose: () => void; children: React.ReactNode };

/** À monter pour ouvrir, à démonter dans `onClose`. */
export function Modal({ title, onClose, children }: Props) {
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();

  useEffect(() => {
    const dialog = ref.current;
    dialog?.showModal();
    return () => dialog?.close();
  }, []);

  return (
    <dialog ref={ref} className={styles.modal} aria-labelledby={titleId} onCancel={(e) => { e.preventDefault(); onClose(); }}>
      <h2 id={titleId} className={styles.title}>{title}</h2>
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

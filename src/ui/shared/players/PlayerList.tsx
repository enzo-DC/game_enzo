"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { movePlayer, setPresent, type Player } from "@/lib/players";
import { fit } from "@/ui/art/fit";
import { Icon } from "@/ui/art/Icon";
import { faceOf, Head } from "./Avatar";
import styles from "./players.module.css";

type Props = {
  players: readonly Player[];
  change: (edit: (players: Player[]) => Player[]) => void;
  onOpen: (id: string) => void;
};

/** `to` = place finale du joueur déplacé. */
type Drag = { id: string; from: number; to: number };

const EDGE = 90;

export function PlayerList({ players, change, onOpen }: Props) {
  const list = useRef<HTMLOListElement>(null);
  const [drag, setDrag] = useState<Drag | null>(null);
  const [announcement, setAnnouncement] = useState("");
  const stop = useRef<(() => void) | null>(null);
  /** Positions à l'écran avant un déplacement, pour animer vers la nouvelle place. */
  const before = useRef<Map<string, number> | null>(null);

  const rows = () => [...(list.current?.children ?? [])] as HTMLElement[];

  useEffect(() => () => stop.current?.(), []);

  useLayoutEffect(() => {
    const old = before.current;
    before.current = null;
    if (!old || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    for (const row of rows()) {
      const top = old.get(row.dataset.id!);
      const delta = top === undefined ? 0 : top - row.getBoundingClientRect().top;
      if (delta) row.animate([{ translate: `0 ${delta}px` }, { translate: "0 0" }], { duration: 180, easing: "ease-out" });
    }
  }, [players]);

  function move(player: Player, to: number) {
    before.current = new Map(rows().map((row) => [row.dataset.id!, row.getBoundingClientRect().top]));
    change((all) => movePlayer(all, player.id, to));
    setAnnouncement(`${player.name}, place ${to + 1} sur ${players.length}`);
  }

  function startDrag(event: React.PointerEvent<HTMLButtonElement>, player: Player, from: number) {
    if (event.button !== 0 || stop.current) return;
    const handle = event.currentTarget;
    const row = rows()[from];
    const { pointerId } = event;
    const grabbedAt = event.clientY + scrollY;
    let pointerY = event.clientY;
    let to = from;
    let frame = 0;
    let last: number | undefined;
    handle.setPointerCapture(pointerId);
    setDrag({ id: player.id, from, to });

    const place = () => {
      row.style.translate = `0 ${pointerY + scrollY - grabbedAt}px`;
      // offsetTop ignore la translation en cours : la destination ne tremble pas.
      const top = list.current!.getBoundingClientRect().top;
      const others = rows().filter((r) => r !== row);
      const next = others.findIndex((r) => pointerY - top < r.offsetTop + r.offsetHeight / 2);
      const target = next === -1 ? others.length : next;
      if (target !== to) {
        to = target;
        setDrag({ id: player.id, from, to });
      }
    };

    const autoScroll = (now: number) => {
      const overflow = pointerY < EDGE ? pointerY - EDGE : Math.max(0, pointerY - (innerHeight - EDGE));
      if (overflow && last !== undefined) {
        scrollBy(0, Math.max(-EDGE, Math.min(EDGE, overflow)) * ((now - last) / 1000) * 7);
        place();
      }
      last = now;
      frame = requestAnimationFrame(autoScroll);
    };

    const finish = (drop: boolean) => {
      cancelAnimationFrame(frame);
      listeners.abort();
      stop.current = null;
      if (drop && to !== from) move(player, to);
      row.style.translate = "";
      setDrag(null);
    };
    const listeners = new AbortController();
    const { signal } = listeners;
    // Un second doigt posé par erreur ne doit ni bouger ni lâcher la ligne.
    const on = (type: "pointermove" | "pointerup" | "pointercancel" | "lostpointercapture", run: (e: PointerEvent) => void) =>
      handle.addEventListener(type, (e: PointerEventInit & Event) => e.pointerId === pointerId && run(e as PointerEvent), { signal });
    on("pointermove", (e) => {
      pointerY = e.clientY;
      place();
    });
    on("pointerup", () => finish(true));
    on("pointercancel", () => finish(false));
    on("lostpointercapture", () => finish(false));
    document.addEventListener("keydown", (e) => e.key === "Escape" && finish(false), { signal });
    stop.current = () => {
      cancelAnimationFrame(frame);
      listeners.abort();
      stop.current = null;
    };
    frame = requestAnimationFrame(autoScroll);
  }

  function onHandleKey(event: React.KeyboardEvent, player: Player, index: number) {
    const to = index + (event.key === "ArrowUp" ? -1 : event.key === "ArrowDown" ? 1 : 0);
    if (to === index) return;
    event.preventDefault();
    if (to < 0 || to >= players.length) return;
    const handle = event.currentTarget as HTMLElement;
    move(player, to);
    requestAnimationFrame(() => {
      handle.closest("li")?.scrollIntoView({ block: "nearest" });
      handle.focus({ preventScroll: true });
    });
  }

  function marker(index: number): string {
    if (!drag || drag.to === drag.from) return "";
    // Repère sous la ligne en descendant, au-dessus en montant.
    if (index !== drag.to) return "";
    return drag.to > drag.from ? styles.dropAfter : styles.dropBefore;
  }

  return (
    <>
      <ol ref={list} className={styles.list}>
        {players.map((player, index) => (
          <li
            key={player.id}
            data-id={player.id}
            data-field={faceOf(player).field}
            className={`strip ${styles.row} ${player.present ? "" : styles.absent} ${drag?.id === player.id ? styles.dragged : ""} ${marker(index)}`}
          >
            <button
              type="button"
              className={styles.handle}
              aria-label={`Déplacer ${player.name}, flèches haut et bas`}
              onPointerDown={(e) => startDrag(e, player, index)}
              onKeyDown={(e) => onHandleKey(e, player, index)}
            >
              <Icon name="deplacer" size={28} />
            </button>
            <button type="button" className={styles.identity} onClick={() => onOpen(player.id)} aria-label={`Modifier ${player.name}`}>
              <Head player={player} className={styles.head} />
              <span className={styles.name} style={fit(player.name)}>{player.name}</span>
            </button>
            <label className={styles.presence}>
              <input
                type="checkbox"
                checked={player.present}
                onChange={(e) => change((all) => setPresent(all, player.id, e.target.checked))}
              />
              <span className="visually-hidden">{player.name} joue ce soir</span>
            </label>
          </li>
        ))}
      </ol>
      <p className="visually-hidden" aria-live="polite">{announcement}</p>
    </>
  );
}

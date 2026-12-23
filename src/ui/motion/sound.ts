"use client";

import { useEffect, useSyncExternalStore } from "react";
import { loadSound, saveSound } from "@/storage";
import { recipes, type SoundName } from "./recipes";

const VOLUME = 0.5;
/** Plus aucun son après ce délai : on rend la main au téléphone. */
const IDLE = 5000;

let ctx: AudioContext | undefined;
let idle: ReturnType<typeof setTimeout> | undefined;
let enabled = true;
let loaded = false;
const listeners = new Set<() => void>();

function set(value: boolean) {
  enabled = value;
  listeners.forEach((tell) => tell());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  if (!loaded) {
    loaded = true;
    void loadSound().then((value) => !value && set(false)).catch(() => {});
  }
  return () => void listeners.delete(listener);
}

export const useSoundOn = () => useSyncExternalStore(subscribe, () => enabled, () => true);

export function setSound(value: boolean) {
  set(value);
  if (!value) void ctx?.suspend().catch(() => {});
  void saveSound(value).catch(() => {});
}

/** Un navigateur n'autorise le son qu'à partir d'un appui : à appeler à chaque appui. */
export function unlockSound() {
  if (!enabled || typeof AudioContext === "undefined") return;
  try {
    ctx ??= new AudioContext();
  } catch {
    return; // Pas de sortie audio : l'app reste muette.
  }
  if (ctx.state !== "running") void ctx.resume().catch(() => {});
  clearTimeout(idle);
  idle = setTimeout(() => void ctx?.suspend().catch(() => {}), IDLE);
}

function play(name: SoundName, delay: number): () => void {
  if (!enabled || !ctx) return () => {};
  const out = ctx.createGain();
  out.gain.value = VOLUME;
  out.connect(ctx.destination);
  recipes[name](ctx, out, ctx.currentTime + 0.02 + delay / 1000);
  return () => out.disconnect();
}

/**
 * Joue un son quand l'écran apparaît, et le coupe quand il s'en va.
 * Jamais sur une carte secrète ni pendant la nuit : un son dirait ce qui s'y passe.
 */
export function useSound(name: SoundName | null, delay = 0) {
  useEffect(() => (name ? play(name, delay) : undefined), [name, delay]);
}

"use client";

import { useEffect, useSyncExternalStore } from "react";
import { loadSound, saveSound } from "@/storage";
import { recipes, type SoundName } from "./recipes";
import { renderTheme, type ThemeName } from "./themes";

const VOLUME = 0.5;
const MUSIC = 0.3;
/** Fondu entre deux musiques, en secondes. */
const FADE = 0.5;
/** Plus aucun son après ce délai : on rend la main au téléphone. */
const IDLE = 5000;

let ctx: AudioContext | undefined;
let master: AudioNode | undefined;
let idle: ReturnType<typeof setTimeout> | undefined;
let enabled = true;
let loaded = false;
/** Écrans qui ont besoin du son même sans appui : un compte à rebours. */
let holds = 0;
const listeners = new Set<() => void>();

function set(value: boolean) {
  enabled = value;
  listeners.forEach((tell) => tell());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  if (!loaded) {
    loaded = true;
    void loadSound().then((value) => {
      if (!value) return set(false);
      // Une app installée a souvent le droit de jouer sans attendre un appui : on essaie.
      unlockSound();
    }).catch(() => {});
  }
  return () => void listeners.delete(listener);
}

export const useSoundOn = () => useSyncExternalStore(subscribe, () => enabled, () => true);

export function setSound(value: boolean) {
  set(value);
  if (value) unlockSound();
  else {
    stopMusic(0);
    void ctx?.suspend().catch(() => {});
  }
  void saveSound(value).catch(() => {});
}

function rest() {
  clearTimeout(idle);
  if (playing || holds) return;
  idle = setTimeout(() => void ctx?.suspend().catch(() => {}), IDLE);
}

/** Un navigateur n'autorise le son qu'à partir d'un appui : à appeler à chaque appui. */
export function unlockSound() {
  if (!enabled || typeof AudioContext === "undefined") return;
  try {
    if (!ctx) {
      ctx = new AudioContext();
      // Plusieurs sons ensemble ne doivent jamais saturer.
      const limiter = ctx.createDynamicsCompressor();
      limiter.threshold.value = -8;
      limiter.ratio.value = 12;
      limiter.connect(ctx.destination);
      master = limiter;
      ctx.onstatechange = refreshMusic;
    }
  } catch {
    return; // Pas de sortie audio : l'app reste muette.
  }
  if (ctx.state !== "running" && !document.hidden) void ctx.resume().catch(() => {});
  refreshMusic();
  rest();
}

/** L'app passe derrière une autre : silence tout de suite. */
export function hushWhenHidden() {
  if (document.hidden) void ctx?.suspend().catch(() => {});
  else if (enabled && (playing || holds)) void ctx?.resume().catch(() => {});
}

export function playSound(name: SoundName, delay = 0): () => void {
  if (!enabled || !ctx || !master) return () => {};
  const out = ctx.createGain();
  out.gain.value = VOLUME;
  out.connect(master);
  const start = ctx.currentTime + 0.02 + delay / 1000;
  recipes[name](ctx, out, start);
  // Un son commencé va au bout, même si l'écran a changé. Pas encore commencé, il n'a plus de raison d'être.
  return () => {
    if (ctx && ctx.currentTime < start + 0.05) out.disconnect();
  };
}

/**
 * Joue un son quand l'écran apparaît.
 * Jamais sur une carte secrète ni pendant la nuit : un son dirait ce qui s'y passe.
 */
export function useSound(name: SoundName | null, delay = 0) {
  useEffect(() => (name ? playSound(name, delay) : undefined), [name, delay]);
}

/** Garde le son prêt tant que `on` est vrai, même si personne ne touche l'écran. */
export function useSoundHeld(on: boolean) {
  useEffect(() => {
    if (!on) return;
    holds++;
    clearTimeout(idle);
    return () => {
      holds--;
      rest();
    };
  }, [on]);
}

// Musique : le dernier écran arrivé choisit ; quand il part, celui d'avant reprend.

type Request = { name: ThemeName | null };
const requests: Request[] = [];
const rendered = new Map<ThemeName, Promise<AudioBuffer>>();
let playing: { name: ThemeName; source: AudioBufferSourceNode; gain: GainNode } | null = null;
let settling: ReturnType<typeof setTimeout> | undefined;

function stopMusic(fade = FADE) {
  if (!playing || !ctx) return;
  const { source, gain } = playing;
  playing = null;
  gain.gain.setValueAtTime(gain.gain.value, ctx.currentTime);
  gain.gain.linearRampToValueAtTime(0, ctx.currentTime + fade);
  source.stop(ctx.currentTime + fade);
  rest();
}

function refreshMusic() {
  // Entre deux pages, l'ancienne s'en va avant que la nouvelle arrive : on attend de savoir.
  clearTimeout(settling);
  settling = setTimeout(async () => {
    const wanted = requests.at(-1)?.name ?? null;
    if (playing?.name === wanted) return;
    stopMusic();
    if (!wanted || !enabled || !ctx || !master || ctx.state !== "running") return;
    if (!rendered.has(wanted)) rendered.set(wanted, renderTheme(wanted));
    const buffer = await rendered.get(wanted)!.catch(() => null);
    // Pendant le calcul, on a pu changer d'écran ou couper le son.
    if (!buffer || playing || !enabled || (requests.at(-1)?.name ?? null) !== wanted) return;
    const source = ctx.createBufferSource();
    const gain = ctx.createGain();
    source.buffer = buffer;
    source.loop = true;
    gain.gain.setValueAtTime(0, ctx.currentTime);
    gain.gain.linearRampToValueAtTime(MUSIC, ctx.currentTime + FADE);
    source.connect(gain).connect(master);
    source.start();
    playing = { name: wanted, source, gain };
    clearTimeout(idle);
  }, 120);
}

/** Musique de cet écran. `null` : silence, même si l'écran qui le contient en demande une. */
export function useMusic(name: ThemeName | null) {
  useEffect(() => {
    const request = { name };
    requests.push(request);
    refreshMusic();
    return () => {
      requests.splice(requests.indexOf(request), 1);
      refreshMusic();
    };
  }, [name]);
}

/** Pour une page rendue d'avance, qui ne peut pas appeler `useMusic`. */
export function Music({ name }: { name: ThemeName }) {
  useMusic(name);
  return null;
}

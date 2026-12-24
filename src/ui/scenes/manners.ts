import type { Cause } from "@/engine/werewolf/types";
import type { Mood } from "@/ui/art/moods";
import type { Ink } from "@/ui/art/paper";
import type { SoundName } from "@/ui/motion/recipes";

/** Façon de quitter la partie : chacune a sa scène, son visage et son bruit. */
export type Manner = "devore" | "empoisonne" | "vote" | "tir" | "chagrin" | "epee" | "chute" | "innocent" | "masque" | "feuille" | "secret";

type Look = {
  /** Visage qui reste après la scène. */
  mood: Mood;
  /** Papier du fond. */
  paper: Ink;
  /** Bruit écrit en grand, comme dans une BD. */
  word: string;
  /** Moment du choc, en millisecondes. */
  hit: number;
  sound: SoundName;
  /** Départ du bruit, s'il prépare le choc. */
  cue?: number;
};

export const looks: Readonly<Record<Manner, Look>> = {
  devore: { mood: "ko", paper: "grenat", word: "Croc !", hit: 800, sound: "glas" },
  empoisonne: { mood: "malade", paper: "prune", word: "Glou glou", hit: 850, sound: "glas" },
  vote: { mood: "ko", paper: "corail", word: "Dehors !", hit: 950, sound: "ciseaux", cue: 430 },
  tir: { mood: "ko", paper: "aubergine", word: "Pan !", hit: 700, sound: "tir" },
  chagrin: { mood: "pleurs", paper: "rose", word: "Crac !", hit: 800, sound: "coeur" },
  epee: { mood: "ko", paper: "prune", word: "Tchac !", hit: 650, sound: "lame", cue: 520 },
  chute: { mood: "ko", paper: "paille", word: "Patatras !", hit: 900, sound: "chute", cue: 330 },
  innocent: { mood: "pleurs", paper: "rose", word: "Oups !", hit: 800, sound: "ciseaux", cue: 280 },
  masque: { mood: "ko", paper: "encre", word: "Bas le masque !", hit: 800, sound: "demasque", cue: 150 },
  feuille: { mood: "ko", paper: "vermillon", word: "Page blanche !", hit: 700, sound: "papier", cue: 350 },
  secret: { mood: "ko", paper: "paille", word: "Dehors !", hit: 800, sound: "ciseaux", cue: 280 },
};

export const mannerOf: Readonly<Record<Cause, Manner>> = {
  loups: "devore",
  potion: "empoisonne",
  vote: "vote",
  chasseur: "tir",
  chagrin: "chagrin",
  differee: "epee",
  egalite: "chute",
  narrateur: "secret",
};

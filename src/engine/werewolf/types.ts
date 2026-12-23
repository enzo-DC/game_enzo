import type { DealState } from "@/lib/deal";

/** Entier au hasard entre 0 inclus et `max` exclu. Fourni par l'appelant. */
export type Rng = (max: number) => number;

export type Camp = "village" | "loups" | "solitaire";

export type RoleId =
  | "loup-garou"
  | "villageois"
  | "voyante"
  | "sorciere"
  | "chasseur"
  | "cupidon"
  | "petite-fille"
  | "voleur";

export type GameOptions = {
  /** Élection d'un Capitaine le premier jour. */
  captain: boolean;
  /** Montrer à tous le rôle des morts. */
  revealRoles: boolean;
};

export type Cause = "loups" | "potion" | "vote" | "chasseur" | "chagrin" | "differee" | "narrateur";
export type Death = { id: string; cause: Cause; when: string };

/** Pourquoi le matin donne ce résultat. Pour le narrateur seulement. */
export type Outcome = "killed" | "saved" | "shielded" | "poisoned" | "delayed";
export type ReportLine = { player: string; outcome: Outcome };

export type Night = {
  number: number;
  /** Position dans l'ordre d'appel. */
  cursor: number;
  /** Réponses de cette nuit, par clé d'action. */
  answers: Readonly<Record<string, readonly string[]>>;
  /** Intentions : rien n'est appliqué avant le matin. */
  attacks: readonly string[];
  shields: readonly string[];
  healed: readonly string[];
  poisoned: readonly string[];
};

export type Side = "personne" | "amoureux" | "loups" | "village";
export type Winner = { side: Side; players: readonly string[] };

export type State = {
  options: GameOptions;
  /** Ordre de la table, sens horaire. */
  players: readonly string[];
  /** Ordre de passage du téléphone pendant la distribution. */
  turns: readonly string[];
  deck: readonly RoleId[];
  /** Cartes mises de côté pour le Voleur. */
  center: readonly RoleId[];
  deal: DealState;
  /** Rôle actuel : il peut changer en cours de partie. */
  roles: Readonly<Record<string, RoleId>>;
  /** Camp actuel : une infection le change sans changer le rôle. */
  camps: Readonly<Record<string, Camp>>;
  alive: readonly string[];
  lovers: readonly string[];
  captain: string | null;
  /** Pouvoirs déjà utilisés, par joueur. */
  used: Readonly<Record<string, readonly string[]>>;
  /** Joueurs dont le rôle n'a plus de pouvoir. */
  powerless: readonly string[];
  /** Morts qui tomberont au matin d'une nuit donnée. */
  delayed: readonly { id: string; night: number }[];

  stage: "cartes" | "nuit" | "jour" | "fin";
  night: Night;
  /** Ce qu'il reste à faire aujourd'hui, une fois annonces et effets de mort réglés. */
  task: "election" | "vote" | "second-vote" | "nuit";
  tied: readonly string[];
  deaths: readonly Death[];
  /** Le matin n'a pas encore été annoncé. */
  dawn: boolean;
  report: readonly ReportLine[];
  unannounced: readonly string[];
  /** Morts dont le rôle a encore un effet à jouer, puis succession du Capitaine. */
  lastWords: readonly string[];
  succession: string | null;
  /** Nombre de morts lors du dernier refus de fin anticipée. */
  playOnAt: number;
  winner: Winner | null;
};

export type Choice =
  | { type: "ack" }
  /** `min` à 0 : « ne rien faire » est permis. */
  | { type: "players" | "roles" | "options"; from: readonly string[]; min: number; max: number };

/** Ce que le narrateur doit faire maintenant. */
export type Step = {
  /** Unique dans la partie : évite qu'un double appui réponde à l'étape suivante. */
  id: string;
  key: string;
  /** Joueurs concernés. Vide quand on fait semblant. */
  actors: readonly string[];
  /** Phrase à lire à voix haute. */
  say: string;
  /** Phrase pour rendormir, s'il y a lieu. */
  sleep?: string;
  /** Faire semblant : attendre quelques secondes, personne ne se réveille. */
  bluff: boolean;
  /** Rappels pour le narrateur, à ne pas lire. */
  notes: readonly string[];
  choice: Choice;
  /** Carte à montrer en secret aux joueurs concernés. */
  show?: { player: string; role: RoleId };
  /** Morts à annoncer. */
  deaths?: readonly string[];
};

export type NightAction = {
  key: string;
  /** Position dans l'ordre de la nuit (cahier des charges). */
  order: number;
  /** Nuits où l'action a lieu. Toutes par défaut. */
  nights?: (night: number) => boolean;
  /** Par défaut : les joueurs vivants qui ont ce rôle. */
  actors?: (state: State) => readonly string[];
  /** Suite d'un appel : disparaît au lieu de faire semblant. */
  followUp?: boolean;
  /** Quand quelqu'un peut agir. « bluff » si le pouvoir est épuisé sans que la table le sache. */
  mode?: (state: State, actors: readonly string[]) => "act" | "bluff" | "skip";
  say: string | ((state: State) => string);
  /** Rappels pour le narrateur, à ne pas lire à voix haute. */
  notes?: (state: State) => readonly string[];
  sleep?: string | ((state: State, actors: readonly string[]) => string | undefined);
  choice: (state: State, actors: readonly string[]) => Choice;
  show?: (state: State) => Step["show"];
  apply?: (state: State, picked: readonly string[], actors: readonly string[]) => State;
};

/** Effet joué par un mort juste après l'annonce. */
export type LastWords = {
  say: string;
  cause: Cause;
  /** Nombre de joueurs à désigner. */
  targets: number;
};

export type RoleSheet = {
  id: RoleId;
  name: string;
  camp: Camp;
  category: "loups" | "village" | "changeant" | "solitaire";
  group: "base" | "ext1" | "ext2" | "ext3" | "ext4";
  minPlayers: number;
  /** Peut être présent en plusieurs exemplaires. */
  many?: boolean;
  /** Textes de la carte. */
  power: string;
  when: string;
  tip: string;
  night?: readonly NightAction[];
  /** Rappel au narrateur pendant le tour des loups, tant que le rôle est en vie. */
  duringWolves?: string;
  lastWords?: LastWords;
};

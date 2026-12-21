export interface ChampionImage {
  full: string;
  sprite: string;
  group: string;
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface ChampionInfo {
  attack: number;
  defense: number;
  magic: number;
  difficulty: number;
}

/** Résumé d'un champion, tel que renvoyé par `fetchChampionData()`. */
export interface ChampionSummary {
  version: string;
  /** Identifiant Data Dragon, sensible à la casse (ex. "MonkeyKing" pour Wukong). */
  id: string;
  key: string;
  name: string;
  title: string;
  blurb: string;
  info: ChampionInfo;
  image: ChampionImage;
  tags: string[];
  partype: string;
  stats: Record<string, number>;
}

export interface ChampionSkin {
  id: string;
  num: number;
  name: string;
  chromas: boolean;
}

export interface ChampionSpell {
  id: string;
  name: string;
  description: string;
  tooltip: string;
  maxrank: number;
  cooldown: number[];
  cooldownBurn: string;
  cost: number[];
  costBurn: string;
  range: number[];
  rangeBurn: string;
  image: ChampionImage;
  resource?: string;
  [key: string]: unknown;
}

/** Données détaillées d'un champion, telles que renvoyées par `getChampionData()`. */
export interface ChampionDetail extends Omit<ChampionSummary, "version"> {
  skins: ChampionSkin[];
  lore: string;
  allytips: string[];
  enemytips: string[];
  spells: ChampionSpell[];
  passive: {
    name: string;
    description: string;
    image: ChampionImage;
  };
  [key: string]: unknown;
}

export interface ConfigureOptions {
  /** Version de Data Dragon à utiliser, ou "latest" (par défaut) pour la dernière. */
  version?: string;
  /** Langue des données, ex. "fr_FR" (par défaut), "en_US". */
  locale?: string;
}

/** URL de l'image carrée d'un champion, pour la version courante (voir `getVersion()`). */
export function championSquare(name: string): string;

/** URL du splash art d'un champion (skin 0 par défaut). */
export function championSplash(name: string, skin?: number): string;

/** Liste de tous les champions. */
export function fetchChampionData(): Promise<ChampionSummary[]>;

/** Données détaillées d'un champion. `name` est l'identifiant Data Dragon, sensible à la casse. */
export function getChampionData(name: string): Promise<ChampionDetail | undefined>;

/** Dernière version publiée de Data Dragon (mise en cache après le premier appel). */
export function getLatestVersion(): Promise<string>;

/** Version utilisée actuellement par `championSquare()`. */
export function getVersion(): string;

/** Fixe la version et/ou la langue utilisées par le wrapper. */
export function configure(options?: ConfigureOptions): void;

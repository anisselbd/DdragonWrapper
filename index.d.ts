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

/** Objet du jeu, tel que renvoyé par `fetchItems()`. */
export interface Item {
  /** Identifiant de l'objet (ex. "1001" pour les Bottes). */
  id: string;
  name: string;
  description: string;
  plaintext: string;
  colloq?: string;
  /** Identifiants des objets qui permettent de construire celui-ci. */
  from?: string[];
  /** Identifiants des objets que celui-ci permet de construire. */
  into?: string[];
  image: ChampionImage;
  gold: {
    base: number;
    total: number;
    sell: number;
    purchasable: boolean;
  };
  tags: string[];
  /** Cartes où l'objet est disponible ("11" = la Faille de l'invocateur, "12" = l'Abîme hurlant). */
  maps: Record<string, boolean>;
  stats: Record<string, number>;
  inStore?: boolean;
  requiredChampion?: string;
  [key: string]: unknown;
}

/** Sort d'invocateur, tel que renvoyé par `fetchSummonerSpells()`. */
export interface SummonerSpell {
  /** Identifiant Data Dragon (ex. "SummonerFlash"). */
  id: string;
  name: string;
  description: string;
  tooltip: string;
  /** Identifiant numérique (ex. "4" pour Saut éclair). */
  key: string;
  cooldown: number[];
  summonerLevel: number;
  /** Modes de jeu où le sort est disponible (ex. "CLASSIC", "ARAM"). */
  modes: string[];
  image: ChampionImage;
  [key: string]: unknown;
}

/** Un identifiant de champion ("Ahri") ou un objet champion renvoyé par le wrapper. */
export type ChampionRef = string | { id: string };

/** Un nom de fichier d'image ("AhriQ.png") ou un objet qui contient son image. */
export type ImageRef = string | { image: { full: string } };

export interface ConfigureOptions {
  /** Version de Data Dragon à utiliser, ou "latest" (par défaut) pour la dernière. */
  version?: string;
  /** Langue des données, ex. "fr_FR" (par défaut), "en_US". */
  locale?: string;
}

/** Liste de tous les champions. */
export function fetchChampionData(): Promise<ChampionSummary[]>;

/**
 * Trouve un champion sans tenir compte des majuscules, des accents ni de la ponctuation :
 * "ahri", "Wukong", "kai'sa", "maitre yi", l'identifiant ("MonkeyKing") ou la clé numérique (103).
 * Renvoie `undefined` si aucun champion ne correspond.
 */
export function findChampion(query: string | number): Promise<ChampionSummary | undefined>;

/** Données détaillées d'un champion (mêmes noms acceptés que `findChampion`). Rejette si le champion est introuvable. */
export function getChampionData(name: string | number | { id: string }): Promise<ChampionDetail>;

/** Tous les objets du jeu, tous modes confondus. */
export function fetchItems(): Promise<Item[]>;

/** Tous les sorts d'invocateur. */
export function fetchSummonerSpells(): Promise<SummonerSpell[]>;

/** URL de l'image carrée d'un champion, pour la version courante (voir `getVersion()`). */
export function championSquare(champion: ChampionRef): string;

/** URL du splash art d'un champion (skin 0 par défaut). */
export function championSplash(champion: ChampionRef, skin?: number | { num: number }): string;

/** URL de l'illustration d'écran de chargement d'un champion (skin 0 par défaut). */
export function championLoading(champion: ChampionRef, skin?: number | { num: number }): string;

/** URL de l'icône d'un sort de champion ou d'un sort d'invocateur. */
export function spellIcon(spell: ImageRef): string;

/** URL de l'icône du passif d'un champion. */
export function passiveIcon(passive: ImageRef): string;

/** URL de l'icône d'un objet. */
export function itemIcon(item: string | number | { id: string }): string;

/** URL d'une icône de profil d'invocateur. */
export function profileIcon(id: string | number): string;

/** Dernière version publiée de Data Dragon (mise en cache après le premier appel). */
export function getLatestVersion(): Promise<string>;

/** Version utilisée actuellement par les fonctions d'images. */
export function getVersion(): string;

/** Fixe la version et/ou la langue utilisées par le wrapper. */
export function configure(options?: ConfigureOptions): void;

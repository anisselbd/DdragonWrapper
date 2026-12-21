"use strict";

const BASE_URL = "https://ddragon.leagueoflegends.com";
const CDN_URL = `${BASE_URL}/cdn`;

// Version de secours, utilisée tant que la dernière version n'a pas été récupérée
// (ou si Data Dragon ne répond pas). À mettre à jour à chaque release du package.
const DEFAULT_VERSION = "16.24.1";
const DEFAULT_LOCALE = "fr_FR";

let pinnedVersion = null; // version fixée par configure({ version })
let latestVersion = null; // dernière version récupérée sur Data Dragon
let latestPromise = null; // requête en cours / en cache vers versions.json
let locale = DEFAULT_LOCALE;
const dataCache = new Map(); // fichiers JSON déjà chargés, par URL

async function fetchJson(url, message) {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`${message} (HTTP ${res.status})`);
  return res.json();
}

// Charge un fichier de données (champion.json, item.json...) une seule fois par version et langue
function loadData(version, file, message) {
  const url = `${CDN_URL}/${version}/data/${locale}/${file}`;
  if (!dataCache.has(url)) {
    const promise = fetchJson(url, message).catch((err) => {
      dataCache.delete(url); // on retentera au prochain appel
      throw err;
    });
    dataCache.set(url, promise);
  }
  return dataCache.get(url);
}

// "Kai'Sa" -> "kaisa", "Maître Yi" -> "maitreyi", "Nunu & Willump" / "Nunu et Willump" -> "nunuwillump"
function normalize(text) {
  return String(text)
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "") // retire seulement les accents latins
    .normalize("NFC")
    .toLowerCase()
    .replace(/&|\b(?:and|et)\b/g, "")
    .replace(/[^\p{L}\p{M}\p{N}]/gu, ""); // garde les lettres de tous les alphabets (coréen, japonais...)
}

// Accepte un identifiant ("Ahri") ou un objet champion ({ id: "Ahri", ... })
function championId(champion) {
  return champion && typeof champion === "object" ? champion.id : champion;
}

// Accepte un nom de fichier ("AhriQ.png") ou un objet avec une image ({ image: { full } })
function imageFile(entry) {
  return entry && typeof entry === "object" ? entry.image.full : entry;
}

// ---------- Version et langue ----------

// Récupérer la dernière version de Data Dragon (mise en cache après le premier appel)
function getLatestVersion() {
  if (!latestPromise) {
    latestPromise = fetchJson(`${BASE_URL}/api/versions.json`, "Erreur lors du chargement des versions")
      .then((versions) => {
        latestVersion = versions[0];
        return latestVersion;
      })
      .catch((err) => {
        latestPromise = null; // on retentera au prochain appel
        throw err;
      });
  }
  return latestPromise;
}

// Version utilisée par les fonctions synchrones (URLs d'images)
function getVersion() {
  return pinnedVersion || latestVersion || DEFAULT_VERSION;
}

// Version utilisée par les fonctions asynchrones : la version fixée, sinon la dernière
async function resolveVersion() {
  if (pinnedVersion) return pinnedVersion;
  try {
    return await getLatestVersion();
  } catch {
    return DEFAULT_VERSION;
  }
}

// Régler la version ("latest" pour revenir à la dernière) et/ou la langue des données
function configure(options = {}) {
  if ("version" in options) {
    pinnedVersion = options.version && options.version !== "latest" ? options.version : null;
  }
  if ("locale" in options) {
    locale = options.locale || DEFAULT_LOCALE;
  }
}

// ---------- Champions ----------

async function loadChampions(version) {
  const data = await loadData(version, "champion.json", "Erreur lors du chargement des données");
  return Object.values(data.data);
}

async function fetchChampionData() { // Récupérer les données de tous les champions
  const champions = await loadChampions(await resolveVersion());
  return champions.slice();
}

function matchChampion(champions, query) {
  if (query === undefined || query === null) return undefined;
  const wanted = normalize(query);
  if (!wanted) return undefined;
  return (
    champions.find((c) => c.id === query) ||
    champions.find((c) => normalize(c.id) === wanted) ||
    champions.find((c) => normalize(c.name) === wanted) ||
    champions.find((c) => c.key === wanted) // identifiant numérique ("103" pour Ahri)
  );
}

// Trouver un champion par son nom, sans tenir compte des majuscules, accents et ponctuation :
// "ahri", "Wukong", "kai'sa", "maitre yi", ou son identifiant numérique (103)
async function findChampion(query) {
  const champions = await loadChampions(await resolveVersion());
  return matchChampion(champions, query);
}

// Récupérer les données détaillées d'un champion (mêmes noms acceptés que findChampion)
async function getChampionData(name) {
  const version = await resolveVersion();
  const champion = matchChampion(await loadChampions(version), championId(name));
  if (!champion) throw new Error(`Champion introuvable : ${championId(name)}`);
  const data = await loadData(
    version,
    `champion/${encodeURIComponent(champion.id)}.json`,
    `Erreur lors du chargement des données pour ${champion.id}`
  );
  return data.data[champion.id];
}

// ---------- Objets et sorts d'invocateur ----------

// Récupérer tous les objets (tous modes de jeu confondus), avec leur identifiant dans "id"
async function fetchItems() {
  const data = await loadData(await resolveVersion(), "item.json", "Erreur lors du chargement des objets");
  return Object.entries(data.data).map(([id, item]) => ({ id, ...item }));
}

// Récupérer les sorts d'invocateur (Saut éclair, Embrasement...)
async function fetchSummonerSpells() {
  const data = await loadData(
    await resolveVersion(),
    "summoner.json",
    "Erreur lors du chargement des sorts d'invocateur"
  );
  return Object.values(data.data);
}

// ---------- URLs d'images ----------

function championSquare(champion) { // image carrée d'un champion
  return `${CDN_URL}/${getVersion()}/img/champion/${championId(champion)}.png`;
}

function skinNumber(skin) {
  return skin && typeof skin === "object" ? skin.num : skin;
}

function championSplash(champion, skin = 0) { // splash art (les splash ne dépendent pas de la version)
  return `${CDN_URL}/img/champion/splash/${championId(champion)}_${skinNumber(skin)}.jpg`;
}

function championLoading(champion, skin = 0) { // illustration de l'écran de chargement
  return `${CDN_URL}/img/champion/loading/${championId(champion)}_${skinNumber(skin)}.jpg`;
}

function spellIcon(spell) { // icône d'un sort de champion ou d'un sort d'invocateur
  return `${CDN_URL}/${getVersion()}/img/spell/${imageFile(spell)}`;
}

function passiveIcon(passive) { // icône du passif d'un champion
  return `${CDN_URL}/${getVersion()}/img/passive/${imageFile(passive)}`;
}

function itemIcon(item) { // icône d'un objet (identifiant ou objet de fetchItems)
  const id = item && typeof item === "object" ? item.id : item;
  return `${CDN_URL}/${getVersion()}/img/item/${id}.png`;
}

function profileIcon(id) { // icône de profil d'invocateur
  return `${CDN_URL}/${getVersion()}/img/profileicon/${id}.png`;
}

module.exports = {
  // Champions
  fetchChampionData,
  findChampion,
  getChampionData,
  // Objets et sorts d'invocateur
  fetchItems,
  fetchSummonerSpells,
  // Images
  championSquare,
  championSplash,
  championLoading,
  spellIcon,
  passiveIcon,
  itemIcon,
  profileIcon,
  // Version et langue
  getLatestVersion,
  getVersion,
  configure,
};

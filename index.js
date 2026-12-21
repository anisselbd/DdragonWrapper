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

async function fetchJson(url, message) {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`${message} (HTTP ${res.status})`);
  return res.json();
}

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

// Version utilisée par les fonctions synchrones (championSquare)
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

function championSquare(name) { // recuperer l'image carrée d'un champion
  return `${CDN_URL}/${getVersion()}/img/champion/${name}.png`;
}

function championSplash(name, skin = 0) { // recuperer l'image splash d'un champion
  return `${CDN_URL}/img/champion/splash/${name}_${skin}.jpg`; // les splash ne dépendent pas de la version
}

async function fetchChampionData() { // Récupérer les données de tous les champions
  const version = await resolveVersion();
  const data = await fetchJson(
    `${CDN_URL}/${version}/data/${locale}/champion.json`,
    "Erreur lors du chargement des données"
  );
  return Object.values(data.data);
}

// Récupérer les données détaillées d'un champion spécifique
async function getChampionData(name) {
  const version = await resolveVersion();
  // L'identifiant est sensible à la casse ("Ahri", "MonkeyKing" pour Wukong...)
  const data = await fetchJson(
    `${CDN_URL}/${version}/data/${locale}/champion/${encodeURIComponent(name)}.json`,
    `Erreur lors du chargement des données pour ${name}`
  );
  return data.data[name];
}

module.exports = {
  championSquare,
  championSplash,
  fetchChampionData,
  getChampionData,
  getLatestVersion,
  getVersion,
  configure,
};

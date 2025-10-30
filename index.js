const BASE_URL = "https://ddragon.leagueoflegends.com/cdn";
const VERSION = "14.18.1";

function championSquare(name) { // recuperer l'image carrée d'un champion
  return `${BASE_URL}/${VERSION}/img/champion/${name}.png`;
}

function championSplash(name, skin = 0) { // recuperer l'image splash d'un champion
  return `${BASE_URL}/img/champion/splash/${name}_${skin}.jpg`; // skin par défaut à 0 
}

async function fetchChampionData() { // Récupérer les données de tous les champions
  const res = await fetch(`${BASE_URL}/${VERSION}/data/fr_FR/champion.json`);
  if (!res.ok) throw new Error("Erreur lors du chargement des données");
  const data = await res.json();
  return Object.values(data.data);
}

// Récupérer les données détaillées d'un champion spécifique
async function getChampionData(name) {
  const res = await fetch(`${BASE_URL}/${VERSION}/data/fr_FR/champion/${name}.json`);
  if (!res.ok) throw new Error(`Erreur lors du chargement des données pour ${name}`);
  const data = await res.json();
  // La clé du champion est le nom exact (sensible à la casse donc à vérifier)
  return data.data[name];
}

module.exports = {
  championSquare,
  championSplash,
  fetchChampionData,
  getChampionData
};
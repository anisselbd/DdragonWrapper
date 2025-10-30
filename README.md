# ddragon-wrapper

Un wrapper simplifié pour l'API League of Legends Data Dragon.

## Installation

```bash
npm install ddragon-wrapper
```

## Utilisation

```js
// Importation des fonctions du wrapper
const { championSquare, championSplash, fetchChampionData, getChampionData } = require('ddragon-wrapper');

// Obtenir l'URL de l'icône d'un champion
const iconUrl = championSquare('Ahri');
console.log('URL icône :', iconUrl);

// Obtenir l'URL du splash art d'un champion (skin 0 par défaut)
const splashUrl = championSplash('Ahri');
console.log('URL splash :', splashUrl);

// Obtenir l'URL du splash art d'un skin spécifique
const splashSkinUrl = championSplash('Ahri', 1);
console.log('URL splash skin 1 :', splashSkinUrl);

// Récupérer la liste des champions 
fetchChampionData().then(champions => {
	console.log('Champions :', champions);
}).catch(console.error);

// Récupérer les données détaillées d'un champion spécifique
getChampionData('Ahri').then(data => {
	console.log('Données détaillées pour Ahri :', data);
}).catch(console.error);
```

## Auteur
Anisselbd

## Licence
MIT

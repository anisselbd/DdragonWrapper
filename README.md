# ddragon-wrapper

Un wrapper simplifié pour l'API League of Legends [Data Dragon](https://developer.riotgames.com/docs/lol#data-dragon).

- Utilise automatiquement la dernière version de Data Dragon (plus de version figée).
- Aucune dépendance, types TypeScript inclus.
- Compatible `require` (CommonJS) et `import` (ESM).

## Installation

```bash
npm install ddragon-wrapper
```

Nécessite Node.js 18 ou plus (pour `fetch`).

## Utilisation

```js
// Importation des fonctions du wrapper
const { championSquare, championSplash, fetchChampionData, getChampionData } = require('ddragon-wrapper');
// ou : import { championSquare, ... } from 'ddragon-wrapper';

// Récupérer la liste des champions (dernière version de Data Dragon)
const champions = await fetchChampionData();
console.log('Champions :', champions.length);

// Obtenir l'URL de l'icône d'un champion
const iconUrl = championSquare('Ahri');
console.log('URL icône :', iconUrl);

// Obtenir l'URL du splash art d'un champion (skin 0 par défaut)
const splashUrl = championSplash('Ahri');

// Obtenir l'URL du splash art d'un skin spécifique
const splashSkinUrl = championSplash('Ahri', 1);

// Récupérer les données détaillées d'un champion spécifique
const ahri = await getChampionData('Ahri');
console.log(ahri.title, ahri.skins.length, 'skins');
```

Le nom passé aux fonctions est l'**identifiant Data Dragon** du champion, sensible à la casse :
`'Ahri'`, `'MonkeyKing'` (Wukong), `'Belveth'`… Le champ `id` des objets renvoyés par
`fetchChampionData()` donne la bonne valeur.

## Version et langue

```js
const { configure, getLatestVersion, getVersion } = require('ddragon-wrapper');

await getLatestVersion(); // '16.24.1' (mise en cache après le premier appel)
getVersion();             // version utilisée par championSquare()

configure({ locale: 'en_US' });    // langue des données (fr_FR par défaut)
configure({ version: '14.18.1' }); // fixer une version précise
configure({ version: 'latest' });  // revenir à la dernière version
```

`fetchChampionData()` et `getChampionData()` récupèrent la dernière version au premier appel.
`championSquare()` est synchrone : il utilise la dernière version déjà récupérée, sinon une
version de secours livrée avec le package. Pour être sûr d'avoir la dernière, appelez
`await getLatestVersion()` (ou une des fonctions asynchrones) avant.

## Tests

```bash
npm test
```

## Auteur
Anisselbd

## Licence
MIT

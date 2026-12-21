# ddragon-wrapper

Un wrapper simplifié pour l'API League of Legends [Data Dragon](https://developer.riotgames.com/docs/lol#data-dragon) :
champions, objets, sorts d'invocateur et toutes les URLs d'images.

- Utilise automatiquement la dernière version de Data Dragon.
- Recherche de champions tolérante : `'ahri'`, `'wukong'`, `"kai'sa"`, `'maitre yi'`…
- Aucune dépendance, types TypeScript inclus.
- Compatible `require` (CommonJS) et `import` (ESM), côté Node.js comme dans le navigateur (React, Vite…).

## Installation

```bash
npm install ddragon-wrapper
```

Nécessite Node.js 18 ou plus (pour `fetch`).

## Champions

```js
const { fetchChampionData, findChampion, getChampionData } = require('ddragon-wrapper');
// ou : import { fetchChampionData, findChampion, getChampionData } from 'ddragon-wrapper';

// Liste de tous les champions
const champions = await fetchChampionData();
console.log(champions.length, 'champions');

// Trouver un champion, sans se soucier des majuscules, accents ou apostrophes
const wukong = await findChampion('wukong');   // { id: 'MonkeyKing', name: 'Wukong', ... }
await findChampion("kai'sa");                  // Kai'Sa
await findChampion('maitre yi');               // Maître Yi (ou 'master yi')
await findChampion(103);                       // Ahri, par sa clé numérique
await findChampion('Teemoo');                  // undefined si aucun champion ne correspond

// Données détaillées : sorts, passif, skins, lore...
const ahri = await getChampionData('ahri');
console.log(ahri.title, ahri.skins.length, 'skins');
```

`findChampion` et `getChampionData` acceptent le nom affiché (français ou anglais),
l'identifiant Data Dragon (`'MonkeyKing'`) ou la clé numérique (`103`).

## Objets et sorts d'invocateur

```js
const { fetchItems, fetchSummonerSpells } = require('ddragon-wrapper');

const items = await fetchItems(); // tous les objets, avec leur identifiant dans `id`
const lame = items.find((item) => item.name === "Lame d'infini");
console.log(lame.id, lame.gold.total, 'PO');

// Seulement les objets achetables sur la Faille de l'invocateur
const boutique = items.filter((item) => item.maps['11'] && item.gold.purchasable && item.inStore !== false);

const sorts = await fetchSummonerSpells(); // Saut éclair, Embrasement...
```

`fetchItems()` renvoie les objets de tous les modes de jeu (ARAM, Arena…) : filtrez avec `maps`
comme ci-dessus selon votre besoin.

## Images

Toutes ces fonctions renvoient une URL, à utiliser directement dans un `<img src>`.
Elles acceptent un identifiant ou l'objet renvoyé par les autres fonctions.

```js
const {
  championSquare, championSplash, championLoading,
  spellIcon, passiveIcon, itemIcon, profileIcon,
} = require('ddragon-wrapper');

const ahri = await getChampionData('ahri');

championSquare(ahri);               // icône carrée
championSplash(ahri);               // splash art (skin 0)
championSplash(ahri, ahri.skins[1]);// splash art d'un skin (objet skin ou numéro)
championLoading(ahri, 1);           // illustration d'écran de chargement
spellIcon(ahri.spells[0]);          // icône du Q
passiveIcon(ahri.passive);          // icône du passif
itemIcon(lame);                     // icône d'un objet (ou itemIcon(3031))
spellIcon(sorts[0]);                // icône d'un sort d'invocateur
profileIcon(29);                    // icône de profil
```

Exemple en React :

```jsx
<img src={championSquare(champion)} alt={champion.name} />
```

## Version et langue

```js
const { configure, getLatestVersion, getVersion } = require('ddragon-wrapper');

await getLatestVersion(); // '16.24.1' (mise en cache après le premier appel)
getVersion();             // version utilisée par les fonctions d'images

configure({ locale: 'en_US' });    // langue des données (fr_FR par défaut)
configure({ version: '14.18.1' }); // fixer une version précise
configure({ version: 'latest' });  // revenir à la dernière version
```

Les fonctions asynchrones récupèrent la dernière version au premier appel, et chaque fichier de
données n'est téléchargé qu'une fois. Les fonctions d'images sont synchrones : elles utilisent la
dernière version déjà récupérée, sinon une version de secours livrée avec le package. Pour être
sûr d'avoir la dernière, appelez une fonction asynchrone (ou `await getLatestVersion()`) avant.

## Ce que ce package ne fait pas

Data Dragon ne contient que les données fixes du jeu. Les données des joueurs (historique de
parties, rang, recherche d'un pseudo) passent par l'[API officielle de Riot](https://developer.riotgames.com/),
qui demande une clé personnelle à garder côté serveur.

## Tests

```bash
npm test
```

## Contribuer

Voir [CONTRIBUTING.md](CONTRIBUTING.md).

## Auteur
Anisselbd

## Licence
MIT

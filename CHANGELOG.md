# Changelog

## 1.2.0

- **Recherche de champions** : nouvelle fonction `findChampion()`, qui accepte le nom affiché
  sans tenir compte des majuscules, des accents ni de la ponctuation (`'ahri'`, `'wukong'`,
  `"kai'sa"`, `'maitre yi'`, `'Nunu & Willump'`), l'identifiant (`'MonkeyKing'`) ou la clé
  numérique (`103`). Fonctionne dans les 16 langues de Data Dragon.
- `getChampionData()` accepte les mêmes noms (avant, `'ahri'` ou `'Wukong'` renvoyaient une
  erreur 403) et rejette avec « Champion introuvable » si aucun champion ne correspond.
- **Objets** : nouvelle fonction `fetchItems()`.
- **Sorts d'invocateur** : nouvelle fonction `fetchSummonerSpells()`.
- **Images** : nouvelles fonctions `championLoading()`, `spellIcon()`, `passiveIcon()`,
  `itemIcon()` et `profileIcon()`. Les fonctions d'images acceptent un identifiant ou
  directement l'objet renvoyé par les autres fonctions.
- Les fichiers de données ne sont téléchargés qu'une fois par version et par langue.

Aucun changement cassant : le code écrit pour la 1.0.0 ou la 1.1.0 fonctionne sans modification.

## 1.1.0

- La version de Data Dragon n'est plus figée sur `14.18.1` : le wrapper récupère la dernière
  version au premier appel. Les champions sortis depuis (Ambessa, Mel, Yunara, Zaahen, Locke)
  sont désormais disponibles, et leurs icônes ne renvoient plus d'erreur 403.
- Nouvelles fonctions : `getLatestVersion()`, `getVersion()` et `configure({ version, locale })`
  pour fixer une version ou changer la langue des données (`fr_FR` par défaut).
- Types TypeScript inclus (`index.d.ts`).
- Les erreurs HTTP indiquent leur code de statut.
- `package.json` : lien vers le dépôt GitHub, `engines` (Node.js 18+), mots-clés.
- Tests avec `node --test`, fichier `LICENSE` ajouté.

Aucun changement cassant : les quatre fonctions de la 1.0.0 gardent la même signature.

## 1.0.0

- Première version : `championSquare`, `championSplash`, `fetchChampionData`, `getChampionData`.

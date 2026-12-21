# Changelog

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

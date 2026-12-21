# Contribuer à ddragon-wrapper

Merci de votre intérêt pour le projet ! Toute contribution est la bienvenue : signalement de bug,
idée de fonctionnalité ou correction.

## Signaler un bug ou proposer une idée

Ouvrez une [issue](https://github.com/anisselbd/DdragonWrapper/issues) en précisant :
- la version du package et de Node.js ;
- le code qui pose problème et le résultat obtenu ;
- le résultat attendu.

## Proposer une modification

1. Forkez le dépôt, puis clonez votre fork :
   ```bash
   git clone https://github.com/<votre-compte>/DdragonWrapper.git
   cd DdragonWrapper
   ```
2. Créez une branche : `git checkout -b ma-modification`
3. Faites vos changements, puis lancez les tests (Node.js 18 ou plus) :
   ```bash
   npm test
   ```
4. Ouvrez une pull request vers la branche `main` en expliquant ce que vous avez changé et pourquoi.

## Règles du projet

- **Aucune dépendance** : le package n'utilise que ce que Node.js fournit (`fetch`).
- **Pas de changement cassant** sans bonne raison : les fonctions existantes gardent leur signature.
- Toute nouvelle fonction est accompagnée de ses **types** (`index.d.ts`), d'un **test**
  (`test/`) et d'un exemple dans le **README**.
- Les tests ne doivent pas appeler le vrai Data Dragon : simulez `fetch` comme dans
  `test/ddragon.test.js`.
- Ajoutez une ligne dans le `CHANGELOG.md`.

## Publier une version (mainteneur)

1. Mettez à jour `DEFAULT_VERSION` dans `index.js` avec la dernière version de
   [Data Dragon](https://ddragon.leagueoflegends.com/api/versions.json).
2. Mettez à jour le numéro de version dans `package.json` et complétez le `CHANGELOG.md`.
3. Commitez et poussez sur `main`.
4. Depuis un vrai terminal (la double authentification npm demande une validation dans le
   navigateur) : `npm publish`.

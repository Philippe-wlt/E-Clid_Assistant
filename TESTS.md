# Tests de non-régression - Assistant E-Clid

Ce dépôt applique le **référentiel commun des tests de non-régression E-Clid** :
[docs/12-tests-non-regression.md](https://github.com/E-Clid/e-clid/blob/develop/docs/12-tests-non-regression.md)
(dépôt privé `E-Clid/e-clid`, accès réservé à l'équipe).

## Tests appliqués

| Id    | Test                   | Comment                                                                                       | Automatique |
| ----- | ---------------------- | --------------------------------------------------------------------------------------------- | :---------: |
| NR-06 | Test de fumée          | `tests/smoke.mjs` ouvre `eclid_assistant_2.html` dans Chromium : titre, contenu visible, aucune erreur JavaScript | Oui (CI)    |
| NR-11 | Recette manuelle       | Checklist ci-dessous, à jouer avant de diffuser une nouvelle version                          | Non         |

La CI (`.github/workflows/ci.yml`) tourne à chaque pull request, à chaque modification de `main` et à la demande
(onglet _Actions_ > _Run workflow_). Une PR rouge ne se fusionne pas.

## Lancer le test en local

```bash
npm install --no-save playwright@1.52.0
npx playwright install chromium
node tests/smoke.mjs
```

## Recette manuelle (NR-11)

- [ ] La page s'ouvre dans Chrome, Edge et Safari sans message d'erreur.
- [ ] Les fonctions principales répondent (boutons, onglets, saisie).
- [ ] La recherche d'un contrôle affiche sa documentation.
- [ ] Un bug corrigé est accompagné d'un cas à vérifier ajouté à cette liste.

## Point d'attention

`mariage-invitations.html` est une page personnelle, hors périmètre E-Clid : elle est exclue du test.
Le test a révélé une erreur de syntaxe qui empêche tout son script principal de s'exécuter
(`.replace(/'/g,'\\'')` dans le bouton « Restaurer » de l'historique des sauvegardes).
Elle a sa place dans un dépôt dédié plutôt qu'ici.

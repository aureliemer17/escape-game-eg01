# Escape Game — EG01

Premier jeu d'escape game hybride du Studio, combinant cartes, documents, manipulations physiques et application numérique.

## Objectif

- Aventure originale, générique et rejouable avec différents groupes.
- 1 à 6 joueurs, sans maître du jeu ni répartition obligatoire en équipes.
- Plaisir de jouer et résolution d'une mission au premier plan.

## Démarche

Scrum pragmatique : construire une première séquence autonome et jouable, puis l'enrichir progressivement. Les prototypes peuvent rester rudimentaires jusqu'à validation fonctionnelle.

GitHub Issues constitue le Product Backlog. Les ressources graphiques haute résolution et documents imprimables sont conservés dans le référentiel documentaire privé.

[Escape Game — Studio](https://github.com/aureliemer17/escape-game-studio) gère les besoins transverses lorsque leur mutualisation est justifiée.

## Sprint 1 — Accueil, indices et machines (M1)

La page statique fonctionne sans compilation ni dépendance applicative.
Depuis la racine du dépôt, lancer le serveur de test avec Python 3.

```sh
python3 -m http.server 3000 --bind 127.0.0.1
```

Ouvrir http://127.0.0.1:3000/ dans un navigateur récent.

### Vérification manuelle

1. Vérifier en portrait (320 × 568), en paysage (568 × 320) et sur ordinateur (1366 × 768) que le titre, le cadran et les deux boutons sont visibles sans défilement.
2. Ouvrir Indice, saisir 11, effacer avec C puis saisir à nouveau 11 et valider avec OK.
3. Parcourir les indices. Sélectionner Solution, annuler, puis recommencer et confirmer. Fermer avec Échap.
4. Essayer 99 (aucun indice), puis revenir à l’accueil.
5. Ouvrir Machine. Tester C, une validation vide puis le numéro inconnu 12. Vérifier que le message se superpose au digicode sans déplacer les touches. Fermer le panneau avec Fermer, Échap ou un clic à l’extérieur. L’écran change de couleur et tremble pendant 280 ms avant que les chiffres disparaissent. Le tremblement est désactivé si la réduction des animations est demandée. La machine 41 indique son indisponibilité. Revenir au pupitre.
6. Saisir 10 puis OK. Vérifier que les portes restent fermées quand on appuie sur le bouton d’appel. Activer le micro, autoriser son utilisation et essayer un mot incorrect puis « ascenseur » seul. Réactiver le micro si la session se termine. Vérifier l’ouverture des portes et la carte 15.
7. Revenir aux machines et relancer la machine 10. Choisir « Sans micro », essayer une mauvaise réponse puis saisir « ascenseur ». Le résultat doit être identique. Revenir aux machines puis à l’accueil.
8. Ouvrir la machine 11, saisir quelques chiffres et effacer avec C. Essayer 000000 puis vérifier que le clavier accepte une nouvelle tentative. Les fausses pistes 174149 et 131105 affichent chacune un message à fermer avec OK. Saisir le code de la solution de l’indice 11. La sixième touche doit révéler la carte 22. Revenir aux machines puis au pupitre.
9. Ouvrir la machine 46. Allumer le terminal, essayer un identifiant incorrect puis celui donné par l’indice 46. Vérifier que l’horloge apparaît directement. Tester un code incorrect, consulter l’indice facultatif et saisir le nombre de segments allumés pour chaque chiffre de 23 h 59. Vérifier la référence affichée avec `pages.ordinateur.reference` dans `config/config.js`.
10. Éteindre et rallumer le terminal. Vérifier que la connexion est de nouveau demandée et que la flèche de retour permet de retrouver l’accueil.
11. Vérifier dans les outils du navigateur que le stockage local reste inchangé.

La reconnaissance vocale dépend du navigateur, de ses autorisations et parfois d’un service en ligne. Le navigateur peut transmettre l’audio à ce service. Le jeu ne conserve aucune transcription. La saisie au clavier fonctionne sans microphone.

Les huit cartes de `config/hints-config.js` sont provisoires. Chaque numéro renvoie à une liste `hints`. Le champ facultatif `solution` indique la position de la réponse à confirmer, à partir de 1. Les textes sont lisibles dans le fichier public. Leur cohérence avec les futures cartes physiques reste à valider.

Dans `config/config.js`, chaque machine possède une URL relative à `jeu/machine.html`. Passer `available` à `true` lorsque la page correspondante est intégrée. Les codes de jeu du bloc `pages` sont publics.

### Suivi des stories

Pour les prochaines stories, utiliser le numéro attribué par GitHub à l’issue. Par exemple, pour l’issue nº 7, nommer la branche `issue-7`, commencer le titre de la pull request par `#7` et inclure `Closes #7` dans sa description.

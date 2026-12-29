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

Ouvrir http://127.0.0.1:3000/ dans un navigateur récent ou ouvrir directement `index.html`.
Appuyer sur START pour accéder aux indices et aux machines. PAUSE suspend la partie
et bloque ces accès jusqu’à la reprise avec START.

### Vérification manuelle

1. Vérifier en portrait (320 × 568), en paysage (568 × 320) et sur ordinateur (1366 × 768) que le titre, le cadran et les deux boutons sont visibles sans défilement.
2. Ouvrir Indice, saisir 11, effacer avec C puis saisir à nouveau 11 et valider avec OK.
3. Parcourir les indices. Sélectionner Solution, annuler, puis recommencer et confirmer. Fermer avec Échap.
4. Essayer 99 (aucun indice), puis revenir à l’accueil.
5. Ouvrir Machine. Tester C, une validation vide puis les numéros inconnus 11 et 12. Vérifier que le message se superpose au digicode sans déplacer les touches. Fermer le panneau avec Fermer, Échap ou un clic à l’extérieur. L’écran change de couleur et tremble pendant 280 ms avant que les chiffres disparaissent. Le tremblement est désactivé si la réduction des animations est demandée. Revenir au pupitre.
6. Saisir 10 puis OK. Vérifier que les portes restent fermées quand on appuie sur le bouton d’appel. Activer le micro, autoriser son utilisation et essayer un mot incorrect puis « ascenseur » seul. Réactiver le micro si la session se termine. Vérifier l’ouverture des portes puis le fondu vers le panneau. Tester C à vide, 04 (OK désactivé), 029 (quatrième chiffre ignoré), C puis 2. Valider 042 et vérifier « Destination inconnue » puis `---`.
7. Valider 124 (M. Varenne, carte 33), revenir au panneau vide, puis tester 321 (Mme Rivière, carte 17) et à nouveau 124. Actualiser, revenir à l’accueil et relancer la machine 10 après réouverture du navigateur. Vérifier l’accès direct au panneau. À l’accueil, sélectionner Réinitialiser la partie. Vérifier que le panneau remplace le bouton. Annuler puis vérifier que la progression est conservée. Rouvrir le panneau et confirmer. Appuyer sur START, relancer la machine 10, vérifier les portes fermées, choisir « Sans micro », essayer une mauvaise réponse puis saisir « ascenseur ». Vérifier le même enchaînement qu’au premier déverrouillage.
8. Dans l’ascenseur, sélectionner 903 puis OK. Saisir quelques chiffres et effacer avec C. Essayer 000000 puis les fausses pistes 174149 et 131105. Vérifier les messages et une pénalité par erreur. Saisir la solution de l’indice 11. La sixième touche doit révéler la carte 37. Actualiser et sélectionner à nouveau 903. Vérifier l’accès direct jusqu’à la réinitialisation.
9. Ouvrir la machine 46 et allumer le terminal. Consulter les documents d’intégration. Essayer une combinaison incorrecte puis se connecter avec le badge et le mot de passe initial. Vérifier la référence affichée et ouvrir le traitement documentaire.
10. Revenir au terminal, se déconnecter et essayer le compte de Delorme avec le trombinoscope, les carnets et la brochure. Ouvrir la boîte de réception et vérifier que le bouton Imprimer indique la carte Message bleue à prendre. Éteindre et rallumer le terminal pour vérifier la déconnexion.
11. Ouvrir la machine 41. Tester une référence incorrecte, vérifier la pénalité puis effacer avec C. Saisir la référence obtenue sur la machine 46 et le code correspondant dans `pages.archives`. Valider, vérifier la carte annoncée puis revenir aux machines et à l’accueil.
12. Vérifier dans les outils du navigateur que le chronomètre et la progression sont conservés dans `eg01.gameState`.

La reconnaissance vocale dépend du navigateur, de ses autorisations et parfois d’un service en ligne. Le navigateur peut transmettre l’audio à ce service. Le jeu ne conserve aucune transcription. La saisie au clavier fonctionne sans microphone.

Les huit cartes de `config/hints-config.js` sont provisoires. Chaque numéro renvoie à une liste `hints`. Le champ facultatif `solution` indique la position de la réponse à confirmer, à partir de 1. Les textes sont lisibles dans le fichier public. Leur cohérence avec les futures cartes physiques reste à valider.

Dans `config/config.js`, chaque machine possède une URL relative à `jeu/machine.html`. Passer `available` à `true` lorsque la page correspondante est intégrée. Les codes de jeu du bloc `pages` sont publics.

### Suivi des stories

Utiliser le numéro GitHub au début des titres de la story et de la pull request. Pour l’issue nº 10, la branche se nomme `issue-10` et la description de la PR contient `Closes #10`.

Choisir le type GitHub `Feature` pour une user story, `Bug` pour une anomalie et `Task` pour une tâche technique. Classer les issues ouvertes avec une seule étiquette de planification, `Backlog` pour plus tard ou `TODO` pour le sprint en cours et les travaux prévus prochainement.

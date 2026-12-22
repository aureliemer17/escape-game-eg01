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

## Sprint 1 — Accueil (M1)

La page statique fonctionne sans compilation ni dépendance applicative.
Depuis la racine du dépôt, lancer le serveur de test avec Python 3.

```sh
python3 -m http.server 8000 --bind 127.0.0.1
```

Ouvrir http://127.0.0.1:8000/ dans un navigateur récent prenant en charge les fenêtres HTML `popover`.

### Vérification manuelle

1. Vérifier en portrait (320 × 568), en paysage (568 × 320) et sur ordinateur (1366 × 768) que le titre, le cadran et les deux boutons sont visibles sans défilement.
2. Activer Indice puis Machine au clic ou avec Tab et Entrée. Chaque bouton indique que sa fonction reste à venir. Fermer le message avec Échap ou en cliquant à côté.
3. Recharger la page et vérifier dans les outils du navigateur que le stockage local reste inchangé.

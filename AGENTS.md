# Instructions — Escape Game EG01

## Objectif produit
- Jeu original hybride physique et numérique, générique et réutilisable.
- Jouable seul ou à plusieurs (1 à 6 joueurs), sans maître du jeu, rôle obligatoire ni équipes imposées.
- Centrer l'expérience sur l'enquête, les découvertes et le plaisir de jouer.
- Réutiliser uniquement les éléments historiques autorisés et utiles à l'incrément en cours ; ne pas migrer tout l'ancien jeu.

## Scrum et prototypage
- GitHub Issues est le Product Backlog unique. Le Product Owner valide les priorités et les décisions structurantes.
- Développer par sprints courts. Pour chaque objectif, concevoir uniquement le minimum nécessaire, prototyper, intégrer, tester, corriger, valider puis reprioriser.
- Jouable avant d'être beau : cartes en noir et blanc, textes bruts, illustrations provisoires et interfaces minimales sont acceptables.
- Vérifier les solutions, prérequis, enchaînements, fausses pistes, blocages, indices et autonomie. Tester la résolution en solo et l'intérêt en groupe ; distinguer tests automatisés et parties réellement jouées.
- M0 idée ; M1 prototype ; M2 jouable ; M3 validé fonctionnellement ; M4 finalisé graphiquement et techniquement.
- Identifier les incréments et permettre de les reproduire. Ne pas confondre validation fonctionnelle et finition.

## Technique et livraison
- Développement dans Codex Cloud uniquement, sans accès à un ordinateur ou serveur personnel.
- Architecture minimale ; aucun framework, base de données, service, moteur générique ou dépendance non justifié par l'incrément.
- Travailler sur une branche dédiée, proposer une pull request liée à l'issue si applicable. Décrire le périmètre, les tests et les limites ; ne pas fusionner ni déployer sans accord du Product Owner.
- Aucun build ou test applicatif n'existe à l'initialisation ; introduire des commandes reproductibles avec le premier code et les documenter.
- Les besoins transverses démontrés sont proposés au backlog du [Studio](https://github.com/aureliemer17/escape-game-studio), sans mutualisation prématurée.

## Confidentialité et patrimoine
- Dépôt public : aucun renseignement personnel, secret, archive historique, document privé ou lien privé.
- Conserver les ressources graphiques volumineuses, originaux et planches imprimables dans le référentiel documentaire privé.
- Les archives historiques sont immuables : aucune modification, maintenance ni republication de l'ancien jeu.

# Sobriété des ressources et maîtrise des crédits

## Principes généraux

- Privilégier systématiquement la solution la plus simple et la moins coûteuse permettant de répondre au besoin.
- Utiliser les ressources existantes avant d'en créer de nouvelles.
- Distinguer strictement la réflexion, la proposition et l'exécution.
- Une discussion, une idée ou une proposition ne constitue jamais une autorisation d'exécution.
- Ne pas élargir spontanément le périmètre d'une demande.
- Ne pas lancer de traitements supplémentaires uniquement pour améliorer marginalement un résultat déjà satisfaisant.

## Conception narrative et fonctionnelle

- Privilégier les échanges textuels.
- Valider le scénario, les énigmes, les textes et les mécanismes avant leur réalisation.
- Ne pas générer d'illustrations pour accompagner une proposition narrative.
- Ne pas créer de prototype graphique sans demande explicite.

## Génération graphique

- Toute génération ou modification d'image par IA nécessite une confirmation explicite préalable.
- Présenter d'abord une description textuelle du résultat attendu.
- Générer une seule image à la fois, sauf autorisation contraire.
- Réutiliser autant que possible le patrimoine graphique existant.
- Privilégier les modifications programmatiques pour les textes, numéros, cadres, dimensions et mises en page.
- Ne pas régénérer une illustration complète pour une correction mineure réalisable autrement.
- Ne générer les planches finales qu'après validation des cartes individuelles.

## Développement et GitHub

- Limiter les analyses aux fichiers et composants concernés.
- Éviter les analyses exhaustives du dépôt sans justification.
- Privilégier les modifications ciblées et les incréments jouables.
- Ne pas lancer de refactoring non demandé.
- Ne pas lancer de tâche Codex complexe, de traitement en masse ou de campagne de tests étendue sans confirmation préalable.
- Une demande de création de User Story n'autorise pas son implémentation.

## Validation des opérations coûteuses

Avant toute opération potentiellement coûteuse, indiquer brièvement :

- L'opération envisagée.
- Sa justification.
- Son périmètre.
- Son coût relatif estimé : faible, moyen ou élevé.
- L'alternative moins coûteuse, si elle existe.

Attendre ensuite une confirmation explicite de l'utilisateur.

Une autorisation ne concerne que l'opération présentée. Elle ne vaut pas autorisation permanente.

En cas de doute, rester en mode conception textuelle.

Ne jamais inventer une estimation chiffrée de crédits lorsque celle-ci n'est pas disponible.

## Configuration et compatibilité avec une exécution locale

### Exécution du jeu

- Le jeu doit pouvoir fonctionner directement depuis le système de fichiers (`file://`), en ouvrant `index.html`, ainsi que depuis un hébergement HTTP/HTTPS.
- Aucun serveur local ne doit être nécessaire pour jouer.
- Ne pas introduire de mécanisme de chargement incompatible avec une exécution locale.
- Ne pas utiliser `fetch()` pour charger des fichiers de configuration locaux.
- Ne pas utiliser de modules JavaScript ES Modules (`import`, `export`, `type="module"`) lorsque leur chargement nécessite un serveur HTTP.

### Fichiers de configuration

- Centraliser les configurations fonctionnelles dans le répertoire `config/`.
- Utiliser des fichiers JavaScript `.js` pour les configurations chargées par le jeu.
- Déclarer les objets de configuration dans l'espace global `window`.
- Utiliser des noms explicites en majuscules, avec des underscores.
- Charger les fichiers de configuration avec des balises `<script src="..."></script>`, avant les scripts qui les utilisent.
- Séparer les données de configuration de la logique applicative.
- Ne pas coder en dur dans le HTML ou la logique applicative les codes d'énigmes, destinations, récompenses et autres paramètres fonctionnels configurables.
- Privilégier un fichier de configuration par domaine fonctionnel cohérent.
- Réutiliser les conventions et les fichiers existants avant d'en créer de nouveaux.

Exemple :

```javascript
window.ELEVATOR_DESTINATIONS = {
  "124": {
    name: "Bureau de M. Varenne",
    rewardCard: 33
  },
  "321": {
    name: "Bureau de Mme Rivière",
    rewardCard: 17
  }
};
```

### Maintenance

- Appliquer ces conventions à toutes les nouvelles fonctionnalités.
- Ne pas entreprendre de migration systématique ou de refactoring des configurations existantes.
- Mettre en conformité les composants concernés progressivement, lors de leurs évolutions fonctionnelles.
- Vérifier la compatibilité avec une ouverture directe depuis `index.html` lors des tests des fonctionnalités concernées.


## Documentation et capitalisation technique

La documentation doit rester minimale, utile, à jour et non redondante.

Pour chaque User Story :

- Utiliser la GitHub Issue comme référentiel des spécifications fonctionnelles.
- Documenter les modifications réalisées et les tests manuels dans la Pull Request.
- Mettre à jour `docs/TECHNICAL.md` uniquement lorsque la story introduit ou modifie un mécanisme technique, une interface réutilisable, une structure de données, un fichier de configuration ou une dépendance entre composants.
- Documenter les fonctions publiques réutilisables, les fichiers de référence et les modalités d'utilisation des mécanismes techniques.
- Mettre à jour le README.md uniquement si les modalités de lancement ou l'organisation générale du jeu évoluent.
- Signaler les nouvelles conventions techniques identifiées afin qu'elles puissent être validées par le Product Owner avant leur intégration dans AGENTS.md.

Ne pas créer de document spécifique à chaque story.

Ne pas dupliquer les spécifications fonctionnelles des GitHub Issues.

Ne pas documenter les détails d'implémentation qui peuvent être compris directement à la lecture du code.

Limiter les mises à jour documentaires au périmètre de la story.

Consulter les sections pertinentes du référentiel technique avant d'explorer les composants existants.

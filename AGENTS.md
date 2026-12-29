# Instructions — Escape Game EG01

## 1. Objectif produit

- Créer un jeu original hybride physique et numérique, générique et réutilisable.
- Permettre de jouer seul ou à plusieurs (1 à 6 joueurs), sans maître du jeu, rôle obligatoire ni équipes imposées.
- Centrer l'expérience sur l'enquête, les découvertes et le plaisir de jouer.
- Réutiliser uniquement les éléments historiques autorisés et utiles à l'incrément en cours.
- Ne pas migrer systématiquement l'ancien jeu.

## 2. Scrum et prototypage

- GitHub Issues constitue le Product Backlog unique du jeu.
- Le Product Owner valide les priorités et les décisions structurantes.
- Développer par sprints courts et incréments jouables.
- Pour chaque objectif, concevoir uniquement le minimum nécessaire, prototyper, intégrer, tester, corriger, valider puis reprioriser.
- Limiter le travail en cours.
- Reporter les besoins hors périmètre au backlog, après validation du Product Owner.
- Privilégier les expérimentations concrètes aux longues phases de conception.

### Jouable avant d'être beau

Les cartes en noir et blanc, textes bruts, illustrations provisoires et interfaces minimales sont acceptables.

Vérifier en priorité les solutions, prérequis, enchaînements, fausses pistes, blocages, indices et autonomie.

Tester la résolution en solo et l'intérêt en groupe. Distinguer les tests automatisés des parties réellement jouées.

### Niveaux de maturité

- M0 : idée.
- M1 : prototype.
- M2 : jouable.
- M3 : validé fonctionnellement.
- M4 : finalisé graphiquement et techniquement.

Identifier les incréments et permettre de les reproduire.

Ne pas confondre validation technique, validation fonctionnelle et finition graphique.

## 3. Architecture et contraintes techniques

- Développement dans Codex Cloud uniquement, sans accès à un ordinateur ou serveur personnel.
- Maintenir une architecture technique minimale.
- Ne pas introduire de framework, base de données, service, moteur générique ou dépendance non justifié par l'incrément.
- Toute nouvelle dépendance structurante nécessite une validation préalable du Product Owner.
- Réutiliser les composants, mécanismes et conventions existants.
- Préserver la compatibilité avec les fonctionnalités existantes.
- Respecter l'architecture décrite dans `docs/TECHNICAL.md`.
- Réutiliser les mécanismes centralisés de gestion de l'état de partie, de sauvegarde et de réinitialisation lorsque concernés.
- Réutiliser les mécanismes communs de chronomètre, de pénalités et d'affichage lorsque concernés et disponibles.
- Ne pas anticiper les futures User Stories.
- Ne pas mutualiser prématurément les fonctionnalités spécifiques à EG01.

Les besoins transverses démontrés sont proposés au backlog du [Studio](https://github.com/aureliemer17/escape-game-studio), sans les implémenter dans le cadre d'une story EG01 sauf demande explicite.

### Panneaux et messages du jeu

- Ne jamais déclencher de pop-up native pour l’interface du jeu (`alert()`, `confirm()`, `prompt()`, `window.open()` ou équivalent).
- Afficher les nouveaux messages, récompenses et demandes de confirmation dans des panneaux HTML superposés à la page en cours, selon les exemples de `docs/TECHNICAL.md`.
- Adapter les affichages existants progressivement, uniquement lorsque l’issue le demande.

### Compatibilité avec une exécution locale

- Le jeu doit fonctionner directement depuis le système de fichiers (`file://`), en ouvrant `index.html`, ainsi que depuis un hébergement HTTP/HTTPS.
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

Exemple de structure :

```javascript
window.ELEVATOR_DESTINATIONS = {
  "123": {
    name: "Exemple de destination",
    rewardCard: 1
  }
};
```

Cet exemple illustre uniquement la convention technique et ne constitue pas une configuration fonctionnelle du jeu.

### Maintenance

- Appliquer ces conventions à toutes les nouvelles fonctionnalités.
- Ne pas entreprendre de migration systématique ou de refactoring des configurations existantes.
- Mettre en conformité les composants concernés progressivement, lors de leurs évolutions fonctionnelles.
- Vérifier la compatibilité avec une ouverture directe depuis `index.html` lors des tests des fonctionnalités concernées.

## 4. Confidentialité et patrimoine

- Le dépôt EG01 est public : ne publier aucun renseignement personnel, secret, archive historique, document privé ou lien privé.
- Conserver les ressources graphiques volumineuses, originaux et planches imprimables dans le référentiel documentaire privé.
- Réutiliser uniquement les ressources historiques autorisées et anonymisées.
- Ne pas réintroduire de données personnelles issues du projet historique Affaire S-18.
- Les archives historiques sont immuables : aucune modification, maintenance ni republication de l'ancien jeu.

## 5. Workflow d'implémentation des issues GitHub

### 5.1. Déclenchement et autorisation

Toute demande explicite d'implémentation d'une issue GitHub implique l'exécution du workflow complet suivant, sans qu'il soit nécessaire de demander explicitement chaque étape :

1. Analyse préalable.
2. Préparation de la branche.
3. Implémentation.
4. Tests et validation technique.
5. Mise à jour de la documentation.
6. Commit et push.
7. Création ou mise à jour de la Pull Request.
8. Compte rendu.

La demande d'implémentation autorise les opérations standard nécessaires à la réalisation de l'issue.

Elle n'autorise pas :

- Le merge de la Pull Request.
- La fermeture manuelle de l'issue.
- Le déploiement.
- L'implémentation d'autres issues.
- Les opérations coûteuses ou complexes dépassant le workflow standard.

Une demande de création, de rédaction ou de modification d'une User Story n'autorise pas son implémentation.

### 5.2. Analyse préalable

Avant toute implémentation :

- Lire et respecter `AGENTS.md`.
- Consulter `README.md`.
- Consulter les sections pertinentes de `docs/TECHNICAL.md` avant d'explorer les composants existants.
- Lire la description complète de l'issue GitHub, ses critères d'acceptation et les commentaires pertinents.
- Vérifier les dépendances, les prérequis et l'état actuel du code.
- Limiter l'analyse aux fichiers et composants concernés.
- Identifier les mécanismes existants susceptibles d'être réutilisés.
- En cas d'ambiguïté fonctionnelle significative, de contradiction ou de prérequis bloquant, demander une clarification au Product Owner avant de poursuivre.
- Ne pas inventer de décision fonctionnelle non validée.

Les décisions techniques courantes respectant l'architecture existante et le périmètre validé peuvent être prises sans confirmation supplémentaire.

### 5.3. Gestion des branches

- Partir de la dernière version disponible de `main`.
- Utiliser une branche dédiée à l'issue.
- Privilégier la convention de nommage `issue-XX`, où XX correspond au numéro réel de l'issue.
- Nommer obligatoirement chaque branche dédiée à une issue selon le format exact `issue-XX`, où XX correspond au numéro réel de l'issue, sans zéro initial; Ne jamais ajouter de préfixe, de suffixe ou de description. Exemple conforme : `issue-39`. Exemples non conformes : `issue-39-catastrophe`, `feature/issue-39`, `issue-039`. Toute dérogation nécessite l'accord explicite du Product Owner.
- Vérifier si une branche ou une Pull Request existe déjà pour cette issue.
- Réutiliser la branche et la Pull Request existantes lorsqu'elles correspondent au développement demandé et qu'elles peuvent être reprises sans interférer avec un autre travail en cours.
- Respecter les branches et mécanismes de travail imposés par l'environnement Codex Cloud.
- Ne jamais modifier directement `main` dans le cadre de l'implémentation d'une issue.
- Ne jamais écraser les modifications d'un autre développement.
- Ne pas utiliser de force push.
- Signaler les conflits ou blocages qui ne peuvent pas être résolus sans élargir le périmètre de la story.

### 5.4. Implémentation

- Respecter strictement le périmètre et les critères d'acceptation de l'issue.
- Privilégier la solution la plus simple permettant d'obtenir un incrément jouable.
- Respecter les contraintes techniques et les conventions du projet.
- Réutiliser l'existant avant de créer de nouveaux composants.
- Privilégier les modifications ciblées.
- Ne pas effectuer de refactoring hors périmètre.
- Ne pas introduire de fonctionnalité supplémentaire non demandée.
- Ne pas engager de finition graphique non demandée.
- Préserver le fonctionnement des autres fonctionnalités du jeu.
- Signaler les anomalies ou améliorations hors périmètre sans les implémenter.

### 5.5. Tests et validation technique

- Vérifier chaque critère d'acceptation de l'issue.
- Ajouter ou adapter les tests automatisés pertinents lorsque nécessaire.
- Réutiliser les commandes et mécanismes de test existants.
- Introduire et documenter des commandes de test reproductibles lorsqu'elles sont nécessaires et absentes.
- Exécuter les tests ciblés sur les composants modifiés.
- Vérifier les risques de régression sur les fonctionnalités directement impactées.
- Vérifier les cas nominaux, les erreurs et les cas limites directement concernés.
- Vérifier, lorsque pertinent, la persistance des données, la reprise de partie et la réinitialisation.
- Vérifier la compatibilité avec les modes d'exécution prévus par le projet.
- Ne pas lancer de campagne de tests étendue sans justification et validation préalable.
- Ne jamais déclarer un test réussi s'il n'a pas été exécuté.
- Identifier les tests manuels et fonctionnels restant à réaliser par le Product Owner.

La validation technique ne constitue pas une validation de la jouabilité.

### 5.6. Documentation et capitalisation technique

La documentation doit rester minimale, utile, à jour et non redondante.

Pour chaque User Story :

- Utiliser la GitHub Issue comme référentiel des spécifications fonctionnelles.
- Documenter les modifications réalisées et les tests manuels dans la Pull Request.
- Mettre à jour `docs/TECHNICAL.md` lorsque la story introduit ou modifie un mécanisme technique, une interface réutilisable, une structure de données, un fichier de configuration, une convention technique documentée ou une dépendance entre composants.
- Documenter les fonctions publiques réutilisables, les fichiers de référence et les modalités d'utilisation des mécanismes techniques.
- Mettre à jour `README.md` uniquement si les modalités d'installation, de lancement, d'utilisation ou l'organisation générale du jeu évoluent.
- Maintenir la cohérence entre le code et la documentation technique.
- Signaler les nouvelles conventions techniques identifiées afin qu'elles puissent être validées par le Product Owner avant leur intégration dans `AGENTS.md`.
- Ne jamais modifier `AGENTS.md` sans demande explicite du Product Owner.

Ne pas créer de document spécifique à chaque story.

Ne pas dupliquer les spécifications fonctionnelles des GitHub Issues.

Ne pas documenter les détails d'implémentation qui peuvent être compris directement à la lecture du code.

Limiter les mises à jour documentaires au périmètre de la story.

### 5.7. Commits et Pull Request

À l'issue de l'implémentation :

- Vérifier le diff final.
- Exclure les modifications accidentelles ou hors périmètre, sans supprimer les modifications appartenant à un autre développement.
- Ne pas inclure de fichiers temporaires, de secrets, de données personnelles ou d'artefacts inutiles.
- Créer des commits cohérents et explicites.
- Pousser la branche sur GitHub.
- Créer automatiquement une Pull Request vers `main`, ou mettre à jour la Pull Request existante pour cette issue.
- Ne pas créer de Pull Request en double.
- Utiliser un titre explicite contenant le numéro de l'issue, de préférence sous la forme `#XX - Titre de la story`.
- Ajouter obligatoirement dans la description de la Pull Request la mention `Closes #XX`, en remplaçant XX par le numéro réel de l'issue.
- Vérifier que la Pull Request cible la branche attendue et référence la bonne issue.

La mention `Closes #XX` permet à GitHub de lier la Pull Request à l'issue et de fermer automatiquement cette dernière lorsque la Pull Request est fusionnée dans la branche par défaut.

La description de la Pull Request doit respecter le modèle suivant :

```markdown
Closes #XX

## Implémentation
- Résumé des modifications fonctionnelles et techniques.

## Critères d'acceptation
- [x] Critère vérifié avec succès.
- [ ] Critère restant à vérifier.

## Tests réalisés
- Tests exécutés et résultats.
- Tests non exécutés et justification éventuelle.

## Tests manuels à réaliser
- Étapes permettant au Product Owner de vérifier la fonctionnalité.
- Résultats attendus.

## Documentation
- Documentation mise à jour ou justification de l'absence de modification.

## Points de vigilance
- Limitations, écarts, risques ou décisions techniques significatives.
```

Lorsque l'implémentation est complète et les validations techniques suffisantes, créer une Pull Request prête pour revue.

Si l'implémentation est incomplète ou présente un blocage, créer ou conserver une Pull Request en brouillon lorsque cela est possible et indiquer clairement le travail restant. Ne pas la présenter comme prête à être fusionnée.

Si l'environnement ne permet pas de pousser la branche ou de créer la Pull Request, signaler explicitement le blocage et les actions restantes.

Ne jamais prétendre avoir créé une Pull Request inexistante.

### 5.8. Validation, merge et clôture

- Ne jamais merger automatiquement une Pull Request.
- Ne jamais fermer manuellement l'issue dans le cadre de son implémentation.
- Ne pas contourner les règles de protection de branche.
- Ne pas déployer sans accord explicite du Product Owner.
- Laisser au Product Owner la responsabilité de la revue, de la validation fonctionnelle, de la validation de la jouabilité et du merge manuel.
- La fermeture de l'issue doit être effectuée automatiquement par GitHub lors du merge de la Pull Request dans la branche par défaut.

### 5.9. Compte rendu final

Fournir un bilan synthétique comprenant :

- Le numéro et le lien de l'issue.
- Le numéro et le lien de la Pull Request.
- Le statut de l'implémentation.
- Les principales modifications.
- Les critères d'acceptation satisfaits ou restant à vérifier.
- Les résultats des tests.
- Les tests manuels à effectuer.
- Les mises à jour documentaires significatives.
- Les éventuels blocages ou limitations.

Ne pas reproduire intégralement le contenu de la Pull Request dans le compte rendu.

## 6. Sobriété des ressources et maîtrise des crédits

### 6.1. Principes généraux

- Privilégier systématiquement la solution la plus simple et la moins coûteuse permettant de répondre au besoin.
- Utiliser les ressources existantes avant d'en créer de nouvelles.
- Distinguer strictement la réflexion, la proposition et l'exécution.
- Une discussion, une idée ou une proposition ne constitue jamais une autorisation d'exécution.
- Ne pas élargir spontanément le périmètre d'une demande.
- Ne pas lancer de traitements supplémentaires uniquement pour améliorer marginalement un résultat déjà satisfaisant.

### 6.2. Conception narrative et fonctionnelle

- Privilégier les échanges textuels.
- Valider le scénario, les énigmes, les textes et les mécanismes avant leur réalisation.
- Ne pas générer d'illustrations pour accompagner une proposition narrative.
- Ne pas créer de prototype graphique sans demande explicite.

### 6.3. Génération graphique

- Toute génération ou modification d'image par IA nécessite une confirmation explicite préalable.
- Présenter d'abord une description textuelle du résultat attendu.
- Générer une seule image à la fois, sauf autorisation contraire.
- Réutiliser autant que possible le patrimoine graphique existant.
- Privilégier les modifications programmatiques pour les textes, numéros, cadres, dimensions et mises en page.
- Ne pas régénérer une illustration complète pour une correction mineure réalisable autrement.
- Ne générer les planches finales qu'après validation des cartes individuelles.

### 6.4. Développement et GitHub

- Limiter les lectures, analyses et modifications au périmètre utile.
- Éviter les analyses exhaustives du dépôt sans justification.
- Ne pas multiplier les analyses ou les tests sans bénéfice significatif.
- Ne pas lancer de refactoring non demandé.
- Ne pas lancer de tâche Codex complexe, de traitement en masse ou de campagne de tests étendue sans confirmation préalable.
- Privilégier les solutions simples et les incréments jouables.
- Réutiliser les résultats des analyses et des tests déjà réalisés lorsqu'ils sont toujours valides.

Une demande explicite d'implémentation d'une issue autorise les opérations standard du workflow défini à la section 5, y compris les tests ciblés, la documentation, les commits, le push et la création de la Pull Request.

Aucune confirmation supplémentaire n'est nécessaire pour ces opérations standard, sauf si leur exécution présente une complexité ou un coût inhabituel.

### 6.5. Validation des opérations coûteuses

Avant toute opération potentiellement coûteuse nécessitant une autorisation supplémentaire, indiquer brièvement :

- L'opération envisagée.
- Sa justification.
- Son périmètre.
- Son coût relatif estimé : faible, moyen ou élevé.
- L'alternative moins coûteuse, si elle existe.

Attendre ensuite une confirmation explicite du Product Owner.

Une autorisation ne concerne que l'opération présentée. Elle ne vaut pas autorisation permanente.

En cas de doute, rester en mode conception textuelle.

Ne jamais inventer une estimation chiffrée de crédits lorsque celle-ci n'est pas disponible.

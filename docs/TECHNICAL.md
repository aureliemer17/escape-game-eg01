# Référentiel technique

## 1. Architecture générale

Le jeu utilise des pages HTML distinctes. Depuis `index.html`, le sélecteur
`jeu/machine.html` ouvre `jeu/ascenseur.html`, qui donne accès à
`jeu/ascenseur-interieur.html`.

Les scripts classiques chargés par chaque page exposent leurs objets sur
`window`. Ces objets sont propres à la page. Toutes les pages chargent `jeu/game-state.js` pour retrouver la progression après
une navigation.

### Panneaux superposés (#38)

Pour les messages, récompenses et confirmations, afficher le contenu dans le
document courant. Ne jamais utiliser `alert()`, `confirm()`, `prompt()` ni ouvrir
une fenêtre ou un onglet pour afficher le contenu du jeu.

Pour un panneau modal, reprendre le modèle de `#feedback` dans
`jeu/machine.html` ou de `#mission-expiry` dans `jeu/timer.js`.
La méthode `showModal()` superpose l’élément HTML `<dialog>` à la page
sans ouvrir de fenêtre. Donner au panneau un nom accessible avec
`aria-labelledby` et prévoir un bouton de fermeture. Pour une confirmation,
Échap et Annuler doivent fermer le panneau sans valider l’action.

## 2. Configuration du jeu

| Fichier | Objet lu | Page utilisatrice |
| --- | --- | --- |
| `config/config.js` | `window.PUZZLE_CONFIG.machines.C020` | `jeu/machine.html` |
| `config/direction.js` | `window.DIRECTION_DIALOGUES` | `jeu/direction.html` |
| `config/destinations.js` | `window.ELEVATOR_DESTINATIONS` | `jeu/ascenseur-interieur.html` |

L’entrée de la machine contient `available` (booléen) et `url` (chemin relatif
au sélecteur). Les destinations se modifient uniquement dans
`config/destinations.js`. Chaque clé est une chaîne de trois chiffres pour
conserver les zéros initiaux. Sa valeur contient `name` et `access`. Les destinations à accès
direct (`"direct"`, bureaux et salle de pause) et les archives (`"archives"`)
utilisent aussi `rewardCard` (ID de carte). L’accès `"direction"` ouvre `jeu/direction.html` sans carte. Une valeur d’accès absente ou inconnue bloque la destination.

Pour les archives, `entryCode` est une chaîne de six chiffres.
`authorizationHints` conserve les indices progressifs et la position de la solution
pour leur futur affichage dans l’ascenseur (#37). Le service général ne les propose plus.
L’objet facultatif `hints` associe des chaînes
de six chiffres à leurs messages. Ces fausses pistes permettent de réessayer
sans pénalité. Tout autre code incorrect entraîne une pénalité.
Sans nom, carte ou code valide, la
destination reste indisponible, même après autorisation.

La page intérieure charge le fichier des destinations par `<script src="../config/destinations.js"></script>`
avant le script du panneau. Ce chargement direct fonctionne en `file://`.
Si l’objet est absent, la validation reste désactivée.

### Cartes et machines (#69)

Charger `config/cards.js` puis `jeu/cards.js` avant les scripts consommateurs.
Les clés de `machines`, les récompenses et les cartes à défausser utilisent
les ID stables. `window.EG01Cards.idOf(numero)` accepte un entier (y compris 0)
et renvoie `undefined` pour un numéro réservé ou inconnu. `has(id)` vérifie
que la carte est jouable. `numberOf(id)` renvoie son numéro ou lève une erreur.
Le chargement rejette les ID, numéros et noms courts en double, réservations incluses.

Pour régénérer le fichier, exporter l’onglet Cartes de « EG01 - Cartes » en CSV
UTF-8 hors du dépôt. Depuis la racine, avec Python 3 et Node.js 18 ou supérieur :

```sh
python3 scripts/cards.py /tmp/Cartes.csv > /tmp/cards.js && cp /tmp/cards.js config/cards.js
node --test tests/*.test.js
git diff -- config/cards.js
```

Vérifier le diff et corriger toute collision ou référence manquante avant publication.
Seules les colonnes `ID`, `All numbers` et `Nom court machine` (Z) alimentent
`window.CARDS`. Ne pas versionner le CSV. Le jeu ne contacte jamais Google pour ces données.

## 3. Gestion de l’état de partie

[Issue #28](https://github.com/aureliemer17/escape-game-eg01/issues/28) · `jeu/game-state.js`

L’API synchrone `window.EG01GameState` stocke un objet sérialisé en JSON
dans `localStorage` sous la clé `eg01.gameState`.
      
| Signature | Effet et valeur renvoyée |
| --- | --- |
| `initialState() → Object` | Renvoie un nouvel état avec `dossierStatus: "NOT_RETRIEVED"` sans écrire dans le stockage. |
| `read() → Object` | Lit la sauvegarde. Renvoie l’état initial si la clé manque, si le JSON est invalide ou si la valeur est nulle, primitive ou un tableau. |
| `save(state: Object) → Object` | Remplace toute la sauvegarde et renvoie l’objet fourni. |
| `update(changes: Object) → Object` | Fusionne les propriétés de premier niveau avec l’état lu, enregistre et renvoie le résultat. Un objet imbriqué fourni remplace la valeur précédente. |
| `reset() → Object` | Supprime la clé et renvoie l’état initial. Seul le bouton Confirmer du panneau intégré à `index.html` déclenche la réinitialisation puis le rechargement. |

`save` et `update` refusent les valeurs nulles, les primitives et les tableaux
avec une `TypeError`. Les champs individuels ne sont pas validés. Les erreurs
d’accès à `localStorage` ou d’écriture ne sont pas interceptées.

### Administration de la sauvegarde (#59)

Le lien temporaire de `index.html` ouvre `jeu/admin.html` sans authentification.
Ajouter `hidden` au lien pour le masquer. La page reste accessible par son URL.

Dans `jeu/admin.js`, ajouter les champs à `groups` avec leur chemin, leur
description et leur type ou liste de choix. La page lit `EG01GameState.read()`
à l’ouverture et à l’annulation. `EG01GameState.withdrawnReferences(state)`
fournit le même historique que la console pour les anciennes sauvegardes.
Après validation du formulaire, un seul `update` applique les changements.
La réinitialisation reste sur l’accueil.

L’attribut `data-read-only` du script `timer.js` désactive le démarrage de
l’interface, les redirections et les alertes. `EG01Timer.checkDuration(ms)`
lève une `RangeError` si la durée est négative ou n’est pas un entier sûr.
Le temps restant accepte aussi les entiers négatifs.

Les compteurs affichés correspondent à `timer.updatedAt` (saisi en UTC).
Une modification du chrono reprend les cumuls courants de `EG01Timer.read()`
avant d’appliquer les valeurs modifiées. Saisir un autre horodatage permet
de fixer explicitement la base de calcul à partir des compteurs affichés.
Les changements hors chrono conservent le chrono sauvegardé tel quel.

### Dossier et direction (#21)

Les anciennes sauvegardes sans `dossierStatus` reçoivent la valeur initiale
à la lecture. Pour simuler une étape depuis la console de l’ascenseur,
exécuter `EG01GameState.update({ dossierStatus: "RETRIEVED" })` avant de
choisir la destination. Les trois valeurs `NOT_RETRIEVED`, `RETRIEVED` et
`PROCESSED` servent de clés dans `DIRECTION_DIALOGUES` (`speaker` et `text`).

### Retrait aux archives (#35, #70)

Dans `config/config.js`, `PUZZLE_CONFIG.pages.archives` associe chaque référence
à un `code` (chaîne de six chiffres), une `rewardCard` (chaîne) et un booléen
`mission`. Pour un dossier de mission, `jeu/console.html` enregistre la dernière
référence retirée dans `dossierReference` via `EG01GameState.update` et fait
passer uniquement `NOT_RETRIEVED` à `RETRIEVED`.

Après validation du code, le dialogue facultatif `archives[référence].beforeIncident`
suspend le retrait sans pénalité tant que `dossierDestroyed` ne vaut pas `true`.
La transmission ne conditionne pas le retrait.

Le pupitre autorise un seul dossier de mission à la fois. Un nouveau retrait
ne peut remplacer ni le dossier actif ni celui déjà traité. La saisie étendue
reste locale à la page et requiert quatre appuis sur C à vide puis Valider.

Le tableau `withdrawnReferences` conserve les références
déjà retirées jusqu’à `reset()`. Pour les anciennes sauvegardes, la dernière
référence connue sert d’historique initial. Pour les anciennes parties avec deux retraits,
ressaisir une copie déjà détenue après destruction de l’original la réactive
sans redistribuer sa carte. La réinitialisation supprime aussi la référence active.
La machine C024 ne dévoile pas de référence de dossier à la connexion :
les recrues ouvrent le traitement documentaire et saisissent la référence.

### Session du terminal C024 (#47)

Dans `config/config.js`, `PUZZLE_CONFIG.pages.ordinateur` fournit les
matricules de jeu (`recrues.matricule`, `delorme.matricule`) et les données des
documents provisoires. Avec `recrues.password: null`, le premier START fixe
`timer.integrationMonth` au mois local (MMAAAA). Pour une ancienne sauvegarde,
le chrono déduit le départ de `updatedAt - elapsedMs - pausedMs`.
Une chaîne MMAAAA fixe permet de remplacer cette date pour le badge et la
connexion. Le mot de passe de Delorme concatène `delorme.month` (deux chiffres
des carnets) et `inaugurationYear` (quatre chiffres de la brochure).

Charger `jeu/archives-session.js` après la configuration, l’état et le chrono.
`EG01Archives.login(matricule, password)` renvoie un booléen et enregistre
uniquement le compte réussi dans `archivesAccount`. La déconnexion et l’arrêt
du terminal le mettent à `null`, la réinitialisation le supprime.
`EG01Archives.canAccess(application)` exige une partie en cours et réserve
`traitement` aux recrues et `reception` à Delorme. Garder la page masquée
jusqu’au contrôle, vérifier à nouveau sur `pageshow`, `storage` et avant les
actions. Ces droits de jeu côté navigateur ne protègent aucune donnée réelle.

Test ciblé sans dépendance depuis la racine avec Node.js 18 ou supérieur
via `node --test tests/*.test.js`.

### Boîte de réception de Delorme (#48)

Dans `config/config.js`, `PUZZLE_CONFIG.pages.archiveMessage` regroupe le texte
fixe (`body`), l’heure (`time`, HH:MM) et l’ID de la carte à imprimer
(`rewardCard`, C040). La consigne affiche son numéro.

Au premier START, le chrono soustrait `TIMER_CONFIG.archiveMessageDaysBeforeStart`
jours calendaires à la date locale et conserve le résultat jusqu’à la
réinitialisation. Lire `EG01Timer.read().archiveMessageDate` (JJ/MM/AAAA)
et `archiveMessage.time` pour la réception et la transmission.
Pour les anciennes parties, le chrono reconstitue le départ comme pour
`integrationMonth` et sauvegarde la date à la prochaine transition.

### Transmission temporelle (#49)

La machine C041 charge `jeu/transmission.html`. Elle reprend le corps
et l’heure de `pages.archiveMessage`. Le champ date natif fournit AAAA-MM-JJ,
converti en JJ/MM/AAAA sans changement de fuseau pour la comparaison avec
`EG01Timer.read().archiveMessageDate`.

La première réussite enregistre uniquement `archiveMessageSent: true` via
`EG01GameState.update`. À la reprise, ce booléen suffit à réafficher l’accusé
et le numéro de `pages.transmission.rewardCard` (C042). Son absence après
`reset()` ou dans une ancienne sauvegarde masque l’accusé. Le retrait des
dossiers reste indépendant de cet état.

Test ciblé avec `node --test tests/transmission.test.js tests/archive-message.test.js`.

### Traitement documentaire (#34, #50, #39, #70)

Depuis `jeu/ordinateur.html`, `jeu/traitement.html` lit `dossierStatus` via
`EG01GameState`. Un champ absent, notamment après `reset()`, équivaut à
`NOT_RETRIEVED`. Le traitement requiert `RETRIEVED` et une
`dossierReference` correspondant à une clé de `combinations`.

Dans `config/config.js`, `PUZZLE_CONFIG.pages.traitement.symbols` définit
la liste ordonnée de symboles distincts des trois roues. `combinations` associe
chaque référence à trois symboles de cette liste, de gauche à droite.
Le terminal de traitement accepte la référence complète ou sa partie numérique
si elle identifie une seule référence configurée (par exemple `18.2` pour
`S-18.2`) ; celle-ci doit toujours correspondre au dossier actif. Après
identification, le statut affiche la référence complète.
L’identification reste locale à la page et expire au changement de dossier
ou au retour par l’historique.

Dans le même objet, `operations` ordonne les boutons et les tableaux `varenne`
et `riviere` définissent les séquences exactes. Leur dernière opération
commune déclenche la validation. `incident`
regroupe les textes, la référence destructible et la carte du rapport.
Le panneau remplace `{dossier}` par la carte des archives pour cette
référence et `{rapport}` par le numéro de `incident.rewardCard`.
À la première réussite de la procédure sur la copie, le statut et le panneau
confirment le traitement et indiquent la carte à piocher via
`traitement.processedCard`. Cette confirmation est locale à la visite en cours ;
au retour sur l’application, le statut indique uniquement que le dossier a
déjà été traité, sans répéter la consigne de pioche ou de défausse.

Le traitement revérifie la référence et l’état avant chaque opération.
La destruction enregistre en une écriture `dossierDestroyed: true`,
`dossierStatus: "NOT_RETRIEVED"` et `dossierReference: null`.
Le booléen, absent avant l’incident et après `reset()`, permet de relire
les messages et bloque uniquement le retrait de `incident.reference`
dans `jeu/console.html`. Seule la procédure `riviere` sur la copie identifiée
enregistre `PROCESSED`. Sur l’original, elle conserve le dossier et affiche
`unauthorized` via `EG01Timer.applyPenalty`. Une séquence inconnue est aussi
pénalisée une seule fois à la clôture.

Test ciblé avec `node --test tests/traitement.test.js`.

Le retour passe par `jeu/ascenseur.html` pour respecter
l’état de déverrouillage.

## 4. Machine ascenseur

[Issue #20](https://github.com/aureliemer17/escape-game-eg01/issues/20) ·
`jeu/ascenseur.html` et `jeu/ascenseur-interieur.html`

Le booléen `ascenseurOuvert` indique si la machine est ouverte.
Son absence correspond à l’état fermé. Les deux modes de déverrouillage
passent par `unlock()`, qui enregistre l’ouverture avant l’animation.

```js
window.EG01GameState.update({ ascenseurOuvert: true });
```

La page extérieure lit ce champ au chargement. Si l’ascenseur est déjà
ouvert, elle rejoint directement l’intérieur par `location.replace()`.
À la première ouverture, `showInterior()` attend la fin des animations
des portes avant le fondu et la navigation. La préférence de réduction
des animations désactive les transitions des portes et les fondus.

La page intérieure vérifie l’ouverture au chargement et lors de `pageshow`,
y compris quand le navigateur restaure la page après une réinitialisation.
Elle redirige vers l’extérieur si l’état est fermé.

Le panneau utilise la chaîne saisie comme clé de
`window.ELEVATOR_DESTINATIONS[code]`. La saisie et la récompense affichée
restent locales à la page. Aucune visite n’est enregistrée.

Avec `requiresIncident: true` dans `config/destinations.js`, le panneau
traite la destination comme inconnue tant que
`EG01GameState.read().dossierDestroyed !== true` (#39). Il vérifie ce champ
à chaque validation, puis applique le mode d’accès configuré (#23).

Pour les [archives (#22)](https://github.com/aureliemer17/escape-game-eg01/issues/22),
seul `EG01GameState.read().archivesAutorisees === true` autorise l’accès direct.
La validation enregistre `EG01GameState.update({ archivesAutorisees: true })`.
Comme pour l’ouverture de l’ascenseur, `reset()` supprime ce champ.

## 5. Chronomètre de mission

Chaque écran charge `jeu/timer.css`, puis les scripts classiques
`jeu/game-state.js` et `config/timer.js` avant `jeu/timer.js` en fin de page.
`window.TIMER_CONFIG.durationMinutes` fixe la durée des nouvelles parties.

`window.EG01Timer.read()` calcule les valeurs courantes à partir du dernier
horodatage enregistré dans `EG01GameState.read().timer`. Utiliser cette API
pour le résultat final. Les durées sont en millisecondes.

- `status` vaut `idle`, `running` ou `paused` en cours de partie, puis `finished` en cas de victoire.
- `elapsedMs` mesure le jeu actif, dépassement compris. `pausedMs` et
  `penaltyMs` comptent séparément les pauses et les pénalités.
- `remainingMs` est signé. `expired` mémorise la première expiration et
  `pending` indique que le message reste à fermer.

À l’entrée en Direction avec un dossier traité, `EG01Timer.finish()`
enregistre la victoire dans `timer.status` et fige les compteurs. Les appels
suivants sont sans effet. Seuls le pupitre et la Direction restent accessibles
jusqu’à la réinitialisation. Le pupitre rouvre le résumé via
`jeu/direction.html#resultats`.

`EG01Timer.addPenalty(60000)` retire une minute.
`EG01Timer.setRemaining(1800000)` replace le compteur à 30 minutes sans
effacer les cumuls ni réarmer l’alerte. Les deux méthodes attendent un
entier positif ou nul. La réinitialisation de la partie efface le chrono.

Pour un test court, lancer `python3 -m http.server 8000` à la racine et
ouvrir `http://localhost:8000/`, ou ouvrir directement `index.html`.
Après START, exécuter `EG01Timer.setRemaining(5000)` dans la console,
changer de page, fermer l’alerte puis vérifier le dépassement sur l’accueil.

### Pénalités (#25)

À la validation d’une réponse incorrecte, appeler une seule fois
`EG01Timer.applyPenalty(element, message)` avec la zone de retour de la
machine et le texte de l’erreur. La méthode lit `TIMER_CONFIG.penaltyMinutes` (1 minute par défaut)
dans `config/timer.js`, appelle `addPenalty`, affiche le message avec la durée
et joue le signal d’erreur. Le cumul reste dans `timer.penaltyMs`.

### Accès au jeu (#40)

Sur le pupitre (`html.home`), `timer.js` active les liens `.choice[data-href]`
uniquement quand le statut est `running`. Les autres écrans restent masqués
par `timer.css` jusqu’à ce contrôle. Si la partie est arrêtée ou en pause,
le script renvoie au pupitre, y compris au retour par l’historique ou lors
d’un changement de l’état dans un autre onglet.

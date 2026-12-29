window.ELEVATOR_DESTINATIONS = {
  "124": {
    "access": "direct",
    "name": "Bureau de M. Varenne",
    "rewardCard": "C009"
  },
  "321": {
    "access": "direct",
    "name": "Bureau de Mme Rivière",
    "rewardCard": "C021"
  },
  "456": {
    "access": "direct",
    "name": "Salle de pause",
    "rewardCard": "C012"
  },
  "472": {
    "access": "direct",
    "requiresIncident": true,
    "name": "Salle de transmission (-2)",
    "rewardCard": "C033"
  },
  "501": {
    "access": "direction",
    "name": "Direction"
  },
  "215": {
    "access": "archives",
    "name": "Archives",
    "rewardCard": "C023",
    "entryCode": "519223",
    // Indices progressifs conservés pour l’affichage dans l’ascenseur (#37).
    "authorizationHints": {
      "hints": [
        "Allez d'abord vous promener dans les bureaux",
        "Le tableau blanc indique comment décoder",
        "Les post-its donnent le mot clé à déchiffrer",
        "Les deux tableaux blancs sont nécessaires.",
        "Avez-vous remarqué la symétrie des bureaux ?",
        "L'indice du jour = 18 et non pas 81",
        "Le code est 519223",
      ],
      "solution": 7,
    },
    "hints": {
      "174149": "Bien tenté mais 4 n'est pas le bon indice.",
      "131105": "Bien tenté mais c'est un peu trop simple."
    }
  }
};

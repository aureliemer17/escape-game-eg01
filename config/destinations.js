window.ELEVATOR_DESTINATIONS = {
  "124": {
    "access": "direct",
    "name": "Bureau de M. Varenne",
    "rewardCard": 33
  },
  "321": {
    "access": "direct",
    "name": "Bureau de Mme Rivière",
    "rewardCard": 17
  },
  "456": {
    "access": "direct",
    "name": "Salle de pause",
    "rewardCard": 23 // C012
  },
  "472": {
    "access": "direct",
    "requiresIncident": true,
    "name": "Salle de transmission (-2)",
    "rewardCard": 47 // C033, numéro provisoire
  },
  "904": {
    "access": "direction",
    "name": "Direction"
  },
  "903": {
    "access": "archives",
    "name": "Archives",
    "rewardCard": 37,
    "entryCode": window.PUZZLE_CONFIG?.pages?.boiteACle?.entryCode,
    "hints": {
      "174149": "Bien tenté mais 4 n'est pas le bon indice.",
      "131105": "Bien tenté mais c'est un peu trop simple."
    }
  }
};

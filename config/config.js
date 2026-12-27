window.PUZZLE_CONFIG = {
  machines: {
    10: { url: "ascenseur.html", available: true },
    11: { url: "cle.html", available: true },
    41: { url: "console.html", available: true },
    46: { url: "ordinateur.html", available: true },
  },
  pages: {
    boiteACle: { entryCode: "519223", unlockCode: "22" },
    archives: {
      "S-18": { code: "123456", rewardCard: "C090", mission: true },
      "S-18.2": { code: "987654", rewardCard: "C091", mission: true },
    },
    traitement: {
      symbols: ["●", "▲", "■", "◆", "★", "☀", "☂", "☾", "♠", "♣", "♥", "✚"],
      combinations: {
        "S-18": ["▲", "★", "♣"],
        "S-18.2": ["☾", "■", "♥"],
      },
    },
    ordinateur: { login: "DELORME", answer: "5556", reference: "S-18" },
  },
};

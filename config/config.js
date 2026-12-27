window.PUZZLE_CONFIG = {
  machines: {
    10: { url: "ascenseur.html", available: true },
    11: { url: "cle.html", available: true },
    41: { url: "console.html", available: true },
    46: { url: "ordinateur.html", available: true },
  },
  pages: {
    boiteACle: { entryCode: "519223", unlockCode: "22" },
    traitement: {
      symbols: ["●", "▲", "■", "◆", "★", "☀", "☂", "☾", "♠", "♣", "♥", "✚"],
      combinations: {
        "S-18": ["▲", "★", "♣"],
        "S-18.2": ["☾", "■", "♥"],
      },
    },
    ordinateur: { login: "DELORME", answer: "5556", reference: "I-E-6" },
  },
};

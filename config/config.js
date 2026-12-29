window.PUZZLE_CONFIG = {
  machines: {
    10: { url: "ascenseur.html", available: true },
    11: { url: "cle.html", available: true },
    41: { url: "console.html", available: true },
    46: { url: "ordinateur.html", available: true },
    99: { url: "transmission.html", available: true }, // C041
  },
  pages: {
    boiteACle: { entryCode: "519223", unlockCode: "22" },
    archives: {
      "S-18": { code: "123456", rewardCard: "C090", mission: true },
      "S-18.2": {
        code: "987654",
        rewardCard: "C091",
        mission: true,
        beforeIncident: `Tiens… S-18.2 ?

C’est étrange… Mais ma mission est de remettre le dossier S-18 au directeur.

Je ferais mieux de m’en tenir aux instructions pour l’instant.`,
      },
    },
    traitement: {
      operations: ["ENREGISTRER", "CERTIFIER", "AFFECTER", "PROTÉGER", "TRANSFÉRER", "CONFIRMER", "CLÔTURER"],
      varenne: ["ENREGISTRER", "CERTIFIER", "AFFECTER", "TRANSFÉRER", "CLÔTURER"],
      incident: {
        reference: "S-18",
        rewardCard: "C092", // Provisoire, à confirmer avant impression.
        title: "INCIDENT CRITIQUE",
        report: `TRAITEMENT INTERROMPU

Statut du dossier : DÉTRUIT
Sauvegarde disponible : AUCUNE
Restauration : IMPOSSIBLE

Un rapport d’incident a été généré.

Défaussez la carte {dossier}.
Prenez la carte {rapport}.`,
        dialogue: `Oh non… Ce n’est pas possible !

On vient de détruire le dossier qu’on devait remettre au directeur. Et aucune sauvegarde n’est disponible…

Premier jour au Bureau, première mission, et déjà une catastrophe ! Comment va-t-on faire pour valider notre période d’essai ?

Il doit bien y avoir une solution…

Bon, inutile de paniquer. Un café nous aiderait peut-être à y voir plus clair.

Il me semble avoir entendu Varenne parler de la salle de pause… Il avait mentionné le numéro 456.

Allons-y. On trouvera peut-être quelqu’un qui pourra nous aider.`,
        warning: "Attendez… Cette procédure semble incomplète. On ferait mieux de vérifier les instructions avant de continuer.",
        warningAfter: "Attendez… On ne va quand même pas refaire la même erreur ! La dernière fois qu’on a suivi les instructions de Varenne, on a détruit le dossier. On ferait mieux d’appliquer la bonne procédure, celle de Mme Rivière.",
      },
      symbols: ["●", "▲", "■", "◆", "★", "☀", "☂", "☾", "♠", "♣", "♥", "✚"],
      combinations: {
        "S-18": ["▲", "★", "♣"],
        "S-18.2": ["☾", "■", "♥"],
      },
    },
    archiveMessage: {
      time: "08:42",
      rewardCard: 51, // C040
      body: `Madame Delorme,

Merci de faire une copie du dossier S-18 sous la référence S-18.2 et de déposer le rapport 18 au comptoir des archives.

Conservez la fiche de retrait chiffrée dans votre tiroir et joignez la clé de lecture à l’accusé de réception.`,
    },
    transmission: { rewardCard: 29 }, // C042
    ordinateur: {
      reference: "S-18",
      recrues: { matricule: "3092", password: null }, // null = mois et année du premier START.
      delorme: { matricule: "1024", month: "10" },
      inaugurationYear: "1986",
    },
  },
};

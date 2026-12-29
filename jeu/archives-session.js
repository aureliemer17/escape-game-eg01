(function () {
  "use strict";

  function login(matricule, password) {
    const { recrues, delorme, inaugurationYear } = window.PUZZLE_CONFIG.pages.ordinateur;
    const timer = EG01Timer.read();
    if (timer.status !== "running" || !matricule || !password) return false;

    let account;
    if (matricule === recrues.matricule && password === (recrues.password ?? timer.integrationMonth)) {
      account = "recrues";
    } else if (matricule === delorme.matricule && password === delorme.month + inaugurationYear) {
      account = "delorme";
    } else return false;

    EG01GameState.update({ archivesAccount: account });
    return true;
  }

  function canAccess(application) {
    const { archivesAccount, timer } = EG01GameState.read();
    return timer?.status === "running" && (
      (application === "traitement" && archivesAccount === "recrues") ||
      (application === "reception" && archivesAccount === "delorme")
    );
  }

  window.EG01Archives = Object.freeze({ login, canAccess });
})();

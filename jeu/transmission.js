(function () {
  "use strict";

  const { archiveMessage, transmission } = PUZZLE_CONFIG.pages;
  const form = document.querySelector("form");
  const date = document.querySelector("#date");
  const time = document.querySelector("#time");
  const result = document.querySelector("output");
  const receipt = document.querySelector("section");
  const card = document.querySelector("#card");
  document.querySelector("#message").textContent = archiveMessage.body;

  function showReceipt() {
    const sent = EG01GameState.read().archiveMessageSent === true;
    receipt.hidden = !sent;
    card.textContent = sent ? `Prenez la carte ${EG01Cards.numberOf(transmission.rewardCard)}` : "";
  }

  window.addEventListener("pageshow", () => {
    form.reset();
    result.textContent = "";
    showReceipt();
  });
  window.addEventListener("storage", showReceipt);

  form.addEventListener("submit", event => {
    event.preventDefault();
    const timer = EG01Timer.read();
    if (timer.status !== "running") return;
    if (!form.checkValidity()) {
      result.textContent = "Renseignez la date et l’heure de réception.";
      return;
    }

    // Le champ date fournit AAAA-MM-JJ, indépendamment de la langue du navigateur.
    const enteredDate = date.value.split("-").reverse().join("/");
    if (enteredDate !== timer.archiveMessageDate || time.value !== archiveMessage.time) {
      EG01Timer.applyPenalty(result, "Date ou heure incorrecte. Réessayez.");
      return;
    }

    result.textContent = "";
    if (EG01GameState.read().archiveMessageSent !== true) {
      EG01GameState.update({ archiveMessageSent: true });
    }
    showReceipt();
    receipt.scrollIntoView({ block: "nearest" });
  });
})();

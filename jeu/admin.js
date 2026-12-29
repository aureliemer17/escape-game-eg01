(function () {
  "use strict";

  const state = window.EG01GameState;
  const timer = window.EG01Timer;
  const archives = window.PUZZLE_CONFIG.pages.archives;
  const form = document.querySelector("form");
  const message = form.querySelector("[role=status]");
  const fields = document.getElementById("fields");

  const groups = {
    "Ascenseur et archives": [
      ["ascenseurOuvert", "Ascenseur déverrouillé", "checkbox"],
      ["archivesAutorisees", "Accès direct aux archives", "checkbox"],
    ],
    "Dossiers et incident": [
      ["dossierStatus", "Étape du traitement", Object.keys(window.DIRECTION_DIALOGUES)],
      ["dossierReference", "Dossier actif", ["", ...Object.keys(archives).filter(key => archives[key].mission)]],
      ["withdrawnReferences", "Références déjà retirées (tableau JSON)", "json"],
      ["dossierDestroyed", "Destruction de l’original survenue", "checkbox"],
    ],
    "Ordinateur et transmission": [
      ["archivesAccount", "Compte connecté", ["", "recrues", "delorme"]],
      ["archiveMessageSent", "Message transmis", "checkbox"],
      ["timer.integrationMonth", "Mois d’intégration (AAAA-MM)", "month"],
      ["timer.archiveMessageDate", "Date de réception du message", "date"],
    ],
    "Chronomètre et statistiques": [
      ["timer.status", "État du chronomètre", ["idle", "running", "paused", "finished"]],
      ["timer.updatedAt", "Dernière mise à jour (UTC)", "datetime-local"],
      ["timer.remainingMs", "Temps restant, négatif en dépassement (ms)", "number"],
      ["timer.elapsedMs", "Temps de jeu actif (ms)", "number"],
      ["timer.pausedMs", "Temps en pause (ms)", "number"],
      ["timer.penaltyMs", "Pénalités cumulées (ms)", "number"],
      ["timer.expired", "Temps déjà écoulé", "checkbox"],
      ["timer.pending", "Alerte d’expiration à afficher", "checkbox"],
    ],
  };

  function createControl(type, value) {
    if (Array.isArray(type)) {
      const select = document.createElement("select");
      for (const option of type) select.add(new Option(option || "Aucun", option));
      select.value = value ?? "";
      return select;
    }
    if (type === "json") {
      const area = document.createElement("textarea");
      area.value = JSON.stringify(value);
      return area;
    }
    const input = document.createElement("input");
    input.type = type;
    if (type === "checkbox") input.checked = value === true;
    if (type === "number") input.value = value;
    if (type === "datetime-local") {
      input.step = "0.001";
      input.valueAsNumber = value;
    }
    if (type === "month" && value) input.value = value.slice(2) + "-" + value.slice(0, 2);
    if (type === "date" && value) input.value = value.split("/").reverse().join("-");
    return input;
  }

  function parse(control) {
    const { type, value, name } = control;
    if (type === "checkbox") return control.checked;
    if (type === "select-one") {
      if (control.selectedIndex < 0) throw new Error("Choisissez une valeur.");
      return value || null;
    }
    if (type === "textarea") {
      let refs;
      try { refs = JSON.parse(value); } catch { throw new Error("JSON invalide."); }
      if (!Array.isArray(refs) || !refs.every(ref => typeof ref === "string" && Object.hasOwn(archives, ref))) {
        throw new Error("Saisissez un tableau de références des archives.");
      }
      return refs;
    }
    if (type === "number") {
      const ms = control.valueAsNumber;
      if (name === "timer.remainingMs") {
        if (!Number.isSafeInteger(ms)) throw new Error("Saisissez un entier en millisecondes.");
      } else {
        timer.checkDuration(ms);
      }
      return ms;
    }
    if (!control.validity.valid) throw new Error("Date invalide.");
    if (type === "datetime-local") {
      if (!value) throw new Error("Date et heure obligatoires.");
      return control.valueAsNumber;
    }
    if (!value) return undefined;
    if (name === "timer.integrationMonth") {
      // Certains navigateurs rendent le champ month comme un texte.
      if (!/^(?!0000)\d{4}-(0[1-9]|1[0-2])$/.test(value)) throw new Error("Mois attendu au format AAAA-MM.");
      return value.slice(5) + value.slice(0, 4);
    }
    if (!/^\d{4}-/.test(value)) throw new Error("Année attendue sur quatre chiffres.");
    return value.split("-").reverse().join("/");
  }

  function load(feedback = "") {
    const saved = state.read();
    const values = {
      ...saved,
      withdrawnReferences: state.withdrawnReferences(saved),
      timer: saved.timer ?? timer.read(),
    };
    fields.replaceChildren();
    for (const [title, rows] of Object.entries(groups)) {
      const group = document.createElement("fieldset");
      const legend = document.createElement("legend");
      legend.textContent = title;
      group.append(legend);
      for (const [name, description, type] of rows) {
        const value = name.split(".").reduce((object, key) => object[key], values);
        const control = createControl(type, value);
        control.name = name;
        control.dataset.original = control.type === "checkbox" ? control.checked : control.value;
        const label = document.createElement("label");
        const caption = document.createElement("span");
        const code = document.createElement("code");
        code.textContent = name;
        caption.append(code, description);
        label.append(caption, control);
        group.append(label);
      }
      fields.append(group);
    }
    message.textContent = feedback;
  }

  form.addEventListener("submit", event => {
    event.preventDefault();
    const changes = {};
    const clock = {};
    for (const control of fields.querySelectorAll("[name]")) {
      try {
        const value = parse(control);
        const raw = control.type === "checkbox" ? String(control.checked) : control.value;
        if (raw === control.dataset.original) continue;
        if (control.name.startsWith("timer.")) clock[control.name.slice(6)] = value;
        else changes[control.name] = value;
      } catch (error) {
        control.setAttribute("aria-invalid", "true");
        control.focus();
        message.textContent = control.name + " — " + error.message;
        return;
      }
    }

    try {
      if ("dossierReference" in changes && !changes.withdrawnReferences) {
        // Conserver l’historique implicite des anciennes sauvegardes.
        changes.withdrawnReferences = state.withdrawnReferences(state.read());
      }
      if (Object.keys(clock).length) {
        // Clôturer l’intervalle en cours, sauf si le test impose son propre horodatage.
        const current = timer.read();
        const base = clock.updatedAt === undefined ? current : state.read().timer ?? current;
        if (base.status === "finished" && clock.status && clock.updatedAt === undefined) {
          clock.updatedAt = Date.now();
        }
        changes.timer = { ...base, ...clock };
      }
      if (Object.keys(changes).length) state.update(changes);
      load("Modifications enregistrées.");
    } catch {
      message.textContent = "Enregistrement impossible. Vérifiez le stockage du navigateur.";
    }
  });

  form.addEventListener("input", event => {
    event.target.removeAttribute("aria-invalid");
    message.textContent = "";
  });
  document.getElementById("cancel").addEventListener("click", () => load("Modifications annulées."));
  window.addEventListener("pageshow", () => load());
})();

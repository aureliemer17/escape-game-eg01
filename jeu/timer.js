(function () {
  "use strict";

  const state = window.EG01GameState;
  const display = document.getElementById("timer");
  const label = document.getElementById("timer-label");
  const toggle = document.getElementById("timer-toggle");
  const links = document.querySelectorAll(".choice[data-href]");
  let wakeup;
  let dialog;
  let audio;

  // Chaque transition clôt l'intervalle précédent, sans écriture à chaque seconde.
  function read() {
    const timer = state.read().timer || {
      status: "idle",
      remainingMs: window.TIMER_CONFIG.durationMinutes * 60000,
      elapsedMs: 0,
      pausedMs: 0,
      penaltyMs: 0,
      expired: false,
      pending: false,
    };
    if (timer.status === "finished") return timer;
    // Anciennes parties : reconstituer le premier START, pauses comprises.
    if (timer.status !== "idle" && (!timer.integrationMonth || !timer.archiveMessageDate)) {
      setStartDates(timer, timer.updatedAt - timer.elapsedMs - timer.pausedMs);
    }
    const now = Date.now();
    const delta = Math.max(0, now - (timer.updatedAt ?? now));
    if (timer.status === "running") {
      timer.elapsedMs += delta;
      timer.remainingMs -= delta;
    } else if (timer.status === "paused") {
      timer.pausedMs += delta;
    }
    timer.updatedAt = now;
    return timer;
  }

  function setStartDates(timer, timestamp) {
    const date = new Date(timestamp);
    const pad = n => String(n).padStart(2, "0");
    timer.integrationMonth ??= pad(date.getMonth() + 1) + date.getFullYear();
    date.setDate(date.getDate() - window.TIMER_CONFIG.archiveMessageDaysBeforeStart);
    timer.archiveMessageDate ??= `${pad(date.getDate())}/${pad(date.getMonth() + 1)}/${date.getFullYear()}`;
  }

  function change(edit) {
    const timer = read();
    if (timer.status === "finished") return;
    edit(timer);
    state.update({ timer });
    refresh();
  }

  function checkDuration(ms) {
    if (!Number.isSafeInteger(ms) || ms < 0) throw new RangeError("Durée invalide");
  }

  window.EG01Timer = Object.freeze({
    read,
    checkDuration,
    finish() {
      if (state.read().dossierStatus !== "PROCESSED" || read().status !== "running") return;
      change(timer => {
        timer.status = "finished";
        timer.pending = false;
        timer.expired ||= timer.remainingMs <= 0;
      });
    },
    addPenalty(ms) {
      checkDuration(ms);
      change(timer => {
        timer.penaltyMs += ms;
        timer.remainingMs -= ms;
      });
    },
    applyPenalty(output, message) {
      const minutes = window.TIMER_CONFIG.penaltyMinutes;
      window.EG01Timer.addPenalty(minutes * 60000);
      output.textContent = `${message} Pénalité de ${minutes} min.`;
      playPenaltySound();
    },
    setRemaining(ms) {
      checkDuration(ms);
      change(timer => { timer.remainingMs = ms; });
    },
  });

  function format(ms) {
    const seconds = Math.ceil(ms / 1000);
    const pad = n => String(n).padStart(2, "0");
    return (seconds < 0 ? "-" : "") + pad(Math.floor(Math.abs(seconds) / 60)) + ":" + pad(Math.abs(seconds) % 60);
  }

  function refresh() {
    clearTimeout(wakeup);
    const timer = read();
    const running = timer.status === "running";
    const finished = timer.status === "finished";
    const paused = timer.status === "paused";
    if (!document.documentElement.classList.contains("home")) {
      const allowed = running || (finished && document.documentElement.classList.contains("direction"));
      document.documentElement.classList.toggle("game-running", allowed);
      if (!allowed) {
        location.replace("../index.html");
        return;
      }
    } else {
      for (const link of links) {
        if (link.getAttribute("aria-disabled") === String(!running)) continue;
        if (running) link.href = link.dataset.href;
        else link.removeAttribute("href");
        link.setAttribute("aria-disabled", String(!running));
      }
    }
    if (!timer.expired && timer.status !== "idle" && timer.remainingMs <= 0) {
      timer.expired = true;
      timer.pending = true;
      state.update({ timer });
      showExpiry(true);
      boom();
    } else if (timer.pending) {
      showExpiry();
    } else if (dialog?.open) {
      dialog.close();
    }

    if (display) {
      display.textContent = format(timer.remainingMs);
      display.classList.toggle("overtime", timer.remainingMs <= 0);
      label.textContent = finished ? "Mission accomplie" : paused ? "En pause" : timer.remainingMs <= 0 ? "Temps dépassé" : "Temps restant";
      label.classList.toggle("paused", paused);
      toggle.textContent = finished ? "Résultats" : running ? "PAUSE" : "START";
    }
    if (!running) return;
    if (display) {
      const nextSecond = (timer.remainingMs % 1000 + 1000) % 1000 || 1000;
      wakeup = setTimeout(refresh, nextSecond);
    } else if (!timer.expired) {
      wakeup = setTimeout(refresh, Math.min(timer.remainingMs, 2147483647));
    }
  }

  function showExpiry(impact = false) {
    if (!dialog) {
      dialog = document.createElement("dialog");
      dialog.id = "mission-expiry";
      dialog.setAttribute("aria-labelledby", "expiry-title");
      dialog.innerHTML = `
        <strong aria-hidden="true">BOUM !</strong>
        <h2 id="expiry-title">TEMPS ÉCOULÉ !</h2>
        <p>Le temps imparti pour votre mission est terminé.</p>
        <p>Vous pouvez néanmoins poursuivre votre mission jusqu'à son terme.</p>
        <button type="button" autofocus>Continuer la mission</button>`;
      document.body.append(dialog);
      const dismiss = () => change(timer => { timer.pending = false; });
      dialog.querySelector("button").addEventListener("click", dismiss);
      dialog.addEventListener("cancel", dismiss);
    }
    if (!dialog.open) {
      dialog.classList.toggle("impact", impact);
      dialog.showModal();
    }
  }

  // Les navigateurs peuvent suspendre le son jusqu'au premier geste sur la page.
  function enableAudio() {
    const Context = window.AudioContext || window.webkitAudioContext;
    if (!Context) return;
    audio ??= new Context();
    if (audio.state === "suspended") audio.resume().catch(() => {});
  }

  function playPenaltySound() {
    enableAudio();
    if (!audio) return;
    const gain = audio.createGain();
    gain.connect(audio.destination);
    const oscillator = audio.createOscillator();
    oscillator.type = "square";
    oscillator.frequency.setValueAtTime(135, audio.currentTime);
    oscillator.frequency.linearRampToValueAtTime(92, audio.currentTime + 0.24);
    gain.gain.setValueAtTime(0.08, audio.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, audio.currentTime + 0.28);
    oscillator.connect(gain);
    oscillator.start();
    oscillator.stop(audio.currentTime + 0.28);
  }

  function boom() {
    enableAudio();
    if (!audio) return;
    const buffer = audio.createBuffer(1, audio.sampleRate * 2, audio.sampleRate);
    const samples = buffer.getChannelData(0);
    for (let i = 0; i < samples.length; i++) {
      const t = i / audio.sampleRate;
      const rumble = Math.sin(2 * Math.PI * (45 * t + 6 * (1 - Math.exp(-25 * t))));
      samples[i] = 0.55 * rumble * Math.exp(-4 * t) + (Math.random() - 0.5) * Math.exp(-3 * t);
    }
    const source = audio.createBufferSource();
    source.buffer = buffer;
    source.connect(audio.destination);
    source.start();
  }

  // L’administration consulte le chrono sans lancer le contrôle d’accès ni les alertes.
  if (document.currentScript?.hasAttribute("data-read-only")) return;

  window.addEventListener("click", enableAudio, { once: true });
  window.addEventListener("keydown", enableAudio, { once: true });
  toggle?.addEventListener("click", () => {
    if (read().status === "finished") {
      location.assign("jeu/direction.html#resultats");
      return;
    }
    change(timer => {
      if (timer.status === "idle") setStartDates(timer, timer.updatedAt);
      timer.status = timer.status === "running" ? "paused" : "running";
    });
  });
  window.addEventListener("pageshow", refresh);
  window.addEventListener("storage", refresh);
  document.addEventListener("visibilitychange", refresh);
  refresh();
})();

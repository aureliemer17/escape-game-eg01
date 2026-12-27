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

  function change(edit) {
    const timer = read();
    edit(timer);
    state.update({ timer });
    refresh();
  }

  function checkDuration(ms) {
    if (!Number.isSafeInteger(ms) || ms < 0) throw new RangeError("Durée invalide");
  }

  window.EG01Timer = Object.freeze({
    read,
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
    const paused = timer.status === "paused";
    if (!document.documentElement.classList.contains("home")) {
      document.documentElement.classList.toggle("game-running", running);
      if (!running) {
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
      label.textContent = paused ? "En pause" : timer.remainingMs <= 0 ? "Temps dépassé" : "Temps restant";
      label.classList.toggle("paused", paused);
      toggle.textContent = running ? "PAUSE" : "START";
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

  window.addEventListener("click", enableAudio, { once: true });
  window.addEventListener("keydown", enableAudio, { once: true });
  toggle?.addEventListener("click", () => change(timer => {
    timer.status = timer.status === "running" ? "paused" : "running";
  }));
  window.addEventListener("pageshow", refresh);
  window.addEventListener("storage", refresh);
  document.addEventListener("visibilitychange", refresh);
  refresh();
})();

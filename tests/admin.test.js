const test = require("node:test");
const assert = require("node:assert/strict");
const { readFileSync } = require("node:fs");
const { runInNewContext } = require("node:vm");

test("l’administration consulte le chrono écoulé sans alerte, navigation ni sauvegarde", () => {
  const saved = {
    dossierReference: "S-18",
    timer: {
      status: "running", updatedAt: Date.now() - 2000, remainingMs: 1000,
      elapsedMs: 0, pausedMs: 0, expired: false, pending: false,
    },
  };
  const context = {
    localStorage: { getItem: () => JSON.stringify(saved) },
    document: {
      currentScript: { hasAttribute: attribute => attribute === "data-read-only" },
      getElementById: () => null,
      querySelectorAll: () => [],
    },
  };
  context.window = context;
  for (const file of ["config/timer.js", "jeu/game-state.js", "jeu/timer.js"]) {
    runInNewContext(readFileSync(file, "utf8"), context);
  }
  const { EG01Timer: timer, EG01GameState: state } = context;
  const current = timer.read();
  assert.equal(current.status, "running");
  assert.ok(current.remainingMs < 0);
  assert.equal(current.expired, false);
  assert.equal(current.pending, false);
  assert.throws(() => timer.checkDuration(-1), /Durée invalide/);
  assert.throws(() => timer.checkDuration(0.5), /Durée invalide/);
  timer.checkDuration(0);
  assert.deepEqual([...state.withdrawnReferences(state.read())], ["S-18"]);
  saved.withdrawnReferences = [];
  assert.deepEqual([...state.withdrawnReferences(state.read())], []);
});

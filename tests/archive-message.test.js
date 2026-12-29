const test = require("node:test");
const assert = require("node:assert/strict");
const { readFileSync } = require("node:fs");
const { runInNewContext } = require("node:vm");

test("la réception suit le premier START local jusqu’à la réinitialisation", () => {
  let now = new Date(2026, 2, 30, 0, 15).getTime();
  let toggle;
  const storage = new Map();
  const context = {
    Date: class extends Date { static now() { return now; } },
    localStorage: {
      getItem: key => storage.get(key) ?? null,
      setItem: (key, value) => storage.set(key, value),
      removeItem: key => storage.delete(key),
    },
    document: {
      getElementById: id => id === "timer-toggle" ? { addEventListener: (_, fn) => { toggle = fn; } } : null,
      querySelectorAll: () => [],
      documentElement: { classList: { contains: () => true } },
      addEventListener() {},
    },
    addEventListener() {},
    clearTimeout() {},
    setTimeout() {},
  };
  context.window = context;
  for (const file of ["config/timer.js", "jeu/game-state.js", "jeu/timer.js"]) {
    runInNewContext(readFileSync(file, "utf8"), context);
  }
  const state = context.EG01GameState;
  toggle();
  assert.equal(state.read().timer.archiveMessageDate, "23/03/2026");
  now += 60000;
  toggle();
  now = new Date(2027, 0, 2).getTime();
  toggle();
  const timer = state.read().timer;
  assert.equal(timer.archiveMessageDate, "23/03/2026");
  assert.equal(timer.integrationMonth, "032026");

  // Ancienne sauvegarde avec un mois d’intégration mais sans date de réception.
  delete timer.archiveMessageDate;
  state.update({ timer });
  assert.equal(context.EG01Timer.read().archiveMessageDate, "23/03/2026");
  state.reset();
  toggle();
  assert.equal(state.read().timer.archiveMessageDate, "26/12/2026");
});

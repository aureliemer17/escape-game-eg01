const test = require("node:test");
const assert = require("node:assert/strict");
const { readFileSync } = require("node:fs");
const { runInNewContext } = require("node:vm");

function start() {
  const storage = new Map();
  const context = {
    localStorage: {
      getItem: key => storage.get(key) ?? null,
      setItem: (key, value) => storage.set(key, value),
      removeItem: key => storage.delete(key),
    },
  };
  context.window = context;
  for (const file of ["config/config.js", "jeu/game-state.js", "jeu/archives-session.js"]) {
    runInNewContext(readFileSync(file, "utf8"), context);
  }
  const state = context.EG01GameState;
  state.update({ timer: { status: "running", integrationMonth: "032025" } });
  context.EG01Timer = { read: () => state.read().timer ?? { status: "idle" } };
  return { ...context.EG01Archives, state, config: context.PUZZLE_CONFIG.pages.ordinateur, context };
}

test("les droits dépendent du compte et de la partie en cours", () => {
  const { login, canAccess, state, config } = start();
  const rights = () => ["traitement", "reception", "inconnue"].map(canAccess);
  const none = [false, false, false];
  assert.deepEqual(rights(), none);
  assert.equal(login(config.recrues.matricule, "32025"), false);
  assert.equal(login("inconnu", "032025"), false);
  assert.deepEqual(rights(), none);
  assert.equal(login(config.recrues.matricule, "032025"), true);
  assert.deepEqual(rights(), [true, false, false]);
  state.update({ archivesAccount: null });
  assert.equal(login(config.delorme.matricule, config.delorme.month + config.inaugurationYear), true);
  assert.deepEqual(rights(), [false, true, false]);
  state.update({ timer: { status: "paused" } });
  assert.deepEqual(rights(), none);
  state.reset();
  assert.equal(state.read().archivesAccount, undefined);
  assert.deepEqual(rights(), none);
});

test("les identifiants configurés conservent leurs zéros initiaux", () => {
  const { login, config, state } = start();
  config.recrues = { matricule: "0001", password: "012024" };
  assert.equal(login("0001", "032025"), false);
  assert.equal(login("0001", "012024"), true);
  state.update({ archivesAccount: null });
  config.delorme = { matricule: "0002", month: "09" };
  config.inaugurationYear = "1999";
  assert.equal(login("0002", "091999"), true);
});

test("le terminal des recrues ouvre le traitement sans annoncer la référence du dossier", () => {
  const { login, state, config, context } = start();
  const elements = new Map();
  function element(selector) {
    if (!elements.has(selector)) elements.set(selector, {
      addEventListener(event, callback) { this[event] = callback; },
      setAttribute() {}, reset() {}, focus() {},
      classList: { toggle() {}, contains: () => false },
      querySelector: element,
      elements: { matricule: { focus() {} } },
    });
    return elements.get(selector);
  }
  context.document = { querySelector: element };
  context.addEventListener = (event, callback) => { context[event] = callback; };
  assert.equal(login(config.recrues.matricule, "032025"), true);
  const html = readFileSync("jeu/ordinateur.html", "utf8");
  assert.doesNotMatch(html, /Référence d’archive à noter|id="reference"|querySelector\("#reference"\)/);
  assert.match(html, /href="traitement.html"/);
  runInNewContext(html.match(/<script>([\s\S]*?)<\/script>/)[1], context);
  context.pageshow();
  assert.equal(element("#recrues").hidden, false);

  state.update({ dossierDestroyed: true, dossierReference: null, dossierStatus: "NOT_RETRIEVED" });
  context.pageshow();
  assert.equal(element("#recrues").hidden, false);

  state.update({ dossierReference: "S-18.2", dossierStatus: "RETRIEVED" });
  context.storage();
  assert.equal(element("#recrues").hidden, false);
  context.pageshow();
  assert.equal(element("#recrues").hidden, false);

  state.reset();
  context.storage();
  assert.equal(element("#recrues").hidden, true);
});

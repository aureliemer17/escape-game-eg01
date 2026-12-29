const test = require("node:test");
const assert = require("node:assert/strict");
const { readFileSync } = require("node:fs");
const { runInNewContext } = require("node:vm");

test("la transmission reprend l’instant de Delorme et conserve un seul accusé", () => {
  const elements = {
    form: {
      addEventListener(event, callback) { this[event] = callback; },
      reset() {},
      checkValidity: () => true,
    },
    "#date": { value: "2026-12-27" },
    "#time": { value: "08:42" },
    "#message": {}, "#card": {}, output: {},
    section: { scrollIntoView() {} },
  };
  const initial = { dossierStatus: "RETRIEVED", dossierReference: "S-18.2" };
  let saved = JSON.stringify(initial);
  let writes = 0;
  let penalties = 0;
  const context = {
    document: { querySelector: selector => elements[selector] },
    addEventListener(event, callback) { this[event] = callback; },
    localStorage: {
      getItem: () => saved,
      setItem(key, value) { saved = value; writes++; },
      removeItem() { saved = null; },
    },
    EG01Timer: {
      read: () => ({ status: "running", archiveMessageDate: "26/12/2026" }),
      applyPenalty(output, message) {
        penalties++;
        output.textContent = message;
      },
    },
  };
  context.window = context;
  for (const file of ["config/cards.js", "jeu/cards.js", "config/config.js", "jeu/game-state.js", "jeu/transmission.js"]) {
    runInNewContext(readFileSync(file, "utf8"), context);
  }
  const { archiveMessage } = context.PUZZLE_CONFIG.pages;
  const submit = () => elements.form.submit({ preventDefault() {} });
  context.pageshow();
  assert.equal(elements["#message"].textContent, archiveMessage.body);
  assert.equal(elements["#card"].textContent, "");

  submit();
  assert.equal(elements.section.hidden, true);
  assert.equal(penalties, 1);
  elements["#date"].value = "2026-12-26";
  archiveMessage.time = "09:05";
  submit();
  assert.equal(elements.section.hidden, true);
  assert.equal(penalties, 2);
  assert.equal(writes, 0);

  elements["#time"].value = archiveMessage.time;
  submit();
  submit();
  assert.equal(penalties, 2);
  assert.equal(writes, 1);
  assert.deepEqual(JSON.parse(saved), { ...initial, archiveMessageSent: true });
  context.pageshow();
  assert.equal(elements.section.hidden, false);
  assert.equal(elements["#card"].textContent, `Prenez la carte ${context.EG01Cards.numberOf("C042")}`);

  context.EG01GameState.reset();
  context.pageshow();
  assert.equal(elements.section.hidden, true);
  assert.equal(elements["#card"].textContent, "");
});

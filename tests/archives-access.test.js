const test = require("node:test");
const assert = require("node:assert/strict");
const { readFileSync } = require("node:fs");
const { runInNewContext } = require("node:vm");

function load(file) {
  const window = {};
  runInNewContext(readFileSync(file, "utf8"), { window });
  return window;
}

test("le numéro 11 reste un indice pour les archives sans ouvrir de machine", () => {
  const { machines } = load("config/config.js").PUZZLE_CONFIG;
  assert.equal(machines[11], undefined);

  const { hints, solution } = load("config/hints-config.js").HINTS_CONFIG[11];
  const archives = load("config/destinations.js").ELEVATOR_DESTINATIONS["215"];
  assert.equal(archives.access, "archives");
  assert.equal(archives.entryCode, "519223");
  assert.ok(hints[solution - 1].includes(archives.entryCode));
  assert.equal(archives.rewardCard, "C023");
});

test("seules les deux fausses pistes des archives donnent un indice sans pénalité", () => {
  const { hints } = load("config/destinations.js").ELEVATOR_DESTINATIONS["215"];
  assert.deepEqual(Object.keys(hints).sort(), ["131105", "174149"]);
  for (const message of Object.values(hints)) assert.match(message, /\S/);
});

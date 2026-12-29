const test = require("node:test");
const assert = require("node:assert/strict");
const { readFileSync } = require("node:fs");
const { runInNewContext } = require("node:vm");

function load(file) {
  const window = {};
  runInNewContext(readFileSync(file, "utf8"), { window });
  return window;
}

test("les indices des archives sont conservés sans accès par le numéro 11", () => {
  assert.equal(load("config/hints-config.js").HINTS_CONFIG[11], undefined);
  const archives = load("config/destinations.js").ELEVATOR_DESTINATIONS["215"];
  const { hints, solution } = archives.authorizationHints;
  assert.equal(hints.length, 7);
  assert.equal(solution, 7);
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

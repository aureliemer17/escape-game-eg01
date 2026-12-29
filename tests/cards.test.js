const test = require("node:test");
const assert = require("node:assert/strict");
const { readFileSync } = require("node:fs");
const { runInNewContext } = require("node:vm");

function load(window, file) {
  runInNewContext(readFileSync(file, "utf8"), { window });
}

const game = {};
for (const file of ["config/cards.js", "jeu/cards.js", "config/config.js", "config/destinations.js"]) {
  load(game, file);
}
const { CARDS, EG01Cards: cards, PUZZLE_CONFIG: { machines, pages }, ELEVATOR_DESTINATIONS: destinations } = game;

test("résolution dans les deux sens, y compris zéro, sauf réservations", () => {
  assert.equal(cards.numberOf("C001"), 0);
  for (const { id, number } of CARDS) {
    if (id.startsWith("Resa")) {
      assert.equal(cards.idOf(number), undefined);
      assert.throws(() => cards.numberOf(id), /réservée/);
    } else {
      assert.equal(cards.idOf(cards.numberOf(id)), id);
    }
  }
  assert.throws(() => cards.numberOf("C999"), /inconnue/);
  assert.equal(cards.idOf(999), undefined);
});

test("les ID, numéros réservés ou jouables et noms de machine sont uniques", () => {
  for (const extra of [
    { id: "C001", number: 100 },
    { id: "Resa99", number: 0 },
    { id: "C999", number: CARDS.find(card => card.id === "Resa1").number },
    { id: "C999", number: 100, machine: "ascenseur" },
  ]) {
    assert.throws(() => load({ CARDS: [...CARDS, extra] }, "jeu/cards.js"), /Doublon/);
  }
});

test("le sélecteur expose exactement les machines de Cartes", () => {
  const routes = {
    ascenseur: "ascenseur.html", ordinateur: "ordinateur.html",
    "retrait-dossier": "console.html", transmission: "transmission.html",
  };
  const expected = CARDS.filter(card => card.machine);
  assert.equal(expected.length, Object.keys(routes).length);
  assert.deepEqual(Object.keys(machines).sort(), Array.from(expected, card => card.id).sort());
  for (const { id, machine, number } of expected) {
    assert.equal(cards.idOf(number), id);
    assert.equal(machines[id].available, true);
    assert.equal(machines[id].url, routes[machine]);
  }
});

test("les destinations, récompenses et défausses référencent des cartes jouables", () => {
  for (const [code, id] of Object.entries({124: "C009", 321: "C021", 215: "C023", 456: "C012", 472: "C033"})) {
    assert.equal(destinations[code].rewardCard, id);
  }
  assert.equal(destinations[501].access, "direction");
  assert.equal(destinations[456].access, "direct");
  assert.ok(!destinations[456].requiresIncident);
  assert.equal(destinations[472].requiresIncident, true);
  assert.equal(pages.archives["S-18"].rewardCard, "C043");
  assert.equal(pages.archives["S-18.2"].rewardCard, "C044");
  assert.equal(pages.traitement.incident.rewardCard, "C032");
  assert.equal(pages.traitement.processedCard, "C045");
  assert.equal(pages.archiveMessage.rewardCard, "C040");
  assert.equal(pages.transmission.rewardCard, "C042");
  cards.numberOf(pages.traitement.processedCard);
  for (const item of [...Object.values(destinations), ...Object.values(pages.archives),
    pages.traitement.incident, pages.archiveMessage, pages.transmission]) {
    if (item.access !== "direction") cards.numberOf(item.rewardCard);
  }
});

test("une renumérotation se limite à la table des cartes", () => {
  const changed = { CARDS: CARDS.map(card => card.id === "C020" ? { ...card, number: 100 } : card) };
  load(changed, "jeu/cards.js");
  assert.equal(machines[changed.EG01Cards.idOf(100)].url, "ascenseur.html");
  assert.equal(changed.EG01Cards.idOf(cards.numberOf("C020")), undefined);
});

const test = require("node:test");
const assert = require("node:assert/strict");
const { readFileSync } = require("node:fs");
const { runInNewContext } = require("node:vm");

function terminal(reference) {
  const elements = new Map();
  function element(selector) {
    if (!elements.has(selector)) elements.set(selector, {
      addEventListener(event, callback) { this[event] = callback; },
      focus() {}, close() {}, showModal() {},
      closest() { return this.hidden ? this : null; },
      querySelector: element,
    });
    return elements.get(selector);
  }
  const wheels = [];
  element("#wheel").content = { cloneNode() {
    const wheel = {};
    wheels.push(wheel);
    return { querySelector: () => wheel, querySelectorAll: () => [] };
  } };
  element("#wheels").append = () => {};
  const buttons = {};
  element("#operations").append = button => {
    buttons[button.textContent] = button;
    element("#operations").firstElementChild ??= button;
  };
  let saved = JSON.stringify({ dossierReference: reference, dossierStatus: "RETRIEVED" });
  let penalties = 0;
  const context = {
    document: { querySelector: element, createElement: () => element(Symbol()) },
    addEventListener(event, callback) { this[event] = callback; },
    localStorage: { getItem: () => saved, setItem(key, value) { saved = value; } },
    EG01Archives: { canAccess: () => true },
    EG01Timer: { applyPenalty(output, message) { penalties++; output.textContent = message; } },
  };
  context.window = context;
  for (const file of ["config/cards.js", "jeu/cards.js", "config/config.js", "jeu/game-state.js"]) {
    runInNewContext(readFileSync(file, "utf8"), context);
  }
  const html = readFileSync("jeu/traitement.html", "utf8");
  assert.doesNotMatch(html, /id="process"/);
  runInNewContext(html.match(/<script>([\s\S]*?)<\/script>/)[1], context);
  context.pageshow();
  return {
    element, state: context.EG01GameState, reload: context.pageshow,
    get penalties() { return penalties; },
    identify(key, symbols) {
      element("#reference").value = key;
      wheels.forEach((wheel, index) => { wheel.value = symbols[index]; });
      element("main form").submit({ preventDefault() {} });
    },
    run(steps) { for (const step of steps) buttons[step].click(); },
  };
}

const varenne = ["ENREGISTRER", "CERTIFIER", "AFFECTER", "TRANSFÉRER", "CLÔTURER"];
const riviere = ["ENREGISTRER", "CERTIFIER", "AFFECTER", "PROTÉGER", "TRANSFÉRER", "CONFIRMER", "CLÔTURER"];

test("S-18 : Rivière refusée avec pénalité, Varenne détruit une seule fois", () => {
  const t = terminal("S-18");
  t.identify("S-18", "▲★♣");
  t.run(riviere);
  assert.match(t.element("#outcome").textContent, /pas encore habilité/);
  assert.equal(t.penalties, 1);
  assert.equal(t.state.read().dossierStatus, "RETRIEVED");
  t.run(varenne);
  t.reload();
  assert.equal(t.element("#report").hidden, false);
  assert.match(t.element("p").textContent, /Défaussez la carte 43.\s+Prenez la carte 15/);
  assert.equal(t.state.read().dossierDestroyed, true);
  assert.equal(t.state.read().dossierReference, null);
  assert.equal(t.state.read().dossierStatus, "NOT_RETRIEVED");
  assert.equal(t.penalties, 1);
});

for (const destroyed of [false, true]) {
  test("S-18.2 : identification, interruption et traitement, incident = " + destroyed, () => {
    const t = terminal("S-18.2");
    if (destroyed) t.state.update({ dossierDestroyed: true });
    t.identify("S-18", "☾■♥");
    t.identify("S-18.2", "☾■♣");
    assert.equal(t.element("#procedure").hidden, true);
    assert.equal(t.penalties, 2);
    t.identify("S-18.2", "☾■♥");
    t.run(["CERTIFIER", "ENREGISTRER", ...riviere.slice(2)]);
    assert.equal(t.penalties, 3);
    t.run(varenne);
    assert.equal(t.element("#retry").hidden, false);
    assert.equal(t.state.read().dossierStatus, "RETRIEVED");
    t.element("#retry").click();
    t.run(riviere);
    assert.equal(t.state.read().dossierStatus, "PROCESSED");
    assert.match(t.element("#outcome").textContent, /bien été traité.*Piochez la carte 24/);
    assert.doesNotMatch(t.element("#outcome").textContent, /déjà|Défaussez/);
    assert.equal(t.element("#status").textContent, t.element("#outcome").textContent);
    t.reload();
    assert.equal(t.state.read().dossierStatus, "PROCESSED");
    assert.equal(!!t.state.read().dossierDestroyed, destroyed);
    assert.match(t.element("#status").textContent, /déjà été traité/);
    assert.doesNotMatch(t.element("#status").textContent, /Piochez|Défaussez/);
    assert.equal(t.penalties, 3);
  });
}

test("pupitre : quatre C à vide, dialogue avant incident, copie unique après destruction", () => {
  function control() {
    return { value: "", focus() {}, animate() {}, addEventListener(name, fn) { this[name] = fn; } };
  }
  const reference = control();
  const code = control();
  const clear = control();
  const form = {
    ...control(), reset() { reference.value = code.value = ""; },
    checkValidity: () => true,
  };
  const message = {};
  const elements = {
    "main form": form, "#reference": reference, "#code": code, "#clear": clear,
    "#validate": control(), output: {}, "#message": message, "#feedback": { showModal() {} },
  };
  let saved = null;
  let penalties = 0;
  const context = {
    document: { querySelector: key => elements[key], addEventListener() {} },
    addEventListener() {},
    localStorage: {
      getItem: () => saved, setItem(key, value) { saved = value; }, removeItem() { saved = null; },
    },
    EG01Timer: { applyPenalty() { penalties++; } },
  };
  context.window = context;
  const html = readFileSync("jeu/console.html", "utf8");
  for (const file of ["config/cards.js", "jeu/cards.js", "config/config.js", "jeu/game-state.js"]) {
    runInNewContext(readFileSync(file, "utf8"), context);
  }
  runInNewContext(html.match(/<script>([\s\S]*?)<\/script>/)[1], context);
  const state = context.EG01GameState;
  function submit(key, digits) {
    reference.value = key;
    code.value = digits;
    form.submit({ preventDefault() {} });
  }
  reference.value = "S";
  for (let i = 0; i < 4; i++) clear.click();
  submit("", "");
  assert.notEqual(reference.maxLength, 6);
  for (let i = 0; i < 4; i++) clear.click();
  submit("", "");
  assert.equal(reference.maxLength, 6);

  submit("S-18.2", "204316");
  assert.match(message.textContent, /directeur.*S-18 traité/);
  assert.equal(saved, null);
  submit("S-18", "123456");
  assert.match(message.textContent, /carte 43/);
  const original = saved;
  submit("S-18.2", "204316");
  assert.equal(saved, original);
  assert.equal(penalties, 0);
  state.update({ dossierDestroyed: true, dossierReference: null, dossierStatus: "NOT_RETRIEVED" });
  submit("S-18", "123456");
  assert.equal(penalties, 1);
  submit("S-18.2", "987654");
  assert.equal(penalties, 2);
  submit("S-18.2", "204316");
  assert.match(message.textContent, /carte 52/);
  assert.equal(state.read().dossierReference, "S-18.2");
  state.update({ dossierStatus: "PROCESSED" });
  submit("S-18.2", "204316");
  assert.match(message.textContent, /déjà été retiré/);
  assert.equal(state.read().dossierStatus, "PROCESSED");
  state.reset();
  assert.equal(state.read().dossierDestroyed, undefined);
});

test("après la destruction, la copie est identifiable par sa référence complète ou abrégée", () => {
  const t = terminal("S-18");
  t.identify("S-18", "▲★♣");
  t.run(varenne);
  assert.equal(t.state.read().dossierDestroyed, true);

  t.state.update({ dossierReference: "S-18.2", dossierStatus: "RETRIEVED" });
  t.reload();
  assert.equal(t.element("#report").hidden, true);
  t.identify("18", "☾■♥");
  assert.equal(t.penalties, 1);
  assert.equal(t.element("#procedure").hidden, true);

  t.identify("18.2", "☾■♥");
  assert.match(t.element("#status").textContent, /S-18\.2/);
  assert.equal(t.element("#procedure").hidden, false);
  assert.equal(t.penalties, 1);
  t.run(riviere);
  assert.equal(t.state.read().dossierReference, "S-18.2");
  assert.equal(t.state.read().dossierStatus, "PROCESSED");
  assert.equal(t.state.read().dossierDestroyed, true);
  assert.match(t.element("#status").textContent, /bien été traité.*Piochez la carte 24/);
  assert.doesNotMatch(t.element("#status").textContent, /déjà|Défaussez/);
});

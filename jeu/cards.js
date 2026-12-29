(() => {
  const byId = new Map();
  const byNumber = new Map();
  const machines = new Set();

  for (const { id, number, machine } of window.CARDS) {
    if (!/^(C\d{3}|Resa\d+)$/.test(id) || !Number.isSafeInteger(number) || number < 0) {
      throw new Error(`Carte invalide : ${id} / ${number}`);
    }
    if (byId.has(id) || byNumber.has(number) || (machine && machines.has(machine))) {
      throw new Error(`Doublon : ${id} / ${number} / ${machine || ""}`);
    }
    if (machine) machines.add(machine);
    byId.set(id, number);
    byNumber.set(number, id);
  }

  const has = id => byId.has(id) && !id.startsWith("Resa");

  window.EG01Cards = {
    has,
    numberOf(id) {
      if (!has(id)) {
        throw new Error(`Carte inconnue ou réservée : ${id}`);
      }
      return byId.get(id);
    },
    idOf(number) {
      const id = byNumber.get(number);
      return has(id) ? id : undefined;
    },
  };
})();

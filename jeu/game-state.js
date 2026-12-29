// État partagé par les pages du jeu. Les machines ajouteront leurs données dans leurs stories.
(function () {
  "use strict";

  const STORAGE_KEY = "eg01.gameState";
  const INITIAL_STATE = { dossierStatus: "NOT_RETRIEVED" };

  function initialState() {
    return { ...INITIAL_STATE };
  }

  function read() {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (saved === null) return initialState();
    try {
      const state = JSON.parse(saved);
      return state && typeof state === "object" && !Array.isArray(state)
        ? { ...INITIAL_STATE, ...state }
        : initialState();
    } catch {
      return initialState();
    }
  }

  function withdrawnReferences(state) {
    return state.withdrawnReferences ?? (state.dossierReference ? [state.dossierReference] : []);
  }

  function save(state) {
    if (!state || typeof state !== "object" || Array.isArray(state)) {
      throw new TypeError("L'état de partie doit être un objet.");
    }
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    return state;
  }

  function update(changes) {
    if (!changes || typeof changes !== "object" || Array.isArray(changes)) {
      throw new TypeError("Les modifications doivent être un objet.");
    }
    return save({ ...read(), ...changes });
  }

  function reset() {
    window.localStorage.removeItem(STORAGE_KEY);
    return initialState();
  }

  window.EG01GameState = Object.freeze({ read, save, update, reset, initialState, withdrawnReferences });
})();

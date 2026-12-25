/* =========================================================
   LILA STORE CA — Sesión de usuario (demo local)
   Se guarda en el navegador, no en un servidor.
   ========================================================= */
window.LilaSession = (() => {
  const KEY = "lila.session.v1";

  function get() {
    try {
      const raw = localStorage.getItem(KEY);
      if (!raw) return null;
      const data = JSON.parse(raw);
      if (!data || (!data.email && data.guest !== true)) return null;
      if (data.expires && Date.now() > data.expires) {
        localStorage.removeItem(KEY);
        return null;
      }
      return data;
    } catch {
      return null;
    }
  }

  function set(session) {
    try {
      localStorage.setItem(KEY, JSON.stringify(session));
    } catch {
      /* almacenamiento no disponible */
    }
  }

  function clear() {
    try {
      localStorage.removeItem(KEY);
    } catch {
      /* almacenamiento no disponible */
    }
  }

  function initials(name) {
    const clean = String(name || "").trim();
    return clean ? clean.charAt(0).toUpperCase() : "?";
  }

  return { key: KEY, get, set, clear, initials };
})();

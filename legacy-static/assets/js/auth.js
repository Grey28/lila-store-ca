/* =========================================================
   LILA STORE CA — Registro e inicio de sesión (demo local)
   ========================================================= */
(() => {
  "use strict";

  const $ = (sel, ctx = document) => ctx.querySelector(sel);
  const $$ = (sel, ctx = document) => Array.from(ctx.querySelectorAll(sel));

  const USERS_KEY = "lila.users.v1";
  const WELCOME_KEY = "lila.welcome";
  const SESSION_DAYS = 30;

  /* ---------- Credenciales del modo administrador (demo) ---------- */
  // Cambia estos valores para definir el acceso de administración.
  // La misma contraseña se usa en este archivo; el resto del sitio solo
  // comprueba la marca "admin" que se guarda en la sesión.
  const ADMIN_EMAIL = "admin@lilastoreca.com";
  const ADMIN_PASS = "LilaAdmin2026";
  const ADMIN_NAME = "Administración";

  const target = (() => {
    const raw = new URLSearchParams(location.search).get("next") || "tienda.html";
    return /^tienda\.html(?:[?#].*)?$/i.test(raw) ? raw : "tienda.html";
  })();

  // Evita que el navegador reutilice una copia vieja de la tienda al entrar.
  const BUILD = "20261213-8";
  function freshTarget(next) {
    const [path, hash = ""] = next.split("#");
    if (new RegExp(`[?&]v=${BUILD}(?:&|$)`).test(path)) return next;
    const separator = path.includes("?") ? "&" : "?";
    return `${path}${separator}v=${BUILD}${hash ? `#${hash}` : ""}`;
  }

  // Con sesión activa no tiene sentido mostrar el formulario.
  if (window.LilaSession && LilaSession.get()) {
    location.replace(freshTarget(target));
    return;
  }

  /* ---------- Cuentas guardadas ---------- */
  function readUsers() {
    try {
      const data = JSON.parse(localStorage.getItem(USERS_KEY));
      return Array.isArray(data)
        ? data.filter((user) => user && typeof user.email === "string")
        : [];
    } catch {
      return [];
    }
  }

  function saveUsers(users) {
    try {
      localStorage.setItem(USERS_KEY, JSON.stringify(users));
    } catch {
      /* almacenamiento no disponible */
    }
  }

  async function digest(text) {
    if (window.crypto && crypto.subtle) {
      try {
        const buffer = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
        return Array.from(new Uint8Array(buffer))
          .map((byte) => byte.toString(16).padStart(2, "0"))
          .join("");
      } catch {
        /* usa el respaldo */
      }
    }
    let hash = 5381;
    for (let i = 0; i < text.length; i += 1) {
      hash = ((hash << 5) + hash + text.charCodeAt(i)) >>> 0;
    }
    return `fb${hash.toString(16)}`;
  }

  const normalizeEmail = (value) => String(value || "").trim().toLowerCase();
  const validEmail = (value) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value);
  const firstName = (name) => String(name || "").trim().split(/\s+/)[0] || "bienvenida";

  function startSession(user) {
    LilaSession.set({
      name: user.name,
      email: user.email,
      admin: user.admin === true,
      since: Date.now(),
      expires: Date.now() + SESSION_DAYS * 24 * 60 * 60 * 1000,
    });
    try {
      sessionStorage.setItem(WELCOME_KEY, user.admin ? "admin" : firstName(user.name));
    } catch {
      /* sin sessionStorage */
    }
    location.replace(freshTarget(target));
  }

  /* ---------- Acceso sin cuenta ---------- */
  const guestButton = $("#guestEnter");
  if (guestButton) {
    guestButton.addEventListener("click", () => {
      LilaSession.set({
        name: "Invitada",
        email: "",
        guest: true,
        admin: false,
        since: Date.now(),
        expires: Date.now() + SESSION_DAYS * 24 * 60 * 60 * 1000,
      });
      try {
        sessionStorage.setItem(WELCOME_KEY, "guest");
      } catch {
        /* sin sessionStorage */
      }
      location.replace(freshTarget(target));
    });
  }

  /* ---------- Pestañas ---------- */
  const tabs = $$(".auth-tab");
  const panels = {
    register: $("#panelRegister"),
    login: $("#panelLogin"),
  };

  function showTab(name) {
    if (!panels[name]) return;
    tabs.forEach((tab) => {
      const active = tab.dataset.tab === name;
      tab.setAttribute("aria-selected", String(active));
      tab.tabIndex = active ? 0 : -1;
    });
    Object.entries(panels).forEach(([key, panel]) => {
      panel.hidden = key !== name;
    });
    const firstField = $("input", panels[name]);
    if (firstField) firstField.focus();
  }

  tabs.forEach((tab) => {
    tab.addEventListener("click", () => showTab(tab.dataset.tab));
    tab.addEventListener("keydown", (event) => {
      if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
      event.preventDefault();
      const index = tabs.indexOf(tab);
      const step = event.key === "ArrowRight" ? 1 : tabs.length - 1;
      const next = tabs[(index + step) % tabs.length];
      next.focus();
      showTab(next.dataset.tab);
    });
  });

  $$("[data-goto]").forEach((button) => {
    button.addEventListener("click", () => showTab(button.dataset.goto));
  });

  if (new URLSearchParams(location.search).get("modo") === "login") showTab("login");

  /* ---------- Mostrar / ocultar contraseña ---------- */
  $$("[data-toggle-pass]").forEach((button) => {
    button.addEventListener("click", () => {
      const input = document.getElementById(button.dataset.togglePass);
      if (!input) return;
      const visible = input.type === "text";
      input.type = visible ? "password" : "text";
      button.textContent = visible ? "Ver" : "Ocultar";
      button.setAttribute("aria-label", visible ? "Ver contraseña" : "Ocultar contraseña");
    });
  });

  /* ---------- Errores ---------- */
  function setError(element, message) {
    element.textContent = message;
    element.hidden = !message;
  }

  const regForm = $("#panelRegister");
  const loginForm = $("#panelLogin");
  const regError = $("#regError");
  const loginError = $("#loginError");

  [regForm, loginForm].forEach((form) => {
    form.addEventListener("input", () => {
      const error = $(".auth-error", form);
      if (error) error.hidden = true;
    });
  });

  /* ---------- Registro ---------- */
  regForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    const name = $("#regName").value.trim();
    const email = normalizeEmail($("#regEmail").value);
    const pass = $("#regPass").value;
    const pass2 = $("#regPass2").value;
    const terms = $("#regTerms").checked;
    const users = readUsers();

    if (name.length < 2) return setError(regError, "Escribe tu nombre para crear la cuenta.");
    if (!validEmail(email)) return setError(regError, "Escribe un correo electrónico válido.");
    if (email === ADMIN_EMAIL) {
      return setError(regError, "Ese correo está reservado. Inicia sesión como administrador.");
    }
    if (users.some((user) => user.email === email)) {
      return setError(regError, "Ya existe una cuenta con ese correo. Inicia sesión.");
    }
    if (pass.length < 6) return setError(regError, "La contraseña debe tener al menos 6 caracteres.");
    if (pass !== pass2) return setError(regError, "Las contraseñas no coinciden.");
    if (!terms) return setError(regError, "Debes aceptar los términos para continuar.");

    const submit = $("button[type=submit]", regForm);
    submit.disabled = true;

    const user = {
      id: `u-${Date.now().toString(36)}${Math.random().toString(16).slice(2, 6)}`,
      name,
      email,
      pass: await digest(`${email}:${pass}`),
      createdAt: Date.now(),
    };

    users.push(user);
    saveUsers(users);
    startSession(user);
  });

  /* ---------- Inicio de sesión ---------- */
  loginForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    const email = normalizeEmail($("#loginEmail").value);
    const pass = $("#loginPass").value;
    const users = readUsers();

    if (!validEmail(email)) return setError(loginError, "Escribe tu correo electrónico.");
    if (!pass) return setError(loginError, "Escribe tu contraseña.");

    // Acceso de administración: correo y contraseña específicos.
    if (email === ADMIN_EMAIL) {
      if (pass !== ADMIN_PASS) {
        return setError(loginError, "La contraseña no es correcta. Intenta de nuevo.");
      }
      startSession({ name: ADMIN_NAME, email, admin: true });
      return;
    }

    const user = users.find((item) => item.email === email);
    if (!user) {
      return setError(loginError, "No encontramos una cuenta con ese correo. Puedes crear una.");
    }
    if ((await digest(`${email}:${pass}`)) !== user.pass) {
      return setError(loginError, "La contraseña no es correcta. Intenta de nuevo.");
    }

    startSession(user);
  });
})();

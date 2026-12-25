import { useEffect, useState } from "react";
import { Navigate, useNavigate, useSearchParams } from "react-router-dom";
import Icon from "../components/Icon";
import Logo from "../components/Logo";
import {
  ADMIN_EMAIL,
  ADMIN_NAME,
  ADMIN_PASS,
  digest,
  guestSession,
  normalizeEmail,
  readUsers,
  safeNext,
  saveUsers,
  sessionFor,
  validEmail,
} from "../lib/auth";
import {
  clearSession,
  getSession,
  isGuestSession,
  saveSession,
} from "../lib/session";
import { clearWelcome, writeWelcome } from "../lib/storage";
import usePageMeta from "../lib/usePageMeta";
import "../styles/auth.css";

const firstName = (name) =>
  String(name || "").trim().split(/\s+/)[0] || "bienvenida";

function PasswordField({ id, label, value, onChange, autoComplete, placeholder }) {
  const [visible, setVisible] = useState(false);
  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      <div className="field-wrap">
        <input
          id={id}
          name={id}
          type={visible ? "text" : "password"}
          required
          value={value}
          onChange={onChange}
          autoComplete={autoComplete}
          placeholder={placeholder}
        />
        <button
          className="field-eye"
          type="button"
          onClick={() => setVisible((current) => !current)}
          aria-label={visible ? "Ocultar contraseña" : "Ver contraseña"}
        >
          {visible ? "Ocultar" : "Ver"}
        </button>
      </div>
    </div>
  );
}

export default function AuthPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const next = safeNext(searchParams.get("next"));
  const initialTab = searchParams.get("modo") === "login" ? "login" : "register";
  const [tab, setTab] = useState(initialTab);
  const [session, setSession] = useState(() => getSession());

  const [registerForm, setRegisterForm] = useState({
    name: "",
    email: "",
    pass: "",
    pass2: "",
    terms: false,
  });
  const [loginForm, setLoginForm] = useState({ email: "", pass: "" });
  const [registerError, setRegisterError] = useState("");
  const [loginError, setLoginError] = useState("");
  const [busy, setBusy] = useState(false);

  usePageMeta(
    "Lila Store CA · Mi cuenta",
    "Crea tu cuenta o inicia sesión para entrar a la tienda Lila Store CA."
  );

  useEffect(() => {
    document.body.className = "auth-page";
    return () => {
      document.body.className = "";
    };
  }, []);

  useEffect(() => {
    if (isGuestSession(session)) {
      clearSession();
      setSession(null);
    }
  }, [session]);

  if (session && !isGuestSession(session)) {
    return <Navigate to={next} replace />;
  }

  const changeRegister = (field) => (event) => {
    const value =
      field === "terms" ? event.target.checked : event.target.value;
    setRegisterForm((current) => ({ ...current, [field]: value }));
    setRegisterError("");
  };

  const changeLogin = (field) => (event) => {
    setLoginForm((current) => ({ ...current, [field]: event.target.value }));
    setLoginError("");
  };

  const finishLogin = (sessionData, welcome) => {
    saveSession(sessionData);
    writeWelcome(welcome);
    navigate(next, { replace: true });
  };

  const handleRegister = async (event) => {
    event.preventDefault();
    if (busy) return;

    const name = registerForm.name.trim();
    const email = normalizeEmail(registerForm.email);
    const pass = registerForm.pass;
    const pass2 = registerForm.pass2;
    const users = readUsers();

    if (name.length < 2) {
      setRegisterError("Escribe tu nombre para crear la cuenta.");
      return;
    }
    if (!validEmail(email)) {
      setRegisterError("Escribe un correo electrónico válido.");
      return;
    }
    if (email === ADMIN_EMAIL) {
      setRegisterError(
        "Ese correo está reservado. Inicia sesión como administrador."
      );
      return;
    }
    if (users.some((user) => user.email === email)) {
      setRegisterError(
        "Ya existe una cuenta con ese correo. Inicia sesión."
      );
      return;
    }
    if (pass.length < 6) {
      setRegisterError("La contraseña debe tener al menos 6 caracteres.");
      return;
    }
    if (pass !== pass2) {
      setRegisterError("Las contraseñas no coinciden.");
      return;
    }
    if (!registerForm.terms) {
      setRegisterError("Debes aceptar los términos para continuar.");
      return;
    }

    setBusy(true);
    try {
      const user = {
        id: `u-${Date.now().toString(36)}${Math.random().toString(16).slice(2, 6)}`,
        name,
        email,
        pass: await digest(`${email}:${pass}`),
        createdAt: Date.now(),
      };
      saveUsers([...users, user]);
      finishLogin(sessionFor(user), firstName(user.name));
    } finally {
      setBusy(false);
    }
  };

  const handleLogin = async (event) => {
    event.preventDefault();
    if (busy) return;

    const email = normalizeEmail(loginForm.email);
    const pass = loginForm.pass;
    const users = readUsers();

    if (!validEmail(email)) {
      setLoginError("Escribe tu correo electrónico.");
      return;
    }
    if (!pass) {
      setLoginError("Escribe tu contraseña.");
      return;
    }

    if (email === ADMIN_EMAIL) {
      if (pass !== ADMIN_PASS) {
        setLoginError("La contraseña no es correcta. Intenta de nuevo.");
        return;
      }
      finishLogin(
        sessionFor({ name: ADMIN_NAME, email, admin: true }),
        "admin"
      );
      return;
    }

    const user = users.find((item) => item.email === email);
    if (!user) {
      setLoginError(
        "No encontramos una cuenta con ese correo. Puedes crear una."
      );
      return;
    }

    setBusy(true);
    try {
      if ((await digest(`${email}:${pass}`)) !== user.pass) {
        setLoginError("La contraseña no es correcta. Intenta de nuevo.");
        return;
      }
      finishLogin(sessionFor(user), firstName(user.name));
    } finally {
      setBusy(false);
    }
  };

  const enterAsGuest = () => {
    clearWelcome();
    saveSession(guestSession());
    writeWelcome("guest");
    navigate(next, { replace: true });
  };

  const onTabKeyDown = (event) => {
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
    event.preventDefault();
    const nextTab = tab === "register" ? "login" : "register";
    setTab(nextTab);
  };

  return (
    <main className="auth-shell">
      <section className="auth-intro" aria-labelledby="authTitle">
        <div className="auth-intro-in">
          <div className="auth-brand">
            <Logo className="auth-logo" />
            <span className="auth-brand-text">
              Lila Store CA
              <small>Belleza con cariño</small>
            </span>
          </div>

          <p className="auth-kicker">
            <Icon name="sparkle" />
            Tu cuenta Lila
          </p>

          <h1 className="auth-title" id="authTitle">
            Hola, <span className="auth-script">bonita</span>
          </h1>

          <p className="auth-lead">
            Crea tu cuenta o inicia sesión para entrar a la tienda, guardar tus
            favoritos y comprar más rápido.
          </p>

          <ul className="auth-benefits">
            <li>
              <Icon name="heart" /> Guarda los productos que amas
            </li>
            <li>
              <Icon name="bag" /> Compra en pocos pasos
            </li>
            <li>
              <Icon name="shield" /> Tus datos, solo en tu navegador
            </li>
          </ul>

          <p className="auth-foot-note">
            Demo local: las cuentas se guardan únicamente en este navegador.
          </p>
        </div>
      </section>

      <section className="auth-panel" aria-label="Acceso a tu cuenta">
        <div className="auth-card">
          <div
            className="auth-tabs"
            role="tablist"
            aria-label="Crear cuenta o iniciar sesión"
            onKeyDown={onTabKeyDown}
          >
            <button
              className="auth-tab"
              id="tabRegister"
              type="button"
              role="tab"
              aria-selected={tab === "register"}
              aria-controls="panelRegister"
              tabIndex={tab === "register" ? 0 : -1}
              onClick={() => setTab("register")}
            >
              Crear cuenta
            </button>
            <button
              className="auth-tab"
              id="tabLogin"
              type="button"
              role="tab"
              aria-selected={tab === "login"}
              aria-controls="panelLogin"
              tabIndex={tab === "login" ? 0 : -1}
              onClick={() => setTab("login")}
            >
              Iniciar sesión
            </button>
          </div>

          <div className="auth-guest">
            <p>¿Solo quieres echar un vistazo?</p>
            <button
              className="auth-guest-btn"
              id="guestEnter"
              type="button"
              onClick={enterAsGuest}
            >
              Ver la tienda sin cuenta
              <Icon name="right" />
            </button>
          </div>

          <form
            className="auth-form"
            id="panelRegister"
            role="tabpanel"
            aria-labelledby="tabRegister"
            hidden={tab !== "register"}
            onSubmit={handleRegister}
            noValidate
          >
            <h2 className="auth-form-title">Crea tu cuenta</h2>

            <div className="field">
              <label htmlFor="regName">Nombre</label>
              <input
                id="regName"
                name="name"
                type="text"
                required
                maxLength={50}
                autoComplete="name"
                placeholder="Tu nombre"
                value={registerForm.name}
                onChange={changeRegister("name")}
              />
            </div>

            <div className="field">
              <label htmlFor="regEmail">Correo electrónico</label>
              <input
                id="regEmail"
                name="email"
                type="email"
                required
                autoComplete="email"
                placeholder="tucorreo@ejemplo.com"
                value={registerForm.email}
                onChange={changeRegister("email")}
              />
            </div>

            <PasswordField
              id="regPass"
              label="Contraseña"
              value={registerForm.pass}
              onChange={changeRegister("pass")}
              autoComplete="new-password"
              placeholder="Mínimo 6 caracteres"
            />

            <PasswordField
              id="regPass2"
              label="Confirmar contraseña"
              value={registerForm.pass2}
              onChange={changeRegister("pass2")}
              autoComplete="new-password"
              placeholder="Repite la contraseña"
            />

            <label className="auth-check">
              <input
                type="checkbox"
                id="regTerms"
                name="terms"
                checked={registerForm.terms}
                onChange={changeRegister("terms")}
              />
              <span>Acepto los términos y la política de privacidad.</span>
            </label>

            <p className="auth-error" role="alert" hidden={!registerError}>
              {registerError}
            </p>

            <button className="btn-primary" type="submit" disabled={busy}>
              Crear cuenta y entrar
              <Icon name="right" />
            </button>

            <p className="auth-switch">
              ¿Ya tienes cuenta?{" "}
              <button
                className="auth-link"
                type="button"
                onClick={() => setTab("login")}
              >
                Inicia sesión
              </button>
            </p>
          </form>

          <form
            className="auth-form"
            id="panelLogin"
            role="tabpanel"
            aria-labelledby="tabLogin"
            hidden={tab !== "login"}
            onSubmit={handleLogin}
            noValidate
          >
            <h2 className="auth-form-title">Inicia sesión</h2>

            <div className="field">
              <label htmlFor="loginEmail">Correo electrónico</label>
              <input
                id="loginEmail"
                name="email"
                type="email"
                required
                autoComplete="email"
                placeholder="tucorreo@ejemplo.com"
                value={loginForm.email}
                onChange={changeLogin("email")}
              />
            </div>

            <PasswordField
              id="loginPass"
              label="Contraseña"
              value={loginForm.pass}
              onChange={changeLogin("pass")}
              autoComplete="current-password"
              placeholder="Tu contraseña"
            />

            <p className="auth-error" role="alert" hidden={!loginError}>
              {loginError}
            </p>

            <button className="btn-primary" type="submit" disabled={busy}>
              Entrar a la tienda
              <Icon name="right" />
            </button>

            <p className="auth-switch">
              ¿No tienes cuenta?{" "}
              <button
                className="auth-link"
                type="button"
                onClick={() => setTab("register")}
              >
                Créala aquí
              </button>
            </p>
          </form>

          <p className="auth-foot">
            Al continuar aceptas nuestras políticas y el uso de tus datos para
            gestionar tu cuenta.
          </p>
        </div>
      </section>
    </main>
  );
}

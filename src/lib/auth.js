import { KEYS, readJSON, writeJSON } from "./storage";

/* ---------- Credenciales del modo administrador (demo) ---------- */
// Cambia estos valores para definir el acceso de administración.
export const ADMIN_EMAIL = "admin@lilastoreca.com";
export const ADMIN_PASS = "LilaAdmin2026";
export const ADMIN_NAME = "Administración";

export const SESSION_DAYS = 30;
const SESSION_MS = SESSION_DAYS * 24 * 60 * 60 * 1000;

export const normalizeEmail = (value) =>
  String(value || "").trim().toLowerCase();

export const validEmail = (value) =>
  /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value);

export function readUsers() {
  const data = readJSON(KEYS.users, []);
  return Array.isArray(data)
    ? data.filter((user) => user && typeof user.email === "string")
    : [];
}

export function saveUsers(users) {
  return writeJSON(KEYS.users, users);
}

export async function digest(text) {
  if (window.crypto && crypto.subtle) {
    try {
      const buffer = await crypto.subtle.digest(
        "SHA-256",
        new TextEncoder().encode(text)
      );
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

export function sessionFor(user) {
  return {
    name: user.name,
    email: user.email,
    admin: user.admin === true,
    since: Date.now(),
    expires: Date.now() + SESSION_MS,
  };
}

export function guestSession() {
  return {
    name: "Invitada",
    email: "",
    guest: true,
    admin: false,
    since: Date.now(),
    expires: Date.now() + SESSION_MS,
  };
}

/** Acepta solo destinos internos y traduce las rutas antiguas. */
export function safeNext(raw, fallback = "/tienda") {
  if (!raw) return fallback;
  let value = String(raw).trim();
  value = value.replace(/^tienda\.html/i, "/tienda");
  value = value.replace(/^cuenta\.html/i, "/cuenta");
  if (!value.startsWith("/") || value.startsWith("//")) return fallback;
  if (value === "/cuenta" || value.startsWith("/cuenta?")) return fallback;
  return value;
}

export const authHref = (next = "/tienda") =>
  `/cuenta?next=${encodeURIComponent(next)}`;

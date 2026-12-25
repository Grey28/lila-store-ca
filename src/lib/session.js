import { KEYS, readJSON, writeJSON, removeKey } from "./storage";

export function getSession() {
  const data = readJSON(KEYS.session, null);
  if (!data || (!data.email && data.guest !== true)) return null;
  if (data.expires && Date.now() > data.expires) {
    removeKey(KEYS.session);
    return null;
  }
  return data;
}

export function saveSession(session) {
  return writeJSON(KEYS.session, session);
}

export function clearSession() {
  removeKey(KEYS.session);
}

export const isGuestSession = (session) =>
  !!(session && session.guest === true && !session.email);

export const isAdminSession = (session) => !!(session && session.admin === true);

export function initials(name) {
  const clean = String(name || "").trim();
  return clean ? clean.charAt(0).toUpperCase() : "?";
}

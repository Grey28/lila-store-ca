export const KEYS = {
  products: "lila.products.v1",
  users: "lila.users.v1",
  session: "lila.session.v1",
  welcome: "lila.welcome",
  cart: "lila.cart.v1",
  orders: "lila.orders.v1",
};

export function readJSON(key, fallback = null) {
  try {
    const raw = localStorage.getItem(key);
    if (raw === null) return fallback;
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}

export function writeJSON(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

export function removeKey(key) {
  try {
    localStorage.removeItem(key);
  } catch {
    /* almacenamiento no disponible */
  }
}

export function readWelcome() {
  try {
    const value = sessionStorage.getItem(KEYS.welcome);
    if (value) sessionStorage.removeItem(KEYS.welcome);
    return value;
  } catch {
    return null;
  }
}

export function writeWelcome(value) {
  try {
    sessionStorage.setItem(KEYS.welcome, value);
  } catch {
    /* sin sessionStorage */
  }
}

export function clearWelcome() {
  try {
    sessionStorage.removeItem(KEYS.welcome);
  } catch {
    /* sin sessionStorage */
  }
}

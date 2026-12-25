import { KEYS, readJSON, writeJSON, removeKey } from "./storage";

/* Carrito compartido entre la tienda y el checkout (persistido en el navegador). */

function sanitizeItem(raw) {
  if (!raw || typeof raw.name !== "string" || !raw.name.trim()) return null;
  const price = Number(raw.price);
  const qty = Math.floor(Number(raw.qty));
  if (!Number.isFinite(price) || price < 0) return null;
  if (!Number.isFinite(qty) || qty < 1) return null;
  return {
    id: String(raw.id || raw.name),
    name: raw.name.trim().slice(0, 80),
    price: Math.round(price),
    image:
      typeof raw.image === "string" && raw.image.startsWith("data:image/")
        ? raw.image
        : "",
    qty: Math.min(qty, 99),
  };
}

export function loadCart() {
  const data = readJSON(KEYS.cart, []);
  if (!Array.isArray(data)) return [];
  return data.map(sanitizeItem).filter(Boolean);
}

export function saveCart(cart) {
  if (!Array.isArray(cart) || cart.length === 0) {
    removeKey(KEYS.cart);
    return true;
  }
  return writeJSON(KEYS.cart, cart);
}

export function clearCart() {
  removeKey(KEYS.cart);
}

export const cartCount = (cart) =>
  cart.reduce((count, item) => count + item.qty, 0);

export const cartSubtotal = (cart) =>
  cart.reduce((sum, item) => sum + item.price * item.qty, 0);

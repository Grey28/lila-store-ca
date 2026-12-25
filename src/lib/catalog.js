import { productIllustrations } from "../data/graphics";
import { PRODUCT_BADGES, SEED_PRODUCTS } from "../data/products";
import { KEYS, readJSON, writeJSON, removeKey } from "./storage";

export const PRODUCT_TYPES = Object.keys(productIllustrations);
export { PRODUCT_BADGES };

export const cloneSeed = () => SEED_PRODUCTS.map((product) => ({ ...product }));

export function sanitizeProduct(raw, index = 0) {
  if (!raw || typeof raw.name !== "string" || !raw.name.trim()) return null;
  const price = Number(raw.price);
  const type = PRODUCT_TYPES.includes(raw.type) ? raw.type : PRODUCT_TYPES[0];
  const image =
    typeof raw.image === "string" &&
    raw.image.startsWith("data:image/") &&
    raw.image.length < 3_000_000
      ? raw.image
      : "";
  return {
    id: String(raw.id || `p-${index}-${Date.now()}`),
    name: raw.name.trim().slice(0, 80),
    ref: String(raw.ref || "SIN-REF").trim().slice(0, 30),
    price: Number.isFinite(price) ? Math.max(0, Math.round(price)) : 0,
    badge: PRODUCT_BADGES.includes(raw.badge) ? raw.badge : "",
    type,
    image,
  };
}

export function loadCatalog() {
  const data = readJSON(KEYS.products, null);
  if (!Array.isArray(data)) return cloneSeed();
  return data.map(sanitizeProduct).filter(Boolean);
}

export function saveCatalog(catalog) {
  return writeJSON(KEYS.products, catalog);
}

export function clearCatalog() {
  removeKey(KEYS.products);
}

export function makeProductId() {
  return window.crypto?.randomUUID
    ? `p-${crypto.randomUUID()}`
    : `p-${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

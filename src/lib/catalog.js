import { productIllustrations } from "../data/graphics";
import { KEYS, readJSON, writeJSON, removeKey } from "./storage";

export const PRODUCT_TYPES = Object.keys(productIllustrations);

export const SEED_PRODUCTS = [
  {
    id: "seed-1",
    name: "Bolsa Moño Pequeña",
    ref: "LM-01",
    price: 89900,
    badge: "Nuevo",
    type: "bag-soft",
    image: "",
  },
  {
    id: "seed-2",
    name: "Bolsa Moño Mediana",
    ref: "LM-02",
    price: 119900,
    badge: "Nuevo",
    type: "bag-violet",
    image: "",
  },
  {
    id: "seed-3",
    name: "Labial Cremoso Lila",
    ref: "LB-04",
    price: 45900,
    badge: "Nuevo",
    type: "lipstick",
    image: "",
  },
  {
    id: "seed-4",
    name: "Kit Brochas Esencial",
    ref: "BR-07",
    price: 129900,
    badge: "Top",
    type: "brushes",
    image: "",
  },
  {
    id: "seed-5",
    name: "Crema Glow Hidratante",
    ref: "CP-11",
    price: 79900,
    badge: "Nuevo",
    type: "jar",
    image: "",
  },
  {
    id: "seed-6",
    name: "Paleta Sombras Aurora",
    ref: "SM-19",
    price: 99900,
    badge: "Top",
    type: "palette",
    image: "",
  },
];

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
    badge: ["Nuevo", "Top"].includes(raw.badge) ? raw.badge : "",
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

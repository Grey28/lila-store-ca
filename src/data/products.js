/* =========================================================
   Catálogo inicial de productos (datos, sin diseño ni lógica).
   ---------------------------------------------------------
   Único lugar donde se editan los productos de ejemplo.
   Cuando llegue la base de datos, este arreglo se reemplaza por
   la respuesta de la API (o se conserva como respaldo) y la
   lógica de acceso sigue viviendo en src/lib/catalog.js.

   Campos:
   - id: identificador único
   - name: nombre visible
   - ref: referencia interna (solo la ve el administrador)
   - price: precio en COP (entero)
   - badge: etiqueta visible ("Nuevo" | "Top" | "")
   - type: ilustración de respaldo si no hay foto (ver graphics.js)
   - image: URL o data URL de la foto; vacío = usar ilustración
   ========================================================= */

export const PRODUCT_BADGES = ["Nuevo", "Top"];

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

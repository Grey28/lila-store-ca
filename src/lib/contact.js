import { STORE } from "../data/store";

/* Enlaces de contacto construidos a partir de los datos de la tienda. */

export function whatsappUrl(text = "") {
  const base = `https://wa.me/${STORE.whatsapp}`;
  return text ? `${base}?text=${encodeURIComponent(text)}` : base;
}

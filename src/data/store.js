/* =========================================================
   Datos de la tienda: marca, contacto, redes y textos legales.
   ---------------------------------------------------------
   Los componentes solo leen de aquí; no hay datos de contacto
   escritos a mano en el diseño. Cuando exista backend, estos
   valores pueden llegar desde la configuración de la tienda.
   ========================================================= */

export const STORE = {
  name: "Lila Store CA",
  shortName: "Lila",
  tagline: "Belleza con cariño",
  description:
    "Maquillaje, cuidado de la piel y detalles que enamoran. Hecho con cariño en Colombia.",
  website: "www.lilastoreca.com",
  email: "hola@lilastoreca.com",
  // Número de WhatsApp en formato internacional, sin "+" ni espacios.
  whatsapp: "573000000000",
  whatsappDisplay: "+57 300 000 0000",
  hours: "Lun a Sáb · 9:00 a 18:00",
  country: "Colombia",
  currency: "COP",
  legal: {
    copyright: "© 2026 Lila Store CA. Todos los derechos reservados.",
    note: "Boceto de diseño · Los textos, precios e imágenes son de referencia.",
  },
};

/* Redes del footer. Los enlaces de WhatsApp se generan solos con STORE.whatsapp. */
export const STORE_SOCIALS = [
  {
    id: "instagram",
    label: "Instagram",
    href: "#",
    ariaLabel: "Instagram de Lila Store",
  },
  {
    id: "tiktok",
    label: "TikTok",
    href: "#",
    ariaLabel: "TikTok de Lila Store",
  },
  {
    id: "whatsapp",
    label: "WhatsApp",
    whatsapp: true,
    ariaLabel: "WhatsApp de Lila Store",
  },
];

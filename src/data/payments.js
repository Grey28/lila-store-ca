/* =========================================================
   Datos de pago, envío y transferencia del checkout.
   ---------------------------------------------------------
   Único lugar donde se cambian los valores comerciales.
   La lógica (mensajes, etiquetas y enlaces) vive en
   src/lib/payments.js y src/lib/contact.js.
   ========================================================= */

// Valor del envío estándar a todo el país (COP). Pon 0 si no cobras envío.
export const SHIPPING_FEE = 12000;
export const SHIPPING_LABEL = "Envío estándar";

// Por ahora solo está habilitada la transferencia bancaria.
export const PAYMENT_METHODS = [
  {
    id: "transferencia",
    label: "Transferencia bancaria",
    description:
      "Transfiere desde tu banco o Nequi. Al continuar verás los datos de la cuenta y el valor exacto.",
  },
];

export const DEFAULT_PAYMENT_METHOD = PAYMENT_METHODS[0].id;

// Datos de ejemplo: reemplázalos por las cuentas reales de Lila Store CA.
export const TRANSFER_ACCOUNTS = [
  {
    id: "bancolombia",
    bank: "Bancolombia",
    type: "Cuenta de ahorros",
    number: "000-000000-00",
    holder: "Lila Store CA",
  },
  {
    id: "nequi",
    bank: "Nequi",
    type: "Celular",
    number: "300 000 0000",
    holder: "Lila Store CA",
  },
];

export const TRANSFER_STEPS = [
  "Transfiere el total de tu pedido a una de estas cuentas.",
  "Envíanos el comprobante por WhatsApp con tu número de pedido.",
  "Verificamos el pago y despachamos tu pedido.",
];

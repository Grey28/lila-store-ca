import { formatPrice } from "./format";

/* =========================================================
   Configuración de pagos y envíos del checkout.
   Cambia aquí los datos reales cuando estén listos.
   ========================================================= */

// Valor del envío estándar a todo el país (COP). Pon 0 si no cobras envío.
export const SHIPPING_FEE = 12000;
export const SHIPPING_LABEL = "Envío estándar";

// WhatsApp oficial para recibir comprobantes (formato internacional, sin +).
export const WHATSAPP_NUMBER = "573000000000";
export const WHATSAPP_DISPLAY = "+57 300 000 0000";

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

export function paymentMethodLabel(id) {
  return (
    PAYMENT_METHODS.find((method) => method.id === id)?.label ||
    "Transferencia bancaria"
  );
}

export function receiptMessage(order) {
  return [
    "Hola Lila Store CA 👋",
    `Quiero enviar el comprobante de mi pedido ${order.id}.`,
    `Total: ${formatPrice(order.total)}`,
    `A nombre de: ${order.customer.name}`,
    `Entrega: ${order.delivery.city}, ${order.delivery.department}`,
    "Te adjunto el comprobante de la transferencia.",
  ].join("\n");
}

export function whatsappLink(text) {
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(text)}`;
}

import { PAYMENT_METHODS } from "../data/payments";
import { STORE } from "../data/store";
import { whatsappUrl } from "./contact";
import { formatPrice } from "./format";

/* Lógica de pagos y mensajes. Los datos comerciales viven en src/data/payments.js. */

export function paymentMethodLabel(id) {
  return (
    PAYMENT_METHODS.find((method) => method.id === id)?.label ||
    PAYMENT_METHODS[0]?.label ||
    "Transferencia bancaria"
  );
}

export function receiptMessage(order) {
  return [
    `Hola ${STORE.name} 👋`,
    `Quiero enviar el comprobante de mi pedido ${order.id}.`,
    `Total: ${formatPrice(order.total)}`,
    `A nombre de: ${order.customer.name}`,
    `Entrega: ${order.delivery.city}, ${order.delivery.department}`,
    "Te adjunto el comprobante de la transferencia.",
  ].join("\n");
}

export function whatsappLink(text) {
  return whatsappUrl(text);
}

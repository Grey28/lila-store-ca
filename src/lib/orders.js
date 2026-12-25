import { KEYS, readJSON, writeJSON } from "./storage";
import { DEFAULT_PAYMENT_METHOD, SHIPPING_FEE } from "../data/payments";

/* Pedidos guardados solo en este navegador (demo). */

export const ORDER_STATUS = {
  pending: "Pendiente de transferencia",
  review: "Comprobante en revisión",
  paid: "Pago confirmado",
  cancelled: "Cancelado",
};

export function orderStatusLabel(status) {
  return ORDER_STATUS[status] || ORDER_STATUS.pending;
}

export function loadOrders() {
  const data = readJSON(KEYS.orders, []);
  return Array.isArray(data)
    ? data.filter((order) => order && typeof order.id === "string")
    : [];
}

export function saveOrders(orders) {
  return writeJSON(KEYS.orders, orders);
}

export function makeOrderId() {
  const now = new Date();
  const stamp = [
    String(now.getFullYear()).slice(-2),
    String(now.getMonth() + 1).padStart(2, "0"),
    String(now.getDate()).padStart(2, "0"),
  ].join("");
  const random = Math.random()
    .toString(36)
    .slice(2, 6)
    .toUpperCase()
    .padEnd(4, "X");
  return `LILA-${stamp}-${random}`;
}

export function findOrder(id) {
  return loadOrders().find((order) => order.id === id) || null;
}

export function createOrder({
  items,
  customer,
  delivery,
  session,
  shippingFee = SHIPPING_FEE,
}) {
  if (!Array.isArray(items) || items.length === 0) return null;

  const cleanItems = items.map((item) => ({
    id: String(item.id),
    name: String(item.name),
    price: Math.round(Number(item.price) || 0),
    qty: Math.max(1, Math.floor(Number(item.qty) || 1)),
  }));
  const subtotal = cleanItems.reduce(
    (sum, item) => sum + item.price * item.qty,
    0
  );
  const fee = Math.max(0, Math.round(Number(shippingFee) || 0));
  const total = subtotal + fee;

  const orders = loadOrders();
  let id = makeOrderId();
  while (orders.some((order) => order.id === id)) id = makeOrderId();

  const order = {
    id,
    createdAt: Date.now(),
    status: "pending",
    paymentMethod: DEFAULT_PAYMENT_METHOD,
    items: cleanItems,
    subtotal,
    shippingFee: fee,
    total,
    customer: {
      name: String(customer?.name || "").trim(),
      email: String(customer?.email || "").trim().toLowerCase(),
      phone: String(customer?.phone || "").trim(),
    },
    delivery: {
      department: String(delivery?.department || "").trim(),
      city: String(delivery?.city || "").trim(),
      address: String(delivery?.address || "").trim(),
      neighborhood: String(delivery?.neighborhood || "").trim(),
      notes: String(delivery?.notes || "").trim().slice(0, 300),
    },
    accountEmail: session?.email || "",
    accountName: session?.name || "",
    receiptSentAt: null,
  };

  return saveOrders([order, ...orders]) ? order : null;
}

export function updateOrder(id, patch) {
  const orders = loadOrders();
  const index = orders.findIndex((order) => order.id === id);
  if (index === -1) return null;
  const next = { ...orders[index], ...patch };
  orders[index] = next;
  return saveOrders(orders) ? next : null;
}

export function markReceiptSent(id) {
  const order = findOrder(id);
  if (!order) return null;
  if (order.status !== "pending") return order;
  return updateOrder(id, { status: "review", receiptSentAt: Date.now() });
}

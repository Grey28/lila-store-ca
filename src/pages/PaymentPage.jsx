import { useEffect, useRef, useState } from "react";
import { Link, Navigate, useParams } from "react-router-dom";
import { CheckoutFooter, CheckoutHeader } from "../components/CheckoutLayout";
import Icon from "../components/Icon";
import { authHref } from "../lib/auth";
import { formatDateTime, formatPrice } from "../lib/format";
import {
  findOrder,
  markReceiptSent,
  orderStatusLabel,
} from "../lib/orders";
import {
  SHIPPING_LABEL,
  TRANSFER_ACCOUNTS,
  TRANSFER_STEPS,
} from "../data/payments";
import { STORE } from "../data/store";
import {
  paymentMethodLabel,
  receiptMessage,
  whatsappLink,
} from "../lib/payments";
import { getSession } from "../lib/session";
import usePageMeta from "../lib/usePageMeta";

async function copyText(value) {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(value);
      return true;
    }
  } catch {
    /* intenta con el método clásico */
  }
  try {
    const area = document.createElement("textarea");
    area.value = value;
    area.setAttribute("readonly", "");
    area.style.position = "fixed";
    area.style.top = "-1000px";
    area.style.opacity = "0";
    document.body.appendChild(area);
    area.select();
    const ok = document.execCommand("copy");
    document.body.removeChild(area);
    return ok;
  } catch {
    return false;
  }
}

export default function PaymentPage() {
  const { orderId = "" } = useParams();
  const session = getSession();
  const [order, setOrder] = useState(() => findOrder(orderId));
  const [copied, setCopied] = useState("");
  const [copyNote, setCopyNote] = useState("");
  const copyTimer = useRef(null);

  usePageMeta(
    `Lila Store CA · Pedido ${orderId || ""}`.trim(),
    "Instrucciones para pagar tu pedido de Lila Store CA por transferencia bancaria y enviar el comprobante."
  );

  useEffect(() => {
    setOrder(findOrder(orderId));
  }, [orderId]);

  useEffect(
    () => () => {
      clearTimeout(copyTimer.current);
    },
    []
  );

  if (!session) {
    return (
      <Navigate to={authHref(`/checkout/pago/${orderId}`)} replace />
    );
  }

  const copy = async (key, value, note) => {
    const ok = await copyText(value);
    if (!ok) {
      setCopyNote("No se pudo copiar automáticamente. Selecciona el texto y cópialo.");
      return;
    }
    setCopied(key);
    setCopyNote(note);
    clearTimeout(copyTimer.current);
    copyTimer.current = setTimeout(() => {
      setCopied("");
      setCopyNote("");
    }, 2400);
  };

  if (!order) {
    return (
      <div className="checkout-page">
        <CheckoutHeader step={3} />
        <main className="checkout-main" id="main">
          <div className="wrap">
            <section className="checkout-empty" aria-labelledby="missingOrderTitle">
              <span className="checkout-empty-ico" aria-hidden="true">
                <Icon name="bag" />
              </span>
              <h1 id="missingOrderTitle">No encontramos este pedido</h1>
              <p>
                Puede que el enlace esté incompleto o que el pedido se haya hecho
                en otro navegador. Vuelve a la tienda para crear uno nuevo.
              </p>
              <Link className="btn-primary checkout-empty-btn" to="/tienda">
                Volver a la tienda <Icon name="right" />
              </Link>
            </section>
          </div>
        </main>
        <CheckoutFooter />
      </div>
    );
  }

  const statusClass =
    order.status === "review" || order.status === "paid"
      ? "order-status order-status--review"
      : "order-status";

  const handleReceiptClick = () => {
    const updated = markReceiptSent(order.id);
    if (updated) setOrder(updated);
  };

  return (
    <div className="checkout-page">
      <CheckoutHeader step={3} />

      <main className="checkout-main" id="main">
        <div className="wrap">
          <div className="checkout-title">
            <p className="eyebrow eyebrow--sm">Pedido {order.id}</p>
            <h1>
              ¡Pedido <span className="checkout-script">recibido</span>!
            </h1>
            <p>
              Ya casi queda listo. Realiza la transferencia por el total y
              envíanos el comprobante para confirmar tu envío.
            </p>
          </div>

          <div className="pay-grid">
            <div className="checkout-col">
              <section className="checkout-card" aria-labelledby="transferTitle">
                <div className="checkout-card-head">
                  <span
                    className="checkout-num checkout-num--check"
                    aria-hidden="true"
                  >
                    <Icon name="check" />
                  </span>
                  <div>
                    <h2 id="transferTitle">Paga por transferencia bancaria</h2>
                    <p>
                      Transfiere el valor exacto de tu pedido a una de estas
                      cuentas.
                    </p>
                  </div>
                </div>

                <div className="pay-amount">
                  <div>
                    <span className="pay-amount-label">Total a transferir</span>
                    <strong className="pay-amount-value">
                      {formatPrice(order.total)}
                    </strong>
                  </div>
                  <button
                    type="button"
                    className="copy-btn"
                    onClick={() =>
                      copy("total", String(order.total), "Valor copiado al portapapeles.")
                    }
                  >
                    <Icon name="copy" />
                    {copied === "total" ? "Copiado" : "Copiar valor"}
                  </button>
                </div>

                <ul className="pay-accounts" aria-label="Cuentas para transferir">
                  {TRANSFER_ACCOUNTS.map((account) => (
                    <li className="pay-account" key={account.id}>
                      <span className="pay-account-icon" aria-hidden="true">
                        <Icon name="bank" />
                      </span>
                      <dl className="pay-account-data">
                        <div>
                          <dt>Banco</dt>
                          <dd>{account.bank}</dd>
                        </div>
                        <div>
                          <dt>Tipo</dt>
                          <dd>{account.type}</dd>
                        </div>
                        <div>
                          <dt>Número</dt>
                          <dd className="pay-account-number">{account.number}</dd>
                        </div>
                        <div>
                          <dt>Titular</dt>
                          <dd>{account.holder}</dd>
                        </div>
                      </dl>
                      <button
                        type="button"
                        className="copy-btn copy-btn--sm"
                        aria-label={`Copiar número de ${account.bank}: ${account.number}`}
                        onClick={() =>
                          copy(
                            account.id,
                            account.number.replace(/\D/g, ""),
                            `Número de ${account.bank} copiado al portapapeles.`
                          )
                        }
                      >
                        <Icon name="copy" />
                        {copied === account.id ? "Copiado" : "Copiar"}
                      </button>
                    </li>
                  ))}
                </ul>

                <p className="pay-copy-status" role="status" aria-live="polite">
                  {copyNote}
                </p>

                <div className="pay-steps">
                  <h3>¿Cómo confirmamos tu pago?</h3>
                  <ol>
                    {TRANSFER_STEPS.map((step) => (
                      <li key={step}>{step}</li>
                    ))}
                  </ol>
                </div>

                <a
                  className="btn-primary pay-wa"
                  href={whatsappLink(receiptMessage(order))}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={handleReceiptClick}
                >
                  <Icon name="wa" />
                  Enviar comprobante por WhatsApp
                </a>
                <p className="checkout-secure">
                  <Icon name="shield" />
                  Envía el comprobante solo a nuestro WhatsApp oficial{" "}
                  {STORE.whatsappDisplay}.
                </p>
              </section>
            </div>

            <aside className="checkout-col checkout-aside">
              <div className="checkout-card checkout-summary">
                <div className="checkout-summary-head">
                  <h2 id="orderSummaryTitle">Tu pedido</h2>
                  <span className={statusClass}>
                    {orderStatusLabel(order.status)}
                  </span>
                </div>

                <p className="order-meta">
                  <span>
                    Pedido <strong>{order.id}</strong>
                  </span>
                  <span>{formatDateTime(order.createdAt)}</span>
                </p>

                <ul className="checkout-items" aria-labelledby="orderSummaryTitle">
                  {order.items.map((item) => (
                    <li className="checkout-item" key={item.id}>
                      <div className="checkout-item-info">
                        <p className="checkout-item-name">{item.name}</p>
                        <p className="checkout-item-meta">
                          {item.qty} × {formatPrice(item.price)}
                        </p>
                      </div>
                      <strong className="checkout-item-total">
                        {formatPrice(item.price * item.qty)}
                      </strong>
                    </li>
                  ))}
                </ul>

                <dl className="checkout-totals">
                  <div>
                    <dt>Subtotal</dt>
                    <dd>{formatPrice(order.subtotal)}</dd>
                  </div>
                  <div>
                    <dt>{SHIPPING_LABEL}</dt>
                    <dd>{formatPrice(order.shippingFee)}</dd>
                  </div>
                  <div className="checkout-total-row">
                    <dt>Total</dt>
                    <dd>{formatPrice(order.total)}</dd>
                  </div>
                </dl>

                <div className="order-info">
                  <h3>Entrega</h3>
                  <p>
                    <strong>{order.customer.name}</strong>
                  </p>
                  <p>
                    {order.delivery.address} · {order.delivery.neighborhood}
                  </p>
                  <p>
                    {order.delivery.city}, {order.delivery.department}
                  </p>
                  {order.delivery.notes && (
                    <p className="order-info-note">
                      Indicaciones: {order.delivery.notes}
                    </p>
                  )}
                  <p>
                    {order.customer.phone} · {order.customer.email}
                  </p>
                </div>

                <div className="order-info">
                  <h3>Método de pago</h3>
                  <p>
                    {paymentMethodLabel(order.paymentMethod)} ·{" "}
                    {orderStatusLabel(order.status)}
                  </p>
                </div>

                <Link className="btn-ghost pay-back" to="/tienda#coleccion">
                  <Icon name="left" />
                  Seguir comprando
                </Link>
              </div>
            </aside>
          </div>
        </div>
      </main>

      <CheckoutFooter />
    </div>
  );
}

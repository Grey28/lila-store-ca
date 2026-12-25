import { useMemo, useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { CheckoutFooter, CheckoutHeader } from "../components/CheckoutLayout";
import Icon from "../components/Icon";
import { COLOMBIA_DEPARTMENTS } from "../data/colombia";
import { authHref, validEmail } from "../lib/auth";
import { cartCount, cartSubtotal, clearCart, loadCart } from "../lib/cart";
import { formatPrice } from "../lib/format";
import { createOrder } from "../lib/orders";
import {
  DEFAULT_PAYMENT_METHOD,
  PAYMENT_METHODS,
  SHIPPING_FEE,
  SHIPPING_LABEL,
} from "../data/payments";
import { getSession, isAdminSession, isGuestSession } from "../lib/session";
import usePageMeta from "../lib/usePageMeta";
import "../styles/checkout.css";

const FIELD_IDS = {
  name: "coName",
  email: "coEmail",
  phone: "coPhone",
  department: "coDepartment",
  city: "coCity",
  address: "coAddress",
  neighborhood: "coNeighborhood",
};

const initialForm = (session) => {
  const realUser =
    session && !isGuestSession(session) && !isAdminSession(session);
  return {
    name: realUser ? session.name : "",
    email: realUser ? session.email : "",
    phone: "",
    department: "",
    city: "",
    address: "",
    neighborhood: "",
    notes: "",
  };
};

function validate(form) {
  const errors = {};
  const name = form.name.trim();
  const email = form.email.trim().toLowerCase();
  const phoneDigits = form.phone
    .replace(/\D/g, "")
    .replace(/^57(?=\d{10}$)/, "");

  if (name.length < 2) {
    errors.name = "Escribe el nombre de quien recibe el pedido.";
  }
  if (!validEmail(email)) {
    errors.email = "Escribe un correo electrónico válido (ej. nombre@correo.com).";
  }
  if (phoneDigits.length !== 10) {
    errors.phone = "Escribe un número de contacto de 10 dígitos (ej. 300 123 4567).";
  }
  if (!COLOMBIA_DEPARTMENTS.includes(form.department)) {
    errors.department = "Selecciona el departamento de entrega.";
  }
  if (form.city.trim().length < 2) {
    errors.city = "Escribe tu ciudad o municipio.";
  }
  if (form.address.trim().length < 5) {
    errors.address = "Escribe tu dirección completa (calle, número y detalles).";
  }
  if (form.neighborhood.trim().length < 2) {
    errors.neighborhood = "Escribe tu barrio o sector.";
  }
  return errors;
}

export default function CheckoutPage() {
  const navigate = useNavigate();
  const session = getSession();

  const [cart, setCart] = useState(loadCart);
  const [form, setForm] = useState(() => initialForm(session));
  const [errors, setErrors] = useState({});
  const [submitError, setSubmitError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const subtotal = useMemo(() => cartSubtotal(cart), [cart]);
  const count = useMemo(() => cartCount(cart), [cart]);
  const total = subtotal + SHIPPING_FEE;

  usePageMeta(
    "Lila Store CA · Finalizar pedido",
    "Completa tus datos de contacto y la dirección de entrega para finalizar tu pedido en Lila Store CA."
  );

  if (!session) {
    return <Navigate to={authHref("/checkout")} replace />;
  }

  const change = (field) => (event) => {
    const { value } = event.target;
    setForm((current) => ({ ...current, [field]: value }));
    if (errors[field]) {
      setErrors((current) => {
        const next = { ...current };
        delete next[field];
        return next;
      });
    }
    if (submitError) setSubmitError("");
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    if (submitting) return;
    if (!cart.length) return;

    const nextErrors = validate(form);
    const keys = Object.keys(nextErrors);
    if (keys.length) {
      setErrors(nextErrors);
      setSubmitError(
        keys.length === 1
          ? "Revisa el campo marcado antes de continuar."
          : "Revisa los campos marcados antes de continuar."
      );
      document.getElementById(FIELD_IDS[keys[0]])?.focus();
      return;
    }

    setSubmitting(true);
    setSubmitError("");

    const order = createOrder({
      items: cart,
      customer: {
        name: form.name.trim(),
        email: form.email.trim().toLowerCase(),
        phone: form.phone.trim(),
      },
      delivery: {
        department: form.department,
        city: form.city.trim(),
        address: form.address.trim(),
        neighborhood: form.neighborhood.trim(),
        notes: form.notes.trim(),
      },
      session,
    });

    if (!order) {
      setSubmitting(false);
      setSubmitError(
        "No pudimos guardar tu pedido en este navegador. Revisa el espacio disponible e inténtalo otra vez."
      );
      return;
    }

    clearCart();
    setCart([]);
    navigate(`/checkout/pago/${order.id}`, { replace: true });
  };

  const fieldProps = (name) => ({
    id: FIELD_IDS[name],
    name,
    value: form[name],
    onChange: change(name),
    "aria-invalid": errors[name] ? "true" : undefined,
    "aria-describedby": errors[name] ? `err-${FIELD_IDS[name]}` : undefined,
    required: true,
  });

  const fieldError = (name) =>
    errors[name] ? (
      <p className="field-error" id={`err-${FIELD_IDS[name]}`}>
        {errors[name]}
      </p>
    ) : null;

  return (
    <div className="checkout-page">
      <CheckoutHeader step={2} />

      <main className="checkout-main" id="main">
        <div className="wrap">
          <div className="checkout-title">
            <p className="eyebrow eyebrow--sm">Ya casi es tuyo ✨</p>
            <h1>
              Finaliza tu <span className="checkout-script">pedido</span>
            </h1>
            <p>
              Completa tus datos y la dirección de entrega. En el siguiente paso
              verás cómo pagar por transferencia bancaria.
            </p>
          </div>

          {cart.length === 0 ? (
            <section className="checkout-empty" aria-labelledby="emptyCartTitle">
              <span className="checkout-empty-ico" aria-hidden="true">
                <Icon name="bag" />
              </span>
              <h2 id="emptyCartTitle">Tu carrito está vacío</h2>
              <p>
                Agrega tus productos favoritos y vuelve aquí para terminar tu
                pedido.
              </p>
              <Link
                className="btn-primary checkout-empty-btn"
                to="/tienda#coleccion"
              >
                Ver la colección <Icon name="right" />
              </Link>
            </section>
          ) : (
            <form className="checkout-grid" onSubmit={handleSubmit} noValidate>
              <div className="checkout-col">
                {submitError && (
                  <p className="checkout-alert" role="alert">
                    {submitError}
                  </p>
                )}

                <section className="checkout-card" aria-labelledby="contactTitle">
                  <div className="checkout-card-head">
                    <span className="checkout-num" aria-hidden="true">
                      1
                    </span>
                    <div>
                      <h2 id="contactTitle">Datos de contacto</h2>
                      <p>Te escribimos solo para coordinar la entrega de tu pedido.</p>
                    </div>
                  </div>

                  <div className="checkout-fields">
                    <div className={`field${errors.name ? " has-error" : ""}`}>
                      <label htmlFor="coName">
                        Nombre completo{" "}
                        <span className="req" aria-hidden="true">
                          *
                        </span>
                      </label>
                      <input
                        {...fieldProps("name")}
                        type="text"
                        autoComplete="name"
                        maxLength={60}
                        placeholder="Ej. Laura Gómez"
                      />
                      {fieldError("name")}
                    </div>

                    <div className="checkout-row">
                      <div className={`field${errors.email ? " has-error" : ""}`}>
                        <label htmlFor="coEmail">
                          Correo electrónico{" "}
                          <span className="req" aria-hidden="true">
                            *
                          </span>
                        </label>
                        <input
                          {...fieldProps("email")}
                          type="email"
                          autoComplete="email"
                          maxLength={80}
                          placeholder="tucorreo@ejemplo.com"
                        />
                        {fieldError("email")}
                      </div>

                      <div className={`field${errors.phone ? " has-error" : ""}`}>
                        <label htmlFor="coPhone">
                          Teléfono / WhatsApp{" "}
                          <span className="req" aria-hidden="true">
                            *
                          </span>
                        </label>
                        <input
                          {...fieldProps("phone")}
                          type="tel"
                          inputMode="tel"
                          autoComplete="tel"
                          maxLength={20}
                          placeholder="Ej. 300 123 4567"
                        />
                        {fieldError("phone")}
                      </div>
                    </div>
                  </div>
                </section>

                <section
                  className="checkout-card"
                  aria-labelledby="deliveryTitle"
                >
                  <div className="checkout-card-head">
                    <span className="checkout-num" aria-hidden="true">
                      2
                    </span>
                    <div>
                      <h2 id="deliveryTitle">Dirección de entrega</h2>
                      <p>Llevamos tu pedido a la puerta de tu casa.</p>
                    </div>
                  </div>

                  <div className="checkout-fields">
                    <div className="checkout-row">
                      <div
                        className={`field${
                          errors.department ? " has-error" : ""
                        }`}
                      >
                        <label htmlFor="coDepartment">
                          Departamento{" "}
                          <span className="req" aria-hidden="true">
                            *
                          </span>
                        </label>
                        <select
                          {...fieldProps("department")}
                          autoComplete="address-level1"
                        >
                          <option value="">Selecciona tu departamento</option>
                          {COLOMBIA_DEPARTMENTS.map((department) => (
                            <option key={department} value={department}>
                              {department}
                            </option>
                          ))}
                        </select>
                        {fieldError("department")}
                      </div>

                      <div className={`field${errors.city ? " has-error" : ""}`}>
                        <label htmlFor="coCity">
                          Ciudad o municipio{" "}
                          <span className="req" aria-hidden="true">
                            *
                          </span>
                        </label>
                        <input
                          {...fieldProps("city")}
                          type="text"
                          autoComplete="address-level2"
                          maxLength={60}
                          placeholder="Ej. Medellín"
                        />
                        {fieldError("city")}
                      </div>
                    </div>

                    <div className={`field${errors.address ? " has-error" : ""}`}>
                      <label htmlFor="coAddress">
                        Dirección{" "}
                        <span className="req" aria-hidden="true">
                          *
                        </span>
                      </label>
                      <input
                        {...fieldProps("address")}
                        type="text"
                        autoComplete="street-address"
                        maxLength={120}
                        placeholder="Ej. Calle 12 # 34-56, apto 201"
                      />
                      {fieldError("address")}
                    </div>

                    <div
                      className={`field${
                        errors.neighborhood ? " has-error" : ""
                      }`}
                    >
                      <label htmlFor="coNeighborhood">
                        Barrio o sector{" "}
                        <span className="req" aria-hidden="true">
                          *
                        </span>
                      </label>
                      <input
                        {...fieldProps("neighborhood")}
                        type="text"
                        autoComplete="address-line2"
                        maxLength={60}
                        placeholder="Ej. El Poblado"
                      />
                      {fieldError("neighborhood")}
                    </div>

                    <div className="field">
                      <label htmlFor="coNotes">
                        Indicaciones para la entrega{" "}
                        <span className="opt">(opcional)</span>
                      </label>
                      <textarea
                        id="coNotes"
                        name="notes"
                        rows={3}
                        maxLength={300}
                        value={form.notes}
                        onChange={change("notes")}
                        placeholder="Torre, apartamento, referencias o indicaciones para quien entrega."
                      />
                    </div>
                  </div>
                </section>

                <section className="checkout-card" aria-labelledby="paymentTitle">
                  <div className="checkout-card-head">
                    <span className="checkout-num" aria-hidden="true">
                      3
                    </span>
                    <div>
                      <h2 id="paymentTitle">Método de pago</h2>
                      <p>Por ahora recibimos pagos únicamente por transferencia bancaria.</p>
                    </div>
                  </div>

                  {PAYMENT_METHODS.map((method) => (
                    <label className="pay-option" key={method.id}>
                      <input
                        type="radio"
                        name="paymentMethod"
                        value={method.id}
                        checked={method.id === DEFAULT_PAYMENT_METHOD}
                        readOnly
                      />
                      <span className="pay-option-body">
                        <span className="pay-option-top">
                          <span className="pay-option-name">{method.label}</span>
                          <span className="pay-option-tag">Disponible</span>
                        </span>
                        <span className="pay-option-desc">{method.description}</span>
                      </span>
                      <Icon name="bank" className="icon pay-option-icon" />
                    </label>
                  ))}

                  <p className="pay-note">
                    <Icon name="shield" />
                    Verificamos tu transferencia antes de despachar el pedido.
                    Al continuar verás los datos de la cuenta y el valor exacto.
                  </p>
                </section>
              </div>

              <aside className="checkout-col checkout-aside">
                <div className="checkout-card checkout-summary">
                  <div className="checkout-summary-head">
                    <h2 id="summaryTitle">Resumen de tu pedido</h2>
                    <span className="checkout-count">
                      {count} {count === 1 ? "artículo" : "artículos"}
                    </span>
                  </div>

                  <ul className="checkout-items" aria-labelledby="summaryTitle">
                    {cart.map((item) => (
                      <li className="checkout-item" key={item.id}>
                        <span className="checkout-thumb" aria-hidden="true">
                          {item.image ? (
                            <img src={item.image} alt="" />
                          ) : (
                            <Icon name="bag" />
                          )}
                          <span className="checkout-qty">{item.qty}</span>
                        </span>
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
                      <dd>{formatPrice(subtotal)}</dd>
                    </div>
                    <div>
                      <dt>{SHIPPING_LABEL}</dt>
                      <dd>{formatPrice(SHIPPING_FEE)}</dd>
                    </div>
                    <div className="checkout-total-row">
                      <dt>Total a pagar</dt>
                      <dd>{formatPrice(total)}</dd>
                    </div>
                  </dl>

                  <button
                    className="btn-primary checkout-submit"
                    type="submit"
                    disabled={submitting}
                  >
                    {submitting ? "Guardando pedido…" : "Continuar al pago"}
                    <Icon name="right" />
                  </button>

                  <p className="checkout-secure">
                    <Icon name="shield" />
                    Pago por transferencia bancaria
                  </p>
                </div>
              </aside>
            </form>
          )}
        </div>
      </main>

      <CheckoutFooter />
    </div>
  );
}

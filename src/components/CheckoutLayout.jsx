import { Link } from "react-router-dom";
import { STORE } from "../data/store";
import Icon from "./Icon";
import Logo from "./Logo";

const STEPS = ["Carrito", "Datos y entrega", "Pago"];

export function CheckoutHeader({ step }) {
  return (
    <header className="checkout-header">
      <div className="wrap checkout-header-in">
        <Link className="checkout-brand" to="/tienda">
          <Logo className="checkout-logo" />
          <span className="checkout-brand-text">
            {STORE.name}
            <small>Compra segura</small>
          </span>
        </Link>

        <Link className="checkout-back" to="/tienda#coleccion">
          <Icon name="left" />
          Seguir comprando
        </Link>
      </div>

      <nav className="checkout-steps-wrap" aria-label="Pasos de la compra">
        <ol className="wrap checkout-steps">
          {STEPS.map((label, index) => {
            const number = index + 1;
            const state =
              number < step ? "done" : number === step ? "current" : "todo";
            return (
              <li
                key={label}
                className={`checkout-step is-${state}`}
                aria-current={state === "current" ? "step" : undefined}
              >
                <span className="checkout-step-dot" aria-hidden="true">
                  {state === "done" ? <Icon name="check" /> : number}
                </span>
                <span className="checkout-step-label">{label}</span>
              </li>
            );
          })}
        </ol>
      </nav>
    </header>
  );
}

export function CheckoutFooter() {
  return (
    <footer className="checkout-footer">
      <div className="wrap checkout-footer-in">
        <p>© 2026 {STORE.name} · Compra segura</p>
        <p>Pago por transferencia bancaria</p>
      </div>
    </footer>
  );
}

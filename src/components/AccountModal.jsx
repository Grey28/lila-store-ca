import { Link } from "react-router-dom";
import Icon from "./Icon";
import { initials, isAdminSession, isGuestSession } from "../lib/session";

export default function AccountModal({ open, session, onClose, onLogout }) {
  if (!session) return null;

  const guest = isGuestSession(session);
  const admin = isAdminSession(session);

  return (
    <div
      className="admin-overlay account-overlay"
      id="accountOverlay"
      hidden={!open}
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div
        className="admin-dialog admin-dialog--sm"
        role="dialog"
        aria-modal="true"
        aria-labelledby="accountTitle"
      >
        <div className="admin-dialog-head">
          <h2 id="accountTitle">Mi cuenta</h2>
          <button
            className="icon-btn"
            type="button"
            data-account-close
            aria-label="Cerrar mi cuenta"
            onClick={onClose}
          >
            <Icon name="close" />
          </button>
        </div>
        <div className="account-body">
          <div className="account-id">
            <span className="avatar avatar--lg" aria-hidden="true">
              {initials(session.name)}
            </span>
            <div className="account-id-text">
              <span className="account-badge" hidden={!admin}>
                Administración
              </span>
              <p className="account-name">
                {guest ? "Modo invitada" : session.name}
              </p>
              <p className="account-email">
                {guest
                  ? "Explorando la tienda sin cuenta"
                  : session.email}
              </p>
            </div>
          </div>

          <div className="account-note">
            <Icon name="shield" />
            <p>
              {guest
                ? "Puedes mirar y agregar productos al carrito. Crea una cuenta cuando quieras guardar tus datos."
                : "Tu sesión se guarda solo en este navegador durante 30 días."}
            </p>
          </div>

          <Link
            className="btn-primary account-login"
            to="/cuenta"
            hidden={!guest}
          >
            <Icon name="right" />
            Crear cuenta o iniciar sesión
          </Link>

          <button className="btn-primary" type="button" onClick={onLogout}>
            <Icon name="logout" />
            {guest ? "Salir del modo invitada" : "Cerrar sesión"}
          </button>
        </div>
      </div>
    </div>
  );
}

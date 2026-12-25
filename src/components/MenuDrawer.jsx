import Icon from "./Icon";
import { STORE } from "../data/store";
import { whatsappUrl } from "../lib/contact";
import { initials } from "../lib/session";

export default function MenuDrawer({ open, session, onClose, onLogout }) {
  return (
    <aside
      className={`drawer drawer--left${open ? " open" : ""}`}
      id="menuDrawer"
      aria-hidden={!open}
      aria-labelledby="menuTitle"
      inert={!open}
    >
      <div className="drawer-head">
        <h2 id="menuTitle" className="wordmark wordmark--dark">
          {STORE.shortName} <small>STORE CA</small>
        </h2>
        <button
          className="icon-btn"
          type="button"
          data-close
          aria-label="Cerrar menú"
          onClick={onClose}
        >
          <Icon name="close" />
        </button>
      </div>

      {session && (
        <div className="menu-user">
          <span className="avatar" aria-hidden="true">
            {initials(session.name)}
          </span>
          <div className="menu-user-info">
            <p className="menu-user-name">{session.name}</p>
            <p className="menu-user-mail">{session.email || "Sin cuenta"}</p>
          </div>
          <button
            className="menu-logout"
            type="button"
            aria-label="Cerrar sesión"
            onClick={onLogout}
          >
            <Icon name="logout" />
          </button>
        </div>
      )}

      <nav className="menu-nav" aria-label="Navegación principal">
        <a href="#coleccion" onClick={onClose}>
          Tienda
        </a>
        <a href="#categorias" onClick={onClose}>
          Categorías
        </a>
        <a href="#coleccion" onClick={onClose}>
          Nueva colección
        </a>
        <a href="#coleccion" onClick={onClose}>
          Ofertas
        </a>
        <a href={whatsappUrl()} target="_blank" rel="noopener">
          Contacto
        </a>
      </nav>

      <div className="menu-foot">
        <p>¿Necesitas ayuda para elegir?</p>
        <a
          className="pill"
          href={whatsappUrl()}
          target="_blank"
          rel="noopener"
        >
          <Icon name="wa" />
          Escríbenos por WhatsApp
        </a>
        <p className="menu-small">{STORE.hours}</p>
      </div>
    </aside>
  );
}

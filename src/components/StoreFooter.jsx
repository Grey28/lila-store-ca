import StoreSocials from "./StoreSocials";
import { STORE } from "../data/store";
import { whatsappUrl } from "../lib/contact";

export default function StoreFooter() {
  return (
    <footer className="site-footer">
      <div className="wrap footer-grid">
        <div className="footer-brand">
          <span className="wordmark">
            {STORE.shortName} <small>STORE CA</small>
          </span>
          <p>{STORE.description}</p>
          <StoreSocials />
        </div>

        <div className="footer-col">
          <h3>Tienda</h3>
          <a href="#coleccion">Nueva colección</a>
          <a href="#categorias">Maquillaje</a>
          <a href="#categorias">Cuidado de la piel</a>
          <a href="#categorias">Brochas y esponjas</a>
        </div>

        <div className="footer-col">
          <h3>Ayuda</h3>
          <a href="#inicio">Envíos y entregas</a>
          <a href="#inicio">Cambios y devoluciones</a>
          <a href="#inicio">Preguntas frecuentes</a>
          <a href={whatsappUrl()} target="_blank" rel="noopener">
            Contáctanos
          </a>
        </div>

        <div className="footer-col">
          <h3>Contacto</h3>
          <a href={whatsappUrl()} target="_blank" rel="noopener">
            {STORE.whatsappDisplay}
          </a>
          <a href={`mailto:${STORE.email}`}>{STORE.email}</a>
          <p>{STORE.hours}</p>
        </div>
      </div>

      <div className="wrap footer-bottom">
        <div className="footer-legal">
          <p>{STORE.legal.copyright}</p>
          <p className="footer-note">{STORE.legal.note}</p>
        </div>
      </div>
    </footer>
  );
}

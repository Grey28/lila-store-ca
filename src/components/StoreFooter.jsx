export default function StoreFooter() {
  return (
    <footer className="site-footer">
      <div className="wrap footer-grid">
        <div className="footer-brand">
          <span className="wordmark">
            Lila <small>STORE CA</small>
          </span>
          <p>
            Maquillaje, cuidado de la piel y detalles que enamoran. Hecho con
            cariño en Colombia.
          </p>
          <div className="social">
            <a href="#" aria-label="Instagram de Lila Store">
              Instagram
            </a>
            <a href="#" aria-label="TikTok de Lila Store">
              TikTok
            </a>
            <a
              href="https://wa.me/573000000000"
              target="_blank"
              rel="noopener"
            >
              WhatsApp
            </a>
          </div>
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
          <a href="https://wa.me/573000000000" target="_blank" rel="noopener">
            Contáctanos
          </a>
        </div>

        <div className="footer-col">
          <h3>Contacto</h3>
          <a href="https://wa.me/573000000000" target="_blank" rel="noopener">
            +57 300 000 0000
          </a>
          <a href="mailto:hola@lilastoreca.com">hola@lilastoreca.com</a>
          <p>Lun a Sáb · 9:00 a 18:00</p>
        </div>
      </div>

      <div className="wrap footer-bottom">
        <div className="footer-legal">
          <p>© 2026 Lila Store CA. Todos los derechos reservados.</p>
          <p className="footer-note">
            Boceto de diseño · Los textos, precios e imágenes son de referencia.
          </p>
        </div>
      </div>
    </footer>
  );
}

import { useEffect } from "react";
import { Link } from "react-router-dom";
import Icon from "../components/Icon";
import Logo from "../components/Logo";
import WaFloat from "../components/WaFloat";
import { authHref } from "../lib/auth";
import usePageMeta from "../lib/usePageMeta";
import "../styles/landing.css";

function LandingFooter() {
  return (
    <footer className="site-footer intro-footer">
      <div className="wrap footer-grid">
        <div className="footer-brand">
          <span className="wordmark">
            Lila <small>STORE CA</small>
          </span>
          <p>
            Maquillaje, cuidado de la piel y detalles que enamoran. Hecho con
            cariño en Colombia.
          </p>
        </div>

        <div className="footer-col">
          <h3>Tienda</h3>
          <Link to={authHref("/tienda")}>Entrar a la tienda</Link>
          <Link to={authHref("/tienda#coleccion")}>Nueva colección</Link>
          <Link to={authHref("/tienda#categorias")}>Categorías</Link>
        </div>

        <div className="footer-col">
          <h3>Contacto</h3>
          <a href="https://wa.me/573000000000" target="_blank" rel="noopener">
            +57 300 000 0000
          </a>
          <a href="mailto:hola@lilastoreca.com">hola@lilastoreca.com</a>
          <p>Lun a Sáb · 9:00 a 18:00</p>
        </div>

        <div className="footer-col">
          <h3>Síguenos</h3>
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

export default function LandingPage() {
  usePageMeta(
    "Lila Store CA · Bienvenida",
    "Lila Store CA es una tienda colombiana de maquillaje, cuidado de la piel y accesorios. Conoce nuestra historia y entra a la tienda."
  );

  useEffect(() => {
    document.body.className = "intro";
    const id = "top";
    document.body.id = id;
    return () => {
      document.body.className = "";
      document.body.removeAttribute("id");
    };
  }, []);

  return (
    <>
      <header className="intro-header">
        <div className="wrap intro-header-in">
          <div className="intro-brand">
            <Logo className="intro-logo" />
            <span className="intro-brand-text">
              Lila Store CA
              <small>Belleza con cariño</small>
            </span>
          </div>

          <nav className="intro-nav" aria-label="Navegación de la portada">
            <a href="#sobre">Sobre nosotras</a>
            <a href="#encuentra">Qué encuentras</a>
          </nav>

          <Link className="intro-btn intro-btn--sm" to={authHref("/tienda")}>
            Entrar a la tienda
            <Icon name="right" />
          </Link>
        </div>
      </header>

      <main id="main">
        <section className="intro-hero" aria-labelledby="bienvenida">
          <div className="intro-blob intro-blob--1" aria-hidden="true" />
          <div className="intro-blob intro-blob--2" aria-hidden="true" />

          <div className="wrap intro-hero-in">
            <div className="intro-copy">
              <p className="intro-kicker">
                <Icon name="sparkle" />
                Bienvenida a tu rincón de belleza
              </p>

              <h1 className="intro-title" id="bienvenida">
                <span className="intro-script">Lila</span>
                <span className="intro-title-sub">Store CA</span>
              </h1>

              <p className="intro-lead">
                Maquillaje, cuidado de la piel y accesorios elegidos con cariño,
                uno por uno. Aquí todo está pensado para que te sientas tú:
                bonita, cómoda y segura.
              </p>

              <div className="intro-actions">
                <Link className="intro-btn" to={authHref("/tienda")}>
                  Entrar a la tienda
                  <Icon name="right" />
                </Link>
                <a className="intro-btn intro-btn--line" href="#sobre">
                  Conócenos
                </a>
              </div>

              <ul className="intro-chips">
                <li>
                  <Icon name="truck" /> Envíos a todo el país
                </li>
                <li>
                  <Icon name="shield" /> Compra segura
                </li>
                <li>
                  <Icon name="wa" /> Atención 1 a 1
                </li>
              </ul>
            </div>

            <div className="intro-visual">
              <div className="intro-halo" aria-hidden="true" />
              <div className="intro-halo intro-halo--inner" aria-hidden="true" />

              <Logo className="intro-logo-big" />

              <span className="intro-float intro-float--top">
                <Icon name="sparkle" />
                Nueva colección
              </span>
            </div>
          </div>

          <a
            className="intro-scroll"
            href="#sobre"
            aria-label="Bajar a la información de la tienda"
          >
            <Icon name="down" />
          </a>
        </section>

        <section className="intro-section intro-section--about" id="sobre">
          <div className="wrap intro-about">
            <div className="intro-about-copy">
              <p className="eyebrow">Sobre Lila Store CA</p>
              <h2 className="intro-h2">
                Belleza que se siente <em>tuya</em>
              </h2>

              <p>
                Lila Store CA nació de una idea sencilla: que encontrar tus
                productos de belleza favoritos sea fácil, bonito y confiable.
                Somos una tienda colombiana que reúne maquillaje, cuidado de la
                piel y accesorios seleccionados uno por uno.
              </p>
              <p>
                Aquí no vendemos por vender. Te contamos qué hace cada producto,
                para quién es y cómo usarlo, para que compres solo lo que de
                verdad vas a disfrutar.
              </p>
              <p>
                Cada pedido sale empacado con cariño, listo para llegar a tu
                puerta y sacarte una sonrisa. Gracias por dejarnos ser parte de
                tu rutina.
              </p>

              <p className="intro-sign">
                Con cariño, <span className="intro-script">Lila</span>
              </p>
            </div>

            <div className="intro-values">
              <article className="intro-value">
                <span className="intro-value-icon">
                  <Icon name="heart" />
                </span>
                <div>
                  <h3>Curaduría con cariño</h3>
                  <p>
                    Probamos y elegimos cada producto. Si no nos enamora, no
                    entra a la tienda.
                  </p>
                </div>
              </article>
              <article className="intro-value">
                <span className="intro-value-icon">
                  <Icon name="sparkle" />
                </span>
                <div>
                  <h3>Precios honestos</h3>
                  <p>
                    Belleza de calidad sin pagar de más. Ofertas reales y sin
                    letra pequeña.
                  </p>
                </div>
              </article>
              <article className="intro-value">
                <span className="intro-value-icon">
                  <Icon name="wa" />
                </span>
                <div>
                  <h3>Compra acompañada</h3>
                  <p>
                    Te asesoramos por WhatsApp para acertar con tu tono, tu piel
                    y tu rutina.
                  </p>
                </div>
              </article>
            </div>
          </div>
        </section>

        <section className="intro-section intro-section--tint" id="encuentra">
          <div className="wrap">
            <div className="section-head">
              <p className="eyebrow">En la tienda</p>
              <h2 className="intro-h2">Lo que vas a encontrar</h2>
            </div>

            <div className="intro-cards">
              <article className="intro-card">
                <span className="intro-card-icon intro-card-icon--lila">
                  <Icon name="heart-filled" />
                </span>
                <h3>Maquillaje</h3>
                <p>
                  Labiales, paletas y gloss con acabados que se ven tan bien como
                  se sienten.
                </p>
                <Link to={authHref("/tienda#categorias")}>
                  Ver maquillaje <Icon name="right" />
                </Link>
              </article>

              <article className="intro-card">
                <span className="intro-card-icon">
                  <Icon name="sparkle" />
                </span>
                <h3>Cuidado de la piel</h3>
                <p>
                  Cremas, sérums y rutinas para consentir tu piel todos los días.
                </p>
                <Link to={authHref("/tienda#categorias")}>
                  Ver skincare <Icon name="right" />
                </Link>
              </article>

              <article className="intro-card">
                <span className="intro-card-icon">
                  <Icon name="bag" />
                </span>
                <h3>Brochas y accesorios</h3>
                <p>
                  Brochas, esponjas y bolsos lila para completar tu look favorito.
                </p>
                <Link to={authHref("/tienda#categorias")}>
                  Ver accesorios <Icon name="right" />
                </Link>
              </article>
            </div>
          </div>
        </section>

        <section className="intro-band">
          <div className="wrap intro-band-in">
            <div>
              <h2>¿Lista para consentirte?</h2>
              <p>
                Entra a la tienda, descubre la nueva colección y compra solo en
                nuestros canales oficiales.
              </p>
            </div>
            <div className="intro-band-actions">
              <a
                className="intro-btn intro-btn--ghostlight"
                href="https://wa.me/573000000000"
                target="_blank"
                rel="noopener"
              >
                <Icon name="wa" />
                WhatsApp
              </a>
            </div>
          </div>
        </section>
      </main>

      <LandingFooter />
      <WaFloat />
    </>
  );
}

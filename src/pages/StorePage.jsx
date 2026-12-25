import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Navigate, useLocation, useNavigate } from "react-router-dom";
import AccountModal from "../components/AccountModal";
import AdminBar from "../components/AdminBar";
import CartDrawer from "../components/CartDrawer";
import Icon from "../components/Icon";
import Logo from "../components/Logo";
import MenuDrawer from "../components/MenuDrawer";
import ProductCard from "../components/ProductCard";
import ProductModal from "../components/ProductModal";
import RawSvg from "../components/RawSvg";
import StoreFooter from "../components/StoreFooter";
import Toast from "../components/Toast";
import WaFloat from "../components/WaFloat";
import { categoryIllustrations, heroArt } from "../data/graphics";
import { STORE } from "../data/store";
import { loadCart, saveCart } from "../lib/cart";
import {
  PRODUCT_TYPES,
  clearCatalog,
  cloneSeed,
  loadCatalog,
  makeProductId,
  saveCatalog,
} from "../lib/catalog";
import { whatsappUrl } from "../lib/contact";
import { normalizeText } from "../lib/format";
import {
  clearSession,
  getSession,
  initials,
  isAdminSession,
  isGuestSession,
} from "../lib/session";
import { clearWelcome, readWelcome } from "../lib/storage";
import usePageMeta from "../lib/usePageMeta";
import "../styles/base.css";

const reduceMotion =
  typeof window !== "undefined" &&
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const slides = [
  {
    title: "¡Compra solo en nuestros canales oficiales!",
    heading: "h1",
    icon: "alert",
  },
  {
    title: "Entregas rápidas y seguras",
    heading: "h2",
    icon: "truck",
  },
  {
    title: "Compra segura, paga a tu ritmo",
    heading: "h2",
    icon: "shield",
  },
];

export default function StorePage() {
  const location = useLocation();
  const navigate = useNavigate();
  const session = getSession();
  const isAdmin = isAdminSession(session);
  const isGuest = isGuestSession(session);

  const [toast, setToast] = useState("");
  const toastTimer = useRef(null);
  const notify = useCallback((message) => {
    setToast(message);
    clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(""), 2600);
  }, []);

  useEffect(
    () => () => {
      clearTimeout(toastTimer.current);
    },
    []
  );

  const [catalog, setCatalog] = useState(loadCatalog);
  const [searchOpen, setSearchOpen] = useState(false);
  const [search, setSearch] = useState("");
  const searchInputRef = useRef(null);
  const [favorites, setFavorites] = useState(() => new Set());

  const [cart, setCart] = useState(loadCart);
  const total = useMemo(
    () => cart.reduce((sum, item) => sum + item.price * item.qty, 0),
    [cart]
  );

  useEffect(() => {
    saveCart(cart);
  }, [cart]);

  const [drawer, setDrawer] = useState(null);
  const drawerFocus = useRef(null);
  const [accountOpen, setAccountOpen] = useState(false);
  const [productOpen, setProductOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const accountBtnRef = useRef(null);

  const [heroIndex, setHeroIndex] = useState(0);
  const trackRef = useRef(null);
  const [stuck, setStuck] = useState(false);

  usePageMeta(
    "Lila Store CA · Maquillaje y cuidado de la piel",
    "Explora la nueva colección de Lila Store CA: maquillaje, cuidado de la piel, brochas y accesorios. Compra en nuestros canales oficiales."
  );

  useEffect(() => {
    document.body.className = isAdmin ? "admin-mode" : "";
    document.body.id = "top";
    return () => {
      document.body.className = "";
      document.body.removeAttribute("id");
    };
  }, [isAdmin]);

  useEffect(() => {
    const onScroll = () => setStuck(window.scrollY > 6);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    let raf;
    const onTrackScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const index = Math.round(track.scrollLeft / track.clientWidth);
        if (index >= 0 && index < slides.length) setHeroIndex(index);
      });
    };
    track.addEventListener("scroll", onTrackScroll, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      track.removeEventListener("scroll", onTrackScroll);
    };
  }, []);

  useEffect(() => {
    const onResize = () => {
      const track = trackRef.current;
      if (track) {
        track.scrollTo({
          left: track.clientWidth * heroIndex,
          behavior: "auto",
        });
      }
    };
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, [heroIndex]);

  useEffect(() => {
    if (!location.hash) return;
    const timer = setTimeout(() => {
      const target = document.querySelector(location.hash);
      if (target) target.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth" });
    }, 70);
    return () => clearTimeout(timer);
  }, [location.hash]);

  useEffect(() => {
    document.body.classList.toggle(
      "no-scroll",
      !!drawer || accountOpen || productOpen
    );
    return () => document.body.classList.remove("no-scroll");
  }, [drawer, accountOpen, productOpen]);

  useEffect(() => {
    if (searchOpen) {
      const timer = setTimeout(() => searchInputRef.current?.focus(), 60);
      return () => clearTimeout(timer);
    }
  }, [searchOpen]);

  useEffect(() => {
    if (!drawer) return;
    const id = setTimeout(() => {
      document
        .querySelector(`#${drawer === "menu" ? "menuDrawer" : "cartDrawer"} [data-close]`)
        ?.focus();
    }, 140);
    return () => clearTimeout(id);
  }, [drawer]);

  useEffect(() => {
    if (!accountOpen) return;
    const timer = setTimeout(() => {
      document.querySelector("#accountOverlay [data-account-close]")?.focus();
    }, 80);
    return () => clearTimeout(timer);
  }, [accountOpen]);

  useEffect(() => {
    const welcome = readWelcome();
    if (!welcome) return;
    const message =
      welcome === "admin"
        ? "Modo administrador activado: ya puedes editar el catálogo ✨"
        : welcome === "guest"
          ? "Estás explorando la tienda como invitada ✨"
          : `¡Hola, ${welcome}! Qué bueno verte ✨`;
    const timer = setTimeout(() => notify(message), 650);
    return () => clearTimeout(timer);
  }, [notify]);

  useEffect(() => {
    const onKey = (event) => {
      if (event.key !== "Escape") return;
      if (productOpen) {
        setProductOpen(false);
        setEditingProduct(null);
        return;
      }
      if (accountOpen) {
        setAccountOpen(false);
        return;
      }
      if (drawer) {
        setDrawer(null);
        return;
      }
      if (searchOpen) {
        setSearchOpen(false);
        setSearch("");
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [productOpen, accountOpen, drawer, searchOpen]);

  const logout = () => {
    clearSession();
    clearWelcome();
    navigate("/cuenta?modo=login", { replace: true });
  };

  const openDrawer = (name) => {
    drawerFocus.current = document.activeElement;
    setDrawer(name);
  };

  const closeDrawer = () => {
    setDrawer(null);
    setTimeout(() => {
      if (drawerFocus.current?.isConnected) drawerFocus.current.focus();
    }, 0);
  };

  const closeAccount = () => {
    setAccountOpen(false);
    setTimeout(() => accountBtnRef.current?.focus(), 0);
  };

  const openAccount = () => {
    if (!session) return;
    setAccountOpen(true);
  };

  const goToSlide = (index) => {
    const next = (index + slides.length) % slides.length;
    setHeroIndex(next);
    trackRef.current?.scrollTo({
      left: trackRef.current.clientWidth * next,
      behavior: reduceMotion ? "auto" : "smooth",
    });
  };

  const addToCart = (product) => {
    setCart((current) => {
      const existing = current.find((item) => item.id === product.id);
      if (existing) {
        return current.map((item) =>
          item.id === product.id ? { ...item, qty: item.qty + 1 } : item
        );
      }
      return [
        ...current,
        {
          id: product.id,
          name: product.name,
          price: product.price,
          image: product.image || "",
          qty: 1,
        },
      ];
    });
    notify(`${product.name} se agregó al carrito`);
  };

  const increaseItem = (product) => {
    setCart((current) =>
      current.map((item) =>
        item.id === product.id ? { ...item, qty: item.qty + 1 } : item
      )
    );
  };

  const decreaseItem = (product) => {
    setCart((current) =>
      current
        .map((item) =>
          item.id === product.id ? { ...item, qty: item.qty - 1 } : item
        )
        .filter((item) => item.qty > 0)
    );
  };

  const removeItem = (product) => {
    setCart((current) => current.filter((item) => item.id !== product.id));
  };

  const checkout = () => {
    if (!cart.length) {
      notify("Tu carrito está vacío. Agrega un producto primero ✨");
      return;
    }
    setDrawer(null);
    navigate("/checkout");
  };

  const toggleFavorite = (product) => {
    const active = favorites.has(product.id);
    setFavorites((current) => {
      const next = new Set(current);
      if (next.has(product.id)) next.delete(product.id);
      else next.add(product.id);
      return next;
    });
    notify(
      active ? "Producto quitado de favoritos" : "Producto añadido a favoritos"
    );
  };

  const quickView = (product) => {
    notify(`Vista rápida de "${product.name}" (boceto)`);
  };

  const commitCatalog = (next, message) => {
    setCatalog(next);
    if (!saveCatalog(next)) {
      notify("No se pudo guardar. Prueba con una imagen más liviana.");
    } else if (message) {
      notify(message);
    }
  };

  const openNewProduct = () => {
    setEditingProduct(null);
    setProductOpen(true);
  };

  const openEditProduct = (product) => {
    setEditingProduct(product);
    setProductOpen(true);
  };

  const closeProduct = () => {
    setProductOpen(false);
    setEditingProduct(null);
  };

  const saveProduct = (data) => {
    if (editingProduct) {
      commitCatalog(
        catalog.map((item) =>
          item.id === editingProduct.id ? { ...item, ...data } : item
        ),
        "Producto actualizado"
      );
    } else {
      commitCatalog(
        [
          ...catalog,
          { id: makeProductId(), ...data, type: PRODUCT_TYPES[0] },
        ],
        "Producto agregado a la tienda"
      );
    }
    closeProduct();
  };

  const deleteProduct = (product) => {
    if (!window.confirm(`¿Eliminar "${product.name}" de la tienda?`)) return;
    commitCatalog(
      catalog.filter((item) => item.id !== product.id),
      "Producto eliminado"
    );
  };

  const resetCatalog = () => {
    if (
      !window.confirm(
        "¿Restaurar el catálogo original? Se perderán los cambios guardados."
      )
    ) {
      return;
    }
    clearCatalog();
    setCatalog(cloneSeed());
    notify("Catálogo original restaurado");
  };

  const query = normalizeText(search.trim());
  const visibleProducts = query
    ? catalog.filter((product) =>
        normalizeText(product.name).includes(query)
      )
    : catalog;
  const noResultsText = catalog.length
    ? "No encontramos productos con esa búsqueda. Prueba con otra palabra ✨"
    : "Todavía no hay productos en la tienda. Agrega el primero desde el modo edición.";

  if (!session) {
    const next = `/tienda${location.search}${location.hash}`;
    return (
      <Navigate
        to={`/cuenta?next=${encodeURIComponent(next)}`}
        replace
      />
    );
  }

  return (
    <>
      <header className={`site-header${stuck ? " is-stuck" : ""}`} id="header">
        <div className="wrap header-in">
          <div className="header-side">
            <button
              className="icon-btn"
              type="button"
              aria-label="Abrir menú"
              aria-controls="menuDrawer"
              aria-expanded={drawer === "menu"}
              onClick={() => openDrawer("menu")}
            >
              <Icon name="menu" />
            </button>
          </div>

          <a className="brand" href="#top">
            <Logo />
          </a>

          <div className="header-actions">
            <button
              ref={accountBtnRef}
              className="icon-btn account-btn"
              type="button"
              aria-label={
                isGuest ? "Modo invitada: opciones de cuenta" : `Mi cuenta: ${session.name}`
              }
              aria-controls="accountOverlay"
              aria-expanded={accountOpen}
              onClick={openAccount}
            >
              <span className="avatar avatar--sm" aria-hidden="true">
                {initials(session.name)}
              </span>
            </button>
            <button
              className="icon-btn"
              type="button"
              aria-label="Buscar productos"
              aria-controls="searchBar"
              aria-expanded={searchOpen}
              onClick={() => setSearchOpen((open) => !open)}
            >
              <Icon name="search" />
            </button>
            <button
              className="icon-btn cart-btn"
              type="button"
              aria-label="Abrir carrito"
              aria-controls="cartDrawer"
              aria-expanded={drawer === "cart"}
              onClick={() => openDrawer("cart")}
            >
              <Icon name="bag" />
              <span
                className="cart-count"
                hidden={cart.reduce((n, item) => n + item.qty, 0) === 0}
              >
                {cart.reduce((n, item) => n + item.qty, 0)}
              </span>
            </button>
          </div>
        </div>

        <div className={`search${searchOpen ? " open" : ""}`} id="searchBar">
          <div className="wrap">
            <label className="sr-only" htmlFor="searchInput">
              Buscar en la tienda
            </label>
            <Icon name="search" />
            <input
              ref={searchInputRef}
              id="searchInput"
              type="search"
              placeholder="Busca labiales, brochas, bolsas…"
              autoComplete="off"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
            <button
              className="icon-btn"
              type="button"
              aria-label="Cerrar buscador"
              onClick={() => {
                setSearchOpen(false);
                setSearch("");
              }}
            >
              <Icon name="close" />
            </button>
          </div>
        </div>
      </header>

      <main id="main">
        <section
          className="hero"
          id="inicio"
          aria-label="Novedades y canales oficiales"
        >
          <div className="hero-track" ref={trackRef}>
            <article className="slide">
              <div className="wrap">
                <div className="slide-head">
                  <svg className="alerta" aria-hidden="true">
                    <use href="#i-alert" />
                  </svg>
                  <h1 className="hero-title">{slides[0].title}</h1>
                </div>

                <div className="hero-card">
                  <div className="hero-media">
                    <RawSvg markup={heroArt} />
                  </div>

                  <div className="hero-copy">
                    <p className="hero-lead">
                      Estos son nuestros sitios autorizados para que{" "}
                      <strong>siempre verifiques</strong> antes de realizar una
                      compra:
                    </p>
                    <div className="official">
                      <div className="official-row">
                        <span className="official-label">Sitio web oficial:</span>
                        <a className="pill" href="#coleccion">
                          <Icon name="globe" />
                          <span>{STORE.website}</span>
                        </a>
                      </div>
                      <div className="official-row">
                        <span className="official-label">
                          Línea de atención WhatsApp:
                        </span>
                        <a
                          className="pill"
                          href={whatsappUrl()}
                          target="_blank"
                          rel="noopener"
                        >
                          <Icon name="wa" />
                          <span>{STORE.whatsappDisplay}</span>
                        </a>
                      </div>
                    </div>
                    <p className="hero-note">
                      Nunca te escribiremos desde números desconocidos ni
                      pediremos pagos por fuera de estos canales.
                    </p>
                  </div>
                </div>
              </div>
            </article>

            <article className="slide">
              <div className="wrap">
                <div className="slide-head">
                  <svg className="alerta alerta--soft" aria-hidden="true">
                    <use href="#i-truck" />
                  </svg>
                  <h2 className="hero-title">{slides[1].title}</h2>
                </div>
                <div className="hero-card">
                  <div className="hero-media">
                    <div className="feature-media">
                      <Icon name="truck" className="icon icon-xl" />
                    </div>
                  </div>
                  <div className="hero-copy">
                    <h3 className="feature-title">Despachamos a todo el país</h3>
                    <p className="hero-lead">
                      Entregas entre <strong>24 y 72 horas hábiles</strong>. Tu
                      pedido viaja protegido y empacado como un regalo: bolsa y
                      lazo de cortesía incluidos.
                    </p>
                    <ul className="ticks">
                      <li>Guía de seguimiento en tiempo real</li>
                      <li>Empaque de regalo sin costo</li>
                      <li>Cambios fáciles hasta 8 días</li>
                    </ul>
                    <a className="pill" href="#coleccion">
                      Ver la colección
                      <Icon name="right" />
                    </a>
                  </div>
                </div>
              </div>
            </article>

            <article className="slide">
              <div className="wrap">
                <div className="slide-head">
                  <svg className="alerta alerta--soft" aria-hidden="true">
                    <use href="#i-shield" />
                  </svg>
                  <h2 className="hero-title">{slides[2].title}</h2>
                </div>
                <div className="hero-card">
                  <div className="hero-media">
                    <div className="feature-media">
                      <Icon name="shield" className="icon icon-xl" />
                    </div>
                  </div>
                  <div className="hero-copy">
                    <h3 className="feature-title">
                      Métodos de pago confiables
                    </h3>
                    <p className="hero-lead">
                      Paga con tarjeta, PSE, Nequi o Bancolombia. También tenemos{" "}
                      <strong>contraentrega</strong> en ciudades principales.
                    </p>
                    <div className="chips">
                      <span className="chip">Visa</span>
                      <span className="chip">Mastercard</span>
                      <span className="chip">Nequi</span>
                      <span className="chip">PSE</span>
                      <span className="chip">Contraentrega</span>
                    </div>
                    <p className="hero-note">
                      Tus datos se procesan con cifrado SSL. No almacenamos
                      información de tu tarjeta.
                    </p>
                  </div>
                </div>
              </div>
            </article>
          </div>

          <div className="hero-controls">
            <button
              className="hero-arrow"
              type="button"
              aria-label="Diapositiva anterior"
              onClick={() => goToSlide(heroIndex - 1)}
            >
              <Icon name="left" />
            </button>
            <div
              className="hero-dots"
              role="group"
              aria-label="Ir a la diapositiva"
            >
              {slides.map((slide, index) => (
                <button
                  key={slide.title}
                  className="dot"
                  type="button"
                  aria-label={`Ir a la diapositiva ${index + 1}`}
                  aria-current={index === heroIndex ? "true" : undefined}
                  onClick={() => goToSlide(index)}
                />
              ))}
            </div>
            <button
              className="hero-arrow"
              type="button"
              aria-label="Diapositiva siguiente"
              onClick={() => goToSlide(heroIndex + 1)}
            >
              <Icon name="right" />
            </button>
          </div>
        </section>

        <section className="section" id="categorias">
          <div className="wrap">
            <div className="section-head">
              <h2 className="eyebrow">Elige una categoría</h2>
            </div>

            <div className="cats">
              {categoryIllustrations.map((category) => (
                <a className="cat" href="#coleccion" key={category.label}>
                  <span className="cat-media">
                    <RawSvg markup={category.svg} />
                  </span>
                  <span className="cat-label">{category.label}</span>
                </a>
              ))}
            </div>
          </div>
        </section>

        <section className="section section--collection" id="coleccion">
          <div className="wrap">
            <div className="section-head">
              <p className="eyebrow eyebrow--sm">¡Nueva colección!</p>
              <h2 className="section-title">
                ¡Descubre lo nuevo de Lila! <span className="sparkle">✨</span>
              </h2>
            </div>

            <div className="products">
              {visibleProducts.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  favorite={favorites.has(product.id)}
                  isAdmin={isAdmin}
                  onAdd={addToCart}
                  onQuickView={quickView}
                  onToggleFavorite={toggleFavorite}
                  onEdit={openEditProduct}
                  onDelete={deleteProduct}
                />
              ))}
            </div>

            <p className="no-results" hidden={visibleProducts.length !== 0}>
              {noResultsText}
            </p>

            <div className="section-cta">
              <a className="btn-ghost" href="#coleccion">
                Ver toda la tienda <Icon name="right" />
              </a>
            </div>
          </div>
        </section>

        <section className="section" aria-label="Beneficios de comprar en Lila Store">
          <div className="wrap">
            <div className="benefits">
              <div className="benefit">
                <span className="benefit-icon">
                  <Icon name="truck" />
                </span>
                <div>
                  <h3>Envíos a todo el país</h3>
                </div>
              </div>
              <div className="benefit">
                <span className="benefit-icon">
                  <Icon name="shield" />
                </span>
                <div>
                  <h3>Compra 100% segura</h3>
                  <p>Pagos cifrados y confiables</p>
                </div>
              </div>
              <div className="benefit">
                <span className="benefit-icon">
                  <Icon name="wa" />
                </span>
                <div>
                  <h3>Atención personalizada</h3>
                  <p>Te asesoramos por WhatsApp</p>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      <StoreFooter />
      <WaFloat />

      {drawer && (
        <div
          className="scrim open"
          onClick={closeDrawer}
          aria-hidden="true"
        />
      )}

      <MenuDrawer
        open={drawer === "menu"}
        session={session}
        onClose={closeDrawer}
        onLogout={logout}
      />

      <CartDrawer
        open={drawer === "cart"}
        cart={cart}
        total={total}
        onIncrease={increaseItem}
        onDecrease={decreaseItem}
        onRemove={removeItem}
        onClose={closeDrawer}
        onCheckout={checkout}
      />

      <Toast message={toast} />

      <AdminBar
        visible={isAdmin}
        count={catalog.length}
        onAdd={openNewProduct}
        onReset={resetCatalog}
        onLogout={logout}
      />

      <ProductModal
        open={productOpen}
        product={editingProduct}
        onClose={closeProduct}
        onSave={saveProduct}
        notify={notify}
      />

      <AccountModal
        open={accountOpen}
        session={session}
        onClose={closeAccount}
        onLogout={logout}
      />
    </>
  );
}

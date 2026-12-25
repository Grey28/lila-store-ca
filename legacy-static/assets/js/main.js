/* =========================================================
   LILA STORE CA — Interacciones del boceto
   ========================================================= */
(() => {
  "use strict";

  const $ = (sel, ctx = document) => ctx.querySelector(sel);
  const $$ = (sel, ctx = document) => Array.from(ctx.querySelectorAll(sel));
  const fmt = (n) => "$" + Math.round(n).toLocaleString("es-CO");
  const normalize = (str) =>
    str.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const smooth = reduceMotion ? "auto" : "smooth";

  /* Quita el parámetro anti-caché con el que se entra desde la cuenta. */
  try {
    const url = new URL(location.href);
    if (url.searchParams.get("v") === "20261213-8") {
      url.searchParams.delete("v");
      history.replaceState(null, "", url.pathname + (url.search || "") + url.hash);
    }
  } catch {
    /* sin History API */
  }

  /* ---------- Header sticky ---------- */
  const header = $("#header");
  const onScroll = () => header.classList.toggle("is-stuck", window.scrollY > 6);
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* ---------- Toast ---------- */
  const toastEl = $("#toast");
  let toastTimer;
  function toast(message) {
    toastEl.textContent = message;
    toastEl.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove("show"), 2600);
  }

  /* ---------- Sesión de usuario ---------- */
  const userSession = window.LilaSession ? LilaSession.get() : null;
  const isAdmin = !!(userSession && userSession.admin === true);
  const isGuest = !!(userSession && userSession.guest === true && !userSession.email);
  const accountBtn = $("#accountBtn");
  const accountOverlay = $("#accountOverlay");
  const headerAvatar = $("#headerAvatar");
  const accountAvatar = $("#accountAvatar");
  const accountBadge = $("#accountBadge");
  const accountName = $("#accountName");
  const accountEmail = $("#accountEmail");
  const accountNote = $("#accountNote");
  const accountLogin = $("#accountLogin");
  const accountLogoutText = $("#accountLogoutText");
  const menuUser = $("#menuUser");
  const menuAvatar = $("#menuAvatar");
  const menuUserName = $("#menuUserName");
  const menuUserEmail = $("#menuUserEmail");

  function paintAccount() {
    if (!userSession) {
      if (accountBtn) accountBtn.hidden = true;
      if (menuUser) menuUser.hidden = true;
      return;
    }

    const initial = window.LilaSession ? LilaSession.initials(userSession.name) : "?";
    if (headerAvatar) headerAvatar.textContent = initial;
    if (accountAvatar) accountAvatar.textContent = initial;
    if (menuAvatar) menuAvatar.textContent = initial;

    if (isGuest) {
      if (accountBadge) accountBadge.hidden = true;
      if (accountName) accountName.textContent = "Modo invitada";
      if (accountEmail) accountEmail.textContent = "Explorando la tienda sin cuenta";
      if (accountNote) {
        accountNote.textContent = "Puedes mirar y agregar productos al carrito. Crea una cuenta cuando quieras guardar tus datos.";
      }
      if (accountLogin) accountLogin.hidden = false;
      if (accountLogoutText) accountLogoutText.textContent = "Salir del modo invitada";
      if (menuUserName) menuUserName.textContent = "Modo invitada";
      if (menuUserEmail) menuUserEmail.textContent = "Sin cuenta";
      if (menuUser) menuUser.hidden = false;
      if (accountBtn) accountBtn.setAttribute("aria-label", "Modo invitada: opciones de cuenta");
      return;
    }

    if (accountBadge) accountBadge.hidden = !isAdmin;
    if (accountName) accountName.textContent = userSession.name;
    if (accountEmail) accountEmail.textContent = userSession.email;
    if (accountNote) {
      accountNote.textContent = "Tu sesión se guarda solo en este navegador durante 30 días.";
    }
    if (accountLogin) accountLogin.hidden = true;
    if (accountLogoutText) accountLogoutText.textContent = "Cerrar sesión";
    if (menuUserName) menuUserName.textContent = userSession.name;
    if (menuUserEmail) menuUserEmail.textContent = userSession.email;
    if (menuUser) menuUser.hidden = false;
    if (accountBtn) accountBtn.setAttribute("aria-label", `Mi cuenta: ${userSession.name}`);
  }

  function logout() {
    if (window.LilaSession) LilaSession.clear();
    try {
      sessionStorage.removeItem("lila.welcome");
    } catch {
      /* sin sessionStorage */
    }
    location.replace("cuenta.html?modo=login");
  }

  /* ---------- Catálogo de productos (datos + persistencia) ---------- */
  const STORAGE_KEY = "lila.products.v1";
  const grid = $("#products");
  const adminCount = $("#adminCount");
  const esc = (value) =>
    String(value).replace(/[&<>"']/g, (ch) => ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;",
    })[ch]);

  // El HTML original funciona como semilla y como catálogo de ilustraciones.
  const illusMap = {};
  const seed = $$(".product", grid).map((card, index) => {
    const type = card.dataset.type || "bag-soft";
    const illus = card.querySelector(".illus");
    if (illus && !illusMap[type]) illusMap[type] = illus.outerHTML;
    return {
      id: card.dataset.id || `seed-${index + 1}`,
      name: card.dataset.name || "Producto",
      ref: card.dataset.ref || "SIN-REF",
      price: Number(card.dataset.price) || 0,
      badge: card.querySelector(".badge")?.textContent.trim() || "",
      type,
    };
  });

  const cloneSeed = () => seed.map((product) => ({ ...product }));
  const uid = () =>
    window.crypto?.randomUUID
      ? `p-${crypto.randomUUID()}`
      : `p-${Date.now()}-${Math.random().toString(16).slice(2)}`;

  function sanitizeProduct(raw, index) {
    if (!raw || typeof raw.name !== "string" || !raw.name.trim()) return null;
    const price = Number(raw.price);
    const type = illusMap[raw.type] ? raw.type : Object.keys(illusMap)[0] || "bag-soft";
    const image =
      typeof raw.image === "string" &&
      raw.image.startsWith("data:image/") &&
      raw.image.length < 3_000_000
        ? raw.image
        : "";
    return {
      id: String(raw.id || `p-${index}-${Date.now()}`),
      name: raw.name.trim().slice(0, 80),
      ref: String(raw.ref || "SIN-REF").trim().slice(0, 30),
      price: Number.isFinite(price) ? Math.max(0, Math.round(price)) : 0,
      badge: ["Nuevo", "Top"].includes(raw.badge) ? raw.badge : "",
      type,
      image,
    };
  }

  function loadCatalog() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw === null) return cloneSeed();
      const data = JSON.parse(raw);
      if (!Array.isArray(data)) return cloneSeed();
      return data.map(sanitizeProduct).filter(Boolean);
    } catch {
      return cloneSeed();
    }
  }

  let catalog = loadCatalog();

  function productCard(product) {
    const name = esc(product.name);
    const badge = product.badge
      ? `<span class="badge${product.badge === "Top" ? " badge--top" : ""}">${esc(product.badge)}</span>`
      : "";
    const illo =
      illusMap[product.type] ||
      illusMap[Object.keys(illusMap)[0]] ||
      "";
    const media = product.image
      ? `<img class="product-img" src="${esc(product.image)}" alt="${name}" loading="lazy" decoding="async" />`
      : illo;
    return `
      <article class="product" data-id="${esc(product.id)}" data-name="${name}" data-price="${product.price}" data-type="${esc(product.type)}">
        <div class="product-media">
          ${badge}
          <button class="heart" aria-label="Añadir ${name} a favoritos" aria-pressed="false">
            <svg class="icon" aria-hidden="true"><use href="#i-heart"/></svg>
          </button>
          ${media}
          <button class="quick" data-quick>Vista rápida <svg class="icon" aria-hidden="true"><use href="#i-eye"/></svg></button>
        </div>
        <div class="product-info">
          <h3>${name}</h3>
          <p class="price">${fmt(product.price)}</p>
          <button class="btn-add" data-add>Agregar <svg class="icon" aria-hidden="true"><use href="#i-bag"/></svg></button>
          <div class="admin-tools">
            <button type="button" class="admin-edit" data-edit="${esc(product.id)}">Editar</button>
            <button type="button" class="admin-del" data-del="${esc(product.id)}">Eliminar</button>
          </div>
        </div>
      </article>`;
  }

  function updateAdminCount() {
    if (adminCount) {
      adminCount.textContent = `${catalog.length} ${catalog.length === 1 ? "producto" : "productos"}`;
    }
  }

  function renderCatalog() {
    grid.innerHTML = catalog.map(productCard).join("");
    filterProducts(searchInput.value);
    updateAdminCount();
  }

  function persistCatalog() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(catalog));
    } catch {
      toast("No se pudo guardar. Prueba con una imagen más liviana.");
    }
  }

  /* ---------- Carrusel del hero ---------- */
  const track = $("#heroTrack");
  const slides = $$(".slide", track);
  const dotsBox = $("#heroDots");
  let heroIndex = 0;

  const dots = slides.map((_, i) => {
    const dot = document.createElement("button");
    dot.className = "dot";
    dot.type = "button";
    dot.setAttribute("aria-label", `Ir a la diapositiva ${i + 1}`);
    dot.addEventListener("click", () => goTo(i));
    dotsBox.appendChild(dot);
    return dot;
  });

  function paintDots(index) {
    dots.forEach((dot, i) => {
      if (i === index) dot.setAttribute("aria-current", "true");
      else dot.removeAttribute("aria-current");
    });
  }

  function goTo(index) {
    heroIndex = (index + slides.length) % slides.length;
    track.scrollTo({ left: track.clientWidth * heroIndex, behavior: smooth });
    paintDots(heroIndex);
  }

  let scrollRaf;
  track.addEventListener(
    "scroll",
    () => {
      cancelAnimationFrame(scrollRaf);
      scrollRaf = requestAnimationFrame(() => {
        const index = Math.round(track.scrollLeft / track.clientWidth);
        if (index !== heroIndex && index >= 0 && index < slides.length) {
          heroIndex = index;
          paintDots(index);
        }
      });
    },
    { passive: true }
  );

  $("#heroPrev").addEventListener("click", () => goTo(heroIndex - 1));
  $("#heroNext").addEventListener("click", () => goTo(heroIndex + 1));

  window.addEventListener("resize", () => {
    track.scrollTo({ left: track.clientWidth * heroIndex, behavior: "auto" });
  });

  paintDots(0);

  /* ---------- Carrito ---------- */
  const cart = [];
  const cartBtn = $("#cartBtn");
  const cartCount = $("#cartCount");
  const cartItems = $("#cartItems");
  const cartTotalEl = $("#cartTotal");

  function total() {
    return cart.reduce((sum, item) => sum + item.price * item.qty, 0);
  }

  function renderCart() {
    const count = cart.reduce((n, item) => n + item.qty, 0);
    const sum = total();

    cartCount.textContent = count;
    cartCount.hidden = count === 0;
    cartTotalEl.textContent = fmt(sum);

    if (!cart.length) {
      cartItems.innerHTML = `
        <div class="cart-empty">
          <span class="cart-empty-ico"><svg class="icon" aria-hidden="true"><use href="#i-bag"/></svg></span>
          <p>Tu carrito está vacío</p>
          <span>Agrega tus favoritos y vuelve aquí ✨</span>
        </div>`;
    } else {
      cartItems.innerHTML = cart
        .map((item) => {
          const name = esc(item.name);
          const thumb = item.image
            ? `<img src="${esc(item.image)}" alt="" />`
            : `<svg class="icon" aria-hidden="true"><use href="#i-bag"/></svg>`;
          return `
        <div class="cart-item">
          <div class="cart-thumb">${thumb}</div>
          <div class="cart-info">
            <p class="cart-name">${name}</p>
            <div class="cart-row">
              <div class="qty">
                <button type="button" data-dec="${esc(item.id)}" aria-label="Quitar una unidad de ${name}">−</button>
                <span>${item.qty}</span>
                <button type="button" data-inc="${esc(item.id)}" aria-label="Añadir una unidad de ${name}">+</button>
              </div>
              <strong class="cart-price">${fmt(item.price * item.qty)}</strong>
            </div>
          </div>
          <button type="button" class="cart-del" data-remove="${esc(item.id)}" aria-label="Eliminar ${name} del carrito">
            <svg class="icon" aria-hidden="true"><use href="#i-trash"/></svg>
          </button>
        </div>`;
        })
        .join("");
    }
  }

  function addToCart(product) {
    const id = product.dataset.id;
    const existing = cart.find((item) => item.id === id);
    if (existing) existing.qty += 1;
    else {
      const data = catalog.find((item) => item.id === id);
      cart.push({
        id,
        name: product.dataset.name,
        price: Number(product.dataset.price),
        image: data?.image || "",
        qty: 1,
      });
    }
    renderCart();
    toast(`${product.dataset.name} se agregó al carrito`);
  }

  cartItems.addEventListener("click", (event) => {
    const inc = event.target.closest("[data-inc]");
    const dec = event.target.closest("[data-dec]");
    const del = event.target.closest("[data-remove]");

    if (inc) {
      const item = cart.find((i) => i.id === inc.dataset.inc);
      if (item) item.qty += 1;
    }
    if (dec) {
      const item = cart.find((i) => i.id === dec.dataset.dec);
      if (item) {
        item.qty -= 1;
        if (item.qty <= 0) cart.splice(cart.indexOf(item), 1);
      }
    }
    if (del) {
      const index = cart.findIndex((i) => i.id === del.dataset.remove);
      if (index > -1) cart.splice(index, 1);
    }
    if (inc || dec || del) renderCart();
  });

  $("#checkoutBtn").addEventListener("click", () => {
    if (!cart.length) {
      toast("Tu carrito está vacío. Agrega un producto primero ✨");
      return;
    }
    toast("Boceto: aquí se abriría el checkout seguro.");
  });

  /* ---------- Drawers ---------- */
  const scrim = $("#scrim");
  const menuDrawer = $("#menuDrawer");
  const cartDrawer = $("#cartDrawer");
  let openDrawerEl = null;
  let lastFocus = null;
  let scrimTimer;

  function openDrawer(drawer, trigger) {
    if (openDrawerEl === drawer) return;
    lastFocus = trigger || document.activeElement;

    if (openDrawerEl) {
      openDrawerEl.classList.remove("open");
      openDrawerEl.setAttribute("aria-hidden", "true");
      openDrawerEl.setAttribute("inert", "");
    }

    openDrawerEl = drawer;
    drawer.removeAttribute("inert");
    drawer.setAttribute("aria-hidden", "false");
    drawer.classList.add("open");

    clearTimeout(scrimTimer);
    scrim.hidden = false;
    requestAnimationFrame(() => scrim.classList.add("open"));

    document.body.classList.add("no-scroll");
    trigger?.setAttribute("aria-expanded", "true");

    const closeBtn = drawer.querySelector("[data-close]");
    if (closeBtn) setTimeout(() => closeBtn.focus(), 140);
  }

  function closeDrawers() {
    if (!openDrawerEl) return;
    const drawer = openDrawerEl;
    openDrawerEl = null;

    drawer.classList.remove("open");
    drawer.setAttribute("aria-hidden", "true");
    drawer.setAttribute("inert", "");

    scrim.classList.remove("open");
    document.body.classList.remove("no-scroll");
    menuBtn.setAttribute("aria-expanded", "false");
    cartBtn.setAttribute("aria-expanded", "false");

    scrimTimer = setTimeout(() => {
      if (!openDrawerEl) scrim.hidden = true;
    }, 320);

    if (lastFocus && lastFocus.isConnected) lastFocus.focus();
  }

  const menuBtn = $("#menuBtn");
  menuBtn.addEventListener("click", () => openDrawer(menuDrawer, menuBtn));
  cartBtn.addEventListener("click", () => openDrawer(cartDrawer, cartBtn));
  scrim.addEventListener("click", closeDrawers);

  document.addEventListener("click", (event) => {
    if (event.target.closest("[data-close]")) closeDrawers();
  });

  /* ---------- Buscador ---------- */
  const searchBtn = $("#searchBtn");
  const searchBar = $("#searchBar");
  const searchInput = $("#searchInput");
  const noResults = $("#noResults");

  function setSearch(open) {
    searchBar.classList.toggle("open", open);
    searchBtn.setAttribute("aria-expanded", String(open));
    if (open) {
      setTimeout(() => searchInput.focus(), 60);
    } else {
      searchInput.value = "";
      filterProducts("");
    }
  }

  searchBtn.addEventListener("click", () => setSearch(!searchBar.classList.contains("open")));
  $("#searchClose").addEventListener("click", () => setSearch(false));

  function filterProducts(query) {
    const q = normalize(query.trim());
    const cards = $$(".product", grid);
    let visible = 0;
    cards.forEach((product) => {
      const haystack = normalize(product.dataset.name);
      const match = !q || haystack.includes(q);
      product.hidden = !match;
      if (match) visible += 1;
    });
    noResults.textContent = catalog.length
      ? "No encontramos productos con esa búsqueda. Prueba con otra palabra ✨"
      : "Todavía no hay productos en la tienda. Agrega el primero desde el modo edición.";
    noResults.hidden = visible !== 0;
  }

  searchInput.addEventListener("input", () => filterProducts(searchInput.value));

  /* ---------- Acciones de producto ---------- */
  document.addEventListener("click", (event) => {
    const addBtn = event.target.closest("[data-add]");
    if (addBtn) {
      addToCart(addBtn.closest(".product"));
      return;
    }

    const quick = event.target.closest("[data-quick]");
    if (quick) {
      const product = quick.closest(".product");
      toast(`Vista rápida de "${product.dataset.name}" (boceto)`);
      return;
    }

    const heart = event.target.closest(".heart");
    if (heart) {
      const active = heart.getAttribute("aria-pressed") === "true";
      heart.setAttribute("aria-pressed", String(!active));
      toast(active ? "Producto quitado de favoritos" : "Producto añadido a favoritos");
    }
  });

  /* ---------- Modo edición (administrador) ---------- */
  // Solo las cuentas que iniciaron sesión con las credenciales de
  // administración (ver assets/js/auth.js) entran con este modo activo.
  const adminBar = $("#adminBar");
  const productOverlay = $("#adminOverlay");
  const productForm = $("#adminForm");
  const adminTitle = $("#adminTitle");
  const fName = $("#fName");
  const fRef = $("#fRef");
  const fPrice = $("#fPrice");
  const fBadge = $("#fBadge");
  const fImage = $("#fImage");
  const fImageClear = $("#fImageClear");
  const fPreview = $("#fPreview");

  let modalLastFocus = null;
  let editingId = null;
  let editingImage = "";

  function renderImagePreview() {
    fPreview.innerHTML = editingImage
      ? `<img class="admin-preview-img" src="${editingImage}" alt="" />`
      : `<span class="admin-preview-empty">Sin imagen</span>`;
    fImageClear.hidden = !editingImage;
  }

  function readFile(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result || ""));
      reader.onerror = () => reject(reader.error);
      reader.readAsDataURL(file);
    });
  }

  /* Ajusta la foto para que quepa bien en la tarjeta y pese poco. */
  async function prepareImage(file) {
    if (!file.type.startsWith("image/")) throw new Error("tipo");
    const raw = await readFile(file);
    const image = await new Promise((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error("imagen"));
      el.src = raw;
    });
    const max = 900;
    const scale = Math.min(1, max / Math.max(image.width, image.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(image.width * scale));
    canvas.height = Math.max(1, Math.round(image.height * scale));
    const ctx = canvas.getContext("2d");
    if (!ctx) return raw;
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(image, 0, 0, canvas.width, canvas.height);
    const webp = canvas.toDataURL("image/webp", 0.82);
    return webp.startsWith("data:image/webp") ? webp : canvas.toDataURL("image/jpeg", 0.85);
  }

  fImage.addEventListener("change", async () => {
    const file = fImage.files && fImage.files[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      toast("Selecciona un archivo de imagen.");
      fImage.value = "";
      return;
    }
    if (file.size > 12 * 1024 * 1024) {
      toast("La imagen es muy pesada. Usa una de menos de 12 MB.");
      fImage.value = "";
      return;
    }
    try {
      editingImage = await prepareImage(file);
      renderImagePreview();
      toast("Imagen lista para guardar");
    } catch {
      toast("No se pudo leer esa imagen. Prueba con otra.");
      fImage.value = "";
    }
  });

  fImageClear.addEventListener("click", () => {
    editingImage = "";
    fImage.value = "";
    renderImagePreview();
  });

  function openModal(overlay, focusTarget) {
    modalLastFocus = document.activeElement;
    overlay.hidden = false;
    document.body.classList.add("no-scroll");
    if (focusTarget) setTimeout(() => focusTarget.focus(), 80);
  }

  function closeModals() {
    const wasOpen = !productOverlay.hidden || !accountOverlay.hidden;
    productOverlay.hidden = true;
    accountOverlay.hidden = true;
    if (accountBtn) accountBtn.setAttribute("aria-expanded", "false");
    if (wasOpen && !openDrawerEl) document.body.classList.remove("no-scroll");
    if (wasOpen && modalLastFocus && modalLastFocus.isConnected) modalLastFocus.focus();
    modalLastFocus = null;
  }

  [productOverlay, accountOverlay].forEach((overlay) => {
    overlay.addEventListener("click", (event) => {
      if (event.target === overlay) closeModals();
    });
  });

  $$("[data-admin-close], [data-account-close]").forEach((button) => {
    button.addEventListener("click", closeModals);
  });

  accountBtn.addEventListener("click", () => {
    if (!userSession) {
      location.replace("cuenta.html?modo=login");
      return;
    }
    openModal(accountOverlay, accountOverlay.querySelector("[data-account-close]"));
    accountBtn.setAttribute("aria-expanded", "true");
  });

  $("#accountLogout").addEventListener("click", logout);
  $("#menuLogout").addEventListener("click", logout);

  function setAdminMode(enabled) {
    document.body.classList.toggle("admin-mode", enabled);
    adminBar.hidden = !enabled;
    updateAdminCount();
  }

  function openProductForm(product = null) {
    editingId = product ? product.id : null;
    adminTitle.textContent = product ? "Editar producto" : "Nuevo producto";
    fName.value = product ? product.name : "";
    fRef.value = product ? product.ref : "";
    fPrice.value = product ? product.price : "";
    fBadge.value = product ? product.badge : "";
    editingImage = product?.image || "";
    fImage.value = "";
    renderImagePreview();
    openModal(productOverlay, fName);
  }

  $("#adminAdd").addEventListener("click", () => openProductForm());
  $("#adminCancel").addEventListener("click", closeModals);

  productForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const name = fName.value.trim();
    const price = Number(fPrice.value);
    if (!name || !Number.isFinite(price) || price < 0) return;

    const data = {
      name,
      ref: fRef.value.trim() || "SIN-REF",
      price: Math.round(price),
      badge: fBadge.value,
      image: editingImage,
    };

    if (editingId) {
      const target = catalog.find((item) => item.id === editingId);
      if (target) {
        data.type = target.type;
        Object.assign(target, data);
      }
      toast("Producto actualizado");
    } else {
      catalog.push({ id: uid(), ...data, type: Object.keys(illusMap)[0] || "bag-soft" });
      toast("Producto agregado a la tienda");
    }

    persistCatalog();
    renderCatalog();
    closeModals();
  });

  document.addEventListener("click", (event) => {
    const editBtn = event.target.closest("[data-edit]");
    if (editBtn) {
      const product = catalog.find((item) => item.id === editBtn.dataset.edit);
      if (product) openProductForm(product);
      return;
    }

    const delBtn = event.target.closest("[data-del]");
    if (delBtn) {
      const product = catalog.find((item) => item.id === delBtn.dataset.del);
      if (!product) return;
      if (!confirm(`¿Eliminar "${product.name}" de la tienda?`)) return;
      catalog = catalog.filter((item) => item.id !== product.id);
      persistCatalog();
      renderCatalog();
      toast("Producto eliminado");
    }
  });

  $("#adminReset").addEventListener("click", () => {
    if (!confirm("¿Restaurar el catálogo original? Se perderán los cambios guardados.")) return;
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {}
    catalog = cloneSeed();
    renderCatalog();
    toast("Catálogo original restaurado");
  });

  $("#adminLogout").addEventListener("click", logout);

  if (isAdmin) setAdminMode(true);

  /* ---------- Teclado ---------- */
  document.addEventListener("keydown", (event) => {
    if (event.key !== "Escape") return;
    if (!productOverlay.hidden || !accountOverlay.hidden) {
      closeModals();
      return;
    }
    closeDrawers();
    if (searchBar.classList.contains("open")) setSearch(false);
  });

  paintAccount();

  if (userSession) {
    let welcome = null;
    try {
      welcome = sessionStorage.getItem("lila.welcome");
      if (welcome) sessionStorage.removeItem("lila.welcome");
    } catch {
      /* sin sessionStorage */
    }
    if (welcome === "admin") {
      setTimeout(() => toast("Modo administrador activado: ya puedes editar el catálogo ✨"), 650);
    } else if (welcome === "guest") {
      setTimeout(() => toast("Estás explorando la tienda como invitada ✨"), 650);
    } else if (welcome) {
      setTimeout(() => toast(`¡Hola, ${welcome}! Qué bueno verte ✨`), 650);
    }
  }

  renderCatalog();
  renderCart();
})();

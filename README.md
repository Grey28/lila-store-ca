# Lila Store CA — Tienda online (React + Vite)

Tienda responsive inspirada en la referencia de **Trendy** y adaptada a la
identidad de **Lila Store CA**: logo circular, paleta lila y estilo fresco de
tienda de maquillaje. La web está construida con **React 19** y **Vite**, y
conserva el diseño y las funciones de la versión estática original.

La versión estática anterior quedó guardada, intacta, en `legacy-static/` como
respaldo. La app activa es la de React.

## ⚠️ Si la web no carga (`ERR_CONNECTION_REFUSED`) — comando fijado

Ejecuta esto en PowerShell dentro de `C:\Users\Asus\VScode\Lila` (o haz doble
clic en `iniciar.cmd`):

```powershell
.\iniciar.cmd
```

Vuelve a levantar en segundo plano el servidor de desarrollo
(**http://localhost:5173/**) y la versión compilada (**http://127.0.0.1:4173/**),
y comprueba que ambos respondan `OK`. Es seguro ejecutarlo varias veces: si ya
están activos, no duplica nada. El archivo `iniciar.cmd` se salta la política de
ejecución de PowerShell, así que funciona aunque los scripts `.ps1` estén
bloqueados.

## Verlo en tu computador

Necesitas **Node.js 20 o superior** (probado con Node 26).

```powershell
npm install
npm run dev
```

Abre **http://localhost:5173/**. Vite recarga los cambios automáticamente.

Para revisar la versión compilada, igual que se publicaría:

```powershell
npm run build
python serve.py
```

Abre **http://127.0.0.1:4173/**. `serve.py` sirve la carpeta `dist/` sin caché y
redirige las rutas del router (`/cuenta`, `/tienda`, …) a `index.html`.

> `npm run preview` también sirve la compilación, en el puerto 4173 por defecto.

## Rutas

| Ruta | Pantalla |
| --- | --- |
| `/` | Portada de bienvenida con la historia de la tienda. |
| `/cuenta` | Registro e inicio de sesión; también acceso como invitada. |
| `/tienda` | Catálogo, carrito, buscador, favoritos y modo administrador. |
| `/checkout` | Datos de contacto, dirección de entrega y método de pago. |
| `/checkout/pago/:pedido` | Instrucciones para pagar por transferencia y enviar el comprobante. |

El recorrido normal es **portada → crear cuenta / iniciar sesión → tienda**, con
la opción de **entrar como invitada** sin registro. Si alguien abre `/tienda` sin
sesión, se le redirige a `/cuenta` y, después de entrar, vuelve automáticamente a
la sección que quería ver (`/cuenta?next=/tienda#categorias`, por ejemplo). Lo
mismo ocurre con `/checkout`: sin sesión redirige a `/cuenta?next=/checkout` y
regresa al checkout después de iniciar sesión.

## Checkout y pago por transferencia

1. En la tienda, agrega productos al carrito y pulsa **Finalizar compra**.
2. En `/checkout` completa **datos de contacto** (nombre, correo y teléfono),
   **dirección de entrega** (departamento, ciudad, dirección, barrio e
   indicaciones opcionales) y revisa el **resumen del pedido**.
3. El **envío estándar** se suma al subtotal en el checkout (por defecto
   `$12.000`). El carrito muestra el subtotal y el total final aparece en el
   resumen.
4. Al pulsar **Continuar al pago** se crea el pedido, se vacía el carrito y se
   abre `/checkout/pago/:pedido` con el **total a transferir**, los datos
   bancarios (Bancolombia y Nequi), botones para copiar y el paso a paso.
5. El botón **Enviar comprobante por WhatsApp** abre el chat oficial con el
   mensaje ya escrito (número de pedido, total y nombre). Al pulsarlo, el pedido
   pasa de *Pendiente de transferencia* a *Comprobante en revisión*.

Por ahora el **único método de pago habilitado es la transferencia bancaria**.
Los datos de las cuentas, el valor del envío y el número de WhatsApp son de
ejemplo y se cambian en `src/lib/payments.js` (ver tabla de personalización).

> Los pedidos se guardan solo en el `localStorage` de este navegador
> (`lila.orders.v1`). No se envían a ningún servidor ni pasarela de pago: es el
> flujo completo de demostración listo para conectar con un backend real.

## Estructura

```
Lila/
├── iniciar.cmd                 → arranque rápido (doble clic) de ambos servidores
├── iniciar.ps1                 → lógica de arranque y comprobación
├── index.html                  → documento base de Vite
├── package.json                → scripts y dependencias
├── vite.config.js              → configuración de Vite + React
├── serve.py                    → servidor local de dist/ sin caché
├── public/                     → favicons, apple-touch-icon y manifest
├── src/
│   ├── main.jsx                → arranque de React y router
│   ├── App.jsx                 → rutas y scroll al cambiar de página
│   ├── components/             → header, drawers, tarjetas, modales, iconos, redes y checkout
│   ├── data/                   → datos separados del diseño: products.js, store.js, payments.js, colombia.js y graphics.js (SVG)
│   ├── lib/                    → lógica y acceso a datos: sesión, auth, catálogo, carrito, pedidos, pagos, contacto y formato
│   ├── pages/                  → LandingPage, AuthPage, StorePage, CheckoutPage y PaymentPage
│   └── styles/                 → base.css, landing.css, auth.css y checkout.css
└── legacy-static/              → versión estática anterior (respaldo)
```

## Datos separados del diseño (preparado para base de datos)

Los datos de negocio viven **solo** en `src/data/`. Las páginas y componentes
son presentación y no tienen productos, cuentas bancarias ni datos de contacto
escritos a mano.

| Archivo de datos | Qué contiene | Quién lo consume | Al llegar la base de datos |
| ---------------- | ------------ | ---------------- | -------------------------- |
| `src/data/products.js` | `SEED_PRODUCTS` (nombre, referencia, precio, etiqueta, tipo e imagen) y `PRODUCT_BADGES`. | `src/lib/catalog.js` y `ProductModal`. | Cambiar `loadCatalog` / `saveCatalog` de `src/lib/catalog.js` por llamadas a la API; el resto no cambia. |
| `src/data/store.js` | `STORE` (marca, web, correo, WhatsApp, horario, legales) y `STORE_SOCIALS`. | Portada, footer, menú, WhatsApp flotante y checkout. | Traer la configuración de la tienda desde el backend. |
| `src/data/payments.js` | `SHIPPING_FEE`, `SHIPPING_LABEL`, `PAYMENT_METHODS`, `TRANSFER_ACCOUNTS` y `TRANSFER_STEPS`. | Checkout, pedidos y página de pago. | Cargar métodos, cuentas y costo de envío desde el backend. |
| `src/data/colombia.js` | `COLOMBIA_DEPARTMENTS` (33 departamentos). | Selector de entrega del checkout. | Se mantiene igual (catálogo estático). |
| `src/data/graphics.js` | SVG de diseño: logo, iconos, ilustraciones y arte del hero. | Componentes visuales. | No contiene datos de negocio; no se conecta a la base de datos. |
| `src/lib/cart.js`, `orders.js`, `auth.js`, `session.js` | Acceso a `localStorage` (carrito, pedidos, cuentas y sesión). | Tienda, cuenta y checkout. | Sustituir su interior por llamadas a la API manteniendo las mismas funciones. |

Los enlaces de WhatsApp se generan solos con `whatsappUrl()` de
`src/lib/contact.js` a partir de `STORE.whatsapp`; no hay números repetidos por
el código. La lógica de pagos y el mensaje del comprobante están en
`src/lib/payments.js`.

## Paleta utilizada (según la tabla de marca)

| Elemento        | Color           | HEX       | Pantone                      |
| --------------- | --------------- | --------- | ---------------------------- |
| Círculo / CTA   | Lila brillante  | `#C389F1` | Pantone 2573 C               |
| Texto "Lila"    | Blanco puro     | `#FFFFFF` | Pantone P 75-1 C             |
| Sombra "Lila"   | Lavanda claro   | `#E8C8FF` | Pantone 256 C                |
| "STORE CA"      | Violeta medio   | `#9F5DE2` | Pantone 2582 C               |
| Fondo general   | Lavanda pálido  | `#F5E9FF` | Pantone 2635 C               |

Los degradados de botones usan `#C389F1 → #9F5DE2` y los textos principales un
ciruela oscuro (`#3A2450`) para mantener contraste legible. Las variables están
al inicio de `src/styles/base.css`.

## Secciones

**Portada (`/`)**

1. **Hero de bienvenida** con el logo, una frase de presentación y el botón
   "Entrar a la tienda".
2. **Sobre Lila Store CA**: historia breve, firma y tres valores de la marca.
3. **Lo que vas a encontrar**: maquillaje, cuidado de la piel y accesorios.
4. **Franja final** con el acceso a WhatsApp.
5. **Footer** con enlaces rápidos.

**Cuenta (`/cuenta`)**

1. **Lado de marca** con el logo, el mensaje de bienvenida y los beneficios de
   tener cuenta.
2. **Pestañas** para **crear cuenta** (abierta por defecto) o **iniciar sesión**.
3. **Ver la tienda sin cuenta**: botón para entrar como invitada, sin registro.
4. **Formulario de registro**: nombre, correo, contraseña y confirmación.
5. **Formulario de inicio de sesión**: correo y contraseña, con botón para
   mostrar u ocultar la contraseña.
6. **Mensajes de error claros** para correo repetido, contraseña incorrecta o
   datos incompletos.
7. **Acceso de administración**: al iniciar sesión con el correo y la contraseña
   de administración, la tienda se abre con el modo edición activo.

**Tienda (`/tienda`)**

1. **Header sticky** con menú, logo, acceso a la cuenta, buscador y carrito.
2. **Carrusel de 3 diapositivas**: canales oficiales, entregas y pagos seguros.
3. **Categorías** circulares: maquillaje, cuidado de la piel, brochas y esponjas.
4. **Nueva colección** con 6 productos, etiquetas "Nuevo/Top" y favoritos.
5. **Beneficios** de compra.
6. **Footer** con tienda, ayuda, contacto y redes.

> La portada solo se muestra en la raíz (`/`). La tienda no tiene enlaces de
> regreso a la portada.

**Checkout y pago (`/checkout` y `/checkout/pago/:pedido`)**

1. **Cabecera** con logo, enlace "Seguir comprando" y pasos de la compra
   (Carrito → Datos y entrega → Pago).
2. **Formulario en tres tarjetas**: datos de contacto, dirección de entrega
   (departamentos de Colombia) y método de pago (solo transferencia bancaria).
3. **Validación en español**: marca los campos con error, muestra el mensaje
   debajo de cada uno y lleva el foco al primero que falta.
4. **Resumen del pedido**: productos, cantidades, subtotal, envío estándar y
   total a pagar.
5. **Página de pago**: valor total a transferir, cuentas de Bancolombia y Nequi
   con botones de copiar, pasos para confirmar, estado del pedido, datos de
   entrega y botón de WhatsApp para enviar el comprobante.
6. **Estados**: carrito vacío, pedido inexistente y pedido ya enviado (estado
   *Comprobante en revisión*, que se conserva al recargar).

## Editar la portada

El texto está en `src/pages/LandingPage.jsx`. Dentro de la sección `id="sobre"`
puedes cambiar:

- El **título**: "Belleza que se siente tuya".
- Los **tres párrafos** de presentación de Lila Store CA.
- La **firma** del final.
- Las **tarjetas de valores** y las de categorías en `id="encuentra"`.

Los estilos de esta página están en `src/styles/landing.css`.

## Interacciones incluidas

- Carrusel con flechas, puntos y gesto de deslizar.
- Buscador que filtra los productos en tiempo real (solo por nombre).
- Carrito lateral: agregar, sumar/restar cantidades, eliminar y subtotal. El
  contenido se conserva al recargar o cambiar de página.
- **Finalizar compra**: lleva al checkout, guarda el pedido y abre la página de
  pago por transferencia con el comprobante listo para enviar por WhatsApp.
- Favoritos (corazón) y notificaciones tipo toast.
- Acceso a **Mi cuenta** desde el header: nombre, correo y cerrar sesión. En modo
  invitada permite crear una cuenta o iniciar sesión.
- Menú lateral móvil con los datos de la sesión y salida rápida.
- Cierre con `Esc` o tocando el fondo.
- Enlace flotante de WhatsApp.

## Registro e inicio de sesión (demo)

- **Crear cuenta**: nombre, correo, contraseña (mínimo 6 caracteres) y aceptar
  los términos. No se permiten correos repetidos.
- **Iniciar sesión**: correo y contraseña. Los errores se muestran en el mismo
  formulario.
- **Entrar sin cuenta**: el botón **"Ver la tienda sin cuenta"** abre la tienda
  en modo invitada. Se puede buscar, ver productos y usar el carrito; no se
  guardan datos personales. Desde **Mi cuenta** se puede crear una cuenta o
  iniciar sesión cuando se quiera.
- **Duración de la sesión**: 30 días. Al vencer, se pide entrar de nuevo.
- Abrir `/cuenta` con una sesión de invitada la cierra y muestra los formularios,
  para que la persona pueda registrarse.
- **Cerrar sesión**: desde el header o desde el menú móvil. Vuelve a la pantalla
  de inicio de sesión.

### Dónde se guarda

| Dato | Clave de `localStorage` | Contenido |
| ---- | ----------------------- | --------- |
| Cuentas | `lila.users.v1` | Nombre, correo, contraseña cifrada (SHA-256) y fecha de creación. |
| Sesión | `lila.session.v1` | Nombre, correo, marca de administrador, fecha de inicio y vencimiento. |
| Bienvenida | `sessionStorage` · `lila.welcome` | Nombre para el saludo que aparece una vez al entrar (o `admin` para el aviso del modo edición). |
| Productos | `lila.products.v1` | Catálogo editado desde el modo administrador. |
| Carrito | `lila.cart.v1` | Productos agregados, cantidades y subtotal (se borra al crear el pedido). |
| Pedidos | `lila.orders.v1` | Pedidos creados en el checkout: ítems, totales, cliente, entrega, método de pago y estado. |

### ⚠️ Importante sobre seguridad

Igual que el modo administrador, esta autenticación es **solo una demostración**:
todo ocurre en el navegador y se puede inspeccionar o modificar desde las
herramientas de desarrollo. No uses contraseñas reales ni datos sensibles. Para
producción hace falta un backend de autenticación (Supabase, Firebase, Auth0,
WordPress/WooCommerce, etc.).

Para borrar las cuentas y sesiones de prueba en un navegador, abre la consola y
ejecuta:

```js
localStorage.removeItem("lila.users.v1");
localStorage.removeItem("lila.session.v1");
localStorage.removeItem("lila.products.v1");
localStorage.removeItem("lila.cart.v1");
localStorage.removeItem("lila.orders.v1");
sessionStorage.removeItem("lila.welcome");
```

## Modo administrador (demo)

El modo administrador no tiene un enlace aparte: se activa al **iniciar sesión en
`/cuenta` con las credenciales de administración**. Al entrar, la tienda se abre
directamente con la barra de edición.

- **Correo:** `admin@lilastoreca.com`
- **Contraseña:** `LilaAdmin2026`

Con esa sesión activa puedes:

- **+ Nuevo producto**: nombre, referencia, precio, etiqueta e imagen.
- **Editar / Eliminar** en cada tarjeta de producto.
- **Restaurar**: vuelve al catálogo original.
- **Cerrar sesión**: sale del modo administrador y de la cuenta.

Los cambios se guardan en el `localStorage` de ese navegador (no en un
servidor), así que se mantienen al recargar, pero no se comparten entre
dispositivos ni navegadores. El correo de administración no se puede usar para
crear una cuenta normal; está reservado para este acceso. La sesión de
administración dura lo mismo que la sesión de usuario (30 días).

### Imágenes y referencias

En el formulario de edición puedes **subir una foto** del producto (JPG, PNG o
WebP). El navegador la ajusta a un máximo de 900 px y la comprime antes de
guardarla, para que ocupe poco. Si un producto no tiene foto, se muestra su
ilustración SVG de ejemplo.

La **referencia** sigue disponible en el formulario de edición (solo para el
administrador), pero no aparece en las tarjetas de producto ni en el carrito de
los clientes.

> El almacenamiento del navegador ronda los 5 MB. Si subes muchas fotos grandes,
> usa el modo administrador con moderación o comprime las imágenes antes de
> subirlas.

### Cambiar el correo y la contraseña

En `src/lib/auth.js`, busca:

```js
export const ADMIN_EMAIL = "admin@lilastoreca.com";
export const ADMIN_PASS = "LilaAdmin2026";
```

Cambia esos valores por los que quieras usar. La tienda reconoce el acceso
porque la sesión guarda una marca `admin: true` al iniciar sesión con ellos.

## Cómo personalizarlo

| Qué cambiar | Dónde |
| ----------- | ----- |
| Texto "Sobre la tienda" | Sección `id="sobre"` de `src/pages/LandingPage.jsx`. |
| Logo | `logoSvg` en `src/data/graphics.js` (o reemplaza el componente `src/components/Logo.jsx` por una imagen). |
| Icono de la pestaña | Reemplaza los archivos de `public/` (`favicon-32.png`, `favicon.ico`, `apple-touch-icon.png`, `icon-192.png`, `icon-512.png`) manteniendo los mismos nombres y tamaños. |
| Número de WhatsApp | `STORE.whatsapp` y `STORE.whatsappDisplay` en `src/data/store.js` (los enlaces se generan solos). |
| Dominio visible | `STORE.website` en `src/data/store.js`. |
| Correo, horario, redes y textos legales | `STORE` y `STORE_SOCIALS` en `src/data/store.js`. |
| Productos y precios | `SEED_PRODUCTS` en `src/data/products.js`, o usa el modo administrador. |
| Etiquetas de producto | `PRODUCT_BADGES` en `src/data/products.js`. |
| Datos bancarios y envío del checkout | `SHIPPING_FEE`, `TRANSFER_ACCOUNTS`, `TRANSFER_STEPS` y `PAYMENT_METHODS` en `src/data/payments.js` (valores de ejemplo). |
| Páginas de checkout y pago | `src/pages/CheckoutPage.jsx`, `src/pages/PaymentPage.jsx` y estilos en `src/styles/checkout.css`. |
| Departamentos del selector | `COLOMBIA_DEPARTMENTS` en `src/data/colombia.js`. |
| Registro / inicio de sesión | Textos en `src/pages/AuthPage.jsx`; estilos en `src/styles/auth.css`; validaciones en `src/lib/auth.js`. |
| Credenciales de administración | `ADMIN_EMAIL` y `ADMIN_PASS` en `src/lib/auth.js`. |
| Duración de la sesión | `SESSION_DAYS` en `src/lib/auth.js` (por defecto 30 días). |
| Fotos de producto | Sube la imagen desde el modo administrador (botón **Editar**). |
| Paleta | Variables al inicio de `src/styles/base.css` (`:root`). |

> El logo es una **recreación en SVG** del logo enviado; si tienes el archivo
> original en PNG/SVG, úsalo directamente para una fidelidad total.

## Notas técnicas

- **React 19 + Vite 8**, con `react-router-dom` para las rutas de portada,
  cuenta, tienda, checkout y pago.
- El estado de sesión y catálogo vive en la app; el carrito y los pedidos se
  guardan en `localStorage` para que el checkout sobreviva a recargas y cambios
  de página.
- **Responsive**: móvil (2 columnas de productos), tablet y escritorio (3
  columnas).
- Tipografías **Poppins** y **Pacifico** desde Google Fonts, con alternativas del
  sistema si no hay internet.
- Accesibilidad: etiquetas `aria`, foco visible, cierre con teclado y soporte
  para `prefers-reduced-motion`.
- Las ilustraciones de productos y categorías son SVG de boceto, pensadas para
  sustituirse por fotografía real.
- `legacy-static/` conserva la versión HTML/CSS/JS anterior con su propio
  `serve.py` y su README por si hace falta comparar o volver atrás.

## Siguientes pasos sugeridos

1. Reemplazar ilustraciones por fotos reales de producto y los datos de ejemplo
   de transferencia (`src/data/payments.js`) por las cuentas reales.
2. Definir catálogo real (referencias, precios, variantes y stock).
3. Conectar el checkout y los pedidos a un backend real y a una pasarela de pago
   (Wompi, Mercado Pago, ePayco…); hoy el pago es por transferencia con envío
   manual del comprobante por WhatsApp.
4. Integrar WhatsApp Business y analítica.
5. Publicar en hosting y configurar dominio.

# Lila Store CA — Boceto de tienda online

Maqueta web responsive inspirada en la referencia de **Trendy** y adaptada a la
identidad de **Lila Store CA**: logo circular, paleta lila y estilo fresco de
tienda de maquillaje.

No requiere instalación ni dependencias.

## Verlo en tu computador

```powershell
python serve.py
```

Abre **http://127.0.0.1:4173/**. El servidor local `serve.py` envía los archivos
sin caché, así siempre ves la última versión (si hace falta, recarga con
`Ctrl + F5`).

La web tiene tres páginas:

1. **`index.html` — Portada de bienvenida**: cuenta quién es Lila Store CA y
   termina con el botón **"Entrar a la tienda"**.
2. **`cuenta.html` — Registro e inicio de sesión**: crea una cuenta, entra con
   una existente o elige **ver la tienda sin cuenta**. Es la puerta de entrada a
   la tienda.
3. **`tienda.html` — Tienda**: catálogo, carrito, buscador y modo administrador.

El recorrido normal es **portada → crear cuenta / iniciar sesión → tienda**, con
la opción de **entrar como invitada** sin registro. Si alguien abre `tienda.html`
sin sesión, se le redirige a `cuenta.html` y, después de entrar, vuelve
automáticamente a la sección que quería ver.

---

## Archivos

```
Lila/
├── index.html            → portada de bienvenida (texto "Sobre la tienda")
├── cuenta.html           → registro e inicio de sesión
├── tienda.html           → tienda completa y sus ilustraciones SVG
├── serve.py              → servidor local sin caché
├── assets/
│   ├── css/styles.css    → estilos base, paleta y responsive
│   ├── css/inicio.css    → estilos propios de la portada
│   ├── css/cuenta.css    → estilos del registro y del inicio de sesión
│   ├── js/session.js     → guarda y lee la sesión del usuario
│   ├── js/auth.js        → crear cuenta, iniciar sesión y validaciones
│   └── js/main.js        → carrusel, buscador, carrito, favoritos y modo administrador
└── README.md
```

## Paleta utilizada (según la tabla de marca)

| Elemento        | Color           | HEX       | Pantone                      |
| --------------- | --------------- | --------- | ---------------------------- |
| Círculo / CTA   | Lila brillante  | `#C389F1` | Pantone 2573 C               |
| Texto "Lila"    | Blanco puro     | `#FFFFFF` | Pantone P 75-1 C             |
| Sombra "Lila"   | Lavanda claro   | `#E8C8FF` | Pantone 256 C                |
| "STORE CA"      | Violeta medio   | `#9F5DE2` | Pantone 2582 C               |
| Fondo general   | Lavanda pálido  | `#F5E9FF` | Pantone 2635 C               |

Los degradados de botones usan `#C389F1 → #9F5DE2` y los textos principales un
ciruela oscuro (`#3A2450`) para mantener contraste legible.

## Secciones del boceto

**Portada (`index.html`)**

1. **Hero de bienvenida** con el logo, una frase de presentación y el botón
   "Entrar a la tienda".
2. **Sobre Lila Store CA**: historia breve, firma y tres valores de la marca.
3. **Lo que vas a encontrar**: maquillaje, cuidado de la piel y accesorios.
4. **Franja final** con el acceso a la tienda y a WhatsApp.
5. **Footer** con enlaces rápidos.

**Cuenta (`cuenta.html`)**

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
   de administración, la tienda se abre con el modo edición activo (ver más
   abajo).

**Tienda (`tienda.html`)**

1. **Header sticky** con menú, logo, acceso a la cuenta, buscador y carrito.
2. **Carrusel de 3 diapositivas**: canales oficiales, entregas y pagos seguros.
3. **Categorías** circulares: maquillaje, cuidado de la piel, brochas y esponjas.
4. **Nueva colección** con 6 productos, etiquetas "Nuevo/Top" y favoritos.
5. **Beneficios** de compra.
6. **Footer** con tienda, ayuda, contacto y redes.

> La portada solo se muestra al entrar por la raíz (`index.html`). La tienda no
> tiene enlaces de regreso a la portada.

## Editar la portada (texto sobre la tienda)

En `index.html`, dentro de la sección `id="sobre"` encontrarás el comentario
`<!-- ✏️ Edita estos párrafos... -->`. Ahí puedes cambiar:

- El **título**: "Belleza que se siente tuya".
- Los **tres párrafos** de presentación de Lila Store CA.
- La **firma** del final.
- Las **tarjetas de valores** ("Curaduría con cariño", "Precios honestos",
  "Compra acompañada") y las de categorías en `id="encuentra"`.

Los estilos de esta página están en `assets/css/inicio.css`.

## Interacciones incluidas

- Carrusel con flechas, puntos y gesto de deslizar.
- Buscador que filtra los productos en tiempo real.
- Carrito lateral: agregar, sumar/restar cantidades, eliminar y total.
- Favoritos (corazón) y notificaciones tipo toast.
- Acceso a **Mi cuenta** desde el header: nombre, correo y cerrar sesión. En modo
  invitada permite crear una cuenta o iniciar sesión.
- Menú lateral móvil con los datos de la sesión y salida rápida.
- Cierre con `Esc` o tocando el fondo.
- Enlace flotante de WhatsApp.

## Registro e inicio de sesión (demo)

La tienda está protegida por una sesión local. Al pulsar **"Entrar a la tienda"**
en la portada se abre `cuenta.html`; después de crear la cuenta o iniciar sesión,
la persona vuelve automáticamente a la tienda (y a la sección que quería ver, por
ejemplo `#categorias`).

- **Crear cuenta**: nombre, correo, contraseña (mínimo 6 caracteres) y aceptar
  los términos. No se permiten correos repetidos.
- **Iniciar sesión**: correo y contraseña. Los errores se muestran en el mismo
  formulario.
- **Entrar sin cuenta**: el botón **"Ver la tienda sin cuenta"** abre la tienda
  en modo invitada. Se puede buscar, ver productos y usar el carrito; no se
  guardan datos personales. Desde **Mi cuenta** se puede crear una cuenta o
  iniciar sesión cuando se quiera.
- **Duración de la sesión**: 30 días. Al vencer, se pide entrar de nuevo.
- **Cerrar sesión**: desde el botón del header (o desde el menú móvil). Vuelve a
  la pantalla de inicio de sesión.
- **Sin recuperación de contraseña**: al ser un boceto local no se envían correos
  ni se puede restablecer la contraseña. Si olvidas una cuenta de prueba, borra
  `lila.users.v1` en la consola del navegador.

### Dónde se guarda

| Dato | Clave de `localStorage` | Contenido |
| ---- | ----------------------- | --------- |
| Cuentas | `lila.users.v1` | Nombre, correo, contraseña cifrada (SHA-256) y fecha de creación. |
| Sesión | `lila.session.v1` | Nombre, correo, marca de administrador, fecha de inicio y vencimiento. |
| Bienvenida | `sessionStorage` · `lila.welcome` | Nombre para el saludo que aparece una vez al entrar (o `admin` para el aviso del modo edición). |
| Productos | `lila.products.v1` | Catálogo editado desde el modo administrador. |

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
sessionStorage.removeItem("lila.welcome");
```

## Modo administrador (demo)

El modo administrador no tiene un enlace aparte: se activa al **iniciar sesión en
`cuenta.html` con las credenciales de administración**. Al entrar, la tienda se
abre directamente con la barra de edición.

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
administración dura lo mismo que la sesión de usuario (30 días); usa **Cerrar
sesión** para salir.

### Imágenes y referencias

En el formulario de edición puedes **subir una foto** del producto (JPG, PNG o
WebP). El navegador la ajusta a un máximo de 900 px y la comprime antes de
guardarla, para que ocupe poco. Si un producto no tiene foto, se muestra su
ilustración SVG de ejemplo.

La **referencia** sigue disponible en el formulario de edición para organizar el
catálogo, pero ya no aparece en las tarjetas de producto ni en el carrito de los
clientes.

> El almacenamiento del navegador ronda los 5 MB. Si subes muchas fotos grandes,
> usa el modo administrador con moderación o comprime las imágenes antes de
> subirlas.

### Cambiar el correo y la contraseña

En `assets/js/auth.js`, busca:

```js
const ADMIN_EMAIL = "admin@lilastoreca.com";
const ADMIN_PASS = "LilaAdmin2026";
```

Cambia esos valores por los que quieras usar. La tienda reconoce el acceso
porque la sesión guarda una marca `admin: true` al iniciar sesión con ellos.

### ⚠️ Importante sobre seguridad

Al tratarse de una web estática, este acceso es **solo de demostración**: la
validación ocurre en el navegador y puede saltarse viendo el código o
modificando el `localStorage`. Para producción se necesita autenticación real en
un backend (Supabase, Firebase, WordPress/WooCommerce, etc.) con base de datos y
reglas de acceso. No uses aquí contraseñas reales.

## Cómo personalizarlo

| Qué cambiar                  | Dónde                                                                 |
| ---------------------------- | --------------------------------------------------------------------- |
| Texto "Sobre la tienda"      | Sección `id="sobre"` de `index.html` (ver arriba).                    |
| Logo                         | SVG inline del header en `index.html` y `tienda.html` (busca `class="logo"` o `class="intro-logo"`). También puedes usar tu PNG: `<img src="assets/img/logo.png" class="logo" alt="Lila Store CA">`. |
| Número de WhatsApp           | Busca `573000000000` en `index.html` y `tienda.html` (hay varios enlaces) y cámbialo por el real. |
| Dominio visible              | `www.lilastoreca.com` en la primera diapositiva de `tienda.html`.     |
| Productos y precios          | Atributos `data-name`, `data-ref` y `data-price` de cada `<article class="product">` en `tienda.html`, o usa el modo administrador. |
| Registro / inicio de sesión  | Textos en `cuenta.html`; estilos en `assets/css/cuenta.css`; validaciones en `assets/js/auth.js`. |
| Credenciales de administración | `ADMIN_EMAIL` y `ADMIN_PASS` en `assets/js/auth.js` (por defecto `admin@lilastoreca.com` / `LilaAdmin2026`). |
| Duración de la sesión        | `SESSION_DAYS` en `assets/js/auth.js` (por defecto 30 días). |
| Fotos de producto            | Sube la imagen desde el modo administrador (botón **Editar**). También puedes reemplazar el bloque `<svg class="illus">` de cada producto por `<img src="…" alt="…">`. |
| Paleta                       | Variables al inicio de `assets/css/styles.css` (`:root`).             |
| Redes sociales               | Enlaces del footer de `index.html` y `tienda.html` (Instagram, TikTok, WhatsApp). |

> El logo del header es una **recreación en SVG** del logo enviado; si tienes el
> archivo original en PNG/SVG, úsalo directamente para una fidelidad total.

## Notas técnicas

- HTML semántico, CSS con variables y JavaScript sin librerías.
- Responsive: móvil (2 columnas de productos), tablet y escritorio (3 columnas).
- Tipografías: **Poppins** para la interfaz y **Pacifico** para el lettering del
  logo, cargadas desde Google Fonts (con alternativas del sistema si no hay
  internet).
- Accesibilidad: etiquetas `aria`, foco visible, cierre con teclado y soporte
  para `prefers-reduced-motion`.
- Las ilustraciones de productos y categorías son SVG de boceto, pensadas para
  sustituirse por fotografía real.

## Siguientes pasos sugeridos

1. Reemplazar ilustraciones por fotos reales de producto.
2. Definir catálogo real (referencias, precios, variantes y stock).
3. Conectar carrito y checkout (Shopify, WooCommerce, Wompi, Mercado Pago…).
4. Integrar WhatsApp Business y analítica.
5. Publicar en hosting y configurar dominio.

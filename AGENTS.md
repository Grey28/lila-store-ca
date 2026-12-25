# Notas fijadas para Lila Store CA

## Si la web no carga (`ERR_CONNECTION_REFUSED`)

Los servidores en segundo plano pueden morir cuando se reinicia el entorno.
Cuando `http://localhost:5173/` o `http://127.0.0.1:4173/` no respondan,
ejecutar en la raíz del proyecto:

```powershell
.\iniciar.cmd
```

o, sin pausa desde automatizaciones/agentes:

```powershell
cmd.exe /c "iniciar.cmd nopause"
```

Esto relanza como procesos independientes:

- **5173** → `npm run dev -- --host 127.0.0.1` (Vite, desarrollo).
- **4173** → `python serve.py` (compilado de `dist/`).
- Si falta `dist/index.html`, compila antes con `npm run build`.

Es idempotente: si un puerto ya escucha, no lo vuelve a lanzar.

## Comandos útiles

- `npm run build` → regenera `dist/` (incluye los iconos de `public/`).
- `npm run dev` → servidor de desarrollo en primer plano.
- `python serve.py` → servidor de `dist/` en `http://127.0.0.1:4173/`.

## Actualizaciones al repositorio (Git)

- Repositorio remoto **privado**: `https://github.com/Grey28/lila-store-ca` (rama `main`, remoto `origin`).
- **No hacer commit ni push por cambios pequeños.** Los arreglos menores se dejan en el espacio de trabajo y se acumulan.
- Solo subir cambios al remoto cuando sean **cambios grandes / hitos importantes** o cuando el usuario lo pida explícitamente.
- Antes de subir, confirmar que `npm run build` funciona y que no se incluyen `node_modules/`, `dist/`, logs ni credenciales (ya cubiertos por `.gitignore`).

## Datos separados del diseño

- Los datos de negocio viven solo en `src/data/`: `products.js` (catálogo y etiquetas), `store.js` (marca, contacto, redes y legales), `payments.js` (envío, métodos y cuentas) y `colombia.js` (departamentos). `graphics.js` es solo diseño (SVG).
- La lógica y el acceso al almacenamiento viven en `src/lib/` (`catalog.js`, `cart.js`, `orders.js`, `payments.js`, `contact.js`, `auth.js`, etc.). No escribir productos, cuentas, números de WhatsApp ni correos a mano en `pages/` o `components/`.
- Al conectar una base de datos real, sustituir las funciones de acceso de `src/lib/` (por ejemplo `loadCatalog` / `saveCatalog`) manteniendo la forma de los datos.

"""Servidor local para la versión React de Lila Store CA (sin caché).

Antes de usarlo, compila el sitio:

    npm run build

Luego:

    python serve.py

Abre http://127.0.0.1:4173/ en el navegador. Sirve la carpeta `dist/` y
redirige las rutas del router (`/cuenta`, `/tienda`, …) a `index.html`.
"""

import os
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer

PORT = 4173
ROOT = os.path.dirname(os.path.abspath(__file__))
DIST = os.path.join(ROOT, "dist")


class SpaHandler(SimpleHTTPRequestHandler):
    """Sirve `dist/` con Cache-Control: no-store y fallback del router."""

    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=DIST, **kwargs)

    def send_head(self):
        path = self.path.split("?", 1)[0].split("#", 1)[0]
        last = path.rsplit("/", 1)[-1]
        # Rutas sin extensión (por ejemplo /cuenta o /tienda) las resuelve React.
        if path != "/" and "." not in last:
            self.path = "/index.html"
        return super().send_head()

    def end_headers(self):
        self.send_header("Cache-Control", "no-store, no-cache, must-revalidate, max-age=0")
        self.send_header("Pragma", "no-cache")
        self.send_header("Expires", "0")
        self.send_header("Clear-Site-Data", '"cache"')
        super().end_headers()

    def log_message(self, fmt, *args):
        # Silencia el log de cada petición para no llenar la terminal.
        pass


if __name__ == "__main__":
    if not os.path.isdir(DIST):
        raise SystemExit(
            "No existe la carpeta dist/. Ejecuta primero: npm run build"
        )

    server = ThreadingHTTPServer(("127.0.0.1", PORT), SpaHandler)
    print(f"Lila Store CA (React) en http://127.0.0.1:{PORT}/  (Ctrl + C para detener)")
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        print("\nServidor detenido.")

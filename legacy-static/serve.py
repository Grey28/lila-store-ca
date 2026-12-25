"""Servidor local para Lila Store CA (sin caché).

Uso:
    python serve.py

Abre http://127.0.0.1:4173/ en el navegador.
"""

from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer

PORT = 4173


class NoCacheHandler(SimpleHTTPRequestHandler):
    """Sirve los archivos con Cache-Control: no-store.

    Así el navegador siempre recibe la última versión de HTML, CSS y JS
    mientras se edita el sitio.
    """

    def end_headers(self):
        self.send_header("Cache-Control", "no-store, no-cache, must-revalidate, max-age=0")
        self.send_header("Pragma", "no-cache")
        self.send_header("Expires", "0")
        # Elimina copias viejas que el navegador haya guardado antes de usar
        # este servidor (útil mientras se edita el sitio).
        self.send_header("Clear-Site-Data", '"cache"')
        super().end_headers()

    def log_message(self, fmt, *args):
        # Silencia el log de cada petición para no llenar la terminal.
        pass


if __name__ == "__main__":
    server = ThreadingHTTPServer(("127.0.0.1", PORT), NoCacheHandler)
    print(f"Lila Store CA en http://127.0.0.1:{PORT}/  (Ctrl + C para detener)")
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        print("\nServidor detenido.")

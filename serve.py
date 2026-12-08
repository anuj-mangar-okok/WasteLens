import http.server
import socketserver
import os
import mimetypes

PORT = 4173
DIRECTORY = os.path.dirname(os.path.abspath(__file__))

class AeroHandler(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=DIRECTORY, **kwargs)

    def end_headers(self):
        self.send_header("Access-Control-Allow-Origin", "*")
        self.send_header("Cache-Control", "no-cache")
        super().end_headers()

    def guess_type(self, path):
        if path.endswith(".js") or path.endswith(".mjs"):
            return "application/javascript; charset=utf-8"
        if path.endswith(".css"):
            return "text/css; charset=utf-8"
        return super().guess_type(path)

if __name__ == "__main__":
    mimetypes.add_type("application/javascript", ".js")
    with socketserver.TCPServer(("127.0.0.1", PORT), AeroHandler) as httpd:
        print(f"WasteLens serving at http://127.0.0.1:{PORT}")
        httpd.serve_forever()

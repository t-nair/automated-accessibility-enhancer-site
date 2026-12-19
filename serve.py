"""Serves this folder for local previewing.

Cloudflare answers /app with the function in functions/, which python's own
http.server cannot run, so `python -m http.server` gives a 404 for every "Try
the tool" link. Here those links go to the deployed app instead.
"""

import sys
import http.server
import socketserver

# another preview may already have the usual port, so it can be given on the
# command line: python serve.py 8078
PORT = int(sys.argv[1]) if len(sys.argv) > 1 else 8077
DEPLOYED_APP = "https://accessibilityenhancer.com/app"


class Preview(http.server.SimpleHTTPRequestHandler):
    def do_GET(self):
        if not self.redirect_to_app():
            super().do_GET()

    def do_HEAD(self):
        if not self.redirect_to_app():
            super().do_HEAD()

    # /app is the Flask app on AWS, and only the Cloudflare function knows how
    # to reach it, so the next best thing locally is to send the visitor there
    def redirect_to_app(self):
        if self.path != "/app" and not self.path.startswith("/app/"):
            return False

        self.send_response(302)
        self.send_header("Location", DEPLOYED_APP + self.path[len("/app"):])
        self.end_headers()
        return True

    # a preview that hands back yesterday's stylesheet is worse than no preview
    def end_headers(self):
        self.send_header("Cache-Control", "no-store")
        super().end_headers()


class Server(socketserver.TCPServer):
    # without this, restarting straight after a Ctrl+C fails with "address in use"
    allow_reuse_address = True


with Server(("127.0.0.1", PORT), Preview) as server:
    print(f"Preview at http://127.0.0.1:{PORT}/index.html   (Ctrl+C to stop)")
    server.serve_forever()

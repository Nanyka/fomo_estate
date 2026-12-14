#!/usr/bin/env python3
"""WEB-002 private local test server (localhost only, never public).

Serves the WebAssembly build (web/) plus the owner's local game files, which are
mounted read-only at /game/ for feasibility testing on this machine only. Sends
the COOP/COEP headers browsers require for WebAssembly threads.
Usage: python3 web/serve.py [port]   then open http://127.0.0.1:8765/
"""
import http.server, json, os, sys, functools, urllib.parse

WEB = os.path.dirname(os.path.abspath(__file__))
GAME = os.path.join(os.path.dirname(WEB), "Game")
PORT = int(sys.argv[1]) if len(sys.argv) > 1 else 8765

# Files the engine needs at startup, relative to the game root (Game/).
# Prototype scope: 30 px textures only (DEC/WEB-002).
RUNTIME = ["eZeus/interface.e", "eZeus/i30.e", "eZeus/Zeus_Text.xml", "eZeus/Zeus_MM.xml",
           "eZeus/numbers.txt", "eZeus/Fonts", "eZeus/Text", "eZeus/Sanctuaries", "eZeus/Adventures",
           "DATA", "Adventures", "Model"]
BENCH = os.path.join(os.path.dirname(WEB), "bench")  # WEB-010 timing reports (local only)
AUDIO = os.environ.get("ZL_AUDIO", "1") == "1"


def manifest():
    files = []
    for rel in RUNTIME + (["Audio"] if AUDIO else []):
        p = os.path.join(GAME, rel)
        if os.path.isfile(p):
            files.append([rel, os.path.getsize(p)])
        elif os.path.isdir(p):
            for root, _, names in os.walk(p):
                for n in names:
                    if n == ".DS_Store":
                        continue
                    full = os.path.join(root, n)
                    files.append([os.path.relpath(full, GAME), os.path.getsize(full)])
    return files


class Handler(http.server.SimpleHTTPRequestHandler):
    def end_headers(self):
        self.send_header("Cross-Origin-Opener-Policy", "same-origin")
        self.send_header("Cross-Origin-Embedder-Policy", "require-corp")
        self.send_header("Cache-Control", "no-store")
        super().end_headers()

    def translate_path(self, path):
        path = path.split("?", 1)[0]
        if path.startswith("/build/") and not os.path.isfile(os.path.join(WEB, "build", "ezeus.wasm")):
            return os.path.join(WEB, "engine", os.path.basename(path))   # prebuilt engine
        if path.startswith("/game/"):
            rel = os.path.normpath(urllib.parse.unquote(path[len("/game/"):]))
            if rel.startswith(".."):
                return os.path.join(WEB, "__forbidden__")
            return os.path.join(GAME, rel)
        return super().translate_path(path)

    def do_GET(self):
        if self.path.split("?")[0] == "/zeuslab.json":   # lets play.py recognise a running ZeusLab
            body = b'{"app": "zeuslab"}'
            self.send_response(200); self.send_header("Content-Type", "application/json")
            self.send_header("Content-Length", str(len(body))); self.end_headers(); self.wfile.write(body); return
        if self.path.split("?")[0] == "/manifest.json":
            body = json.dumps(manifest()).encode()
            self.send_response(200)
            self.send_header("Content-Type", "application/json")
            self.send_header("Content-Length", str(len(body)))
            self.end_headers()
            self.wfile.write(body)
            return
        super().do_GET()

    def do_POST(self):
        # WEB-010: the page saves timing reports (and a benchmark save) here.
        path = self.path.split("?")[0]
        name = os.path.basename(urllib.parse.unquote(path[len("/bench/"):])) if path.startswith("/bench/") else ""
        n = int(self.headers.get("Content-Length", 0))
        if not name or name.startswith(".") or n > 50_000_000:
            self.send_response(400); self.end_headers(); return
        os.makedirs(BENCH, exist_ok=True)
        with open(os.path.join(BENCH, name), "wb") as f:
            f.write(self.rfile.read(n))
        self.send_response(204); self.end_headers()

    def log_message(self, *a):
        pass


http.server.SimpleHTTPRequestHandler.extensions_map.update({".wasm": "application/wasm", ".js": "text/javascript"})
srv = http.server.ThreadingHTTPServer(("127.0.0.1", PORT), functools.partial(Handler, directory=WEB))
print(f"ZeusLab web prototype: http://127.0.0.1:{PORT}/  (local only)", flush=True)
srv.serve_forever()

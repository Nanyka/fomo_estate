#!/usr/bin/env python3
"""ZeusLab player launcher (Mac / Linux): serves ONLY the game page and the
prebuilt engine on this computer (127.0.0.1) and opens the browser.

- No game files are served: the page asks for your own Zeus + Poseidon folder.
- Fixed address http://127.0.0.1:8765/ so the browser keeps your saves.
- If ZeusLab is already running on that port it just opens the browser again;
  if another program uses the port it says so.
Usage: python3 web/play.py
"""
import http.server, json, os, socketserver, sys, threading, urllib.request, webbrowser

WEB = os.path.dirname(os.path.abspath(__file__))
PORT = int(os.environ.get("ZL_PORT", "8765"))   # override only for testing
URL = f"http://127.0.0.1:{PORT}/"
# Allow-list: URL path -> file. The development build (web/build) wins when it
# exists (developer machines); otherwise the prebuilt engine (web/engine).
ENGINE = os.path.join(WEB, "build") if os.path.isfile(os.path.join(WEB, "build", "ezeus.wasm")) else os.path.join(WEB, "engine")
FILES = {
    "/": (os.path.join(WEB, "index.html"), "text/html; charset=utf-8"),
    "/index.html": (os.path.join(WEB, "index.html"), "text/html; charset=utf-8"),
    "/resources.js": (os.path.join(WEB, "resources.js"), "text/javascript"),
    "/build/ezeus.js": (os.path.join(ENGINE, "ezeus.js"), "text/javascript"),
    "/build/ezeus.wasm": (os.path.join(ENGINE, "ezeus.wasm"), "application/wasm"),
    "/build/release.json": (os.path.join(ENGINE, "release.json"), "application/json"),
}
ID = b'{"app": "zeuslab"}'


class Handler(http.server.BaseHTTPRequestHandler):
    def do_GET(self):
        path = self.path.split("?", 1)[0]
        if path == "/zeuslab.json":
            body, ctype = ID, "application/json"
        elif path in FILES and os.path.isfile(FILES[path][0]):
            with open(FILES[path][0], "rb") as f:
                body = f.read()
            ctype = FILES[path][1]
        else:
            self.send_response(404); self.end_headers(); return
        self.send_response(200)
        self.send_header("Content-Type", ctype)
        self.send_header("Content-Length", str(len(body)))
        self.send_header("Cache-Control", "no-store")
        self.end_headers()
        self.wfile.write(body)

    def log_message(self, *a):
        pass


def already_running():
    try:
        with urllib.request.urlopen(URL + "zeuslab.json", timeout=1) as r:
            return json.load(r).get("app") == "zeuslab"
    except Exception:
        return None if port_busy() else False


def port_busy():
    import socket
    with socket.socket() as s:
        return s.connect_ex(("127.0.0.1", PORT)) == 0


def main():
    if not os.path.isfile(FILES["/build/ezeus.wasm"][0]):
        sys.exit("The ZeusLab engine is missing (web/engine/ezeus.wasm). Update your copy of the repository.")
    state = already_running()
    if state:
        print(f"ZeusLab is already running. Opening {URL}")
        webbrowser.open(URL)
        return
    if state is None:
        sys.exit(f"Another program is using port {PORT}. Close it and try again.")
    srv = socketserver.ThreadingTCPServer(("127.0.0.1", PORT), Handler)
    srv.daemon_threads = True
    print(f"ZeusLab is running at {URL}  (this computer only)")
    print("Keep this window open while you play. Close it to stop ZeusLab.")
    threading.Timer(0.5, lambda: webbrowser.open(URL)).start()
    try:
        srv.serve_forever()
    except KeyboardInterrupt:
        pass


if __name__ == "__main__":
    main()

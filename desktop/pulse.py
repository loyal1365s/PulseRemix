"""Run Pulse with optional local Demucs separation. Only bind to loopback."""
import importlib.util
import secrets
import shutil
import subprocess
import sys
import tempfile
import threading
import webbrowser
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

INDEX = Path(__file__).resolve().parents[1] / "dist" / "index.html"
LIMIT = 180 * 1024 * 1024
LOCK = threading.Lock()


def separate(folder):
    subprocess.run(
        [sys.executable, "-m", "demucs.separate", "-n", "htdemucs",
         "--two-stems=vocals", "-d", "cpu", "--int24", "-o",
         str(folder / "out"), str(folder / "input.wav")],
        check=True, timeout=3600,
    )
    return folder / "out" / "htdemucs" / "input"


class Studio(BaseHTTPRequestHandler):
    def send_headers(self, mime, length):
        self.send_response(200)
        self.send_header("Content-Type", mime)
        self.send_header("Content-Length", str(length))
        self.send_header("Cache-Control", "no-store")
        self.send_header("X-Frame-Options", "DENY")
        self.end_headers()

    def do_GET(self):
        if self.path != "/" or self.headers.get("Host") != self.server.host:
            self.send_error(404)
            return
        page = INDEX.read_text(encoding="utf-8").replace(
            "<main>", '<main data-local="' + self.server.token + '">', 1
        ).encode()
        self.send_headers("text/html; charset=utf-8", len(page))
        self.wfile.write(page)

    def do_POST(self):
        if (self.headers.get("Host") != self.server.host
                or self.headers.get("Origin") != "http://" + self.server.host
                or self.headers.get("X-Pulse") != self.server.token
                or self.path != "/separate"):
            self.send_error(403)
            return
        try:
            size = int(self.headers.get("Content-Length", "0"))
        except ValueError:
            size = 0
        if not 44 <= size <= LIMIT or self.headers.get("Content-Type") != "audio/wav":
            self.send_error(413)
            return
        if not LOCK.acquire(blocking=False):
            self.send_error(409)
            return
        try:
            with tempfile.TemporaryDirectory(prefix="pulse-") as t:
                folder = Path(t)
                head = self.rfile.read(44)
                if head[:4] != b"RIFF" or head[8:12] != b"WAVE" or head[36:40] != b"data":
                    self.send_error(400)
                    return
                with (folder / "input.wav").open("wb") as dest:
                    dest.write(head)
                    remaining = size - 44
                    while remaining:
                        chunk = self.rfile.read(min(remaining, 262144))
                        if not chunk:
                            return
                        dest.write(chunk)
                        remaining -= len(chunk)
                try:
                    out = separate(folder)
                    stems = [out / name for name in ("no_vocals.wav", "vocals.wav")]
                    sizes = [p.stat().st_size for p in stems]
                except (OSError, subprocess.SubprocessError):
                    self.send_error(500)
                    return
                self.send_headers("application/octet-stream", 4 + sum(sizes))
                self.wfile.write(sizes[0].to_bytes(4, "little"))
                for path in stems:
                    with path.open("rb") as audio:
                        shutil.copyfileobj(audio, self.wfile)
        finally:
            LOCK.release()


def create_server():
    server = ThreadingHTTPServer(("127.0.0.1", 0), Studio)
    server.host = "127.0.0.1:" + str(server.server_port)
    server.token = secrets.token_hex(24)
    return server


if __name__ == "__main__":
    if not importlib.util.find_spec("demucs"):
        sys.exit("Install desktop/requirements.txt first.")
    with create_server() as server:
        url = "http://" + server.host + "/"
        print("Pulse Remix -", url, "(Ctrl+C to stop)")
        webbrowser.open(url)
        try:
            server.serve_forever()
        except KeyboardInterrupt:
            pass

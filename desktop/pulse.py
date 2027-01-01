"""Run Pulse with optional local Demucs separation. Only bind to loopback."""
import importlib.util
import os
import re
import json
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


def find_uvr():
    configured = os.environ.get("PULSE_UVR_CLI")
    if configured:
        candidate = Path(configured)
        return str(candidate) if candidate.is_absolute() and candidate.is_file() else None
    if os.environ.get("LOCALAPPDATA"):
        exe = Path(os.environ["LOCALAPPDATA"]) / "Programs/Ultimate Vocal Remover 6/UVR_CLI.exe"
        if exe.is_file():
            return str(exe)
    return shutil.which("UVR_CLI.exe") or shutil.which("UVR_CLI")


def uvr_models(exe):
    report = subprocess.run([exe, "list-models"], check=True, capture_output=True,
                            text=True, encoding="utf-8", errors="replace", timeout=90)
    group = None
    found = {}
    for line in report.stdout.splitlines():
        line = line.strip()
        if line.endswith(":"):
            group = next((g for g in ("MDX-Net", "VR Arc") if line.startswith(g + " ")), None)
        elif group and line:
            name = re.sub(r"\s+\[[^]]+\]$", "", line).strip()
            if name and not name.startswith("-"):
                found[group + ": " + name] = ("mdx" if group == "MDX-Net" else "vr", name)
    return found


def separate_uvr(folder, exe, choices, models, cpu):
    method, name = models[choices[0]]
    output = folder / "uvr"
    args = [exe, "separate", "--defaults", "--format", "WAV", "--output", str(output)]
    if cpu:
        args.append("--cpu")
    if len(choices) == 2:
        args += ["--method", "ensemble", "--set", "is_save_all_outputs_ensemble=false", "--stem-pair", "Vocals/Instrumental",
                 "--algorithm", "Average/Average", "--model", choices[0], "--model", choices[1]]
    else:
        args += ["--method", method, "--model", name]
    subprocess.run(args + [str(folder / "input.wav")], check=True, timeout=7200)
    # Only return an unambiguous vocal/instrumental pair from this run.
    files = [p for p in output.glob("*") if p.is_file() and p.suffix.lower() == ".wav"]
    result = []
    for label in ("instrumental|no[ _-]vocals", "vocals?"):
        matches = [p for p in files if re.search(r"(?:^|[ _(\[])(?:" + label + r")[)\]]?$", p.stem, re.I)
                   and not (result and p == result[0])]
        if len(matches) != 1:
            raise ValueError("Expected one two-stem vocal separation")
        result.append(matches[0])
    return result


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
        if self.path == "/models" and self.headers.get("Host") == self.server.host and self.headers.get("X-Pulse") == self.server.token:
            exe = self.server.uvr
            try:
                models = uvr_models(exe) if exe else {}
            except (OSError, subprocess.SubprocessError):
                self.send_error(502)
                return
            self.server.models = models
            body = json.dumps({"uvr": bool(exe), "models": list(models),
                               "demucs": importlib.util.find_spec("demucs") is not None}).encode()
            self.send_headers("application/json", len(body))
            self.wfile.write(body)
            return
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
        engine = self.headers.get("X-Engine", "demucs")
        models = self.server.models
        choices = []
        if engine == "uvr":
            indices = self.headers.get("X-Models", "").split(",")
            if not self.server.uvr or not 1 <= len(indices) <= 2 or any(
                    not i.isdecimal() or len(i) > 5 or int(i) >= len(models) for i in indices):
                self.send_error(400)
                return
            choices = [list(models)[int(i)] for i in indices]
            if len(set(choices)) != len(choices):
                self.send_error(400)
                return
        elif engine != "demucs":
            self.send_error(400)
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
                    if choices:
                        stems = separate_uvr(folder, self.server.uvr, choices, models,
                                             self.headers.get("X-CPU") == "1")
                    else:
                        out = separate(folder)
                        stems = [out / name for name in ("no_vocals.wav", "vocals.wav")]
                    sizes = [p.stat().st_size for p in stems]
                except ValueError:
                    self.send_error(422)
                    return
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
    server.models = {}
    server.uvr = find_uvr()
    server.host = "127.0.0.1:" + str(server.server_port)
    server.token = secrets.token_hex(24)
    return server


if __name__ == "__main__":
    if not find_uvr() and not importlib.util.find_spec("demucs"):
        sys.exit("Install desktop/requirements.txt first.")
    with create_server() as server:
        url = "http://" + server.host + "/"
        print("Pulse Remix -", url, "(Ctrl+C to stop)")
        webbrowser.open(url)
        try:
            server.serve_forever()
        except KeyboardInterrupt:
            pass

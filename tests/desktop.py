"""Test loopback transport with a stand-in separator, no model download."""
import http.client
import sys
import threading
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "desktop"))
import pulse


def fake(folder):
    assert (folder / "input.wav").read_bytes() == wave
    (folder / "vocals.wav").write_bytes(b"vocals")
    (folder / "no_vocals.wav").write_bytes(b"band")
    return folder


pulse.separate = fake
wave = b"RIFF1234WAVE" + bytes(24) + b"data" + bytes(104)
with pulse.create_server() as srv:
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    client = http.client.HTTPConnection(srv.host)
    client.request("GET", "/")
    assert srv.token.encode() in client.getresponse().read()
    headers = {"Content-Type": "audio/wav", "Origin": "http://" + srv.host}
    client.request("POST", "/separate", wave, headers)
    assert client.getresponse().status == 403
    client.close()
    headers["X-Pulse"] = srv.token
    client.request("POST", "/separate", wave, headers)
    assert client.getresponse().read() == b"\x04\x00\x00\x00bandvocals"
    client.close()
    srv.shutdown()

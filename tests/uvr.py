"""Exercise the real local API with a controlled CLI response."""
import http.client
import json
from pathlib import Path
import subprocess
import sys
import threading
from unittest.mock import patch

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "desktop"))
import pulse


def cli(args, **kwargs):
    assert args[0] == "UVR_CLI.exe" and kwargs["check"]
    if args[1] == "list-models":
        return subprocess.CompletedProcess(args, 0, "MDX-Net (1):\n  Kim Vocal 2  [known]\nVR Arc (1):\n  2_HP-UVR  [known]\nApollo (1):\n  Test\n")
    assert "--defaults" in args and args[args.index("--format")+1] == "WAV"
    out = Path(args[args.index("--output")+1])
    out.mkdir()
    if "ensemble" in args:
        assert "Average/Average" in args and "--cpu" in args
        assert "VR Arc: 2_HP-UVR" in args and "MDX-Net: Kim Vocal 2" in args
    else:
        assert "mdx" in args and "Kim Vocal 2" in args
    (out / "1_input_(Instrumental).wav").write_bytes(b"band")
    (out / "1_input_(Vocals).wav").write_bytes(b"vocals")
    return subprocess.CompletedProcess(args, 0)


with pulse.create_server() as srv, patch.object(subprocess, "run", cli):
    srv.uvr = "UVR_CLI.exe"
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    headers = {"X-Pulse": srv.token, "Origin": "http://"+srv.host, "Content-Type":"audio/wav", "X-Engine":"uvr"}
    client = http.client.HTTPConnection(srv.host)
    client.request("GET", "/models", headers=headers)
    assert json.load(client.getresponse())["models"] == ["MDX-Net: Kim Vocal 2", "VR Arc: 2_HP-UVR"]
    for indices in ("0", "0,1", "0,0", "10", "-1", "bad", "0,1,2"):
        client.request("POST", "/separate", b"RIFF1234WAVE"+bytes(24)+b"data"+bytes(100),
                       dict(headers, **{"X-Models": indices, "X-CPU":"1"}))
        response = client.getresponse()
        if indices in ("0", "0,1"):
            assert response.read() == b"\x04\0\0\0bandvocals"
        else:
            assert response.status == 400
        client.close()
    srv.shutdown()

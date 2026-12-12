r"""
SmartGuard × Skilleareum Direct Launcher Bridge Server
------------------------------------------------------
Directly launches and stops your EXACT script:
    cd D:\SmartGuard
    python student_distraction_monitor.py

When the student logs into Skilleareum (http://localhost:3000 or https://skilleareum.ai)
and starts any course, mini-game, task, or assessment:
  -> Extension calls POST http://127.0.0.1:5050/api/monitor/start
  -> Bridge launches: python D:\SmartGuard\student_distraction_monitor.py
When the student exits the course, logs out, or closes the tab:
  -> Extension calls POST http://127.0.0.1:5050/api/monitor/stop
  -> Bridge cleanly closes student_distraction_monitor.py and releases the webcam.
"""

import os
import sys
import json
import threading
import subprocess
import urllib.parse
from http.server import ThreadingHTTPServer, BaseHTTPRequestHandler

SMARTGUARD_DIR = r"D:\SmartGuard"
MONITOR_SCRIPT = os.path.join(SMARTGUARD_DIR, "student_distraction_monitor.py")


class DirectSmartGuardLauncher:
    def __init__(self):
        self.lock = threading.Lock()
        self.proc = None
        self.active_course = "Idle"
        self.active_route = ""

    def _is_running_locked(self):
        return self.proc is not None and self.proc.poll() is None

    def start(self, course="Skilleareum Course", route=""):
        with self.lock:
            self.active_course = course or "Skilleareum Course"
            self.active_route = route or ""

            if self._is_running_locked():
                print(f"[SMARTGUARD] Already running (PID {self.proc.pid}) -> Course: {self.active_course}")
                return {"status": "already_running", "pid": self.proc.pid, "course": self.active_course}

            if not os.path.exists(MONITOR_SCRIPT):
                print(f"[ERROR] Monitor script not found: {MONITOR_SCRIPT}")
                return {"status": "error", "message": f"Not found: {MONITOR_SCRIPT}"}

            # Launch the exact D:\SmartGuard\student_distraction_monitor.py process
            self.proc = subprocess.Popen(
                [sys.executable, MONITOR_SCRIPT],
                cwd=SMARTGUARD_DIR,
            )
            print(f"[SMARTGUARD] LAUNCHED D:\\SmartGuard\\student_distraction_monitor.py (PID {self.proc.pid}) for '{self.active_course}'")
            return {"status": "started", "pid": self.proc.pid, "course": self.active_course}

    def stop(self):
        with self.lock:
            if not self._is_running_locked():
                self.proc = None
                self.active_course = "Idle"
                self.active_route = ""
                return {"status": "not_running"}

            pid = self.proc.pid
            try:
                self.proc.terminate()
                self.proc.wait(timeout=3)
            except Exception:
                try:
                    self.proc.kill()
                except Exception:
                    pass

            self.proc = None
            self.active_course = "Idle"
            self.active_route = ""
            print(f"[SMARTGUARD] STOPPED student_distraction_monitor.py (PID {pid}).")
            return {"status": "stopped", "pid": pid}

    def status(self):
        with self.lock:
            running = self._is_running_locked()
            if not running:
                self.proc = None
                self.active_course = "Idle"
                self.active_route = ""
            return {
                "running": running,
                "pid": self.proc.pid if running else None,
                "course": self.active_course,
                "route": self.active_route,
                "script": MONITOR_SCRIPT,
            }


launcher = DirectSmartGuardLauncher()


class BridgeHandler(BaseHTTPRequestHandler):
    def log_message(self, format, *args):
        return

    def _cors_headers(self):
        self.send_header("Access-Control-Allow-Origin", "*")
        self.send_header("Access-Control-Allow-Methods", "GET, POST, OPTIONS")
        self.send_header("Access-Control-Allow-Headers", "Content-Type")
        self.send_header("Access-Control-Allow-Private-Network", "true")

    def _send_json(self, payload, status=200):
        raw = json.dumps(payload).encode("utf-8")
        self.send_response(status)
        self._cors_headers()
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(raw)))
        self.send_header("Cache-Control", "no-store")
        self.end_headers()
        self.wfile.write(raw)

    def do_OPTIONS(self):
        self.send_response(204)
        self._cors_headers()
        self.end_headers()

    def do_GET(self):
        path = urllib.parse.urlparse(self.path).path
        if path in ("/", "/api/health"):
            self._send_json({"ok": True, "service": "SmartGuard Direct Launcher Bridge", "script": MONITOR_SCRIPT})
        elif path == "/api/monitor/status":
            self._send_json(launcher.status())
        else:
            self.send_response(404)
            self._cors_headers()
            self.end_headers()

    def do_POST(self):
        path = urllib.parse.urlparse(self.path).path
        length = int(self.headers.get("Content-Length", 0))
        raw = self.rfile.read(length) if length > 0 else b"{}"
        try:
            body = json.loads(raw.decode("utf-8")) if raw.strip() else {}
        except Exception:
            body = {}

        if path == "/api/monitor/start":
            res = launcher.start(course=body.get("course", "Skilleareum Course"), route=body.get("route", ""))
            self._send_json(res)
        elif path == "/api/monitor/stop":
            res = launcher.stop()
            self._send_json(res)
        else:
            self.send_response(404)
            self._cors_headers()
            self.end_headers()


def main(port=5050):
    server = ThreadingHTTPServer(("127.0.0.1", port), BridgeHandler)
    print("=" * 72)
    print("  🛡️  SMARTGUARD DIRECT LAUNCHER BRIDGE (FOR SKILLEAREUM)")
    print(f"  🎯 Target Script : {MONITOR_SCRIPT}")
    print(f"  🔗 Bridge URL    : http://127.0.0.1:{port}")
    print("=" * 72)
    print("[*] Waiting for Skilleareum course/game start to launch student_distraction_monitor.py...")
    print("[*] Press Ctrl+C to stop.\n")
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        pass
    finally:
        launcher.stop()
        server.server_close()
        print("\n[INFO] Bridge shut down cleanly.")


if __name__ == "__main__":
    main(port=5050)

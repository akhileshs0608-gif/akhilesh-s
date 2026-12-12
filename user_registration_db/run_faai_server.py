import http.server
import socketserver
import json
import sqlite3
import os
from urllib.parse import urlparse

PORT = 8000
BASE_DIR = os.path.dirname(os.path.abspath(__file__))
DB_PATH = os.path.join(BASE_DIR, "users.db")

def get_db():
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn

class FAAIHandler(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=BASE_DIR, **kwargs)

    def _send_json(self, status_code, payload):
        self.send_response(status_code)
        self.send_header("Content-Type", "application/json; charset=UTF-8")
        self.send_header("Access-Control-Allow-Origin", "*")
        self.send_header("Access-Control-Allow-Methods", "GET, POST, OPTIONS")
        self.send_header("Access-Control-Allow-Headers", "Content-Type")
        self.end_headers()
        self.wfile.write(json.dumps(payload).encode("utf-8"))

    def do_OPTIONS(self):
        self._send_json(200, {"status": "ok"})

    def do_GET(self):
        parsed = urlparse(self.path)
        if parsed.path.endswith("update_mentor.php") or parsed.path == "/api/users":
            conn = get_db()
            rows = [dict(r) for r in conn.execute(
                "SELECT id, name, user_id, mentor, current_era, current_stage, spark_gems, battery_streak, strong_topics, weak_topics, registration_date FROM user_registration ORDER BY id DESC"
            ).fetchall()]
            conn.close()
            self._send_json(200, {
                "status": "success",
                "table": "user_registration",
                "count": len(rows),
                "rows": rows
            })
            return
        return super().do_GET()

    def do_POST(self):
        parsed = urlparse(self.path)
        length = int(self.headers.get("Content-Length", 0))
        raw = self.rfile.read(length).decode("utf-8") if length > 0 else "{}"
        try:
            data = json.loads(raw)
        except Exception:
            data = {}

        conn = get_db()
        cur = conn.cursor()

        # 1. REGISTER -> INSERT INTO user_registration
        if parsed.path.endswith("register.php"):
            name = (data.get("name") or data.get("full_name") or "").strip()
            user_id = (data.get("user_id") or data.get("email") or "").strip()
            password = data.get("password") or ""
            confirm_password = data.get("confirm_password", password)
            mentor = (data.get("mentor") or "ben10").strip()

            if not name or not user_id or not password:
                conn.close()
                self._send_json(400, {"status": "error", "message": "Name, User ID, and Password are required!"})
                return

            if password != confirm_password:
                conn.close()
                self._send_json(400, {"status": "error", "message": "Password and Confirm Password do not match!"})
                return

            existing = cur.execute("SELECT id FROM user_registration WHERE user_id = ?", (user_id,)).fetchone()
            if existing:
                conn.close()
                self._send_json(409, {"status": "error", "message": f"User ID '{user_id}' already exists in user_registration!"})
                return

            cur.execute("""
                INSERT INTO user_registration (name, user_id, password, mentor, current_era, current_stage, spark_gems, battery_streak, strong_topics, weak_topics)
                VALUES (?, ?, ?, ?, 1, '1.1', 545, 90, 'Abacus,Babbage Gears,Telegraph', 'Silicon Microchips,Hardware vs Software')
            """, (name, user_id, password, mentor))
            conn.commit()
            new_id = cur.lastrowid
            conn.close()
            self._send_json(201, {
                "status": "success",
                "message": "Registered in user_registration table!",
                "table": "user_registration",
                "data": {"id": new_id, "name": name, "user_id": user_id, "mentor": mentor}
            })
            return

        # 2. LOGIN -> SELECT FROM user_registration
        if parsed.path.endswith("login.php"):
            identifier = (data.get("identifier") or data.get("user_id") or data.get("email") or "").strip()
            password = data.get("password") or ""

            row = cur.execute(
                "SELECT * FROM user_registration WHERE user_id = ? OR name = ? LIMIT 1",
                (identifier, identifier)
            ).fetchone()
            conn.close()

            if not row:
                self._send_json(401, {"status": "error", "message": f"No account found in user_registration for '{identifier}'!"})
                return

            if row["password"] != password:
                self._send_json(401, {"status": "error", "message": "Incorrect password!"})
                return

            self._send_json(200, {
                "status": "success",
                "message": "Login successful from user_registration!",
                "table": "user_registration",
                "user": dict(row)
            })
            return

        # 3. UPDATE MENTOR / GEMS / STRONG & WEAK TOPICS -> UPDATE user_registration
        if parsed.path.endswith("update_mentor.php"):
            user_id = (data.get("user_id") or "").strip()
            if not user_id:
                conn.close()
                self._send_json(400, {"status": "error", "message": "user_id required"})
                return

            if "mentor" in data and data["mentor"]:
                cur.execute("UPDATE user_registration SET mentor = ? WHERE user_id = ?", (data["mentor"], user_id))
            if "spark_gems" in data and data["spark_gems"] is not None:
                cur.execute("UPDATE user_registration SET spark_gems = ? WHERE user_id = ?", (int(data["spark_gems"]), user_id))
            if "strong_topics" in data and data["strong_topics"] is not None:
                cur.execute("UPDATE user_registration SET strong_topics = ? WHERE user_id = ?", (data["strong_topics"], user_id))
            if "weak_topics" in data and data["weak_topics"] is not None:
                cur.execute("UPDATE user_registration SET weak_topics = ? WHERE user_id = ?", (data["weak_topics"], user_id))

            conn.commit()
            conn.close()
            self._send_json(200, {"status": "success", "message": f"Updated user_registration for {user_id}"})
            return

        conn.close()
        self._send_json(404, {"status": "error", "message": "Endpoint not found"})

if __name__ == "__main__":
    class ThreadedFAAIServer(http.server.ThreadingHTTPServer):
        allow_reuse_address = False
        daemon_threads = True

    with ThreadedFAAIServer(("127.0.0.1", PORT), FAAIHandler) as httpd:
        print(f"FAAI Server + user_registration DB running at http://localhost:{PORT}/index.html", flush=True)
        httpd.serve_forever()

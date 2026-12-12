import http.server
import socketserver
import webbrowser
import os
import sys

PORT = 8000
DIRECTORY = os.path.dirname(os.path.abspath(__file__))

class Handler(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=DIRECTORY, **kwargs)

class ReusableTCPServer(socketserver.TCPServer):
    allow_reuse_address = True

def find_available_port(start_port=8000, max_attempts=50):
    for port in range(start_port, start_port + max_attempts):
        try:
            with ReusableTCPServer(("", port), Handler) as test_server:
                return port
        except OSError:
            continue
    return start_port

def run():
    os.chdir(DIRECTORY)
    port = find_available_port(8000)
    
    with ReusableTCPServer(("", port), Handler) as httpd:
        url = f"http://localhost:{port}"
        print(f"==================================================")
        print(f"  JARVIS // STARK INDUSTRIES HOLOGRAM CONTROLLER  ")
        print(f"==================================================")
        print(f"[*] Local Server running at: {url}")
        print(f"[*] Press Ctrl+C in this terminal to stop.")
        print(f"[*] Opening browser automatically...")
        try:
            webbrowser.open(url)
        except Exception as e:
            print(f"Notice: Could not automatically open browser: {e}")
        try:
            httpd.serve_forever()
        except KeyboardInterrupt:
            print("\n[*] Server shutdown.")

if __name__ == '__main__':
    run()

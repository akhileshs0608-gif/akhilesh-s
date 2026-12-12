import sys
import os
import webbrowser
import threading
import time

def open_browser():
    time.sleep(1.5)
    print("🌐 Launching TrainAssistAI Concierge in your browser...")
    webbrowser.open("http://127.0.0.1:8000")

if __name__ == "__main__":
    try:
        import uvicorn
        import fastapi
        import reportlab
    except ImportError:
        print("⚠️ Some dependencies are missing. Installing required packages...")
        os.system(f"{sys.executable} -m pip install -r requirements.txt")

    import uvicorn
    threading.Thread(target=open_browser, daemon=True).start()
    print("🚆 TrainAssistAI Server starting on http://127.0.0.1:8000 ...")
    uvicorn.run("backend.app:app", host="127.0.0.1", port=8000, reload=True)

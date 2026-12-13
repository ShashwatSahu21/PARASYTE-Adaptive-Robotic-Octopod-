"""
PARASYTE — Futuristic Robotics Control Dashboard Launcher
Launches the web control station and automatically opens your browser.
"""

import os
import sys
import subprocess
import webbrowser
import time

def main():
    dashboard_dir = os.path.join(os.path.dirname(os.path.abspath(__file__)), "dashboard")
    
    print("=" * 80)
    print("      PARASYTE — EMBODIED ROBOTICS CONTROL SYSTEM DASHBOARD")
    print("=" * 80)
    print(f"[*] Starting local control station server from: {dashboard_dir}")
    print("[*] URL: http://localhost:5173/")
    print("[*] Press Ctrl+C in this terminal to stop the control server.")
    print("=" * 80)

    # Open default browser after brief pause
    def open_browser():
        time.sleep(1.5)
        webbrowser.open("http://localhost:5173/")

    import threading
    t = threading.Thread(target=open_browser)
    t.daemon = True
    t.start()

    try:
        # Run Vite preview or dev server
        subprocess.run(["npx", "vite", "preview", "--port", "5173", "--host"], cwd=dashboard_dir, check=True)
    except KeyboardInterrupt:
        print("\n[!] Control dashboard shutdown.")

if __name__ == "__main__":
    main()

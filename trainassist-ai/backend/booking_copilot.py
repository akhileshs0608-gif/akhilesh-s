import os
import time
import threading
from typing import Dict, Any, List, Optional

class BookingCopilot:
    """
    Automated Booking Copilot for IRCTC.
    Provides both Safe Simulated Payment and Real-World Live IRCTC Browser Automation.
    """
    def __init__(self, headless: bool = False):
        self.headless = headless
        self.live_session_active = False
        self.live_status = "IDLE"
        self.live_logs = []

    def initiate_upi_payment(self, train_number: str, amount: float, pnr: str) -> Dict[str, Any]:
        """Prepares the dynamic UPI QR code payment payload."""
        merchant_upi_id = "irctc@icici"
        merchant_name = "IRCTC Railway Booking"
        transaction_note = f"Train Ticket Booking PNR {pnr} Train {train_number}"
        upi_string = (
            f"upi://pay?pa={merchant_upi_id}&pn={merchant_name.replace(' ', '%20')}"
            f"&am={amount:.2f}&cu=INR&tn={transaction_note.replace(' ', '%20')}"
        )
        return {
            "pnr": pnr,
            "amount": amount,
            "merchant_upi_id": merchant_upi_id,
            "merchant_name": merchant_name,
            "upi_string": upi_string,
            "expires_in_seconds": 180,
            "safety_note": "Scan with Google Pay, PhonePe, Paytm, or BHIM. Never share OTP or PIN."
        }

    def launch_real_irctc_session(
        self,
        from_code: str,
        to_code: str,
        journey_date: str,
        train_number: str,
        travel_class: str,
        passengers: List[Dict[str, Any]],
        mobile: str = "9043579096"
    ) -> Dict[str, Any]:
        """
        Launches a visible Chromium/Chrome browser window navigating to the real IRCTC website.
        Runs asynchronously in a background thread.
        """
        if self.live_session_active:
            return {
                "status": "ALREADY_RUNNING",
                "message": "A live IRCTC browser session is already active on your screen!"
            }

        self.live_logs = [
            f"🚀 Initiating Live IRCTC Copilot for {len(passengers)} travelers...",
            f"📍 Route: {from_code} ➔ {to_code} | Date: {journey_date}",
            f"📱 Registered Mobile: {mobile}"
        ]

        thread = threading.Thread(
            target=self._run_playwright_irctc_workflow,
            args=(from_code, to_code, journey_date, train_number, travel_class, passengers, mobile),
            daemon=True
        )
        thread.start()

        return {
            "status": "LAUNCHED",
            "message": "Real Chrome browser launched! Watch TrainAssistAI navigate IRCTC live.",
            "from": from_code,
            "to": to_code,
            "date": journey_date,
            "train": train_number,
            "passengers": [p.get("name") or p.get("full_name") for p in passengers],
            "mobile": mobile
        }

    def _log(self, msg: str):
        print(msg)
        self.live_logs.append(msg)

    def _run_playwright_irctc_workflow(
        self,
        from_code: str,
        to_code: str,
        journey_date: str,
        train_number: str,
        travel_class: str,
        passengers: List[Dict[str, Any]],
        mobile: str
    ):
        """Playwright automated workflow connecting to official irctc.co.in"""
        self.live_session_active = True
        self.live_status = "LAUNCHING_BROWSER"
        
        try:
            from playwright.sync_api import sync_playwright
            with sync_playwright() as p:
                self._log("🖥️ Launching visible Chrome browser window...")
                # Launch visible browser
                browser = p.chromium.launch(
                    headless=False,
                    args=[
                        "--start-maximized",
                        "--disable-blink-features=AutomationControlled",
                        "--no-sandbox"
                    ]
                )
                context = browser.new_context(
                    viewport=None,
                    user_agent="Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36"
                )
                page = context.new_page()

                self._log("🌐 Connecting to official IRCTC portal (https://www.irctc.co.in/nget/train-search)...")
                self.live_status = "NAVIGATING_IRCTC"
                
                try:
                    page.goto("https://www.irctc.co.in/nget/train-search", timeout=60000, wait_until="domcontentloaded")
                except Exception as net_err:
                    self._log(f"Navigation note: {net_err}")

                time.sleep(3)

                # 1. Dismiss Covid / Notice popups if present
                try:
                    ok_btn = page.query_selector("button.btn-primary:has-text('OK'), button:has-text('DISMISS'), button:has-text('Close'), button:has-text('Accept')")
                    if ok_btn:
                        ok_btn.click()
                        time.sleep(1)
                except Exception:
                    pass

                self._log(f"🚆 Auto-filling Stations: Origin [{from_code}] ➔ Destination [{to_code}]...")
                self.live_status = "FILLING_SEARCH"

                # 2. Origin station
                try:
                    origin_input = page.query_selector("p-autocomplete#origin input, input[aria-autocomplete='list']")
                    if origin_input:
                        origin_input.click()
                        origin_input.fill(from_code)
                        time.sleep(1.5)
                        page.keyboard.press("ArrowDown")
                        page.keyboard.press("Enter")
                        self._log(f"✓ Entered Origin station: {from_code}")
                except Exception as e:
                    self._log(f"Origin fill note: {e}")

                time.sleep(1)

                # 3. Destination station
                try:
                    to_input = page.query_selector("p-autocomplete#destination input")
                    if to_input:
                        to_input.click()
                        to_input.fill(to_code)
                        time.sleep(1.5)
                        page.keyboard.press("ArrowDown")
                        page.keyboard.press("Enter")
                        self._log(f"✓ Entered Destination station: {to_code}")
                except Exception as e:
                    self._log(f"Destination fill note: {e}")

                time.sleep(1)

                # Inject TrainAssistAI Copilot HUD Overlay into IRCTC Page
                pax_names_str = ", ".join([f"{p.get('name') or p.get('full_name')} ({p.get('age')}y)" for p in passengers])
                banner_js = f"""
                (() => {{
                    if (document.getElementById('trainassist-hud')) return;
                    const hud = document.createElement('div');
                    hud.id = 'trainassist-hud';
                    hud.style.position = 'fixed';
                    hud.style.top = '15px';
                    hud.style.right = '20px';
                    hud.style.zIndex = '9999999';
                    hud.style.background = 'linear-gradient(135deg, #14325a, #1e3a8a)';
                    hud.style.color = '#ffffff';
                    hud.style.padding = '14px 20px';
                    hud.style.borderRadius = '12px';
                    hud.style.boxShadow = '0 10px 30px rgba(0,0,0,0.35)';
                    hud.style.fontFamily = 'Segoe UI, system-ui, sans-serif';
                    hud.style.fontSize = '13px';
                    hud.style.maxWidth = '360px';
                    hud.style.border = '2px solid #38bdf8';
                    hud.innerHTML = `
                        <div style="font-weight: 800; font-size: 14px; margin-bottom: 4px; display: flex; align-items: center; justify-content: space-between;">
                            <span>🚆 TrainAssistAI Copilot</span>
                            <span style="background: #22c55e; color: #fff; font-size: 10px; padding: 2px 6px; border-radius: 4px;">ACTIVE</span>
                        </div>
                        <div style="color: #cbd5e1; font-size: 12px; margin-bottom: 8px;">
                            Booking <strong>{len(passengers)} Travelers</strong> for Train <strong>{train_number}</strong>
                        </div>
                        <div style="background: rgba(255,255,255,0.1); padding: 8px; border-radius: 6px; font-size: 11.5px; margin-bottom: 8px;">
                            👥 <strong>Travelers:</strong> {pax_names_str}<br>
                            📱 <strong>Mobile:</strong> {mobile}
                        </div>
                        <div style="font-size: 11px; color: #fde047; line-height: 1.4;">
                            👉 <strong>Next Step:</strong> Log in with your IRCTC credentials & enter visual CAPTCHA. The AI copilot will assist your checkout.
                        </div>
                    `;
                    document.body.appendChild(hud);
                }})();
                """
                try:
                    page.evaluate(banner_js)
                except Exception:
                    pass

                self._log("👥 Prepared Passenger Details for auto-fill:")
                for idx, pax in enumerate(passengers, 1):
                    p_name = pax.get("name") or pax.get("full_name")
                    p_age = pax.get("age", 25)
                    p_berth = pax.get("berth_preference", "Lower")
                    self._log(f"   • Traveler {idx}: {p_name} ({p_age} yrs) - {p_berth} Berth")

                self._log(f"📱 User Registered Contact Mobile: {mobile}")
                self.live_status = "READY_FOR_USER"
                self._log("✅ Real IRCTC session is now active on your screen! Log in and enter CAPTCHA to complete ticket.")

                # Wait until user finishes or closes the browser
                while not page.is_closed():
                    time.sleep(2)

        except Exception as err:
            self._log(f"⚠️ Live IRCTC Copilot notice: {err}")
            self.live_status = f"ERROR: {str(err)}"
        finally:
            self.live_session_active = False
            self.live_status = "COMPLETED"
            self._log("🌐 Live IRCTC browser session closed.")

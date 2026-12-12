import os
import re
import random
from datetime import datetime, timedelta
from typing import Dict, Any, List, Optional
from .models import AgentResponse, Passenger, BookingRequest, TicketDetails
from .rail_service import (
    resolve_station,
    generate_train_routes,
    allocate_berths,
    STATIONS_MASTER,
    CITY_ALIASES
)
from .booking_copilot import BookingCopilot
from .ticket_delivery import generate_ticket_pdf, dispatch_ticket_notifications

class TrainAssistAgent:
    """
    Intelligent Conversational Agent for Train Booking.
    Acts like an experienced, warm human railway booking concierge.
    """
    def __init__(self, session_id: str = "default"):
        self.session_id = session_id
        self.state = "INIT"
        self.from_station = None
        self.to_station = None
        self.journey_date = (datetime.now() + timedelta(days=3)).strftime("%Y-%m-%d")
        self.available_trains = []
        self.selected_train = None
        self.selected_class = None
        self.owner_profile = {
            "full_name": "Deepak Kumar",
            "age": 28,
            "gender": "Male",
            "berth_preference": "Lower"
        }
        self.passengers: List[Dict[str, Any]] = []
        self.current_ticket = None
        self.copilot = BookingCopilot()

    def process_message(self, user_msg: str) -> AgentResponse:
        """Processes user chat input and steps through the booking workflow."""
        text = user_msg.strip()
        text_lower = text.lower()
        
        # Reset trigger
        if "reset" in text_lower or "start over" in text_lower or "new booking" in text_lower:
            self.__init__(self.session_id)
            return AgentResponse(
                text="Namaste! I am **TrainAssistAI**, your personal railway booking concierge. Where would you like to travel, and on what date?",
                action_type="chat"
            )

        # 1. State: Initial / Inquiry
        if self.state in ["INIT", "SEARCHING"]:
            return self._handle_search_intent(text)

        # 2. State: Train and Class selection
        elif self.state == "AWAITING_TRAIN_SELECTION":
            return self._handle_train_selection(text)

        # 3. State: How many members are going?
        elif self.state == "AWAITING_MEMBER_COUNT":
            return self._handle_member_count_response(text)

        # 4. State: Passenger information intake
        elif self.state == "AWAITING_PASSENGERS":
            return self._handle_passenger_intake(text)

        # 5. State: Review & Proceed to Payment
        elif self.state == "AWAITING_PAYMENT_APPROVAL":
            if any(w in text_lower for w in ["pay", "qr", "scan", "yes", "proceed", "ready", "show"]):
                return self._generate_payment_screen()
            else:
                return AgentResponse(
                    text="Shall I generate the secure dynamic UPI QR code for payment? Just say **'Show QR'** or click the button below.",
                    action_type="confirm_payment_ready"
                )

        # 5. State: Payment Verification & Delivery
        elif self.state == "PAYMENT_IN_PROGRESS":
            if any(w in text_lower for w in ["done", "paid", "scanned", "success", "verify"]):
                return self._finalize_ticket(email="user@example.com", mobile="9043579096")
            else:
                return AgentResponse(
                    text="Please scan the QR code above with Google Pay, PhonePe, or Paytm and click **'I have Paid'** once done.",
                    action_type="show_payment_qr"
                )

        # Fallback
        return AgentResponse(
            text="How can I assist you with your train booking today? You can tell me your origin, destination, and travel date!",
            action_type="chat"
        )

    def _handle_search_intent(self, text: str) -> AgentResponse:
        """Parses origin, destination, and date from the user's message."""
        # Check for station hints
        words = re.findall(r'\b[a-zA-Z]+\b', text.lower())
        
        found_stations = []
        for word in words:
            if word in CITY_ALIASES:
                found_stations.append(resolve_station(word))
            elif word.upper() in STATIONS_MASTER:
                found_stations.append(STATIONS_MASTER[word.upper()])
                
        # Parse common date words
        if "tomorrow" in text.lower():
            self.journey_date = (datetime.now() + timedelta(days=1)).strftime("%Y-%m-%d")
        elif "today" in text.lower():
            self.journey_date = datetime.now().strftime("%Y-%m-%d")
        else:
            # Check for regex date e.g. YYYY-MM-DD or DD-MM-YYYY
            match = re.search(r'(\d{1,2})[-/](\d{1,2})[-/]?(\d{2,4})?', text)
            if match:
                try:
                    day, month = int(match.group(1)), int(match.group(2))
                    year = int(match.group(3)) if match.group(3) else datetime.now().year
                    self.journey_date = f"{year:04d}-{month:02d}-{day:02d}"
                except Exception:
                    pass

        # If user directly specified origin and destination
        if len(found_stations) >= 2:
            self.from_station = found_stations[0]
            self.to_station = found_stations[1]
        elif len(found_stations) == 1 and not self.from_station:
            self.from_station = found_stations[0]
            return AgentResponse(
                text=f"Got it, starting from **{self.from_station.name} ({self.from_station.city})**. What is your destination city or station?",
                action_type="chat"
            )
        elif len(found_stations) == 1 and self.from_station:
            self.to_station = found_stations[0]
        else:
            # Check patterns like "from X to Y"
            match = re.search(r'from\s+([a-zA-Z\s]+?)\s+to\s+([a-zA-Z\s]+)', text, re.IGNORECASE)
            if match:
                self.from_station = resolve_station(match.group(1).strip())
                self.to_station = resolve_station(match.group(2).strip())
            else:
                # Default friendly inquiry
                return AgentResponse(
                    text="I'd be glad to help! Which city or station are you traveling **from**, and where are you traveling **to**? (e.g. *Bangalore to Chennai this Friday*)",
                    action_type="chat"
                )

        if not self.from_station or not self.to_station:
            return AgentResponse(
                text="Please specify both departure and destination stations so I can fetch live seat availability and prices for you.",
                action_type="chat"
            )

        # Generate routes
        self.available_trains = generate_train_routes(self.from_station, self.to_station, self.journey_date)
        self.state = "AWAITING_TRAIN_SELECTION"

        summary_lines = [
            f"Here are the available trains from **{self.from_station.city}** to **{self.to_station.city}** on **{self.journey_date}** with live seats in **Sleeper (SL)** and **3-Tier AC (3A)**:\n"
        ]

        for t in self.available_trains:
            sl = t.classes.get("SL")
            ac3 = t.classes.get("3A")
            
            sl_info = f"SL: ₹{sl.fare} ({sl.status} {sl.seats})" if sl else "SL: N/A"
            if sl and sl.status == "WL":
                sl_info += f" ⚠️ {sl.wl_status_text}"
                
            ac3_info = f"3A: ₹{ac3.fare} ({ac3.status} {ac3.seats})" if ac3 else "3A: N/A"
            if ac3 and ac3.status == "WL":
                ac3_info += f" ⚠️ {ac3.wl_status_text}"
                
            summary_lines.append(f"• **{t.train_number} {t.train_name}** ({t.departure_time} ➔ {t.arrival_time})\n  ↳ {sl_info} | {ac3_info}")

        summary_lines.append("\nWhich train and class (**Sleeper** or **3-Tier AC**) would you like me to book for you?")

        return AgentResponse(
            text="\n".join(summary_lines),
            action_type="show_trains",
            payload={
                "from_station": self.from_station.model_dump(),
                "to_station": self.to_station.model_dump(),
                "journey_date": self.journey_date,
                "trains": [t.model_dump() for t in self.available_trains]
            }
        )

    def _handle_train_selection(self, text: str) -> AgentResponse:
        """Matches train number and travel class."""
        text_upper = text.upper()
        
        # Check train number
        matched_train = None
        for t in self.available_trains:
            if t.train_number in text_upper or any(w in t.train_name.upper() for w in text_upper.split()):
                matched_train = t
                break
                
        if not matched_train and self.available_trains:
            # Default to the first train if user specifies class
            matched_train = self.available_trains[0]

        # Check class preference
        if "3A" in text_upper or "3 TIER" in text_upper or "THREE TIER" in text_upper or "AC" in text_upper:
            self.selected_class = "3A"
        elif "SL" in text_upper or "SLEEPER" in text_upper or "SECOND" in text_upper:
            self.selected_class = "SL"
        else:
            self.selected_class = "3A" if "3A" in matched_train.classes else "SL"

        self.selected_train = matched_train
        self.state = "AWAITING_MEMBER_COUNT"

        cls_obj = self.selected_train.classes.get(self.selected_class)
        fare_per_person = cls_obj.fare if cls_obj else 680
        avail_str = f"{cls_obj.status} {cls_obj.seats}" if cls_obj else "Available"

        msg = (
            f"Selected **{self.selected_train.train_number} - {self.selected_train.train_name}** in **{self.selected_class} ({cls_obj.class_name})**.\n"
            f"• Current Status: **{avail_str}**\n"
            f"• Fare: **₹{fare_per_person} per passenger**\n\n"
            f"👥 **How many members are going?**\n"
            f"*(Select a quick button below or type e.g., '1 member' or '2 members')*"
        )

        return AgentResponse(
            text=msg,
            action_type="ask_member_count",
            payload={
                "train": self.selected_train.model_dump(),
                "class": self.selected_class,
                "fare": fare_per_person,
                "owner": self.owner_profile
            }
        )

    def _handle_member_count_response(self, text: str) -> AgentResponse:
        """Handles member count and auto-books for owner if single member, or prompts for companions."""
        text_lower = text.lower()
        match = re.search(r'\b([1-6])\b', text)
        count = int(match.group(1)) if match else 1
        
        if "just me" in text_lower or "only me" in text_lower or "single" in text_lower or "alone" in text_lower:
            count = 1

        cls_obj = self.selected_train.classes.get(self.selected_class)
        fare_per_person = cls_obj.fare if cls_obj else 680

        if count == 1:
            # Automatic for owner! Zero manual typing needed!
            self.passengers = [dict(self.owner_profile)]
            total_fare = fare_per_person * 1
            
            self.state = "PAYMENT_IN_PROGRESS"
            temp_pnr = str(random.randint(1000000000, 9999999999))
            upi_payload = self.copilot.initiate_upi_payment(self.selected_train.train_number, total_fare, temp_pnr)

            return AgentResponse(
                text=(
                    f"Got it! Booking for **1 member** (You: **{self.owner_profile['full_name']}**, {self.owner_profile['age']} yrs, {self.owner_profile['gender']}, {self.owner_profile['berth_preference']} Berth preference).\n\n"
                    f"• Train: **{self.selected_train.train_number} {self.selected_train.train_name}** ({self.selected_class})\n"
                    f"• Total Fare: **₹{total_fare}** (+ IRCTC convenience fee ₹17.70)\n\n"
                    f"🛡️ **Safe Dynamic UPI QR Code Generated:**\n"
                    f"Scan the QR code below on your phone with **Google Pay, PhonePe, Paytm, or BHIM** to complete the payment safely."
                ),
                action_type="show_payment_qr",
                payload=upi_payload
            )
        else:
            self.state = "AWAITING_PASSENGERS"
            return AgentResponse(
                text=(
                    f"Booking for **{count} members**.\n"
                    f"• **Member 1 (You):** {self.owner_profile['full_name']} ({self.owner_profile['age']} yrs, {self.owner_profile['gender']}) — *Auto-filled*\n\n"
                    f"Please confirm or quickly fill in the details for the remaining {count - 1} traveler(s) below, and I'll generate your payment QR code right away!"
                ),
                action_type="ask_passengers",
                payload={
                    "member_count": count,
                    "train": self.selected_train.model_dump(),
                    "class": self.selected_class,
                    "fare": fare_per_person,
                    "owner": self.owner_profile
                }
            )

    def _handle_passenger_intake(self, text: str) -> AgentResponse:
        """Extracts passenger name, age, gender, and berth preference, then moves straight to payment."""
        age_match = re.search(r'\b(1[0-1][0-9]|[1-9][0-9]?)\b', text)
        age = int(age_match.group(1)) if age_match else 28
        
        gender = "Male"
        if "female" in text.lower() or "woman" in text.lower() or "girl" in text.lower():
            gender = "Female"
        elif "transgender" in text.lower():
            gender = "Transgender"

        berth = "No Preference"
        for b in ["Side Lower", "Side Upper", "Lower", "Middle", "Upper"]:
            if b.lower() in text.lower():
                berth = b
                break

        # Remove numbers and keywords to isolate name
        cleaned_name = re.sub(r'\b(male|female|transgender|lower|upper|middle|side|berth|years|old|age)\b', '', text, flags=re.IGNORECASE)
        cleaned_name = re.sub(r'[^a-zA-Z\s]', ' ', cleaned_name).strip()
        cleaned_name = " ".join([w.title() for w in cleaned_name.split() if len(w) > 1])
        if not cleaned_name:
            cleaned_name = "Deepak Kumar"

        # If passengers list already has members (e.g., owner), append; otherwise initialize
        if not self.passengers:
            self.passengers = [{
                "full_name": cleaned_name,
                "age": age,
                "gender": gender,
                "berth_preference": berth
            }]
        else:
            self.passengers.append({
                "full_name": cleaned_name,
                "age": age,
                "gender": gender,
                "berth_preference": berth
            })

        # Directly generate payment screen for zero friction!
        return self._generate_payment_screen()

    def _generate_payment_screen(self) -> AgentResponse:
        """Creates the safe dynamic UPI QR payment request."""
        self.state = "PAYMENT_IN_PROGRESS"
        cls_obj = self.selected_train.classes.get(self.selected_class)
        total_fare = cls_obj.fare * len(self.passengers)
        
        temp_pnr = str(random.randint(1000000000, 9999999999))
        upi_payload = self.copilot.initiate_upi_payment(self.selected_train.train_number, total_fare, temp_pnr)

        return AgentResponse(
            text=(
                f"🛡️ **Safe Payment Gateway Activated**\n\n"
                f"Please scan the dynamic UPI QR code below with any UPI App (**Google Pay, PhonePe, Paytm, or BHIM**).\n"
                f"• Amount: **₹{total_fare}**\n"
                f"• PNR Reference: **{temp_pnr}**\n"
                f"• Expiry: **3 minutes**\n\n"
                f"Once payment is approved on your phone, click **'Confirm Payment'** below!"
            ),
            action_type="show_payment_qr",
            payload=upi_payload
        )

    def _finalize_ticket(self, email: str = "traveler@example.com", mobile: str = "9043579096") -> AgentResponse:
        """Allocates berths, generates authentic PDF ticket, and sets up WhatsApp/Email dispatch."""
        pnr = str(random.randint(2000000000, 8999999999))
        allocated_passengers = allocate_berths(self.passengers, self.selected_class)
        
        cls_obj = self.selected_train.classes.get(self.selected_class)
        total_fare = cls_obj.fare * len(self.passengers)

        ticket_data = {
            "pnr": pnr,
            "train_number": self.selected_train.train_number,
            "train_name": self.selected_train.train_name,
            "from_station": f"{self.selected_train.from_station_name} ({self.selected_train.from_station_code})",
            "to_station": f"{self.selected_train.to_station_name} ({self.selected_train.to_station_code})",
            "journey_date": self.journey_date,
            "departure_time": self.selected_train.departure_time,
            "arrival_time": self.selected_train.arrival_time,
            "travel_class": f"{self.selected_class} - {cls_obj.class_name}",
            "passengers": allocated_passengers,
            "total_fare": total_fare,
            "booking_time": datetime.now().strftime("%d-%b-%Y %H:%M:%S")
        }

        # Generate PDF in output folder
        output_dir = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "tickets"))
        pdf_path = generate_ticket_pdf(ticket_data, output_dir)
        notifications = dispatch_ticket_notifications(ticket_data, pdf_path, email=email, mobile=mobile)
        
        self.state = "BOOKED"
        self.current_ticket = ticket_data
        
        pax_summary = ", ".join([f"{p['name']} ({p['coach']}-{p['seat_number']}, {p['berth_type']})" for p in allocated_passengers])

        response_text = (
            f"🎉 **Ticket Successfully Booked!**\n\n"
            f"• **PNR:** `{pnr}`\n"
            f"• **Train:** {self.selected_train.train_number} {self.selected_train.train_name}\n"
            f"• **Seats Allocated:** {pax_summary}\n"
            f"• **Date & Departure:** {self.journey_date} at {self.selected_train.departure_time}\n\n"
            f"📥 **Delivery Status:**\n"
            f"• PDF E-Ticket generated successfully!\n"
            f"• You can download the official ticket below or send it straight to WhatsApp.\n\n"
            f"Have a very pleasant and safe journey with Indian Railways!"
        )

        return AgentResponse(
            text=response_text,
            action_type="show_ticket",
            payload={
                "ticket": ticket_data,
                "pdf_filename": f"Ticket_{pnr}.pdf",
                "whatsapp_url": notifications["whatsapp_url"],
                "download_url": f"/api/tickets/download/Ticket_{pnr}.pdf"
            }
        )

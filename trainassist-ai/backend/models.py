from typing import List, Optional, Dict, Any
from pydantic import BaseModel, Field

class StationInfo(BaseModel):
    code: str
    name: str
    city: str

class ClassAvailability(BaseModel):
    class_code: str          # e.g., 'SL', '3A', '2A'
    class_name: str          # e.g., 'Sleeper', 'AC 3 Tier'
    status: str              # 'AVAILABLE', 'RAC', 'WL'
    seats: int               # number of available seats or WL queue number
    fare: int                # fare in INR
    wl_probability: Optional[float] = None  # Percentage e.g. 88.5
    wl_status_text: Optional[str] = None   # e.g. "High Chance (88%)"

class TrainInfo(BaseModel):
    train_number: str
    train_name: str
    from_station_code: str
    from_station_name: str
    to_station_code: str
    to_station_name: str
    departure_time: str
    arrival_time: str
    duration: str
    classes: Dict[str, ClassAvailability]

class Passenger(BaseModel):
    full_name: str = Field(..., description="Actual Full Name as stated in Government ID / Aadhaar Card")
    age: int = Field(..., ge=1, le=120)
    gender: str = Field(..., description="Male / Female / Transgender")
    berth_preference: str = Field(default="No Preference", description="Lower, Middle, Upper, Side Lower, Side Upper")

class BookingRequest(BaseModel):
    train_number: str
    train_name: str
    from_station: str
    to_station: str
    journey_date: str
    travel_class: str
    passengers: List[Passenger]
    contact_mobile: str = "9043579096"
    contact_email: Optional[str] = None

class TicketDetails(BaseModel):
    pnr: str
    train_number: str
    train_name: str
    from_station: str
    to_station: str
    journey_date: str
    departure_time: str
    arrival_time: str
    travel_class: str
    passengers: List[Dict[str, Any]]
    total_fare: float
    payment_mode: str = "UPI Dynamic QR"
    payment_status: str = "SUCCESS"
    booking_time: str
    download_url: Optional[str] = None

class AgentResponse(BaseModel):
    text: str
    action_type: str = "chat" # "chat", "show_trains", "ask_passengers", "show_payment_qr", "show_ticket"
    payload: Optional[Dict[str, Any]] = None

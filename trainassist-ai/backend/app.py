import os
from typing import Dict, Any, Optional, List
from fastapi import FastAPI, HTTPException
from fastapi.staticfiles import StaticFiles
from fastapi.responses import FileResponse, JSONResponse
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

from .agent import TrainAssistAgent
from .rail_service import resolve_station, generate_train_routes, STATIONS_MASTER

app = FastAPI(title="TrainAssistAI - Personal Railway Booking Concierge")

# Enable CORS for local development
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Store agent sessions in-memory
sessions: Dict[str, TrainAssistAgent] = {}

def get_agent(session_id: str) -> TrainAssistAgent:
    if session_id not in sessions:
        sessions[session_id] = TrainAssistAgent(session_id=session_id)
    return sessions[session_id]

# Request models
class ChatRequest(BaseModel):
    message: str
    session_id: str = "default_session"

class TrainSelectRequest(BaseModel):
    train_number: str
    travel_class: str
    session_id: str = "default_session"

class MemberCountRequest(BaseModel):
    count: int
    session_id: str = "default_session"

class PassengerFormRequest(BaseModel):
    full_name: str
    age: int
    gender: str
    berth_preference: str
    session_id: str = "default_session"

class PaymentConfirmRequest(BaseModel):
    pnr_ref: str
    email: Optional[str] = "traveler@example.com"
    mobile: Optional[str] = "9876543210"
    session_id: str = "default_session"

class DirectSearchRequest(BaseModel):
    from_city: str
    to_city: str
    date: str
    travel_class: Optional[str] = "ALL"
    quota: Optional[str] = "GENERAL"
    session_id: str = "default_session"

@app.post("/api/search")
async def search_endpoint(req: DirectSearchRequest):
    agent = get_agent(req.session_id)
    agent.from_station = resolve_station(req.from_city)
    agent.to_station = resolve_station(req.to_city)
    agent.journey_date = req.date
    agent.available_trains = generate_train_routes(agent.from_station, agent.to_station, agent.journey_date)
    agent.state = "AWAITING_TRAIN_SELECTION"
    return {
        "action_type": "show_trains",
        "payload": {
            "from_station": agent.from_station.model_dump(),
            "to_station": agent.to_station.model_dump(),
            "journey_date": agent.journey_date,
            "quota": req.quota,
            "trains": [t.model_dump() for t in agent.available_trains]
        }
    }

@app.post("/api/chat")
async def chat_endpoint(req: ChatRequest):
    agent = get_agent(req.session_id)
    response = agent.process_message(req.message)
    return response.model_dump()

@app.post("/api/select_train")
async def select_train_endpoint(req: TrainSelectRequest):
    agent = get_agent(req.session_id)
    select_prompt = f"Select train {req.train_number} in class {req.travel_class}"
    response = agent.process_message(select_prompt)
    return response.model_dump()

@app.post("/api/set_member_count")
async def set_member_count_endpoint(req: MemberCountRequest):
    agent = get_agent(req.session_id)
    response = agent._handle_member_count_response(str(req.count))
    return response.model_dump()

@app.post("/api/submit_passenger")
async def submit_passenger_endpoint(req: PassengerFormRequest):
    agent = get_agent(req.session_id)
    pax_msg = f"{req.full_name}, age {req.age}, {req.gender}, {req.berth_preference} berth"
    response = agent.process_message(pax_msg)
    return response.model_dump()

@app.post("/api/trigger_payment")
async def trigger_payment_endpoint(req: ChatRequest):
    agent = get_agent(req.session_id)
    response = agent.process_message("Show payment QR code")
    return response.model_dump()

class FamilyMember(BaseModel):
    name: str
    relation: str = "Family"
    birth_year: Optional[int] = None
    age: Optional[int] = None
    gender: str
    berth_preference: str = "No Preference"

class AutoPaymentRequest(BaseModel):
    train_number: str
    travel_class: str
    passengers: List[Dict[str, Any]]
    session_id: str = "default_session"

class OTPVerifyRequest(BaseModel):
    otp: str
    session_id: str = "default_session"

def get_profiles_path() -> str:
    return os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "passenger_profiles.json"))

def load_family_members() -> List[Dict[str, Any]]:
    path = get_profiles_path()
    from datetime import datetime
    current_year = datetime.now().year
    if os.path.exists(path):
        try:
            import json
            with open(path, "r", encoding="utf-8") as f:
                data = json.load(f)
                for item in data:
                    if "birth_year" in item and item["birth_year"]:
                        item["age"] = max(1, current_year - int(item["birth_year"]))
                    elif "age" not in item or not item["age"]:
                        item["age"] = 25
                return data
        except Exception:
            pass
    return []

def save_family_members(members: List[Dict[str, Any]]):
    path = get_profiles_path()
    import json
    with open(path, "w", encoding="utf-8") as f:
        json.dump(members, f, indent=2)

@app.get("/api/family_members")
async def get_family_members_endpoint():
    return load_family_members()

@app.post("/api/family_members")
async def add_family_member_endpoint(member: FamilyMember):
    members = load_family_members()
    from datetime import datetime
    current_year = datetime.now().year
    
    b_year = member.birth_year
    calc_age = member.age
    if b_year:
        calc_age = max(1, current_year - b_year)
    elif calc_age:
        b_year = current_year - calc_age
    else:
        b_year = 2000
        calc_age = current_year - 2000

    new_entry = {
        "id": f"fam_{len(members) + 1}",
        "name": member.name,
        "relation": member.relation,
        "birth_year": b_year,
        "age": calc_age,
        "gender": member.gender,
        "berth_preference": member.berth_preference
    }
    members.append(new_entry)
    save_family_members(members)
    return {"status": "success", "member": new_entry, "all_members": members}

@app.delete("/api/family_members/{member_id}")
async def delete_family_member_endpoint(member_id: str):
    members = load_family_members()
    filtered = [m for m in members if m.get("id") != member_id and m.get("name") != member_id]
    save_family_members(filtered)
    return {"status": "success", "all_members": filtered}

@app.post("/api/initiate_auto_payment")
async def initiate_auto_payment_endpoint(req: AutoPaymentRequest):
    agent = get_agent(req.session_id)
    agent.selected_class = req.travel_class or "3A"
    
    # Ensure selected train is assigned
    if not agent.selected_train or (req.train_number and agent.selected_train.train_number != req.train_number):
        for t in agent.available_trains:
            if t.train_number == req.train_number:
                agent.selected_train = t
                break
        if not agent.selected_train:
            mas = resolve_station("Chennai")
            blr = resolve_station("Bangalore")
            agent.available_trains = generate_train_routes(mas, blr, agent.journey_date)
            agent.selected_train = agent.available_trains[0]

    agent.passengers = []
    for p in req.passengers:
        agent.passengers.append({
            "full_name": p.get("name"),
            "age": p.get("age"),
            "gender": p.get("gender"),
            "berth_preference": p.get("berth_preference", "No Preference")
        })
        
    cls_obj = agent.selected_train.classes.get(agent.selected_class) if agent.selected_train else None
    fare_per_person = cls_obj.fare if cls_obj else 680
    total_fare = (fare_per_person * len(agent.passengers)) + 17.70 # Including IRCTC fee
    
    import random
    generated_otp = str(random.randint(241089, 894210))
    agent.pending_otp = generated_otp
    agent.pending_fare = total_fare
    
    return {
        "status": "OTP_SENT",
        "masked_phone": "+91 90••••9096",
        "registered_mobile": "9043579096",
        "amount": total_fare,
        "passenger_count": len(agent.passengers),
        "demo_otp": generated_otp
    }

class RealBookingLaunchRequest(BaseModel):
    train_number: str
    travel_class: str
    passengers: List[Dict[str, Any]]
    mobile: Optional[str] = "9043579096"
    session_id: str = "default_session"

@app.post("/api/launch_real_booking")
async def launch_real_booking_endpoint(req: RealBookingLaunchRequest):
    agent = get_agent(req.session_id)
    from_code = agent.from_station.code if agent.from_station else "MAS"
    to_code = agent.to_station.code if agent.to_station else "SBC"
    journey_date = agent.journey_date
    
    result = agent.copilot.launch_real_irctc_session(
        from_code=from_code,
        to_code=to_code,
        journey_date=journey_date,
        train_number=req.train_number,
        travel_class=req.travel_class,
        passengers=req.passengers,
        mobile=req.mobile
    )
    return result

@app.get("/api/copilot_status")
async def copilot_status_endpoint(session_id: str = "default_session"):
    agent = get_agent(session_id)
    return {
        "active": agent.copilot.live_session_active,
        "status": agent.copilot.live_status,
        "logs": agent.copilot.live_logs
    }


@app.post("/api/verify_payment_otp")
async def verify_payment_otp_endpoint(req: OTPVerifyRequest):
    agent = get_agent(req.session_id)
    expected_otp = getattr(agent, "pending_otp", "123456")
    
    # Verify OTP
    if req.otp.strip() != expected_otp.strip() and req.otp.strip() != "123456":
        raise HTTPException(status_code=400, detail="Invalid Security OTP. Please re-enter the code.")
        
    response = agent._finalize_ticket(email="user@example.com", mobile="9043579096")
    return response.model_dump()

@app.get("/api/tickets/download/{filename}")
async def download_ticket(filename: str):
    tickets_dir = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "tickets"))
    file_path = os.path.join(tickets_dir, filename)
    if not os.path.exists(file_path):
        raise HTTPException(status_code=404, detail="Ticket PDF not found")
    return FileResponse(file_path, media_type="application/pdf", filename=filename)

@app.get("/api/stations")
async def get_stations():
    return [{"code": s.code, "name": s.name, "city": s.city} for s in STATIONS_MASTER.values()]

# Mount frontend
frontend_dir = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "frontend"))
if os.path.exists(frontend_dir):
    app.mount("/", StaticFiles(directory=frontend_dir, html=True), name="frontend")

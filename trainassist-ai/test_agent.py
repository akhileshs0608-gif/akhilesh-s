import os
from backend.rail_service import resolve_station, generate_train_routes, calculate_wl_probability
from backend.ticket_delivery import generate_ticket_pdf
from backend.agent import TrainAssistAgent

def test_rail_service():
    print("Testing station resolution...")
    blr = resolve_station("Bangalore")
    mas = resolve_station("Chennai")
    assert blr.code in ["SBC", "YPR", "SMVB"], f"Unexpected BLR code {blr.code}"
    assert mas.code in ["MAS", "MS"], f"Unexpected MAS code {mas.code}"
    print(f"Station resolution passed: {blr.name} -> {mas.name}")

    print("Testing route & class availability generation...")
    trains = generate_train_routes(blr, mas, "2026-10-15")
    assert len(trains) > 0, "No trains generated"
    for t in trains:
        assert "SL" in t.classes or "3A" in t.classes
    print(f"Train generation passed ({len(trains)} trains found)")

    print("Testing Waiting List probability calculation...")
    prob_low_wl, text1 = calculate_wl_probability(5, "3A", 10)
    prob_high_wl, text2 = calculate_wl_probability(45, "3A", 10)
    assert prob_low_wl > prob_high_wl, f"Expected {prob_low_wl} > {prob_high_wl}"
    print(f"WL probability passed: WL 5 -> {prob_low_wl}% vs WL 45 -> {prob_high_wl}%")

def test_pdf_generation():
    print("Testing PDF ticket generation...")
    sample_ticket = {
        "pnr": "4521098472",
        "train_number": "12610",
        "train_name": "Chennai Central InterCity Superfast",
        "from_station": "KSR Bengaluru City (SBC)",
        "to_station": "Chennai Central (MAS)",
        "journey_date": "2026-10-15",
        "departure_time": "08:00",
        "arrival_time": "14:15",
        "travel_class": "3A - AC 3 Tier",
        "passengers": [{
            "name": "Deepak Kumar",
            "age": 28,
            "gender": "Male",
            "status": "CNF",
            "coach": "B2",
            "seat_number": 33,
            "berth_type": "Lower"
        }],
        "total_fare": 505.00
    }
    out_dir = os.path.join(os.path.dirname(__file__), "tickets")
    pdf_path = generate_ticket_pdf(sample_ticket, out_dir)
    assert os.path.exists(pdf_path), f"PDF was not generated at {pdf_path}"
    print(f"PDF Ticket generation passed: {pdf_path} ({os.path.getsize(pdf_path)} bytes)")

def test_conversational_agent():
    print("Testing Conversational Agent dialogue steps...")
    agent = TrainAssistAgent(session_id="test_run")
    
    # 1. Search inquiry
    resp1 = agent.process_message("From Bangalore to Chennai this Friday")
    assert resp1.action_type == "show_trains", f"Unexpected action {resp1.action_type}"
    print("Step 1 (Train Search) passed")

    # 2. Train selection
    resp2 = agent.process_message("Book 12610 in 3A")
    assert resp2.action_type == "ask_member_count", f"Unexpected action {resp2.action_type}"
    print("Step 2 (Ask Member Count) passed")

    # 3. Member count response (1 member / Just Owner)
    resp3 = agent.process_message("1 member")
    assert resp3.action_type == "show_payment_qr", f"Unexpected action {resp3.action_type}"
    print("Step 3 (Owner Auto-filled & Direct Safe UPI QR Code) passed")

    # 4. Confirm Payment & Deliver Ticket
    resp4 = agent.process_message("I have paid")
    assert resp4.action_type == "show_ticket", f"Unexpected action {resp4.action_type}"
    print("Step 4 (Ticket Finalized & Dispatched) passed")

if __name__ == "__main__":
    test_rail_service()
    test_pdf_generation()
    test_conversational_agent()
    print("\n All TrainAssistAI tests passed successfully!")

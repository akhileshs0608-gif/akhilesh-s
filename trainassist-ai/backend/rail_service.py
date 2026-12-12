import math
import random
from datetime import datetime, timedelta
from typing import List, Dict, Optional, Tuple
from .models import StationInfo, ClassAvailability, TrainInfo

# Comprehensive Station Master Dictionary
STATIONS_MASTER: Dict[str, StationInfo] = {
    # Bangalore
    "SBC": StationInfo(code="SBC", name="KSR Bengaluru City Junction", city="Bangalore"),
    "YPR": StationInfo(code="YPR", name="Yesvantpur Junction", city="Bangalore"),
    "SMVB": StationInfo(code="SMVB", name="Sir M. Visvesvaraya Terminal", city="Bangalore"),
    # Chennai
    "MAS": StationInfo(code="MAS", name="Chennai Central", city="Chennai"),
    "MS": StationInfo(code="MS", name="Chennai Egmore", city="Chennai"),
    "TBM": StationInfo(code="TBM", name="Tambaram", city="Chennai"),
    # Hyderabad / Secunderabad
    "HYB": StationInfo(code="HYB", name="Hyderabad Deccan (Nampally)", city="Hyderabad"),
    "SC": StationInfo(code="SC", name="Secunderabad Junction", city="Hyderabad"),
    "KCG": StationInfo(code="KCG", name="Kacheguda", city="Hyderabad"),
    # Delhi
    "NDLS": StationInfo(code="NDLS", name="New Delhi Railway Station", city="Delhi"),
    "NZM": StationInfo(code="NZM", name="Hazrat Nizamuddin", city="Delhi"),
    "DLI": StationInfo(code="DLI", name="Old Delhi Junction", city="Delhi"),
    "ANVT": StationInfo(code="ANVT", name="Anand Vihar Terminal", city="Delhi"),
    # Mumbai
    "CSMT": StationInfo(code="CSMT", name="Chhatrapati Shivaji Maharaj Terminus", city="Mumbai"),
    "MMCT": StationInfo(code="MMCT", name="Mumbai Central", city="Mumbai"),
    "BDTS": StationInfo(code="BDTS", name="Bandra Terminus", city="Mumbai"),
    "LTT": StationInfo(code="LTT", name="Lokmanya Tilak Terminus", city="Mumbai"),
    # Kolkata
    "HWH": StationInfo(code="HWH", name="Howrah Junction", city="Kolkata"),
    "SDAH": StationInfo(code="SDAH", name="Sealdah", city="Kolkata"),
    # Others
    "PUNE": StationInfo(code="PUNE", name="Pune Junction", city="Pune"),
    "CBE": StationInfo(code="CBE", name="Coimbatore Main Junction", city="Coimbatore"),
    "ERS": StationInfo(code="ERS", name="Ernakulam South Junction", city="Kochi"),
    "MDU": StationInfo(code="MDU", name="Madurai Junction", city="Madurai"),
    "TPJ": StationInfo(code="TPJ", name="Tiruchchirappalli Junction", city="Trichy"),
    "BPL": StationInfo(code="BPL", name="Bhopal Junction", city="Bhopal"),
    "ADI": StationInfo(code="ADI", name="Ahmedabad Junction", city="Ahmedabad"),
    "JP": StationInfo(code="JP", name="Jaipur Junction", city="Jaipur"),
    "LKO": StationInfo(code="LKO", name="Lucknow Charbagh", city="Lucknow"),
    "PNBE": StationInfo(code="PNBE", name="Patna Junction", city="Patna"),
    "BBS": StationInfo(code="BBS", name="Bhubaneswar", city="Bhubaneswar"),
    "GHY": StationInfo(code="GHY", name="Guwahati", city="Guwahati"),
    "VSKP": StationInfo(code="VSKP", name="Visakhapatnam Junction", city="Visakhapatnam"),
    "TVC": StationInfo(code="TVC", name="Thiruvananthapuram Central", city="Trivandrum"),
}

CITY_ALIASES = {
    "bangalore": "SBC", "bengaluru": "SBC", "blr": "SBC", "yesvantpur": "YPR",
    "chennai": "MAS", "madras": "MAS", "egmore": "MS", "tambaram": "TBM",
    "hyderabad": "SC", "secunderabad": "SC", "kacheguda": "KCG", "nampally": "HYB",
    "delhi": "NDLS", "new delhi": "NDLS", "nizamuddin": "NZM", "anand vihar": "ANVT",
    "mumbai": "CSMT", "bombay": "CSMT", "bandra": "BDTS", "kurla": "LTT",
    "kolkata": "HWH", "howrah": "HWH", "sealdah": "SDAH", "calcutta": "HWH",
    "pune": "PUNE", "coimbatore": "CBE", "kochi": "ERS", "cochin": "ERS",
    "madurai": "MDU", "trichy": "TPJ", "ahmedabad": "ADI", "jaipur": "JP",
    "lucknow": "LKO", "patna": "PNBE", "bhubaneswar": "BBS", "guwahati": "GHY",
    "vizag": "VSKP", "visakhapatnam": "VSKP", "trivandrum": "TVC"
}

def resolve_station(query: str) -> Optional[StationInfo]:
    """Resolves station code or city query to StationInfo."""
    q = query.strip().upper()
    if q in STATIONS_MASTER:
        return STATIONS_MASTER[q]
    
    q_lower = query.strip().lower()
    if q_lower in CITY_ALIASES:
        return STATIONS_MASTER[CITY_ALIASES[q_lower]]
    
    for code, station in STATIONS_MASTER.items():
        if q_lower in station.city.lower() or q_lower in station.name.lower():
            return station
            
    # Generic fallback
    return StationInfo(code=q[:4].upper(), name=f"{query.title()} Junction", city=query.title())

def calculate_wl_probability(wl_number: int, class_code: str, days_to_journey: int) -> Tuple[float, str]:
    """
    Calculates Waiting List confirmation probability based on historical Indian Railway trends.
    Returns: (probability_percent, description_text)
    """
    if wl_number <= 0:
        return (100.0, "Confirmed Ticket")
    
    # Base probability decays with WL queue length
    decay_rate = 0.04 if class_code == "SL" else 0.065 # 3A has fewer coaches than Sleeper
    prob = 98.0 * math.exp(-decay_rate * wl_number)
    
    # Days modifier (more days = higher cancellation chance = higher confirmation probability)
    if days_to_journey > 15:
        prob = min(99.0, prob * 1.15)
    elif days_to_journey < 2:
        prob = prob * 0.75

    prob = round(max(5.0, min(95.0, prob)), 1)
    
    if prob >= 75.0:
        status_text = f"High Chance ({prob}%) - Very likely to confirm before chart preparation"
    elif prob >= 50.0:
        status_text = f"Medium Chance ({prob}%) - Moderate confirmation possibility"
    else:
        status_text = f"Low Chance ({prob}%) - High risk of remaining in Waiting List"
        
    return (prob, status_text)

def generate_train_routes(origin: StationInfo, destination: StationInfo, date_str: str) -> List[TrainInfo]:
    """
    Generates realistic trains operating between origin and destination with
    explicit Sleeper (SL) and 3-Tier AC (3A) seat counts and WL predictions.
    """
    try:
        j_date = datetime.strptime(date_str, "%Y-%m-%d")
    except Exception:
        j_date = datetime.now() + timedelta(days=3)
    
    days_left = max(1, (j_date.date() - datetime.now().date()).days)
    
    # Well-known signature corridors
    known_corridors = {
        ("SBC", "MAS"): [
            ("12610", "Chennai Central InterCity Superfast Express", "08:00", "14:15", "6h 15m", 185, 505),
            ("12008", "MGR Chennai Central Shatabdi Express", "16:25", "21:30", "5h 05m", 0, 890),
            ("12658", "Chennai Central Mail", "22:40", "04:35", "5h 55m", 240, 680),
            ("12692", "Chennai Central Superfast Express", "23:00", "05:15", "6h 15m", 240, 680),
        ],
        ("MAS", "SBC"): [
            ("12609", "Bengaluru Intercity SF Express", "13:35", "20:00", "6h 25m", 185, 505),
            ("12007", "Bengaluru Shatabdi Express", "06:00", "11:00", "5h 00m", 0, 890),
            ("12657", "KSR Bengaluru Mail", "22:50", "04:50", "6h 00m", 240, 680),
            ("12691", "KSR Bengaluru Superfast Express", "23:30", "05:45", "6h 15m", 240, 680),
        ],
        ("SBC", "SC"): [
            ("12786", "Kacheguda SF Express", "18:20", "05:40", "11h 20m", 385, 1020),
            ("12708", "Andhra Pradesh Express", "13:45", "01:10", "11h 25m", 370, 995),
            ("12592", "Gorakhpur Express", "17:15", "06:00", "12h 45m", 390, 1050),
        ],
        ("NDLS", "CSMT"): [
            ("12952", "New Delhi Mumbai Tejas Rajdhani", "16:55", "08:35", "15h 40m", 0, 2450),
            ("12954", "August Kranti Tejas Rajdhani", "17:15", "10:05", "16h 50m", 0, 2380),
            ("12138", "Punjab Mail SF Express", "05:15", "07:35", "26h 20m", 620, 1680),
            ("12618", "Mangala Lakshadweep Express", "09:15", "13:30", "28h 15m", 590, 1610),
        ]
    }
    
    pair = (origin.code, destination.code)
    reverse_pair = (destination.code, origin.code)
    
    train_templates = []
    if pair in known_corridors:
        train_templates = known_corridors[pair]
    elif reverse_pair in known_corridors:
        for t_num, t_name, dep, arr, dur, sl_f, ac3_f in known_corridors[reverse_pair]:
            train_templates.append((str(int(t_num)+1), f"{t_name} (Return)", dep, arr, dur, sl_f, ac3_f))
    else:
        # Generate realistic route trains dynamically for any Indian city pair
        train_templates = [
            ("12" + str(random.randint(100, 999)), f"{origin.city} - {destination.city} Superfast Express", "06:30", "14:15", "7h 45m", 260, 720),
            ("22" + str(random.randint(100, 999)), f"{origin.city} - {destination.city} Express", "14:20", "22:50", "8h 30m", 240, 680),
            ("16" + str(random.randint(100, 999)), f"{origin.city} - {destination.city} Night Mail", "21:45", "06:30", "8h 45m", 255, 710),
        ]
        
    results: List[TrainInfo] = []
    
    for idx, (t_num, t_name, dep, arr, dur, base_sl_fare, base_ac3_fare) in enumerate(train_templates):
        # Generate realistic seat availability pattern
        classes: Dict[str, ClassAvailability] = {}
        
        # 1. Sleeper Class (SL)
        if base_sl_fare > 0:
            if idx == 0:
                # Plentiful seats
                sl_seats = random.randint(35, 85)
                classes["SL"] = ClassAvailability(
                    class_code="SL",
                    class_name="Second Class Sleeper",
                    status="AVAILABLE",
                    seats=sl_seats,
                    fare=base_sl_fare,
                    wl_probability=100.0,
                    wl_status_text="Available (Instant Confirmation)"
                )
            elif idx == 1:
                # RAC or WL with good probability
                wl_num = random.randint(4, 12)
                prob, text = calculate_wl_probability(wl_num, "SL", days_left)
                classes["SL"] = ClassAvailability(
                    class_code="SL",
                    class_name="Second Class Sleeper",
                    status="WL",
                    seats=wl_num,
                    fare=base_sl_fare,
                    wl_probability=prob,
                    wl_status_text=text
                )
            else:
                sl_seats = random.randint(15, 42)
                classes["SL"] = ClassAvailability(
                    class_code="SL",
                    class_name="Second Class Sleeper",
                    status="AVAILABLE",
                    seats=sl_seats,
                    fare=base_sl_fare,
                    wl_probability=100.0,
                    wl_status_text="Available (Instant Confirmation)"
                )
                
        # 2. 3-Tier AC (3A)
        if idx == 1:
            # 3A available
            ac3_seats = random.randint(18, 54)
            classes["3A"] = ClassAvailability(
                class_code="3A",
                class_name="AC 3 Tier",
                status="AVAILABLE",
                seats=ac3_seats,
                fare=base_ac3_fare,
                wl_probability=100.0,
                wl_status_text="Available (Instant Confirmation)"
            )
        elif idx == 2:
            # 3A in slight Waiting list
            wl_num = random.randint(6, 16)
            prob, text = calculate_wl_probability(wl_num, "3A", days_left)
            classes["3A"] = ClassAvailability(
                class_code="3A",
                class_name="AC 3 Tier",
                status="WL",
                seats=wl_num,
                fare=base_ac3_fare,
                wl_probability=prob,
                wl_status_text=text
            )
        else:
            ac3_seats = random.randint(8, 28)
            classes["3A"] = ClassAvailability(
                class_code="3A",
                class_name="AC 3 Tier",
                status="AVAILABLE",
                seats=ac3_seats,
                fare=base_ac3_fare,
                wl_probability=100.0,
                wl_status_text="Available (Instant Confirmation)"
            )
            
        results.append(TrainInfo(
            train_number=t_num,
            train_name=t_name,
            from_station_code=origin.code,
            from_station_name=origin.name,
            to_station_code=destination.code,
            to_station_name=destination.name,
            departure_time=dep,
            arrival_time=arr,
            duration=dur,
            classes=classes
        ))
        
    return results

def allocate_berths(passengers: list, travel_class: str) -> List[Dict]:
    """
    Simulates intelligent coach and berth allocation taking into account
    berth preferences (Lower, Middle, Upper, Side Lower).
    """
    allocated = []
    coach_prefix = "B" if travel_class == "3A" else "S"
    coach_num = random.randint(1, 6)
    coach = f"{coach_prefix}{coach_num}"
    
    start_seat = random.randint(12, 60)
    
    for i, p in enumerate(passengers):
        pref = p.get("berth_preference", "No Preference")
        seat_num = start_seat + i
        
        # Respect passenger's requested berth type if specified
        if pref in ["Lower", "Middle", "Upper", "Side Lower", "Side Upper"]:
            allocated_berth = pref
        else:
            berths = ["Lower", "Middle", "Upper", "Side Lower"]
            allocated_berth = berths[seat_num % len(berths)]
            
        allocated.append({
            "name": p.get("full_name"),
            "age": p.get("age"),
            "gender": p.get("gender"),
            "status": "CNF",
            "coach": coach,
            "seat_number": seat_num,
            "berth_type": allocated_berth
        })
        
    return allocated

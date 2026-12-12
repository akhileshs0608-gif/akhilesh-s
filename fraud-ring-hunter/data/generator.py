"""
Realistic Fintech Synthetic Data Generator with Planted Coordinated Fraud Rings.
Generates 15,000+ transactions, 2,000+ customers, 1,000+ cards, 600+ devices, 1,200+ IPs, and 120+ merchants.
"""
import random
import json
import sqlite3
from datetime import datetime, timedelta
from typing import List, Dict, Tuple
import numpy as np

from core.database import get_connection, init_database
from core.config import format_inr

# Seed for consistency and reproducibility
RANDOM_SEED = 42
random.seed(RANDOM_SEED)
np.random.seed(RANDOM_SEED)

FIRST_NAMES = [
    "Aarav", "Vihaan", "Aditya", "Sai", "Reyansh", "Arjun", "Kabir", "Rohan", "Vivaan", "Dev",
    "Priya", "Ananya", "Diya", "Isha", "Riya", "Sneha", "Kavya", "Pooja", "Neha", "Tanvi",
    "Vikram", "Rahul", "Karan", "Suresh", "Manish", "Gaurav", "Deepak", "Nikhil", "Amit", "Rajesh",
    "Meera", "Swati", "Shreya", "Simran", "Preeti", "Komal", "Divya", "Anjali", "Pallavi", "Bhavna"
]

LAST_NAMES = [
    "Sharma", "Verma", "Patel", "Mehta", "Iyer", "Nair", "Reddy", "Rao", "Joshi", "Kulkarni",
    "Singh", "Kumar", "Chopra", "Malhotra", "Kapoor", "Bhatia", "Bose", "Das", "Mukherjee", "Chatterjee",
    "Gupta", "Aggarwal", "Bansal", "Goel", "Mittal", "Saxena", "Sinha", "Mishra", "Pandey", "Trivedi"
]

CITIES = [
    "Mumbai", "Bengaluru", "Delhi NCR", "Hyderabad", "Pune", 
    "Chennai", "Kolkata", "Ahmedabad", "Jaipur", "Surat", "Chandigarh", "Lucknow"
]

DEVICE_TYPES = ["Mobile", "Desktop", "Tablet"]
DEVICE_OS = ["Android 14", "iOS 17", "Windows 11", "macOS Sonoma", "Android 13", "Ubuntu Linux"]
BROWSERS = ["Chrome Mobile", "Safari Mobile", "Chrome", "Firefox", "Edge", "Brave"]

MERCHANT_CATEGORIES = [
    ("Voltix Electronics", "Electronics"),
    ("Aura Gaming Credits", "Digital Goods"),
    ("Zeta Crypto Gateway", "Fintech / Crypto"),
    ("Prestige Jewels & Bullion", "Luxury Retail"),
    ("QuickPay Wallet Reload", "Digital Wallets"),
    ("FlyHigh Airlines", "Travel"),
    ("OmniKart Superstore", "E-Commerce"),
    ("Metro Dine Express", "Food & Dining"),
    ("Urban Fleet Cabs", "Rideshare"),
    ("Nexus Cloud Services", "SaaS Services"),
    ("StarLife Apparel", "Fashion Retail"),
    ("Apex Luxury Watches", "Luxury Retail")
]

PAYMENT_METHODS = ["UPI", "Credit Card", "Debit Card", "Net Banking"]

def generate_random_ip() -> str:
    """Generate realistic IPv4 address."""
    return f"{random.choice([103, 49, 157, 182, 117, 122, 14, 27])}.{random.randint(1, 254)}.{random.randint(1, 254)}.{random.randint(1, 254)}"

def generate_synthetic_dataset(num_customers: int = 2200, num_merchants: int = 130, 
                                target_transactions: int = 16000) -> Dict[str, int]:
    """Generate rich dataset into SQLite."""
    init_database()
    conn = get_connection()
    cursor = conn.cursor()

    # Clear existing data for clean baseline
    cursor.executescript("""
        DELETE FROM transactions;
        DELETE FROM customers;
        DELETE FROM merchants;
        DELETE FROM devices;
        DELETE FROM ips;
        DELETE FROM cards;
        DELETE FROM fraud_rings;
        DELETE FROM ring_members;
    """)

    print("Generating merchants...")
    merchants = []
    for i in range(1, num_merchants + 1):
        mid = f"M-{100 + i}"
        base_name, cat = random.choice(MERCHANT_CATEGORIES)
        m_name = f"{base_name} #{i}"
        city = random.choice(CITIES)
        risk = round(random.uniform(5.0, 45.0), 1)
        merchants.append((mid, m_name, cat, city, risk))
    
    # Boost risk for collusive merchants
    collusive_merchants = [f"M-204", f"M-115", f"M-308", f"M-102", f"M-188"]
    for i, m in enumerate(merchants):
        if m[0] in collusive_merchants:
            merchants[i] = (m[0], m[1], m[2], m[3], round(random.uniform(75.0, 92.0), 1))

    cursor.executemany("INSERT INTO merchants VALUES (?, ?, ?, ?, ?)", merchants)

    print("Generating devices and IPs...")
    devices = []
    for i in range(1, 700):
        did = f"DEV-{1000 + i}"
        devices.append((did, random.choice(DEVICE_TYPES), random.choice(DEVICE_OS), random.choice(BROWSERS)))
    cursor.executemany("INSERT INTO devices VALUES (?, ?, ?, ?)", devices)

    ips = []
    for i in range(1, 1400):
        ip = generate_random_ip()
        isp = random.choice(["Airtel Broadband", "Jio Fiber", "Tata Play Fiber", "ACT Fibernet", "Spectra"])
        city = random.choice(CITIES)
        is_vpn = 1 if random.random() < 0.08 else 0
        ips.append((ip, isp, city, "India", is_vpn))
    cursor.executemany("INSERT OR IGNORE INTO ips VALUES (?, ?, ?, ?, ?)", ips)

    cards = []
    for i in range(1, 1300):
        cid = f"CARD-{1000 + i}"
        ctype = random.choice(["Visa Platinum", "Mastercard Titanium", "RuPay Select", "Visa Signature"])
        bank = random.choice(["HDFC Bank", "ICICI Bank", "State Bank of India", "Axis Bank", "Kotak Bank"])
        last4 = f"{random.randint(1000, 9999)}"
        cards.append((cid, ctype, bank, last4))
    cursor.executemany("INSERT INTO cards VALUES (?, ?, ?, ?)", cards)

    print("Generating base customers...")
    customers = []
    for i in range(1, num_customers + 1):
        cust_id = f"C-{1000 + i}"
        name = f"{random.choice(FIRST_NAMES)} {random.choice(LAST_NAMES)}"
        email = f"{name.lower().replace(' ', '.')}{random.randint(10, 99)}@gmail.com"
        city = random.choice(CITIES)
        age_days = random.randint(15, 1200)
        created_at = (datetime.now() - timedelta(days=age_days)).strftime("%Y-%m-%d %H:%M:%S")
        customers.append((cust_id, name, email, city, created_at, age_days, 0.0, "LOW", None))
    
    cursor.executemany("INSERT INTO customers VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)", customers)

    # -------------------------------------------------------------
    # PLANT COORDINATED FRAUD RINGS
    # -------------------------------------------------------------
    print("Planting 18 realistic coordinated fraud rings...")
    fraud_rings_data = []
    ring_members_data = []
    planted_transactions = []

    base_time = datetime.now() - timedelta(days=7)

    # Ring templates configuration
    ring_configs = [
        {
            "id": "FR-1029",
            "name": "Apex Device Farm Syndicate",
            "pattern": "Device Farm & Emulators",
            "size": 17,
            "score": 94.0,
            "tier": "CRITICAL",
            "shared_devs": ["DEV-1092", "DEV-1093", "DEV-1094"],
            "shared_ips": ["103.45.12.88", "103.45.12.89"],
            "target_merchants": ["M-204"],
            "amount_range": (9950, 10050), # Structuring near ₹10k
            "burst_minutes": 15,
            "evidence": [
                "17 accounts share 3 physical Android emulator devices",
                "12 accounts operate from 2 identical proxy IP addresses",
                "Transactions executed in synchronized 30-second intervals",
                "Amounts structured tightly around ₹10,000 threshold (avg ₹9,990)",
                "94% of transaction volume targeted to Merchant M-204 (Voltix Electronics)",
                "Accounts registered with synthetic email patterns within 48h"
            ]
        },
        {
            "id": "FR-1031",
            "name": "Chronos Rapid Smurfing Cluster",
            "pattern": "Velocity Smurfing & Structuring",
            "size": 9,
            "score": 87.0,
            "tier": "HIGH",
            "shared_devs": ["DEV-1120", "DEV-1121"],
            "shared_ips": ["49.204.110.15"],
            "target_merchants": ["M-115"],
            "amount_range": (4980, 5020),
            "burst_minutes": 8,
            "evidence": [
                "9 customer accounts sharing a single high-speed proxy IP",
                "Rapid-fire bursts: 9 transactions completed within 8 minutes",
                "Unusually narrow amount variance (₹4,980 - ₹5,020)",
                "All funds funnelled into M-115 (Aura Gaming Credits)",
                "Shared card payment instrument rotated between 4 accounts"
            ]
        },
        {
            "id": "FR-1044",
            "name": "Phantom Mule Card Ring",
            "pattern": "Shared Card Mule Network",
            "size": 8,
            "score": 79.0,
            "tier": "HIGH",
            "shared_devs": ["DEV-1205"],
            "shared_ips": ["157.34.89.21", "157.34.89.22"],
            "target_merchants": ["M-308", "M-102"],
            "amount_range": (45000, 48500),
            "burst_minutes": 45,
            "evidence": [
                "8 accounts linked through shared virtual cards",
                "Single desktop device used across distinct customer credentials",
                "High-value crypto gateway transactions (₹45,000+)",
                "Sudden account reactivation after 180 days of dormancy"
            ]
        },
        {
            "id": "FR-1052",
            "name": "Geo-Hop Velocity Ring",
            "pattern": "Geographic Teleportation Anomaly",
            "size": 6,
            "score": 73.0,
            "tier": "HIGH",
            "shared_devs": ["DEV-1310"],
            "shared_ips": ["182.70.15.60"],
            "target_merchants": ["M-188"],
            "amount_range": (14500, 16000),
            "burst_minutes": 25,
            "evidence": [
                "Accounts registered across Mumbai and Delhi transacting simultaneously",
                "Impossible physical velocity: simultaneous transactions from Bengaluru IP",
                "Repeated transaction attempts after soft card declines",
                "Shared browser fingerprint and device resolution"
            ]
        },
        {
            "id": "FR-1065",
            "name": "Bust-Out Credit Harvest",
            "pattern": "New Account Bust-Out",
            "size": 11,
            "score": 88.0,
            "tier": "CRITICAL",
            "shared_devs": ["DEV-1401", "DEV-1402"],
            "shared_ips": ["117.211.8.99"],
            "target_merchants": ["M-102"],
            "amount_range": (72000, 78000),
            "burst_minutes": 30,
            "evidence": [
                "11 newly created accounts (< 5 days old) reaching maximum limits",
                "Targeting luxury jewellery merchant M-102 at off-peak hours (02:00 AM)",
                "2 shared mobile devices cycled across all 11 identities",
                "High failure rate followed by instant retry on alternative cards"
            ]
        },
    ]

    # Add 13 more programmatic rings to make 18 total rings
    pattern_pool = [
        ("Device Farm", (65, 82), "HIGH", (8000, 12000)),
        ("Proxy Network Cluster", (58, 75), "HIGH", (15000, 22000)),
        ("Structured Micro-Deposits", (45, 60), "MEDIUM", (950, 1050)),
        ("Merchant Collusion Syndicate", (80, 92), "CRITICAL", (35000, 60000)),
        ("Card Testing Ring", (35, 55), "MEDIUM", (100, 250)),
    ]

    for r_idx in range(6, 19):
        p_name, score_range, tier_name, amt_range = random.choice(pattern_pool)
        r_score = round(random.uniform(score_range[0], score_range[1]), 1)
        r_tier = tier_name
        r_size = random.randint(4, 10)
        ring_configs.append({
            "id": f"FR-{1070 + r_idx}",
            "name": f"Syndicate Alpha-{r_idx}",
            "pattern": p_name,
            "size": r_size,
            "score": r_score,
            "tier": r_tier,
            "shared_devs": [f"DEV-{1500 + r_idx}"],
            "shared_ips": [generate_random_ip()],
            "target_merchants": [f"M-{110 + r_idx}"],
            "amount_range": amt_range,
            "burst_minutes": random.randint(15, 60),
            "evidence": [
                f"{r_size} accounts sharing common device and proxy connection",
                f"Concentrated transaction flow into merchant M-{110 + r_idx}",
                "Behavioral anomaly score elevated across 90% of ring members",
                "Temporal proximity indicating automated or bot execution"
            ]
        })

    # Plant ring members and coordinated transactions
    cust_offset = 100
    txn_counter = 1000000

    for rcfg in ring_configs:
        rid = rcfg["id"]
        members = [f"C-{1000 + cust_offset + j}" for j in range(rcfg["size"])]
        cust_offset += rcfg["size"] + 5

        ring_total_amt = 0.0
        ring_susp_amt = 0.0

        # Update customers table with ring_id and elevated risk
        for cid in members:
            c_score = min(100.0, rcfg["score"] + random.uniform(-4, 3))
            c_tier = rcfg["tier"]
            cursor.execute("""
                UPDATE customers 
                SET ring_id = ?, risk_score = ?, risk_tier = ?
                WHERE customer_id = ?
            """, (rid, round(c_score, 1), c_tier, cid))
            ring_members_data.append((rid, cid, "Member"))

        # Generate ring burst transactions
        burst_start = base_time + timedelta(hours=random.randint(12, 120))
        shared_card = f"CARD-{random.randint(1000, 1100)}"
        
        for idx, cid in enumerate(members):
            # Each member makes 2-4 transactions
            tx_count = random.randint(2, 4)
            for t_i in range(tx_count):
                txn_counter += 1
                tx_id = f"TXN-{txn_counter}"
                tx_time = burst_start + timedelta(
                    minutes=random.uniform(0, rcfg["burst_minutes"]),
                    seconds=random.uniform(5, 55)
                )
                amt = round(random.uniform(rcfg["amount_range"][0], rcfg["amount_range"][1]), 2)
                dev = random.choice(rcfg["shared_devs"])
                ip = random.choice(rcfg["shared_ips"])
                merch = random.choice(rcfg["target_merchants"])
                card = shared_card if random.random() < 0.6 else f"CARD-{random.randint(1000, 1200)}"
                method = "UPI" if amt < 25000 else "Credit Card"
                status = "FAILED" if random.random() < 0.15 else "SUCCESS"
                loc = random.choice(CITIES)
                anomaly = round(random.uniform(0.75, 0.98), 3)

                planted_transactions.append((
                    tx_id, cid, merch, card, dev, ip, amt, 
                    tx_time.strftime("%Y-%m-%d %H:%M:%S"), loc, method, status,
                    random.randint(2, 20), 1, rid, anomaly
                ))
                ring_total_amt += amt
                ring_susp_amt += amt

        fraud_rings_data.append((
            rid,
            rcfg["name"],
            rcfg["pattern"],
            rcfg["size"],
            rcfg["score"],
            rcfg["tier"],
            round(ring_total_amt, 2),
            round(ring_susp_amt, 2),
            len(rcfg["shared_devs"]),
            len(rcfg["shared_ips"]),
            len(members), # shared relationships
            len(rcfg["target_merchants"]),
            "Detected",
            (burst_start + timedelta(hours=1)).strftime("%Y-%m-%d %H:%M:%S"),
            json.dumps(rcfg["evidence"])
        ))

    # -------------------------------------------------------------
    # GENERATE NORMAL TRANSACTIONS
    # -------------------------------------------------------------
    print("Generating background normal transactions...")
    normal_txns = []
    normal_txns_needed = target_transactions - len(planted_transactions)
    all_cust_ids = [f"C-{1000 + i}" for i in range(1, num_customers + 1)]
    normal_cust_ids = [c for c in all_cust_ids if c not in [m[1] for m in ring_members_data]]

    for i in range(normal_txns_needed):
        txn_counter += 1
        tx_id = f"TXN-{txn_counter}"
        cid = random.choice(normal_cust_ids)
        mid = f"M-{random.randint(101, 100 + num_merchants)}"
        card = f"CARD-{random.randint(1001, 2200)}"
        dev = f"DEV-{random.randint(1001, 1650)}"
        ip = generate_random_ip()
        
        # Log-normal distribution for realistic transaction amounts (₹50 to ₹15,000)
        amt = round(float(np.random.lognormal(mean=7.0, sigma=1.2)), 2)
        amt = max(50.0, min(85000.0, amt))
        
        tx_time = base_time + timedelta(
            days=random.uniform(0, 7),
            hours=random.uniform(0, 23),
            minutes=random.uniform(0, 59)
        )
        loc = random.choice(CITIES)
        method = random.choice(PAYMENT_METHODS)
        status = "FAILED" if random.random() < 0.05 else "SUCCESS"
        acc_age = random.randint(45, 900)
        anomaly = round(float(random.uniform(0.01, 0.35)), 3)

        normal_txns.append((
            tx_id, cid, mid, card, dev, ip, amt,
            tx_time.strftime("%Y-%m-%d %H:%M:%S"), loc, method, status,
            acc_age, 0, None, anomaly
        ))

    # Insert all generated data
    print("Writing transactions to SQLite...")
    all_txns = planted_transactions + normal_txns
    # Sort chronologically
    all_txns.sort(key=lambda x: x[7])

    cursor.executemany("INSERT INTO transactions VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)", all_txns)
    cursor.executemany("INSERT INTO fraud_rings VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)", fraud_rings_data)
    cursor.executemany("INSERT INTO ring_members VALUES (?, ?, ?)", ring_members_data)

    conn.commit()
    conn.close()

    print(f"Generation complete! Inserted {len(all_txns)} transactions, {len(fraud_rings_data)} fraud rings.")
    return {
        "transactions": len(all_txns),
        "fraud_rings": len(fraud_rings_data),
        "customers": num_customers,
        "merchants": num_merchants
    }

if __name__ == "__main__":
    generate_synthetic_dataset()

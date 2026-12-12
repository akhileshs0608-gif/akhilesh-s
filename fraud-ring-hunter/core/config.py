"""
Configuration and constants for Fraud Ring Hunter platform.
"""
from pathlib import Path
import os
from dotenv import load_dotenv

# Load environment variables
BASE_DIR = Path(__file__).resolve().parent.parent
load_dotenv(BASE_DIR / ".env")

# Database Path
DATA_DIR = BASE_DIR / "data_storage"
DATA_DIR.mkdir(exist_ok=True)
DB_PATH = DATA_DIR / "fraud_ring_hunter.db"
REPORTS_DIR = BASE_DIR / "generated_reports"
REPORTS_DIR.mkdir(exist_ok=True)

# API Keys
GEMINI_API_KEY = os.getenv("GEMINI_API_KEY", "").strip()

# Risk Scoring Weights (Total = 100)
RISK_WEIGHTS = {
    "shared_device": 25,
    "shared_ip": 20,
    "similar_amount": 15,
    "rapid_transactions": 15,
    "unusual_merchant": 10,
    "geographic_anomaly": 10,
    "historical_signal": 5,
}

# Risk Thresholds
RISK_TIERS = {
    "LOW": (0, 30, "#10B981", "LOW RISK"),
    "MEDIUM": (31, 60, "#F59E0B", "MEDIUM RISK"),
    "HIGH": (61, 80, "#F97316", "HIGH RISK"),
    "CRITICAL": (81, 100, "#EF4444", "CRITICAL RISK"),
}

# Graph Node Entity Colors
ENTITY_COLORS = {
    "customer": "#3B82F6",         # Sapphire Blue
    "customer_high_risk": "#EF4444",# Crimson Red
    "device": "#F59E0B",           # Amber
    "ip": "#8B5CF6",               # Violet Purple
    "card": "#EAB308",             # Goldenrod
    "merchant": "#10B981",         # Emerald Green
    "transaction": "#64748B",      # Slate Grey
}

ENTITY_ICONS = {
    "customer": "👤",
    "device": "📱",
    "ip": "🌐",
    "card": "💳",
    "merchant": "🏪",
    "transaction": "💸",
    "fraud_ring": "🕸️",
}

# Currency Formatter
def format_inr(amount: float) -> str:
    """Format amount in Indian Rupees with Lakhs and Crores notations."""
    if amount is None:
        return "₹0"
    amount = float(amount)
    if amount >= 10000000:
        return f"₹{amount / 10000000:.2f} Cr"
    elif amount >= 100000:
        return f"₹{amount / 100000:.2f} Lakhs"
    elif amount >= 1000:
        return f"₹{amount:,.0f}"
    else:
        return f"₹{amount:.2f}"

def get_risk_tier(score: float) -> dict:
    """Classify score into Low, Medium, High, Critical."""
    score = max(0, min(100, round(float(score))))
    for tier, (low, high, color, label) in RISK_TIERS.items():
        if low <= score <= high:
            return {
                "tier": tier,
                "score": score,
                "color": color,
                "label": label,
            }
    return {
        "tier": "CRITICAL",
        "score": score,
        "color": "#EF4444",
        "label": "CRITICAL RISK",
    }

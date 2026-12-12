"""
Data models and schemas for Fraud Ring Hunter.
"""
from dataclasses import dataclass, field
from typing import List, Dict, Optional, Any
from datetime import datetime

@dataclass
class Transaction:
    transaction_id: str
    customer_id: str
    merchant_id: str
    card_id: str
    device_id: str
    ip_address: str
    amount: float
    timestamp: str
    location: str
    payment_method: str
    transaction_status: str
    account_age_days: int
    is_fraud_ring: int = 0
    ring_id: Optional[str] = None
    anomaly_score: float = 0.0

@dataclass
class CustomerProfile:
    customer_id: str
    name: str
    email: str
    registered_city: str
    created_at: str
    account_age_days: int
    risk_score: float = 0.0
    risk_tier: str = "LOW"
    ring_id: Optional[str] = None
    transaction_count: int = 0
    total_spend: float = 0.0
    device_count: int = 0
    ip_count: int = 0
    card_count: int = 0

@dataclass
class RingEvidence:
    shared_device_score: float
    shared_ip_score: float
    similar_amount_score: float
    rapid_transactions_score: float
    unusual_merchant_score: float
    geographic_anomaly_score: float
    historical_signal_score: float
    total_score: float
    risk_tier: str
    evidence_points: List[str] = field(default_factory=list)

@dataclass
class FraudRing:
    ring_id: str
    name: str
    pattern_type: str            # e.g., "Device Farm", "Velocity Smurfing", "Card Mule Cluster"
    member_count: int
    risk_score: float
    risk_tier: str
    total_amount: float
    suspicious_amount: float
    shared_devices: int
    shared_ips: int
    shared_cards: int
    targeted_merchants: int
    status: str                 # "Detected", "Under Investigation", "Escalated", "Confirmed"
    created_at: str
    evidence_points: List[str] = field(default_factory=list)
    member_customer_ids: List[str] = field(default_factory=list)

@dataclass
class InvestigationReport:
    report_id: str
    ring_id: str
    timestamp: str
    risk_score: float
    risk_tier: str
    executive_summary: str
    accounts_involved: int
    total_transactions: int
    suspicious_transactions: int
    suspicious_amount: float
    shared_devices: List[str]
    shared_ips: List[str]
    key_evidence: List[str]
    ai_assessment: str
    recommended_action: str
    investigator_notes: Optional[str] = None

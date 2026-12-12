"""
Investigation Tools for the AI Fraud Investigation Agent.
Provides 9 live tools that query database and graph structures.
"""
from typing import Dict, Any, List, Optional
import json
import pandas as pd
from datetime import datetime

from core.database import get_connection
from core.config import format_inr
from scoring.risk_scorer import FraudRingScorer

def get_customer_profile(customer_id: str) -> Dict[str, Any]:
    """
    Retrieve comprehensive customer profile, registration history, risk score, and entity counts.
    """
    conn = get_connection()
    try:
        row = conn.execute("SELECT * FROM customers WHERE customer_id = ?", (customer_id,)).fetchone()
        if not row:
            return {"status": "error", "message": f"Customer '{customer_id}' not found."}
        
        c = dict(row)
        # Compute entity connections
        tx_stats = conn.execute("""
            SELECT COUNT(*) as txn_count, 
                   COALESCE(SUM(amount), 0.0) as total_spent,
                   COUNT(DISTINCT device_id) as dev_count,
                   COUNT(DISTINCT ip_address) as ip_count,
                   COUNT(DISTINCT card_id) as card_count,
                   COUNT(DISTINCT merchant_id) as merch_count
            FROM transactions 
            WHERE customer_id = ?
        """, (customer_id,)).fetchone()

        c["transaction_count"] = tx_stats["txn_count"]
        c["total_spent"] = tx_stats["total_spent"]
        c["total_spent_formatted"] = format_inr(tx_stats["total_spent"])
        c["device_count"] = tx_stats["dev_count"]
        c["ip_count"] = tx_stats["ip_count"]
        c["card_count"] = tx_stats["card_count"]
        c["merchant_count"] = tx_stats["merch_count"]

        return {"status": "success", "profile": c}
    finally:
        conn.close()

def get_transaction_history(customer_id: Optional[str] = None, ring_id: Optional[str] = None, limit: int = 15) -> Dict[str, Any]:
    """
    Retrieve transaction records for a customer or an entire fraud ring.
    """
    conn = get_connection()
    try:
        if ring_id:
            query = "SELECT * FROM transactions WHERE ring_id = ? ORDER BY timestamp DESC LIMIT ?"
            params = (ring_id, limit)
        elif customer_id:
            query = "SELECT * FROM transactions WHERE customer_id = ? ORDER BY timestamp DESC LIMIT ?"
            params = (customer_id, limit)
        else:
            query = "SELECT * FROM transactions ORDER BY timestamp DESC LIMIT ?"
            params = (limit,)

        rows = conn.execute(query, params).fetchall()
        txns = []
        for r in rows:
            t = dict(r)
            t["amount_formatted"] = format_inr(t["amount"])
            txns.append(t)

        return {
            "status": "success",
            "count": len(txns),
            "transactions": txns
        }
    finally:
        conn.close()

def get_device_connections(device_id: str) -> Dict[str, Any]:
    """
    Retrieve all customer accounts, transactions, and hardware specs associated with a device.
    """
    conn = get_connection()
    try:
        dev_row = conn.execute("SELECT * FROM devices WHERE device_id = ?", (device_id,)).fetchone()
        dev_info = dict(dev_row) if dev_row else {"device_id": device_id}

        # Find connected customers
        cust_rows = conn.execute("""
            SELECT DISTINCT t.customer_id, c.name, c.risk_score, c.risk_tier, c.ring_id
            FROM transactions t
            LEFT JOIN customers c ON t.customer_id = c.customer_id
            WHERE t.device_id = ?
        """, (device_id,)).fetchall()

        connected_custs = [dict(r) for r in cust_rows]
        
        # Transaction count
        txn_count = conn.execute("SELECT COUNT(*) FROM transactions WHERE device_id = ?", (device_id,)).fetchone()[0]

        return {
            "status": "success",
            "device_id": device_id,
            "hardware_specs": dev_info,
            "connected_accounts_count": len(connected_custs),
            "connected_accounts": connected_custs,
            "total_transactions": txn_count,
            "is_suspicious_sharing": len(connected_custs) >= 3
        }
    finally:
        conn.close()

def get_ip_connections(ip_address: str) -> Dict[str, Any]:
    """
    Retrieve all customer accounts, ISP details, and transactions originating from an IP address.
    """
    conn = get_connection()
    try:
        ip_row = conn.execute("SELECT * FROM ips WHERE ip_address = ?", (ip_address,)).fetchone()
        ip_info = dict(ip_row) if ip_row else {"ip_address": ip_address}

        cust_rows = conn.execute("""
            SELECT DISTINCT t.customer_id, c.name, c.risk_score, c.risk_tier, c.ring_id
            FROM transactions t
            LEFT JOIN customers c ON t.customer_id = c.customer_id
            WHERE t.ip_address = ?
        """, (ip_address,)).fetchall()

        connected_custs = [dict(r) for r in cust_rows]
        txn_count = conn.execute("SELECT COUNT(*) FROM transactions WHERE ip_address = ?", (ip_address,)).fetchone()[0]

        return {
            "status": "success",
            "ip_address": ip_address,
            "network_details": ip_info,
            "connected_accounts_count": len(connected_custs),
            "connected_accounts": connected_custs,
            "total_transactions": txn_count,
            "is_suspicious_sharing": len(connected_custs) >= 3
        }
    finally:
        conn.close()

def get_merchant_connections(merchant_id: str) -> Dict[str, Any]:
    """
    Retrieve merchant details, volume, and customer risk concentration.
    """
    conn = get_connection()
    try:
        m_row = conn.execute("SELECT * FROM merchants WHERE merchant_id = ?", (merchant_id,)).fetchone()
        if not m_row:
            return {"status": "error", "message": f"Merchant '{merchant_id}' not found."}
        
        m_info = dict(m_row)

        stats = conn.execute("""
            SELECT COUNT(*) as txn_count,
                   COALESCE(SUM(amount), 0.0) as total_volume,
                   COUNT(DISTINCT customer_id) as distinct_customers
            FROM transactions
            WHERE merchant_id = ?
        """, (merchant_id,)).fetchone()

        # Check high-risk customer ratio
        high_risk_custs = conn.execute("""
            SELECT COUNT(DISTINCT t.customer_id)
            FROM transactions t
            JOIN customers c ON t.customer_id = c.customer_id
            WHERE t.merchant_id = ? AND c.risk_tier IN ('HIGH', 'CRITICAL')
        """, (merchant_id,)).fetchone()[0]

        m_info["transaction_count"] = stats["txn_count"]
        m_info["total_volume"] = stats["total_volume"]
        m_info["total_volume_formatted"] = format_inr(stats["total_volume"])
        m_info["distinct_customers"] = stats["distinct_customers"]
        m_info["high_risk_customers"] = high_risk_custs
        m_info["high_risk_percentage"] = round((high_risk_custs / max(1, stats["distinct_customers"])) * 100, 1)

        return {"status": "success", "merchant": m_info}
    finally:
        conn.close()

def get_related_accounts(account_id: str) -> Dict[str, Any]:
    """
    Uncover all 1st-degree connected accounts sharing Devices, IPs, or Cards with the specified customer.
    """
    conn = get_connection()
    try:
        # Find shared devices
        devices_used = [r[0] for r in conn.execute("SELECT DISTINCT device_id FROM transactions WHERE customer_id = ?", (account_id,)).fetchall()]
        shared_dev_accounts = []
        if devices_used:
            pl = ",".join(["?"] * len(devices_used))
            rows = conn.execute(f"SELECT DISTINCT customer_id FROM transactions WHERE device_id IN ({pl}) AND customer_id != ?", (*devices_used, account_id)).fetchall()
            shared_dev_accounts = [r[0] for r in rows]

        # Find shared IPs
        ips_used = [r[0] for r in conn.execute("SELECT DISTINCT ip_address FROM transactions WHERE customer_id = ?", (account_id,)).fetchall()]
        shared_ip_accounts = []
        if ips_used:
            pl = ",".join(["?"] * len(ips_used))
            rows = conn.execute(f"SELECT DISTINCT customer_id FROM transactions WHERE ip_address IN ({pl}) AND customer_id != ?", (*ips_used, account_id)).fetchall()
            shared_ip_accounts = [r[0] for r in rows]

        # Find shared Cards
        cards_used = [r[0] for r in conn.execute("SELECT DISTINCT card_id FROM transactions WHERE customer_id = ?", (account_id,)).fetchall()]
        shared_card_accounts = []
        if cards_used:
            pl = ",".join(["?"] * len(cards_used))
            rows = conn.execute(f"SELECT DISTINCT customer_id FROM transactions WHERE card_id IN ({pl}) AND customer_id != ?", (*cards_used, account_id)).fetchall()
            shared_card_accounts = [r[0] for r in rows]

        all_related = list(set(shared_dev_accounts + shared_ip_accounts + shared_card_accounts))

        return {
            "status": "success",
            "source_account": account_id,
            "total_related_accounts": len(all_related),
            "related_accounts": all_related,
            "shared_via_device": shared_dev_accounts,
            "shared_via_ip": shared_ip_accounts,
            "shared_via_card": shared_card_accounts
        }
    finally:
        conn.close()

def calculate_fraud_score(ring_id: str) -> Dict[str, Any]:
    """
    Execute the 0-100 scoring model for a fraud ring, returning score, tier, breakdown, and evidence.
    """
    return FraudRingScorer.calculate_for_ring_id(ring_id)

def get_fraud_ring(ring_id: str) -> Dict[str, Any]:
    """
    Retrieve comprehensive fraud ring record, members, infrastructure counts, and status.
    """
    conn = get_connection()
    try:
        row = conn.execute("SELECT * FROM fraud_rings WHERE ring_id = ?", (ring_id,)).fetchone()
        if not row:
            return {"status": "error", "message": f"Fraud Ring '{ring_id}' not found."}
        
        d = dict(row)
        d["evidence"] = json.loads(d["evidence_json"]) if d["evidence_json"] else []
        d["suspicious_amount_formatted"] = format_inr(d["suspicious_amount"])
        
        # Get member details
        members = conn.execute("""
            SELECT m.customer_id, m.role_in_ring, c.name, c.risk_score, c.risk_tier, c.registered_city
            FROM ring_members m
            LEFT JOIN customers c ON m.customer_id = c.customer_id
            WHERE m.ring_id = ?
        """, (ring_id,)).fetchall()
        
        d["members"] = [dict(m) for m in members]
        return {"status": "success", "ring": d}
    finally:
        conn.close()

def generate_investigation_report(ring_id: str) -> Dict[str, Any]:
    """
    Compile complete executive investigation report for a fraud ring.
    """
    ring_data = get_fraud_ring(ring_id)
    if ring_data.get("status") != "success":
        return ring_data

    ring = ring_data["ring"]
    score_data = calculate_fraud_score(ring_id)

    # Fetch infrastructure details
    conn = get_connection()
    try:
        dev_rows = conn.execute("SELECT DISTINCT device_id FROM transactions WHERE ring_id = ?", (ring_id,)).fetchall()
        ip_rows = conn.execute("SELECT DISTINCT ip_address FROM transactions WHERE ring_id = ?", (ring_id,)).fetchall()
        card_rows = conn.execute("SELECT DISTINCT card_id FROM transactions WHERE ring_id = ?", (ring_id,)).fetchall()
        merch_rows = conn.execute("SELECT DISTINCT merchant_id FROM transactions WHERE ring_id = ?", (ring_id,)).fetchall()

        shared_devs = [r[0] for r in dev_rows]
        shared_ips = [r[0] for r in ip_rows]
        shared_cards = [r[0] for r in card_rows]
        target_merchs = [r[0] for r in merch_rows]

        tx_count = conn.execute("SELECT COUNT(*) FROM transactions WHERE ring_id = ?", (ring_id,)).fetchone()[0]
        susp_tx_count = conn.execute("SELECT COUNT(*) FROM transactions WHERE ring_id = ? AND (is_fraud_ring=1 OR anomaly_score>0.7)", (ring_id,)).fetchone()[0]

        report = {
            "status": "success",
            "report_id": f"SAR-{ring_id}-{datetime.now().strftime('%Y%m%d%H%M')}",
            "ring_id": ring_id,
            "ring_name": ring["name"],
            "pattern_type": ring["pattern_type"],
            "risk_score": ring["risk_score"],
            "risk_tier": ring["risk_tier"],
            "ascii_bar": score_data.get("ascii_bar", ""),
            "accounts_involved": ring["member_count"],
            "transactions_analyzed": tx_count,
            "suspicious_transactions": susp_tx_count,
            "suspicious_amount": ring["suspicious_amount"],
            "suspicious_amount_formatted": ring["suspicious_amount_formatted"],
            "connected_infrastructure": {
                "devices": shared_devs,
                "ip_addresses": shared_ips,
                "cards": shared_cards,
                "merchants": target_merchs,
            },
            "key_evidence": score_data.get("evidence", ring.get("evidence", [])),
            "ai_assessment": f"High probability of coordinated fraudulent activity matching the '{ring['pattern_type']}' topology. Multiple seemingly independent customer accounts share critical hardware fingerprints and network infrastructure.",
            "recommended_action": "Escalate the cluster for immediate manual SAR filing and enforce temporary multi-factor authorization locks across all connected accounts."
        }
        return report
    finally:
        conn.close()

# Tool Registry map for agent dispatch
INVESTIGATION_TOOLS = {
    "get_customer_profile": get_customer_profile,
    "get_transaction_history": get_transaction_history,
    "get_device_connections": get_device_connections,
    "get_ip_connections": get_ip_connections,
    "get_merchant_connections": get_merchant_connections,
    "get_related_accounts": get_related_accounts,
    "calculate_fraud_score": calculate_fraud_score,
    "get_fraud_ring": get_fraud_ring,
    "generate_investigation_report": generate_investigation_report,
}

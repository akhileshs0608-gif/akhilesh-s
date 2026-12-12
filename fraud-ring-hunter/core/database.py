"""
Database connection, schema initialization, and query helpers for SQLite.
"""
import sqlite3
import json
from typing import List, Dict, Any, Optional
import pandas as pd
from core.config import DB_PATH

def get_connection() -> sqlite3.Connection:
    """Get SQLite database connection with row factory."""
    conn = sqlite3.connect(str(DB_PATH), timeout=30.0)
    conn.row_factory = sqlite3.Row
    return conn

def init_database():
    """Create tables and indexes if they do not exist."""
    conn = get_connection()
    cursor = conn.cursor()

    cursor.executescript("""
    CREATE TABLE IF NOT EXISTS customers (
        customer_id TEXT PRIMARY KEY,
        name TEXT,
        email TEXT,
        registered_city TEXT,
        created_at TEXT,
        account_age_days INTEGER,
        risk_score REAL DEFAULT 0.0,
        risk_tier TEXT DEFAULT 'LOW',
        ring_id TEXT
    );

    CREATE TABLE IF NOT EXISTS merchants (
        merchant_id TEXT PRIMARY KEY,
        name TEXT,
        category TEXT,
        city TEXT,
        risk_score REAL DEFAULT 0.0
    );

    CREATE TABLE IF NOT EXISTS devices (
        device_id TEXT PRIMARY KEY,
        device_type TEXT,
        os TEXT,
        browser TEXT
    );

    CREATE TABLE IF NOT EXISTS ips (
        ip_address TEXT PRIMARY KEY,
        isp TEXT,
        city TEXT,
        country TEXT,
        is_vpn_proxy INTEGER DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS cards (
        card_id TEXT PRIMARY KEY,
        card_type TEXT,
        issuing_bank TEXT,
        last4 TEXT
    );

    CREATE TABLE IF NOT EXISTS transactions (
        transaction_id TEXT PRIMARY KEY,
        customer_id TEXT,
        merchant_id TEXT,
        card_id TEXT,
        device_id TEXT,
        ip_address TEXT,
        amount REAL,
        timestamp TEXT,
        location TEXT,
        payment_method TEXT,
        transaction_status TEXT,
        account_age_days INTEGER,
        is_fraud_ring INTEGER DEFAULT 0,
        ring_id TEXT,
        anomaly_score REAL DEFAULT 0.0
    );

    CREATE TABLE IF NOT EXISTS fraud_rings (
        ring_id TEXT PRIMARY KEY,
        name TEXT,
        pattern_type TEXT,
        member_count INTEGER,
        risk_score REAL,
        risk_tier TEXT,
        total_amount REAL,
        suspicious_amount REAL,
        shared_devices INTEGER,
        shared_ips INTEGER,
        shared_cards INTEGER,
        targeted_merchants INTEGER,
        status TEXT,
        created_at TEXT,
        evidence_json TEXT
    );

    CREATE TABLE IF NOT EXISTS ring_members (
        ring_id TEXT,
        customer_id TEXT,
        role_in_ring TEXT,
        PRIMARY KEY (ring_id, customer_id)
    );

    CREATE TABLE IF NOT EXISTS investigation_reports (
        report_id TEXT PRIMARY KEY,
        ring_id TEXT,
        timestamp TEXT,
        risk_score REAL,
        risk_tier TEXT,
        executive_summary TEXT,
        accounts_involved INTEGER,
        total_transactions INTEGER,
        suspicious_transactions INTEGER,
        suspicious_amount REAL,
        devices_json TEXT,
        ips_json TEXT,
        evidence_json TEXT,
        ai_assessment TEXT,
        recommended_action TEXT,
        investigator_notes TEXT
    );

    -- Create Indexes for lightning fast queries
    CREATE INDEX IF NOT EXISTS idx_txn_cust ON transactions(customer_id);
    CREATE INDEX IF NOT EXISTS idx_txn_merch ON transactions(merchant_id);
    CREATE INDEX IF NOT EXISTS idx_txn_dev ON transactions(device_id);
    CREATE INDEX IF NOT EXISTS idx_txn_ip ON transactions(ip_address);
    CREATE INDEX IF NOT EXISTS idx_txn_card ON transactions(card_id);
    CREATE INDEX IF NOT EXISTS idx_txn_ring ON transactions(ring_id);
    CREATE INDEX IF NOT EXISTS idx_txn_time ON transactions(timestamp);
    CREATE INDEX IF NOT EXISTS idx_cust_ring ON customers(ring_id);
    """)

    conn.commit()
    conn.close()

def is_database_seeded() -> bool:
    """Check if database already contains data."""
    if not DB_PATH.exists():
        return False
    try:
        conn = get_connection()
        count = conn.execute("SELECT COUNT(*) FROM transactions").fetchone()[0]
        conn.close()
        return count > 1000
    except Exception:
        return False

def get_dashboard_kpis() -> Dict[str, Any]:
    """Calculate high-level KPI metrics for the executive dashboard."""
    conn = get_connection()
    try:
        total_txns = conn.execute("SELECT COUNT(*) FROM transactions").fetchone()[0]
        successful_txns = conn.execute("SELECT COUNT(*) FROM transactions WHERE transaction_status='SUCCESS'").fetchone()[0]
        failed_txns = conn.execute("SELECT COUNT(*) FROM transactions WHERE transaction_status='FAILED'").fetchone()[0]
        
        suspicious_txns = conn.execute("SELECT COUNT(*) FROM transactions WHERE is_fraud_ring=1 OR anomaly_score > 0.70").fetchone()[0]
        fraud_rings_count = conn.execute("SELECT COUNT(*) FROM fraud_rings").fetchone()[0]
        critical_rings = conn.execute("SELECT COUNT(*) FROM fraud_rings WHERE risk_tier='CRITICAL'").fetchone()[0]
        high_risk_rings = conn.execute("SELECT COUNT(*) FROM fraud_rings WHERE risk_tier='HIGH'").fetchone()[0]
        
        suspicious_amount = conn.execute("SELECT SUM(amount) FROM transactions WHERE is_fraud_ring=1 OR anomaly_score > 0.70").fetchone()[0] or 0.0
        total_volume = conn.execute("SELECT SUM(amount) FROM transactions").fetchone()[0] or 0.0
        
        high_risk_customers = conn.execute("SELECT COUNT(*) FROM customers WHERE risk_tier IN ('HIGH', 'CRITICAL')").fetchone()[0]
        high_risk_merchants = conn.execute("SELECT COUNT(*) FROM merchants WHERE risk_score > 60").fetchone()[0]
        
        return {
            "total_transactions": total_txns,
            "successful_transactions": successful_txns,
            "failed_transactions": failed_txns,
            "suspicious_transactions": suspicious_txns,
            "fraud_rings": fraud_rings_count,
            "critical_rings": critical_rings,
            "high_risk_rings": high_risk_rings,
            "suspicious_amount": suspicious_amount,
            "total_volume": total_volume,
            "high_risk_customers": high_risk_customers,
            "high_risk_merchants": high_risk_merchants,
        }
    finally:
        conn.close()

def get_recent_fraud_rings(limit: int = 10) -> List[Dict[str, Any]]:
    """Fetch top fraud rings ordered by risk score descending."""
    conn = get_connection()
    try:
        rows = conn.execute("""
            SELECT ring_id, name, pattern_type, member_count, risk_score, risk_tier, 
                   total_amount, suspicious_amount, shared_devices, shared_ips, 
                   targeted_merchants, status, created_at, evidence_json
            FROM fraud_rings
            ORDER BY risk_score DESC
            LIMIT ?
        """, (limit,)).fetchall()
        
        result = []
        for r in rows:
            d = dict(r)
            d["evidence"] = json.loads(d["evidence_json"]) if d["evidence_json"] else []
            result.append(d)
        return result
    finally:
        conn.close()

def get_all_fraud_rings() -> List[Dict[str, Any]]:
    """Fetch all detected fraud rings."""
    return get_recent_fraud_rings(limit=100)

def get_ring_by_id(ring_id: str) -> Optional[Dict[str, Any]]:
    """Fetch single fraud ring by ID."""
    conn = get_connection()
    try:
        row = conn.execute("SELECT * FROM fraud_rings WHERE ring_id = ?", (ring_id,)).fetchone()
        if not row:
            return None
        d = dict(row)
        d["evidence"] = json.loads(d["evidence_json"]) if d["evidence_json"] else []
        
        # Get member IDs
        members = conn.execute("SELECT customer_id, role_in_ring FROM ring_members WHERE ring_id = ?", (ring_id,)).fetchall()
        d["members"] = [dict(m) for m in members]
        return d
    finally:
        conn.close()

def query_transactions(limit: int = 200, ring_id: Optional[str] = None, customer_id: Optional[str] = None, 
                       min_anomaly: float = 0.0, status: Optional[str] = None, 
                       search: Optional[str] = None) -> pd.DataFrame:
    """Query transactions dataframe with multiple filters."""
    conn = get_connection()
    try:
        query = ["SELECT * FROM transactions WHERE 1=1"]
        params = []

        if ring_id:
            query.append("AND ring_id = ?")
            params.append(ring_id)
        if customer_id:
            query.append("AND customer_id = ?")
            params.append(customer_id)
        if min_anomaly > 0:
            query.append("AND anomaly_score >= ?")
            params.append(min_anomaly)
        if status and status != "ALL":
            query.append("AND transaction_status = ?")
            params.append(status)
        if search:
            query.append("AND (transaction_id LIKE ? OR customer_id LIKE ? OR merchant_id LIKE ? OR ip_address LIKE ? OR device_id LIKE ?)")
            s_param = f"%{search}%"
            params.extend([s_param, s_param, s_param, s_param, s_param])

        query.append("ORDER BY timestamp DESC LIMIT ?")
        params.append(limit)

        sql = " ".join(query)
        df = pd.read_sql_query(sql, conn, params=params)
        return df
    finally:
        conn.close()

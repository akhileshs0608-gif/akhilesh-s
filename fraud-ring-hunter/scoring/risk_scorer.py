"""
0–100 Fraud Ring Risk Scoring Engine with Transparent Explainability.
"""
from typing import Dict, Any, List, Tuple
import pandas as pd
import numpy as np

from core.config import RISK_WEIGHTS, get_risk_tier
from core.database import get_connection

class FraudRingScorer:
    """Calculates granular risk scores and generates explainable evidence."""

    @staticmethod
    def calculate_ring_risk(member_ids: List[str], ring_txns_df: pd.DataFrame) -> Dict[str, Any]:
        """
        Calculates exact 0-100 risk score based on the 7 factor weights.
        """
        if len(ring_txns_df) == 0 or len(member_ids) == 0:
            return {
                "total_score": 0.0,
                "tier": "LOW",
                "breakdown": {},
                "evidence": ["Insufficient transaction data for evaluation."],
                "ascii_bar": "░░░░░░░░░░ 0 / 100"
            }

        num_accounts = len(member_ids)
        shared_devices = ring_txns_df["device_id"].nunique()
        shared_ips = ring_txns_df["ip_address"].nunique()
        merchants = ring_txns_df["merchant_id"].nunique()

        breakdown = {}
        evidence = []

        # 1. Shared Device (+25 Max)
        # Ratio of accounts to devices (higher ratio = more shared)
        device_ratio = num_accounts / max(1, shared_devices)
        if device_ratio >= 3.0:
            score_dev = 25.0
            evidence.append(f"{num_accounts} accounts share only {shared_devices} physical devices (High Device Clustering)")
        elif device_ratio >= 1.8:
            score_dev = 18.0
            evidence.append(f"{num_accounts} accounts share {shared_devices} devices (Moderate Device Sharing)")
        elif shared_devices < num_accounts:
            score_dev = 10.0
            evidence.append(f"Multiple accounts share common devices ({shared_devices} devices for {num_accounts} accounts)")
        else:
            score_dev = 0.0
        breakdown["shared_device"] = score_dev

        # 2. Shared IP (+20 Max)
        ip_ratio = num_accounts / max(1, shared_ips)
        if ip_ratio >= 3.0:
            score_ip = 20.0
            evidence.append(f"{num_accounts} accounts operate through only {shared_ips} IP address/proxy subnets")
        elif ip_ratio >= 1.8:
            score_ip = 14.0
            evidence.append(f"{num_accounts} accounts share {shared_ips} common IP addresses")
        elif shared_ips < num_accounts:
            score_ip = 8.0
            evidence.append(f"Shared IP connections detected across member accounts")
        else:
            score_ip = 0.0
        breakdown["shared_ip"] = score_ip

        # 3. Similar Transaction Amount (+15 Max)
        amounts = ring_txns_df["amount"].values
        std_amount = np.std(amounts)
        mean_amount = np.mean(amounts) + 1e-5
        cv_amount = std_amount / mean_amount # coefficient of variation

        if cv_amount < 0.05 and len(amounts) >= 3:
            score_amt = 15.0
            evidence.append(f"Near-identical transaction amounts across distinct accounts (CV: {cv_amount:.2%}, Avg: ₹{mean_amount:,.0f})")
        elif cv_amount < 0.15 and len(amounts) >= 3:
            score_amt = 10.0
            evidence.append(f"Highly structured transaction amounts (variance < 15%)")
        elif cv_amount < 0.30:
            score_amt = 6.0
            evidence.append(f"Moderate amount clustering across ring members")
        else:
            score_amt = 2.0
        breakdown["similar_amount"] = score_amt

        # 4. Rapid Transactions (+15 Max)
        ring_txns_df = ring_txns_df.copy()
        ring_txns_df["dt"] = pd.to_datetime(ring_txns_df["timestamp"])
        time_span_minutes = (ring_txns_df["dt"].max() - ring_txns_df["dt"].min()).total_seconds() / 60.0
        
        txns_per_minute = len(ring_txns_df) / max(1.0, time_span_minutes)
        if time_span_minutes <= 15.0 and len(ring_txns_df) >= 4:
            score_rapid = 15.0
            evidence.append(f"Rapid-fire burst: {len(ring_txns_df)} transactions completed within {time_span_minutes:.1f} minutes")
        elif time_span_minutes <= 45.0 and len(ring_txns_df) >= 4:
            score_rapid = 10.0
            evidence.append(f"Temporal clustering: {len(ring_txns_df)} transactions within {time_span_minutes:.1f} minutes")
        elif time_span_minutes <= 120.0:
            score_rapid = 5.0
            evidence.append(f"Transactions executed in synchronized batches")
        else:
            score_rapid = 0.0
        breakdown["rapid_transactions"] = score_rapid

        # 5. Unusual Merchant Pattern (+10 Max)
        # High concentration to single merchant
        top_merch_share = ring_txns_df["merchant_id"].value_counts(normalize=True).iloc[0] if len(ring_txns_df) > 0 else 0
        if top_merch_share >= 0.80 and merchants <= 2:
            score_merch = 10.0
            top_mid = ring_txns_df["merchant_id"].value_counts().index[0]
            evidence.append(f"Severe merchant concentration: {top_merch_share:.1%} of funds channeled to {top_mid}")
        elif top_merch_share >= 0.50:
            score_merch = 6.0
            evidence.append(f"Significant merchant concentration ({top_merch_share:.1%} to primary merchant)")
        else:
            score_merch = 2.0
        breakdown["unusual_merchant"] = score_merch

        # 6. Geographic Anomaly (+10 Max)
        # Check locations vs accounts
        locations_count = ring_txns_df["location"].nunique()
        if locations_count >= 3 and time_span_minutes <= 30.0:
            score_geo = 10.0
            evidence.append(f"Geographic teleportation: transactions in {locations_count} distant cities within {time_span_minutes:.1f} minutes")
        elif locations_count >= 2 and time_span_minutes <= 60.0:
            score_geo = 6.0
            evidence.append(f"Geographic velocity anomaly across {locations_count} cities")
        else:
            score_geo = 2.0
        breakdown["geographic_anomaly"] = score_geo

        # 7. Historical Fraud Signal (+5 Max)
        high_anomalies = (ring_txns_df["anomaly_score"] >= 0.70).sum()
        failed_count = (ring_txns_df["transaction_status"] == "FAILED").sum()
        if high_anomalies >= 3 or failed_count >= 2:
            score_hist = 5.0
            evidence.append(f"Historical signals: {high_anomalies} high ML anomaly scores and {failed_count} authorization failures")
        else:
            score_hist = 2.0
        breakdown["historical_signal"] = score_hist

        # Total Composite
        total_score = min(100.0, sum(breakdown.values()))
        tier_info = get_risk_tier(total_score)

        # Generate Visual Bar
        filled = int(round(total_score / 5)) # 20 blocks
        empty = 20 - filled
        ascii_bar = f"{'█' * filled}{'░' * empty} {int(round(total_score))} / 100"

        return {
            "total_score": round(total_score, 1),
            "tier": tier_info["tier"],
            "tier_label": tier_info["label"],
            "color": tier_info["color"],
            "breakdown": breakdown,
            "evidence": evidence,
            "ascii_bar": ascii_bar
        }

    @staticmethod
    def calculate_for_ring_id(ring_id: str) -> Dict[str, Any]:
        """Fetch ring data from DB and calculate risk score."""
        conn = get_connection()
        try:
            members_df = pd.read_sql_query("SELECT customer_id FROM ring_members WHERE ring_id = ?", conn, params=[ring_id])
            member_ids = members_df["customer_id"].tolist()

            txns_df = pd.read_sql_query("SELECT * FROM transactions WHERE ring_id = ?", conn, params=[ring_id])
            if len(txns_df) == 0 and len(member_ids) > 0:
                # Query by customer IDs
                placeholders = ",".join(["?"] * len(member_ids))
                txns_df = pd.read_sql_query(f"SELECT * FROM transactions WHERE customer_id IN ({placeholders})", conn, params=member_ids)

            return FraudRingScorer.calculate_ring_risk(member_ids, txns_df)
        finally:
            conn.close()

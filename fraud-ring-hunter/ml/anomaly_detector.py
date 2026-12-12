"""
Machine Learning Anomaly Detection Layer using Isolation Forest and Behavioral Heuristics.
"""
import numpy as np
import pandas as pd
from sklearn.ensemble import IsolationForest
from typing import Dict, Any, Tuple
import sqlite3

from core.database import get_connection
from ml.features import extract_features, FEATURE_COLUMNS

class AnomalyDetector:
    """Isolation Forest anomaly detection engine."""

    def __init__(self, contamination: float = 0.08, random_state: int = 42):
        self.contamination = contamination
        self.model = IsolationForest(
            n_estimators=100,
            contamination=contamination,
            random_state=random_state,
            n_jobs=-1
        )
        self.is_fitted = False
        self.feature_means = None
        self.feature_stds = None

    def fit_and_score(self, transactions_df: pd.DataFrame) -> pd.DataFrame:
        """
        Extract features, fit Isolation Forest, and assign calibrated 0.0 - 1.0 anomaly scores.
        """
        if len(transactions_df) == 0:
            return transactions_df

        features_df, cols = extract_features(transactions_df)
        self.feature_means = features_df.mean()
        self.feature_stds = features_df.std().replace(0, 1.0)

        # Fit model
        self.model.fit(features_df)
        self.is_fitted = True

        # Compute raw scores (lower means more anomalous in scikit-learn)
        raw_scores = self.model.decision_function(features_df)

        # Calibrate to [0.0, 1.0] where 1.0 is highest anomaly
        min_s, max_s = raw_scores.min(), raw_scores.max()
        if max_s - min_s > 1e-6:
            # Invert so higher score = higher anomaly
            norm_scores = 1.0 - ((raw_scores - min_s) / (max_s - min_s))
        else:
            norm_scores = np.zeros_like(raw_scores)

        # Boost score with direct fraud ring signals (device sharing >= 4, proxy IPs)
        for idx in range(len(features_df)):
            dev_share = features_df.iloc[idx]["device_sharing_count"]
            ip_share = features_df.iloc[idx]["ip_sharing_count"]
            structuring = features_df.iloc[idx]["is_structuring_amount"]
            
            boost = 0.0
            if dev_share >= 4:
                boost += 0.25
            if ip_share >= 4:
                boost += 0.20
            if structuring:
                boost += 0.15

            norm_scores[idx] = min(0.99, norm_scores[idx] + boost)

        transactions_df = transactions_df.copy()
        transactions_df["anomaly_score"] = np.round(norm_scores, 3)

        return transactions_df

    def update_database_anomaly_scores(self):
        """Load all transactions from DB, score them, and persist updated anomaly scores."""
        conn = get_connection()
        try:
            df = pd.read_sql_query("SELECT * FROM transactions", conn)
            if len(df) == 0:
                return

            scored_df = self.fit_and_score(df)

            # Bulk update anomaly scores in SQLite
            cursor = conn.cursor()
            updates = [
                (float(row["anomaly_score"]), str(row["transaction_id"]))
                for _, row in scored_df.iterrows()
            ]
            cursor.executemany("UPDATE transactions SET anomaly_score = ? WHERE transaction_id = ?", updates)
            conn.commit()
            print(f"Updated anomaly scores for {len(updates)} transactions.")
        finally:
            conn.close()

    def explain_transaction_anomaly(self, txn_row: pd.Series) -> Dict[str, Any]:
        """Explain why a transaction is anomalous based on feature deviations."""
        explanations = []
        if txn_row.get("device_sharing_count", 0) > 2:
            explanations.append(f"High Device Sharing: Used by {int(txn_row['device_sharing_count'])} distinct accounts")
        if txn_row.get("ip_sharing_count", 0) > 2:
            explanations.append(f"Suspicious IP Cluster: Linked to {int(txn_row['ip_sharing_count'])} customer accounts")
        if txn_row.get("is_structuring_amount", 0) == 1:
            explanations.append(f"Smurfing Pattern: Amount (₹{txn_row.get('amount', 0):,.0f}) structured near threshold")
        if txn_row.get("time_delta_seconds", 99999) < 60:
            explanations.append(f"Rapid-Fire Velocity: Executed within {int(txn_row['time_delta_seconds'])}s of prior transaction")
        if txn_row.get("account_age_days", 100) < 7:
            explanations.append(f"Fresh Account Risk: Account created only {int(txn_row['account_age_days'])} days ago")
        if txn_row.get("is_failed_txn", 0) == 1:
            explanations.append("Transaction Failure: Authorization declined or card failure")

        return {
            "transaction_id": txn_row.get("transaction_id"),
            "anomaly_score": txn_row.get("anomaly_score", 0.0),
            "key_factors": explanations if explanations else ["Standard baseline variance"]
        }

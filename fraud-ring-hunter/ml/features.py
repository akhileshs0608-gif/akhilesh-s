"""
Feature engineering pipeline for transaction anomaly and network fraud detection.
"""
import pandas as pd
import numpy as np
from typing import Tuple, List

FEATURE_COLUMNS = [
    "amount",
    "account_age_days",
    "customer_txn_count",
    "device_sharing_count",
    "ip_sharing_count",
    "customer_merchant_diversity",
    "amount_to_mean_ratio",
    "time_delta_seconds",
    "is_structuring_amount",
    "is_failed_txn"
]

def extract_features(df: pd.DataFrame) -> Tuple[pd.DataFrame, List[str]]:
    """
    Extract comprehensive behavioral and network-sharing features from transactions DataFrame.
    """
    df = df.copy()
    
    # Sort chronologically for temporal features
    df["timestamp"] = pd.to_datetime(df["timestamp"])
    df = df.sort_values(["timestamp"]).reset_index(drop=True)

    # 1. Customer level aggregations
    cust_stats = df.groupby("customer_id").agg(
        customer_txn_count=("transaction_id", "count"),
        customer_mean_amt=("amount", "mean"),
        customer_merchant_diversity=("merchant_id", "nunique")
    ).reset_index()

    # 2. Network sharing degree (how many customers share device/IP)
    device_sharing = df.groupby("device_id")["customer_id"].nunique().rename("device_sharing_count").reset_index()
    ip_sharing = df.groupby("ip_address")["customer_id"].nunique().rename("ip_sharing_count").reset_index()

    # Merge features
    df = df.merge(cust_stats, on="customer_id", how="left")
    df = df.merge(device_sharing, on="device_id", how="left")
    df = df.merge(ip_sharing, on="ip_address", how="left")

    # 3. Ratio of current amount to customer mean
    df["amount_to_mean_ratio"] = df["amount"] / (df["customer_mean_amt"] + 1e-5)

    # 4. Temporal delta (seconds since last transaction on this device)
    df["prev_device_time"] = df.groupby("device_id")["timestamp"].shift(1)
    df["time_delta_seconds"] = (df["timestamp"] - df["prev_device_time"]).dt.total_seconds().fillna(86400)
    # Cap time delta at 1 day for scale stability
    df["time_delta_seconds"] = np.clip(df["time_delta_seconds"], 0, 86400)

    # 5. Structuring / Smurfing indicator (amounts just below ₹10k or ₹50k or near round numbers)
    df["is_structuring_amount"] = df["amount"].apply(
        lambda x: 1 if (9500 <= x <= 10000 or 49000 <= x <= 50000 or 4900 <= x <= 5050) else 0
    )

    # 6. Failed transaction signal
    df["is_failed_txn"] = (df["transaction_status"] == "FAILED").astype(int)

    # Clean NaNs and infs
    features_df = df[FEATURE_COLUMNS].fillna(0.0).replace([np.inf, -np.inf], 0.0)

    return features_df, FEATURE_COLUMNS

"""
ORBIT-PRISM Performance Metrics Module
Author: Akhilesh S (akhilesh/scheduler)

Implements rigorous evaluation metrics for space-ground communication:
1. Alert Recall: % of critical tiles receiving >= L0 alert
2. Full Recall: % of critical tiles receiving L2 full tile
3. Miss Rate: % of critical tiles missed / unsent (1 - Recall)
4. Recall vs Cumulative Bytes Curves (Alert and Full)
5. Bytes to Reach 95% Critical Recall
6. Time to First Critical Alert (seconds)
"""

from typing import Dict, List, Optional, Tuple, Any, Union
import numpy as np
import pandas as pd


def compute_alert_recall(sim_df: pd.DataFrame, total_critical_tiles: int) -> Optional[float]:
    """
    Computes percentage of critical tiles that received at least one L0 alert.
    Returns None (N/A) if the policy does not support L0 alerts.
    """
    if total_critical_tiles == 0:
        return 1.0

    l0_sent = sim_df[(sim_df["layer"] == "L0") & (sim_df["critical"] == True)]
    unique_alerted = l0_sent["tile_id"].nunique()
    
    # If the policy does not use L0 layer at all (e.g. baselines 1-4)
    if "L0" not in sim_df["layer"].values:
        return None

    return float(unique_alerted / total_critical_tiles)


def compute_full_recall(sim_df: pd.DataFrame, total_critical_tiles: int) -> float:
    """
    Computes percentage of critical tiles that received a complete L2 full tile.
    """
    if total_critical_tiles == 0:
        return 1.0

    l2_sent = sim_df[(sim_df["layer"] == "L2") & (sim_df["critical"] == True)]
    unique_full = l2_sent["tile_id"].nunique()
    return float(unique_full / total_critical_tiles)


def compute_recall_vs_bytes(
    sim_df: pd.DataFrame,
    total_critical_tiles: int
) -> pd.DataFrame:
    """
    Computes step-by-step critical tile recall as cumulative bytes increase.
    Produces two recall curves:
      - alert_recall_curve: Recall of critical tiles with >= L0 alert
      - full_recall_curve: Recall of critical tiles with L2 full tile
    """
    if sim_df.empty or total_critical_tiles == 0:
        return pd.DataFrame(columns=["cum_bytes", "sent_time_s", "alert_recall", "full_recall"])

    alerted_set = set()
    full_sent_set = set()
    
    rows = []
    has_l0 = "L0" in sim_df["layer"].values

    for _, row in sim_df.iterrows():
        t_id = row["tile_id"]
        is_crit = bool(row["critical"])
        layer = row["layer"]
        cum_b = int(row["cum_bytes"])
        t_s = float(row["sent_time_s"])

        if is_crit:
            if layer == "L0":
                alerted_set.add(t_id)
            elif layer == "L2":
                full_sent_set.add(t_id)

        a_recall = float(len(alerted_set) / total_critical_tiles) if has_l0 else np.nan
        f_recall = float(len(full_sent_set) / total_critical_tiles)

        rows.append({
            "cum_bytes": cum_b,
            "sent_time_s": t_s,
            "layer": layer,
            "alert_recall": round(a_recall, 4) if pd.notna(a_recall) else None,
            "full_recall": round(f_recall, 4)
        })

    return pd.DataFrame(rows)


def compute_bytes_to_target_recall(
    sim_df: pd.DataFrame,
    total_critical_tiles: int,
    target_recall: float = 0.95,
    metric_type: str = "full"
) -> Optional[int]:
    """
    Calculates cumulative transmitted bytes required to reach target_recall (default 95%).
    Returns None if the target recall is never reached within the simulation.
    """
    if total_critical_tiles == 0:
        return 0

    curve_df = compute_recall_vs_bytes(sim_df, total_critical_tiles)
    col = "alert_recall" if metric_type == "alert" else "full_recall"

    if col not in curve_df.columns:
        return None

    # Filter steps meeting target
    achieved = curve_df[curve_df[col] >= target_recall]
    if achieved.empty:
        return None

    return int(achieved.iloc[0]["cum_bytes"])


def compute_time_to_first_critical_alert(sim_df: pd.DataFrame) -> Optional[float]:
    """
    Calculates time in seconds before the first critical tile receives its L0 alert.
    Returns None if no critical L0 alert is sent (or if baseline has no L0).
    """
    crit_l0 = sim_df[(sim_df["layer"] == "L0") & (sim_df["critical"] == True)]
    if crit_l0.empty:
        return None
    return float(crit_l0.iloc[0]["sent_time_s"])


def calculate_all_metrics(
    sim_df: pd.DataFrame,
    input_df: pd.DataFrame,
    policy_name: str
) -> Dict[str, Any]:
    """
    Computes standard performance summary dictionary for a given policy simulation.
    """
    total_critical = int(input_df["critical"].sum()) if "critical" in input_df.columns else 0
    total_tiles = len(input_df)

    is_baseline = policy_name in ["capture_order", "discard_cloudy", "optical_only", "colour_index"]

    alert_rec = compute_alert_recall(sim_df, total_critical) if not is_baseline else None
    full_rec = compute_full_recall(sim_df, total_critical)
    miss_rate = 1.0 - full_rec
    
    bytes_to_95 = compute_bytes_to_target_recall(sim_df, total_critical, target_recall=0.95, metric_type="full")
    first_alert_t = compute_time_to_first_critical_alert(sim_df) if not is_baseline else None

    # Also compute bytes to 95% alert recall for ORBIT-PRISM
    bytes_to_95_alert = compute_bytes_to_target_recall(sim_df, total_critical, target_recall=0.95, metric_type="alert") if not is_baseline else None

    total_bytes_sent = int(sim_df["bytes"].sum()) if not sim_df.empty else 0
    unique_tiles_sent = int(sim_df["tile_id"].nunique()) if not sim_df.empty else 0

    return {
        "policy": policy_name,
        "is_baseline": is_baseline,
        "total_tiles": total_tiles,
        "total_critical": total_critical,
        "unique_tiles_sent": unique_tiles_sent,
        "total_bytes_sent": total_bytes_sent,
        "alert_recall": alert_rec,
        "full_recall": full_rec,
        "miss_rate": miss_rate,
        "bytes_to_95_full": bytes_to_95,
        "bytes_to_95_alert": bytes_to_95_alert,
        "time_to_first_alert_s": first_alert_t,
    }

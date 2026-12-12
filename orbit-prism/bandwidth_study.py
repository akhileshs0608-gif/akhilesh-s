"""
ORBIT-PRISM Bandwidth Sensitivity Study
Author: Akhilesh S (akhilesh/scheduler)

Tests scheduling performance across multiple satellite communication link regimes:
- Degraded / Emergency link: 128 kbps (9.6 MB per 600s pass)
- Nominal S-band link: 256 kbps (19.2 MB per 600s pass)
- Enhanced link: 512 kbps (38.4 MB per 600s pass)
"""

import os
import pandas as pd
import numpy as np

from src.scheduler.sim import run as run_sim
from src.scheduler.metrics import calculate_all_metrics
from src.scheduler.policies import list_policies


def run_bandwidth_sensitivity(csv_path: str = "data/fake_tiles.csv"):
    df = pd.read_csv(csv_path)

    # Scenarios (kbps -> bytes per 600s pass)
    scenarios = {
        "128 kbps (Degraded / Rain Fade)": int((128_000 * 600) / 8),   # 9.6 MB
        "256 kbps (Nominal S-Band)": int((256_000 * 600) / 8),         # 19.2 MB
        "512 kbps (Enhanced Link)": int((512_000 * 600) / 8),          # 38.4 MB
    }

    print("=" * 80)
    print("  ORBIT-PRISM BANDWIDTH SENSITIVITY & TRADE-OFF STUDY")
    print("=" * 80)

    results = []

    for scen_name, budget in scenarios.items():
        print(f"\nEvaluating Scenario: {scen_name} (Budget: {budget / 1_000_000:.1f} MB per pass)")
        for pol in ["capture_order", "discard_cloudy", "orbit_prism"]:
            res_df = run_sim(df, policy=pol, bytes_per_pass=budget)
            m = calculate_all_metrics(res_df, df, policy_name=pol)
            
            # Count passes required to complete transmission
            num_passes = res_df["pass_idx"].nunique() if not res_df.empty else 0
            
            b95 = m["bytes_to_95_full"]
            b95_str = f"{b95 / 1_000_000:.1f} MB" if b95 else "Never Reached"

            results.append({
                "Scenario": scen_name,
                "Policy": pol.replace("_", " ").title(),
                "Passes Needed": num_passes,
                "Alert Recall": f"{m['alert_recall']*100:.1f}%" if m["alert_recall"] is not None else "N/A",
                "Full Recall": f"{m['full_recall']*100:.1f}%",
                "Miss Rate": f"{m['miss_rate']*100:.1f}%",
                "Data to 95%": b95_str,
            })

    summary_df = pd.DataFrame(results)
    print("\n" + "#" * 80)
    print("  SENSITIVITY STUDY RESULTS")
    print("#" * 80)
    print(summary_df.to_markdown(index=False))
    print("#" * 80 + "\n")

    out_csv = "data/bandwidth_sensitivity.csv"
    summary_df.to_csv(out_csv, index=False)
    print(f"  [Saved] Sensitivity study saved to: {out_csv}")


if __name__ == "__main__":
    run_bandwidth_sensitivity()

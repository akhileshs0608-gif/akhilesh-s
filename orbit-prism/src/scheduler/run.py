"""
ORBIT-PRISM Scheduler Evaluation & Comparison Runner
Author: Akhilesh S (akhilesh/scheduler)

Usage:
    python -m src.scheduler.run data/fake_tiles.csv
"""

import sys
import os
import argparse
from typing import Dict, List, Union, Optional
import pandas as pd

from .policies import list_policies, get_policy
from .sim import run as run_sim, DEFAULT_BYTES_PER_PASS
from .metrics import calculate_all_metrics, compute_recall_vs_bytes


def format_bytes(b: Union[int, float, None]) -> str:
    """Formats byte count to human-readable string or N/A."""
    if b is None or pd.isna(b):
        return "N/A"
    if b >= 1_000_000:
        return f"{b / 1_000_000:.2f} MB"
    if b >= 1_000:
        return f"{b / 1_000:.1f} KB"
    return f"{b} B"


def format_pct(val: Union[float, None]) -> str:
    """Formats float to percentage string or N/A."""
    if val is None or pd.isna(val):
        return "N/A"
    return f"{val * 100:.1f}%"


def format_time(t: Union[float, None]) -> str:
    """Formats time in seconds or N/A."""
    if t is None or pd.isna(t):
        return "N/A"
    return f"{t:.2f} s"


def main():
    parser = argparse.ArgumentParser(
        description="ORBIT-PRISM Satellite Link Simulator & Policy Benchmark"
    )
    parser.add_argument(
        "csv_path",
        nargs="?",
        default="data/fake_tiles.csv",
        help="Path to input tile predictions CSV (default: data/fake_tiles.csv)"
    )
    parser.add_argument(
        "--bytes-per-pass",
        type=int,
        default=DEFAULT_BYTES_PER_PASS,
        help="Communication budget per pass in bytes (default: 19,200,000)"
    )
    parser.add_argument(
        "--tiles-per-pass",
        type=int,
        default=None,
        help="Tiles captured per pass. Default: auto-tuned so demand exceeds pass budget"
    )
    parser.add_argument(
        "--save-curves",
        action="store_true",
        help="Save recall-vs-bytes curves to CSV for Madhavan/Sriram"
    )

    args = parser.parse_args()

    # Find file path (support running from root or scratch directory)
    csv_file = args.csv_path
    if not os.path.exists(csv_file):
        # Check relative to current working directory or parent
        alt_path = os.path.join(os.path.dirname(__file__), "..", "..", csv_file)
        if os.path.exists(alt_path):
            csv_file = os.path.abspath(alt_path)
        else:
            print(f"[ERROR] Could not find input file: {csv_file}")
            sys.exit(1)

    print("=" * 80)
    print(f"  ORBIT-PRISM SATELLITE SCHEDULER & LINK SIMULATOR BENCHMARK")
    print(f"  Lead: Akhilesh S | Branch: akhilesh/scheduler | Mode: CPU Only")
    print("=" * 80)
    print(f"  Input Dataset : {csv_file}")
    print(f"  Pass Budget   : {args.bytes_per_pass:,} Bytes (256 kbps x 600s = 19.2 MB)")

    df = pd.read_csv(csv_file)
    print(f"  Total Tiles   : {len(df)}")
    total_critical = int(df["critical"].sum()) if "critical" in df.columns else 0
    print(f"  Critical Tiles: {total_critical} ({total_critical / len(df) * 100:.1f}%)" if len(df) > 0 else "")
    print("-" * 80)

    policies = list_policies()
    metrics_list = []
    sim_results: Dict[str, pd.DataFrame] = {}

    for pol in policies:
        try:
            res_df = run_sim(
                df,
                policy=pol,
                bytes_per_pass=args.bytes_per_pass,
                tiles_per_pass=args.tiles_per_pass
            )
            sim_results[pol] = res_df
            m = calculate_all_metrics(res_df, df, policy_name=pol)
            metrics_list.append(m)
        except Exception as e:
            print(f"[WARNING] Error running policy '{pol}': {e}")

    # Build comparison summary table
    table_rows = []
    for m in metrics_list:
        pol_display = m["policy"].replace("_", " ").title()
        if m["policy"] == "orbit_prism":
            pol_display = "ORBIT-PRISM (Proposed)"

        # Alert Recall: N/A for baselines
        alert_str = format_pct(m["alert_recall"]) if not m["is_baseline"] else "N/A"
        full_str = format_pct(m["full_recall"])
        miss_str = format_pct(m["miss_rate"])
        
        # Bytes to 95% full recall
        b95_str = format_bytes(m["bytes_to_95_full"])
        
        # First alert time
        t_alert_str = format_time(m["time_to_first_alert_s"]) if not m["is_baseline"] else "N/A"

        table_rows.append({
            "Policy": pol_display,
            "Alert Recall": alert_str,
            "Full Recall": full_str,
            "Miss Rate": miss_str,
            "Bytes to 95%": b95_str,
            "First Alert Time": t_alert_str,
        })

    summary_df = pd.DataFrame(table_rows)
    print("\n" + "#" * 80)
    print("  FINAL POLICY PERFORMANCE COMPARISON")
    print("#" * 80)
    print(summary_df.to_markdown(index=False))
    print("#" * 80 + "\n")

    # Highlighting key insights for judges
    prism_m = next((m for m in metrics_list if m["policy"] == "orbit_prism"), None)
    capture_m = next((m for m in metrics_list if m["policy"] == "capture_order"), None)
    discard_m = next((m for m in metrics_list if m["policy"] == "discard_cloudy"), None)

    if prism_m and capture_m and discard_m:
        print("  KEY HACKATHON INSIGHTS:")
        if prism_m["alert_recall"] is not None:
            print(f"  [1] Rapid Situational Awareness: ORBIT-PRISM achieved {prism_m['alert_recall']*100:.1f}% Alert Recall")
            print(f"      Time to First Critical Alert: {prism_m['time_to_first_alert_s']:.2f} seconds (vs N/A for baselines).")
        
        if prism_m["miss_rate"] < discard_m["miss_rate"]:
            ratio = (discard_m["miss_rate"] / prism_m["miss_rate"]) if prism_m["miss_rate"] > 0 else float("inf")
            print(f"  [2] Miss Rate Reduction: Discard Cloudy missed {discard_m['miss_rate']*100:.1f}% vs ORBIT-PRISM {prism_m['miss_rate']*100:.1f}%")
            if ratio != float("inf"):
                print(f"      ORBIT-PRISM achieved a {ratio:.1f}x lower critical flood miss rate by fusing radar.")
        print("-" * 80)

    # Save recall curves for Madhavan / Sriram
    if args.save_curves or True:
        output_dir = os.path.dirname(csv_file)
        curves_list = []
        for pol, res_df in sim_results.items():
            c_df = compute_recall_vs_bytes(res_df, total_critical)
            c_df["policy"] = pol
            curves_list.append(c_df)
        
        all_curves = pd.concat(curves_list, ignore_index=True)
        curves_out = os.path.join(output_dir, "recall_curves.csv")
        all_curves.to_csv(curves_out, index=False)
        print(f"  [Export] Recall vs. Bytes curves saved to: {curves_out}")
        print("=" * 80 + "\n")


if __name__ == "__main__":
    main()

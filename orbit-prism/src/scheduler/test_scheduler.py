"""
ORBIT-PRISM Scheduler Unit Test Suite
Author: Akhilesh S (akhilesh/scheduler)

Tests:
1. Total transmitted bytes never exceed pass budget in any pass.
2. A tile layer cannot be transmitted twice.
3. L0 is transmitted before L1 for a tile.
4. L1 is transmitted before L2 for a tile.
5. Higher-priority tiles receive preference.
6. Priority-per-byte ordering works correctly.
7. Carry-over works across multiple passes.
8. New arrivals are combined with pending tiles.
9. Empty passes do not crash.
10. Missing or invalid scores are handled safely.
11. Cloudy tiles are not automatically discarded by ORBIT-PRISM.
12. All five policies execute successfully.
"""

import unittest
import pandas as pd
import numpy as np

from src.scheduler.policies import (
    calculate_priority,
    calculate_priority_per_byte,
    schedule_capture_order,
    schedule_discard_cloudy,
    schedule_optical_only,
    schedule_colour_index,
    schedule_orbit_prism,
    list_policies,
    get_policy,
)
from src.scheduler.sim import LinkSimulator, run, DEFAULT_BYTES_PER_PASS
from src.scheduler.metrics import calculate_all_metrics, compute_recall_vs_bytes


class TestSchedulerModule(unittest.TestCase):

    def setUp(self):
        # Small synthetic test DataFrame
        self.df = pd.DataFrame({
            "tile_id": ["T1", "T2", "T3", "T4", "T5"],
            "capture_order": [1, 2, 3, 4, 5],
            "cloud_frac": [0.1, 0.8, 0.2, 0.9, 0.4],
            "optical_p_flood": [0.9, 0.1, 0.3, 0.05, 0.8],
            "radar_p_flood": [0.85, 0.95, 0.2, 0.92, 0.75],
            "calibrated_p_flood": [0.9, 0.95, 0.3, 0.92, 0.8],
            "extent": [0.8, 0.9, 0.2, 0.85, 0.6],
            "water_index": [0.7, -0.1, 0.2, -0.3, 0.5],
            "bytes_l0": [32, 32, 32, 32, 32],
            "bytes_l1": [8000, 8000, 8000, 8000, 8000],
            "bytes_l2": [1000000, 1000000, 1000000, 1000000, 1000000],
            "critical": [True, True, False, True, True],
        })

    def test_1_budget_never_exceeded(self):
        """1. Total transmitted bytes in any pass must never exceed pass budget."""
        budget = 500_000  # Smaller than an L2 tile (1,000,000)
        res_df = run(self.df, "orbit_prism", bytes_per_pass=budget, tiles_per_pass=2)
        
        # Group by pass and verify each pass's sum <= budget
        if not res_df.empty:
            bytes_by_pass = res_df.groupby("pass_idx")["bytes"].sum()
            for p_idx, b_sum in bytes_by_pass.items():
                self.assertLessEqual(b_sum, budget, f"Pass {p_idx} exceeded budget: {b_sum} > {budget}")

    def test_2_no_duplicate_layer_transmissions(self):
        """2. A tile layer cannot be transmitted twice."""
        res_df = run(self.df, "orbit_prism", bytes_per_pass=DEFAULT_BYTES_PER_PASS, tiles_per_pass=2)
        pairs = list(zip(res_df["tile_id"], res_df["layer"]))
        self.assertEqual(len(pairs), len(set(pairs)), "Duplicate tile layer transmissions detected!")

    def test_3_l0_before_l1(self):
        """3. L0 must be transmitted before L1 for any tile."""
        res_df = run(self.df, "orbit_prism", bytes_per_pass=DEFAULT_BYTES_PER_PASS, tiles_per_pass=5)
        for t_id in self.df["tile_id"]:
            tile_records = res_df[res_df["tile_id"] == t_id].sort_values(by="cum_bytes")
            layers = list(tile_records["layer"])
            if "L1" in layers:
                self.assertIn("L0", layers, f"Tile {t_id} transmitted L1 without L0!")
                l0_idx = layers.index("L0")
                l1_idx = layers.index("L1")
                self.assertLess(l0_idx, l1_idx, f"Tile {t_id} transmitted L1 before L0!")

    def test_4_l1_before_l2(self):
        """4. L1 must be transmitted before L2 for an alerted tile in orbit_prism."""
        res_df = run(self.df, "orbit_prism", bytes_per_pass=DEFAULT_BYTES_PER_PASS, tiles_per_pass=5)
        for t_id in self.df["tile_id"]:
            tile_records = res_df[res_df["tile_id"] == t_id].sort_values(by="cum_bytes")
            layers = list(tile_records["layer"])
            if "L2" in layers and "L1" in layers:
                l1_idx = layers.index("L1")
                l2_idx = layers.index("L2")
                self.assertLess(l1_idx, l2_idx, f"Tile {t_id} transmitted L2 before L1!")

    def test_5_priority_ordering(self):
        """5. Higher-priority tiles receive preference in L1 preview stage."""
        packets = schedule_orbit_prism(self.df)
        l1_packets = [p for p in packets if p.layer == "L1"]
        # Priorities must be descending
        priorities = [p.priority for p in l1_packets]
        self.assertEqual(priorities, sorted(priorities, reverse=True))

    def test_6_priority_per_byte_ordering(self):
        """6. Priority-per-byte ordering works correctly for L2 tiles."""
        packets = schedule_orbit_prism(self.df)
        l2_packets = [p for p in packets if p.layer == "L2"]
        ppbs = [p.priority_per_byte for p in l2_packets]
        self.assertEqual(ppbs, sorted(ppbs, reverse=True))

    def test_7_carry_over_across_passes(self):
        """7. Carry-over works across multiple passes when budget is constrained."""
        # Budget can only fit 1 full tile per pass (1 MB)
        budget = 1_020_000
        res_df = run(self.df, "orbit_prism", bytes_per_pass=budget, tiles_per_pass=2)
        # Should have spanned multiple passes
        num_passes = res_df["pass_idx"].nunique()
        self.assertGreater(num_passes, 1, "Carry-over did not span multiple passes!")

    def test_8_new_arrivals_combined_with_pending(self):
        """8. New arrivals are combined with pending tiles without losing pending tiles."""
        sim = LinkSimulator(bytes_per_pass=50_000)  # Fits only L0 and small packets
        chunk1 = self.df.iloc[:2]
        chunk2 = self.df.iloc[2:]
        
        p1 = schedule_orbit_prism(chunk1)
        sim.simulate_pass(p1, pass_idx=0, policy_name="orbit_prism")
        pending_after_p1 = len(sim.pending_packets)
        self.assertGreater(pending_after_p1, 0, "Expected pending packets after pass 0")

        p2 = schedule_orbit_prism(chunk2)
        sim.simulate_pass(p2, pass_idx=1, policy_name="orbit_prism")
        # Check that tile from chunk 1 was not permanently dropped
        all_sent_tiles = {r["tile_id"] for r in sim.sent_records}
        self.assertIn("T1", all_sent_tiles)

    def test_9_empty_pass_no_crash(self):
        """9. Empty passes do not crash."""
        empty_df = pd.DataFrame(columns=self.df.columns)
        res_df = run(empty_df, "orbit_prism")
        self.assertTrue(res_df.empty)

    def test_10_missing_or_invalid_scores(self):
        """10. Missing or invalid scores are handled safely."""
        corrupt_df = self.df.copy()
        corrupt_df.loc[0, "calibrated_p_flood"] = np.nan
        corrupt_df.loc[1, "extent"] = np.nan
        res_df = run(corrupt_df, "orbit_prism")
        self.assertFalse(res_df.empty, "Failed to run with missing scores!")

    def test_11_cloudy_tiles_not_discarded_by_orbit_prism(self):
        """11. Cloudy tiles with high radar scores are NOT discarded by ORBIT-PRISM."""
        # T2 and T4 are cloudy (cloud_frac >= 0.8) but have high radar flood scores
        res_df = run(self.df, "orbit_prism", bytes_per_pass=DEFAULT_BYTES_PER_PASS)
        sent_tiles = set(res_df["tile_id"])
        self.assertIn("T2", sent_tiles, "ORBIT-PRISM dropped cloudy flood tile T2!")
        self.assertIn("T4", sent_tiles, "ORBIT-PRISM dropped cloudy flood tile T4!")

    def test_12_all_five_policies_execute(self):
        """12. All five policies execute successfully."""
        for pol in list_policies():
            res_df = run(self.df, pol, bytes_per_pass=DEFAULT_BYTES_PER_PASS)
            metrics = calculate_all_metrics(res_df, self.df, pol)
            self.assertEqual(metrics["policy"], pol)
            self.assertIn("full_recall", metrics)


if __name__ == "__main__":
    unittest.main()

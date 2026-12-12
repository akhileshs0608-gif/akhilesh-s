"""
ORBIT-PRISM Satellite Link Simulator
Author: Akhilesh S (akhilesh/scheduler)

Simulates discrete ground-station passes under strict physical communication constraints:
- Bandwidth: 256 kbps (256,000 bits/second)
- Pass duration: 600 seconds (10 minutes)
- Total budget per pass: 19,200,000 bytes
- Transmission time formula: time_seconds = bytes * 8 / 256,000
- Multi-pass carry-over: Unsent packets are retained and rescheduled in subsequent passes without re-transmitting completed layers.
- Strict packet granularity: No partial packet splits.
"""

from typing import Callable, Dict, List, Optional, Set, Tuple, Union
import numpy as np
import pandas as pd

from .policies import (
    Packet,
    get_policy,
    schedule_orbit_prism,
    schedule_capture_order,
)


BANDWIDTH_BPS = 256_000
DEFAULT_PASS_DURATION_S = 600
DEFAULT_BYTES_PER_PASS = int((BANDWIDTH_BPS * DEFAULT_PASS_DURATION_S) / 8)  # 19,200,000 bytes


class LinkSimulator:
    """
    Manages satellite communication passes and carry-over state.
    """

    def __init__(
        self,
        bandwidth_bps: int = BANDWIDTH_BPS,
        bytes_per_pass: int = DEFAULT_BYTES_PER_PASS,
        pass_duration_s: float = DEFAULT_PASS_DURATION_S,
    ):
        self.bandwidth_bps = bandwidth_bps
        self.bytes_per_pass = bytes_per_pass
        self.pass_duration_s = pass_duration_s
        self.reset()

    def reset(self):
        """Reset all transmission state."""
        self.sent_records: List[Dict] = []
        self.transmitted_layers: Set[Tuple[str, str]] = set()  # (tile_id, layer)
        self.pending_packets: List[Packet] = []
        self.total_bytes_transmitted = 0
        self.current_pass_idx = 0
        self.elapsed_time_s = 0.0

    def time_to_send(self, num_bytes: int) -> float:
        """Calculate transmission time in seconds for a given number of bytes."""
        return (num_bytes * 8.0) / self.bandwidth_bps

    def simulate_pass(
        self,
        new_packets: List[Packet],
        pass_idx: int,
        policy_name: str
    ) -> List[Dict]:
        """
        Simulates a single communication pass with budget enforcement and carry-over.
        """
        pass_bytes_used = 0
        pass_records: List[Dict] = []
        pass_start_time = pass_idx * self.pass_duration_s

        # Combine previously pending packets with new arrivals
        # Avoid duplicate packet instances for layers already transmitted
        candidate_packets: List[Packet] = []
        
        # 1. Add pending packets that have not yet been sent
        for p in self.pending_packets:
            if (p.tile_id, p.layer) not in self.transmitted_layers:
                candidate_packets.append(p)

        # 2. Add new packets that have not yet been sent
        for p in new_packets:
            if (p.tile_id, p.layer) not in self.transmitted_layers:
                # Also avoid duplicate in candidate_packets
                if not any(cp.tile_id == p.tile_id and cp.layer == p.layer for cp in candidate_packets):
                    candidate_packets.append(p)

        # 3. For orbit_prism, maintain strict layer dependencies (L0 before L1 before L2)
        # Separate into L0, L1, and L2 queues
        if policy_name == "orbit_prism":
            l0_queue = [p for p in candidate_packets if p.layer == "L0"]
            l1_queue = [p for p in candidate_packets if p.layer == "L1"]
            l2_queue = [p for p in candidate_packets if p.layer == "L2"]

            # Sort L0 by priority desc, then capture order
            l0_queue.sort(key=lambda p: (-p.priority, p.capture_order))
            # Sort L1 by priority desc, then capture order
            l1_queue.sort(key=lambda p: (-p.priority, p.capture_order))
            # Sort L2 by priority_per_byte desc, then capture order
            l2_queue.sort(key=lambda p: (-p.priority_per_byte, p.capture_order))

            active_queue = l0_queue + l1_queue + l2_queue
        else:
            # Baselines send full tiles (L2) in their generated order
            active_queue = candidate_packets

        remaining_pending: List[Packet] = []

        for p in active_queue:
            # Check layer dependency for ORBIT-PRISM:
            # Cannot send L1 if L0 was required and not yet sent
            # Cannot send L2 if L1 was required and not yet sent (if L1 exists for this tile)
            if policy_name == "orbit_prism":
                tile_has_l0 = any(cp.tile_id == p.tile_id and cp.layer == "L0" for cp in candidate_packets) or (p.tile_id, "L0") in self.transmitted_layers
                tile_has_l1 = any(cp.tile_id == p.tile_id and cp.layer == "L1" for cp in candidate_packets) or (p.tile_id, "L1") in self.transmitted_layers
                
                if p.layer == "L1" and tile_has_l0 and (p.tile_id, "L0") not in self.transmitted_layers:
                    # L0 not sent yet; keep L1 pending
                    remaining_pending.append(p)
                    continue

                if p.layer == "L2" and tile_has_l1 and (p.tile_id, "L1") not in self.transmitted_layers:
                    # L1 not sent yet; keep L2 pending
                    remaining_pending.append(p)
                    continue

            # Budget check: No partial packet transmissions
            if pass_bytes_used + p.bytes_size <= self.bytes_per_pass:
                # Packet fits in remaining pass budget!
                pass_bytes_used += p.bytes_size
                self.total_bytes_transmitted += p.bytes_size
                
                # Elapsed time within this pass + pass offset
                pkt_duration = self.time_to_send(p.bytes_size)
                self.elapsed_time_s = pass_start_time + self.time_to_send(pass_bytes_used)

                record = {
                    "tile_id": p.tile_id,
                    "pass_idx": pass_idx,
                    "layer": p.layer,
                    "bytes": p.bytes_size,
                    "cum_bytes": self.total_bytes_transmitted,
                    "sent_time_s": round(self.elapsed_time_s, 3),
                    "critical": p.critical,
                    "priority": round(p.priority, 4),
                    "priority_per_byte": p.priority_per_byte,
                    "hazard_type": p.hazard_type,
                }
                pass_records.append(record)
                self.transmitted_layers.add((p.tile_id, p.layer))
            else:
                # Does not fit in remaining budget; carry over to next pass!
                remaining_pending.append(p)

        self.pending_packets = remaining_pending
        self.sent_records.extend(pass_records)
        return pass_records


def run(
    df: pd.DataFrame,
    policy: Union[str, Callable],
    bytes_per_pass: int = DEFAULT_BYTES_PER_PASS,
    tiles_per_pass: Optional[int] = None,
    **kwargs
) -> pd.DataFrame:
    """
    Simulates satellite communication across multiple ground-station passes.

    Parameters:
    - df: Input DataFrame of tile predictions.
    - policy: Policy name ('capture_order', 'discard_cloudy', 'optical_only',
              'colour_index', 'orbit_prism') or a custom scheduling callable.
    - bytes_per_pass: Available budget per ground station contact (default 19,200,000 bytes).
    - tiles_per_pass: Number of newly captured tiles arriving per pass.
                      If None, calculated so that demand exceeds the pass budget,
                      exercising multi-pass carry-over.

    Returns:
    - DataFrame of transmitted packets with columns:
      [tile_id, pass_idx, layer, bytes, cum_bytes, sent_time_s, critical, priority, priority_per_byte]
    """
    if isinstance(policy, str):
        policy_name = policy
        policy_fn = get_policy(policy)
    else:
        policy_name = getattr(policy, "__name__", "custom_policy")
        policy_fn = policy

    sim = LinkSimulator(bytes_per_pass=bytes_per_pass)
    
    total_tiles = len(df)
    if total_tiles == 0:
        return pd.DataFrame(columns=[
            "tile_id", "pass_idx", "layer", "bytes", "cum_bytes",
            "sent_time_s", "critical", "priority", "priority_per_byte"
        ])

    # Determine tiles_per_pass if not explicitly specified:
    # A single full tile is ~1 MB (1,048,576 B). 19,200,000 B can fit ~18 full tiles.
    # We choose tiles_per_pass so that each pass receives ~35-40 tiles, ensuring
    # transmission demand exceeds the 19.2 MB pass capacity, which forces carry-over!
    if tiles_per_pass is None:
        avg_l2_bytes = df["bytes_l2"].mean() if "bytes_l2" in df.columns else 1048576
        # Allow demand to be roughly 1.5x to 2x of pass capacity
        tiles_per_pass = max(10, int((bytes_per_pass / avg_l2_bytes) * 1.8))

    # Split dataset into passes in chronological capture order
    df_sorted = df.sort_values(by="capture_order", ascending=True) if "capture_order" in df.columns else df
    
    pass_chunks = [
        df_sorted.iloc[i : i + tiles_per_pass]
        for i in range(0, total_tiles, tiles_per_pass)
    ]

    pass_idx = 0
    for chunk in pass_chunks:
        new_packets = policy_fn(chunk, **kwargs)
        sim.simulate_pass(new_packets, pass_idx=pass_idx, policy_name=policy_name)
        pass_idx += 1

    # If there are still pending packets after the last chunk, run additional empty-arrival passes
    # to drain high-priority carry-overs (simulating subsequent orbital passes over ground stations)
    max_extra_passes = 5
    while sim.pending_packets and max_extra_passes > 0:
        sim.simulate_pass([], pass_idx=pass_idx, policy_name=policy_name)
        pass_idx += 1
        max_extra_passes -= 1

    result_df = pd.DataFrame(sim.sent_records)
    if result_df.empty:
        return pd.DataFrame(columns=[
            "tile_id", "pass_idx", "layer", "bytes", "cum_bytes",
            "sent_time_s", "critical", "priority", "priority_per_byte"
        ])
    return result_df

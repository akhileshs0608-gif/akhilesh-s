"""
ORBIT-PRISM Scheduling Policies
Author: Akhilesh S (akhilesh/scheduler)

Implements the five scheduling policies for satellite tile transmission:
1. capture_order: Baseline 1 (L2 in chronological capture order)
2. discard_cloudy: Baseline 2 (Drop cloud_frac >= 0.5, L2 in capture order)
3. optical_only: Baseline 3 (Rank by optical flood score * extent, L2 only)
4. colour_index: Baseline 4 (Rank by water-index e.g. NDWI, L2 only)
5. orbit_prism: Proposed system (L0 alerts -> L1 previews -> L2 priority-per-byte)
"""

import warnings
from typing import Dict, List, Optional, Tuple, Any
import numpy as np
import pandas as pd


# Default communication parameters
DEFAULT_CRITICAL_THRESHOLD = 0.70
DEFAULT_WATER_INDEX_COL = "water_index"


def calculate_effective_hazard(row: pd.Series) -> Tuple[float, float, str]:
    """
    Computes effective hazard probability and extent with sensor fusion.
    Handles:
    - Floods: Optical when cloud_frac < 0.5; SAR Radar when cloud_frac >= 0.5.
    - Multi-hazard: Supports Wildfire (p_fire) if present.

    Returns:
        (p_hazard, extent, hazard_type)
    """
    cloud_frac = row.get("cloud_frac", 0.0)
    
    # 1. Check for radar / optical flood score fusion
    if "calibrated_p_flood" in row and pd.notna(row["calibrated_p_flood"]):
        p_flood = float(row["calibrated_p_flood"])
    else:
        # Fallback to sensor selection logic if pre-calibrated column is missing
        if cloud_frac >= 0.5 and "radar_p_flood" in row and pd.notna(row["radar_p_flood"]):
            p_flood = float(row["radar_p_flood"])
        elif "optical_p_flood" in row and pd.notna(row["optical_p_flood"]):
            p_flood = float(row["optical_p_flood"])
        else:
            p_flood = float(row.get("p_flood", 0.0))

    flood_extent = float(row.get("extent", row.get("flood_extent", 0.0)))
    if pd.isna(flood_extent):
        flood_extent = 0.0

    # 2. Check for wildfire hazard (Multi-hazard capability)
    p_fire = float(row.get("p_fire", 0.0)) if "p_fire" in row and pd.notna(row.get("p_fire")) else 0.0
    fire_extent = float(row.get("burn_extent", flood_extent)) if pd.notna(row.get("burn_extent")) else flood_extent

    if p_fire > p_flood:
        return p_fire, fire_extent, "wildfire"
    else:
        return p_flood, flood_extent, "flood"


def calculate_priority(row: pd.Series) -> float:
    """
    Calculates flood/hazard priority score:
    priority_score = p_hazard * extent
    """
    p, extent, _ = calculate_effective_hazard(row)
    return float(p * extent)


def calculate_priority_per_byte(row: pd.Series, bytes_l2_col: str = "bytes_l2") -> float:
    """
    Calculates transmission efficiency:
    priority_per_byte = (p_hazard * extent) / bytes_l2
    """
    priority = calculate_priority(row)
    b2 = row.get(bytes_l2_col, 1048576)
    if pd.isna(b2) or b2 <= 0:
        b2 = 1048576
    return float(priority / b2)


class Packet:
    """
    Represents a transmission unit (L0, L1, or L2) for a satellite tile.
    """
    def __init__(
        self,
        tile_id: str,
        layer: str,
        bytes_size: int,
        priority: float,
        priority_per_byte: float,
        capture_order: int,
        critical: bool,
        hazard_type: str = "flood"
    ):
        self.tile_id = tile_id
        self.layer = layer  # "L0", "L1", "L2"
        self.bytes_size = int(bytes_size)
        self.priority = float(priority)
        self.priority_per_byte = float(priority_per_byte)
        self.capture_order = int(capture_order)
        self.critical = bool(critical)
        self.hazard_type = hazard_type

    def __repr__(self):
        return f"<Packet {self.tile_id} {self.layer} {self.bytes_size}B prio={self.priority:.3f}>"


def validate_input_df(df: pd.DataFrame, policy_name: str) -> pd.DataFrame:
    """Validates required columns and fills missing defaults safely."""
    df = df.copy()
    if "tile_id" not in df.columns:
        df["tile_id"] = [f"tile_{i:04d}" for i in range(len(df))]
    if "capture_order" not in df.columns:
        df["capture_order"] = list(range(len(df)))
    if "critical" not in df.columns:
        # Default to false if not provided
        df["critical"] = False
    if "bytes_l0" not in df.columns:
        df["bytes_l0"] = 32
    if "bytes_l1" not in df.columns:
        df["bytes_l1"] = 8192
    if "bytes_l2" not in df.columns:
        df["bytes_l2"] = 1048576
    return df


def schedule_capture_order(df: pd.DataFrame, **kwargs) -> List[Packet]:
    """
    POLICY 1: capture_order
    Sends full tiles (L2) in original chronological capture order.
    No flood priority sorting.
    """
    df = validate_input_df(df, "capture_order")
    sorted_df = df.sort_values(by="capture_order", ascending=True)
    
    packets = []
    for _, row in sorted_df.iterrows():
        p = calculate_priority(row)
        ppb = calculate_priority_per_byte(row)
        packets.append(Packet(
            tile_id=str(row["tile_id"]),
            layer="L2",
            bytes_size=int(row["bytes_l2"]),
            priority=p,
            priority_per_byte=ppb,
            capture_order=int(row["capture_order"]),
            critical=bool(row["critical"])
        ))
    return packets


def schedule_discard_cloudy(df: pd.DataFrame, cloud_threshold: float = 0.5, **kwargs) -> List[Packet]:
    """
    POLICY 2: discard_cloudy
    Baseline: Drops all tiles where cloud_frac >= cloud_threshold.
    Sends remaining clear tiles in capture order (L2 only).
    """
    df = validate_input_df(df, "discard_cloudy")
    if "cloud_frac" not in df.columns:
        warnings.warn("cloud_frac column missing for discard_cloudy policy; treating all as clear.")
        clear_df = df
    else:
        clear_df = df[df["cloud_frac"] < cloud_threshold]

    sorted_df = clear_df.sort_values(by="capture_order", ascending=True)
    packets = []
    for _, row in sorted_df.iterrows():
        p = calculate_priority(row)
        ppb = calculate_priority_per_byte(row)
        packets.append(Packet(
            tile_id=str(row["tile_id"]),
            layer="L2",
            bytes_size=int(row["bytes_l2"]),
            priority=p,
            priority_per_byte=ppb,
            capture_order=int(row["capture_order"]),
            critical=bool(row["critical"])
        ))
    return packets


def schedule_optical_only(df: pd.DataFrame, **kwargs) -> List[Packet]:
    """
    POLICY 3: optical_only
    Uses optical flood score only: priority = optical_p_flood * extent.
    Ranks tiles in descending order of priority. L2 full tiles only.
    """
    df = validate_input_df(df, "optical_only")
    
    if "optical_p_flood" in df.columns:
        p_col = df["optical_p_flood"].fillna(0.0)
    elif "p_flood" in df.columns:
        p_col = df["p_flood"].fillna(0.0)
    else:
        warnings.warn("optical_p_flood missing; falling back to 0.0.")
        p_col = pd.Series(0.0, index=df.index)

    ext = df["extent"].fillna(0.0) if "extent" in df.columns else pd.Series(0.0, index=df.index)
    df["_opt_priority"] = p_col * ext

    # Deterministic tie-breaking on capture_order
    sorted_df = df.sort_values(by=["_opt_priority", "capture_order"], ascending=[False, True])
    packets = []
    for _, row in sorted_df.iterrows():
        ppb = float(row["_opt_priority"]) / float(row["bytes_l2"]) if row["bytes_l2"] > 0 else 0.0
        packets.append(Packet(
            tile_id=str(row["tile_id"]),
            layer="L2",
            bytes_size=int(row["bytes_l2"]),
            priority=float(row["_opt_priority"]),
            priority_per_byte=ppb,
            capture_order=int(row["capture_order"]),
            critical=bool(row["critical"])
        ))
    return packets


def schedule_colour_index(
    df: pd.DataFrame,
    water_index_col: str = DEFAULT_WATER_INDEX_COL,
    **kwargs
) -> List[Packet]:
    """
    POLICY 4: colour_index
    Ranks tiles by a water-index score (e.g. NDWI) provided by Madhavan.
    L2 full tiles only.
    """
    df = validate_input_df(df, "colour_index")
    
    if water_index_col not in df.columns:
        warnings.warn(f"Water index column '{water_index_col}' not found. Falling back to 0.0.")
        df["_index_score"] = 0.0
    else:
        df["_index_score"] = df[water_index_col].fillna(0.0)

    # Sort by water index descending, tie break by capture_order
    sorted_df = df.sort_values(by=["_index_score", "capture_order"], ascending=[False, True])
    packets = []
    for _, row in sorted_df.iterrows():
        p = calculate_priority(row)
        ppb = calculate_priority_per_byte(row)
        packets.append(Packet(
            tile_id=str(row["tile_id"]),
            layer="L2",
            bytes_size=int(row["bytes_l2"]),
            priority=p,
            priority_per_byte=ppb,
            capture_order=int(row["capture_order"]),
            critical=bool(row["critical"])
        ))
    return packets


def schedule_orbit_prism(
    df: pd.DataFrame,
    critical_threshold: float = DEFAULT_CRITICAL_THRESHOLD,
    **kwargs
) -> List[Packet]:
    """
    POLICY 5: orbit_prism (Main Proposed Algorithm)
    Three-stage hierarchical packet transmission:
      Stage 1: L0 Alerts (32 B) for tiles with p_hazard >= critical_threshold.
      Stage 2: L1 Previews (bytes_l1) for qualifying tiles, sorted by Priority Score.
      Stage 3: L2 Full Tiles (bytes_l2), sorted by Priority-per-Byte.
    """
    df = validate_input_df(df, "orbit_prism")
    
    # Calculate hazard probabilities and priorities
    p_hazards = []
    priorities = []
    ppbs = []
    hazard_types = []

    for _, row in df.iterrows():
        p_h, ext, h_type = calculate_effective_hazard(row)
        prio = p_h * ext
        b2 = float(row.get("bytes_l2", 1048576))
        b2 = b2 if b2 > 0 else 1048576.0
        p_hazards.append(p_h)
        priorities.append(prio)
        ppbs.append(prio / b2)
        hazard_types.append(h_type)

    work_df = df.copy()
    work_df["_p_hazard"] = p_hazards
    work_df["_priority"] = priorities
    work_df["_ppb"] = ppbs
    work_df["_h_type"] = hazard_types

    packets: List[Packet] = []

    # --- STAGE 1: L0 Emergency Alerts ---
    # Qualifying tiles: calibrated hazard probability >= critical_threshold
    l0_candidates = work_df[work_df["_p_hazard"] >= critical_threshold].copy()
    # Rank alerts by priority descending, then capture order
    l0_sorted = l0_candidates.sort_values(by=["_priority", "capture_order"], ascending=[False, True])
    for _, row in l0_sorted.iterrows():
        packets.append(Packet(
            tile_id=str(row["tile_id"]),
            layer="L0",
            bytes_size=int(row["bytes_l0"]),
            priority=float(row["_priority"]),
            priority_per_byte=float(row["_ppb"]),
            capture_order=int(row["capture_order"]),
            critical=bool(row["critical"]),
            hazard_type=str(row["_h_type"])
        ))

    # --- STAGE 2: L1 Previews ---
    # Send L1 previews for all qualifying tiles that received alerts, ranked by priority score
    l1_sorted = l0_candidates.sort_values(by=["_priority", "capture_order"], ascending=[False, True])
    for _, row in l1_sorted.iterrows():
        packets.append(Packet(
            tile_id=str(row["tile_id"]),
            layer="L1",
            bytes_size=int(row["bytes_l1"]),
            priority=float(row["_priority"]),
            priority_per_byte=float(row["_ppb"]),
            capture_order=int(row["capture_order"]),
            critical=bool(row["critical"]),
            hazard_type=str(row["_h_type"])
        ))

    # --- STAGE 3: L2 Full Tiles ---
    # Rank all candidate tiles by Priority per Byte descending
    # Ties broken deterministically by capture_order
    l2_sorted = work_df.sort_values(by=["_ppb", "capture_order"], ascending=[False, True])
    for _, row in l2_sorted.iterrows():
        packets.append(Packet(
            tile_id=str(row["tile_id"]),
            layer="L2",
            bytes_size=int(row["bytes_l2"]),
            priority=float(row["_priority"]),
            priority_per_byte=float(row["_ppb"]),
            capture_order=int(row["capture_order"]),
            critical=bool(row["critical"]),
            hazard_type=str(row["_h_type"])
        ))

    return packets


POLICY_REGISTRY = {
    "capture_order": schedule_capture_order,
    "discard_cloudy": schedule_discard_cloudy,
    "optical_only": schedule_optical_only,
    "colour_index": schedule_colour_index,
    "orbit_prism": schedule_orbit_prism,
}


def get_policy(name: str):
    """Retrieve a scheduling policy by name."""
    if name not in POLICY_REGISTRY:
        raise ValueError(f"Unknown policy '{name}'. Available: {list(POLICY_REGISTRY.keys())}")
    return POLICY_REGISTRY[name]


def list_policies() -> List[str]:
    """List all registered policy names."""
    return list(POLICY_REGISTRY.keys())

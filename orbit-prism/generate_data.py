import pandas as pd
import numpy as np

np.random.seed(42)
n_tiles = 80

tile_ids = [f"tile_{i:03d}" for i in range(1, n_tiles + 1)]
capture_order = list(range(1, n_tiles + 1))
cloud_frac = np.random.uniform(0.0, 1.0, size=n_tiles)

# Optical sees poorly through clouds, so if cloud_frac >= 0.5, optical_p_flood is degraded or low
optical_p_flood = np.zeros(n_tiles)
radar_p_flood = np.zeros(n_tiles)
true_flood = np.zeros(n_tiles, dtype=bool)

# Let ~25 tiles have true flood / hazard
true_flood_indices = np.random.choice(n_tiles, size=25, replace=False)
true_flood[true_flood_indices] = True

# Extent
extent = np.zeros(n_tiles)
extent[true_flood_indices] = np.random.uniform(0.3, 0.95, size=25)
extent[~true_flood] = np.random.uniform(0.0, 0.15, size=n_tiles - 25)

# Water index (e.g. NDWI) provided by Madhavan
water_index = np.zeros(n_tiles)

for i in range(n_tiles):
    is_fl = true_flood[i]
    cf = cloud_frac[i]
    
    if is_fl:
        radar_p_flood[i] = np.clip(np.random.normal(0.88, 0.06), 0.70, 0.99)
        if cf < 0.5:
            optical_p_flood[i] = np.clip(np.random.normal(0.92, 0.05), 0.75, 0.99)
            water_index[i] = np.random.uniform(0.5, 0.9)
        else:
            # Under clouds, optical model misses or is noisy
            optical_p_flood[i] = np.clip(np.random.normal(0.20, 0.15), 0.01, 0.45)
            water_index[i] = np.random.uniform(-0.2, 0.3)
    else:
        radar_p_flood[i] = np.clip(np.random.normal(0.12, 0.08), 0.01, 0.35)
        if cf < 0.5:
            optical_p_flood[i] = np.clip(np.random.normal(0.08, 0.05), 0.01, 0.25)
            water_index[i] = np.random.uniform(-0.5, 0.2)
        else:
            optical_p_flood[i] = np.clip(np.random.normal(0.15, 0.10), 0.01, 0.35)
            water_index[i] = np.random.uniform(-0.3, 0.2)

# Calibrated p_flood: fusion of optical (<0.5) and radar (>=0.5)
calibrated_p_flood = np.where(cloud_frac < 0.5, optical_p_flood, radar_p_flood)

# Wildfire hazard simulation (multi-hazard support)
# A few tiles also exhibit wildfire features
p_fire = np.clip(np.random.normal(0.05, 0.05, size=n_tiles), 0.0, 1.0)
fire_indices = [5, 18, 33, 47, 62]
for fi in fire_indices:
    p_fire[fi] = np.random.uniform(0.85, 0.98)
    if not true_flood[fi]:
        extent[fi] = np.random.uniform(0.4, 0.8)

# Critical threshold: e.g. calibrated_p_flood >= 0.70 OR p_fire >= 0.70 and extent >= 0.25
critical = ((calibrated_p_flood >= 0.70) & (extent >= 0.25)) | (p_fire >= 0.70)

# Byte sizes
bytes_l0 = np.full(n_tiles, 32, dtype=int)
bytes_l1 = np.random.randint(6000, 12000, size=n_tiles)
bytes_l2 = np.random.randint(700000, 1100000, size=n_tiles)

df = pd.DataFrame({
    "tile_id": tile_ids,
    "capture_order": capture_order,
    "cloud_frac": np.round(cloud_frac, 3),
    "optical_p_flood": np.round(optical_p_flood, 4),
    "radar_p_flood": np.round(radar_p_flood, 4),
    "calibrated_p_flood": np.round(calibrated_p_flood, 4),
    "p_fire": np.round(p_fire, 4),
    "extent": np.round(extent, 4),
    "water_index": np.round(water_index, 4),
    "bytes_l0": bytes_l0,
    "bytes_l1": bytes_l1,
    "bytes_l2": bytes_l2,
    "critical": critical.astype(int)
})

df.to_csv("C:/Users/deepa/.gemini/antigravity/scratch/orbit-prism/data/fake_tiles.csv", index=False)
print(f"Generated fake_tiles.csv with {len(df)} rows and {df['critical'].sum()} critical tiles.")

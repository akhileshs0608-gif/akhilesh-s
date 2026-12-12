# 無限城 — MUGEN-JŌ | 3D Infinity Castle UI/UX Web Experience

An interactive, real-time 3D spatial website inspired by the iconic **Infinity Castle** (*Mugen-jō*) — featuring non-Euclidean traditional Japanese architecture, glowing backlit washi shoji chambers, upside-down pagodas, six-axis wooden staircases, swaying paper chōchin lanterns, and real-time Biwa-driven architectural shifting.

## Highlights

- **Real-Time 3D Infinity Castle Engine (Three.js + UnrealBloom)**:
  - **100% Procedural PBR-style Japanese Textures**: Aged dark hinoki cedar planks, backlit kumiko washi shoji screens (bright, warm, bamboo-silhouette, and dim variants), woven igusa tatami mats with dark brocade borders, curved kawara roof tiles, and gold-leaf byōbu screens.
  - **Gravity-Defying Multi-Axis Architecture**: Upright pavilions, completely upside-down hanging pagodas, sideways vertical chasm chambers, grand crisscrossing staircases, lantern-lined bridges, and Nakime's central floating Biwa Sanctuary.
  - **Real-Time Biwa Architectural Shift**: Strum the Biwa (`Space` or the central `琵琶` medallion) or click any 3D pavilion to slide rooms, rotate stairs/bridges, open/close shoji doors, emit a 3D golden shockwave ring, and play a synthesized Biwa twang via the Web Audio API.
- **Luxury Japanese Spatial UI/UX**:
  - Sliding Shoji Door preloader curtain
  - 5 guided spatial chapters with smooth camera choreography & mouse parallax
  - Interactive **Gravity Inversion (180°)**, **Castle Formation Matrix** (*Labyrinth*, *Abyssal Vortex*, *Inverted Citadel*, *Grand Reveal*), **Atmosphere Mood Presets** (*Amber Lantern*, *Crimson Eclipse*, *Midnight Ink*), **Free 3D Orbit & WASD Flight**, live **Bloom & Mist Studio**, and **Zen Mode** (`Z`).

## Run Locally (Zero Build Step)

```bash
node server.mjs
```

Then open `http://127.0.0.1:5173`.

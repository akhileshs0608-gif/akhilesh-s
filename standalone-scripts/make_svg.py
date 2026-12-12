import os

svg_content = """<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 720" width="1200" height="720" style="background: #06080C; font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;">
  <defs>
    <!-- Background Glow -->
    <radialGradient id="bg-glow" cx="75%" cy="50%" r="45%">
      <stop offset="0%" stop-color="#00D2FF" stop-opacity="0.12"/>
      <stop offset="100%" stop-color="#06080C" stop-opacity="0"/>
    </radialGradient>

    <!-- Header Gradient -->
    <linearGradient id="header-grad" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="#0084FF"/>
      <stop offset="50%" stop-color="#00D2FF"/>
      <stop offset="100%" stop-color="#00FF87"/>
    </linearGradient>

    <!-- Active Pillar Left Face Gradient -->
    <linearGradient id="pillar-left" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#00E5FF"/>
      <stop offset="100%" stop-color="#00FF87"/>
    </linearGradient>

    <!-- Active Pillar Right Face Gradient (Shadowed) -->
    <linearGradient id="pillar-right" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#0099B8"/>
      <stop offset="100%" stop-color="#059669"/>
    </linearGradient>

    <!-- Active Pillar Top Cap Gradient -->
    <linearGradient id="pillar-cap" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#38E1FF"/>
      <stop offset="100%" stop-color="#6EE7B7"/>
    </linearGradient>

    <!-- Ghost Pillar Gradient -->
    <linearGradient id="ghost-grad" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#0C2538" stop-opacity="0.6"/>
      <stop offset="100%" stop-color="#06141F" stop-opacity="0.2"/>
    </linearGradient>
    <linearGradient id="ghost-right" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#081926" stop-opacity="0.7"/>
      <stop offset="100%" stop-color="#030B12" stop-opacity="0.3"/>
    </linearGradient>
  </defs>

  <!-- Ambient Glow -->
  <rect width="1200" height="720" fill="url(#bg-glow)"/>

  <!-- ================= HEADER ================= -->
  <g id="Header">
    <text x="600" y="80" text-anchor="middle" font-size="42" font-weight="800" fill="url(#header-grad)" letter-spacing="-0.5">Tokenomics</text>
  </g>

  <!-- ================= MAIN CARD CONTAINER ================= -->
  <g id="Main-Card">
    <!-- Card Background -->
    <rect x="80" y="120" width="1040" height="520" rx="24" fill="#111620" stroke="#1F2736" stroke-width="1.5"/>

    <!-- ================= LEFT COLUMN ================= -->
    <g id="Left-Column">
      <!-- Total Token Supply Box -->
      <g id="Supply-Box">
        <rect x="116" y="156" width="380" height="80" rx="14" fill="#171E2B" stroke="#242F42" stroke-width="1"/>
        <text x="136" y="186" font-size="13" font-weight="600" fill="#00FF87" letter-spacing="0.3">Total Token Supply</text>
        <text x="136" y="218" font-size="26" font-weight="700" fill="#FFFFFF">1 Billion</text>
      </g>

      <!-- Legend Card -->
      <g id="Legend-Box">
        <rect x="116" y="252" width="380" height="352" rx="14" fill="#171E2B" stroke="#242F42" stroke-width="1"/>

        <!-- Row 1: Smart Minting System (70%) -->
        <g id="Item-Smart-Minting" transform="translate(136, 280)">
          <rect x="0" y="0" width="12" height="12" rx="2" fill="#2B7FFF"/>
          <text x="26" y="11" font-size="14" font-weight="500" fill="#E2E8F0">Smart Minting System</text>
          <text x="340" y="11" text-anchor="end" font-size="14" font-weight="700" fill="#FFFFFF">70%</text>
        </g>

        <!-- Row 2: Team, Board and Investors (8%) -->
        <g id="Item-Team" transform="translate(136, 320)">
          <rect x="0" y="0" width="12" height="12" rx="2" fill="#94A3B8"/>
          <text x="26" y="11" font-size="14" font-weight="500" fill="#E2E8F0">Team, Board and Investors</text>
          <text x="340" y="11" text-anchor="end" font-size="14" font-weight="700" fill="#FFFFFF">8%</text>
        </g>

        <!-- Row 3: Marketing (2%) -->
        <g id="Item-Marketing" transform="translate(136, 360)">
          <rect x="0" y="0" width="12" height="12" rx="2" fill="#94A3B8"/>
          <text x="26" y="11" font-size="14" font-weight="500" fill="#E2E8F0">Marketing</text>
          <text x="340" y="11" text-anchor="end" font-size="14" font-weight="700" fill="#FFFFFF">2%</text>
        </g>

        <!-- Row 4: Listing and Liquidity (12.5%) -->
        <g id="Item-Liquidity" transform="translate(136, 400)">
          <rect x="0" y="0" width="12" height="12" rx="2" fill="#FFFFFF"/>
          <text x="26" y="11" font-size="14" font-weight="500" fill="#E2E8F0">Listing and Liquidity</text>
          <text x="340" y="11" text-anchor="end" font-size="14" font-weight="700" fill="#FFFFFF">12.5%</text>
        </g>

        <!-- Row 5: Ecosystem & Treasury (2%) -->
        <g id="Item-Ecosystem" transform="translate(136, 440)">
          <rect x="0" y="0" width="12" height="12" rx="2" fill="#FACC15"/>
          <text x="26" y="11" font-size="14" font-weight="500" fill="#E2E8F0">Ecosystem &amp; Treasury</text>
          <text x="340" y="11" text-anchor="end" font-size="14" font-weight="700" fill="#FFFFFF">2%</text>
        </g>

        <!-- Row 6: Rewards and Airdrops (3%) -->
        <g id="Item-Rewards" transform="translate(136, 480)">
          <rect x="0" y="0" width="12" height="12" rx="2" fill="#FACC15"/>
          <text x="26" y="11" font-size="14" font-weight="500" fill="#E2E8F0">Rewards and Airdrops</text>
          <text x="340" y="11" text-anchor="end" font-size="14" font-weight="700" fill="#FFFFFF">3%</text>
        </g>

        <!-- Row 7: Reserve (2%) -->
        <g id="Item-Reserve" transform="translate(136, 520)">
          <rect x="0" y="0" width="12" height="12" rx="2" fill="#FACC15"/>
          <text x="26" y="11" font-size="14" font-weight="500" fill="#E2E8F0">Reserve</text>
          <text x="340" y="11" text-anchor="end" font-size="14" font-weight="700" fill="#FFFFFF">2%</text>
        </g>

        <!-- Row 8: Staking (0.5%) -->
        <g id="Item-Staking" transform="translate(136, 560)">
          <rect x="0" y="0" width="12" height="12" rx="2" fill="#FACC15"/>
          <text x="26" y="11" font-size="14" font-weight="500" fill="#E2E8F0">Staking</text>
          <text x="340" y="11" text-anchor="end" font-size="14" font-weight="700" fill="#FFFFFF">0.5%</text>
        </g>
      </g>
    </g>

    <!-- ================= RIGHT COLUMN: 3D ISOMETRIC CHART ================= -->
    <g id="Isometric-3D-Chart">
"""

base_y = 560
ghost_h = 340
col_dx = 19
col_dy = 11

columns_data = [
    (560, 240, '70%'),
    (630, 50, '8%'),
    (700, 22, '2%'),
    (770, 72, '12.5%'),
    (840, 22, '2%'),
    (910, 28, '3%'),
    (980, 22, '2%'),
    (1050, 14, '0.5%')
]

for i, (cx, ah, pct) in enumerate(columns_data, 1):
    svg_content += f"""
      <!-- Pillar {i} ({pct}) -->
      <g id="Pillar-{i}">
        <!-- Ghost Full Column -->
        <polygon points="{cx},{base_y - ghost_h - col_dy} {cx + col_dx},{base_y - ghost_h} {cx},{base_y - ghost_h + col_dy} {cx - col_dx},{base_y - ghost_h}" fill="#0F2F4A" stroke="#1E496D" stroke-width="1" opacity="0.6"/>
        <polygon points="{cx - col_dx},{base_y - ghost_h} {cx},{base_y - ghost_h + col_dy} {cx},{base_y + col_dy} {cx - col_dx},{base_y}" fill="url(#ghost-grad)" stroke="#163854" stroke-width="0.8"/>
        <polygon points="{cx},{base_y - ghost_h + col_dy} {cx + col_dx},{base_y - ghost_h} {cx + col_dx},{base_y} {cx},{base_y + col_dy}" fill="url(#ghost-right)" stroke="#163854" stroke-width="0.8"/>

        <!-- Active Colored Base Pillar -->
        <polygon points="{cx - col_dx},{base_y - ah} {cx},{base_y - ah + col_dy} {cx},{base_y + col_dy} {cx - col_dx},{base_y}" fill="url(#pillar-left)"/>
        <polygon points="{cx},{base_y - ah + col_dy} {cx + col_dx},{base_y - ah} {cx + col_dx},{base_y} {cx},{base_y + col_dy}" fill="url(#pillar-right)"/>
        <polygon points="{cx},{base_y - ah - col_dy} {cx + col_dx},{base_y - ah} {cx},{base_y - ah + col_dy} {cx - col_dx},{base_y - ah}" fill="url(#pillar-cap)" stroke="#A7F3D0" stroke-width="0.8"/>
      </g>
"""

svg_content += """
    </g>
  </g>
</svg>"""

out_path = "C:/Users/deepa/.gemini/antigravity/scratch/tokenomics_figma.svg"
with open(out_path, "w", encoding="utf-8") as f:
    f.write(svg_content)

print("SVG generated successfully at:", out_path)

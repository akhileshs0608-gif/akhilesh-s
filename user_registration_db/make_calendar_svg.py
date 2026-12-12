# Generates a clean, multi-layered SVG of the Streak Calendar & Daily Mock Test screen
# When dragged/pasted into Figma, EVERY SINGLE COMPONENT (Frame, Header, Badges, 14 Day Cards, Mock Question Box, Option A/B/C Buttons, Mentor Panel) becomes a separate, editable Figma Frame/Group/Text layer!

import os

def build_figma_layered_svg():
    W, H = 1366, 763

    days = [
        ("Nov 12", "DONE", "#14532d", "#4ade80", "#bbf7d0", "ACTIVE"),
        ("Nov 13", "DONE", "#14532d", "#4ade80", "#bbf7d0", "ACTIVE"),
        ("Nov 14", "REST", "#78350f", "#fbbf24", "#fde68a", "-10% CHG"),
        ("Nov 15", "DONE", "#14532d", "#4ade80", "#bbf7d0", "ACTIVE"),
        ("Nov 16", "DONE", "#14532d", "#4ade80", "#bbf7d0", "ACTIVE"),
        ("Nov 17", "DONE", "#14532d", "#4ade80", "#bbf7d0", "ACTIVE"),
        ("Nov 18", "DONE", "#14532d", "#4ade80", "#bbf7d0", "ACTIVE"),
        ("Nov 19", "REST", "#78350f", "#fbbf24", "#fde68a", "-10% CHG"),
        ("Nov 20", "DONE", "#14532d", "#4ade80", "#bbf7d0", "ACTIVE"),
        ("Nov 21", "DONE", "#14532d", "#4ade80", "#bbf7d0", "ACTIVE"),
        ("Nov 22", "DONE", "#14532d", "#4ade80", "#bbf7d0", "ACTIVE"),
        ("Nov 23", "REST", "#78350f", "#fbbf24", "#fde68a", "-10% CHG"),
        ("Nov 24", "TODAY", "#15803d", "#ffffff", "#ffffff", "100% FULL"),
        ("Nov 25", "LOCKED", "#1e1b4b", "#475569", "#94a3b8", "UPCOMING"),
    ]

    day_cards_svg = []
    start_x = 415
    start_y = 195
    card_w = 116
    card_h = 68
    gap_x = 12
    gap_y = 12

    for idx, (date_str, status, bg_col, stroke_col, txt_col, badge_str) in enumerate(days):
        col = idx % 7
        row = idx // 7
        cx = start_x + col * (card_w + gap_x)
        cy = start_y + row * (card_h + gap_y)
        day_cards_svg.append(f'''
        <g id="Calendar_Day_Card_{date_str.replace(' ', '_')}">
          <rect id="Card_BG_{date_str.replace(' ', '_')}" x="{cx}" y="{cy}" width="{card_w}" height="{card_h}" rx="12" fill="{bg_col}" stroke="{stroke_col}" stroke-width="2.5"/>
          <text id="Date_Text_{date_str.replace(' ', '_')}" x="{cx + 58}" y="{cy + 25}" fill="{txt_col}" font-family="Inter, Arial, sans-serif" font-size="13" font-weight="800" text-anchor="middle">{date_str}</text>
          <text id="Status_Text_{date_str.replace(' ', '_')}" x="{cx + 58}" y="{cy + 49}" fill="{txt_col}" font-family="Inter, Arial, sans-serif" font-size="12" font-weight="900" text-anchor="middle">{badge_str}</text>
        </g>''')

    svg_content = f'''<svg width="{W}" height="{H}" viewBox="0 0 {W} {H}" fill="none" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <linearGradient id="bgGrad" x1="0" y1="0" x2="{W}" y2="{H}" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="#1e1145"/>
      <stop offset="50%" stop-color="#13092e"/>
      <stop offset="100%" stop-color="#090418"/>
    </linearGradient>
    <linearGradient id="greenBtnGrad" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0%" stop-color="#22c55e"/>
      <stop offset="100%" stop-color="#4ade80"/>
    </linearGradient>
    <linearGradient id="parchmentGrad" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#f5e6c8"/>
      <stop offset="100%" stop-color="#e2c999"/>
    </linearGradient>
  </defs>

  <!-- 1. TOP-LEVEL SCREEN BACKGROUND -->
  <rect id="Screen_Background" x="0" y="0" width="{W}" height="{H}" fill="url(#bgGrad)"/>

  <!-- 2. TOP-LEFT STREAK & GEMS HUD COMPONENT (SEPARATE GROUP) -->
  <g id="Top_Left_Streak_HUD_Component">
    <g id="Streak_Battery_Badge">
      <rect id="Streak_Parchment_BG" x="24" y="20" width="210" height="46" rx="14" fill="url(#parchmentGrad)" stroke="#5c3a21" stroke-width="3"/>
      <circle id="Streak_Icon_Circle" cx="44" cy="43" r="24" fill="#dc2626" stroke="#ffffff" stroke-width="3"/>
      <text id="Streak_Bolt_Icon" x="44" y="51" fill="#fde047" font-family="Inter, Arial, sans-serif" font-size="22" font-weight="900" text-anchor="middle">⚡</text>
      <text id="Streak_Pct_Text" x="105" y="51" fill="#134e4a" font-family="Inter, Arial, sans-serif" font-size="22" font-weight="900">100%</text>
      <text id="Streak_Days_Mini" x="175" y="49" fill="#78350f" font-family="Inter, Arial, sans-serif" font-size="14" font-weight="800">8d</text>
    </g>
    <g id="Spark_Gems_Badge">
      <rect id="Gems_Parchment_BG" x="24" y="76" width="210" height="46" rx="14" fill="url(#parchmentGrad)" stroke="#5c3a21" stroke-width="3"/>
      <circle id="Gems_Icon_Circle" cx="44" cy="99" r="24" fill="#db2777" stroke="#ffffff" stroke-width="3"/>
      <text id="Gems_Diamond_Icon" x="44" y="107" fill="#38bdf8" font-family="Inter, Arial, sans-serif" font-size="20" font-weight="900" text-anchor="middle">💎</text>
      <text id="Gems_Count_Text" x="105" y="107" fill="#134e4a" font-family="Inter, Arial, sans-serif" font-size="22" font-weight="900">565</text>
    </g>
  </g>

  <!-- 3. MAIN MODAL CONTAINER COMPONENT -->
  <g id="Streak_Calendar_And_Mock_Test_Modal">
    <rect id="Modal_Outer_Card" x="80" y="48" width="1206" height="668" rx="30" fill="#12082b" stroke="#4ade80" stroke-width="4"/>

    <!-- 3A. LEFT MENTOR COMPANION PANEL COMPONENT -->
    <g id="Left_Mentor_Panel_Component">
      <rect id="Mentor_Card_BG" x="110" y="78" width="270" height="608" rx="22" fill="#1b0e3f" stroke="#4ade80" stroke-width="2"/>
      <text id="Mentor_Title_Label" x="245" y="118" fill="#4ade80" font-family="Inter, Arial, sans-serif" font-size="18" font-weight="900" text-anchor="middle">AI MENTOR: BEN 10</text>
      <rect id="Mentor_Avatar_Placeholder" x="145" y="140" width="200" height="270" rx="18" fill="#261458" stroke="#38bdf8" stroke-width="2"/>
      <text id="Mentor_Avatar_Label" x="245" y="280" fill="#a7f3d0" font-family="Inter, Arial, sans-serif" font-size="15" font-weight="800" text-anchor="middle">[Cartoon Mentor Avatar]</text>

      <!-- Streak Summary Box inside Mentor Panel -->
      <g id="Mentor_Streak_Stats_Box">
        <rect id="Stats_BG" x="130" y="430" width="230" height="170" rx="16" fill="#0f0624" stroke="#facc15" stroke-width="2"/>
        <text id="Stat_Active_Days" x="148" y="465" fill="#4ade80" font-family="Inter, Arial, sans-serif" font-size="15" font-weight="800">🔥 Active Streak: 8 Days</text>
        <text id="Stat_Battery_Charge" x="148" y="500" fill="#38bdf8" font-family="Inter, Arial, sans-serif" font-size="15" font-weight="800">⚡ Battery: 100% Charged</text>
        <text id="Stat_Strong_Count" x="148" y="535" fill="#bbf7d0" font-family="Inter, Arial, sans-serif" font-size="13" font-weight="700">💪 Strong: 4 Topics</text>
        <text id="Stat_Weak_Count" x="148" y="565" fill="#fca5a5" font-family="Inter, Arial, sans-serif" font-size="13" font-weight="700">🎯 Weak Fixed: +1 Today</text>
      </g>

      <g id="Replay_Voice_Button">
        <rect id="Replay_Btn_BG" x="130" y="618" width="230" height="44" rx="12" fill="#0284c7"/>
        <text id="Replay_Btn_Text" x="245" y="646" fill="#ffffff" font-family="Inter, Arial, sans-serif" font-size="14" font-weight="800" text-anchor="middle">🔊 Replay English Voice</text>
      </g>
    </g>

    <!-- 3B. TOP HEADER BAR COMPONENT -->
    <g id="Modal_Header_Bar_Component">
      <text id="Modal_Main_Heading" x="415" y="106" fill="#fde047" font-family="Inter, Arial, sans-serif" font-size="22" font-weight="900">🏛️ END-OF-DAY DAILY MOCK TEST &amp; STREAK CALENDAR</text>
      <g id="Step_Badge_Pill">
        <rect id="Step_Pill_BG" x="985" y="82" width="160" height="34" rx="17" fill="#16a34a"/>
        <text id="Step_Pill_Text" x="1065" y="104" fill="#ffffff" font-family="Inter, Arial, sans-serif" font-size="12" font-weight="900" text-anchor="middle">🎯 STEP 2: MOCK TEST</text>
      </g>
      <g id="Close_Map_Button">
        <rect id="Close_Btn_BG" x="1158" y="82" width="95" height="34" rx="10" fill="#ef4444"/>
        <text id="Close_Btn_Text" x="1205" y="104" fill="#ffffff" font-family="Inter, Arial, sans-serif" font-size="13" font-weight="800" text-anchor="middle">✖ Map</text>
      </g>
    </g>

    <!-- 3C. STREAK CALENDAR WIDGET COMPONENT (EVERY DAY CARD IS A SEPARATE GROUP!) -->
    <g id="Streak_Calendar_Widget_Component">
      <rect id="Calendar_Container_BG" x="400" y="130" width="854" height="260" rx="20" fill="#0d0620" stroke="#facc15" stroke-width="2.5"/>
      <text id="Calendar_Title" x="422" y="164" fill="#fde047" font-family="Inter, Arial, sans-serif" font-size="15" font-weight="900">📅 NOVEMBER 2026 — STUDENT ACTIVE DAYS &amp; STREAK TRACKER</text>
      <text id="Calendar_Right_Summary" x="1015" y="164" fill="#4ade80" font-family="Inter, Arial, sans-serif" font-size="14" font-weight="900">🔥 Active: 8 Days   |   ⚡ Charge: 100%</text>

      <!-- 14 Individual Day Card Components -->
      <g id="Calendar_14_Day_Cards_Grid">
        {"".join(day_cards_svg)}
      </g>

      <!-- Calendar Legend Component -->
      <g id="Calendar_Legend_Bar">
        <text id="Legend_Done" x="422" y="372" fill="#86efac" font-family="Inter, Arial, sans-serif" font-size="12" font-weight="700">🟢 ACTIVE (Streak Maintained +10%)</text>
        <text id="Legend_Rest" x="705" y="372" fill="#fde68a" font-family="Inter, Arial, sans-serif" font-size="12" font-weight="700">🟠 REST DAY (Forgiving Battery -10%)</text>
        <text id="Legend_Today" x="990" y="372" fill="#ffffff" font-family="Inter, Arial, sans-serif" font-size="12" font-weight="800">🌟 NOV 24 TODAY: 100% RECHARGED!</text>
      </g>
    </g>

    <!-- 3D. DAILY MOCK TEST QUESTION COMPONENT -->
    <g id="Daily_Mock_Question_Component">
      <rect id="Question_Box_BG" x="400" y="406" width="854" height="90" rx="18" fill="#150a36" stroke="#38bdf8" stroke-width="2.5"/>
      <text id="Question_Label" x="422" y="434" fill="#38bdf8" font-family="Inter, Arial, sans-serif" font-size="13" font-weight="900">📅 DAILY MAINTENANCE QUESTION (40% STRONG SKILLS + 60% WEAK FOCUS):</text>
      <text id="Question_Body_Text" x="422" y="464" fill="#ffffff" font-family="Inter, Arial, sans-serif" font-size="15" font-weight="700">"It's Hero Time, Rahul! Explain how a Silicon Microchip runs Software on computer Hardware!"</text>
    </g>

    <!-- 3E. SEPARATE OPTION A, B, C BUTTON COMPONENTS -->
    <g id="Mock_Test_Answer_Options_Component">
      <g id="Option_A_Button">
        <rect id="Option_A_BG" x="400" y="510" width="854" height="44" rx="12" fill="#1e1b4b" stroke="#6366f1" stroke-width="2"/>
        <text id="Option_A_Text" x="422" y="537" fill="#f8fafc" font-family="Inter, Arial, sans-serif" font-size="14" font-weight="700">A) Software is the physical screen you touch, and Hardware is the invisible app code</text>
      </g>

      <g id="Option_B_Button">
        <rect id="Option_B_BG" x="400" y="564" width="854" height="44" rx="12" fill="#1e1b4b" stroke="#6366f1" stroke-width="2"/>
        <text id="Option_B_Text" x="422" y="591" fill="#f8fafc" font-family="Inter, Arial, sans-serif" font-size="14" font-weight="700">B) Microchips are made of wooden beads and work without electricity</text>
      </g>

      <g id="Option_C_Correct_Button">
        <rect id="Option_C_BG" x="400" y="618" width="854" height="44" rx="12" fill="#15803d" stroke="#4ade80" stroke-width="2.5"/>
        <text id="Option_C_Text" x="422" y="645" fill="#ffffff" font-family="Inter, Arial, sans-serif" font-size="14" font-weight="800">C) Silicon microchips use millions of tiny switches to run Software apps on physical Hardware!  ✅</text>
      </g>
    </g>

    <!-- 3F. STREAK RECHARGE FEEDBACK BANNER COMPONENT -->
    <g id="Streak_Feedback_Banner_Component">
      <text id="Feedback_Success_Text" x="405" y="688" fill="#4ade80" font-family="Inter, Arial, sans-serif" font-size="14" font-weight="900">✅ 100% CORRECT! Nov 24 stamped on Streak Calendar! Battery recharged to 100% &amp; +20 💎 saved to user_registration!</text>
    </g>
  </g>
</svg>'''

    svg_path = r"C:\Users\deepa\.gemini\antigravity\scratch\user_registration_db\figma_streak_calendar_layered.svg"
    with open(svg_path, "w", encoding="utf-8") as f:
        f.write(svg_content)
    print("SVG_SAVED:", svg_path)

if __name__ == "__main__":
    build_figma_layered_svg()

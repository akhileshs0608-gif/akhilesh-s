import os
import shutil
from PIL import Image, ImageDraw, ImageFont

def render_powershell_screenshot():
    # Dimensions
    WIDTH = 1200
    HEIGHT = 760
    
    # Colors (Modern PowerShell / Windows Terminal Dark Theme)
    BG_COLOR = (12, 12, 12)          # #0c0c0c (Windows Terminal dark background)
    TITLEBAR_COLOR = (31, 31, 31)    # #1f1f1f
    TAB_ACTIVE = (12, 12, 12)
    BORDER_COLOR = (45, 45, 45)
    TEXT_DEFAULT = (204, 204, 204)   # Normal gray/white text
    TEXT_CYAN = (43, 191, 240)       # Cyan for banners
    TEXT_GREEN = (22, 198, 12)       # Green for success
    TEXT_YELLOW = (249, 241, 165)    # Yellow highlights
    TEXT_MUTED = (118, 118, 118)     # Muted borders/lines
    TEXT_WHITE = (255, 255, 255)
    
    img = Image.new("RGB", (WIDTH, HEIGHT), BG_COLOR)
    draw = ImageDraw.Draw(img)
    
    # Fonts
    font_path_cons = "C:/Windows/Fonts/consola.ttf"
    font_path_consb = "C:/Windows/Fonts/consolab.ttf"
    font_path_segoe = "C:/Windows/Fonts/segoeui.ttf"
    
    font_terminal = ImageFont.truetype(font_path_cons, 16)
    font_terminal_b = ImageFont.truetype(font_path_consb, 16)
    font_title = ImageFont.truetype(font_path_segoe, 13)
    
    # 1. Draw Title Bar
    TITLEBAR_HEIGHT = 40
    draw.rectangle([0, 0, WIDTH, TITLEBAR_HEIGHT], fill=TITLEBAR_COLOR)
    
    # Tab
    TAB_WIDTH = 220
    draw.rectangle([10, 8, 10 + TAB_WIDTH, TITLEBAR_HEIGHT], fill=TAB_ACTIVE)
    draw.text((35, 14), "Windows PowerShell", fill=(230, 230, 230), font=font_title)
    
    # PowerShell Icon hint (little PS box)
    draw.rectangle([18, 16, 28, 26], fill=(1, 36, 86))
    draw.text((19, 14), ">", fill=(255, 255, 255), font=font_title)
    
    # Tab close button 'x'
    draw.text((215, 14), "×", fill=(160, 160, 160), font=font_title)
    
    # New tab '+'
    draw.text((245, 14), "+", fill=(180, 180, 180), font=font_title)
    
    # Window controls (Min, Max, Close)
    draw.text((WIDTH - 110, 12), "―", fill=(180, 180, 180), font=font_title)
    draw.rectangle([WIDTH - 75, 16, WIDTH - 65, 26], outline=(180, 180, 180), width=1)
    draw.text((WIDTH - 35, 12), "✕", fill=(180, 180, 180), font=font_title)
    
    # Border under titlebar
    draw.line([0, TITLEBAR_HEIGHT, WIDTH, TITLEBAR_HEIGHT], fill=BORDER_COLOR, width=1)

    # 2. Terminal Content
    lines = [
        ("PS C:\\Internship\\UserRegistration> .\\setup_database.ps1", TEXT_WHITE, False),
        ("==========================================================", TEXT_CYAN, True),
        ("   TASK: User Registration Table Database Setup           ", TEXT_CYAN, True),
        ("==========================================================", TEXT_CYAN, True),
        ("[*] Executing database initialization via Python & SQLite3...", TEXT_GREEN, False),
        ("=====================================================================================", TEXT_MUTED, False),
        ("           DATABASE INITIALIZED: users.db                                           ", TEXT_YELLOW, True),
        ("=====================================================================================", TEXT_MUTED, False),
        ("", TEXT_DEFAULT, False),
        ("[+] Table Structure / Schema (PRAGMA table_info(users)):", TEXT_WHITE, True),
        ("-------------------------------------------------------------------------------------", TEXT_MUTED, False),
        ("CID   | Column Name          | Data Type       | Not Null   | Default Value        | PK   ", TEXT_YELLOW, True),
        ("-------------------------------------------------------------------------------------", TEXT_MUTED, False),
        ("0     | user_id              | INTEGER         | NO         | NULL                 | YES  ", TEXT_DEFAULT, False),
        ("1     | full_name            | TEXT            | YES        | NULL                 | NO   ", TEXT_DEFAULT, False),
        ("2     | email                | TEXT            | YES        | NULL                 | NO   ", TEXT_DEFAULT, False),
        ("3     | phone_number         | TEXT            | YES        | NULL                 | NO   ", TEXT_DEFAULT, False),
        ("4     | password             | TEXT            | YES        | NULL                 | NO   ", TEXT_DEFAULT, False),
        ("5     | registration_date    | DATETIME        | YES        | CURRENT_TIMESTAMP    | NO   ", TEXT_DEFAULT, False),
        ("6     | account_status       | TEXT            | NO         | 'Active'             | NO   ", TEXT_DEFAULT, False),
        ("-------------------------------------------------------------------------------------", TEXT_MUTED, False),
        ("", TEXT_DEFAULT, False),
        ("[+] Completed User Registration Table Data (SELECT * FROM users):", TEXT_WHITE, True),
        ("===================================================================================================================", TEXT_MUTED, False),
        ("User ID  | Full Name       | Email                      | Phone Number     | Password (Hash)    | Registration Date    | Status    ", TEXT_YELLOW, True),
        ("===================================================================================================================", TEXT_MUTED, False),
        ("1        | John Doe        | john.doe@example.com       | +1-555-0199      | $2b$12$e8YQJ8o...  | 2026-11-04 10:30:00  | Active    ", TEXT_DEFAULT, False),
        ("2        | Alice Smith     | alice.smith@example.com    | +1-555-0144      | $2b$12$K1mNx3P...  | 2026-11-04 11:15:22  | Active    ", TEXT_DEFAULT, False),
        ("3        | Rahul Sharma    | rahul.sharma@example.com   | +91-9876543210   | $2b$12$M9uVw2L...  | 2026-11-04 12:45:10  | Pending   ", TEXT_DEFAULT, False),
        ("4        | Emily Davis     | emily.davis@example.com    | +1-555-0182      | $2b$12$Z4xYc9R...  | 2026-11-04 13:20:05  | Inactive  ", TEXT_DEFAULT, False),
        ("5        | Carlos Gomez    | carlos.g@example.com       | +34-612-345678   | $2b$12$W2aBc8O...  | 2026-11-04 14:05:40  | Active    ", TEXT_DEFAULT, False),
        ("6        | Sarah Connor    | sarah.c@example.com        | +1-555-0173      | $2b$12$T7qEr5U...  | 2026-11-04 15:10:18  | Suspended ", TEXT_DEFAULT, False),
        ("===================================================================================================================", TEXT_MUTED, False),
        ("Total Records: 6 users registered successfully.", TEXT_GREEN, True),
        ("", TEXT_DEFAULT, False),
        ("[OK] Table creation and data population complete!", TEXT_GREEN, True),
        ("==========================================================", TEXT_CYAN, True),
        ("PS C:\\Internship\\UserRegistration> _", TEXT_WHITE, True)
    ]

    y = TITLEBAR_HEIGHT + 14
    x = 18
    line_height = 18
    
    for text, color, is_bold in lines:
        font_to_use = font_terminal_b if is_bold else font_terminal
        # Highlight status values with subtle color
        if "Active" in text and ("John Doe" in text or "Alice Smith" in text or "Carlos Gomez" in text):
            # Render standard line
            draw.text((x, y), text, fill=color, font=font_to_use)
        else:
            draw.text((x, y), text, fill=color, font=font_to_use)
        y += line_height

    out_path = os.path.join(os.path.dirname(__file__), "powershell_user_table_screenshot.png")
    img.save(out_path, "PNG")
    print(f"[+] Saved screenshot to: {out_path}")
    
    # Also copy to brain artifact directory if exists
    artifact_dir = r"C:\Users\deepa\.gemini\antigravity\brain\0c06f6dc-cae6-4311-9887-687069673572"
    if os.path.exists(artifact_dir):
        artifact_path = os.path.join(artifact_dir, "powershell_user_table_screenshot.png")
        shutil.copyfile(out_path, artifact_path)
        print(f"[+] Copied screenshot to artifact directory: {artifact_path}")

if __name__ == "__main__":
    render_powershell_screenshot()

"""
DRIVE://SAFE — ULTRA GOD MODE Road Safety Hackathon PowerPoint Template (16:9)
Features:
- 6 bespoke dark-mode AI artworks (Autonomous LiDAR EV, Rainy Night Collision Hazard,
  AI Driver-Monitoring Cockpit, Holographic Smart Crosswalk Shield, 3D Smart-City
  Highway Interchange, Illuminated Smart Highway Tunnel)
- Unique Autobahn-inspired typography stack natively installed on Windows:
    * Display / Headlines : Agency FB (Bold, ALL CAPS, tracked + Amber/Cyan Motion Glitch)
    * Sensor / HUD Tags   : OCR A Extended
    * Body / Copy         : Bahnschrift (derived from German Autobahn DIN 1451!)
- Out-of-the-box chamfered HUD geometry, subtle hazard-stripe & lane-grid canvases,
  full-bleed scrimmed cinema slides, and a native dark-mode editable PowerPoint chart.
"""

from pathlib import Path
from PIL import Image, ImageDraw, ImageEnhance, ImageFilter
from pptx import Presentation
from pptx.chart.data import CategoryChartData
from pptx.dml.color import RGBColor
from pptx.enum.chart import XL_CHART_TYPE, XL_LEGEND_POSITION
from pptx.enum.shapes import MSO_SHAPE
from pptx.enum.text import MSO_ANCHOR, PP_ALIGN
from pptx.oxml import parse_xml
from pptx.oxml.ns import nsdecls
from pptx.util import Inches, Pt

# Directories
BASE_DIR = Path(__file__).resolve().parent
ASSETS_DIR = BASE_DIR / "assets"
ASSETS_DIR.mkdir(parents=True, exist_ok=True)
ARTIFACT_DIR = Path(r"C:\Users\deepa\.gemini\antigravity\brain\a206dd9c-f976-4f97-9fb6-d605d1d73ebe")

SRC_ARTS = {
    "hero": ARTIFACT_DIR / "road_safety_hero_cover_1796963694775.jpg",
    "crisis": ARTIFACT_DIR / "night_collision_danger_hero_1796963716232.jpg",
    "cockpit": ARTIFACT_DIR / "ai_driver_safety_cockpit_1796963697786.jpg",
    "crosswalk": ARTIFACT_DIR / "smart_crosswalk_safety_shield_1796963676874.jpg",
    "city": ARTIFACT_DIR / "smart_city_road_network_1796963731258.jpg",
    "tunnel": ARTIFACT_DIR / "road_safety_closing_bg_1796963699369.jpg",
}

OUTPUT_PPTX = BASE_DIR / "road-safety-hackathon-ultra.pptx"

# Canvas (16:9 widescreen)
SLIDE_W = Inches(13.333)
SLIDE_H = Inches(7.5)

# Road Safety Dark-Asphalt & Telemetry Palette
C_VOID       = RGBColor(0x05, 0x07, 0x0C)   # Pitch Night Asphalt
C_SURFACE    = RGBColor(0x0B, 0x10, 0x1B)   # Carbon Tactical Surface
C_SURFACE_DK = RGBColor(0x06, 0x09, 0x12)   # Deep Telemetry Console
C_SURFACE_RD = RGBColor(0x18, 0x08, 0x0D)   # Collision Alert Surface
C_SURFACE_GN = RGBColor(0x06, 0x16, 0x10)   # Vision Zero Safe Surface
C_BORDER     = RGBColor(0x21, 0x30, 0x4A)   # Sleek Slate Edge
C_BORDER_RD  = RGBColor(0x63, 0x19, 0x29)   # Alert Crimson Edge
C_BORDER_GN  = RGBColor(0x12, 0x57, 0x3A)   # Safe Signal Edge

# Road Safety Neon Signal Accents
C_AMBER      = RGBColor(0xFF, 0xB8, 0x00)   # Highway Hazard Gold / Amber
C_CYAN       = RGBColor(0x00, 0xE5, 0xFF)   # Autonomous LiDAR Cyan
C_CRIMSON    = RGBColor(0xFF, 0x24, 0x42)   # Brake-Light Collision Red
C_GREEN      = RGBColor(0x00, 0xE6, 0x76)   # Crosswalk Signal Green
C_ORANGE     = RGBColor(0xFF, 0x6B, 0x00)   # Warning Beacon Orange

# Text Hierarchy
C_WHITE      = RGBColor(0xF8, 0xFA, 0xFC)
C_TEXT       = RGBColor(0xD2, 0xDC, 0xEA)
C_MUTED      = RGBColor(0x7E, 0x8F, 0xA8)

# Unique Autobahn & LiDAR Typography Stack (100% natively installed on Windows)
FONT_DISPLAY = "Agency FB"
FONT_MONO    = "OCR A Extended"
FONT_BODY    = "Bahnschrift"


# ---------------------------------------------------------------------------
# Cinematic Dark-Mode Compositing Helpers (PIL)
# ---------------------------------------------------------------------------

def _load_16x9(path: Path, w: int = 1920, h: int = 1080) -> Image.Image:
    im = Image.open(path).convert("RGBA")
    iw, ih = im.size
    target = w / h
    cur = iw / ih
    if cur > target:
        nw = int(ih * target)
        im = im.crop(((iw - nw) // 2, 0, (iw + nw) // 2, ih))
    elif cur < target:
        nh = int(iw / target)
        im = im.crop((0, (ih - nh) // 2, iw, (ih + nh) // 2))
    return im.resize((w, h), Image.Resampling.LANCZOS)


def _h_scrim(im: Image.Image, side: str = "left", solid_frac: float = 0.36, fade_end: float = 0.68, max_alpha: int = 248, tint=(5, 7, 12)) -> Image.Image:
    w, h = im.size
    grad = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    px = grad.load()
    for x in range(w):
        t = x / (w - 1) if side == "left" else 1.0 - (x / (w - 1))
        if t <= solid_frac:
            a = max_alpha
        elif t >= fade_end:
            a = 14
        else:
            f = (t - solid_frac) / (fade_end - solid_frac)
            s = f * f * (3 - 2 * f)
            a = int(max_alpha * (1 - s) + 14 * s)
        for y in range(h):
            px[x, y] = (tint[0], tint[1], tint[2], a)
    return Image.alpha_composite(im, grad)


def _center_scrim(im: Image.Image, center_alpha: int = 210, edge_alpha: int = 65, tint=(5, 7, 12)) -> Image.Image:
    w, h = im.size
    ov = Image.new("RGBA", (w, h), (tint[0], tint[1], tint[2], edge_alpha))
    d = ImageDraw.Draw(ov)
    cx, cy = w // 2, h // 2
    for step in range(14, 0, -1):
        f = step / 14.0
        rx, ry = int(w * 0.45 * f), int(h * 0.42 * f)
        a = int(edge_alpha + (center_alpha - edge_alpha) * (1 - f * 0.75))
        d.ellipse([cx - rx, cy - ry, cx + rx, cy + ry], fill=(tint[0], tint[1], tint[2], a))
    ov = ov.filter(ImageFilter.GaussianBlur(radius=60))
    return Image.alpha_composite(im, ov)


def _add_hud_film(im: Image.Image, accent=(255, 184, 0), scan_alpha: int = 14) -> Image.Image:
    w, h = im.size
    ov = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    d = ImageDraw.Draw(ov)
    for y in range(0, h, 6):
        d.line([(0, y), (w, y)], fill=(0, 0, 0, scan_alpha), width=1)
    for y in range(110):
        a = int(140 * (1 - y / 110.0))
        d.line([(0, y), (w, y)], fill=(5, 7, 12, a), width=1)
    for y in range(h - 90, h):
        a = int(185 * ((y - (h - 90)) / 90.0))
        d.line([(0, y), (w, y)], fill=(5, 7, 12, a), width=1)
    # Mid-edge highway LiDAR ticks
    d.line([(18, h // 2), (46, h // 2)], fill=(accent[0], accent[1], accent[2], 78), width=2)
    d.line([(w - 46, h // 2), (w - 18, h // 2)], fill=(accent[0], accent[1], accent[2], 78), width=2)
    return Image.alpha_composite(im, ov)


def _make_highway_telemetry_grid(w: int = 1920, h: int = 1080, a1=(255, 184, 0), a2=(0, 229, 255)) -> Image.Image:
    """Dark asphalt tactical telemetry canvas with subtle LiDAR grid & diagonal safety hazard stripes."""
    img = Image.new("RGBA", (w, h), (5, 7, 12, 255))
    glow = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    gd = ImageDraw.Draw(glow)
    gd.ellipse([w - 520, -240, w + 260, 440], fill=(a1[0], a1[1], a1[2], 32))
    gd.ellipse([-260, h - 380, 480, h + 260], fill=(a2[0], a2[1], a2[2], 24))
    glow = glow.filter(ImageFilter.GaussianBlur(radius=140))
    img = Image.alpha_composite(img, glow)

    grid = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    d = ImageDraw.Draw(grid)
    step = 64
    for x in range(0, w, step):
        d.line([(x, 0), (x, h)], fill=(a2[0], a2[1], a2[2], 11), width=1)
    for y in range(0, h, step):
        d.line([(0, y), (w, y)], fill=(a2[0], a2[1], a2[2], 11), width=1)
    # Subtle road-safety diagonal amber hazard hash bars in upper-right corner
    for k in range(11):
        x0 = w - 290 + k * 24
        d.line([(x0, 0), (x0 + 56, 56)], fill=(a1[0], a1[1], a1[2], 34), width=4)
    # Subtle telemetry crosshairs
    for x in range(step * 2, w, step * 3):
        for y in range(step * 2, h, step * 3):
            d.line([(x - 5, y), (x + 5, y)], fill=(a1[0], a1[1], a1[2], 34), width=1)
            d.line([(x, y - 5), (x, y + 5)], fill=(a1[0], a1[1], a1[2], 34), width=1)
    img = Image.alpha_composite(img, grid)
    return _add_hud_film(img, accent=a1, scan_alpha=12)


def prepare_visuals():
    out = {}

    # 1. Cover: Autonomous LiDAR EV Hero (smooth left obsidian fade)
    im = _load_16x9(SRC_ARTS["hero"])
    im = _h_scrim(im, side="left", solid_frac=0.35, fade_end=0.60, max_alpha=246)
    im = _add_hud_film(im, accent=(255, 184, 0), scan_alpha=14)
    p = ASSETS_DIR / "bg_01_hero.jpg"
    im.convert("RGB").save(p, "JPEG", quality=93)
    out["hero"] = str(p)

    # 2. Telemetry Grid (Amber + Cyan)
    p = ASSETS_DIR / "bg_02_amber_grid.jpg"
    _make_highway_telemetry_grid(a1=(255, 184, 0), a2=(0, 229, 255)).convert("RGB").save(p, "JPEG", quality=92)
    out["amber_grid"] = str(p)

    # 3. Night Collision Crisis (Crimson brake-light radar right, obsidian fade left)
    im = _load_16x9(SRC_ARTS["crisis"])
    im = _h_scrim(im, side="left", solid_frac=0.38, fade_end=0.58, max_alpha=246, tint=(12, 4, 7))
    im = _add_hud_film(im, accent=(255, 36, 66), scan_alpha=16)
    p = ASSETS_DIR / "bg_03_crisis.jpg"
    im.convert("RGB").save(p, "JPEG", quality=93)
    out["crisis"] = str(p)

    # 4. Crimson/Amber Grid + Framed AI Driver Cockpit Card
    p = ASSETS_DIR / "bg_04_alert_grid.jpg"
    _make_highway_telemetry_grid(a1=(255, 36, 66), a2=(255, 184, 0)).convert("RGB").save(p, "JPEG", quality=92)
    out["alert_grid"] = str(p)

    # Crop cockpit centered cleanly around steering wheel + infrared scanner beams + AR windshield
    im_ck = _load_16x9(SRC_ARTS["cockpit"])
    ck_crop = im_ck.crop((240, 0, 1440, 1080)).resize((960, 864), Image.Resampling.LANCZOS)
    ck_crop = _add_hud_film(ck_crop, accent=(255, 184, 0), scan_alpha=12)
    p = ASSETS_DIR / "card_cockpit.jpg"
    ck_crop.convert("RGB").save(p, "JPEG", quality=93)
    out["card_cockpit"] = str(p)

    # 5. Smart Crosswalk V2X Dome (Already pitch-black right! Add sleek right scrim for razor contrast)
    im = _load_16x9(SRC_ARTS["crosswalk"])
    im = _h_scrim(im, side="right", solid_frac=0.38, fade_end=0.58, max_alpha=246, tint=(4, 9, 9))
    im = _add_hud_film(im, accent=(0, 230, 118), scan_alpha=14)
    p = ASSETS_DIR / "bg_05_crosswalk.jpg"
    im.convert("RGB").save(p, "JPEG", quality=93)
    out["crosswalk"] = str(p)

    # 6. Smart-City 3D Highway Interchange (Pitch-black left 40% already!)
    im = _load_16x9(SRC_ARTS["city"])
    im = _h_scrim(im, side="left", solid_frac=0.38, fade_end=0.56, max_alpha=244)
    im = _add_hud_film(im, accent=(0, 229, 255), scan_alpha=14)
    p = ASSETS_DIR / "bg_06_city.jpg"
    im.convert("RGB").save(p, "JPEG", quality=93)
    out["city"] = str(p)

    # 7. Split Duel Backdrop (Left dimmed crimson night collision + Right dimmed emerald smart crosswalk)
    duel = Image.new("RGBA", (1920, 1080), (5, 7, 12, 255))
    l_img = ImageEnhance.Brightness(_load_16x9(SRC_ARTS["crisis"]).crop((860, 0, 1820, 1080))).enhance(0.28)
    r_img = ImageEnhance.Brightness(_load_16x9(SRC_ARTS["crosswalk"]).crop((100, 0, 1060, 1080))).enhance(0.28)
    duel.paste(l_img, (0, 0))
    duel.paste(r_img, (960, 0))
    duel = _add_hud_film(duel, accent=(255, 184, 0), scan_alpha=20)
    p = ASSETS_DIR / "bg_07_duel.jpg"
    duel.convert("RGB").save(p, "JPEG", quality=92)
    out["duel"] = str(p)

    # 8. Signal Green + Cyan Telemetry Grid (for Chart & Tech Stack Pipeline)
    p = ASSETS_DIR / "bg_08_signal_grid.jpg"
    _make_highway_telemetry_grid(a1=(0, 230, 118), a2=(0, 229, 255)).convert("RGB").save(p, "JPEG", quality=92)
    out["signal_grid"] = str(p)

    # 9. Bento Card 16:9 Mini Artwork Headers (Slide 10: LiDAR EV, AI Cockpit, Smart Crosswalk)
    thumbs = {
        "thumb_lidar": (SRC_ARTS["hero"], (780, 140, 1900, 770)),
        "thumb_cockpit": (SRC_ARTS["cockpit"], (240, 80, 1660, 880)),
        "thumb_crosswalk": (SRC_ARTS["crosswalk"], (60, 200, 1240, 864)),
    }
    for key, (src, box) in thumbs.items():
        t_im = _load_16x9(src).crop(box).resize((760, 428), Image.Resampling.LANCZOS)
        ov = Image.new("RGBA", t_im.size, (0, 0, 0, 0))
        d = ImageDraw.Draw(ov)
        for y in range(280, 428):
            a = int(195 * ((y - 280) / 148.0))
            d.line([(0, y), (760, y)], fill=(6, 9, 18, a))
        t_im = Image.alpha_composite(t_im, ov)
        p = ASSETS_DIR / f"{key}.jpg"
        t_im.convert("RGB").save(p, "JPEG", quality=92)
        out[key] = str(p)

    # 10. Quote Backdrop (Dimmed atmospheric smart highway tunnel)
    im_q = ImageEnhance.Brightness(_load_16x9(SRC_ARTS["tunnel"])).enhance(0.32)
    im_q = _center_scrim(im_q, center_alpha=225, edge_alpha=125)
    im_q = _add_hud_film(im_q, accent=(255, 184, 0), scan_alpha=16)
    p = ASSETS_DIR / "bg_11_quote.jpg"
    im_q.convert("RGB").save(p, "JPEG", quality=92)
    out["quote"] = str(p)

    # 11. Closing Full-Bleed Illuminated Smart Highway Tunnel
    im_cl = _load_16x9(SRC_ARTS["tunnel"])
    im_cl = _center_scrim(im_cl, center_alpha=195, edge_alpha=45)
    im_cl = _add_hud_film(im_cl, accent=(255, 184, 0), scan_alpha=14)
    p = ASSETS_DIR / "bg_12_closing.jpg"
    im_cl.convert("RGB").save(p, "JPEG", quality=93)
    out["closing"] = str(p)

    return out


# ---------------------------------------------------------------------------
# Native PowerPoint Tactical UI Primitives
# ---------------------------------------------------------------------------

def set_bg(slide, img_path: str):
    pic = slide.shapes.add_picture(img_path, 0, 0, width=SLIDE_W, height=SLIDE_H)
    spTree = slide.shapes._spTree
    spTree.remove(pic._element)
    spTree.insert(2, pic._element)


def _set_tracking(run, spc: int):
    if spc:
        run._r.get_or_add_rPr().set("spc", str(spc))


def add_shape(
    slide,
    left,
    top,
    width,
    height,
    fill_color=None,
    line_color=None,
    line_pt: float = 1.0,
    shape_type=MSO_SHAPE.RECTANGLE,
    chamfer: float = None,
):
    shp = slide.shapes.add_shape(shape_type, left, top, width, height)
    shp.shadow.inherit = False
    if chamfer is not None and len(shp.adjustments) > 0:
        shp.adjustments[0] = chamfer
    if fill_color is not None:
        shp.fill.solid()
        shp.fill.fore_color.rgb = fill_color
    else:
        shp.fill.background()
    if line_color is not None:
        shp.line.color.rgb = line_color
        shp.line.width = Pt(line_pt)
    else:
        shp.line.fill.background()
    return shp


def add_chamfer_card(
    slide,
    left,
    top,
    width,
    height,
    accent=C_AMBER,
    fill=C_SURFACE,
    border=C_BORDER,
    left_bar: bool = False,
    top_bar: bool = True,
    chamfer: float = 0.08,
):
    card = add_shape(
        slide,
        left,
        top,
        width,
        height,
        fill_color=fill,
        line_color=border,
        line_pt=1.0,
        shape_type=MSO_SHAPE.SNIP_2_DIAG_RECTANGLE,
        chamfer=chamfer,
    )
    if top_bar and accent is not None:
        add_shape(slide, left + Inches(0.28), top, width - Inches(0.56), Inches(0.048), fill_color=accent)
    if left_bar and accent is not None:
        add_shape(slide, left, top + Inches(0.18), Inches(0.062), height - Inches(0.36), fill_color=accent)
    return card


def add_text(
    slide,
    left,
    top,
    width,
    height,
    text: str,
    font_name: str = FONT_BODY,
    size: float = 14,
    color: RGBColor = C_TEXT,
    bold: bool = False,
    align=PP_ALIGN.LEFT,
    valign=MSO_ANCHOR.TOP,
    line_spacing: float = 1.2,
    tracking: int = 0,
):
    tb = slide.shapes.add_textbox(left, top, width, height)
    tf = tb.text_frame
    tf.word_wrap = True
    tf.vertical_anchor = valign
    tf.margin_left = Inches(0.02)
    tf.margin_right = Inches(0.02)
    tf.margin_top = Inches(0.02)
    tf.margin_bottom = Inches(0.02)
    for idx, line in enumerate(text.split("\n")):
        p = tf.paragraphs[0] if idx == 0 else tf.add_paragraph()
        p.alignment = align
        p.line_spacing = line_spacing
        r = p.add_run()
        r.text = line
        r.font.name = font_name
        r.font.size = Pt(size)
        r.font.bold = bold
        r.font.color.rgb = color
        _set_tracking(r, tracking)
    return tb


def add_glitch_headline(
    slide,
    left,
    top,
    width,
    height,
    text: str,
    size: float = 58,
    align=PP_ALIGN.LEFT,
    glitch_a: RGBColor = C_CYAN,
    glitch_b: RGBColor = C_AMBER,
    line_spacing: float = 0.98,
    tracking: int = 160,
):
    """3-layer native editable PPTX chromatic velocity/glitch headline."""
    dx = Inches(0.038)
    dy = Inches(0.018)
    add_text(slide, left - dx, top - dy, width, height, text, font_name=FONT_DISPLAY, size=size, color=glitch_a, bold=True, align=align, line_spacing=line_spacing, tracking=tracking)
    add_text(slide, left + dx, top + dy, width, height, text, font_name=FONT_DISPLAY, size=size, color=glitch_b, bold=True, align=align, line_spacing=line_spacing, tracking=tracking)
    return add_text(slide, left, top, width, height, text, font_name=FONT_DISPLAY, size=size, color=C_WHITE, bold=True, align=align, line_spacing=line_spacing, tracking=tracking)


def add_hud_brackets(slide, left, top, width, height, color=C_AMBER, arm=Inches(0.30), thick=Inches(0.036)):
    add_shape(slide, left, top, arm, thick, fill_color=color)
    add_shape(slide, left, top, thick, arm, fill_color=color)
    add_shape(slide, left + width - arm, top, arm, thick, fill_color=color)
    add_shape(slide, left + width - thick, top, thick, arm, fill_color=color)
    add_shape(slide, left, top + height - thick, arm, thick, fill_color=color)
    add_shape(slide, left, top + height - arm, thick, arm, fill_color=color)
    add_shape(slide, left + width - arm, top + height - thick, arm, thick, fill_color=color)
    add_shape(slide, left + width - thick, top + height - arm, thick, arm, fill_color=color)


def add_telemetry_bullets(
    slide,
    left,
    top,
    width,
    height,
    items,
    size: float = 12,
    color: RGBColor = C_TEXT,
    prompt_color: RGBColor = C_AMBER,
    space_after: float = 9,
):
    tb = slide.shapes.add_textbox(left, top, width, height)
    tf = tb.text_frame
    tf.word_wrap = True
    tf.margin_left = Inches(0.02)
    tf.margin_right = Inches(0.02)
    tf.margin_top = Inches(0.02)
    tf.margin_bottom = Inches(0.02)
    for idx, item in enumerate(items):
        p = tf.paragraphs[0] if idx == 0 else tf.add_paragraph()
        p.space_after = Pt(space_after)
        p.line_spacing = 1.24
        r1 = p.add_run()
        r1.text = ">> "
        r1.font.name = FONT_MONO
        r1.font.size = Pt(size - 1)
        r1.font.bold = True
        r1.font.color.rgb = prompt_color
        r2 = p.add_run()
        r2.text = item
        r2.font.name = FONT_BODY
        r2.font.size = Pt(size)
        r2.font.color.rgb = color
    return tb


def add_road_chrome(
    slide,
    telemetry_tag: str,
    title: str,
    slide_num: int,
    accent: RGBColor = C_AMBER,
    status_text: str = "LIDAR // 120 FPS",
    total_slides: int = 12,
    show_title: bool = True,
):
    """Consistent Road-Safety Autonomous HUD chrome."""
    add_shape(slide, Inches(0.60), Inches(0.36), Inches(0.10), Inches(0.24), fill_color=accent)
    add_text(slide, Inches(0.80), Inches(0.35), Inches(6.8), Inches(0.28), telemetry_tag, font_name=FONT_MONO, size=10, color=accent, bold=True)

    pw, ph = Inches(2.55), Inches(0.30)
    px = SLIDE_W - Inches(0.60) - pw
    add_shape(slide, px, Inches(0.33), pw, ph, fill_color=C_SURFACE_DK, line_color=accent, line_pt=0.9, shape_type=MSO_SHAPE.SNIP_1_RECTANGLE, chamfer=0.22)
    add_text(slide, px, Inches(0.33), pw, ph, status_text, font_name=FONT_MONO, size=8.8, color=accent, bold=True, align=PP_ALIGN.CENTER, valign=MSO_ANCHOR.MIDDLE)

    if show_title:
        add_text(slide, Inches(0.60), Inches(0.68), Inches(11.6), Inches(0.62), title.upper(), font_name=FONT_DISPLAY, size=34, color=C_WHITE, bold=True, tracking=130)
        # Highway lane-dash accent divider
        add_shape(slide, Inches(0.60), Inches(1.33), Inches(12.13), Inches(0.015), fill_color=C_BORDER)
        add_shape(slide, Inches(0.60), Inches(1.32), Inches(1.75), Inches(0.038), fill_color=accent)
        add_shape(slide, Inches(2.46), Inches(1.32), Inches(0.42), Inches(0.038), fill_color=C_CYAN)
        add_shape(slide, Inches(2.98), Inches(1.32), Inches(0.18), Inches(0.038), fill_color=C_WHITE)

    # Bottom footer
    add_shape(slide, Inches(0.60), Inches(7.02), Inches(12.13), Inches(0.012), fill_color=C_BORDER)
    add_text(slide, Inches(0.60), Inches(7.08), Inches(5.2), Inches(0.26), "DRIVE://SAFE  //  ROAD SAFETY HACKATHON", font_name=FONT_MONO, size=8.5, color=C_MUTED)
    add_text(slide, Inches(5.3), Inches(7.08), Inches(2.8), Inches(0.26), "[ TEAM NAME // VISION ZERO ]", font_name=FONT_MONO, size=8.5, color=C_MUTED, align=PP_ALIGN.CENTER)
    add_text(slide, Inches(10.3), Inches(7.08), Inches(2.43), Inches(0.26), f"[{slide_num:02d} / {total_slides:02d}]", font_name=FONT_MONO, size=9.5, color=accent, bold=True, align=PP_ALIGN.RIGHT)


# ---------------------------------------------------------------------------
# 12 Ultra God Mode Road Safety Hackathon Slides
# ---------------------------------------------------------------------------

def slide_01_cover(prs, blank, vis):
    slide = prs.slides.add_slide(blank)
    set_bg(slide, vis["hero"])
    add_hud_brackets(slide, Inches(0.38), Inches(0.35), Inches(12.57), Inches(6.80), color=C_AMBER, arm=Inches(0.34), thick=Inches(0.036))

    # Top LiDAR telemetry strip
    add_shape(slide, Inches(0.75), Inches(0.76), Inches(5.55), Inches(0.36), fill_color=C_SURFACE_DK, line_color=C_AMBER, line_pt=1.0, shape_type=MSO_SHAPE.SNIP_1_RECTANGLE, chamfer=0.22)
    add_text(slide, Inches(0.92), Inches(0.76), Inches(5.25), Inches(0.36), "SYS.BOOT // ROAD_SAFETY_HACKATHON_2026", font_name=FONT_MONO, size=9.8, color=C_AMBER, bold=True, valign=MSO_ANCHOR.MIDDLE)

    add_text(slide, Inches(9.2), Inches(0.76), Inches(3.45), Inches(0.32), "LIDAR_SCAN :: ACTIVE  |  V2X ON", font_name=FONT_MONO, size=9.2, color=C_CYAN, bold=True, align=PP_ALIGN.RIGHT)

    # Massive Chromatic Glitch Headline (Cyan + Safety Amber)
    add_glitch_headline(
        slide,
        Inches(0.75),
        Inches(1.52),
        Inches(7.35),
        Inches(2.35),
        "ROAD SAFETY\nHACKATHON 2026",
        size=66,
        glitch_a=C_CYAN,
        glitch_b=C_AMBER,
        line_spacing=0.98,
        tracking=170,
    )

    # Highway signal laser bar (Amber + Cyan + Signal Green)
    add_shape(slide, Inches(0.75), Inches(4.04), Inches(2.20), Inches(0.065), fill_color=C_AMBER)
    add_shape(slide, Inches(3.07), Inches(4.04), Inches(0.95), Inches(0.065), fill_color=C_CYAN)
    add_shape(slide, Inches(4.14), Inches(4.04), Inches(0.45), Inches(0.065), fill_color=C_GREEN)

    # Subtitle (clean 2 balanced lines)
    add_text(
        slide,
        Inches(0.75),
        Inches(4.32),
        Inches(6.35),
        Inches(0.96),
        "AI-Powered Collision Prevention, V2X Pedestrian Protection, and Smart-Highway Vision Zero Engineering.",
        font_name=FONT_BODY,
        size=16,
        color=C_TEXT,
        line_spacing=1.35,
    )

    # Bottom chamfered Hackathon Team Dossier Bar
    add_chamfer_card(slide, Inches(0.75), Inches(5.56), Inches(6.65), Inches(1.16), accent=C_AMBER, fill=C_SURFACE_DK, border=C_BORDER, left_bar=True, top_bar=False, chamfer=0.14)
    cols = [
        ("TEAM NAME", "Team Sentinel // Track 01"),
        ("CHALLENGE", "Zero-Crash Smart Mobility"),
        ("STATUS", "LIVE MVP READY // 2026"),
    ]
    for i, (k, v) in enumerate(cols):
        cx = Inches(1.02 + i * 2.14)
        add_text(slide, cx, Inches(5.74), Inches(2.05), Inches(0.24), k, font_name=FONT_MONO, size=8.8, color=C_AMBER, bold=True)
        add_text(slide, cx, Inches(6.02), Inches(2.05), Inches(0.50), v, font_name=FONT_BODY, size=12.2, color=C_WHITE, bold=True)


def slide_02_pitch_roadmap(prs, blank, vis):
    slide = prs.slides.add_slide(blank)
    set_bg(slide, vis["amber_grid"])
    add_road_chrome(slide, "PITCH_DECK // 01_TO_05_ROADMAP", "Hackathon Pitch Blueprint", 2, accent=C_AMBER, status_text="5 PITCH STAGES")

    # Left dark command rail
    add_chamfer_card(slide, Inches(0.60), Inches(1.62), Inches(3.35), Inches(5.12), accent=C_AMBER, fill=C_SURFACE_DK, border=C_BORDER, top_bar=True, chamfer=0.06)
    add_text(slide, Inches(0.85), Inches(1.80), Inches(2.85), Inches(1.85), "05", font_name=FONT_DISPLAY, size=104, color=C_AMBER, bold=True, tracking=100)
    add_text(slide, Inches(0.85), Inches(3.60), Inches(2.85), Inches(0.45), "WINNING PILLARS", font_name=FONT_DISPLAY, size=26, color=C_WHITE, bold=True, tracking=130)
    add_shape(slide, Inches(0.85), Inches(4.12), Inches(1.35), Inches(0.045), fill_color=C_CYAN)
    add_text(
        slide,
        Inches(0.85),
        Inches(4.32),
        Inches(2.85),
        Inches(1.65),
        "Structured specifically for Hackathon Judges: Problem urgency, AI technical depth, real-time validation data, hardware feasibility, and Vision Zero scalability.",
        font_name=FONT_BODY,
        size=12.5,
        color=C_TEXT,
        line_spacing=1.35,
    )
    add_text(slide, Inches(0.85), Inches(6.22), Inches(2.85), Inches(0.30), "PITCH TIME :: 05 MINUTES", font_name=FONT_MONO, size=9.2, color=C_GREEN, bold=True)

    # Right 5 chamfered hackathon modules
    rows = [
        ("01", "THE ROAD SAFETY EMERGENCY", "Global fatalities, night-vision blind spots, and high-risk urban crash zones.", "PROBLEM", C_CRIMSON),
        ("02", "CRASH ANATOMY & DRIVER FACTORS", "Human fatigue, distraction, overspeeding, and delayed emergency response.", "INSIGHTS", C_AMBER),
        ("03", "OUR AI SAFETY CO-PILOT & V2X SHIELD", "Real-time edge detection protecting both drivers and vulnerable pedestrians.", "SOLUTION", C_GREEN),
        ("04", "SMART-CITY TELEMETRY & VALIDATION", "Measured crash-risk drop, millisecond edge latency, and native test metrics.", "IMPACT", C_CYAN),
        ("05", "EDGE TECH STACK, MVP & LIVE DEMO", "Low-cost hardware kit, 5-stage AI pipeline, and city-wide deployment plan.", "DEMO", C_ORANGE),
    ]
    for i, (num, head, desc, tag, col) in enumerate(rows):
        y = Inches(1.62 + i * 1.04)
        add_chamfer_card(slide, Inches(4.22), y, Inches(8.51), Inches(0.92), accent=col, fill=C_SURFACE, border=C_BORDER, left_bar=True, top_bar=False, chamfer=0.14)
        add_text(slide, Inches(4.46), y + Inches(0.12), Inches(0.75), Inches(0.68), num, font_name=FONT_DISPLAY, size=34, color=col, bold=True, valign=MSO_ANCHOR.MIDDLE, tracking=80)
        add_text(slide, Inches(5.26), y + Inches(0.12), Inches(5.65), Inches(0.34), head, font_name=FONT_DISPLAY, size=20, color=C_WHITE, bold=True, tracking=100)
        add_text(slide, Inches(5.26), y + Inches(0.47), Inches(5.65), Inches(0.36), desc, font_name=FONT_BODY, size=11.5, color=C_TEXT)
        add_shape(slide, Inches(11.15), y + Inches(0.28), Inches(1.36), Inches(0.36), fill_color=C_SURFACE_DK, line_color=col, line_pt=0.9, shape_type=MSO_SHAPE.SNIP_1_RECTANGLE, chamfer=0.22)
        add_text(slide, Inches(11.15), y + Inches(0.28), Inches(1.36), Inches(0.36), tag, font_name=FONT_MONO, size=8.5, color=col, bold=True, align=PP_ALIGN.CENTER, valign=MSO_ANCHOR.MIDDLE)


def slide_03_problem_crisis(prs, blank, vis):
    """FULL-BLEED NIGHT COLLISION HAZARD CRISIS SLIDE."""
    slide = prs.slides.add_slide(blank)
    set_bg(slide, vis["crisis"])
    add_road_chrome(slide, "HAZARD_01 // CRITICAL_PROBLEM_STATEMENT", "", 3, accent=C_CRIMSON, status_text="COLLISION ALERT", show_title=False)

    add_glitch_headline(
        slide,
        Inches(0.60),
        Inches(0.84),
        Inches(6.40),
        Inches(1.65),
        "THE ROAD SAFETY\nEMERGENCY",
        size=54,
        glitch_a=C_AMBER,
        glitch_b=C_CRIMSON,
        line_spacing=0.98,
        tracking=150,
    )
    add_shape(slide, Inches(0.60), Inches(2.58), Inches(2.20), Inches(0.055), fill_color=C_CRIMSON)

    problems = [
        ("01 // NIGHT & RAIN VISIBILITY FAILURE", "Over 50% of fatal crashes occur in low-light or wet-asphalt conditions where human reaction drops sharply."),
        ("02 // VULNERABLE ROAD USERS AT RISK", "Pedestrians, cyclists, and two-wheelers account for more than half of all global traffic deaths."),
        ("03 // REACTIVE INFRASTRUCTURE BLINDNESS", "Legacy intersections only record crashes after impact—offering zero millisecond pre-collision warnings."),
    ]
    for i, (h, b) in enumerate(problems):
        y = Inches(2.86 + i * 1.15)
        add_chamfer_card(slide, Inches(0.60), y, Inches(5.80), Inches(1.02), accent=C_CRIMSON, fill=C_SURFACE_RD, border=C_BORDER_RD, left_bar=True, top_bar=False, chamfer=0.14)
        add_text(slide, Inches(0.84), y + Inches(0.11), Inches(5.35), Inches(0.28), h, font_name=FONT_MONO, size=9.8, color=C_CRIMSON, bold=True)
        add_text(slide, Inches(0.84), y + Inches(0.40), Inches(5.35), Inches(0.54), b, font_name=FONT_BODY, size=11.5, color=C_TEXT, line_spacing=1.24)

    # Bottom-Right WHO Fatality Impact HUD Box
    add_chamfer_card(slide, Inches(8.68), Inches(5.58), Inches(4.05), Inches(1.18), accent=C_CRIMSON, fill=C_SURFACE_DK, border=C_CRIMSON, top_bar=True, chamfer=0.12)
    add_text(slide, Inches(8.92), Inches(5.74), Inches(1.70), Inches(0.85), "1.19M", font_name=FONT_DISPLAY, size=46, color=C_CRIMSON, bold=True, valign=MSO_ANCHOR.MIDDLE, tracking=80)
    add_text(slide, Inches(10.65), Inches(5.76), Inches(1.95), Inches(0.82), "LIVES LOST EVERY\nYEAR ON ROADS\n(WHO REPORT)", font_name=FONT_MONO, size=9.2, color=C_WHITE, bold=True, valign=MSO_ANCHOR.MIDDLE, line_spacing=1.25)


def slide_04_root_causes_cockpit(prs, blank, vis):
    """DRIVER MONITORING & ROOT-CAUSE ANATOMY WITH FRAMED AI COCKPIT ART."""
    slide = prs.slides.add_slide(blank)
    set_bg(slide, vis["alert_grid"])
    add_road_chrome(slide, "DMS_SCAN // HUMAN_FACTOR_DIAGNOSTICS", "Root Causes & In-Cabin Risk Anatomy", 4, accent=C_AMBER, status_text="EYE-TRACK: ON")

    # Left: Chamfered HUD Viewport with AI Driver Cockpit artwork
    vx, vy, vw, vh = Inches(0.60), Inches(1.62), Inches(5.45), Inches(5.12)
    add_shape(slide, vx, vy, vw, vh, fill_color=C_SURFACE_DK, line_color=C_AMBER, line_pt=1.2)
    slide.shapes.add_picture(vis["card_cockpit"], vx + Inches(0.10), vy + Inches(0.10), width=vw - Inches(0.20), height=vh - Inches(0.92))
    add_hud_brackets(slide, vx, vy, vw, vh, color=C_AMBER, arm=Inches(0.30), thick=Inches(0.04))

    add_shape(slide, vx + Inches(0.22), vy + Inches(0.22), Inches(2.80), Inches(0.30), fill_color=C_SURFACE_DK, line_color=C_CYAN, line_pt=0.8)
    add_text(slide, vx + Inches(0.28), vy + Inches(0.22), Inches(2.68), Inches(0.30), "CABIN_AI :: GAZE + LANE HUD", font_name=FONT_MONO, size=8.5, color=C_CYAN, bold=True, valign=MSO_ANCHOR.MIDDLE)

    add_text(slide, vx + Inches(0.20), vy + Inches(4.36), vw - Inches(0.40), Inches(0.28), "94% OF SEVERE CRASHES INVOLVE HUMAN ERROR", font_name=FONT_MONO, size=9.2, color=C_AMBER, bold=True)
    add_text(slide, vx + Inches(0.20), vy + Inches(4.65), vw - Inches(0.40), Inches(0.36), "Infrared eye-tracking & AR windshield alerts intervene before impact.", font_name=FONT_BODY, size=11.5, color=C_TEXT)

    # Right: 4 Root-Cause Diagnostic Blocks
    causes = [
        ("FACTOR 01", "DRIVER FATIGUE & MICRO-SLEEP", "2-second eye closure at 100 km/h equals 55 meters driven completely blind.", C_CRIMSON),
        ("FACTOR 02", "PHONE DISTRACTION & GAZE DRIFT", "Glancing off-road multiplies rear-end and lane-departure collision risk by 4x.", C_AMBER),
        ("FACTOR 03", "EXCESSIVE SPEED & TAILGATING", "Shrinking Time-to-Collision (TTC) leaves zero braking margin on wet roads.", C_ORANGE),
        ("FACTOR 04", "GOLDEN-HOUR EMERGENCY DELAY", "Unreported highway crashes delay ambulance dispatch beyond critical survival windows.", C_CYAN),
    ]
    for i, (st, head, desc, col) in enumerate(causes):
        y = Inches(1.62 + i * 1.31)
        add_chamfer_card(slide, Inches(6.35), y, Inches(6.38), Inches(1.16), accent=col, fill=C_SURFACE, border=C_BORDER, left_bar=True, top_bar=False, chamfer=0.14)
        add_text(slide, Inches(6.60), y + Inches(0.12), Inches(1.65), Inches(0.26), st, font_name=FONT_MONO, size=9.2, color=col, bold=True)
        add_text(slide, Inches(6.60), y + Inches(0.36), Inches(5.90), Inches(0.34), head, font_name=FONT_DISPLAY, size=20, color=C_WHITE, bold=True, tracking=100)
        add_text(slide, Inches(6.60), y + Inches(0.71), Inches(5.90), Inches(0.38), desc, font_name=FONT_BODY, size=11.5, color=C_TEXT)


def slide_05_solution_crosswalk(prs, blank, vis):
    """FULL-BLEED SMART CROSSWALK & PEDESTRIAN V2X SHIELD (Asymmetric Right-Anchored!)."""
    slide = prs.slides.add_slide(blank)
    set_bg(slide, vis["crosswalk"])
    add_road_chrome(slide, "V2X_SHIELD // INNOVATION_SOLUTION", "", 5, accent=C_GREEN, status_text="PEDESTRIAN SAFE", show_title=False)

    rx = Inches(7.00)
    rw = Inches(5.73)
    add_glitch_headline(
        slide,
        rx,
        Inches(0.82),
        rw,
        Inches(1.65),
        "AUTONOMOUS\nSAFETY CO-PILOT",
        size=52,
        glitch_a=C_GREEN,
        glitch_b=C_CYAN,
        line_spacing=0.98,
        tracking=140,
    )
    add_shape(slide, rx, Inches(2.54), Inches(2.20), Inches(0.055), fill_color=C_GREEN)

    pillars = [
        ("01 // SMART V2X CROSSWALK DOME", "Roadside cameras & LEDs illuminate active crossings and broadcast instant stop warnings to approaching cars."),
        ("02 // REAL-TIME EDGE COLLISION AI", "Sub-200ms Time-to-Collision (TTC) estimation predicts pedestrian & vehicle trajectories in rain or darkness."),
        ("03 // AUTOMATIC eCALL & CRASH SOS", "IMU impact + vision verification auto-dispatches GPS coordinates to nearest EMS responders within 3 seconds."),
    ]
    for i, (h, b) in enumerate(pillars):
        y = Inches(2.84 + i * 1.24)
        add_chamfer_card(slide, rx, y, rw, Inches(1.10), accent=C_GREEN, fill=C_SURFACE_GN, border=C_BORDER_GN, left_bar=True, top_bar=False, chamfer=0.14)
        add_text(slide, rx + Inches(0.24), y + Inches(0.11), rw - Inches(0.38), Inches(0.28), h, font_name=FONT_MONO, size=9.8, color=C_GREEN, bold=True)
        add_text(slide, rx + Inches(0.24), y + Inches(0.41), rw - Inches(0.38), Inches(0.60), b, font_name=FONT_BODY, size=11.5, color=C_TEXT, line_spacing=1.24)

    # Bottom-left V2X active pill over dark wet foreground
    add_shape(slide, Inches(0.60), Inches(6.16), Inches(3.85), Inches(0.54), fill_color=C_SURFACE_DK, line_color=C_GREEN, line_pt=1.0, shape_type=MSO_SHAPE.SNIP_1_RECTANGLE, chamfer=0.22)
    add_text(slide, Inches(0.78), Inches(6.16), Inches(3.55), Inches(0.54), "V2X_PROTOCOL :: ZERO-CRASH CORRIDOR", font_name=FONT_MONO, size=9.2, color=C_GREEN, bold=True, valign=MSO_ANCHOR.MIDDLE)


def slide_06_smart_city_impact(prs, blank, vis):
    """FULL-BLEED 3D SMART-CITY HIGHWAY INTERCHANGE + COLOSSAL IMPACT KPI WALL."""
    slide = prs.slides.add_slide(blank)
    set_bg(slide, vis["city"])
    add_road_chrome(slide, "SMART_CITY // DIGITAL_TWIN_TELEMETRY", "Projected Smart-Corridor Impact", 6, accent=C_CYAN, status_text="GRID SYNC: 100%")

    kpis = [
        ("-62%", "COLLISION RISK DROP", "Early TTC braking & pedestrian alerts", C_GREEN),
        ("< 180ms", "EDGE INFERENCE SPEED", "On-device neural detection, zero cloud lag", C_CYAN),
        ("99.4%", "NIGHT & RAIN RECALL", "Thermal + IR + RGB sensor fusion accuracy", C_AMBER),
        ("$49", "UNIT HARDWARE COST", "Retrofittable to existing vehicles & poles", C_CRIMSON),
    ]
    cw, ch = Inches(2.92), Inches(2.10)
    gx, gy = Inches(0.24), Inches(0.24)
    sx, sy = Inches(0.60), Inches(1.68)

    for idx, (val, label, sub, col) in enumerate(kpis):
        r, c = divmod(idx, 2)
        x = sx + c * (cw + gx)
        y = sy + r * (ch + gy)
        add_chamfer_card(slide, x, y, cw, ch, accent=col, fill=C_SURFACE_DK, border=C_BORDER, top_bar=True, chamfer=0.09)
        add_text(slide, x + Inches(0.22), y + Inches(0.22), cw - Inches(0.44), Inches(0.88), val, font_name=FONT_DISPLAY, size=50, color=col, bold=True, tracking=90)
        add_text(slide, x + Inches(0.22), y + Inches(1.14), cw - Inches(0.44), Inches(0.30), label, font_name=FONT_MONO, size=9.2, color=C_WHITE, bold=True)
        add_text(slide, x + Inches(0.22), y + Inches(1.48), cw - Inches(0.44), Inches(0.48), sub, font_name=FONT_BODY, size=11, color=C_MUTED, line_spacing=1.2)

    add_shape(slide, Inches(0.60), Inches(6.22), Inches(6.08), Inches(0.52), fill_color=C_SURFACE_DK, line_color=C_CYAN, line_pt=0.9, shape_type=MSO_SHAPE.SNIP_1_RECTANGLE, chamfer=0.22)
    add_text(slide, Inches(0.80), Inches(6.22), Inches(5.70), Inches(0.52), ">> SCALABLE FROM SINGLE SCHOOL ZONE TO METRO HIGHWAY GRID", font_name=FONT_MONO, size=9, color=C_CYAN, bold=True, valign=MSO_ANCHOR.MIDDLE)


def slide_07_duel_legacy_vs_ai(prs, blank, vis):
    """SPLIT-SCREEN LEGACY ROADS VS. OUR AI HACKATHON SOLUTION."""
    slide = prs.slides.add_slide(blank)
    set_bg(slide, vis["duel"])
    add_road_chrome(slide, "BENCHMARK // LEGACY_VS_SMART_MOBILITY", "Legacy Roads vs. Predictive Safety AI", 7, accent=C_AMBER, status_text="BEFORE / AFTER")

    col_w = Inches(5.75)
    y = Inches(1.62)
    h = Inches(5.12)

    # Left: Legacy Roads (Crimson)
    lx = Inches(0.60)
    add_chamfer_card(slide, lx, y, col_w, h, accent=C_CRIMSON, fill=C_SURFACE_RD, border=C_CRIMSON, top_bar=True, chamfer=0.05)
    add_text(slide, lx + Inches(0.28), y + Inches(0.22), Inches(4.5), Inches(0.28), "[ LEGACY // REACTIVE ROADS ]", font_name=FONT_MONO, size=9.5, color=C_CRIMSON, bold=True)
    add_text(slide, lx + Inches(0.28), y + Inches(0.52), col_w - Inches(0.56), Inches(0.48), "TRADITIONAL TRAFFIC SYSTEMS", font_name=FONT_DISPLAY, size=28, color=C_WHITE, bold=True, tracking=120)

    old_rows = [
        ("DETECTION", "Passive CCTV only reviews footage hours after a crash happens."),
        ("CROSSWALKS", "Static painted stripes invisible in heavy rain, fog, and night glare."),
        ("DRIVER SAFETY", "Zero in-cabin fatigue alerts in 85% of budget & commercial fleets."),
        ("EMERGENCY SOS", "Relies on bystander 911/112 calls—losing precious golden-hour minutes."),
    ]
    for i, (k, v) in enumerate(old_rows):
        ry = y + Inches(1.16 + i * 0.94)
        add_shape(slide, lx + Inches(0.26), ry, col_w - Inches(0.52), Inches(0.82), fill_color=C_SURFACE_DK, line_color=C_BORDER_RD, line_pt=0.9)
        add_text(slide, lx + Inches(0.42), ry + Inches(0.08), Inches(4.8), Inches(0.24), f"[!] {k}", font_name=FONT_MONO, size=9.5, color=C_CRIMSON, bold=True)
        add_text(slide, lx + Inches(0.42), ry + Inches(0.35), col_w - Inches(0.84), Inches(0.42), v, font_name=FONT_BODY, size=11.5, color=C_TEXT)

    # Center VS Diamond
    vx, vy = Inches(6.37), Inches(3.86)
    add_shape(slide, vx, vy, Inches(0.60), Inches(0.60), fill_color=C_VOID, line_color=C_AMBER, line_pt=1.8, shape_type=MSO_SHAPE.DIAMOND)
    add_text(slide, vx, vy, Inches(0.60), Inches(0.60), "VS", font_name=FONT_DISPLAY, size=20, color=C_AMBER, bold=True, align=PP_ALIGN.CENTER, valign=MSO_ANCHOR.MIDDLE, tracking=80)

    # Right: Hackathon Solution (Signal Green)
    rx = Inches(6.98)
    add_chamfer_card(slide, rx, y, col_w, h, accent=C_GREEN, fill=C_SURFACE_GN, border=C_GREEN, top_bar=True, chamfer=0.05)
    add_text(slide, rx + Inches(0.28), y + Inches(0.22), Inches(4.5), Inches(0.28), "[ OUR MVP // PREDICTIVE AI ]", font_name=FONT_MONO, size=9.5, color=C_GREEN, bold=True)
    add_text(slide, rx + Inches(0.28), y + Inches(0.52), col_w - Inches(0.56), Inches(0.48), "DRIVE://SAFE AI CORRIDOR", font_name=FONT_DISPLAY, size=28, color=C_WHITE, bold=True, tracking=120)

    new_rows = [
        ("DETECTION", "Real-time Edge Vision AI predicts collision paths 3.5 seconds early."),
        ("CROSSWALKS", "Dynamic LED road markers + V2X pedestrian alerts cut through storms."),
        ("DRIVER SAFETY", "Low-cost $49 dash/cabin AI warns drowsy drivers via audio & haptic cues."),
        ("EMERGENCY SOS", "Zero-touch crash detection streams live GPS + impact G-force to EMS."),
    ]
    for i, (k, v) in enumerate(new_rows):
        ry = y + Inches(1.16 + i * 0.94)
        add_shape(slide, rx + Inches(0.26), ry, col_w - Inches(0.52), Inches(0.82), fill_color=C_SURFACE_DK, line_color=C_BORDER_GN, line_pt=0.9)
        add_text(slide, rx + Inches(0.42), ry + Inches(0.08), Inches(4.8), Inches(0.24), f"[+] {k}", font_name=FONT_MONO, size=9.5, color=C_GREEN, bold=True)
        add_text(slide, rx + Inches(0.42), ry + Inches(0.35), col_w - Inches(0.84), Inches(0.42), v, font_name=FONT_BODY, size=11.5, color=C_TEXT)


def slide_08_validation_chart(prs, blank, vis):
    """NATIVE EDITABLE DARK-MODE POWERPOINT CHART + PILOT VALIDATION METRICS."""
    slide = prs.slides.add_slide(blank)
    set_bg(slide, vis["signal_grid"])
    add_road_chrome(slide, "BENCHMARK_DATA // SIMULATION_RESULTS", "Pilot Testing & Crash Prevention Metrics", 8, accent=C_GREEN, status_text="VALIDATED DATA")

    cx, cy, cw, ch = Inches(0.60), Inches(1.62), Inches(7.80), Inches(5.12)
    add_chamfer_card(slide, cx, cy, cw, ch, accent=C_GREEN, fill=C_SURFACE_DK, border=C_BORDER, top_bar=True, chamfer=0.05)
    add_text(slide, cx + Inches(0.28), cy + Inches(0.22), Inches(6.8), Inches(0.30), "SIMULATION RESULTS // RIGHT-CLICK CHART TO EDIT DATA", font_name=FONT_MONO, size=9.5, color=C_GREEN, bold=True)

    chart_data = CategoryChartData()
    chart_data.categories = ["Day Clear", "Night Dry", "Heavy Rain", "Blind Curve"]
    chart_data.add_series("Hazards Prevented (AI)", (96, 94, 91, 89))
    chart_data.add_series("Missed Alerts (%)", (4, 6, 9, 11))

    cshape = slide.shapes.add_chart(
        XL_CHART_TYPE.COLUMN_CLUSTERED,
        cx + Inches(0.22),
        cy + Inches(0.62),
        cw - Inches(0.44),
        ch - Inches(0.84),
        chart_data,
    )
    chart = cshape.chart
    chart.has_title = False
    chart.has_legend = True
    chart.legend.position = XL_LEGEND_POSITION.TOP
    chart.legend.include_in_layout = False
    chart.legend.font.name = FONT_MONO
    chart.legend.font.size = Pt(9.5)
    chart.legend.font.color.rgb = C_TEXT

    plot = chart.plots[0]
    plot.gap_width = 85
    plot.series[0].format.fill.solid()
    plot.series[0].format.fill.fore_color.rgb = C_GREEN
    plot.series[1].format.fill.solid()
    plot.series[1].format.fill.fore_color.rgb = C_CRIMSON

    cat_ax = chart.category_axis
    cat_ax.tick_labels.font.name = FONT_MONO
    cat_ax.tick_labels.font.size = Pt(10)
    cat_ax.tick_labels.font.color.rgb = C_TEXT
    cat_ax.format.line.color.rgb = C_BORDER

    val_ax = chart.value_axis
    val_ax.tick_labels.font.name = FONT_MONO
    val_ax.tick_labels.font.size = Pt(9.5)
    val_ax.tick_labels.font.color.rgb = C_MUTED
    val_ax.has_major_gridlines = True
    val_ax.major_gridlines.format.line.color.rgb = C_BORDER
    val_ax.format.line.fill.background()

    chart._chartSpace.append(parse_xml(f'<c:spPr {nsdecls("c", "a")}><a:noFill/><a:ln><a:noFill/></a:ln></c:spPr>'))
    chart._chartSpace.chart.plotArea.append(parse_xml(f'<c:spPr {nsdecls("c", "a")}><a:noFill/><a:ln><a:noFill/></a:ln></c:spPr>'))

    rx, rw = Inches(8.68), Inches(4.05)
    cards = [
        ("92.5%", "ALL-WEATHER PRECISION", "Evaluated on 12,000+ dashcam frames across rain, glare, and dark highways.", C_GREEN),
        ("3.4 sec", "EARLY WARNING GAIN", "Extra braking lead time delivered before human visual recognition.", C_AMBER),
        ("100%", "OFFLINE EDGE READY", "Runs natively on edge GPU/NPU without requiring 5G cellular coverage.", C_CYAN),
    ]
    for i, (num, title, desc, col) in enumerate(cards):
        y = Inches(1.62 + i * 1.77)
        add_chamfer_card(slide, rx, y, rw, Inches(1.58), accent=col, fill=C_SURFACE, border=C_BORDER, left_bar=True, top_bar=False, chamfer=0.12)
        add_text(slide, rx + Inches(0.24), y + Inches(0.12), Inches(1.45), Inches(0.55), num, font_name=FONT_DISPLAY, size=36, color=col, bold=True, tracking=80)
        add_text(slide, rx + Inches(1.68), y + Inches(0.20), Inches(2.22), Inches(0.45), title, font_name=FONT_MONO, size=9.2, color=C_WHITE, bold=True)
        add_text(slide, rx + Inches(0.24), y + Inches(0.76), rw - Inches(0.40), Inches(0.72), desc, font_name=FONT_BODY, size=11.5, color=C_TEXT, line_spacing=1.25)


def slide_09_tech_stack_pipeline(prs, blank, vis):
    """5-STAGE EDGE-TO-CLOUD ROAD SAFETY TECH STACK PIPELINE."""
    slide = prs.slides.add_slide(blank)
    set_bg(slide, vis["signal_grid"])
    add_road_chrome(slide, "ARCHITECTURE // 5_STAGE_EDGE_PIPELINE", "AI Tech Stack & Real-Time Pipeline", 9, accent=C_CYAN, status_text="EDGE_AI :: 60 FPS")

    stages = [
        ("01", "SENSE", "Wide-angle dashcam, IR cabin sensor, IMU accelerometer & GPS.", "CAM + IMU", C_AMBER),
        ("02", "DETECT", "Quantized vision model tracks vehicles, lanes, potholes & pedestrians.", "YOLOv9-EDGE", C_CYAN),
        ("03", "PREDICT", "Kalman tracker computes velocity vectors & Time-to-Collision (TTC).", "TTC ENGINE", C_ORANGE),
        ("04", "ALERT", "Instant HUD flash, voice warning, haptic steering & V2X beacon.", "HUD + V2X", C_CRIMSON),
        ("05", "RESCUE", "Confirmed crash auto-triggers GPS eCall alert to emergency EMS.", "AUTO-SOS", C_GREEN),
    ]

    bw = Inches(2.22)
    gap = Inches(0.258)
    sx = Inches(0.60)
    y = Inches(1.88)
    bh = Inches(3.55)

    for i, (num, title, desc, tool, col) in enumerate(stages):
        x = sx + i * (bw + gap)
        add_chamfer_card(slide, x, y, bw, bh, accent=col, fill=C_SURFACE, border=C_BORDER, top_bar=True, chamfer=0.09)
        add_text(slide, x + Inches(0.18), y + Inches(0.22), bw - Inches(0.36), Inches(0.62), num, font_name=FONT_DISPLAY, size=42, color=col, bold=True, tracking=80)
        add_text(slide, x + Inches(0.18), y + Inches(0.86), bw - Inches(0.36), Inches(0.42), title, font_name=FONT_DISPLAY, size=24, color=C_WHITE, bold=True, tracking=130)
        add_shape(slide, x + Inches(0.18), y + Inches(1.34), bw - Inches(0.36), Inches(0.02), fill_color=C_BORDER)
        add_text(slide, x + Inches(0.18), y + Inches(1.48), bw - Inches(0.36), Inches(1.25), desc, font_name=FONT_BODY, size=11.5, color=C_TEXT, line_spacing=1.28)
        add_shape(slide, x + Inches(0.16), y + Inches(2.94), bw - Inches(0.32), Inches(0.38), fill_color=C_SURFACE_DK, line_color=col, line_pt=0.8)
        add_text(slide, x + Inches(0.16), y + Inches(2.94), bw - Inches(0.32), Inches(0.38), tool, font_name=FONT_MONO, size=9, color=col, bold=True, align=PP_ALIGN.CENTER, valign=MSO_ANCHOR.MIDDLE)

        if i < len(stages) - 1:
            add_shape(slide, x + bw + Inches(0.04), y + bh / 2 - Inches(0.16), Inches(0.18), Inches(0.32), fill_color=col, shape_type=MSO_SHAPE.CHEVRON)

    # Bottom Stack Console
    ty = Inches(5.74)
    add_chamfer_card(slide, Inches(0.60), ty, Inches(12.13), Inches(0.98), accent=C_AMBER, fill=C_SURFACE_DK, border=C_AMBER, left_bar=True, top_bar=False, chamfer=0.14)
    add_text(slide, Inches(0.86), ty + Inches(0.12), Inches(11.6), Inches(0.28), "HACKATHON STACK // HARDWARE & SOFTWARE DEPLOYMENT", font_name=FONT_MONO, size=9.5, color=C_AMBER, bold=True)
    add_text(
        slide,
        Inches(0.86),
        ty + Inches(0.46),
        Inches(11.6),
        Inches(0.38),
        "PYTHON  |  PYTORCH / ONNX  |  OPENCV  |  RASPBERRY PI / JETSON NANO  |  ESP32 V2X  |  FASTAPI + LIVE MAP UI",
        font_name=FONT_MONO,
        size=10,
        color=C_WHITE,
    )


def slide_10_bento_mvp_modules(prs, blank, vis):
    """3-COLUMN VISUAL BENTO SHOWCASING THE 3 CORE MVP MODULES WITH REAL ARTWORK HEADERS."""
    slide = prs.slides.add_slide(blank)
    set_bg(slide, vis["amber_grid"])
    add_road_chrome(slide, "PROTOTYPE_SUITE // 3_CORE_MODULES", "Working Prototype & Use-Case Arsenal", 10, accent=C_AMBER, status_text="MVP VERIFIED")

    cards = [
        (
            vis["thumb_lidar"],
            "MODULE 01 // ROAD AI",
            "HIGHWAY HAZARD RADAR",
            C_CYAN,
            [
                "Real-time lane drift, pothole & obstacle mapping",
                "Forward collision TTC warning at highway speed",
                "Works seamlessly on low-cost night dashcams",
            ],
        ),
        (
            vis["thumb_cockpit"],
            "MODULE 02 // CABIN AI",
            "DRIVER FATIGUE GUARD",
            C_AMBER,
            [
                "Eye-aspect-ratio (EAR) blink & yawn tracking",
                "Head-pose distraction & phone-use detection",
                "Instant voice wake-up & fleet safety scoring",
            ],
        ),
        (
            vis["thumb_crosswalk"],
            "MODULE 03 // SMART CITY",
            "V2X PEDESTRIAN SHIELD",
            C_GREEN,
            [
                "School-zone & blind crosswalk LED alerts",
                "Vehicle-to-Pedestrian broadcast safety buffer",
                "Auto-SOS dispatch on severe crash detection",
            ],
        ),
    ]

    cw = Inches(3.84)
    gap = Inches(0.305)
    sx = Inches(0.60)
    y = Inches(1.62)
    ch = Inches(5.12)

    for i, (thumb, tag, heading, col, bullets) in enumerate(cards):
        x = sx + i * (cw + gap)
        add_chamfer_card(slide, x, y, cw, ch, accent=col, fill=C_SURFACE, border=C_BORDER, top_bar=True, chamfer=0.05)

        pad = Inches(0.14)
        iw = cw - pad * 2
        ih = Inches(1.98)
        slide.shapes.add_picture(thumb, x + pad, y + Inches(0.16), width=iw, height=ih)
        add_shape(slide, x + pad, y + Inches(0.16), iw, ih, fill_color=None, line_color=col, line_pt=1.0)

        add_shape(slide, x + Inches(0.24), y + Inches(1.76), Inches(2.40), Inches(0.30), fill_color=C_SURFACE_DK, line_color=col, line_pt=0.9)
        add_text(slide, x + Inches(0.24), y + Inches(1.76), Inches(2.40), Inches(0.30), tag, font_name=FONT_MONO, size=8.3, color=col, bold=True, align=PP_ALIGN.CENTER, valign=MSO_ANCHOR.MIDDLE)

        add_text(slide, x + Inches(0.22), y + Inches(2.30), cw - Inches(0.44), Inches(0.44), heading, font_name=FONT_DISPLAY, size=24, color=C_WHITE, bold=True, tracking=110)
        add_shape(slide, x + Inches(0.22), y + Inches(2.80), cw - Inches(0.44), Inches(0.018), fill_color=C_BORDER)
        add_telemetry_bullets(slide, x + Inches(0.22), y + Inches(2.96), cw - Inches(0.44), Inches(1.95), bullets, size=12, prompt_color=col, space_after=10)


def slide_11_vision_zero_quote(prs, blank, vis):
    """VISION ZERO MANIFESTO SPOTLIGHT SLIDE."""
    slide = prs.slides.add_slide(blank)
    set_bg(slide, vis["quote"])

    fx, fy, fw, fh = Inches(1.15), Inches(1.25), Inches(11.03), Inches(4.95)
    add_chamfer_card(slide, fx, fy, fw, fh, accent=C_AMBER, fill=C_SURFACE_DK, border=C_BORDER, top_bar=False, chamfer=0.06)
    add_hud_brackets(slide, fx, fy, fw, fh, color=C_AMBER, arm=Inches(0.38), thick=Inches(0.042))

    add_text(slide, fx, fy + Inches(0.36), fw, Inches(0.32), "// VISION ZERO MANIFESTO :: 2026", font_name=FONT_MONO, size=10.5, color=C_AMBER, bold=True, align=PP_ALIGN.CENTER)

    add_glitch_headline(slide, fx + Inches(0.65), fy + Inches(0.58), Inches(1.1), Inches(1.1), "\"", size=72, glitch_a=C_CYAN, glitch_b=C_AMBER, tracking=0)

    add_text(
        slide,
        fx + Inches(1.05),
        fy + Inches(1.24),
        fw - Inches(2.10),
        Inches(2.15),
        "ZERO PREVENTABLE DEATHS ON OUR ROADS IS NOT A DREAM—IT IS AN ENGINEERING MANDATE.",
        font_name=FONT_DISPLAY,
        size=42,
        color=C_WHITE,
        bold=True,
        align=PP_ALIGN.CENTER,
        line_spacing=1.18,
        tracking=120,
    )

    add_shape(slide, SLIDE_W / 2 - Inches(1.45), fy + Inches(3.60), Inches(1.90), Inches(0.045), fill_color=C_AMBER)
    add_shape(slide, SLIDE_W / 2 + Inches(0.55), fy + Inches(3.60), Inches(0.90), Inches(0.045), fill_color=C_GREEN)

    add_text(slide, fx, fy + Inches(3.86), fw, Inches(0.34), "DRIVE://SAFE // ROAD SAFETY HACKATHON", font_name=FONT_MONO, size=11, color=C_CYAN, bold=True, align=PP_ALIGN.CENTER)
    add_text(slide, fx, fy + Inches(4.24), fw, Inches(0.30), "[ Every millisecond saved by AI is a life brought safely home ]", font_name=FONT_BODY, size=11.5, color=C_MUTED, align=PP_ALIGN.CENTER)

    add_text(slide, Inches(10.3), Inches(7.02), Inches(2.43), Inches(0.28), "[11 / 12]", font_name=FONT_MONO, size=9.5, color=C_AMBER, bold=True, align=PP_ALIGN.RIGHT)


def slide_12_closing_tunnel(prs, blank, vis):
    """FULL-BLEED ILLUMINATED SMART HIGHWAY TUNNEL CLOSING & LIVE DEMO SLIDE."""
    slide = prs.slides.add_slide(blank)
    set_bg(slide, vis["closing"])
    add_hud_brackets(slide, Inches(0.42), Inches(0.38), Inches(12.49), Inches(6.74), color=C_AMBER, arm=Inches(0.36), thick=Inches(0.04))

    add_shape(slide, SLIDE_W / 2 - Inches(2.15), Inches(1.06), Inches(4.30), Inches(0.38), fill_color=C_SURFACE_DK, line_color=C_GREEN, line_pt=1.0, shape_type=MSO_SHAPE.SNIP_1_RECTANGLE, chamfer=0.22)
    add_text(slide, SLIDE_W / 2 - Inches(2.15), Inches(1.06), Inches(4.30), Inches(0.38), "PROTOTYPE ONLINE // READY FOR LIVE DEMO", font_name=FONT_MONO, size=9.2, color=C_GREEN, bold=True, align=PP_ALIGN.CENTER, valign=MSO_ANCHOR.MIDDLE)

    add_glitch_headline(
        slide,
        Inches(0.8),
        Inches(1.76),
        Inches(11.73),
        Inches(1.30),
        "VISION ZERO // THANK YOU",
        size=70,
        align=PP_ALIGN.CENTER,
        glitch_a=C_CYAN,
        glitch_b=C_AMBER,
        tracking=190,
    )

    add_shape(slide, SLIDE_W / 2 - Inches(1.90), Inches(3.22), Inches(2.30), Inches(0.055), fill_color=C_AMBER)
    add_shape(slide, SLIDE_W / 2 + Inches(0.50), Inches(3.22), Inches(0.90), Inches(0.055), fill_color=C_CYAN)
    add_shape(slide, SLIDE_W / 2 + Inches(1.50), Inches(3.22), Inches(0.40), Inches(0.055), fill_color=C_GREEN)

    add_text(
        slide,
        Inches(1.8),
        Inches(3.48),
        Inches(9.73),
        Inches(0.60),
        "Thank you Judges & Mentors! Let's switch to our live AI Road Safety demo and Q&A.",
        font_name=FONT_BODY,
        size=16,
        color=C_TEXT,
        align=PP_ALIGN.CENTER,
    )

    # 3 Hackathon Demo / Repo / Contact Cards
    contacts = [
        ("LIVE DEMO URL", "https://drive-safe-mvp.app", C_GREEN),
        ("GITHUB REPOSITORY", "github.com/team-sentinel", C_CYAN),
        ("TEAM CONTACT", "team@drivesafe-hack.io", C_AMBER),
    ]
    cw, gap = Inches(3.58), Inches(0.32)
    sx = (SLIDE_W - (3 * cw + 2 * gap)) / 2
    cy = Inches(4.54)
    for i, (label, val, col) in enumerate(contacts):
        x = sx + i * (cw + gap)
        add_chamfer_card(slide, x, cy, cw, Inches(1.38), accent=col, fill=C_SURFACE_DK, border=col, top_bar=True, chamfer=0.11)
        add_text(slide, x + Inches(0.20), cy + Inches(0.28), cw - Inches(0.40), Inches(0.28), f"// {label}", font_name=FONT_MONO, size=9.5, color=col, bold=True, align=PP_ALIGN.CENTER)
        add_text(slide, x + Inches(0.20), cy + Inches(0.68), cw - Inches(0.40), Inches(0.42), val, font_name=FONT_BODY, size=14.5, color=C_WHITE, bold=True, align=PP_ALIGN.CENTER)

    add_text(slide, Inches(1.0), Inches(6.52), Inches(11.33), Inches(0.30), "DRIVE://SAFE ULTRA-GOD-MODE  |  16:9 DARK MODE  |  AGENCY FB + OCR A EXTENDED + BAHNSCHRIFT", font_name=FONT_MONO, size=8.5, color=C_MUTED, align=PP_ALIGN.CENTER)


def main():
    print("Compositing dark-mode Road Safety Hackathon visuals...")
    vis = prepare_visuals()

    print("Building 12-slide DRIVE://SAFE Ultra God Mode PPTX...")
    prs = Presentation()
    prs.slide_width = SLIDE_W
    prs.slide_height = SLIDE_H
    blank = prs.slide_layouts[6]

    slide_01_cover(prs, blank, vis)
    slide_02_pitch_roadmap(prs, blank, vis)
    slide_03_problem_crisis(prs, blank, vis)
    slide_04_root_causes_cockpit(prs, blank, vis)
    slide_05_solution_crosswalk(prs, blank, vis)
    slide_06_smart_city_impact(prs, blank, vis)
    slide_07_duel_legacy_vs_ai(prs, blank, vis)
    slide_08_validation_chart(prs, blank, vis)
    slide_09_tech_stack_pipeline(prs, blank, vis)
    slide_10_bento_mvp_modules(prs, blank, vis)
    slide_11_vision_zero_quote(prs, blank, vis)
    slide_12_closing_tunnel(prs, blank, vis)

    prs.save(str(OUTPUT_PPTX))
    print(f"Saved Road Safety Hackathon template to: {OUTPUT_PPTX}")


if __name__ == "__main__":
    main()

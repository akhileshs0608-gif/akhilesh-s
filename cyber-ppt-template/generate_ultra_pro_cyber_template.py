"""
CYBER://BLACKOUT — ULTRA PRO Dark-Mode PowerPoint Template (16:9)
Features:
- 6 bespoke dark-mode AI artworks (Hooded Hacker, Cyber Theft Heist, Ethical Hacking
  Shield, Global Threat Earth, Zero-Day Breach Padlock, Neon Matrix Corridor)
- Unique non-usual typography stack natively installed on Windows:
    * Display / Headlines : Agency FB (Bold, ALL CAPS, tracked + RGB Glitch layer)
    * Terminal / HUD Tags : OCR A Extended
    * Body / Copy         : Bahnschrift
- Out-of-the-box chamfered HUD geometry (SNIP_2_DIAG_RECTANGLE), full-bleed gradient-
  scrimmed cinema backdrops, tactical Red-Team vs White-Hat color modes, and native
  dark-mode editable PowerPoint charts.
"""

import shutil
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

# Paths
BASE_DIR = Path(__file__).resolve().parent
ASSETS_DIR = BASE_DIR / "assets_ultra"
ASSETS_DIR.mkdir(parents=True, exist_ok=True)
ARTIFACT_DIR = Path(r"C:\Users\deepa\.gemini\antigravity\brain\a206dd9c-f976-4f97-9fb6-d605d1d73ebe")

SRC_ARTS = {
    "hacker": ARTIFACT_DIR / "art_hacker_hero_1796960774144.jpg",
    "theft": ARTIFACT_DIR / "art_cyber_theft_1796960772086.jpg",
    "ethical": ARTIFACT_DIR / "art_ethical_hacking_1796960818069.jpg",
    "globe": ARTIFACT_DIR / "art_threat_globe_1796960760022.jpg",
    "breach": ARTIFACT_DIR / "art_ransomware_breach_1796960794587.jpg",
    "closing": ARTIFACT_DIR / "art_cyber_closing_1796960830861.jpg",
}

OUTPUT_ULTRA = BASE_DIR / "cyber-ultra-pro-template.pptx"
OUTPUT_MAIN = BASE_DIR / "cyber-theme-template.pptx"

# Canvas (16:9 widescreen)
SLIDE_W = Inches(13.333)
SLIDE_H = Inches(7.5)

# Ultra-Dark Cyberpunk Palette
C_VOID       = RGBColor(0x03, 0x05, 0x0A)   # Pitch obsidian
C_SURFACE    = RGBColor(0x09, 0x0E, 0x1A)   # Dark tactical carbon card
C_SURFACE_DK = RGBColor(0x05, 0x08, 0x11)   # Deep nested terminal box
C_SURFACE_RD = RGBColor(0x16, 0x07, 0x0E)   # Dark crimson red-team surface
C_SURFACE_GN = RGBColor(0x06, 0x16, 0x12)   # Dark emerald white-hat surface
C_BORDER     = RGBColor(0x1E, 0x2F, 0x4D)   # Tactical slate edge
C_BORDER_RD  = RGBColor(0x5E, 0x17, 0x2A)   # Crimson hairline
C_BORDER_GN  = RGBColor(0x11, 0x52, 0x3C)   # Emerald hairline

# Neon Accents
C_CYAN       = RGBColor(0x00, 0xF0, 0xFF)   # Electric Cyber Cyan
C_EMERALD    = RGBColor(0x00, 0xFF, 0x88)   # Matrix / Ethical Green
C_CRIMSON    = RGBColor(0xFF, 0x1E, 0x42)   # Cyber Theft / Breach Red
C_MAGENTA    = RGBColor(0xFF, 0x00, 0x7A)   # Glitch Hot Pink
C_VIOLET     = RGBColor(0xB5, 0x37, 0xF2)   # Zero-Day Ultraviolet
C_AMBER      = RGBColor(0xFF, 0xB8, 0x00)   # Tactical Warning Gold

# Typography Colors
C_WHITE      = RGBColor(0xF8, 0xFA, 0xFC)
C_TEXT       = RGBColor(0xD0, 0xDC, 0xEC)
C_MUTED      = RGBColor(0x7A, 0x8E, 0xAC)

# Unique Non-Usual Cyber Font Stack (all natively installed in C:\Windows\Fonts)
FONT_DISPLAY = "Agency FB"
FONT_MONO    = "OCR A Extended"
FONT_BODY    = "Bahnschrift"


# ---------------------------------------------------------------------------
# Cinematic Dark-Mode Image Compositing (PIL)
# ---------------------------------------------------------------------------

def _load_16x9(path: Path, w: int = 1920, h: int = 1080) -> Image.Image:
    im = Image.open(path).convert("RGBA")
    # Center-crop to exact 16:9 aspect ratio then resize cleanly
    iw, ih = im.size
    target_ratio = w / h
    cur_ratio = iw / ih
    if cur_ratio > target_ratio:
        new_w = int(ih * target_ratio)
        left = (iw - new_w) // 2
        im = im.crop((left, 0, left + new_w, ih))
    elif cur_ratio < target_ratio:
        new_h = int(iw / target_ratio)
        top = (ih - new_h) // 2
        im = im.crop((0, top, iw, top + new_h))
    return im.resize((w, h), Image.Resampling.LANCZOS)


def _apply_horizontal_scrim(im: Image.Image, side: str = "left", solid_frac: float = 0.34, fade_end: float = 0.72, max_alpha: int = 248, tint=(3, 5, 10)) -> Image.Image:
    """Smooth obsidian fade on one side so typography has 100% contrast while artwork bleeds seamlessly."""
    w, h = im.size
    grad = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    px = grad.load()
    for x in range(w):
        t = x / (w - 1) if side == "left" else 1.0 - (x / (w - 1))
        if t <= solid_frac:
            a = max_alpha
        elif t >= fade_end:
            a = 18
        else:
            frac = (t - solid_frac) / (fade_end - solid_frac)
            # Smoothstep easing
            s = frac * frac * (3 - 2 * frac)
            a = int(max_alpha * (1 - s) + 18 * s)
        for y in range(h):
            px[x, y] = (tint[0], tint[1], tint[2], a)
    return Image.alpha_composite(im, grad)


def _apply_radial_center_scrim(im: Image.Image, center_alpha: int = 215, edge_alpha: int = 85, tint=(3, 5, 10)) -> Image.Image:
    """Darken center slightly for crisp centered headlines over atmospheric corridors."""
    w, h = im.size
    overlay = Image.new("RGBA", (w, h), (tint[0], tint[1], tint[2], edge_alpha))
    draw = ImageDraw.Draw(overlay)
    cx, cy = w // 2, h // 2
    for step in range(14, 0, -1):
        f = step / 14.0
        rx, ry = int(w * 0.44 * f), int(h * 0.42 * f)
        a = int(edge_alpha + (center_alpha - edge_alpha) * (1 - f * 0.75))
        draw.ellipse([cx - rx, cy - ry, cx + rx, cy + ry], fill=(tint[0], tint[1], tint[2], a))
    overlay = overlay.filter(ImageFilter.GaussianBlur(radius=60))
    return Image.alpha_composite(im, overlay)


def _add_subtle_scanlines_and_hud(im: Image.Image, accent=(0, 240, 255), scan_alpha: int = 18) -> Image.Image:
    w, h = im.size
    ov = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    d = ImageDraw.Draw(ov)
    for y in range(0, h, 5):
        d.line([(0, y), (w, y)], fill=(0, 0, 0, scan_alpha), width=1)
    # Subtle top & bottom dark vignette bars for clean chrome contrast
    for y in range(120):
        a = int(145 * (1 - y / 120.0))
        d.line([(0, y), (w, y)], fill=(3, 5, 10, a), width=1)
    for y in range(h - 90, h):
        a = int(185 * ((y - (h - 90)) / 90.0))
        d.line([(0, y), (w, y)], fill=(3, 5, 10, a), width=1)
    # Faint tactical reticle ticks at mid-edges
    d.line([(20, h // 2), (48, h // 2)], fill=(accent[0], accent[1], accent[2], 70), width=2)
    d.line([(w - 48, h // 2), (w - 20, h // 2)], fill=(accent[0], accent[1], accent[2], 70), width=2)
    return Image.alpha_composite(im, ov)


def _make_dark_ops_canvas(w: int = 1920, h: int = 1080, accent1=(0, 240, 255), accent2=(0, 255, 136)) -> Image.Image:
    """Ultra-deep obsidian tactical grid canvas for data/chart/diagram slides."""
    img = Image.new("RGBA", (w, h), (3, 5, 10, 255))
    # Subtle ambient neon edge blooms
    glow = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    gd = ImageDraw.Draw(glow)
    gd.ellipse([w - 520, -240, w + 260, 440], fill=(accent1[0], accent1[1], accent1[2], 32))
    gd.ellipse([-260, h - 380, 460, h + 260], fill=(accent2[0], accent2[1], accent2[2], 24))
    glow = glow.filter(ImageFilter.GaussianBlur(radius=140))
    img = Image.alpha_composite(img, glow)

    # Crisp dark cyber matrix grid + micro-crosshairs
    grid = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    d = ImageDraw.Draw(grid)
    step = 64
    for x in range(0, w, step):
        d.line([(x, 0), (x, h)], fill=(accent1[0], accent1[1], accent1[2], 12), width=1)
    for y in range(0, h, step):
        d.line([(0, y), (w, y)], fill=(accent1[0], accent1[1], accent1[2], 12), width=1)
    # Crosshair ticks at every 3rd intersection
    for x in range(step * 2, w, step * 3):
        for y in range(step * 2, h, step * 3):
            d.line([(x - 5, y), (x + 5, y)], fill=(accent1[0], accent1[1], accent1[2], 38), width=1)
            d.line([(x, y - 5), (x, y + 5)], fill=(accent1[0], accent1[1], accent1[2], 38), width=1)
    # Subtle diagonal cyber hazard hash strip in far top-right corner
    for k in range(10):
        x0 = w - 260 + k * 24
        d.line([(x0, 0), (x0 + 60, 60)], fill=(accent1[0], accent1[1], accent1[2], 26), width=3)
    img = Image.alpha_composite(img, grid)
    return _add_subtle_scanlines_and_hud(img, accent=accent1, scan_alpha=12)


def prepare_all_visuals():
    """Pre-compose all bespoke dark-mode backgrounds and cropped artwork cards."""
    out = {}

    # 1. Cover: Full-bleed Hacker Hero with smooth obsidian left scrim
    im_hacker = _load_16x9(SRC_ARTS["hacker"])
    im_hacker = _apply_horizontal_scrim(im_hacker, side="left", solid_frac=0.38, fade_end=0.68, max_alpha=246)
    im_hacker = _add_subtle_scanlines_and_hud(im_hacker, accent=(0, 240, 255), scan_alpha=16)
    p = ASSETS_DIR / "bg_01_cover_hacker.jpg"
    im_hacker.convert("RGB").save(p, "JPEG", quality=93)
    out["cover"] = str(p)

    # 2. Agenda / Mission Index: Darkened moody hacker atmosphere on left edge
    im_ag = _make_dark_ops_canvas(accent1=(0, 240, 255), accent2=(255, 30, 66))
    p = ASSETS_DIR / "bg_02_ops_grid.jpg"
    im_ag.convert("RGB").save(p, "JPEG", quality=92)
    out["ops_grid"] = str(p)

    # 3. Cyber Theft Full-Bleed Crimson Heist (strong left dark fade, vault + thief glowing right/center)
    im_theft = _load_16x9(SRC_ARTS["theft"])
    # Shift slightly right by panning/cropping so vault + hooded thief shine cleanly on right 55%
    im_theft_raw = Image.open(SRC_ARTS["theft"]).convert("RGBA")
    im_theft = _load_16x9(SRC_ARTS["theft"])
    im_theft = _apply_horizontal_scrim(im_theft, side="left", solid_frac=0.36, fade_end=0.72, max_alpha=244, tint=(10, 3, 7))
    im_theft = _add_subtle_scanlines_and_hud(im_theft, accent=(255, 30, 66), scan_alpha=18)
    p = ASSETS_DIR / "bg_03_cyber_theft.jpg"
    im_theft.convert("RGB").save(p, "JPEG", quality=93)
    out["cyber_theft"] = str(p)

    # 4. Zero-Day / Ransomware dark crimson-violet backdrop + framed padlock insert
    im_zd_bg = _make_dark_ops_canvas(accent1=(255, 30, 66), accent2=(181, 55, 242))
    p = ASSETS_DIR / "bg_04_zeroday_grid.jpg"
    im_zd_bg.convert("RGB").save(p, "JPEG", quality=92)
    out["zeroday_grid"] = str(p)

    # Cropped portrait/square-ish padlock visual for Slide 4 left HUD frame
    im_pad = _load_16x9(SRC_ARTS["breach"], 1920, 1080)
    # Center crop 1050x1080 around the padlock
    pad_crop = im_pad.crop((420, 0, 1500, 1080)).resize((920, 920), Image.Resampling.LANCZOS)
    pad_crop = _add_subtle_scanlines_and_hud(pad_crop, accent=(255, 30, 66), scan_alpha=14)
    p = ASSETS_DIR / "card_breach_padlock.jpg"
    pad_crop.convert("RGB").save(p, "JPEG", quality=93)
    out["card_breach"] = str(p)

    # 5. Ethical Hacking Full-Bleed White-Hat Guardian (ethical hacker + emerald shield on LEFT, dark scrim on RIGHT!)
    im_eth = _load_16x9(SRC_ARTS["ethical"])
    # Notice in art_ethical_hacking, specialist is left-center & shield is center-right; let's fade RIGHT smoothly while keeping specialist + shield vivid!
    # Actually let's flip horizontally so specialist + emerald shield are dramatic on the LEFT and dark negative space is on the RIGHT, OR keep original and place dark scrim on right?
    # Look at art_ethical_hacking: specialist is at x=20%-45%, shield is x=45%-78%, red sparks at 75%-95%.
    # Wait: if we apply a sleek dark scrim on the LEFT 42% (dimming only far-left monitors) OR flip horizontally so shield + sparks face left and text sits cleanly on right?
    # Better yet: put a gorgeous wide framed split OR shift artwork left and scrim RIGHT! Let's check: if we pan-crop the image slightly left (showing specialist + full emerald shield on left 56%) and fade into pitch obsidian on right 44%, BOTH the specialist AND the glowing emerald shield are 100% visible and unobstructed!!
    eth_canvas = Image.new("RGBA", (1920, 1080), (3, 5, 10, 255))
    im_eth_scaled = im_eth.resize((1520, 855), Image.Resampling.LANCZOS)
    # Paste on left-center, vertically centered (actually full height 1080 -> 1920 wide shifted left by 260px!)
    eth_shifted = Image.new("RGBA", (1920, 1080), (3, 5, 10, 255))
    eth_shifted.paste(im_eth, (-220, 0))
    eth_shifted = _apply_horizontal_scrim(eth_shifted, side="right", solid_frac=0.35, fade_end=0.62, max_alpha=248, tint=(3, 8, 8))
    eth_shifted = _add_subtle_scanlines_and_hud(eth_shifted, accent=(0, 255, 136), scan_alpha=16)
    p = ASSETS_DIR / "bg_05_ethical_hacking.jpg"
    eth_shifted.convert("RGB").save(p, "JPEG", quality=93)
    out["ethical_hacking"] = str(p)

    # 6. Global Threat Globe Full-Bleed (already has pitch-black left negative space!)
    im_globe = _load_16x9(SRC_ARTS["globe"])
    im_globe = _apply_horizontal_scrim(im_globe, side="left", solid_frac=0.34, fade_end=0.56, max_alpha=240)
    im_globe = _add_subtle_scanlines_and_hud(im_globe, accent=(0, 240, 255), scan_alpha=14)
    p = ASSETS_DIR / "bg_06_threat_globe.jpg"
    im_globe.convert("RGB").save(p, "JPEG", quality=93)
    out["threat_globe"] = str(p)

    # 7. Split Duel Backdrop (Slide 7: subtle crimson theft tint left + subtle emerald shield tint right)
    duel = Image.new("RGBA", (1920, 1080), (3, 5, 10, 255))
    left_art = ImageEnhance.Brightness(_load_16x9(SRC_ARTS["theft"]).crop((0, 0, 960, 1080))).enhance(0.26)
    right_art = ImageEnhance.Brightness(_load_16x9(SRC_ARTS["ethical"]).crop((480, 0, 1440, 1080))).enhance(0.26)
    duel.paste(left_art, (0, 0))
    duel.paste(right_art, (960, 0))
    duel = _add_subtle_scanlines_and_hud(duel, accent=(0, 240, 255), scan_alpha=22)
    p = ASSETS_DIR / "bg_07_duel.jpg"
    duel.convert("RGB").save(p, "JPEG", quality=92)
    out["duel"] = str(p)

    # 8. Emerald/Cyan dark ops grid for Chart & Pipeline slides
    im_em = _make_dark_ops_canvas(accent1=(0, 255, 136), accent2=(0, 240, 255))
    p = ASSETS_DIR / "bg_08_emerald_grid.jpg"
    im_em.convert("RGB").save(p, "JPEG", quality=92)
    out["emerald_grid"] = str(p)

    # 9. Bento Card 16:9 Mini Artwork Thumbnails (Slide 10: Hacker, Cyber Theft, Ethical Shield)
    thumbs = {
        "thumb_hacker": (SRC_ARTS["hacker"], (700, 80, 1880, 740)),
        "thumb_theft": (SRC_ARTS["theft"], (250, 120, 1650, 905)),
        "thumb_ethical": (SRC_ARTS["ethical"], (260, 80, 1660, 865)),
    }
    for key, (src, crop_box) in thumbs.items():
        im_t = _load_16x9(src).crop(crop_box).resize((760, 428), Image.Resampling.LANCZOS)
        # Subtle bottom dark gradient inside thumbnail so text/badge below connects cleanly
        ov = Image.new("RGBA", im_t.size, (0, 0, 0, 0))
        d = ImageDraw.Draw(ov)
        for y in range(280, 428):
            a = int(190 * ((y - 280) / 148.0))
            d.line([(0, y), (760, y)], fill=(5, 8, 17, a))
        im_t = Image.alpha_composite(im_t, ov)
        p = ASSETS_DIR / f"{key}.jpg"
        im_t.convert("RGB").save(p, "JPEG", quality=92)
        out[key] = str(p)

    # 10. Quote Spotlight Backdrop (deep atmospheric dimmed closing tunnel)
    im_q = ImageEnhance.Brightness(_load_16x9(SRC_ARTS["closing"])).enhance(0.32)
    im_q = _apply_radial_center_scrim(im_q, center_alpha=225, edge_alpha=120)
    im_q = _add_subtle_scanlines_and_hud(im_q, accent=(0, 240, 255), scan_alpha=18)
    p = ASSETS_DIR / "bg_11_quote.jpg"
    im_q.convert("RGB").save(p, "JPEG", quality=92)
    out["quote"] = str(p)

    # 11. Closing Neon Cyber Corridor
    im_cl = _load_16x9(SRC_ARTS["closing"])
    im_cl = _apply_radial_center_scrim(im_cl, center_alpha=205, edge_alpha=55)
    im_cl = _add_subtle_scanlines_and_hud(im_cl, accent=(0, 255, 136), scan_alpha=14)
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


def _set_run_tracking(run, spc_hundredths_pt: int):
    """Set character letter-spacing (tracking) in OOXML rPr (e.g., 140 = +1.4pt)."""
    if spc_hundredths_pt:
        run._r.get_or_add_rPr().set("spc", str(spc_hundredths_pt))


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
    accent=C_CYAN,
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
        # Leave clean clearance for top-left chamfer if any, or draw crisp centered/offset neon beam
        add_shape(slide, left + Inches(0.28), top, width - Inches(0.56), Inches(0.045), fill_color=accent)
    if left_bar and accent is not None:
        add_shape(slide, left, top + Inches(0.18), Inches(0.06), height - Inches(0.36), fill_color=accent)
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
        _set_run_tracking(r, tracking)
    return tb


def add_glitch_headline(
    slide,
    left,
    top,
    width,
    height,
    text: str,
    size: float = 56,
    align=PP_ALIGN.LEFT,
    glitch_a: RGBColor = C_CYAN,
    glitch_b: RGBColor = C_CRIMSON,
    line_spacing: float = 1.0,
    tracking: int = 160,
):
    """
    Out-of-the-box cyberpunk RGB chromatic aberration headline:
    3 native editable Agency FB layers (offset cyan, offset crimson, crisp white foreground).
    """
    dx = Inches(0.038)
    dy = Inches(0.018)
    add_text(slide, left - dx, top - dy, width, height, text, font_name=FONT_DISPLAY, size=size, color=glitch_a, bold=True, align=align, line_spacing=line_spacing, tracking=tracking)
    add_text(slide, left + dx, top + dy, width, height, text, font_name=FONT_DISPLAY, size=size, color=glitch_b, bold=True, align=align, line_spacing=line_spacing, tracking=tracking)
    return add_text(slide, left, top, width, height, text, font_name=FONT_DISPLAY, size=size, color=C_WHITE, bold=True, align=align, line_spacing=line_spacing, tracking=tracking)


def add_hud_brackets(slide, left, top, width, height, color=C_CYAN, arm=Inches(0.28), thick=Inches(0.036)):
    add_shape(slide, left, top, arm, thick, fill_color=color)
    add_shape(slide, left, top, thick, arm, fill_color=color)
    add_shape(slide, left + width - arm, top, arm, thick, fill_color=color)
    add_shape(slide, left + width - thick, top, thick, arm, fill_color=color)
    add_shape(slide, left, top + height - thick, arm, thick, fill_color=color)
    add_shape(slide, left, top + height - arm, thick, arm, fill_color=color)
    add_shape(slide, left + width - arm, top + height - thick, arm, thick, fill_color=color)
    add_shape(slide, left + width - thick, top + height - arm, thick, arm, fill_color=color)


def add_terminal_bullets(
    slide,
    left,
    top,
    width,
    height,
    items,
    size: float = 12.5,
    color: RGBColor = C_TEXT,
    prompt_color: RGBColor = C_EMERALD,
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


def add_tactical_chrome(
    slide,
    cmd_path: str,
    title: str,
    slide_num: int,
    accent: RGBColor = C_CYAN,
    status_text: str = "DARK_MODE // ACTIVE",
    total_slides: int = 12,
    show_title: bool = True,
):
    """Tactical cyber-ops header & footer chrome using OCR A Extended + Agency FB."""
    # Top laser ticks
    add_shape(slide, Inches(0.60), Inches(0.36), Inches(0.10), Inches(0.24), fill_color=accent)
    add_text(slide, Inches(0.80), Inches(0.35), Inches(6.8), Inches(0.28), cmd_path, font_name=FONT_MONO, size=10.5, color=accent, bold=True)

    # Top-right chamfered status badge
    pw, ph = Inches(2.55), Inches(0.30)
    px = SLIDE_W - Inches(0.60) - pw
    add_shape(slide, px, Inches(0.33), pw, ph, fill_color=C_SURFACE_DK, line_color=accent, line_pt=0.9, shape_type=MSO_SHAPE.SNIP_1_RECTANGLE, chamfer=0.22)
    add_text(slide, px, Inches(0.33), pw, ph, status_text, font_name=FONT_MONO, size=9, color=accent, bold=True, align=PP_ALIGN.CENTER, valign=MSO_ANCHOR.MIDDLE)

    if show_title:
        add_text(slide, Inches(0.60), Inches(0.68), Inches(11.5), Inches(0.62), title.upper(), font_name=FONT_DISPLAY, size=34, color=C_WHITE, bold=True, tracking=130)
        # Dual-tone laser divider
        add_shape(slide, Inches(0.60), Inches(1.33), Inches(12.13), Inches(0.015), fill_color=C_BORDER)
        add_shape(slide, Inches(0.60), Inches(1.32), Inches(1.90), Inches(0.038), fill_color=accent)
        add_shape(slide, Inches(2.58), Inches(1.32), Inches(0.35), Inches(0.038), fill_color=C_WHITE)

    # Bottom terminal footer
    add_shape(slide, Inches(0.60), Inches(7.02), Inches(12.13), Inches(0.012), fill_color=C_BORDER)
    add_text(slide, Inches(0.60), Inches(7.08), Inches(5.2), Inches(0.26), "CYBER://BLACKOUT  //  ULTRA-PRO TEMPLATE", font_name=FONT_MONO, size=8.5, color=C_MUTED)
    add_text(slide, Inches(5.4), Inches(7.08), Inches(2.6), Inches(0.26), "0x7F9A :: CLASSIFIED", font_name=FONT_MONO, size=8.5, color=C_MUTED, align=PP_ALIGN.CENTER)
    add_text(slide, Inches(10.3), Inches(7.08), Inches(2.43), Inches(0.26), f"[{slide_num:02d} / {total_slides:02d}]", font_name=FONT_MONO, size=9.5, color=accent, bold=True, align=PP_ALIGN.RIGHT)


# ---------------------------------------------------------------------------
# 12 Out-of-the-Box Dark-Mode Cyber Slides
# ---------------------------------------------------------------------------

def slide_01_cover(prs, blank, vis):
    slide = prs.slides.add_slide(blank)
    set_bg(slide, vis["cover"])
    add_hud_brackets(slide, Inches(0.38), Inches(0.35), Inches(12.57), Inches(6.80), color=C_CYAN, arm=Inches(0.34), thick=Inches(0.035))

    # Terminal execution bar
    add_shape(slide, Inches(0.75), Inches(0.76), Inches(5.65), Inches(0.36), fill_color=C_SURFACE_DK, line_color=C_EMERALD, line_pt=1.0, shape_type=MSO_SHAPE.SNIP_1_RECTANGLE, chamfer=0.22)
    add_text(slide, Inches(0.92), Inches(0.76), Inches(5.35), Inches(0.36), "root@cyber-ops:~$ ./launch --stealth --2026", font_name=FONT_MONO, size=10, color=C_EMERALD, bold=True, valign=MSO_ANCHOR.MIDDLE)

    # Top-right hex telemetry tag
    add_text(slide, Inches(9.4), Inches(0.76), Inches(3.25), Inches(0.32), "NODE: 0x9F2A // ENCRYPTED", font_name=FONT_MONO, size=9.5, color=C_CYAN, bold=True, align=PP_ALIGN.RIGHT)

    # Massive RGB Chromatic Glitch Headline
    add_glitch_headline(
        slide,
        Inches(0.75),
        Inches(1.52),
        Inches(7.60),
        Inches(2.35),
        "CYBER WARFARE\n& ETHICAL HACKING",
        size=64,
        glitch_a=C_CYAN,
        glitch_b=C_CRIMSON,
        line_spacing=0.98,
        tracking=170,
    )

    # Neon tactical laser bar
    add_shape(slide, Inches(0.75), Inches(4.06), Inches(2.25), Inches(0.065), fill_color=C_EMERALD)
    add_shape(slide, Inches(3.12), Inches(4.06), Inches(0.90), Inches(0.065), fill_color=C_CYAN)
    add_shape(slide, Inches(4.14), Inches(4.06), Inches(0.35), Inches(0.065), fill_color=C_CRIMSON)

    # Subtitle
    add_text(
        slide,
        Inches(0.75),
        Inches(4.32),
        Inches(6.50),
        Inches(0.96),
        "Offensive Threat Intelligence, Cyber Theft Countermeasures, and Autonomous Zero-Trust Defense Architecture.",
        font_name=FONT_BODY,
        size=16,
        color=C_TEXT,
        line_spacing=1.35,
    )

    # Bottom chamfered operator dossier bar
    add_chamfer_card(slide, Inches(0.75), Inches(5.56), Inches(6.55), Inches(1.16), accent=C_CYAN, fill=C_SURFACE_DK, border=C_BORDER, left_bar=True, top_bar=False, chamfer=0.14)
    cols = [
        ("OPERATOR", "Your Name // Lead SecOps"),
        ("DIVISION", "Red & Blue Cyber Unit"),
        ("BRIEFING", "DEC 2026 // V3.0"),
    ]
    for i, (k, v) in enumerate(cols):
        cx = Inches(1.02 + i * 2.10)
        add_text(slide, cx, Inches(5.74), Inches(2.0), Inches(0.24), k, font_name=FONT_MONO, size=9, color=C_CYAN, bold=True)
        add_text(slide, cx, Inches(6.02), Inches(2.0), Inches(0.50), v, font_name=FONT_BODY, size=12.5, color=C_WHITE, bold=True)


def slide_02_mission_index(prs, blank, vis):
    slide = prs.slides.add_slide(blank)
    set_bg(slide, vis["ops_grid"])
    add_tactical_chrome(slide, "root@ops:/briefing$ ls -la ./modules", "Tactical Mission Index", 2, accent=C_CYAN, status_text="5 MODULES LOADED")

    # Left dark architectural rail
    add_chamfer_card(slide, Inches(0.60), Inches(1.62), Inches(3.35), Inches(5.12), accent=C_CYAN, fill=C_SURFACE_DK, border=C_BORDER, top_bar=True, chamfer=0.06)
    add_text(slide, Inches(0.85), Inches(1.80), Inches(2.85), Inches(1.85), "05", font_name=FONT_DISPLAY, size=104, color=C_CYAN, bold=True, tracking=100)
    add_text(slide, Inches(0.85), Inches(3.60), Inches(2.85), Inches(0.45), "CORE SECTORS", font_name=FONT_DISPLAY, size=26, color=C_WHITE, bold=True, tracking=140)
    add_shape(slide, Inches(0.85), Inches(4.12), Inches(1.35), Inches(0.045), fill_color=C_EMERALD)
    add_text(
        slide,
        Inches(0.85),
        Inches(4.32),
        Inches(2.85),
        Inches(1.65),
        "Every chapter is color-coded by operational posture: Crimson for Cyber Theft & Breaches, Emerald for Ethical Hacking & Shield Defense, and Cyan for Global Intelligence.",
        font_name=FONT_BODY,
        size=12.5,
        color=C_TEXT,
        line_spacing=1.35,
    )
    add_text(slide, Inches(0.85), Inches(6.18), Inches(2.85), Inches(0.32), "CLEARANCE :: LEVEL_04", font_name=FONT_MONO, size=9.5, color=C_EMERALD, bold=True)

    # Right 5 chamfered tactical rows
    rows = [
        ("01", "CYBER THEFT & DATA HEISTS", "Credential theft, financial vault breaches, and covert exfiltration vectors.", "RED_TEAM", C_CRIMSON),
        ("02", "ZERO-DAY & RANSOMWARE ANATOMY", "How modern exploits shatter perimeter locks across 4 kill-chain stages.", "EXPLOIT", C_VIOLET),
        ("03", "ETHICAL HACKING & ACTIVE DEFENSE", "White-hat penetration testing, holographic firewalls, and purple-team labs.", "WHITE_HAT", C_EMERALD),
        ("04", "GLOBAL THREAT TELEMETRY", "Live attack-surface mapping, SOC velocity metrics, and native trend analytics.", "INTEL_OPS", C_CYAN),
        ("05", "PENTEST PIPELINE & CYBER ARSENAL", "5-stage ethical hacking methodology, toolkits, and zero-trust resilience.", "BLUEPRINT", C_AMBER),
    ]
    for i, (num, head, desc, tag, col) in enumerate(rows):
        y = Inches(1.62 + i * 1.04)
        add_chamfer_card(slide, Inches(4.22), y, Inches(8.51), Inches(0.92), accent=col, fill=C_SURFACE, border=C_BORDER, left_bar=True, top_bar=False, chamfer=0.14)
        add_text(slide, Inches(4.46), y + Inches(0.12), Inches(0.75), Inches(0.68), num, font_name=FONT_DISPLAY, size=34, color=col, bold=True, valign=MSO_ANCHOR.MIDDLE, tracking=80)
        add_text(slide, Inches(5.26), y + Inches(0.12), Inches(5.65), Inches(0.34), head, font_name=FONT_DISPLAY, size=20, color=C_WHITE, bold=True, tracking=100)
        add_text(slide, Inches(5.26), y + Inches(0.47), Inches(5.65), Inches(0.36), desc, font_name=FONT_BODY, size=11.5, color=C_TEXT)
        # Right mode tag
        add_shape(slide, Inches(11.15), y + Inches(0.28), Inches(1.36), Inches(0.36), fill_color=C_SURFACE_DK, line_color=col, line_pt=0.9, shape_type=MSO_SHAPE.SNIP_1_RECTANGLE, chamfer=0.22)
        add_text(slide, Inches(11.15), y + Inches(0.28), Inches(1.36), Inches(0.36), tag, font_name=FONT_MONO, size=8.5, color=col, bold=True, align=PP_ALIGN.CENTER, valign=MSO_ANCHOR.MIDDLE)


def slide_03_cyber_theft(prs, blank, vis):
    """FULL-BLEED CYBER THEFT CINEMATIC SLIDE."""
    slide = prs.slides.add_slide(blank)
    set_bg(slide, vis["cyber_theft"])
    add_tactical_chrome(slide, "ALERT::0xDEAD // CYBER_THEFT_VECTOR", "", 3, accent=C_CRIMSON, status_text="BREACH DETECTED", show_title=False)

    # Glitch Red-Alert Headline over dark left negative space
    add_glitch_headline(
        slide,
        Inches(0.60),
        Inches(0.84),
        Inches(6.40),
        Inches(1.65),
        "CYBER THEFT &\nDIGITAL HEISTS",
        size=52,
        glitch_a=C_MAGENTA,
        glitch_b=C_CYAN,
        line_spacing=0.98,
        tracking=150,
    )
    add_shape(slide, Inches(0.60), Inches(2.58), Inches(2.15), Inches(0.055), fill_color=C_CRIMSON)

    # 3 Chamfered Crimson Threat Dossier Cards on Left
    vectors = [
        ("01 // CREDENTIAL SIPHONING", "Phishing kits, infostealers, and session-token hijacking bypass legacy password defenses."),
        ("02 // VAULT & CRYPTO EXFILTRATION", "Automated scripts drain cloud storage buckets, financial APIs, and cold-wallet bridges in minutes."),
        ("03 // SUPPLY-CHAIN INFILTRATION", "Trojanized dependencies establish silent backdoors inside trusted enterprise CI/CD pipelines."),
    ]
    for i, (h, b) in enumerate(vectors):
        y = Inches(2.86 + i * 1.15)
        add_chamfer_card(slide, Inches(0.60), y, Inches(5.78), Inches(1.02), accent=C_CRIMSON, fill=C_SURFACE_RD, border=C_BORDER_RD, left_bar=True, top_bar=False, chamfer=0.14)
        add_text(slide, Inches(0.84), y + Inches(0.11), Inches(5.35), Inches(0.28), h, font_name=FONT_MONO, size=10.5, color=C_CRIMSON, bold=True)
        add_text(slide, Inches(0.84), y + Inches(0.40), Inches(5.35), Inches(0.54), b, font_name=FONT_BODY, size=11.5, color=C_TEXT, line_spacing=1.24)

    # Bottom-Right Floating Impact Stat Callout HUD over dark bottom corner of vault art
    add_chamfer_card(slide, Inches(8.85), Inches(5.58), Inches(3.88), Inches(1.18), accent=C_CRIMSON, fill=C_SURFACE_DK, border=C_CRIMSON, top_bar=True, chamfer=0.12)
    add_text(slide, Inches(9.10), Inches(5.74), Inches(1.65), Inches(0.85), "$10.5T", font_name=FONT_DISPLAY, size=44, color=C_CRIMSON, bold=True, valign=MSO_ANCHOR.MIDDLE, tracking=80)
    add_text(slide, Inches(10.75), Inches(5.76), Inches(1.85), Inches(0.82), "EST. ANNUAL\nGLOBAL CYBER\nTHEFT IMPACT", font_name=FONT_MONO, size=9.5, color=C_WHITE, bold=True, valign=MSO_ANCHOR.MIDDLE, line_spacing=1.25)


def slide_04_zeroday_breach(prs, blank, vis):
    """ZERO-DAY / RANSOMWARE BREACH ANATOMY WITH FRAMED SHATTERING PADLOCK ART."""
    slide = prs.slides.add_slide(blank)
    set_bg(slide, vis["zeroday_grid"])
    add_tactical_chrome(slide, "root@redteam:~$ ./trace --exploit=zero_day", "Zero-Day Breach & Kill-Chain Anatomy", 4, accent=C_CRIMSON, status_text="THREAT LEVEL: CRIT")

    # Left: Chamfered HUD Viewport showcasing the shattering metallic padlock artwork
    vx, vy, vw, vh = Inches(0.60), Inches(1.62), Inches(5.35), Inches(5.12)
    add_shape(slide, vx, vy, vw, vh, fill_color=C_SURFACE_DK, line_color=C_CRIMSON, line_pt=1.2)
    slide.shapes.add_picture(vis["card_breach"], vx + Inches(0.10), vy + Inches(0.10), width=vw - Inches(0.20), height=vh - Inches(0.90))
    add_hud_brackets(slide, vx, vy, vw, vh, color=C_CRIMSON, arm=Inches(0.30), thick=Inches(0.04))

    # Telemetry overlay header inside art box
    add_shape(slide, vx + Inches(0.22), vy + Inches(0.22), Inches(2.65), Inches(0.30), fill_color=C_SURFACE_DK, line_color=C_CRIMSON, line_pt=0.8)
    add_text(slide, vx + Inches(0.28), vy + Inches(0.22), Inches(2.55), Inches(0.30), "LOCK_STATE :: FRACTURED", font_name=FONT_MONO, size=8.5, color=C_CRIMSON, bold=True, valign=MSO_ANCHOR.MIDDLE)

    # Bottom caption panel inside left frame
    add_text(slide, vx + Inches(0.20), vy + Inches(4.36), vw - Inches(0.40), Inches(0.28), "CVE-2026-XXXX // KERNEL PRIVILEGE ESCALATION", font_name=FONT_MONO, size=9.5, color=C_VIOLET, bold=True)
    add_text(slide, vx + Inches(0.20), vy + Inches(4.65), vw - Inches(0.40), Inches(0.36), "Unpatched edge appliances remain the #1 ransomware entry point.", font_name=FONT_BODY, size=11.5, color=C_TEXT)

    # Right: 4-Step Kill-Chain Attack Progression
    steps = [
        ("STAGE 01", "INITIAL RECON & FOOTHOLD", "Automated scanners map exposed ports, leaked keys, and vulnerable API gateways.", C_AMBER),
        ("STAGE 02", "ZERO-DAY PAYLOAD DROP", "Memory-resident malware executes filelessly to evade signature-based antivirus.", C_CRIMSON),
        ("STAGE 03", "LATERAL PIVOT & ESCALATION", "Attackers harvest domain admin hashes and disable shadow volume backups.", C_MAGENTA),
        ("STAGE 04", "ENCRYPTION & DOUBLE EXTORTION", "Core databases are exfiltrated first, then locked under asymmetric ransomware keys.", C_VIOLET),
    ]
    for i, (st, head, desc, col) in enumerate(steps):
        y = Inches(1.62 + i * 1.31)
        add_chamfer_card(slide, Inches(6.28), y, Inches(6.45), Inches(1.16), accent=col, fill=C_SURFACE, border=C_BORDER, left_bar=True, top_bar=False, chamfer=0.14)
        add_text(slide, Inches(6.54), y + Inches(0.12), Inches(1.45), Inches(0.26), st, font_name=FONT_MONO, size=9.5, color=col, bold=True)
        add_text(slide, Inches(6.54), y + Inches(0.36), Inches(5.95), Inches(0.34), head, font_name=FONT_DISPLAY, size=20, color=C_WHITE, bold=True, tracking=100)
        add_text(slide, Inches(6.54), y + Inches(0.71), Inches(5.95), Inches(0.38), desc, font_name=FONT_BODY, size=11.5, color=C_TEXT)


def slide_05_ethical_hacking(prs, blank, vis):
    """FULL-BLEED ETHICAL HACKING / WHITE-HAT GUARDIAN SLIDE (Asymmetric Right-Anchored!)."""
    slide = prs.slides.add_slide(blank)
    set_bg(slide, vis["ethical_hacking"])
    add_tactical_chrome(slide, "whitehat@soc:~$ ./engage_shield --verify", "", 5, accent=C_EMERALD, status_text="SHIELD :: LOCKED", show_title=False)

    # Right-side asymmetric Glitch Emerald Headline (leaving left specialist + holographic shield unobstructed!)
    rx = Inches(7.05)
    rw = Inches(5.68)
    add_glitch_headline(
        slide,
        rx,
        Inches(0.82),
        rw,
        Inches(1.65),
        "ETHICAL HACKING\n& WHITE-HAT OPS",
        size=50,
        glitch_a=C_EMERALD,
        glitch_b=C_CYAN,
        line_spacing=0.98,
        tracking=140,
    )
    add_shape(slide, rx, Inches(2.54), Inches(2.15), Inches(0.055), fill_color=C_EMERALD)

    # 3 Chamfered Emerald Defense Modules on Right
    modules = [
        ("01 // OFFENSIVE PENETRATION TESTING", "Certified ethical hackers simulate real-world adversaries to uncover flaws before criminals do."),
        ("02 // ACTIVE HOLOGRAPHIC DEFENSE", "AI-driven intrusion prevention neutralizes anomalous packets and isolates compromised hosts live."),
        ("03 // RESPONSIBLE DISCLOSURE & HARDENING", "Continuous bug bounty triage converts every discovered vulnerability into permanent code immunity."),
    ]
    for i, (h, b) in enumerate(modules):
        y = Inches(2.84 + i * 1.24)
        add_chamfer_card(slide, rx, y, rw, Inches(1.10), accent=C_EMERALD, fill=C_SURFACE_GN, border=C_BORDER_GN, left_bar=True, top_bar=False, chamfer=0.14)
        add_text(slide, rx + Inches(0.24), y + Inches(0.12), rw - Inches(0.38), Inches(0.28), h, font_name=FONT_MONO, size=10, color=C_EMERALD, bold=True)
        add_text(slide, rx + Inches(0.24), y + Inches(0.42), rw - Inches(0.38), Inches(0.58), b, font_name=FONT_BODY, size=11.5, color=C_TEXT, line_spacing=1.24)

    # Bottom-left floating White-Hat Telemetry Pill over dark foreground
    add_shape(slide, Inches(0.60), Inches(6.16), Inches(3.75), Inches(0.54), fill_color=C_SURFACE_DK, line_color=C_EMERALD, line_pt=1.0, shape_type=MSO_SHAPE.SNIP_1_RECTANGLE, chamfer=0.22)
    add_text(slide, Inches(0.78), Inches(6.16), Inches(3.45), Inches(0.54), "DEFENSE PROTOCOL :: ZERO-TRUST V4", font_name=FONT_MONO, size=9.5, color=C_EMERALD, bold=True, valign=MSO_ANCHOR.MIDDLE)


def slide_06_global_threat_globe(prs, blank, vis):
    """FULL-BLEED GLOBAL THREAT GLOBE + COLOSSAL SOC TELEMETRY WALL."""
    slide = prs.slides.add_slide(blank)
    set_bg(slide, vis["threat_globe"])
    add_tactical_chrome(slide, "soc@global-grid:~$ ./telemetry --live-map", "Global Cyber Threat Intelligence", 6, accent=C_CYAN, status_text="GLOBAL RADAR ON")

    # 2x2 Colossal Tactical KPI Matrix on Left Half (leaving 3D Earth completely clear on right!)
    kpis = [
        ("4.8M+", "DAILY THREATS BLOCKED", "Automated edge firewall & XDR drops", C_CYAN),
        ("< 84s", "MEAN DETECT VELOCITY", "AI behavioral anomaly alert latency", C_EMERALD),
        ("142", "ACTIVE GLOBAL SENSORS", "Zero-trust nodes spanning 6 continents", C_VIOLET),
        ("99.98%", "CORE SHIELD INTEGRITY", "Verified uptime under DDoS pressure", C_CRIMSON),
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
        add_text(slide, x + Inches(0.22), y + Inches(1.14), cw - Inches(0.44), Inches(0.30), label, font_name=FONT_MONO, size=9.5, color=C_WHITE, bold=True)
        add_text(slide, x + Inches(0.22), y + Inches(1.48), cw - Inches(0.44), Inches(0.48), sub, font_name=FONT_BODY, size=11, color=C_MUTED, line_spacing=1.2)

    # Bottom status callout below KPI matrix
    add_shape(slide, Inches(0.60), Inches(6.22), Inches(6.08), Inches(0.52), fill_color=C_SURFACE_DK, line_color=C_CYAN, line_pt=0.9, shape_type=MSO_SHAPE.SNIP_1_RECTANGLE, chamfer=0.22)
    add_text(slide, Inches(0.80), Inches(6.22), Inches(5.70), Inches(0.52), ">> LIVE CORRELATION: 94% OF INTRUSION ARCS NEUTRALIZED AT EDGE", font_name=FONT_MONO, size=9.2, color=C_CYAN, bold=True, valign=MSO_ANCHOR.MIDDLE)


def slide_07_duel_blackhat_vs_whitehat(prs, blank, vis):
    """SPLIT-SCREEN RED-TEAM (CYBER THEFT) VS. WHITE-HAT (ETHICAL HACKING) DUEL."""
    slide = prs.slides.add_slide(blank)
    set_bg(slide, vis["duel"])
    add_tactical_chrome(slide, "diff --side-by-side blackhat.ops whitehat.ops", "Cyber Theft vs. Ethical Hacking", 7, accent=C_CYAN, status_text="TACTICAL DUEL")

    col_w = Inches(5.75)
    y = Inches(1.62)
    h = Inches(5.12)

    # Left: Black-Hat / Cyber Theft (Crimson)
    lx = Inches(0.60)
    add_chamfer_card(slide, lx, y, col_w, h, accent=C_CRIMSON, fill=C_SURFACE_RD, border=C_CRIMSON, top_bar=True, chamfer=0.05)
    add_text(slide, lx + Inches(0.28), y + Inches(0.22), Inches(4.5), Inches(0.28), "[ ADVERSARY // UNAUTHORIZED ]", font_name=FONT_MONO, size=9.5, color=C_CRIMSON, bold=True)
    add_text(slide, lx + Inches(0.28), y + Inches(0.52), col_w - Inches(0.56), Inches(0.48), "BLACK-HAT CYBER THEFT", font_name=FONT_DISPLAY, size=28, color=C_WHITE, bold=True, tracking=120)

    bh_rows = [
        ("OBJECTIVE", "Financial extortion, IP theft, covert espionage, and operational disruption."),
        ("ENTRY VECTOR", "Exploits zero-days, stolen credentials, and social-engineered phishing traps."),
        ("STEALTH TACTICS", "Deletes audit logs, implants rootkits, and tunnels data over encrypted C2."),
        ("BUSINESS IMPACT", "Regulatory penalties, downtime paralysis, and irreversible brand erosion."),
    ]
    for i, (k, v) in enumerate(bh_rows):
        ry = y + Inches(1.16 + i * 0.94)
        add_shape(slide, lx + Inches(0.26), ry, col_w - Inches(0.52), Inches(0.82), fill_color=C_SURFACE_DK, line_color=C_BORDER_RD, line_pt=0.9)
        add_text(slide, lx + Inches(0.42), ry + Inches(0.08), Inches(4.8), Inches(0.24), f"[!] {k}", font_name=FONT_MONO, size=9.5, color=C_CRIMSON, bold=True)
        add_text(slide, lx + Inches(0.42), ry + Inches(0.35), col_w - Inches(0.84), Inches(0.42), v, font_name=FONT_BODY, size=11.5, color=C_TEXT)

    # Center VS Diamond/Hex Emblem
    vx = Inches(6.37)
    vy = Inches(3.86)
    add_shape(slide, vx, vy, Inches(0.60), Inches(0.60), fill_color=C_VOID, line_color=C_CYAN, line_pt=1.8, shape_type=MSO_SHAPE.DIAMOND)
    add_text(slide, vx, vy, Inches(0.60), Inches(0.60), "VS", font_name=FONT_DISPLAY, size=20, color=C_CYAN, bold=True, align=PP_ALIGN.CENTER, valign=MSO_ANCHOR.MIDDLE, tracking=80)

    # Right: White-Hat / Ethical Hacking (Emerald)
    rx = Inches(6.98)
    add_chamfer_card(slide, rx, y, col_w, h, accent=C_EMERALD, fill=C_SURFACE_GN, border=C_EMERALD, top_bar=True, chamfer=0.05)
    add_text(slide, rx + Inches(0.28), y + Inches(0.22), Inches(4.5), Inches(0.28), "[ GUARDIAN // AUTHORIZED ]", font_name=FONT_MONO, size=9.5, color=C_EMERALD, bold=True)
    add_text(slide, rx + Inches(0.28), y + Inches(0.52), col_w - Inches(0.56), Inches(0.48), "WHITE-HAT ETHICAL HACKING", font_name=FONT_DISPLAY, size=28, color=C_WHITE, bold=True, tracking=120)

    wh_rows = [
        ("OBJECTIVE", "Proactively expose weak links and fortify infrastructure before attacks land."),
        ("ENTRY VECTOR", "Scoped penetration tests, red-team drills, and continuous code audits."),
        ("DEFENSE TACTICS", "Documents reproducible PoCs, patches CVEs, and tunes SIEM detection rules."),
        ("BUSINESS IMPACT", "Verified compliance, zero-breach resilience, and ironclad customer trust."),
    ]
    for i, (k, v) in enumerate(wh_rows):
        ry = y + Inches(1.16 + i * 0.94)
        add_shape(slide, rx + Inches(0.26), ry, col_w - Inches(0.52), Inches(0.82), fill_color=C_SURFACE_DK, line_color=C_BORDER_GN, line_pt=0.9)
        add_text(slide, rx + Inches(0.42), ry + Inches(0.08), Inches(4.8), Inches(0.24), f"[+] {k}", font_name=FONT_MONO, size=9.5, color=C_EMERALD, bold=True)
        add_text(slide, rx + Inches(0.42), ry + Inches(0.35), col_w - Inches(0.84), Inches(0.42), v, font_name=FONT_BODY, size=11.5, color=C_TEXT)


def slide_08_native_dark_chart(prs, blank, vis):
    """DARK-MODE NATIVE EDITABLE POWERPOINT CHART + TERMINAL READOUTS."""
    slide = prs.slides.add_slide(blank)
    set_bg(slide, vis["emerald_grid"])
    add_tactical_chrome(slide, "soc@analytics:~$ ./plot --metric=containment", "Defense Velocity vs. Breach Incidents", 8, accent=C_EMERALD, status_text="LIVE DATA FEED")

    cx, cy, cw, ch = Inches(0.60), Inches(1.62), Inches(7.80), Inches(5.12)
    add_chamfer_card(slide, cx, cy, cw, ch, accent=C_EMERALD, fill=C_SURFACE_DK, border=C_BORDER, top_bar=True, chamfer=0.05)
    add_text(slide, cx + Inches(0.28), cy + Inches(0.22), Inches(6.8), Inches(0.30), "QUARTERLY TELEMETRY // RIGHT-CLICK CHART TO EDIT DATA", font_name=FONT_MONO, size=9.5, color=C_EMERALD, bold=True)

    chart_data = CategoryChartData()
    chart_data.categories = ["Q1 2026", "Q2 2026", "Q3 2026", "Q4 2026"]
    chart_data.add_series("Attacks Neutralized (Ethical AI)", (340, 495, 670, 860))
    chart_data.add_series("Uncontained Breaches", (68, 42, 19, 6))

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
    plot.series[0].format.fill.fore_color.rgb = C_EMERALD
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

    # Explicit transparent XML for dark-mode fidelity in Office & Slides
    chart._chartSpace.append(parse_xml(f'<c:spPr {nsdecls("c", "a")}><a:noFill/><a:ln><a:noFill/></a:ln></c:spPr>'))
    chart._chartSpace.chart.plotArea.append(parse_xml(f'<c:spPr {nsdecls("c", "a")}><a:noFill/><a:ln><a:noFill/></a:ln></c:spPr>'))

    # Right 3 tactical readout cards
    rx, rw = Inches(8.68), Inches(4.05)
    cards = [
        ("+153%", "AUTO-CONTAINMENT SURGE", "SOAR playbooks and ethical red-team tuning doubled automated threat blocks.", C_EMERALD),
        ("-91%", "BREACH DROP RATE", "Critical intrusion escalations fell from 68 down to 6 across four quarters.", C_CRIMSON),
        ("100%", "NATIVE EDITABLE EXCEL", "Swap in your own SOC metrics, vulnerability counts, or audit KPIs directly.", C_CYAN),
    ]
    for i, (num, title, desc, col) in enumerate(cards):
        y = Inches(1.62 + i * 1.77)
        add_chamfer_card(slide, rx, y, rw, Inches(1.58), accent=col, fill=C_SURFACE, border=C_BORDER, left_bar=True, top_bar=False, chamfer=0.12)
        add_text(slide, rx + Inches(0.24), y + Inches(0.12), Inches(1.35), Inches(0.55), num, font_name=FONT_DISPLAY, size=36, color=col, bold=True, tracking=80)
        add_text(slide, rx + Inches(1.55), y + Inches(0.20), Inches(2.32), Inches(0.45), title, font_name=FONT_MONO, size=9.5, color=C_WHITE, bold=True)
        add_text(slide, rx + Inches(0.24), y + Inches(0.76), rw - Inches(0.40), Inches(0.72), desc, font_name=FONT_BODY, size=11.5, color=C_TEXT, line_spacing=1.25)


def slide_09_pentest_pipeline(prs, blank, vis):
    """5-STAGE ETHICAL HACKING & PENETRATION TESTING TERMINAL PIPELINE."""
    slide = prs.slides.add_slide(blank)
    set_bg(slide, vis["emerald_grid"])
    add_tactical_chrome(slide, "pentest@kali:~$ ./run_lifecycle --scope=full", "Ethical Hacking 5-Stage Lifecycle", 9, accent=C_CYAN, status_text="METHODOLOGY V5")

    stages = [
        ("01", "RECON", "OSINT & footprinting target domains, DNS, and cloud edges.", "nmap / amass", C_CYAN),
        ("02", "SCAN", "Service enumeration, port mapping, and CVE fingerprinting.", "nuclei / nessus", C_VIOLET),
        ("03", "EXPLOIT", "Controlled PoC validation to verify real-world exploitability.", "metasploit", C_CRIMSON),
        ("04", "REPORT", "Executive risk scoring, attack paths, and clear fix blueprints.", "cvss v4.0", C_AMBER),
        ("05", "HARDEN", "Zero-trust patching, regression re-tests, and SIEM rule locks.", "ci/cd gate", C_EMERALD),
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
        # Tool command pill at bottom
        add_shape(slide, x + Inches(0.16), y + Inches(2.94), bw - Inches(0.32), Inches(0.38), fill_color=C_SURFACE_DK, line_color=col, line_pt=0.8)
        add_text(slide, x + Inches(0.16), y + Inches(2.94), bw - Inches(0.32), Inches(0.38), f"$ {tool}", font_name=FONT_MONO, size=9, color=col, bold=True, align=PP_ALIGN.CENTER, valign=MSO_ANCHOR.MIDDLE)

        if i < len(stages) - 1:
            add_shape(slide, x + bw + Inches(0.04), y + bh / 2 - Inches(0.16), Inches(0.18), Inches(0.32), fill_color=col, shape_type=MSO_SHAPE.CHEVRON)

    # Bottom Live Terminal Execution Console Strip
    ty = Inches(5.74)
    add_chamfer_card(slide, Inches(0.60), ty, Inches(12.13), Inches(0.98), accent=C_EMERALD, fill=C_SURFACE_DK, border=C_EMERALD, left_bar=True, top_bar=False, chamfer=0.14)
    add_text(slide, Inches(0.86), ty + Inches(0.12), Inches(11.6), Inches(0.28), "TERMINAL // CONTINUOUS PURPLE-TEAM AUTOMATION", font_name=FONT_MONO, size=9.5, color=C_EMERALD, bold=True)
    add_text(
        slide,
        Inches(0.86),
        ty + Inches(0.46),
        Inches(11.6),
        Inches(0.38),
        "root@whitehat:~# ./audit --surface=cloud,api,iam  &&  ./verify-zero-trust --strict  =>  [ STATUS: 0 CRITICAL CVES ]",
        font_name=FONT_MONO,
        size=10.5,
        color=C_WHITE,
    )


def slide_10_bento_visual_cards(prs, blank, vis):
    """3-COLUMN VISUAL CYBER BENTO DECK WITH REAL ARTWORK THUMBNAIL HEADERS."""
    slide = prs.slides.add_slide(blank)
    set_bg(slide, vis["ops_grid"])
    add_tactical_chrome(slide, "root@arsenal:~$ ./inspect --pillars=all", "Cyber Operations Visual Arsenal", 10, accent=C_CYAN, status_text="3 ACTIVE UNITS")

    cards = [
        (
            vis["thumb_hacker"],
            "UNIT_01 // RED TEAM",
            "ADVERSARY SIMULATION",
            C_CYAN,
            [
                "Stealth intrusion emulation & covert ops",
                "Social engineering & physical breach drills",
                "Custom exploit chain stress-testing",
            ],
        ),
        (
            vis["thumb_theft"],
            "UNIT_02 // ANTI-THEFT",
            "DATA & VAULT PROTECTION",
            C_CRIMSON,
            [
                "Real-time DLP blocking covert exfiltration",
                "Hardware HSM vault & token encryption",
                "Instant ransomware canary kill-switches",
            ],
        ),
        (
            vis["thumb_ethical"],
            "UNIT_03 // WHITE-HAT",
            "AUTONOMOUS SHIELD SOC",
            C_EMERALD,
            [
                "24/7 AI-augmented threat hunting desk",
                "Zero-trust workload micro-segmentation",
                "Continuous ethical bug-bounty hardening",
            ],
        ),
    ]

    cw = Inches(3.84)
    gap = Inches(0.305)
    sx = Inches(0.60)
    y = Inches(1.62)
    ch = Inches(5.12)

    for i, (thumb_path, tag, heading, col, bullets) in enumerate(cards):
        x = sx + i * (cw + gap)
        add_chamfer_card(slide, x, y, cw, ch, accent=col, fill=C_SURFACE, border=C_BORDER, top_bar=True, chamfer=0.05)

        # Embedded cinematic thumbnail header
        img_pad = Inches(0.14)
        img_w = cw - img_pad * 2
        img_h = Inches(1.98)
        slide.shapes.add_picture(thumb_path, x + img_pad, y + Inches(0.16), width=img_w, height=img_h)
        # Subtle neon frame around thumbnail
        add_shape(slide, x + img_pad, y + Inches(0.16), img_w, img_h, fill_color=None, line_color=col, line_pt=1.0)

        # Tag overlaid at bottom-left of image
        add_shape(slide, x + Inches(0.24), y + Inches(1.76), Inches(2.25), Inches(0.30), fill_color=C_SURFACE_DK, line_color=col, line_pt=0.9)
        add_text(slide, x + Inches(0.24), y + Inches(1.76), Inches(2.25), Inches(0.30), tag, font_name=FONT_MONO, size=8.5, color=col, bold=True, align=PP_ALIGN.CENTER, valign=MSO_ANCHOR.MIDDLE)

        # Heading & terminal bullets
        add_text(slide, x + Inches(0.22), y + Inches(2.30), cw - Inches(0.44), Inches(0.44), heading, font_name=FONT_DISPLAY, size=24, color=C_WHITE, bold=True, tracking=110)
        add_shape(slide, x + Inches(0.22), y + Inches(2.80), cw - Inches(0.44), Inches(0.018), fill_color=C_BORDER)
        add_terminal_bullets(slide, x + Inches(0.22), y + Inches(2.96), cw - Inches(0.44), Inches(1.95), bullets, size=12, prompt_color=col, space_after=10)


def slide_11_manifesto_quote(prs, blank, vis):
    """GLITCH CYBER MANIFESTO / SPOTLIGHT QUOTE SLIDE."""
    slide = prs.slides.add_slide(blank)
    set_bg(slide, vis["quote"])

    fx, fy, fw, fh = Inches(1.15), Inches(1.25), Inches(11.03), Inches(4.95)
    add_chamfer_card(slide, fx, fy, fw, fh, accent=C_CYAN, fill=C_SURFACE_DK, border=C_BORDER, top_bar=False, chamfer=0.06)
    add_hud_brackets(slide, fx, fy, fw, fh, color=C_CYAN, arm=Inches(0.38), thick=Inches(0.042))

    add_text(slide, fx, fy + Inches(0.36), fw, Inches(0.32), "// WHITE-HAT MANIFESTO :: 0x01", font_name=FONT_MONO, size=10.5, color=C_EMERALD, bold=True, align=PP_ALIGN.CENTER)

    # Glitch quote mark
    add_glitch_headline(slide, fx + Inches(0.65), fy + Inches(0.58), Inches(1.1), Inches(1.1), "\"", size=72, glitch_a=C_CYAN, glitch_b=C_CRIMSON, tracking=0)

    # Bold high-impact statement
    add_text(
        slide,
        fx + Inches(1.05),
        fy + Inches(1.24),
        fw - Inches(2.10),
        Inches(2.15),
        "TO DEFEAT A SHADOW ADVERSARY, YOU MUST THINK LIKE A HACKER AND ARCHITECT LIKE A GUARDIAN.",
        font_name=FONT_DISPLAY,
        size=40,
        color=C_WHITE,
        bold=True,
        align=PP_ALIGN.CENTER,
        line_spacing=1.18,
        tracking=120,
    )

    add_shape(slide, SLIDE_W / 2 - Inches(1.40), fy + Inches(3.60), Inches(1.90), Inches(0.045), fill_color=C_EMERALD)
    add_shape(slide, SLIDE_W / 2 + Inches(0.60), fy + Inches(3.60), Inches(0.80), Inches(0.045), fill_color=C_CRIMSON)

    add_text(slide, fx, fy + Inches(3.86), fw, Inches(0.34), "CHIEF ETHICAL HACKER // CYBER OPERATIONS", font_name=FONT_MONO, size=11, color=C_CYAN, bold=True, align=PP_ALIGN.CENTER)
    add_text(slide, fx, fy + Inches(4.24), fw, Inches(0.30), "[ Edit with your keynote takeaway or leadership quote ]", font_name=FONT_BODY, size=11.5, color=C_MUTED, align=PP_ALIGN.CENTER)

    add_text(slide, Inches(10.3), Inches(7.02), Inches(2.43), Inches(0.28), "[11 / 12]", font_name=FONT_MONO, size=9.5, color=C_CYAN, bold=True, align=PP_ALIGN.RIGHT)


def slide_12_closing_portal(prs, blank, vis):
    """FULL-BLEED NEON MATRIX CORRIDOR CLOSING & Q&A SLIDE."""
    slide = prs.slides.add_slide(blank)
    set_bg(slide, vis["closing"])
    add_hud_brackets(slide, Inches(0.42), Inches(0.38), Inches(12.49), Inches(6.74), color=C_EMERALD, arm=Inches(0.36), thick=Inches(0.04))

    # Top status badge
    add_shape(slide, SLIDE_W / 2 - Inches(2.05), Inches(1.08), Inches(4.10), Inches(0.38), fill_color=C_SURFACE_DK, line_color=C_EMERALD, line_pt=1.0, shape_type=MSO_SHAPE.SNIP_1_RECTANGLE, chamfer=0.22)
    add_text(slide, SLIDE_W / 2 - Inches(2.05), Inches(1.08), Inches(4.10), Inches(0.38), "TRANSMISSION COMPLETE // Q&A OPEN", font_name=FONT_MONO, size=9.5, color=C_EMERALD, bold=True, align=PP_ALIGN.CENTER, valign=MSO_ANCHOR.MIDDLE)

    # Massive RGB Glitch Closing Headline
    add_glitch_headline(
        slide,
        Inches(0.8),
        Inches(1.78),
        Inches(11.73),
        Inches(1.30),
        "CONNECTION SECURED",
        size=74,
        align=PP_ALIGN.CENTER,
        glitch_a=C_CYAN,
        glitch_b=C_CRIMSON,
        tracking=220,
    )

    add_shape(slide, SLIDE_W / 2 - Inches(1.85), Inches(3.22), Inches(2.40), Inches(0.055), fill_color=C_EMERALD)
    add_shape(slide, SLIDE_W / 2 + Inches(0.65), Inches(3.22), Inches(0.80), Inches(0.055), fill_color=C_CYAN)
    add_shape(slide, SLIDE_W / 2 + Inches(1.55), Inches(3.22), Inches(0.30), Inches(0.055), fill_color=C_CRIMSON)

    add_text(
        slide,
        Inches(1.8),
        Inches(3.48),
        Inches(9.73),
        Inches(0.60),
        "Thank you for attending. Ready for live penetration demo, architecture Q&A, or red-team briefing.",
        font_name=FONT_BODY,
        size=16,
        color=C_TEXT,
        align=PP_ALIGN.CENTER,
    )

    # 3 Chamfered Contact Terminal Cards
    contacts = [
        ("ENCRYPTED MAIL", "secops@yourdomain.io", C_CYAN),
        ("CYBER PORTAL", "https://cyber-ops.io", C_EMERALD),
        ("HANDLE // PGP", "@whitehat_ops", C_VIOLET),
    ]
    cw, gap = Inches(3.58), Inches(0.32)
    sx = (SLIDE_W - (3 * cw + 2 * gap)) / 2
    cy = Inches(4.54)
    for i, (label, val, col) in enumerate(contacts):
        x = sx + i * (cw + gap)
        add_chamfer_card(slide, x, cy, cw, Inches(1.38), accent=col, fill=C_SURFACE_DK, border=col, top_bar=True, chamfer=0.11)
        add_text(slide, x + Inches(0.20), cy + Inches(0.28), cw - Inches(0.40), Inches(0.28), f"// {label}", font_name=FONT_MONO, size=9.5, color=col, bold=True, align=PP_ALIGN.CENTER)
        add_text(slide, x + Inches(0.20), cy + Inches(0.68), cw - Inches(0.40), Inches(0.42), val, font_name=FONT_BODY, size=15, color=C_WHITE, bold=True, align=PP_ALIGN.CENTER)

    add_text(slide, Inches(1.0), Inches(6.52), Inches(11.33), Inches(0.30), "CYBER://BLACKOUT ULTRA-PRO  |  16:9 DARK MODE  |  AGENCY FB + OCR A EXTENDED + BAHNSCHRIFT", font_name=FONT_MONO, size=8.5, color=C_MUTED, align=PP_ALIGN.CENTER)


def main():
    print("Compositing dark-mode cinematic cyber visuals...")
    vis = prepare_all_visuals()

    print("Assembling 12-slide CYBER://BLACKOUT Ultra-Pro PPTX...")
    prs = Presentation()
    prs.slide_width = SLIDE_W
    prs.slide_height = SLIDE_H
    blank = prs.slide_layouts[6]

    slide_01_cover(prs, blank, vis)
    slide_02_mission_index(prs, blank, vis)
    slide_03_cyber_theft(prs, blank, vis)
    slide_04_zeroday_breach(prs, blank, vis)
    slide_05_ethical_hacking(prs, blank, vis)
    slide_06_global_threat_globe(prs, blank, vis)
    slide_07_duel_blackhat_vs_whitehat(prs, blank, vis)
    slide_08_native_dark_chart(prs, blank, vis)
    slide_09_pentest_pipeline(prs, blank, vis)
    slide_10_bento_visual_cards(prs, blank, vis)
    slide_11_manifesto_quote(prs, blank, vis)
    slide_12_closing_portal(prs, blank, vis)

    prs.save(str(OUTPUT_ULTRA))
    print(f"Saved Ultra-Pro template to: {OUTPUT_ULTRA}")
    try:
        shutil.copy2(OUTPUT_ULTRA, OUTPUT_MAIN)
        print(f"Also updated main template:  {OUTPUT_MAIN}")
    except PermissionError:
        print(f"Note: {OUTPUT_MAIN.name} is currently open in PowerPoint; new deck saved to {OUTPUT_ULTRA.name}")


if __name__ == "__main__":
    main()

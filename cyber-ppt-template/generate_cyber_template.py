"""
Cyber-Themed PowerPoint Template Generator (16:9 Widescreen)
Creates a 12-slide, fully editable cyber/cybersecurity PPTX template with
custom high-DPI dark cyber background graphics and crisp native vector layouts.
"""

import math
import os
from pathlib import Path
from PIL import Image, ImageDraw, ImageFilter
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
ASSETS_DIR = BASE_DIR / "assets"
ASSETS_DIR.mkdir(parents=True, exist_ok=True)
OUTPUT_PPTX = BASE_DIR / "cyber-theme-template.pptx"

# Canvas dimensions (16:9 widescreen)
SLIDE_W = Inches(13.333)
SLIDE_H = Inches(7.5)

# Color Palette
C_BG_DEEP     = RGBColor(0x05, 0x09, 0x14)
C_PANEL       = RGBColor(0x0C, 0x15, 0x2A)
C_PANEL_DARK  = RGBColor(0x08, 0x10, 0x21)
C_PANEL_ALT   = RGBColor(0x11, 0x1E, 0x3A)
C_BORDER_DIM  = RGBColor(0x1E, 0x36, 0x5C)
C_BORDER_SUB  = RGBColor(0x15, 0x28, 0x47)

C_CYAN        = RGBColor(0x00, 0xF0, 0xFF)
C_CYAN_DARK   = RGBColor(0x08, 0x4E, 0x6B)
C_MAGENTA     = RGBColor(0xFF, 0x2A, 0x85)
C_MAGENTA_DK  = RGBColor(0x5A, 0x12, 0x38)
C_VIOLET      = RGBColor(0xA8, 0x55, 0xF7)
C_GREEN       = RGBColor(0x00, 0xFF, 0x9C)
C_GREEN_DK    = RGBColor(0x08, 0x4D, 0x38)
C_AMBER       = RGBColor(0xFF, 0xB8, 0x00)

C_WHITE       = RGBColor(0xF8, 0xFA, 0xFC)
C_TEXT        = RGBColor(0xCB, 0xD5, 0xE1)
C_MUTED       = RGBColor(0x7C, 0x90, 0xAD)

FONT_HEAD = "Segoe UI"
FONT_BODY = "Segoe UI"
FONT_MONO = "Consolas"


# ---------------------------------------------------------------------------
# Background Image Generators (1920x1080 high-DPI dark cyber surfaces)
# ---------------------------------------------------------------------------

def _make_base_gradient(w: int, h: int, top_rgb, bot_rgb) -> Image.Image:
    img = Image.new("RGBA", (w, h))
    px = img.load()
    for y in range(h):
        t = y / (h - 1)
        r = int(top_rgb[0] + (bot_rgb[0] - top_rgb[0]) * t)
        g = int(top_rgb[1] + (bot_rgb[1] - top_rgb[1]) * t)
        b = int(top_rgb[2] + (bot_rgb[2] - top_rgb[2]) * t)
        for x in range(w):
            px[x, y] = (r, g, b, 255)
    return img


def _add_radial_glow(base: Image.Image, cx: int, cy: int, radius: int, color, max_alpha: int):
    glow = Image.new("RGBA", base.size, (0, 0, 0, 0))
    draw = ImageDraw.Draw(glow)
    steps = 18
    for i in range(steps, 0, -1):
        frac = i / steps
        r = int(radius * frac)
        alpha = int(max_alpha * ((1 - frac) ** 1.7 + 0.08) / 1.08)
        alpha = max(0, min(max_alpha, alpha))
        draw.ellipse(
            [cx - r, cy - r, cx + r, cy + r],
            fill=(color[0], color[1], color[2], alpha),
        )
    glow = glow.filter(ImageFilter.GaussianBlur(radius=radius // 4))
    return Image.alpha_composite(base, glow)


def _draw_dot_grid(img: Image.Image, spacing: int = 44, alpha: int = 26):
    overlay = Image.new("RGBA", img.size, (0, 0, 0, 0))
    draw = ImageDraw.Draw(overlay)
    w, h = img.size
    for y in range(spacing // 2, h, spacing):
        for x in range(spacing // 2, w, spacing):
            draw.ellipse([x - 1, y - 1, x + 1, y + 1], fill=(0, 240, 255, alpha))
    return Image.alpha_composite(img, overlay)


def _draw_cyber_grid_lines(img: Image.Image, spacing: int = 88, alpha: int = 16):
    overlay = Image.new("RGBA", img.size, (0, 0, 0, 0))
    draw = ImageDraw.Draw(overlay)
    w, h = img.size
    for x in range(0, w, spacing):
        draw.line([(x, 0), (x, h)], fill=(0, 240, 255, alpha), width=1)
    for y in range(0, h, spacing):
        draw.line([(0, y), (w, y)], fill=(0, 240, 255, alpha), width=1)
    return Image.alpha_composite(img, overlay)


def _draw_circuit_traces(img: Image.Image, alpha: int = 55):
    overlay = Image.new("RGBA", img.size, (0, 0, 0, 0))
    draw = ImageDraw.Draw(overlay)
    w, h = img.size
    traces = [
        # Top-right subtle circuit paths
        [(w - 420, 0), (w - 420, 72), (w - 340, 152), (w - 140, 152), (w - 90, 202), (w, 202)],
        [(w - 280, 0), (w - 280, 56), (w - 210, 126), (w, 126)],
        [(w - 520, 0), (w - 520, 42), (w - 470, 92), (w - 390, 92)],
        # Bottom-left subtle circuit paths
        [(0, h - 180), (120, h - 180), (185, h - 115), (360, h - 115), (410, h - 65), (410, h)],
        [(0, h - 110), (95, h - 110), (140, h - 65), (260, h - 65)],
    ]
    for pts in traces:
        draw.line(pts, fill=(0, 240, 255, alpha), width=2)
        for px, py in pts[1:-1]:
            draw.ellipse([px - 4, py - 4, px + 4, py + 4], fill=(0, 240, 255, min(255, alpha + 45)))
    return Image.alpha_composite(img, overlay)


def _draw_scanlines(img: Image.Image, step: int = 6, alpha: int = 10):
    overlay = Image.new("RGBA", img.size, (0, 0, 0, 0))
    draw = ImageDraw.Draw(overlay)
    w, h = img.size
    for y in range(0, h, step):
        draw.line([(0, y), (w, y)], fill=(0, 0, 0, alpha), width=1)
    return Image.alpha_composite(img, overlay)


def generate_backgrounds():
    w, h = 1920, 1080

    # 1. Hero background (Cover, Section Divider, Closing)
    hero = _make_base_gradient(w, h, (5, 9, 20), (8, 16, 36))
    hero = _add_radial_glow(hero, int(w * 0.80), int(h * 0.28), 540, (0, 240, 255), 52)
    hero = _add_radial_glow(hero, int(w * 0.16), int(h * 0.82), 480, (168, 85, 247), 44)
    hero = _add_radial_glow(hero, int(w * 0.72), int(h * 0.78), 360, (255, 42, 133), 26)
    hero = _draw_cyber_grid_lines(hero, spacing=96, alpha=16)
    hero = _draw_dot_grid(hero, spacing=48, alpha=26)
    hero = _draw_circuit_traces(hero, alpha=60)
    hero = _draw_scanlines(hero, step=6, alpha=12)
    hero_path = ASSETS_DIR / "bg_hero.png"
    hero.convert("RGB").save(hero_path, "PNG", optimize=True)

    # 2. Content background (clean, high-contrast dark canvas)
    content = _make_base_gradient(w, h, (5, 9, 20), (7, 13, 28))
    content = _add_radial_glow(content, int(w * 0.88), int(h * 0.08), 440, (0, 240, 255), 32)
    content = _add_radial_glow(content, int(w * 0.08), int(h * 0.94), 380, (168, 85, 247), 24)
    content = _draw_dot_grid(content, spacing=48, alpha=18)
    content = _draw_circuit_traces(content, alpha=28)
    content_path = ASSETS_DIR / "bg_content.png"
    content.convert("RGB").save(content_path, "PNG", optimize=True)

    # 3. Quote / Spotlight background
    quote = _make_base_gradient(w, h, (5, 9, 20), (8, 14, 30))
    quote = _add_radial_glow(quote, w // 2, h // 2, 560, (0, 240, 255), 38)
    quote = _add_radial_glow(quote, int(w * 0.25), int(h * 0.3), 360, (255, 42, 133), 22)
    quote = _draw_dot_grid(quote, spacing=48, alpha=20)
    # Subtle concentric cyber rings in center
    ring_layer = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    rd = ImageDraw.Draw(ring_layer)
    for r, a in [(320, 24), (440, 16), (560, 10)]:
        rd.ellipse([w // 2 - r, h // 2 - r, w // 2 + r, h // 2 + r], outline=(0, 240, 255, a), width=2)
    quote = Image.alpha_composite(quote, ring_layer)
    quote_path = ASSETS_DIR / "bg_quote.png"
    quote.convert("RGB").save(quote_path, "PNG", optimize=True)

    # 4. Cover Right-Side Cyber Emblem (crisp glowing HUD ring graphic, transparent PNG)
    ew, eh = 760, 760
    emb = Image.new("RGBA", (ew, eh), (0, 0, 0, 0))
    cx, cy = ew // 2, eh // 2
    emb = _add_radial_glow(emb, cx, cy, 290, (0, 240, 255), 55)
    emb = _add_radial_glow(emb, cx + 60, cy - 40, 180, (168, 85, 247), 40)
    ed = ImageDraw.Draw(emb)

    # Concentric HUD rings & arcs
    ed.ellipse([cx - 300, cy - 300, cx + 300, cy + 300], outline=(0, 240, 255, 65), width=2)
    ed.ellipse([cx - 250, cy - 250, cx + 250, cy + 250], outline=(0, 240, 255, 130), width=3)
    ed.arc([cx - 280, cy - 280, cx + 280, cy + 280], start=210, end=330, fill=(0, 240, 255, 230), width=7)
    ed.arc([cx - 280, cy - 280, cx + 280, cy + 280], start=35, end=145, fill=(255, 42, 133, 210), width=6)
    ed.ellipse([cx - 190, cy - 190, cx + 190, cy + 190], outline=(168, 85, 247, 130), width=2)

    # Tick marks around outer ring
    for deg in range(0, 360, 10):
        rad = math.radians(deg)
        r1 = 232 if deg % 30 == 0 else 240
        r2 = 250
        x1, y1 = cx + r1 * math.cos(rad), cy + r1 * math.sin(rad)
        x2, y2 = cx + r2 * math.cos(rad), cy + r2 * math.sin(rad)
        col = (0, 240, 255, 210) if deg % 30 == 0 else (0, 240, 255, 85)
        ed.line([(x1, y1), (x2, y2)], fill=col, width=3 if deg % 30 == 0 else 1)

    # Central hexagon wireframe
    hex_pts = []
    hex_inner = []
    for k in range(6):
        ang = math.radians(k * 60 - 30)
        hex_pts.append((cx + 125 * math.cos(ang), cy + 125 * math.sin(ang)))
        hex_inner.append((cx + 85 * math.cos(ang), cy + 85 * math.sin(ang)))
    ed.polygon(hex_pts, fill=(10, 22, 46, 195), outline=(0, 240, 255, 235))
    ed.line(hex_pts + [hex_pts[0]], fill=(0, 240, 255, 240), width=4)
    ed.line(hex_inner + [hex_inner[0]], fill=(0, 255, 156, 180), width=2)
    for p1, p2 in zip(hex_pts, hex_inner):
        ed.line([p1, p2], fill=(0, 240, 255, 110), width=2)
    # Center glowing core node
    ed.ellipse([cx - 22, cy - 22, cx + 22, cy + 22], fill=(0, 240, 255, 230))
    ed.ellipse([cx - 10, cy - 10, cx + 10, cy + 10], fill=(248, 250, 252, 255))

    emblem_path = ASSETS_DIR / "cyber_emblem.png"
    emb.save(emblem_path, "PNG")

    return {
        "hero": str(hero_path),
        "content": str(content_path),
        "quote": str(quote_path),
        "emblem": str(emblem_path),
    }


# ---------------------------------------------------------------------------
# PPTX Shape & Typography Helpers
# ---------------------------------------------------------------------------

def set_slide_bg(slide, image_path: str):
    """Add full-bleed background picture to the back of the slide."""
    pic = slide.shapes.add_picture(image_path, 0, 0, width=SLIDE_W, height=SLIDE_H)
    # Ensure it is the lowest z-order element
    spTree = slide.shapes._spTree
    spTree.remove(pic._element)
    spTree.insert(2, pic._element)


def add_rect(
    slide,
    left,
    top,
    width,
    height,
    fill_color=None,
    line_color=None,
    line_width_pt: float = 1.0,
    shape_type=MSO_SHAPE.RECTANGLE,
):
    shape = slide.shapes.add_shape(shape_type, left, top, width, height)
    shape.shadow.inherit = False
    if fill_color is not None:
        shape.fill.solid()
        shape.fill.fore_color.rgb = fill_color
    else:
        shape.fill.background()

    if line_color is not None:
        shape.line.color.rgb = line_color
        shape.line.width = Pt(line_width_pt)
    else:
        shape.line.fill.background()
    return shape


def add_textbox(
    slide,
    left,
    top,
    width,
    height,
    text: str,
    font_name: str = FONT_BODY,
    font_size: float = 14,
    color: RGBColor = C_TEXT,
    bold: bool = False,
    align=PP_ALIGN.LEFT,
    valign=MSO_ANCHOR.TOP,
    line_spacing: float = 1.2,
):
    tb = slide.shapes.add_textbox(left, top, width, height)
    tf = tb.text_frame
    tf.word_wrap = True
    tf.vertical_anchor = valign
    tf.margin_left = Inches(0.02)
    tf.margin_right = Inches(0.02)
    tf.margin_top = Inches(0.02)
    tf.margin_bottom = Inches(0.02)
    p = tf.paragraphs[0]
    p.alignment = align
    p.line_spacing = line_spacing
    run = p.add_run()
    run.text = text
    run.font.name = font_name
    run.font.size = Pt(font_size)
    run.font.bold = bold
    run.font.color.rgb = color
    return tb


def add_bullets(
    slide,
    left,
    top,
    width,
    height,
    items,
    font_size: float = 13.5,
    color: RGBColor = C_TEXT,
    bullet_color: RGBColor = C_CYAN,
    space_after_pt: float = 8,
    line_spacing: float = 1.25,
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
        p.space_after = Pt(space_after_pt)
        p.line_spacing = line_spacing
        r_b = p.add_run()
        r_b.text = ">  "
        r_b.font.name = FONT_MONO
        r_b.font.size = Pt(font_size)
        r_b.font.bold = True
        r_b.font.color.rgb = bullet_color

        r_t = p.add_run()
        r_t.text = item
        r_t.font.name = FONT_BODY
        r_t.font.size = Pt(font_size)
        r_t.font.color.rgb = color
    return tb


def add_corner_brackets(slide, left, top, width, height, color=C_CYAN, arm=Inches(0.22), thick=Inches(0.035)):
    """Draw 4 crisp HUD L-brackets around a rectangular region."""
    # Top-left
    add_rect(slide, left, top, arm, thick, fill_color=color)
    add_rect(slide, left, top, thick, arm, fill_color=color)
    # Top-right
    add_rect(slide, left + width - arm, top, arm, thick, fill_color=color)
    add_rect(slide, left + width - thick, top, thick, arm, fill_color=color)
    # Bottom-left
    add_rect(slide, left, top + height - thick, arm, thick, fill_color=color)
    add_rect(slide, left, top + height - arm, thick, arm, fill_color=color)
    # Bottom-right
    add_rect(slide, left + width - arm, top + height - thick, arm, thick, fill_color=color)
    add_rect(slide, left + width - thick, top + height - arm, thick, arm, fill_color=color)


def add_cyber_card(
    slide,
    left,
    top,
    width,
    height,
    accent_color=C_CYAN,
    fill_color=C_PANEL,
    border_color=C_BORDER_DIM,
    top_bar: bool = True,
    left_bar: bool = False,
):
    card = add_rect(
        slide,
        left,
        top,
        width,
        height,
        fill_color=fill_color,
        line_color=border_color,
        line_width_pt=1.0,
    )
    if top_bar and accent_color is not None:
        add_rect(slide, left, top, width, Inches(0.055), fill_color=accent_color)
    if left_bar and accent_color is not None:
        add_rect(slide, left, top, Inches(0.065), height, fill_color=accent_color)
    return card


def add_slide_chrome(slide, section_tag: str, title: str, slide_num: int, total_slides: int = 12, status_tag: str = "SYS.ONLINE"):
    """Consistent cyber header & footer across content slides."""
    # Top accent hairline
    add_rect(slide, Inches(0.65), Inches(0.40), Inches(0.28), Inches(0.045), fill_color=C_CYAN)
    add_textbox(
        slide,
        Inches(1.02),
        Inches(0.30),
        Inches(5.5),
        Inches(0.28),
        section_tag,
        font_name=FONT_MONO,
        font_size=10.5,
        color=C_CYAN,
        bold=True,
    )

    # Top-right status pill
    pill_w, pill_h = Inches(1.65), Inches(0.30)
    pill_x = SLIDE_W - Inches(0.65) - pill_w
    add_rect(
        slide,
        pill_x,
        Inches(0.34),
        pill_w,
        pill_h,
        fill_color=C_PANEL_DARK,
        line_color=C_BORDER_DIM,
        line_width_pt=0.9,
        shape_type=MSO_SHAPE.ROUNDED_RECTANGLE,
    )
    add_textbox(
        slide,
        pill_x,
        Inches(0.34),
        pill_w,
        pill_h,
        f"●  {status_tag}",
        font_name=FONT_MONO,
        font_size=9.5,
        color=C_GREEN,
        bold=True,
        align=PP_ALIGN.CENTER,
        valign=MSO_ANCHOR.MIDDLE,
    )

    # Main Slide Title
    add_textbox(
        slide,
        Inches(0.65),
        Inches(0.64),
        Inches(10.5),
        Inches(0.58),
        title,
        font_name=FONT_HEAD,
        font_size=28,
        color=C_WHITE,
        bold=True,
    )

    # Title divider line with glowing accent segment
    add_rect(slide, Inches(0.65), Inches(1.26), Inches(12.03), Inches(0.015), fill_color=C_BORDER_SUB)
    add_rect(slide, Inches(0.65), Inches(1.25), Inches(1.60), Inches(0.035), fill_color=C_CYAN)

    # Footer hairline & metadata
    add_rect(slide, Inches(0.65), Inches(7.00), Inches(12.03), Inches(0.012), fill_color=C_BORDER_SUB)
    add_textbox(
        slide,
        Inches(0.65),
        Inches(7.07),
        Inches(5.0),
        Inches(0.28),
        "CYBER_THEME // PRESENTATION TEMPLATE",
        font_name=FONT_MONO,
        font_size=9,
        color=C_MUTED,
    )
    add_textbox(
        slide,
        Inches(5.2),
        Inches(7.07),
        Inches(3.0),
        Inches(0.28),
        "[ YOUR ORGANIZATION ]",
        font_name=FONT_MONO,
        font_size=9,
        color=C_MUTED,
        align=PP_ALIGN.CENTER,
    )
    add_textbox(
        slide,
        Inches(10.4),
        Inches(7.07),
        Inches(2.28),
        Inches(0.28),
        f"SLIDE {slide_num:02d} / {total_slides:02d}",
        font_name=FONT_MONO,
        font_size=9.5,
        color=C_CYAN,
        bold=True,
        align=PP_ALIGN.RIGHT,
    )


# ---------------------------------------------------------------------------
# Slide Builders (12 Reusable Layouts)
# ---------------------------------------------------------------------------

def build_slide_01_cover(prs, blank_layout, bgs):
    slide = prs.slides.add_slide(blank_layout)
    set_slide_bg(slide, bgs["hero"])

    # Outer subtle HUD frame corners
    add_corner_brackets(slide, Inches(0.45), Inches(0.40), Inches(12.43), Inches(6.70), color=C_CYAN, arm=Inches(0.32), thick=Inches(0.035))

    # Top metadata badge
    add_rect(
        slide,
        Inches(0.90),
        Inches(0.95),
        Inches(3.05),
        Inches(0.36),
        fill_color=C_PANEL_DARK,
        line_color=C_CYAN,
        line_width_pt=1.0,
    )
    add_textbox(
        slide,
        Inches(0.90),
        Inches(0.95),
        Inches(3.05),
        Inches(0.36),
        "[ SYS.INIT // CYBER DECK 2026 ]",
        font_name=FONT_MONO,
        font_size=10.5,
        color=C_CYAN,
        bold=True,
        align=PP_ALIGN.CENTER,
        valign=MSO_ANCHOR.MIDDLE,
    )

    # Hero Title
    add_textbox(
        slide,
        Inches(0.90),
        Inches(1.62),
        Inches(7.35),
        Inches(1.90),
        "CYBERSECURITY\nPRESENTATION",
        font_name=FONT_HEAD,
        font_size=50,
        color=C_WHITE,
        bold=True,
        line_spacing=1.06,
    )

    # Dual neon accent bars
    add_rect(slide, Inches(0.90), Inches(3.66), Inches(1.85), Inches(0.065), fill_color=C_CYAN)
    add_rect(slide, Inches(2.85), Inches(3.66), Inches(0.75), Inches(0.065), fill_color=C_MAGENTA)

    # Subtitle
    add_textbox(
        slide,
        Inches(0.90),
        Inches(3.96),
        Inches(6.90),
        Inches(1.05),
        "Next-Generation Defense Architecture, Threat Intelligence,\nand Digital Infrastructure Strategy",
        font_name=FONT_BODY,
        font_size=18,
        color=C_TEXT,
        line_spacing=1.35,
    )

    # Bottom metadata panel
    add_cyber_card(slide, Inches(0.90), Inches(5.45), Inches(7.10), Inches(1.12), accent_color=C_CYAN, top_bar=False, left_bar=True)
    meta_cols = [
        ("PRESENTER", "Your Name / Title"),
        ("ORGANIZATION", "Cyber Operations Division"),
        ("DATE", "December 2026"),
    ]
    for i, (label, val) in enumerate(meta_cols):
        x = Inches(1.18 + i * 2.28)
        add_textbox(slide, x, Inches(5.63), Inches(2.15), Inches(0.24), label, font_name=FONT_MONO, font_size=9.5, color=C_CYAN, bold=True)
        add_textbox(slide, x, Inches(5.90), Inches(2.15), Inches(0.45), val, font_name=FONT_BODY, font_size=13.5, color=C_WHITE, bold=True)

    # Right-side Cyber Emblem + Floating Telemetry Tags
    slide.shapes.add_picture(bgs["emblem"], Inches(8.15), Inches(1.05), width=Inches(4.55), height=Inches(4.55))

    tags = [
        ("PROTOCOL", "ZERO-TRUST", C_CYAN, Inches(8.45), Inches(5.75)),
        ("ENCRYPTION", "AES-256-GCM", C_GREEN, Inches(10.60), Inches(5.75)),
    ]
    for k, v, col, x, y in tags:
        add_rect(slide, x, y, Inches(1.95), Inches(0.82), fill_color=C_PANEL_DARK, line_color=C_BORDER_DIM, line_width_pt=1.0)
        add_rect(slide, x, y, Inches(1.95), Inches(0.045), fill_color=col)
        add_textbox(slide, x + Inches(0.14), y + Inches(0.14), Inches(1.70), Inches(0.22), k, font_name=FONT_MONO, font_size=8.5, color=C_MUTED)
        add_textbox(slide, x + Inches(0.14), y + Inches(0.38), Inches(1.70), Inches(0.32), v, font_name=FONT_MONO, font_size=12, color=col, bold=True)


def build_slide_02_agenda(prs, blank_layout, bgs):
    slide = prs.slides.add_slide(blank_layout)
    set_slide_bg(slide, bgs["content"])
    add_slide_chrome(slide, "[ 00 // MISSION BRIEFING ]", "Agenda & Presentation Modules", 2)

    modules = [
        ("01", "Executive Threat Landscape", "Current cyber risk vectors, industry telemetry, and strategic priorities.", "[ 05 MIN ]", C_CYAN),
        ("02", "Core Capabilities & Defense Pillars", "Identity protection, endpoint telemetry, and automated response architecture.", "[ 10 MIN ]", C_VIOLET),
        ("03", "Performance Telemetry & Analytics", "Key security KPIs, incident response velocity, and quarterly impact metrics.", "[ 08 MIN ]", C_GREEN),
        ("04", "Implementation Roadmap", "Phased rollout timeline from baseline audit through autonomous operations.", "[ 07 MIN ]", C_CYAN),
        ("05", "Next-Gen Comparison & Next Steps", "Legacy vs. Zero-Trust readiness, architecture blueprint, and open Q&A.", "[ 05 MIN ]", C_MAGENTA),
    ]

    start_y = Inches(1.58)
    row_h = Inches(0.92)
    gap = Inches(0.14)

    for i, (num, heading, desc, dur, accent) in enumerate(modules):
        y = start_y + i * (row_h + gap)
        add_cyber_card(slide, Inches(0.65), y, Inches(12.03), row_h, accent_color=accent, top_bar=False, left_bar=True)

        # Index badge
        add_rect(slide, Inches(0.92), y + Inches(0.18), Inches(0.70), Inches(0.56), fill_color=C_PANEL_DARK, line_color=accent, line_width_pt=1.2)
        add_textbox(slide, Inches(0.92), y + Inches(0.18), Inches(0.70), Inches(0.56), num, font_name=FONT_MONO, font_size=18, color=accent, bold=True, align=PP_ALIGN.CENTER, valign=MSO_ANCHOR.MIDDLE)

        # Title & description
        add_textbox(slide, Inches(1.85), y + Inches(0.12), Inches(8.6), Inches(0.34), heading, font_name=FONT_HEAD, font_size=17, color=C_WHITE, bold=True)
        add_textbox(slide, Inches(1.85), y + Inches(0.48), Inches(8.6), Inches(0.34), desc, font_name=FONT_BODY, font_size=12.5, color=C_TEXT)

        # Duration tag
        add_rect(slide, Inches(11.15), y + Inches(0.28), Inches(1.28), Inches(0.36), fill_color=C_PANEL_DARK, line_color=C_BORDER_DIM, line_width_pt=0.9)
        add_textbox(slide, Inches(11.15), y + Inches(0.28), Inches(1.28), Inches(0.36), dur, font_name=FONT_MONO, font_size=10, color=accent, bold=True, align=PP_ALIGN.CENTER, valign=MSO_ANCHOR.MIDDLE)


def build_slide_03_section_divider(prs, blank_layout, bgs):
    slide = prs.slides.add_slide(blank_layout)
    set_slide_bg(slide, bgs["hero"])
    add_corner_brackets(slide, Inches(0.55), Inches(0.50), Inches(12.23), Inches(6.50), color=C_CYAN, arm=Inches(0.30), thick=Inches(0.035))

    # Oversized cyber section number (background graphic feel, editable text)
    add_textbox(
        slide,
        Inches(1.00),
        Inches(1.30),
        Inches(4.2),
        Inches(2.2),
        "01",
        font_name=FONT_MONO,
        font_size=118,
        color=RGBColor(0x13, 0x2B, 0x4A),
        bold=True,
    )

    # Section tag
    add_textbox(
        slide,
        Inches(1.10),
        Inches(3.25),
        Inches(5.5),
        Inches(0.35),
        "[ SECTION_01 // STRATEGIC OVERVIEW ]",
        font_name=FONT_MONO,
        font_size=12.5,
        color=C_CYAN,
        bold=True,
    )

    # Bold Section Title
    add_textbox(
        slide,
        Inches(1.08),
        Inches(3.65),
        Inches(10.5),
        Inches(1.0),
        "EXECUTIVE OVERVIEW & VISION",
        font_name=FONT_HEAD,
        font_size=44,
        color=C_WHITE,
        bold=True,
    )

    # Accent line
    add_rect(slide, Inches(1.10), Inches(4.78), Inches(2.20), Inches(0.065), fill_color=C_CYAN)
    add_rect(slide, Inches(3.42), Inches(4.78), Inches(0.85), Inches(0.065), fill_color=C_VIOLET)

    # Subtitle
    add_textbox(
        slide,
        Inches(1.10),
        Inches(5.08),
        Inches(8.5),
        Inches(0.95),
        "Duplicate this divider slide to introduce each major chapter of your deck.\nCustomize the section number, badge label, and briefing summary.",
        font_name=FONT_BODY,
        font_size=16,
        color=C_TEXT,
        line_spacing=1.35,
    )

    # Bottom slide index
    add_textbox(slide, Inches(10.4), Inches(6.55), Inches(2.1), Inches(0.3), "SLIDE 03 / 12", font_name=FONT_MONO, font_size=10, color=C_CYAN, bold=True, align=PP_ALIGN.RIGHT)


def build_slide_04_overview_split(prs, blank_layout, bgs):
    slide = prs.slides.add_slide(blank_layout)
    set_slide_bg(slide, bgs["content"])
    add_slide_chrome(slide, "[ 01 // EXECUTIVE OVERVIEW ]", "Strategic Context & Key Takeaways", 4)

    # Left column narrative intro
    add_textbox(
        slide,
        Inches(0.65),
        Inches(1.52),
        Inches(5.85),
        Inches(0.95),
        "Modern digital enterprises require continuous, automated defense across cloud, identity, and edge surfaces. Use this split layout to pair executive context with a product visual.",
        font_name=FONT_BODY,
        font_size=14,
        color=C_TEXT,
        line_spacing=1.35,
    )

    # 3 takeaway cards on left
    takeaways = [
        ("PROACTIVE THREAT DETECTION", "Real-time behavioral analytics catch lateral movement in milliseconds before exfiltration occurs.", C_CYAN),
        ("ZERO-TRUST IDENTITY MESH", "Continuous verification across every user, API token, and microservice workload.", C_VIOLET),
        ("AUTONOMOUS REMEDIATION", "Automated playbooks isolate compromised endpoints and cut mean-time-to-respond by 68%.", C_GREEN),
    ]
    for i, (head, body, col) in enumerate(takeaways):
        y = Inches(2.65 + i * 1.40)
        add_cyber_card(slide, Inches(0.65), y, Inches(5.85), Inches(1.22), accent_color=col, top_bar=False, left_bar=True)
        add_textbox(slide, Inches(0.92), y + Inches(0.14), Inches(5.40), Inches(0.30), head, font_name=FONT_MONO, font_size=11.5, color=col, bold=True)
        add_textbox(slide, Inches(0.92), y + Inches(0.46), Inches(5.40), Inches(0.68), body, font_name=FONT_BODY, font_size=12.5, color=C_TEXT, line_spacing=1.28)

    # Right column Cyber HUD Visual Placeholder
    vx, vy, vw, vh = Inches(6.85), Inches(1.58), Inches(5.83), Inches(5.08)
    add_rect(slide, vx, vy, vw, vh, fill_color=C_PANEL_DARK, line_color=C_BORDER_DIM, line_width_pt=1.2)
    add_corner_brackets(slide, vx, vy, vw, vh, color=C_CYAN, arm=Inches(0.28), thick=Inches(0.04))

    # Top bar inside viewport
    add_rect(slide, vx + Inches(0.02), vy + Inches(0.02), vw - Inches(0.04), Inches(0.40), fill_color=C_PANEL_ALT)
    add_textbox(slide, vx + Inches(0.18), vy + Inches(0.08), Inches(3.8), Inches(0.28), "VIEWPORT // VISUAL_SLOT_01", font_name=FONT_MONO, font_size=10, color=C_CYAN, bold=True)
    add_textbox(slide, vx + Inches(4.3), vy + Inches(0.08), Inches(1.35), Inches(0.28), "16:9 READY", font_name=FONT_MONO, font_size=9.5, color=C_GREEN, align=PP_ALIGN.RIGHT)

    # Center placeholder icon / guide box
    add_rect(slide, vx + Inches(0.65), vy + Inches(1.05), vw - Inches(1.30), Inches(2.75), fill_color=C_PANEL, line_color=C_CYAN_DARK, line_width_pt=1.0)
    add_textbox(
        slide,
        vx + Inches(0.85),
        vy + Inches(1.75),
        vw - Inches(1.70),
        Inches(0.45),
        "[ INSERT IMAGE / UI MOCKUP / DIAGRAM ]",
        font_name=FONT_MONO,
        font_size=12.5,
        color=C_CYAN,
        bold=True,
        align=PP_ALIGN.CENTER,
    )
    add_textbox(
        slide,
        vx + Inches(0.85),
        vy + Inches(2.28),
        vw - Inches(1.70),
        Inches(0.75),
        "Drag & drop a screenshot, architecture diagram, or\nproduct visual directly into this HUD viewport.",
        font_name=FONT_BODY,
        font_size=12,
        color=C_MUTED,
        align=PP_ALIGN.CENTER,
        line_spacing=1.3,
    )

    # Caption strip at bottom of viewport
    add_rect(slide, vx + Inches(0.22), vy + Inches(4.22), vw - Inches(0.44), Inches(0.62), fill_color=C_PANEL, line_color=C_BORDER_SUB, line_width_pt=0.8)
    add_textbox(
        slide,
        vx + Inches(0.38),
        vy + Inches(4.32),
        vw - Inches(0.76),
        Inches(0.42),
        "FIG 01. Replace with live SOC telemetry dashboard or system topology preview.",
        font_name=FONT_MONO,
        font_size=10,
        color=C_TEXT,
        valign=MSO_ANCHOR.MIDDLE,
    )


def build_slide_05_three_pillars(prs, blank_layout, bgs):
    slide = prs.slides.add_slide(blank_layout)
    set_slide_bg(slide, bgs["content"])
    add_slide_chrome(slide, "[ 02 // CORE CAPABILITIES ]", "Three-Pillar Cyber Defense Framework", 5)

    cards = [
        (
            "NODE_01 // PREVENT",
            "Attack Surface Hardening",
            C_CYAN,
            [
                "Continuous asset discovery across hybrid & multi-cloud",
                "Zero-trust micro-segmentation & least-privilege IAM",
                "Automated vulnerability prioritization & patching",
                "Hardware-backed cryptographic key management",
            ],
            "COVERAGE: 100% ENDPOINTS",
        ),
        (
            "NODE_02 // DETECT",
            "AI Threat Intelligence",
            C_VIOLET,
            [
                "Sub-second anomaly scoring on network & identity logs",
                "Real-time correlation against global threat feeds",
                "Encrypted traffic inspection without latency penalty",
                "Unified XDR visibility across cloud & on-prem",
            ],
            "MTTD: < 90 SECONDS",
        ),
        (
            "NODE_03 // RESPOND",
            "Autonomous Resilience",
            C_GREEN,
            [
                "Instant endpoint quarantine & token revocation",
                "Immutable air-gapped backups with rapid recovery",
                "Automated compliance audit trails & reporting",
                "24/7 SOAR playbook execution with human-in-loop",
            ],
            "MTTR: < 12 MINUTES",
        ),
    ]

    card_w = Inches(3.82)
    gap = Inches(0.285)
    start_x = Inches(0.65)
    y = Inches(1.62)
    card_h = Inches(5.05)

    for i, (tag, title, accent, bullets, footer) in enumerate(cards):
        x = start_x + i * (card_w + gap)
        add_cyber_card(slide, x, y, card_w, card_h, accent_color=accent, top_bar=True)

        # Tag pill
        add_rect(slide, x + Inches(0.24), y + Inches(0.28), Inches(2.25), Inches(0.32), fill_color=C_PANEL_DARK, line_color=accent, line_width_pt=0.9)
        add_textbox(slide, x + Inches(0.24), y + Inches(0.28), Inches(2.25), Inches(0.32), tag, font_name=FONT_MONO, font_size=9.5, color=accent, bold=True, align=PP_ALIGN.CENTER, valign=MSO_ANCHOR.MIDDLE)

        # Card Title
        add_textbox(slide, x + Inches(0.24), y + Inches(0.76), card_w - Inches(0.48), Inches(0.48), title, font_name=FONT_HEAD, font_size=18, color=C_WHITE, bold=True)

        # Subtle divider
        add_rect(slide, x + Inches(0.24), y + Inches(1.34), card_w - Inches(0.48), Inches(0.015), fill_color=C_BORDER_DIM)

        # Bullets
        add_bullets(slide, x + Inches(0.24), y + Inches(1.56), card_w - Inches(0.48), Inches(2.65), bullets, font_size=12.5, bullet_color=accent, space_after_pt=10)

        # Bottom metric strip
        add_rect(slide, x + Inches(0.24), y + Inches(4.36), card_w - Inches(0.48), Inches(0.44), fill_color=C_PANEL_DARK, line_color=C_BORDER_SUB, line_width_pt=0.8)
        add_textbox(slide, x + Inches(0.34), y + Inches(4.36), card_w - Inches(0.68), Inches(0.44), footer, font_name=FONT_MONO, font_size=10, color=accent, bold=True, valign=MSO_ANCHOR.MIDDLE)


def build_slide_06_kpi_dashboard(prs, blank_layout, bgs):
    slide = prs.slides.add_slide(blank_layout)
    set_slide_bg(slide, bgs["content"])
    add_slide_chrome(slide, "[ 03 // TELEMETRY METRICS ]", "Security Operations KPI Dashboard", 6)

    kpis = [
        ("SYSTEM UPTIME", "99.98%", "▲ +0.14% YoY", "Zero unscheduled outages across core clusters", C_CYAN, 0.96),
        ("AVG RESPONSE", "11.4m", "▼ -64% FASTER", "Mean time to contain critical security alerts", C_GREEN, 0.88),
        ("EVENTS / DAY", "4.8M", "▲ +1.2M SCALE", "Telemetry signals parsed by AI threat engine", C_VIOLET, 0.78),
        ("BREACH IMPACT", "0", "● ZERO INCIDENTS", "Confirmed critical data exfiltration events", C_MAGENTA, 1.00),
    ]

    card_w = Inches(2.82)
    gap = Inches(0.25)
    start_x = Inches(0.65)
    y = Inches(1.65)
    card_h = Inches(3.25)

    for i, (label, val, delta, desc, col, pct) in enumerate(kpis):
        x = start_x + i * (card_w + gap)
        add_cyber_card(slide, x, y, card_w, card_h, accent_color=col, top_bar=True)

        add_textbox(slide, x + Inches(0.22), y + Inches(0.24), card_w - Inches(0.44), Inches(0.26), label, font_name=FONT_MONO, font_size=10, color=C_MUTED, bold=True)
        add_textbox(slide, x + Inches(0.22), y + Inches(0.62), card_w - Inches(0.44), Inches(0.85), val, font_name=FONT_HEAD, font_size=42, color=col, bold=True)
        add_textbox(slide, x + Inches(0.22), y + Inches(1.52), card_w - Inches(0.44), Inches(0.30), delta, font_name=FONT_MONO, font_size=10.5, color=C_WHITE, bold=True)
        add_textbox(slide, x + Inches(0.22), y + Inches(1.90), card_w - Inches(0.44), Inches(0.75), desc, font_name=FONT_BODY, font_size=11.5, color=C_TEXT, line_spacing=1.25)

        # Progress bar visual
        bar_w = card_w - Inches(0.44)
        add_rect(slide, x + Inches(0.22), y + Inches(2.82), bar_w, Inches(0.10), fill_color=C_PANEL_DARK)
        add_rect(slide, x + Inches(0.22), y + Inches(2.82), bar_w * pct, Inches(0.10), fill_color=col)

    # Bottom Executive Signal Summary panel
    sy = Inches(5.18)
    add_cyber_card(slide, Inches(0.65), sy, Inches(12.03), Inches(1.52), accent_color=C_CYAN, top_bar=False, left_bar=True)
    add_textbox(slide, Inches(0.95), sy + Inches(0.14), Inches(4.5), Inches(0.28), "[ EXECUTIVE SIGNAL SUMMARY ]", font_name=FONT_MONO, font_size=10.5, color=C_CYAN, bold=True)

    signals = [
        ("CLOUD POSTURE", "96.4% CIS benchmark compliance across 142 production accounts."),
        ("PHISHING RESILIENCE", "Click-through rate reduced from 8.2% to 0.9% post-simulation."),
        ("PATCH VELOCITY", "Critical CVEs remediated within 24 hours via automated CI/CD gates."),
    ]
    for idx, (st, sd) in enumerate(signals):
        sx = Inches(0.95 + idx * 3.88)
        add_textbox(slide, sx, sy + Inches(0.50), Inches(3.62), Inches(0.26), st, font_name=FONT_MONO, font_size=10, color=C_WHITE, bold=True)
        add_textbox(slide, sx, sy + Inches(0.78), Inches(3.62), Inches(0.62), sd, font_name=FONT_BODY, font_size=11.5, color=C_TEXT, line_spacing=1.25)


def build_slide_07_chart(prs, blank_layout, bgs):
    slide = prs.slides.add_slide(blank_layout)
    set_slide_bg(slide, bgs["content"])
    add_slide_chrome(slide, "[ 03 // ANALYTICS & TRENDS ]", "Threat Detection vs. Automated Containment", 7)

    # Chart card container (Left 64%)
    cx, cy, cw, ch = Inches(0.65), Inches(1.58), Inches(7.75), Inches(5.10)
    add_cyber_card(slide, cx, cy, cw, ch, accent_color=C_CYAN, top_bar=True)
    add_textbox(slide, cx + Inches(0.26), cy + Inches(0.20), Inches(6.5), Inches(0.32), "QUARTERLY INCIDENT VOLUME (NATIVE EDITABLE CHART)", font_name=FONT_MONO, font_size=10.5, color=C_CYAN, bold=True)

    # Native editable PowerPoint clustered column chart
    chart_data = CategoryChartData()
    chart_data.categories = ["Q1 2026", "Q2 2026", "Q3 2026", "Q4 2026"]
    chart_data.add_series("Threats Blocked (Auto)", (310, 420, 560, 690))
    chart_data.add_series("Escalated to Analysts", (95, 78, 52, 34))

    chart_shape = slide.shapes.add_chart(
        XL_CHART_TYPE.COLUMN_CLUSTERED,
        cx + Inches(0.22),
        cy + Inches(0.62),
        cw - Inches(0.44),
        ch - Inches(0.84),
        chart_data,
    )
    chart = chart_shape.chart
    chart.has_title = False
    chart.has_legend = True
    chart.legend.position = XL_LEGEND_POSITION.TOP
    chart.legend.include_in_layout = False
    chart.legend.font.name = FONT_MONO
    chart.legend.font.size = Pt(10)
    chart.legend.font.color.rgb = C_TEXT

    # Style series colors (Neon Cyan & Magenta)
    plot = chart.plots[0]
    plot.gap_width = 90
    s0 = plot.series[0]
    s0.format.fill.solid()
    s0.format.fill.fore_color.rgb = C_CYAN
    s1 = plot.series[1]
    s1.format.fill.solid()
    s1.format.fill.fore_color.rgb = C_MAGENTA

    # Axis styling for dark theme
    cat_axis = chart.category_axis
    cat_axis.tick_labels.font.name = FONT_MONO
    cat_axis.tick_labels.font.size = Pt(10.5)
    cat_axis.tick_labels.font.color.rgb = C_TEXT
    cat_axis.format.line.color.rgb = C_BORDER_DIM

    val_axis = chart.value_axis
    val_axis.tick_labels.font.name = FONT_MONO
    val_axis.tick_labels.font.size = Pt(10)
    val_axis.tick_labels.font.color.rgb = C_MUTED
    val_axis.has_major_gridlines = True
    val_axis.major_gridlines.format.line.color.rgb = C_BORDER_SUB
    val_axis.format.line.fill.background()

    # Explicitly make chartSpace and plotArea transparent for dark mode in PowerPoint/Slides
    cs_spPr = parse_xml(f'<c:spPr {nsdecls("c", "a")}><a:noFill/><a:ln><a:noFill/></a:ln></c:spPr>')
    chart._chartSpace.append(cs_spPr)
    pa = chart._chartSpace.chart.plotArea
    pa_spPr = parse_xml(f'<c:spPr {nsdecls("c", "a")}><a:noFill/><a:ln><a:noFill/></a:ln></c:spPr>')
    pa.append(pa_spPr)

    # Right column: 3 analytical callout cards
    rx = Inches(8.68)
    rw = Inches(4.00)
    insights = [
        ("+122% AUTOMATION LIFT", "Automated containment more than doubled over 4 quarters as SOAR playbooks matured.", C_CYAN),
        ("-64% ANALYST FATIGUE", "Manual L1 escalations dropped steadily, freeing engineers for proactive threat hunting.", C_MAGENTA),
        ("EDITABLE DATA SOURCE", "Right-click the chart in PowerPoint and choose 'Edit Data' to paste your live metrics.", C_GREEN),
    ]
    for i, (head, body, col) in enumerate(insights):
        iy = Inches(1.58 + i * 1.76)
        add_cyber_card(slide, rx, iy, rw, Inches(1.56), accent_color=col, top_bar=False, left_bar=True)
        add_textbox(slide, rx + Inches(0.24), iy + Inches(0.18), rw - Inches(0.38), Inches(0.32), head, font_name=FONT_MONO, font_size=11.5, color=col, bold=True)
        add_textbox(slide, rx + Inches(0.24), iy + Inches(0.56), rw - Inches(0.38), Inches(0.88), body, font_name=FONT_BODY, font_size=12.5, color=C_TEXT, line_spacing=1.3)


def build_slide_08_roadmap(prs, blank_layout, bgs):
    slide = prs.slides.add_slide(blank_layout)
    set_slide_bg(slide, bgs["content"])
    add_slide_chrome(slide, "[ 04 // DEPLOYMENT ROADMAP ]", "Four-Phase Cyber Transformation Timeline", 8)

    # Horizontal spine line
    spine_y = Inches(2.42)
    add_rect(slide, Inches(0.90), spine_y, Inches(11.53), Inches(0.05), fill_color=C_BORDER_DIM)
    add_rect(slide, Inches(0.90), spine_y, Inches(8.60), Inches(0.05), fill_color=C_CYAN)

    phases = [
        ("PHASE 01", "Q1 // AUDIT", "Baseline & Discovery", C_CYAN, ["Asset & shadow-IT inventory", "Zero-trust gap assessment", "Identity & IAM risk map"]),
        ("PHASE 02", "Q2 // FORTIFY", "Core Hardening", C_VIOLET, ["SSO & hardware MFA rollout", "Network micro-segmentation", "Cloud CSPM policy guardrails"]),
        ("PHASE 03", "Q3 // AUTOMATE", "XDR & SOAR Scale", C_GREEN, ["Unified telemetry ingestion", "Automated containment bots", "Red-team purple exercises"]),
        ("PHASE 04", "Q4 // EVOLVE", "Autonomous Ops", C_MAGENTA, ["Predictive AI risk scoring", "Continuous compliance certs", "Global 24/7 resilience drills"]),
    ]

    col_w = Inches(2.82)
    gap = Inches(0.25)
    start_x = Inches(0.65)

    for i, (ph, qtr, title, col, items) in enumerate(phases):
        x = start_x + i * (col_w + gap)
        center_x = x + col_w / 2

        # Quarter label above spine
        add_textbox(slide, x, Inches(1.68), col_w, Inches(0.32), qtr, font_name=FONT_MONO, font_size=11.5, color=col, bold=True, align=PP_ALIGN.CENTER)

        # Glowing timeline node on spine
        outer_d = Inches(0.36)
        inner_d = Inches(0.16)
        add_rect(slide, center_x - outer_d / 2, spine_y - outer_d / 2 + Inches(0.025), outer_d, outer_d, fill_color=C_BG_DEEP, line_color=col, line_width_pt=2.5, shape_type=MSO_SHAPE.OVAL)
        add_rect(slide, center_x - inner_d / 2, spine_y - inner_d / 2 + Inches(0.025), inner_d, inner_d, fill_color=col, shape_type=MSO_SHAPE.OVAL)

        # Vertical connector stub
        add_rect(slide, center_x - Inches(0.015), spine_y + Inches(0.20), Inches(0.03), Inches(0.36), fill_color=col)

        # Phase card below
        cy = Inches(2.98)
        ch = Inches(3.68)
        add_cyber_card(slide, x, cy, col_w, ch, accent_color=col, top_bar=True)
        add_textbox(slide, x + Inches(0.20), cy + Inches(0.22), col_w - Inches(0.40), Inches(0.26), ph, font_name=FONT_MONO, font_size=10, color=col, bold=True)
        add_textbox(slide, x + Inches(0.20), cy + Inches(0.52), col_w - Inches(0.40), Inches(0.42), title, font_name=FONT_HEAD, font_size=17.5, color=C_WHITE, bold=True)
        add_rect(slide, x + Inches(0.20), cy + Inches(1.04), col_w - Inches(0.40), Inches(0.015), fill_color=C_BORDER_DIM)
        add_bullets(slide, x + Inches(0.20), cy + Inches(1.22), col_w - Inches(0.40), Inches(2.25), items, font_size=12, bullet_color=col, space_after_pt=10)


def build_slide_09_comparison(prs, blank_layout, bgs):
    slide = prs.slides.add_slide(blank_layout)
    set_slide_bg(slide, bgs["content"])
    add_slide_chrome(slide, "[ 05 // COMPARATIVE ANALYSIS ]", "Legacy Perimeter vs. Zero-Trust Cyber Architecture", 9)

    col_w = Inches(5.78)
    y = Inches(1.60)
    h = Inches(5.08)

    # Left Column: Legacy / Risks (Magenta)
    lx = Inches(0.65)
    add_cyber_card(slide, lx, y, col_w, h, accent_color=C_MAGENTA, top_bar=True)
    add_rect(slide, lx + Inches(0.26), y + Inches(0.26), Inches(2.65), Inches(0.32), fill_color=C_MAGENTA_DK, line_color=C_MAGENTA, line_width_pt=0.9)
    add_textbox(slide, lx + Inches(0.26), y + Inches(0.26), Inches(2.65), Inches(0.32), "LEGACY // HIGH EXPOSURE", font_name=FONT_MONO, font_size=9.5, color=C_MAGENTA, bold=True, align=PP_ALIGN.CENTER, valign=MSO_ANCHOR.MIDDLE)
    add_textbox(slide, lx + Inches(0.26), y + Inches(0.70), col_w - Inches(0.52), Inches(0.42), "Traditional Perimeter Security", font_name=FONT_HEAD, font_size=20, color=C_WHITE, bold=True)

    legacy_rows = [
        ("TRUST MODEL", "Implicit trust inside corporate VPN once authenticated at edge."),
        ("VISIBILITY", "Siloed logs across firewalls, endpoints, and cloud workloads."),
        ("RESPONSE SPEED", "Manual ticket queues with multi-hour containment latency."),
        ("LATERAL MOVEMENT", "Flat internal networks expose high-value assets rapidly."),
    ]
    for i, (k, v) in enumerate(legacy_rows):
        ry = y + Inches(1.32 + i * 0.88)
        add_rect(slide, lx + Inches(0.26), ry, col_w - Inches(0.52), Inches(0.76), fill_color=C_PANEL_DARK, line_color=C_BORDER_SUB, line_width_pt=0.8)
        add_textbox(slide, lx + Inches(0.42), ry + Inches(0.08), Inches(4.9), Inches(0.24), f"[!]  {k}", font_name=FONT_MONO, font_size=10, color=C_MAGENTA, bold=True)
        add_textbox(slide, lx + Inches(0.42), ry + Inches(0.34), col_w - Inches(0.84), Inches(0.38), v, font_name=FONT_BODY, font_size=11.5, color=C_TEXT)

    # Center VS badge
    vx = Inches(6.43)
    vy = Inches(3.86)
    add_rect(slide, vx, vy, Inches(0.47), Inches(0.47), fill_color=C_BG_DEEP, line_color=C_CYAN, line_width_pt=1.5, shape_type=MSO_SHAPE.OVAL)
    add_textbox(slide, vx, vy, Inches(0.47), Inches(0.47), "VS", font_name=FONT_MONO, font_size=11, color=C_CYAN, bold=True, align=PP_ALIGN.CENTER, valign=MSO_ANCHOR.MIDDLE)

    # Right Column: Next-Gen / Defense (Cyan / Green)
    rx = Inches(6.90)
    add_cyber_card(slide, rx, y, col_w, h, accent_color=C_GREEN, top_bar=True)
    add_rect(slide, rx + Inches(0.26), y + Inches(0.26), Inches(2.80), Inches(0.32), fill_color=C_GREEN_DK, line_color=C_GREEN, line_width_pt=0.9)
    add_textbox(slide, rx + Inches(0.26), y + Inches(0.26), Inches(2.80), Inches(0.32), "NEXT-GEN // ZERO-TRUST", font_name=FONT_MONO, font_size=9.5, color=C_GREEN, bold=True, align=PP_ALIGN.CENTER, valign=MSO_ANCHOR.MIDDLE)
    add_textbox(slide, rx + Inches(0.26), y + Inches(0.70), col_w - Inches(0.52), Inches(0.42), "Autonomous Cyber Mesh", font_name=FONT_HEAD, font_size=20, color=C_WHITE, bold=True)

    nextgen_rows = [
        ("TRUST MODEL", "Continuous per-request identity, device posture, and context checks."),
        ("VISIBILITY", "Unified real-time telemetry lake with AI-assisted correlation."),
        ("RESPONSE SPEED", "Automated SOAR containment executes in under 15 seconds."),
        ("LATERAL MOVEMENT", "Micro-segmented workloads isolate threats to a single node."),
    ]
    for i, (k, v) in enumerate(nextgen_rows):
        ry = y + Inches(1.32 + i * 0.88)
        add_rect(slide, rx + Inches(0.26), ry, col_w - Inches(0.52), Inches(0.76), fill_color=C_PANEL_DARK, line_color=C_BORDER_SUB, line_width_pt=0.8)
        add_textbox(slide, rx + Inches(0.42), ry + Inches(0.08), Inches(4.9), Inches(0.24), f"[+]  {k}", font_name=FONT_MONO, font_size=10, color=C_GREEN, bold=True)
        add_textbox(slide, rx + Inches(0.42), ry + Inches(0.34), col_w - Inches(0.84), Inches(0.38), v, font_name=FONT_BODY, font_size=11.5, color=C_TEXT)


def build_slide_10_architecture(prs, blank_layout, bgs):
    slide = prs.slides.add_slide(blank_layout)
    set_slide_bg(slide, bgs["content"])
    add_slide_chrome(slide, "[ 05 // SYSTEM ARCHITECTURE ]", "End-to-End Cyber Telemetry Pipeline", 10)

    stages = [
        ("01", "INGEST", "Telemetry Sensors", "Cloud APIs, EDR agents, identity providers, and network taps stream events in real time.", "PROTOCOL: TLS 1.3", C_CYAN),
        ("02", "NORMALIZE", "Data Mesh Lake", "Schema enrichment, PII redaction, and streaming indexing at multi-terabyte scale.", "LATENCY: < 200ms", C_VIOLET),
        ("03", "ANALYZE", "AI Detection Core", "Graph anomaly models and MITRE ATT&CK rules score behavioral risk continuously.", "ENGINE: ML + SIGS", C_AMBER),
        ("04", "RESPOND", "SOAR Orchestrator", "Automated isolation, credential rotation, and Slack/PagerDuty analyst dispatch.", "ACTION: AUTO-LOCK", C_GREEN),
    ]

    box_w = Inches(2.68)
    gap = Inches(0.436)
    start_x = Inches(0.65)
    y = Inches(1.78)
    box_h = Inches(3.48)

    for i, (num, code, title, desc, spec, col) in enumerate(stages):
        x = start_x + i * (box_w + gap)
        add_cyber_card(slide, x, y, box_w, box_h, accent_color=col, top_bar=True)

        # Stage header badge
        add_textbox(slide, x + Inches(0.20), y + Inches(0.22), Inches(1.0), Inches(0.32), f"STAGE {num}", font_name=FONT_MONO, font_size=9.5, color=C_MUTED, bold=True)
        add_textbox(slide, x + Inches(0.20), y + Inches(0.52), box_w - Inches(0.40), Inches(0.36), code, font_name=FONT_MONO, font_size=15, color=col, bold=True)
        add_textbox(slide, x + Inches(0.20), y + Inches(0.92), box_w - Inches(0.40), Inches(0.36), title, font_name=FONT_HEAD, font_size=16, color=C_WHITE, bold=True)
        add_rect(slide, x + Inches(0.20), y + Inches(1.36), box_w - Inches(0.40), Inches(0.015), fill_color=C_BORDER_DIM)
        add_textbox(slide, x + Inches(0.20), y + Inches(1.52), box_w - Inches(0.40), Inches(1.22), desc, font_name=FONT_BODY, font_size=11.5, color=C_TEXT, line_spacing=1.3)

        # Bottom spec tag
        add_rect(slide, x + Inches(0.20), y + Inches(2.88), box_w - Inches(0.40), Inches(0.38), fill_color=C_PANEL_DARK, line_color=col, line_width_pt=0.8)
        add_textbox(slide, x + Inches(0.20), y + Inches(2.88), box_w - Inches(0.40), Inches(0.38), spec, font_name=FONT_MONO, font_size=9.5, color=col, bold=True, align=PP_ALIGN.CENTER, valign=MSO_ANCHOR.MIDDLE)

        # Directional chevron arrow between stages
        if i < len(stages) - 1:
            ax = x + box_w + Inches(0.07)
            ay = y + box_h / 2 - Inches(0.18)
            add_rect(slide, ax, ay, Inches(0.30), Inches(0.36), fill_color=col, shape_type=MSO_SHAPE.CHEVRON)

    # Bottom shared infrastructure foundation layer
    fy = Inches(5.60)
    add_cyber_card(slide, Inches(0.65), fy, Inches(12.03), Inches(1.06), accent_color=C_CYAN, top_bar=False, left_bar=True)
    add_textbox(slide, Inches(0.95), fy + Inches(0.14), Inches(6.5), Inches(0.28), "FOUNDATION LAYER // GOVERNANCE, ENCRYPTION & ZERO-TRUST FABRIC", font_name=FONT_MONO, font_size=10.5, color=C_CYAN, bold=True)
    pillars = ["HARDWARE HSM KEYS", "SOC2 / ISO-27001 AUDIT", "RBAC + HARDWARE MFA", "IMMUTABLE LEDGER LOGS"]
    for j, ptext in enumerate(pillars):
        px = Inches(0.95 + j * 2.92)
        add_rect(slide, px, fy + Inches(0.50), Inches(2.72), Inches(0.38), fill_color=C_PANEL_DARK, line_color=C_BORDER_DIM, line_width_pt=0.9)
        add_textbox(slide, px, fy + Inches(0.50), Inches(2.72), Inches(0.38), ptext, font_name=FONT_MONO, font_size=9.5, color=C_WHITE, bold=True, align=PP_ALIGN.CENTER, valign=MSO_ANCHOR.MIDDLE)


def build_slide_11_quote(prs, blank_layout, bgs):
    slide = prs.slides.add_slide(blank_layout)
    set_slide_bg(slide, bgs["quote"])

    # Centered HUD frame
    fx, fy, fw, fh = Inches(1.35), Inches(1.45), Inches(10.63), Inches(4.55)
    add_rect(slide, fx, fy, fw, fh, fill_color=C_PANEL_DARK, line_color=C_BORDER_DIM, line_width_pt=1.0)
    add_corner_brackets(slide, fx, fy, fw, fh, color=C_CYAN, arm=Inches(0.36), thick=Inches(0.045))

    # Top tag
    add_textbox(slide, fx, fy + Inches(0.35), fw, Inches(0.32), "[ KEY PRINCIPLE // CYBER RESILIENCE ]", font_name=FONT_MONO, font_size=11, color=C_CYAN, bold=True, align=PP_ALIGN.CENTER)

    # Quote mark accent
    add_textbox(slide, fx + Inches(0.65), fy + Inches(0.55), Inches(1.0), Inches(1.20), "“", font_name=FONT_HEAD, font_size=64, color=C_CYAN, bold=True)

    # Quote text
    add_textbox(
        slide,
        fx + Inches(1.10),
        fy + Inches(1.22),
        fw - Inches(2.20),
        Inches(1.85),
        "Security is no longer a perimeter wall—it is an intelligent, adaptive nervous system woven into every line of code and every identity.",
        font_name=FONT_HEAD,
        font_size=26,
        color=C_WHITE,
        bold=True,
        align=PP_ALIGN.CENTER,
        line_spacing=1.32,
    )

    # Divider line
    add_rect(slide, SLIDE_W / 2 - Inches(1.10), fy + Inches(3.26), Inches(2.20), Inches(0.04), fill_color=C_MAGENTA)

    # Attribution
    add_textbox(slide, fx, fy + Inches(3.48), fw, Inches(0.34), "CHIEF INFORMATION SECURITY OFFICER", font_name=FONT_MONO, font_size=12, color=C_CYAN, bold=True, align=PP_ALIGN.CENTER)
    add_textbox(slide, fx, fy + Inches(3.84), fw, Inches(0.30), "[ Replace with Executive Quote or Key Callout ]", font_name=FONT_BODY, font_size=12, color=C_MUTED, align=PP_ALIGN.CENTER)

    # Footer index
    add_textbox(slide, Inches(10.4), Inches(6.95), Inches(2.28), Inches(0.28), "SLIDE 11 / 12", font_name=FONT_MONO, font_size=9.5, color=C_CYAN, bold=True, align=PP_ALIGN.RIGHT)


def build_slide_12_closing(prs, blank_layout, bgs):
    slide = prs.slides.add_slide(blank_layout)
    set_slide_bg(slide, bgs["hero"])
    add_corner_brackets(slide, Inches(0.50), Inches(0.45), Inches(12.33), Inches(6.60), color=C_CYAN, arm=Inches(0.34), thick=Inches(0.038))

    # Status pill
    add_rect(slide, SLIDE_W / 2 - Inches(1.60), Inches(1.25), Inches(3.20), Inches(0.38), fill_color=C_PANEL_DARK, line_color=C_GREEN, line_width_pt=1.0)
    add_textbox(slide, SLIDE_W / 2 - Inches(1.60), Inches(1.25), Inches(3.20), Inches(0.38), "●  SESSION COMPLETE // Q&A", font_name=FONT_MONO, font_size=10.5, color=C_GREEN, bold=True, align=PP_ALIGN.CENTER, valign=MSO_ANCHOR.MIDDLE)

    # Closing Headline
    add_textbox(
        slide,
        Inches(1.0),
        Inches(1.92),
        Inches(11.33),
        Inches(1.15),
        "THANK YOU",
        font_name=FONT_HEAD,
        font_size=60,
        color=C_WHITE,
        bold=True,
        align=PP_ALIGN.CENTER,
    )

    # Accent bar
    add_rect(slide, SLIDE_W / 2 - Inches(1.40), Inches(3.18), Inches(2.00), Inches(0.06), fill_color=C_CYAN)
    add_rect(slide, SLIDE_W / 2 + Inches(0.70), Inches(3.18), Inches(0.70), Inches(0.06), fill_color=C_MAGENTA)

    # Subtitle
    add_textbox(
        slide,
        Inches(1.8),
        Inches(3.48),
        Inches(9.73),
        Inches(0.65),
        "Questions, architecture deep-dives, or next-step planning? Reach out below.",
        font_name=FONT_BODY,
        font_size=17,
        color=C_TEXT,
        align=PP_ALIGN.CENTER,
    )

    # 3 Contact Cards
    contacts = [
        ("EMAIL // DIRECT", "security@yourcompany.com", C_CYAN),
        ("WEB // PORTAL", "https://yourcompany.com", C_VIOLET),
        ("HANDLE // SOCIAL", "@yourcyberteam", C_GREEN),
    ]
    cw = Inches(3.55)
    gap = Inches(0.34)
    start_x = (SLIDE_W - (3 * cw + 2 * gap)) / 2
    cy = Inches(4.58)
    for i, (label, val, col) in enumerate(contacts):
        x = start_x + i * (cw + gap)
        add_cyber_card(slide, x, cy, cw, Inches(1.38), accent_color=col, top_bar=True)
        add_textbox(slide, x + Inches(0.22), cy + Inches(0.28), cw - Inches(0.44), Inches(0.28), label, font_name=FONT_MONO, font_size=10, color=col, bold=True, align=PP_ALIGN.CENTER)
        add_textbox(slide, x + Inches(0.22), cy + Inches(0.66), cw - Inches(0.44), Inches(0.42), val, font_name=FONT_BODY, font_size=14.5, color=C_WHITE, bold=True, align=PP_ALIGN.CENTER)

    # Footer
    add_textbox(slide, Inches(1.0), Inches(6.48), Inches(11.33), Inches(0.30), "CYBER_THEME TEMPLATE  |  16:9 WIDESCREEN  |  100% EDITABLE", font_name=FONT_MONO, font_size=9.5, color=C_MUTED, align=PP_ALIGN.CENTER)


def main():
    print("Generating high-DPI cyber background graphics...")
    bgs = generate_backgrounds()

    print("Building 12-slide cyber PowerPoint template...")
    prs = Presentation()
    prs.slide_width = SLIDE_W
    prs.slide_height = SLIDE_H
    blank_layout = prs.slide_layouts[6]

    build_slide_01_cover(prs, blank_layout, bgs)
    build_slide_02_agenda(prs, blank_layout, bgs)
    build_slide_03_section_divider(prs, blank_layout, bgs)
    build_slide_04_overview_split(prs, blank_layout, bgs)
    build_slide_05_three_pillars(prs, blank_layout, bgs)
    build_slide_06_kpi_dashboard(prs, blank_layout, bgs)
    build_slide_07_chart(prs, blank_layout, bgs)
    build_slide_08_roadmap(prs, blank_layout, bgs)
    build_slide_09_comparison(prs, blank_layout, bgs)
    build_slide_10_architecture(prs, blank_layout, bgs)
    build_slide_11_quote(prs, blank_layout, bgs)
    build_slide_12_closing(prs, blank_layout, bgs)

    prs.save(str(OUTPUT_PPTX))
    print(f"Saved template successfully to: {OUTPUT_PPTX}")


if __name__ == "__main__":
    main()

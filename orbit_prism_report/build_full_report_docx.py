import os
import docx
from docx import Document
from docx.shared import Inches, Pt, RGBColor
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.enum.table import WD_TABLE_ALIGNMENT, WD_ALIGN_VERTICAL
from docx.oxml import parse_xml, OxmlElement
from docx.oxml.ns import nsdecls, qn

doc_path = r"C:\Users\deepa\.gemini\antigravity\scratch\orbit_prism_report\ORBIT_PRISM_Full_Project_Report.docx"
fig_dir = r"C:\Users\deepa\.gemini\antigravity\scratch\orbit_prism_report\figures"

doc = Document()

# Page Setup: Standard Letter, 0.8 in margins for clean density
sections = doc.sections
for s in sections:
    s.top_margin = Inches(0.8)
    s.bottom_margin = Inches(0.8)
    s.left_margin = Inches(0.8)
    s.right_margin = Inches(0.8)
    s.page_width = Inches(8.5)
    s.page_height = Inches(11.0)

# Colors
C_NAVY = RGBColor(11, 25, 44)       # Primary Dark Navy
C_TEAL = RGBColor(0, 105, 92)       # Accent Teal
C_SLATE = RGBColor(69, 90, 100)     # Secondary Slate
C_DARK = RGBColor(33, 33, 33)       # Body Text
C_MUTED = RGBColor(117, 117, 117)   # Muted Captions

HEX_NAVY = "0B192C"
HEX_TEAL = "00695C"
HEX_LIGHT_BLUE = "F0F4F8"
HEX_ZEBRA = "F8FAFC"
HEX_BORDER = "CBD5E1"
HEX_CALLOUT_BG = "F1F5F9"

# Helper: Style Run
def style_run(run, font_name="Calibri", size_pt=11, bold=False, italic=False, color=C_DARK):
    run.font.name = font_name
    run.font.size = Pt(size_pt)
    run.bold = bold
    run.italic = italic
    run.font.color.rgb = color

# Helper: Add Heading 1
def add_h1(text):
    p = doc.add_paragraph()
    p.paragraph_format.space_before = Pt(18)
    p.paragraph_format.space_after = Pt(6)
    p.paragraph_format.keep_with_next = True
    run = p.add_run(text)
    style_run(run, font_name="Calibri", size_pt=18, bold=True, color=C_NAVY)
    return p

# Helper: Add Heading 2
def add_h2(text):
    p = doc.add_paragraph()
    p.paragraph_format.space_before = Pt(14)
    p.paragraph_format.space_after = Pt(4)
    p.paragraph_format.keep_with_next = True
    run = p.add_run(text)
    style_run(run, font_name="Calibri", size_pt=14, bold=True, color=C_TEAL)
    return p

# Helper: Add Heading 3
def add_h3(text):
    p = doc.add_paragraph()
    p.paragraph_format.space_before = Pt(10)
    p.paragraph_format.space_after = Pt(2)
    p.paragraph_format.keep_with_next = True
    run = p.add_run(text)
    style_run(run, font_name="Calibri", size_pt=12, bold=True, color=C_SLATE)
    return p

# Helper: Add Body Paragraph
def add_p(text, bold_prefix="", space_after=6):
    p = doc.add_paragraph()
    p.paragraph_format.space_before = Pt(0)
    p.paragraph_format.space_after = Pt(space_after)
    p.paragraph_format.line_spacing = 1.15
    p.alignment = WD_ALIGN_PARAGRAPH.JUSTIFY
    if bold_prefix:
        r_pre = p.add_run(bold_prefix + " ")
        style_run(r_pre, font_name="Calibri", size_pt=10.5, bold=True, color=C_NAVY)
    r_body = p.add_run(text)
    style_run(r_body, font_name="Calibri", size_pt=10.5, color=C_DARK)
    return p

# Helper: Add Bullet
def add_bullet(text, bold_prefix=""):
    p = doc.add_paragraph(style='List Bullet')
    p.paragraph_format.space_before = Pt(0)
    p.paragraph_format.space_after = Pt(3)
    p.paragraph_format.line_spacing = 1.12
    if bold_prefix:
        r_pre = p.add_run(bold_prefix + " ")
        style_run(r_pre, font_name="Calibri", size_pt=10, bold=True, color=C_NAVY)
    r_body = p.add_run(text)
    style_run(r_body, font_name="Calibri", size_pt=10, color=C_DARK)
    return p

# Helper: Callout Box
def add_callout(title, text, hex_border="00695C", hex_bg="F1F5F9"):
    tbl = doc.add_table(rows=1, cols=1)
    tbl.alignment = WD_TABLE_ALIGNMENT.CENTER
    cell = tbl.cell(0, 0)
    cell.width = Inches(6.9)
    
    # Border: thick left, none for others
    tcPr = cell._tc.get_or_add_tcPr()
    tcBorders = parse_xml(f'''
        <w:tcBorders {nsdecls('w')}>
            <w:top w:val="none"/>
            <w:left w:val="single" w:sz="36" w:space="0" w:color="{hex_border}"/>
            <w:bottom w:val="none"/>
            <w:right w:val="none"/>
        </w:tcBorders>
    ''')
    tcPr.append(tcBorders)
    shd = parse_xml(f'<w:shd {nsdecls("w")} w:fill="{hex_bg}"/>')
    tcPr.append(shd)
    
    # Internal margins
    tcMar = parse_xml(f'''
        <w:tcMar {nsdecls('w')}>
            <w:top w:w="120" w:type="dxa"/>
            <w:left w:w="180" w:type="dxa"/>
            <w:bottom w:w="120" w:type="dxa"/>
            <w:right w:w="180" w:type="dxa"/>
        </w:tcMar>
    ''')
    tcPr.append(tcMar)
    
    p = cell.paragraphs[0]
    p.paragraph_format.space_before = Pt(2)
    p.paragraph_format.space_after = Pt(2)
    p.paragraph_format.line_spacing = 1.15
    
    r_title = p.add_run(f"[{title}] ")
    style_run(r_title, font_name="Calibri", size_pt=10.5, bold=True, color=RGBColor(0, 77, 64))
    r_txt = p.add_run(text)
    style_run(r_txt, font_name="Calibri", size_pt=10, italic=False, color=C_DARK)
    
    # Space after table
    p_spacer = doc.add_paragraph()
    p_spacer.paragraph_format.space_before = Pt(0)
    p_spacer.paragraph_format.space_after = Pt(4)

# Helper: Mathematical Block
def add_math_block(eq_text, label=""):
    tbl = doc.add_table(rows=1, cols=1)
    tbl.alignment = WD_TABLE_ALIGNMENT.CENTER
    cell = tbl.cell(0, 0)
    cell.width = Inches(6.9)
    tcPr = cell._tc.get_or_add_tcPr()
    shd = parse_xml(f'<w:shd {nsdecls("w")} w:fill="FAF5FF"/>')
    tcPr.append(shd)
    borders = parse_xml(f'''
        <w:tcBorders {nsdecls('w')}>
            <w:top w:val="single" w:sz="6" w:space="0" w:color="D8B4FE"/>
            <w:left w:val="single" w:sz="24" w:space="0" w:color="7E22CE"/>
            <w:bottom w:val="single" w:sz="6" w:space="0" w:color="D8B4FE"/>
            <w:right w:val="single" w:sz="6" w:space="0" w:color="D8B4FE"/>
        </w:tcBorders>
    ''')
    tcPr.append(borders)
    p = cell.paragraphs[0]
    p.alignment = WD_ALIGN_PARAGRAPH.CENTER
    p.paragraph_format.space_before = Pt(4)
    p.paragraph_format.space_after = Pt(4)
    run = p.add_run(eq_text)
    style_run(run, font_name="Cambria Math", size_pt=11, bold=True, color=RGBColor(88, 28, 135))
    if label:
        r_lbl = p.add_run(f"    ({label})")
        style_run(r_lbl, font_name="Calibri", size_pt=9.5, bold=True, color=C_MUTED)
    p_spacer = doc.add_paragraph()
    p_spacer.paragraph_format.space_before = Pt(0)
    p_spacer.paragraph_format.space_after = Pt(4)

# Helper: Insert Figure with Caption
def add_figure(img_rel_name, caption_text, width_inches=6.2):
    img_path = os.path.join(fig_dir, img_rel_name)
    if os.path.exists(img_path):
        p_img = doc.add_paragraph()
        p_img.alignment = WD_ALIGN_PARAGRAPH.CENTER
        p_img.paragraph_format.space_before = Pt(8)
        p_img.paragraph_format.space_after = Pt(2)
        p_img.paragraph_format.keep_with_next = True
        run_img = p_img.add_run()
        run_img.add_picture(img_path, width=Inches(width_inches))
        
        p_cap = doc.add_paragraph()
        p_cap.alignment = WD_ALIGN_PARAGRAPH.CENTER
        p_cap.paragraph_format.space_before = Pt(2)
        p_cap.paragraph_format.space_after = Pt(10)
        run_cap = p_cap.add_run(caption_text)
        style_run(run_cap, font_name="Calibri", size_pt=9.5, italic=True, color=C_SLATE)
    else:
        print(f"Warning: {img_path} not found!")

# Helper: Format Table
def format_custom_table(tbl, col_widths, headers, data, alignment_list=None):
    tbl.alignment = WD_TABLE_ALIGNMENT.CENTER
    # Header row
    hdr_cells = tbl.rows[0].cells
    for i, h_text in enumerate(headers):
        hdr_cells[i].text = h_text
        hdr_cells[i].width = Inches(col_widths[i])
        tcPr = hdr_cells[i]._tc.get_or_add_tcPr()
        shd = parse_xml(f'<w:shd {nsdecls("w")} w:fill="{HEX_NAVY}"/>')
        tcPr.append(shd)
        p = hdr_cells[i].paragraphs[0]
        p.alignment = WD_ALIGN_PARAGRAPH.CENTER
        p.paragraph_format.space_before = Pt(4)
        p.paragraph_format.space_after = Pt(4)
        for r in p.runs:
            style_run(r, font_name="Calibri", size_pt=9.5, bold=True, color=RGBColor(255, 255, 255))
            
    # Data rows
    for r_idx, row_data in enumerate(data):
        row = tbl.add_row()
        cells = row.cells
        bg_color = HEX_ZEBRA if r_idx % 2 == 1 else "FFFFFF"
        for c_idx, val in enumerate(row_data):
            cells[c_idx].text = str(val)
            cells[c_idx].width = Inches(col_widths[c_idx])
            tcPr = cells[c_idx]._tc.get_or_add_tcPr()
            shd = parse_xml(f'<w:shd {nsdecls("w")} w:fill="{bg_color}"/>')
            tcPr.append(shd)
            borders = parse_xml(f'''
                <w:tcBorders {nsdecls('w')}>
                    <w:top w:val="single" w:sz="4" w:space="0" w:color="{HEX_BORDER}"/>
                    <w:left w:val="none"/>
                    <w:bottom w:val="single" w:sz="4" w:space="0" w:color="{HEX_BORDER}"/>
                    <w:right w:val="none"/>
                </w:tcBorders>
            ''')
            tcPr.append(borders)
            p = cells[c_idx].paragraphs[0]
            p.paragraph_format.space_before = Pt(3)
            p.paragraph_format.space_after = Pt(3)
            p.paragraph_format.line_spacing = 1.05
            if alignment_list and c_idx < len(alignment_list):
                p.alignment = alignment_list[c_idx]
            else:
                p.alignment = WD_ALIGN_PARAGRAPH.LEFT
            for r in p.runs:
                style_run(r, font_name="Calibri", size_pt=9, color=C_DARK)
                
    p_spacer = doc.add_paragraph()
    p_spacer.paragraph_format.space_before = Pt(0)
    p_spacer.paragraph_format.space_after = Pt(6)

print("Helper definitions loaded successfully.")

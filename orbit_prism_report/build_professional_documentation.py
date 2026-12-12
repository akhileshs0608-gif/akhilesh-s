import os
import docx
from docx import Document
from docx.shared import Inches, Pt, RGBColor
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.enum.table import WD_TABLE_ALIGNMENT, WD_ALIGN_VERTICAL
from docx.oxml import parse_xml, OxmlElement
from docx.oxml.ns import nsdecls, qn

output_docx = r"C:\Users\deepa\.gemini\antigravity\scratch\orbit_prism_report\ORBIT_PRISM_Professional_Documentation.docx"
fig_dir = r"C:\Users\deepa\.gemini\antigravity\scratch\orbit_prism_report\figures"

doc = Document()

# Set page margins: 0.8 inches on all sides for optimal text density and presentation
for s in doc.sections:
    s.top_margin = Inches(0.8)
    s.bottom_margin = Inches(0.8)
    s.left_margin = Inches(0.8)
    s.right_margin = Inches(0.8)
    s.page_width = Inches(8.5)
    s.page_height = Inches(11.0)

# STRICT COLOR POLICY: ALL TEXT MUST BE 100% BLACK
COLOR_BLACK = RGBColor(0, 0, 0)

# Clean, subtle UI gray shades for backgrounds and borders (never for text)
HEX_HEADER_BG = "E5E7EB"      # Clean cool light gray for table headers
HEX_ZEBRA_BG = "F9FAFB"       # Subtle off-white for alternating table rows
HEX_BORDER = "9CA3AF"         # Clean slate gray border
HEX_CALLOUT_BG = "F3F4F6"     # Light neutral background for callout boxes
HEX_CALLOUT_BORDER = "111827" # Solid dark border for callout emphasis

# Helper: Style Run with guaranteed black font
def r_black(run, font_name="Calibri", size_pt=10.5, bold=False, italic=False):
    run.font.name = font_name
    run.font.size = Pt(size_pt)
    run.bold = bold
    run.italic = italic
    run.font.color.rgb = COLOR_BLACK

# Helper: Add Heading 1
def add_h1(text):
    p = doc.add_paragraph()
    p.paragraph_format.space_before = Pt(18)
    p.paragraph_format.space_after = Pt(4)
    p.paragraph_format.keep_with_next = True
    run = p.add_run(text)
    r_black(run, font_name="Calibri", size_pt=16, bold=True)
    return p

# Helper: Add Heading 2
def add_h2(text):
    p = doc.add_paragraph()
    p.paragraph_format.space_before = Pt(13)
    p.paragraph_format.space_after = Pt(3)
    p.paragraph_format.keep_with_next = True
    run = p.add_run(text)
    r_black(run, font_name="Calibri", size_pt=13, bold=True)
    return p

# Helper: Add Heading 3
def add_h3(text):
    p = doc.add_paragraph()
    p.paragraph_format.space_before = Pt(9)
    p.paragraph_format.space_after = Pt(2)
    p.paragraph_format.keep_with_next = True
    run = p.add_run(text)
    r_black(run, font_name="Calibri", size_pt=11, bold=True)
    return p

# Helper: Add Body Paragraph
def add_p(text, bold_prefix="", space_after=5):
    p = doc.add_paragraph()
    p.paragraph_format.space_before = Pt(0)
    p.paragraph_format.space_after = Pt(space_after)
    p.paragraph_format.line_spacing = 1.15
    p.alignment = WD_ALIGN_PARAGRAPH.JUSTIFY
    if bold_prefix:
        r_pre = p.add_run(bold_prefix + " ")
        r_black(r_pre, font_name="Calibri", size_pt=10.5, bold=True)
    r_body = p.add_run(text)
    r_black(r_body, font_name="Calibri", size_pt=10.5)
    return p

# Helper: Add Bullet Item
def add_bullet(text, bold_prefix=""):
    p = doc.add_paragraph(style='List Bullet')
    p.paragraph_format.space_before = Pt(0)
    p.paragraph_format.space_after = Pt(3)
    p.paragraph_format.line_spacing = 1.12
    if bold_prefix:
        r_pre = p.add_run(bold_prefix + " ")
        r_black(r_pre, font_name="Calibri", size_pt=10, bold=True)
    r_body = p.add_run(text)
    r_black(r_body, font_name="Calibri", size_pt=10)
    return p

# Helper: Callout Box (Black Text, Clean Left Border)
def add_callout(title, text):
    tbl = doc.add_table(rows=1, cols=1)
    tbl.alignment = WD_TABLE_ALIGNMENT.CENTER
    cell = tbl.cell(0, 0)
    cell.width = Inches(6.9)
    tcPr = cell._tc.get_or_add_tcPr()
    
    tcBorders = parse_xml(f'''
        <w:tcBorders {nsdecls('w')}>
            <w:top w:val="none"/>
            <w:left w:val="single" w:sz="28" w:space="0" w:color="{HEX_CALLOUT_BORDER}"/>
            <w:bottom w:val="none"/>
            <w:right w:val="none"/>
        </w:tcBorders>
    ''')
    tcPr.append(tcBorders)
    shd = parse_xml(f'<w:shd {nsdecls("w")} w:fill="{HEX_CALLOUT_BG}"/>')
    tcPr.append(shd)
    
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
    p.alignment = WD_ALIGN_PARAGRAPH.JUSTIFY
    
    r_title = p.add_run(f"[{title}] ")
    r_black(r_title, font_name="Calibri", size_pt=10, bold=True)
    r_txt = p.add_run(text)
    r_black(r_txt, font_name="Calibri", size_pt=9.5)
    
    p_spacer = doc.add_paragraph()
    p_spacer.paragraph_format.space_before = Pt(0)
    p_spacer.paragraph_format.space_after = Pt(4)

# Helper: Mathematical Block (Black Text)
def add_math_block(eq_text, label=""):
    tbl = doc.add_table(rows=1, cols=1)
    tbl.alignment = WD_TABLE_ALIGNMENT.CENTER
    cell = tbl.cell(0, 0)
    cell.width = Inches(6.9)
    tcPr = cell._tc.get_or_add_tcPr()
    shd = parse_xml(f'<w:shd {nsdecls("w")} w:fill="FAFAFA"/>')
    tcPr.append(shd)
    borders = parse_xml(f'''
        <w:tcBorders {nsdecls('w')}>
            <w:top w:val="single" w:sz="4" w:space="0" w:color="D1D5DB"/>
            <w:left w:val="single" w:sz="18" w:space="0" w:color="111827"/>
            <w:bottom w:val="single" w:sz="4" w:space="0" w:color="D1D5DB"/>
            <w:right w:val="single" w:sz="4" w:space="0" w:color="D1D5DB"/>
        </w:tcBorders>
    ''')
    tcPr.append(borders)
    p = cell.paragraphs[0]
    p.alignment = WD_ALIGN_PARAGRAPH.CENTER
    p.paragraph_format.space_before = Pt(4)
    p.paragraph_format.space_after = Pt(4)
    run = p.add_run(eq_text)
    r_black(run, font_name="Cambria Math", size_pt=10.5, bold=True)
    if label:
        r_lbl = p.add_run(f"    ({label})")
        r_black(r_lbl, font_name="Calibri", size_pt=9.5, bold=True)
        
    p_spacer = doc.add_paragraph()
    p_spacer.paragraph_format.space_before = Pt(0)
    p_spacer.paragraph_format.space_after = Pt(4)

# Helper: Insert Figure with Black Text Caption
def add_figure(img_rel_name, fig_num_str, fig_caption_str, width_inches=6.3):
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
        p_cap.paragraph_format.space_after = Pt(9)
        
        r_fnum = p_cap.add_run(fig_num_str + ": ")
        r_black(r_fnum, font_name="Calibri", size_pt=9.5, bold=True)
        r_fcap = p_cap.add_run(fig_caption_str)
        r_black(r_fcap, font_name="Calibri", size_pt=9.5, italic=True)
    else:
        print(f"Warning: {img_path} not found!")

# Helper: Professional Table with 100% Black Text
def format_custom_table(tbl, col_widths, headers, data, alignment_list=None):
    tbl.alignment = WD_TABLE_ALIGNMENT.CENTER
    hdr_cells = tbl.rows[0].cells
    for i, h_text in enumerate(headers):
        hdr_cells[i].text = h_text
        hdr_cells[i].width = Inches(col_widths[i])
        tcPr = hdr_cells[i]._tc.get_or_add_tcPr()
        shd = parse_xml(f'<w:shd {nsdecls("w")} w:fill="{HEX_HEADER_BG}"/>')
        tcPr.append(shd)
        borders = parse_xml(f'''
            <w:tcBorders {nsdecls('w')}>
                <w:top w:val="single" w:sz="8" w:space="0" w:color="{HEX_BORDER}"/>
                <w:left w:val="none"/>
                <w:bottom w:val="single" w:sz="12" w:space="0" w:color="111827"/>
                <w:right w:val="none"/>
            </w:tcBorders>
        ''')
        tcPr.append(borders)
        p = hdr_cells[i].paragraphs[0]
        p.alignment = WD_ALIGN_PARAGRAPH.CENTER
        p.paragraph_format.space_before = Pt(4)
        p.paragraph_format.space_after = Pt(4)
        for r in p.runs:
            r_black(r, font_name="Calibri", size_pt=9.5, bold=True)
            
    for r_idx, row_data in enumerate(data):
        row = tbl.add_row()
        cells = row.cells
        bg_color = HEX_ZEBRA_BG if r_idx % 2 == 1 else "FFFFFF"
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
            p.paragraph_format.line_spacing = 1.08
            if alignment_list and c_idx < len(alignment_list):
                p.alignment = alignment_list[c_idx]
            else:
                p.alignment = WD_ALIGN_PARAGRAPH.LEFT
            for r in p.runs:
                r_black(r, font_name="Calibri", size_pt=9.0)
                
    p_spacer = doc.add_paragraph()
    p_spacer.paragraph_format.space_before = Pt(0)
    p_spacer.paragraph_format.space_after = Pt(5)

print("Base setup initialized.")

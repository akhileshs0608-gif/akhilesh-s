import docx
from docx import Document
from docx.shared import Pt, RGBColor
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.oxml import parse_xml
from docx.oxml.ns import nsdecls
import os

paths_to_process = [
    r"C:\Users\deepa\.gemini\antigravity\scratch\orbit_prism_report\ORBIT_PRISM_Full_Project_Report_Updated.docx",
    r"C:\Users\deepa\.gemini\antigravity\scratch\orbit_prism_report\ORBIT_PRISM_Full_Project_Report.docx"
]

for doc_path in paths_to_process:
    if not os.path.exists(doc_path):
        continue
    try:
        doc = Document(doc_path)
        for s in doc.sections:
            s.different_first_page_header_footer = True
            
            # Header
            hdr = s.header
            p_hdr = hdr.paragraphs[0]
            p_hdr.alignment = WD_ALIGN_PARAGRAPH.RIGHT
            p_hdr.text = "ORBIT-PRISM · On-Device TinyML Visual Triage | Kepler Aerospace PS 1.4 | IIST Conscientia 2k26"
            for r in p_hdr.runs:
                r.font.name = "Calibri"
                r.font.size = Pt(8.5)
                r.font.color.rgb = RGBColor(120, 144, 156)
                
            # Footer
            ftr = s.footer
            p_ftr = ftr.paragraphs[0]
            p_ftr.alignment = WD_ALIGN_PARAGRAPH.RIGHT
            p_ftr.text = "" # Clear
            
            r_left = p_ftr.add_run("HackOrbital 2026 Defense Dossier  |  Confidential  |  Page ")
            r_left.font.name = "Calibri"
            r_left.font.size = Pt(8.5)
            r_left.font.color.rgb = RGBColor(120, 144, 156)
            
            fld1 = parse_xml(r'<w:fldChar %s w:fldCharType="begin"/>' % nsdecls('w'))
            instr = parse_xml(r'<w:instrText %s xml:space="preserve"> PAGE </w:instrText>' % nsdecls('w'))
            fld2 = parse_xml(r'<w:fldChar %s w:fldCharType="separate"/>' % nsdecls('w'))
            fld3 = parse_xml(r'<w:fldChar %s w:fldCharType="end"/>' % nsdecls('w'))
            
            r_left._r.append(fld1)
            r_left._r.append(instr)
            r_left._r.append(fld2)
            r_left._r.append(fld3)

        doc.save(doc_path)
        print(f"Headers and dynamic page numbering successfully applied to: {doc_path}")
    except PermissionError:
        print(f"File {doc_path} is currently locked by reader; skipped.")

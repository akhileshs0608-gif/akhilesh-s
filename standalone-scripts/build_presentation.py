import os
import pptx
from pptx import Presentation
from pptx.util import Inches, Pt, Emu
from pptx.enum.text import PP_ALIGN
from pptx.dml.color import RGBColor
from pptx.enum.shapes import MSO_SHAPE_TYPE
import io

template_path = r"C:\Users\deepa\.gemini\antigravity\brain\efed05f5-17d3-4bd0-abfc-7d7e89ec1d71\.user_uploaded\media_1795011813041_338b98b2.pptx"
output_path = r"C:\Users\deepa\.gemini\antigravity\scratch\K_HACKS_4_Submission_TinyML_Triage.pptx"

prs = Presentation(template_path)

# Colors
COLOR_NEON_YELLOW = RGBColor(0xD9, 0xFF, 0x43)
COLOR_WHITE = RGBColor(0xFF, 0xFF, 0xFF)
COLOR_LIGHT_CYAN = RGBColor(0x38, 0xBD, 0xF8)
COLOR_MUTED_GRAY = RGBColor(0x94, 0xA3, 0xB8)
COLOR_AMBER = RGBColor(0xFB, 0xBF, 0x24)

# -------------------------------------------------------------
# SLIDE 1: Title & Cover Slide
# -------------------------------------------------------------
slide1 = prs.slides[0]
for shape in slide1.shapes:
    if shape.has_text_frame and "Team Name" in shape.text_frame.text:
        tf = shape.text_frame
        tf.clear()
        
        # Project Title inside cover
        p0 = tf.paragraphs[0]
        p0.text = "On-Device TinyML Visual Triage & Bandwidth Optimizer"
        p0.font.name = "Arial"
        p0.font.size = Pt(22)
        p0.font.bold = True
        p0.font.color.rgb = COLOR_LIGHT_CYAN
        p0.space_after = Pt(14)
        
        lines = [
            ("Team Name", "Team 5"),
            ("College Name", "College of Engineering Guindy (Anna University)"),
            ("Problem Track", "PS 1.4 - Aerospace / Edge AI / Low-Bandwidth Telemetry")
        ]
        
        for label, val in lines:
            p = tf.add_paragraph()
            p.space_after = Pt(8)
            
            run_lbl = p.add_run()
            run_lbl.text = f"{label:<16}: "
            run_lbl.font.name = "Arial"
            run_lbl.font.size = Pt(16)
            run_lbl.font.bold = True
            run_lbl.font.color.rgb = COLOR_NEON_YELLOW
            
            run_val = p.add_run()
            run_val.text = val
            run_val.font.name = "Arial"
            run_val.font.size = Pt(16)
            run_val.font.bold = False
            run_val.font.color.rgb = COLOR_WHITE

def setup_content_box(slide, top_emu, height_emu, width_emu=Emu(11500000), left_emu=Emu(350000)):
    for shape in list(slide.shapes):
        if shape.has_text_frame and shape.text_frame.text.strip() == "Type Here":
            sp_elem = shape._element
            sp_elem.getparent().remove(sp_elem)
            
    txBox = slide.shapes.add_textbox(left_emu, top_emu, width_emu, height_emu)
    tf = txBox.text_frame
    tf.word_wrap = True
    tf.margin_left = Emu(0)
    tf.margin_top = Emu(0)
    tf.margin_right = Emu(0)
    tf.margin_bottom = Emu(0)
    return tf

# -------------------------------------------------------------
# SLIDE 2: PROBLEM STATEMENT
# -------------------------------------------------------------
slide2 = prs.slides[1]
tf2 = setup_content_box(slide2, top_emu=Emu(1400000), height_emu=Emu(4100000))

p = tf2.paragraphs[0]
p.text = "CRITICAL BOTTLENECK: Most Captured Data Never Reaches Ground"
p.font.name = "Arial"
p.font.size = Pt(18)
p.font.bold = True
p.font.color.rgb = COLOR_LIGHT_CYAN
p.space_after = Pt(14)

bullets_s2 = [
    ("Exploding Data Volume: ", "Earth observation nanosatellites and remote edge platforms capture gigabytes of optical and radar imagery every day."),
    ("Severe Telemetry Constraint: ", "Downlink operates on severely bandwidth-constrained RF links (e.g., 256 kbps S-band to ground station)."),
    ("Tight Orbital Pass Window: ", "A typical LEO ground contact lasts ~10 minutes, moving only ~19 MB total payload per pass (256 kbps ÷ 8 × 600 s)."),
    ("Flawed FIFO Transmission: ", "Traditional systems stream frames sequentially in capture order. High-priority events (wildfires, floods, critical anomalies) get stuck behind redundant, empty scenes (clouds, ocean) and are lost when passes expire.")
]

for title, desc in bullets_s2:
    p = tf2.add_paragraph()
    p.space_after = Pt(10)
    
    r1 = p.add_run()
    r1.text = "•  " + title
    r1.font.name = "Arial"
    r1.font.size = Pt(14)
    r1.font.bold = True
    r1.font.color.rgb = COLOR_NEON_YELLOW
    
    r2 = p.add_run()
    r2.text = desc
    r2.font.name = "Arial"
    r2.font.size = Pt(14)
    r2.font.color.rgb = COLOR_WHITE

# -------------------------------------------------------------
# SLIDE 3: SOLUTION ABSTRACT
# -------------------------------------------------------------
slide3 = prs.slides[2]
tf3 = setup_content_box(slide3, top_emu=Emu(1400000), height_emu=Emu(4100000))

p = tf3.paragraphs[0]
p.text = "PARADIGM SHIFT: Decide onboard what is worth sending, spend bandwidth by confidence."
p.font.name = "Arial"
p.font.size = Pt(17)
p.font.bold = True
p.font.color.rgb = COLOR_LIGHT_CYAN
p.space_after = Pt(14)

pillars = [
    ("01. Edge TinyML Triage: ", "Execute onboard real-time visual classification using an ultra-low-power, INT8-quantized CNN running directly on satellite microcontroller/DSP hardware."),
    ("02. Confidence-Aware Gating: ", "Dynamically determine frame telemetry allocation based on predictive entropy:\n    - Confident Non-Event: Dropped or summarized to a 1-byte telemetry flag (massive bandwidth savings).\n    - Confident Event: High-value Region of Interest (ROI) cropped at mid-quality, omitting empty background.\n    - Uncertain / Ambiguous: Highest quality payload sent first so ground experts can resolve doubt."),
    ("03. Priority-Weighted Downlink: ", "A smart queue prioritizes and packs highest-utility intelligence first into the ~19 MB pass budget instead of wasteful chronological streaming.")
]

for title, desc in pillars:
    p = tf3.add_paragraph()
    p.space_after = Pt(10)
    
    r1 = p.add_run()
    r1.text = "•  " + title
    r1.font.name = "Arial"
    r1.font.size = Pt(14)
    r1.font.bold = True
    r1.font.color.rgb = COLOR_NEON_YELLOW
    
    r2 = p.add_run()
    r2.text = desc
    r2.font.name = "Arial"
    r2.font.size = Pt(13)
    r2.font.color.rgb = COLOR_WHITE

# -------------------------------------------------------------
# SLIDE 4: ARCHITECTURE AND SYSTEM DESIGN
# -------------------------------------------------------------
slide4 = prs.slides[3]
tf4 = setup_content_box(slide4, top_emu=Emu(1600000), height_emu=Emu(3900000))

p = tf4.paragraphs[0]
p.text = "PIPELINE: Optical/Radar Sensor  -->  TinyML Triage  -->  Confidence Gate  -->  Bandwidth Optimizer  -->  Downlink (256 kbps)"
p.font.name = "Arial"
p.font.size = Pt(15)
p.font.bold = True
p.font.color.rgb = COLOR_AMBER
p.space_after = Pt(14)

arch_sections = [
    ("1. Sensor Ingestion & Preprocessing: ", "Raw frame capture (optical or SAR) formatted for streaming MCU pipeline."),
    ("2. Onboard Inference Engine: ", "Quantized INT8 MobileNet / EfficientNet-Lite deployed via TensorFlow Lite for Microcontrollers (TFLite Micro). Fits strict MCU memory bounds (<512 KB RAM)."),
    ("3. Confidence Gating & ROI Cropper: ", "Calibrated threshold engine (monitored via Expected Calibration Error). Generates 1-byte status, ROI bounding coordinates, or marks for escalation."),
    ("4. Knapsack Bandwidth Optimizer: ", "Mathematical priority scheduler fills the time-bounded orbital downlink window (~19 MB payload per 10-minute pass) ordered by value density."),
    ("5. RF Transceiver & Ground Segment: ", "Downlinked via 256 kbps S-band radio. Ground station decodes ROI streams and displays uncertain frames on an operator triage console.")
]

for title, desc in arch_sections:
    p = tf4.add_paragraph()
    p.space_after = Pt(8)
    
    r1 = p.add_run()
    r1.text = "•  " + title
    r1.font.name = "Arial"
    r1.font.size = Pt(13)
    r1.font.bold = True
    r1.font.color.rgb = COLOR_NEON_YELLOW
    
    r2 = p.add_run()
    r2.text = desc
    r2.font.name = "Arial"
    r2.font.size = Pt(13)
    r2.font.color.rgb = COLOR_WHITE

# -------------------------------------------------------------
# SLIDE 5: FEASIBILITY AND UNIQUE SELLING POINTS
# -------------------------------------------------------------
slide5 = prs.slides[4]
tf5 = setup_content_box(slide5, top_emu=Emu(1600000), height_emu=Emu(3900000))

p = tf5.paragraphs[0]
p.text = "PROVEN FEASIBILITY & COMPETITIVE ADVANTAGES"
p.font.name = "Arial"
p.font.size = Pt(16)
p.font.bold = True
p.font.color.rgb = COLOR_LIGHT_CYAN
p.space_after = Pt(12)

points_s5 = [
    ("Microcontroller-Class SWaP Feasibility: ", "Zero dependence on power-hungry GPUs/accelerators. Engineered to run within strict nanosatellite Size, Weight, and Power (SWaP) limits on Cortex-M / RISC-V edge processors."),
    ("Fail-Safe Confidence Calibration: ", "Avoids catastrophic false dismissals. Ambiguous detections are never discarded; instead, calibration models (ECE) route uncertain frames with highest downlink priority."),
    ("10x–50x Effective Bandwidth Gain: ", "Delivers far more scientifically valuable observations per pass over identical radio links by stripping repetitive backgrounds."),
    ("Quantifiable Metrics & Validation: ", "Empirically evaluated for: (1) Events delivered per pass vs FIFO baseline, (2) Bandwidth saved vs classification accuracy, (3) Model latency & RAM footprint.")
]

for title, desc in points_s5:
    p = tf5.add_paragraph()
    p.space_after = Pt(9)
    
    r1 = p.add_run()
    r1.text = "•  " + title
    r1.font.name = "Arial"
    r1.font.size = Pt(13)
    r1.font.bold = True
    r1.font.color.rgb = COLOR_NEON_YELLOW
    
    r2 = p.add_run()
    r2.text = desc
    r2.font.name = "Arial"
    r2.font.size = Pt(13)
    r2.font.color.rgb = COLOR_WHITE

# -------------------------------------------------------------
# SLIDE 6: MARKET STUDY AND BUSINESS MODEL
# -------------------------------------------------------------
slide6 = prs.slides[5]
tf6 = setup_content_box(slide6, top_emu=Emu(1600000), height_emu=Emu(3900000))

p = tf6.paragraphs[0]
p.text = "TARGET MARKET & SUSTAINABLE COMMERCIAL MODEL"
p.font.name = "Arial"
p.font.size = Pt(16)
p.font.bold = True
p.font.color.rgb = COLOR_LIGHT_CYAN
p.space_after = Pt(12)

points_s6 = [
    ("Market Demand & Industry Growth: ", "Global SmallSat and Earth Observation market projected to exceed $15B+ with 10,000+ LEO satellites launching this decade. Downlink congestion is a multi-million-dollar bottleneck."),
    ("Target Segments: ", "Commercial Earth observation constellations (Planet, Spire, Pixxel), disaster management agencies (wildfire/flood early warning), maritime surveillance, and remote defense IoT."),
    ("B2B Embedded Software Licensing: ", "Tiered per-satellite runtime license for satellite bus manufacturers, CubeSat payload integrators, and optical sensor builders."),
    ("Custom Model Tuning & Ground SDK: ", "Recurring revenue via specialized neural network training, quantization pipelines, and mission-tailored ground station decompression / triage dashboards.")
]

for title, desc in points_s6:
    p = tf6.add_paragraph()
    p.space_after = Pt(9)
    
    r1 = p.add_run()
    r1.text = "•  " + title
    r1.font.name = "Arial"
    r1.font.size = Pt(13)
    r1.font.bold = True
    r1.font.color.rgb = COLOR_NEON_YELLOW
    
    r2 = p.add_run()
    r2.text = desc
    r2.font.name = "Arial"
    r2.font.size = Pt(13)
    r2.font.color.rgb = COLOR_WHITE

# -------------------------------------------------------------
# SLIDE 7: RESEARCH AND REFERENCES
# -------------------------------------------------------------
slide7 = prs.slides[6]
tf7 = setup_content_box(slide7, top_emu=Emu(1600000), height_emu=Emu(3900000))

p = tf7.paragraphs[0]
p.text = "BENCHMARKS, DATASETS & TECHNICAL FOUNDATIONS"
p.font.name = "Arial"
p.font.size = Pt(16)
p.font.bold = True
p.font.color.rgb = COLOR_LIGHT_CYAN
p.space_after = Pt(12)

points_s7 = [
    ("Public Satellite Datasets: ", "EuroSAT (Land use / land cover classification) & ESA Copernicus Sentinel-2 multispectral imagery used for training and triage validation."),
    ("Embedded Runtime & Quantization: ", "TensorFlow Lite for Microcontrollers (TFLite Micro) documentation & post-training 8-bit integer quantization benchmarks (Jacob et al.)."),
    ("Model Calibration & Uncertainty: ", "Guo, C., et al. 'On Calibration of Modern Neural Networks' (ICML) – Expected Calibration Error (ECE) metric for reliable confidence gating."),
    ("Link Budget & Communications: ", "CCSDS (Consultative Committee for Space Data Systems) 130.0 Space Data Link Protocols & 256 kbps S-band RF orbital simulation models.")
]

for title, desc in points_s7:
    p = tf7.add_paragraph()
    p.space_after = Pt(9)
    
    r1 = p.add_run()
    r1.text = "•  " + title
    r1.font.name = "Arial"
    r1.font.size = Pt(13)
    r1.font.bold = True
    r1.font.color.rgb = COLOR_NEON_YELLOW
    
    r2 = p.add_run()
    r2.text = desc
    r2.font.name = "Arial"
    r2.font.size = Pt(13)
    r2.font.color.rgb = COLOR_WHITE

# -------------------------------------------------------------
# SLIDE 8: TEAM DETAILS
# -------------------------------------------------------------
slide8 = prs.slides[7]
table_shape = slide8.shapes[5]
table = table_shape.table

team_rows = [
    ["Lead & Edge AI Architect", "[Lead Name]", "ECE / CSE", "III / IV", "College of Engineering Guindy"],
    ["TinyML & Quantization Eng.", "[Member 2]", "AI & DS / CSE", "III / IV", "College of Engineering Guindy"],
    ["Embedded & Firmware Eng.", "[Member 3]", "ECE / EEE", "III / IV", "College of Engineering Guindy"],
    ["Telemetry & Systems Sim.", "[Member 4]", "Aerospace / CSE", "III / IV", "College of Engineering Guindy"],
]

for r_idx, row_data in enumerate(team_rows):
    row = table.rows[r_idx + 1]
    for c_idx, val in enumerate(row_data):
        cell = row.cells[c_idx]
        cell.text = val
        for p in cell.text_frame.paragraphs:
            p.alignment = PP_ALIGN.CENTER
            for r in p.runs:
                r.font.name = "Arial"
                r.font.size = Pt(12)
                r.font.color.rgb = COLOR_WHITE if c_idx != 0 else COLOR_NEON_YELLOW

# -------------------------------------------------------------
# SLIDE 9: THANK YOU & Q&A SLIDE
# -------------------------------------------------------------
blank_layout = prs.slide_layouts[6]
slide9 = prs.slides.add_slide(blank_layout)

# Copy decorative images from slide 1 (background and all logos)
for shape in slide1.shapes:
    if shape.shape_type == MSO_SHAPE_TYPE.PICTURE:
        img_blob = shape.image.blob
        slide9.shapes.add_picture(io.BytesIO(img_blob), shape.left, shape.top, shape.width, shape.height)

# Center Content Box for Thank You
ty_box = slide9.shapes.add_textbox(Emu(1200000), Emu(1700000), Emu(9792000), Emu(3400000))
tf9 = ty_box.text_frame
tf9.word_wrap = True

# Main Thank You
p_ty = tf9.paragraphs[0]
p_ty.text = "THANK YOU!"
p_ty.font.name = "Orbitron"
p_ty.font.size = Pt(56)
p_ty.font.bold = True
p_ty.font.color.rgb = COLOR_NEON_YELLOW
p_ty.alignment = PP_ALIGN.CENTER
p_ty.space_after = Pt(12)

# Subtitle / Impact Motto
p_sub = tf9.add_paragraph()
p_sub.text = "More Science Per Pass. Same Radio Link."
p_sub.font.name = "Arial"
p_sub.font.size = Pt(22)
p_sub.font.bold = True
p_sub.font.color.rgb = COLOR_LIGHT_CYAN
p_sub.alignment = PP_ALIGN.CENTER
p_sub.space_after = Pt(24)

# Q&A Call to Action
p_qa = tf9.add_paragraph()
p_qa.text = "Questions & Discussion"
p_qa.font.name = "Arial"
p_qa.font.size = Pt(18)
p_qa.font.bold = False
p_qa.font.color.rgb = COLOR_WHITE
p_qa.alignment = PP_ALIGN.CENTER
p_qa.space_after = Pt(10)

# Project Reference & Track
p_ref = tf9.add_paragraph()
p_ref.text = "Team 5  |  PS 1.4: On-Device TinyML Visual Triage  |  K! HACKS 4.0"
p_ref.font.name = "Arial"
p_ref.font.size = Pt(14)
p_ref.font.color.rgb = COLOR_MUTED_GRAY
p_ref.alignment = PP_ALIGN.CENTER

prs.save(output_path)
print(f"Presentation successfully updated with Thank You slide at: {output_path}")

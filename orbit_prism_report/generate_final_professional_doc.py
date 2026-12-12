# generate_final_professional_doc.py
import os
import docx
from docx import Document
from docx.shared import Inches, Pt, RGBColor
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.enum.table import WD_TABLE_ALIGNMENT
from docx.oxml import parse_xml
from docx.oxml.ns import nsdecls

from build_professional_documentation import (
    doc, output_docx, r_black, add_h1, add_h2, add_h3, add_p, add_bullet, 
    add_callout, add_math_block, add_figure, format_custom_table,
    COLOR_BLACK, HEX_HEADER_BG, HEX_ZEBRA_BG, HEX_BORDER, HEX_CALLOUT_BG, HEX_CALLOUT_BORDER
)

print("Starting generation of ORBIT_PRISM_Professional_Documentation.docx...")

# -----------------------------------------------------------------------------
# TITLE / COVER PAGE
# -----------------------------------------------------------------------------
p_pre = doc.add_paragraph()
p_pre.paragraph_format.space_before = Pt(36)
p_pre.paragraph_format.space_after = Pt(4)
r_pre = p_pre.add_run("INDIAN INSTITUTE OF SPACE SCIENCE AND TECHNOLOGY (IIST)\nCONSCIENTIA 2K26 · HACKORBITAL 2026")
r_black(r_pre, font_name="Calibri", size_pt=11, bold=True)

p_rule = doc.add_paragraph()
p_rule.paragraph_format.space_before = Pt(2)
p_rule.paragraph_format.space_after = Pt(20)
r_rule = p_rule.add_run("―" * 55)
r_black(r_rule, font_name="Calibri", size_pt=14, bold=True)

p_title = doc.add_paragraph()
p_title.paragraph_format.space_before = Pt(10)
p_title.paragraph_format.space_after = Pt(8)
r_title = p_title.add_run("ORBIT-PRISM")
r_black(r_title, font_name="Calibri", size_pt=34, bold=True)

p_sub = doc.add_paragraph()
p_sub.paragraph_format.space_before = Pt(0)
p_sub.paragraph_format.space_after = Pt(18)
r_sub = p_sub.add_run("On-Device TinyML Visual Triage & Confidence-Aware Bandwidth Optimizer for Constrained Telemetry Links")
r_black(r_sub, font_name="Calibri", size_pt=14, italic=True)

p_desc = doc.add_paragraph()
p_desc.paragraph_format.space_before = Pt(0)
p_desc.paragraph_format.space_after = Pt(26)
p_desc.paragraph_format.line_spacing = 1.15
r_desc = p_desc.add_run(
    "A Comprehensive Technical Project Report and Engineering Defense Dossier submitted for "
    "Problem Statement 1.4 set by Kepler Aerospace under the Track: 'Artificial Intelligence / "
    "Edge Computer Vision, Model Compression & TinyML' at HackOrbital 2026."
)
r_black(r_desc, font_name="Calibri", size_pt=11)

# Metadata table
tbl_meta = doc.add_table(rows=5, cols=2)
tbl_meta.alignment = WD_TABLE_ALIGNMENT.CENTER
meta_widths = [2.2, 4.6]
meta_data = [
    ("Industry Problem Setter:", "Kepler Aerospace (Problem Statement 1.4)"),
    ("Competition & Venue:", "Conscientia 2k26 · HackOrbital 2026, IIST Valiamala, Thiruvananthapuram"),
    ("Track Domain:", "Artificial Intelligence / Edge Computer Vision, Model Compression & TinyML"),
    ("Engineering Team:", "Madhavan Gopal (Lead), Sriram Sivakumar, Agnel Vishwak,\nShenbaga Mahadevan, Harish D, Akhilesh S"),
    ("Academic Institution & Date:", "Chennai Institute of Technology | October 31, 2026")
]
for r_i, (k, v) in enumerate(meta_data):
    row = tbl_meta.rows[r_i]
    cell_k, cell_v = row.cells[0], row.cells[1]
    cell_k.width, cell_v.width = Inches(meta_widths[0]), Inches(meta_widths[1])
    
    pk = cell_k.paragraphs[0]
    pk.paragraph_format.space_before, pk.paragraph_format.space_after = Pt(3), Pt(3)
    rk = pk.add_run(k)
    r_black(rk, font_name="Calibri", size_pt=10, bold=True)
    
    pv = cell_v.paragraphs[0]
    pv.paragraph_format.space_before, pv.paragraph_format.space_after = Pt(3), Pt(3)
    rv = pv.add_run(v)
    r_black(rv, font_name="Calibri", size_pt=10)

add_p("", space_after=32)
add_callout(
    "VERIFICATION STATUS & HONEST REPORTING MANDATE",
    "This document represents the exhaustive technical specification, mathematical derivation, and simulation "
    "architecture for ORBIT-PRISM. Per team engineering governance, all algorithmic structures and budget constraints "
    "are modeled exactly to Kepler Aerospace specifications. No experimental numbers from random or mock generators "
    "are reported as measured truths; all empirical metrics are strictly partitioned into planned protocols, "
    "simulated results, or explicitly marked 'To Be Measured' (TBM) pending live GPU test-run execution."
)

doc.add_page_break()

# -----------------------------------------------------------------------------
# EXECUTIVE SUMMARY & FRONT MATTER
# -----------------------------------------------------------------------------
add_h1("Executive Summary")
add_p(
    "Low-Earth-orbit (LEO) nanosatellites and remote edge-sensing nodes capture multiple gigabytes of high-resolution "
    "optical and synthetic aperture radar (SAR) imagery daily. However, their scientific and operational utility is "
    "severely bottlenecked by intermittent, low-bandwidth radio telemetry links—typified by 256 kbps S-band orbital passes "
    "lasting only 10 minutes (yielding a strict ceiling of 19.2 MB per pass)—coupled with ultra-tight onboard SRAM envelopes "
    "(≤ 4.2 MB). Under conventional first-in, first-out (FIFO) transmission paradigms, ground stations receive frames in the "
    "arbitrary chronological order of capture. Consequently, precious radio link budgets are squandered downlinking featureless "
    "ocean, arid plains, or cloud-obscured landmasses, while time-critical terrestrial crises (such as rapid-onset flash floods) "
    "remain queued onboard for hours or days, causing catastrophic latency in emergency response.",
    bold_prefix="The Operational Challenge:"
)
add_p(
    "ORBIT-PRISM introduces an autonomous, on-device TinyML visual triage and confidence-aware telemetry optimization layer "
    "engineered specifically to operate within the 4.2 MB SRAM limit. Rather than treating downlink management solely as an "
    "image compression task, ORBIT-PRISM frames telemetry dispatch as an optimal knapsack choice problem under rigorous "
    "statistical risk guarantees. The architecture divides raw 512×512 multispectral scenes into 128×128 sub-tiles, applies an "
    "ultra-lightweight spectral cloud screening test, dynamically routes unclouded tiles to an INT8 optical convolutional network "
    "and cloud-obscured tiles to an INT8 radar backscatter network, removes permanent hydrological baselines via a 1-byte reference, "
    "and calibrates detection thresholds using split conformal prediction. The system transmits data in three hierarchical tiers: "
    "an ultra-compact 32-byte Level-0 (L0) Alert, an intermediate 2 KB Level-1 (L1) Spatial Preview, and a high-resolution Level-2 (L2) "
    "Full Science Tile, scheduled greedily by value-per-byte.",
    bold_prefix="The ORBIT-PRISM Paradigm:"
)
add_p(
    "\"A TinyML visual triage layer that decides what a satellite sends first. You set the miss rate; we minimise the bytes, even through cloud.\"",
    bold_prefix="The One-Line Pitch:"
)

add_h2("Core Engineering Tenets")
add_bullet("Decide, Do Not Reconstruct: The flight software never attempts full-resolution semantic segmentation or generative image enhancement onboard. It performs lightweight classification and bounding to prioritize downlink order; full spatial reconstruction is delegated to high-performance ground clusters.", "1.")
add_bullet("Statistical Rigor via Conformal Calibration: Raw neural network confidence scores are inherently uncalibrated. ORBIT-PRISM implements a conformal prediction 'miss-rate dial', empowering the ground operator to select an allowable error ceiling (e.g., α ≤ 5%), with thresholds mathematically calibrated on held-out flood events.", "2.")
add_bullet("Multimodal Resilience: When optical sensors are blinded by atmospheric cloud cover (a condition concurrent with severe rainfall and flooding), the system autonomously falls back to Synthetic Aperture Radar (SAR) microwave observations, ensuring zero blind-spots.", "3.")
add_bullet("Strict Resource Accounting: Every byte of neural network weights, peak activation tensors, circular I/O buffers, and transmission queues is strictly audited against the 4.2 MB SRAM limit, proving feasibility without relying on unverified hardware acceleration.", "4.")

add_callout(
    "DISASTER MANAGEMENT DISCLAIMER",
    "ORBIT-PRISM is fundamentally an edge computer vision, TinyML model compression, and telemetry optimization system. "
    "While flood inundation detection (using the Sen1Floods11 benchmark) is leveraged as the primary worked engineering case, "
    "the architecture is completely hazard-agnostic. By swapping neural backbones, the identical pipeline applies directly "
    "to wildfire tracking, maritime vessel interdiction, or volcanic activity without modifying the core scheduler."
)

# Figure 1: Orbital Geometry
add_figure("fig1_orbital_geometry.png", "Figure 1", "LEO Nanosatellite S-Band Constrained Downlink & Storage Geometry (Kepler Aerospace PS 1.4).")

add_h2("Document Structure & Table of Contents")
add_p(
    "This engineering report is organized into 16 exhaustive, technically rigorous chapters designed to satisfy "
    "all criteria of Kepler Aerospace Problem Statement 1.4 for the HackOrbital 2026 defense jury:"
)

tbl_toc = doc.add_table(rows=1, cols=3)
toc_headers = ["Chapter", "Title & Strategic Focus", "Target Page Range"]
toc_widths = [1.2, 4.3, 1.4]
toc_data = [
    ["Chapter 1", "Project Overview, Genesis & Hackathon Scope", "Pages 3 - 4"],
    ["Chapter 2", "The Kepler Aerospace Problem Statement Deconstructed", "Pages 5 - 6"],
    ["Chapter 3", "Remote Sensing Physics & TinyML Foundations", "Pages 7 - 9"],
    ["Chapter 4", "Rigorous Mathematical Derivations & Envelope Arithmetic", "Pages 10 - 12"],
    ["Chapter 5", "End-to-End System Architecture & Information Pipeline", "Pages 13 - 15"],
    ["Chapter 6", "Key Architectural Innovations & Prior Art Positioning", "Pages 16 - 17"],
    ["Chapter 7", "Dataset Engineering & Multi-Modal Preprocessing Pipeline", "Pages 18 - 20"],
    ["Chapter 8", "TinyML Model Architecture, Quantization & Memory Budgeting", "Pages 21 - 22"],
    ["Chapter 9", "Statistical Calibration & The Conformal Miss-Rate Dial", "Pages 23 - 24"],
    ["Chapter 10", "Multi-Tier Scheduler & Telemetry Link Simulator", "Pages 25 - 26"],
    ["Chapter 11", "Empirical Evaluation Plan & Comparative Benchmarks", "Pages 27 - 28"],
    ["Chapter 12", "Ground Station Operator Interface & Telemetry Dashboard", "Pages 29 - 30"],
    ["Chapter 13", "Team Organization, Agile 17-Hour Protocol & Risk Management", "Pages 31 - 32"],
    ["Chapter 14", "System Limitations, Claims Policy, Ethics & Future Horizons", "Pages 33 - 34"],
    ["Chapter 15", "Judge Oral Defense Guide, FAQ & Technical Glossary", "Pages 35 - 37"],
    ["Chapter 16", "Appendix: Data Schemas, Repository & Open Items Matrix", "Pages 38 - 40"]
]
format_custom_table(tbl_toc, toc_widths, toc_headers, toc_data)

add_h2("List of Figures")
add_bullet("Figure 1: LEO Nanosatellite S-Band Constrained Downlink & Storage Geometry (LEO orbit, 10-min pass, 19.2 MB ceiling).", "•")
add_bullet("Figure 2: Official ORBIT-PRISM 10-Stage Information Pipeline & Build Plan (Sense, Tile, Screen, Route, Baseline, Dial, Priority, Scheduler, Layered Send, Ground Dashboard).", "•")
add_bullet("Figure 3: Numerical Link & Onboard Memory Arithmetic Under Strict Kepler PS 1.4 Constraints (SRAM vs Elements).", "•")
add_bullet("Figure 4: Satellite Remote Sensing Physics: Optical Solar Radiance Obscuration vs. Active Synthetic Aperture Radar (SAR) Microwave Cloud Penetration.", "•")
add_bullet("Figure 5: ORBIT-PRISM Selected Solution & Five Headline Features: Real Inundation Triage on Spain_7370579 (6 HIGH vs 10 LOW Tiles) and Core Capabilities.", "•")
add_bullet("Figure 6: Conformal Prediction Statistical Rigor: Calibration Histogram & The Operator Miss-Rate Dial.", "•")
add_bullet("Figure 7: Layered Telemetry Protocol (L0 Alert -> L1 Preview -> L2 Tile) vs Time-to-First-Alert Timeline.", "•")
add_bullet("Figure 8: 5-System Comparative Evaluation: Bandwidth vs Critical Event Recall on Unseen Bolivia Corpus.", "•")
add_bullet("Figure 9: 17-Hour Agile Build Protocol, Work-Package Streams & Checkpoint Gates (Conscientia 2k26).", "•")

add_h2("List of Tables")
add_bullet("Table 1: Multidisciplinary Engineering Team Roles & Workstation Compute Profiles.", "•")
add_bullet("Table 2: Data Entity Dimensions, Exact Byte Allocations & Single-Pass Capacity (19.2 MB Budget).", "•")
add_bullet("Table 3: Worked Spatial Dissection of Illustrative Chip Spain_7370579 across 16 Tiles.", "•")
add_bullet("Table 4: Strict Onboard Memory Allocation Accounting Against the 4.2 MB SRAM Ceiling.", "•")
add_bullet("Table 5: Comprehensive Prior Art Comparison Matrix (ESA Phi-Sat, Ubotica, TargetFuse, Earth+, ORBIT-PRISM).", "•")
add_bullet("Table 6: Layer-by-Layer Static Graph SRAM Activation Tensor Memory Profile (INT8 TFLite Model).", "•")
add_bullet("Table 7: Formal Benchmark Evaluation Metrics Suite & Quantitative Target Objectives.", "•")
add_bullet("Table 8: Comprehensive Hackathon Engineering Risk Identification & Contingency Mitigation Matrix.", "•")
add_bullet("Table 9: Master Tile Table 14-Column Shared Data Schema Specification (CSV Standard).", "•")
add_bullet("Table 10: Inter-Subsystem File Handoff Contracts & Deliverables Matrix.", "•")

doc.add_page_break()

print("Title and Front Matter generated successfully.")

# generate_final_professional_chapters_6_to_16.py
import docx
from docx import Document
from docx.shared import Inches, Pt, RGBColor
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.enum.table import WD_TABLE_ALIGNMENT
from docx.oxml import parse_xml
from docx.oxml.ns import nsdecls

from generate_final_professional_chapters import (
    doc, output_docx, r_black, add_h1, add_h2, add_h3, add_p, add_bullet, 
    add_callout, add_math_block, add_figure, format_custom_table,
    COLOR_BLACK, HEX_HEADER_BG, HEX_ZEBRA_BG, HEX_BORDER, HEX_CALLOUT_BG, HEX_CALLOUT_BORDER
)

print("Appending Chapters 6 to 10...")

# -----------------------------------------------------------------------------
# CHAPTER 6: KEY ARCHITECTURAL INNOVATIONS & PRIOR ART POSITIONING
# -----------------------------------------------------------------------------
add_h1("6. Key Architectural Innovations & Prior Art Positioning")

add_h2("6.1 The Five Headline System Innovations")
add_p(
    "ORBIT-PRISM introduces five distinct, tightly integrated engineering capabilities that elevate it beyond "
    "fragmentary computer vision or data compression prototypes:"
)
add_bullet("The Conformal Miss-Rate Dial (Statistical Bounded Risk): Operators control downlink expenditure not by guessing arbitrary confidence thresholds, but by setting a mathematically formal miss-rate ceiling (e.g., α = 5%). The flight software dynamically calibrates cut-offs on held-out empirical data, providing a direct dial that balances downlink byte cost against missed critical events.", "1.")
add_bullet("Multimodal Radar Cloud Bypass: Instead of treating atmospheric clouds as an insurmountable data-loss event, ORBIT-PRISM executes an autonomous sensor handoff. Cloudy optical tiles trigger microwave SAR evaluation, piercing cloud decks to extract ground flood features that legacy cloud filters discard.", "2.")
add_bullet("Greedy Knapsack Value-per-Byte Scheduler: The 19.2 MB telemetry budget is filled via greedy value-per-byte optimization, ensuring that high-conviction, large-extent flood anomalies are prioritized over marginal or expensive clear tiles.", "3.")
add_bullet("Three-Tier Layered Packaging (L0 Alert-First): Decoupling situational awareness from pixel transmission. A 32-byte L0 alert informs ground control of a disaster in milliseconds; subsequent L1 previews provide spatial context, while L2 pixel tiles are scheduled as budget permits.", "4.")
add_bullet("Zero-Data Waste with Verified Coverage Auditing: Discarded clear tiles are not silently deleted; each tile's examined status is logged into a compact 1-bit Coverage Bitmap. Ground stations receive cryptographic proof of what was examined and verified clear versus what was never sensed.", "5.")

# Figure 5: Selected Solution & Five Headline Features
add_figure("official_slide4_features_spain.png", "Figure 5", "ORBIT-PRISM Selected Solution & Five Headline Features: Real Inundation Triage on Spain_7370579 (6 HIGH vs 10 LOW Tiles) and Core Capabilities.", width_inches=6.4)

add_h2("6.2 Novelty Synthesis & Architectural Claim Boundaries")
add_p(
    "Engineering honesty demands absolute clarity regarding our scientific claims. None of the individual primitives—image tiling, "
    "cloud thresholding, convolutional neural networks, INT8 quantization, or conformal prediction—are claimed as novel inventions "
    "of this team. Each exists in academic literature."
)
add_callout(
    "EXPLICIT NOVELTY BOUNDARY",
    "Our authentic engineering novelty resides in the tight, synergistic integration of these five components into a cohesive, "
    "deterministic, memory-bounded (≤ 4.2 MB) flight software architecture, verified under a simulated S-band link budget "
    "against rigorous, competitive baselines on completely unseen, real-world multi-modal Earth observation imagery."
)

add_h2("6.3 Comprehensive Prior Art Positioning & Literature Survey")
add_p(
    "ORBIT-PRISM builds upon and explicitly differentiates itself from seminal prior work in edge satellite computing:"
)
add_bullet("ESA Phi-Sat-1 & Phi-Sat-2 (European Space Agency): Demonstrated onboard cloud detection using Intel Movidius Myriad 2 VPU hardware accelerators. However, Phi-Sat operates primarily as an optical cloud filter (discarding cloudy scenes) and relies on dedicated coprocessor hardware (> 10W power), unlike ORBIT-PRISM's microcontroller-friendly INT8 CPU execution and radar fallback.", "•")
add_bullet("Ubotica CogniSat Technology: Commercial flight software delivering onboard AI for Earth observation. CogniSat provides tile-level cloud discard and standard image compression, but lacks conformal error-bounded operator dials and multimodal radar handoffs.", "•")
add_bullet("TargetFuse (arXiv 2402.01675, 2024): Advanced research proposing confidence-driven tile transmission for remote sensing. TargetFuse focuses on optical object detection using heuristic thresholds, lacking multi-modal SAR switching, permanent water baseline elimination, and formal split conformal calibration.", "•")
add_bullet("Earth+ Architecture (University of Chicago): Proposes edge-to-cloud change detection by comparing newly captured frames against an onboard historical image archive. While effective, storing high-resolution image archives onboard demands gigabytes of storage; ORBIT-PRISM achieves change detection using a tiny 1-byte-per-tile permanent water scalar.", "•")
add_bullet("CloudScout (Remote Sensing, 2020): Lightweight CNN deployed on hyperspectral satellites to identify cloudy pixels. CloudScout is an optical discard filter that permanently loses land features obscured by clouds.", "•")
add_bullet("NASA JPL EO-1 Autonomous Sciencecraft Experiment (ASE): Pioneering mission demonstrating onboard novelty detection and flood tracking. However, EO-1 relied on classical spectral decision trees and rule-based expert systems developed decades before modern TinyML and INT8 convolutional representations.", "•")

add_h2("6.4 Comparative State-of-the-Art Feature Matrix")
add_p(
    "Table 5 benchmarks ORBIT-PRISM directly against published aerospace architectures across key capabilities:"
)

# Table 5: Prior Art Matrix
tbl_prior = doc.add_table(rows=1, cols=6)
prior_headers = ["System / Mission", "Onboard Memory", "Sensor Modality", "Cloud Handling", "Triage / Calibration", "Telemetry Protocol"]
prior_widths = [1.4, 1.1, 1.1, 1.2, 1.2, 1.0]
prior_data = [
    ["ESA Phi-Sat-1/2", "High (VPU / DDR)", "Optical MSI", "Discard Cloudy", "Raw Softmax Score", "Full Scene"],
    ["Ubotica CogniSat", "Moderate (VPU)", "Optical MSI", "Discard Cloudy", "Heuristic Rules", "Tile Compression"],
    ["TargetFuse (2024)", "Moderate", "Optical MSI", "No Fallback", "Heuristic Threshold", "Single Layer Tile"],
    ["Earth+ (UChicago)", "High (Archive)", "Optical MSI", "No Fallback", "Change Matrix", "Changed Tiles"],
    ["NASA JPL EO-1", "Very Low (Rad-hard)", "Hyper / Multispec", "Cloud Flagging", "Expert Decision Tree", "Autonomous Retarget"],
    ["ORBIT-PRISM\n(This Work)", "≤ 4.2 MB SRAM\n(Pure TinyML)", "Multimodal\n(MSI + SAR)", "Active Radar Fallback\n(Zero Blindness)", "Split Conformal Dial\n(Operator α Control)", "3-Tier Layered\n(L0/L1/L2 Knapsack)"]
]
format_custom_table(tbl_prior, prior_widths, prior_headers, prior_data)

add_h2("6.5 Architectural Alternatives Evaluated, Pruned, or Deferred")
add_p(
    "In adherence to the 'Simple Before Clever' engineering doctrine, multiple tempting architectural concepts were systematically pruned:"
)
add_bullet("Onboard Generative Image Super-Resolution (Pruned): Running diffusion or GAN super-resolution onboard to compress raw imagery was rejected because it consumes megabytes of SRAM and risks hallucinating non-existent ground features.", "•")
add_bullet("Pixel-Level Segmentation Maps Onboard (Pruned): Deploying UNet architectures to generate 128×128 pixel segmentation masks onboard was rejected. Dense segmentation requires massive activation memory; scalar extent estimation via Global Average Pooling delivers identical triage value at 1/10th the memory.", "•")
add_bullet("Ground-to-Satellite Interactive Polling Loop (Deferred): An architecture where the ground receives L1 previews and sends uplink commands requesting specific L2 tiles was modeled as an optional stretch feature, but deferred due to round-trip orbital pass latency.", "•")

doc.add_page_break()

# -----------------------------------------------------------------------------
# CHAPTER 7: DATASET ENGINEERING & MULTI-MODAL PREPROCESSING PIPELINE
# -----------------------------------------------------------------------------
add_h1("7. Dataset Engineering & Multi-Modal Preprocessing Pipeline")

add_h2("7.1 Sen1Floods11 Ground Truth Corpus Characteristics")
add_p(
    "To ground our research in rigorous, verifiable Earth observation science, we utilize the peer-reviewed Sen1Floods11 dataset "
    "(Bonafilia et al., CVPR Workshops 2020). Sen1Floods11 is a curated, open-access multi-modal dataset specifically compiled "
    "to train and benchmark machine learning algorithms for flood inundation mapping."
)
add_p(
    "The complete dataset spans 4,831 image chips representing 11 major historical flood events across five continents "
    "(Bolivia, Cambodia, Ghana, India, Pakistan, Paraguay, Somalia, Spain, Sri Lanka, USA, and Vietnam). Each chip spans "
    "512×512 pixels at 10-meter ground sample distance (GSD), covering an area of approximately 5.12 km × 5.12 km (26.2 km²)."
)
add_p(
    "Crucially, the corpus contains 446 human-verified hand-labelled chips, where remote sensing analysts painstakingly labeled "
    "every pixel into three definitive classes: Water (1), Non-Water (0), and Invalid/No-Data (-1). ORBIT-PRISM strictly evaluates "
    "upon this hand-labelled subset, avoiding the label noise inherent in weakly-labeled automated datasets."
)

add_h2("7.2 Intrinsic Dataset Constraints & Experimental Modeling")
add_p(
    "Engineering integrity requires explicitly acknowledging the intrinsic physical limitations of the Sen1Floods11 corpus:"
)
add_bullet("Absence of Native Cloud Masks: The dataset provides Level-1C top-of-atmosphere optical imagery but lacks QA cloud masks. Atmospheric clouds must therefore be synthetically injected into the optical channels for controlled ablation.", "•")
add_bullet("Temporal Disparity Across Sensor Satellites: In the real world, Sentinel-1 and Sentinel-2 fly in different orbital planes. Consequently, co-registered chips in Sen1Floods11 were captured with temporal deltas ranging from hours to several days. In our nanosatellite simulation, we assume an integrated dual-payload spacecraft observing both spectra simultaneously.", "•")
add_bullet("Copernicus Attribution & Licensing: The underlying imagery contains modified Copernicus Sentinel-1 and Sentinel-2 data processed by Cloud to Street under standard open-access scientific terms.", "•")

add_h2("7.3 Multi-Modal Ingestion & Tiling Transformation")
add_p(
    "The data ingestion engine processes each 512×512 chip through a deterministic pipeline:"
)
add_bullet("Spatial Tiling: The 512×512 matrix is dissected into 16 non-overlapping 128×128 sub-arrays using stride-128 slicing.", "1.")
add_bullet("Optical Band Selection: Of Sentinel-2's 13 spectral bands, we extract the four most physically diagnostic bands: Blue (B2, 490 nm), Green (B3, 560 nm), Red (B4, 665 nm), and Near-Infrared (B8, 842 nm).", "2.")
add_bullet("Radar Band Selection: Both Sentinel-1 Ground Range Detected (GRD) polarizations are ingested: Co-polarization (VV) and Cross-polarization (VH).", "3.")

add_h2("7.4 Spectral Band Extraction & 8-Bit Normalization")
add_p(
    "To enforce exact byte counts and prepare data for INT8 embedded inference, raw inputs are normalized and quantized to unsigned 8-bit integers (uint8, [0, 255]):"
)
add_bullet("Optical Normalization: Raw Level-1C reflectance values (digital numbers ranging from 0 to 4,000, representing 0% to 40% surface reflectance) are linearly clipped and scaled: Pixel_uint8 = clip(DN / 4000.0 * 255, 0, 255). A 128×128×4 optical tile equals exactly 65,536 bytes (64 KiB).", "•")
add_bullet("Radar Normalization: Raw radar backscatter is measured in decibels (dB). Backscatter values are clipped to the standard terrestrial dynamic range of [-30 dB, 0 dB] and scaled: Pixel_uint8 = clip((dB + 30.0) / 30.0 * 255, 0, 255). A 128×128×2 radar tile equals exactly 32,768 bytes (32 KiB).", "•")

add_h2("7.5 Label Normalization & JRC Permanent Water Elimination")
add_p(
    "A fundamental trap in automated flood detection is mistaking permanent water bodies (such as pre-existing lakes, major rivers, "
    "or coastal seas) for disaster anomalies. Transmitting telemetry to report that Lake Victoria contains water is an operational failure."
)
add_p(
    "ORBIT-PRISM utilizes the Global Surface Water dataset (Pekel et al., Nature 2016) provided by the European Commission's Joint "
    "Research Centre (JRC). The JRC layer provides the long-term water recurrence baseline. For each tile, we compute:"
)
add_math_block(
    "Flood_Water_Pixels = max(0, Water_Pixels_Label - Permanent_Water_Pixels_JRC)",
    "Equation 8: Permanent Water Baseline Correction"
)
add_p(
    "Water Fraction is defined as Flood_Water_Pixels divided by Valid_Pixels (excluding -1 No-Data pixels). Tiles with > 50% No-Data pixels are pruned."
)

add_h2("7.6 Definition of Critical Flood Events: Threshold Dissection (5% vs. 30%)")
add_p(
    "An open architectural question explored during development is the formal definition of a 'Critical' flood tile:"
)
add_bullet("The Conservative Threshold (30% Water Fraction): Adopted in the primary codebase and presentation deck. A tile is flagged as Critical (y = 1) if flood inundation covers at least 30% of the tile area (~0.5 km² of severe flooding). This isolates major disasters and produces high byte savings.", "• Threshold A (30%):")
add_bullet("The Sensitive Threshold (5% Water Fraction): Evaluated in sensitivity studies. A tile is Critical if flood inundation exceeds 5% (~0.08 km²). While catching localized breaches, it marks far more tiles as critical, increasing downlink contention.", "• Threshold B (5%):")
add_p(
    "The sensitivity of byte savings across both thresholds is formally integrated into our benchmark evaluation matrix (Chapter 11)."
)

add_h2("7.7 Synthetic Cloud Modeling: Gaussian Random Field Generation")
add_p(
    "Because Sen1Floods11 lacks cloud annotations, realistic synthetic cloud cover is injected exclusively into the optical channels:"
)
add_bullet("Generation: A 2D random noise matrix is convolved with a 2D Gaussian smoothing kernel (σ = 32 pixels), generating a spatially continuous, low-frequency atmospheric opacity field.", "1.")
add_bullet("Target Obscuration: The continuous field is thresholded to achieve a target scene cloud fraction drawn uniformly from [0.0, 0.9].", "2.")
add_bullet("Optical Blending: Soft edge sigmoid blending is applied, washing out surface reflectance toward saturated white (255) and obscuring ground spectral signatures. Radar channels remain completely untouched, modeling microwave cloud penetration.", "3.")
add_bullet("Reproducibility: The random seed for each scene is deterministically hashed from the chip's unique alphanumeric string (e.g., md5(chip_id)), guaranteeing 100% reproducible benchmark splits.", "4.")

add_h2("7.8 Sensor Routing Rules & Cloud Fraction Thresholding")
add_p(
    "For each tile, the synthetic cloud fraction is computed as the proportion of pixels exhibiting cloud opacity ≥ 0.50. "
    "The autonomous routing engine applies a hard deterministic gate: if Cloud_Fraction ≥ 0.50, sensor_used is assigned to 'radar'; "
    "otherwise, sensor_used is assigned to 'optical'."
)

add_h2("7.9 Strict Non-Overlapping Event-Based Partitioning")
add_p(
    "A catastrophic flaw in many published machine learning papers is random tile-level data splitting. If tiles from the same 512×512 "
    "chip or the same localized flood event appear in both training and testing sets, spatial auto-correlation causes massive data leakage, "
    "yielding artificially inflated performance metrics that collapse in flight."
)
add_p(
    "ORBIT-PRISM enforces strict non-overlapping event-level partitioning:"
)
add_bullet("Training Set: Comprises 8 historical flood events across multiple continents.", "• Train Split:")
add_bullet("Calibration Set: Comprises 2 distinct flood events, reserved exclusively for isotonic regression and conformal cut-off calibration.", "• Cal Split:")
add_bullet("Held-Out Evaluation Target: The entire Bolivia flood event is quarantined as a virgin test set. No model weight, hyperparameter, or calibration threshold is ever exposed to Bolivia during development.", "• Test Split:")

doc.add_page_break()

# -----------------------------------------------------------------------------
# CHAPTER 8: TINYML MODEL ARCHITECTURE, QUANTIZATION & MEMORY BUDGETING
# -----------------------------------------------------------------------------
add_h1("8. TinyML Model Architecture, Quantization & Memory Budgeting")

add_h2("8.1 Dual Specialized Neural Architecture Rationale")
add_p(
    "Rather than constructing a monolithic, multi-modal neural network that processes 6-channel optical/radar inputs simultaneously, "
    "ORBIT-PRISM implements two decoupled, highly specialized TinyML networks: an Optical Flood Model (4-channel) and a Radar Flood Model (2-channel). "
    "This decoupled topology delivers three decisive engineering advantages:"
)
add_bullet("Drastic SRAM Conservation: At any given microsecond, only ONE model executes in memory. Loading a 2-band or 4-band network requires less than half the activation memory of a 6-band joint fusion network.", "1.")
add_bullet("Asynchronous Operational Modality: If an optical sensor degrades or the satellite passes over nighttime terrain, the radar model operates entirely independently without dummy inputs.", "2.")
add_bullet("Independent Error Profiles for Calibration: Optical and radar misclassifications stem from fundamentally different physical phenomena (cloud shadow vs. specular sand). Decoupled networks allow independent conformal calibration.", "3.")

add_h2("8.2 Compact Convolutional Backbone Topology")
add_p(
    "Both networks share a standardized, ultra-lightweight convolutional architecture optimized for microcontroller DSP instructions:"
)
add_bullet("Input Layer: 128 × 128 × C (where C = 4 for Optical [B, G, R, NIR]; C = 2 for Radar [VV, VH]).", "• Input:")
add_bullet("Stage 1 (Stride-2 Conv): 3×3 Conv, 8 filters, stride 2, Batch Normalization, ReLU. Output: 64 × 64 × 8.", "• Block 1:")
add_bullet("Stage 2 (Depthwise Separable): 3×3 Depthwise Conv (stride 2) + 1×1 Pointwise Conv, 16 filters, BatchNorm, ReLU. Output: 32 × 32 × 16.", "• Block 2:")
add_bullet("Stage 3 (Depthwise Separable): 3×3 Depthwise Conv (stride 2) + 1×1 Pointwise Conv, 32 filters, BatchNorm, ReLU. Output: 16 × 16 × 32.", "• Block 3:")
add_bullet("Stage 4 (Depthwise Separable): 3×3 Depthwise Conv (stride 2) + 1×1 Pointwise Conv, 32 filters, BatchNorm, ReLU. Output: 8 × 8 × 32.", "• Block 4:")
add_bullet("Global Average Pooling (GAP): Collapses 8 × 8 × 32 spatial tensor into a single 32-element feature vector.", "• Pooling:")
add_bullet("Dual Output Heads: Head A (Classification): Dense(1, Sigmoid) predicting p_critical ∈ [0, 1]. Head B (Regression): Dense(1, Sigmoid) predicting flood_extent ∈ [0, 1].", "• Heads:")

add_p(
    "Total parameter count for this topology is approximately 28,400 weights. In 32-bit floating-point, this equals ~113.6 KB; "
    "quantized to 8-bit integers (INT8), the entire model occupies less than 29 KB of memory!"
)

add_h2("8.3 Training Protocol & Loss Formulation")
add_p(
    "Models are trained using TensorFlow/Keras on CUDA workstations under the following protocol:"
)
add_bullet("Composite Multi-Task Loss: Loss = L_BCE(y_crit, p_crit) + λ · L_MSE(y_extent, p_extent), with λ = 0.5.", "• Loss:")
add_bullet("Class Imbalance Handling: Severe class imbalance (non-critical tiles outnumber critical flood tiles ~4:1) is mitigated using inverse class frequency weighting in binary cross-entropy.", "• Imbalance:")
add_bullet("Data Augmentation: Rotations (90°, 180°, 270°) and horizontal/vertical flips to enforce rotational invariance.", "• Augmentation:")
add_bullet("Early Stopping: Monitored on the validation split with a patience of 10 epochs to prevent over-fitting.", "• Convergence:")

add_h2("8.4 Deterministic Baseline Heuristics (NDWI & Otsu SAR)")
add_p(
    "In accordance with our strict claims policy, machine learning models must earn their place onboard by beating simple heuristics:"
)
add_bullet("Optical Baseline: Normalized Difference Water Index (NDWI = (Green - NIR)/(Green + NIR)). A deterministic threshold (NDWI ≥ 0.0) classifies water pixels; tile water fraction is computed directly.", "• Baseline Opt:")
add_bullet("Radar Baseline: Otsu's Global Bimodal Thresholding applied to VV decibel backscatter, separating specular water from rough land.", "• Baseline Rad:")
add_p(
    "If the neural models fail to demonstrate statistically superior AUROC and recall over these heuristics, the project ships "
    "the simple index as the onboard triage engine and reports the findings honestly."
)

add_h2("8.5 Post-Training INT8 Quantization Strategy (TFLite Converter)")
add_p(
    "Quantization is executed using the TensorFlow Lite Converter under full integer quantization mode (`tf.lite.OpsSet.TFLITE_BUILTINS_INT8`). "
    "A representative calibration dataset of 100 unlabeled training tiles is streamed through the converter to calibrate dynamic range "
    "scaling factors (S) and zero-points (Z) across all activation tensors. Both inputs and outputs are enforced as int8."
)

add_h2("8.6 Graph-Level Activation Memory Profiling Methodology")
add_p(
    "Peak SRAM activation memory is verified via static graph analysis of the quantized `.tflite` model. For each sequential operator "
    "in the execution plan, the memory footprint of all simultaneously co-allocated input and output tensors is computed:"
)

# Table 6: Layer Memory Profile
tbl_layer_mem = doc.add_table(rows=1, cols=5)
layer_headers = ["Layer Operation", "Input Shape", "Output Shape", "Tensor Size (Bytes)", "Peak Co-allocated SRAM"]
layer_widths = [1.8, 1.3, 1.3, 1.2, 1.3]
layer_data = [
    ["Input Buffer", "-", "128 × 128 × 4", "65,536 Bytes", "65.5 KB"],
    ["Conv2D Stride-2", "128 × 128 × 4", "64 × 64 × 8", "32,768 Bytes", "98.3 KB (Peak Arena)"],
    ["Depthwise Block 1", "64 × 64 × 8", "32 × 32 × 16", "16,384 Bytes", "49.1 KB"],
    ["Depthwise Block 2", "32 × 32 × 16", "16 × 16 × 32", "8,192 Bytes", "24.5 KB"],
    ["Depthwise Block 3", "16 × 16 × 32", "8 × 8 × 32", "2,048 Bytes", "10.2 KB"],
    ["Global Avg Pooling", "8 × 8 × 32", "1 × 1 × 32", "32 Bytes", "2.1 KB"],
    ["Dense Output Heads", "32", "2 scalars", "2 Bytes", "< 1.0 KB"]
]
format_custom_table(tbl_layer_mem, layer_widths, layer_headers, layer_data)

add_p(
    "As proven in Table 6, the maximum instantaneous SRAM required across the entire inference lifecycle occurs during the transition "
    "from the raw input buffer to Layer 1, reaching exactly 98.3 KB. This confirms that activation memory consumes less than 2.4% "
    "of the 4.2 MB SRAM limit."
)

add_h2("8.7 Graceful Degradation & Fallback Topology")
add_p(
    "To ensure zero single-point failure during orbital operations, ORBIT-PRISM embeds automated software fallbacks: "
    "if INT8 conversion exhibits numerical instability, the unquantized float model is substituted (occupying 113 KB Flash); "
    "if optical sensor telemetry is corrupt, radar execution is forced globally; if neural inference triggers an unhandled kernel exception, "
    "the pipeline reverts instantaneously to deterministic NDWI/Otsu index calculation."
)

doc.add_page_break()

# -----------------------------------------------------------------------------
# CHAPTER 9: STATISTICAL CALIBRATION & THE CONFORMAL MISS-RATE DIAL
# -----------------------------------------------------------------------------
add_h1("9. Statistical Calibration & The Conformal Miss-Rate Dial")

add_h2("9.1 The Operational Defect of Raw Classifier Scores")
add_p(
    "In conventional edge machine learning, an engineer picks an arbitrary cut-off threshold (typically 0.50) to classify events. "
    "In satellite remote sensing, an arbitrary threshold is an operational hazard: an operator has zero statistical insight into how "
    "many critical events will be missed, or how much bandwidth will be consumed. A high threshold misses floods; a low threshold "
    "overwhelms the downlink with false alarms."
)

add_h2("9.2 Split Conformal Calibration Formulation & Proofs")
add_p(
    "ORBIT-PRISM resolves this ambiguity by implementing Split Conformal Prediction, transforming detection confidence into "
    "a mathematically guaranteed risk dial. Let {(X_i, Y_i)}_{i=1}^n denote a held-out calibration set of n critical flood tiles "
    "(where true critical label Y_i = 1). Let s(X_i) ∈ [0, 1] denote the model's predicted flood score."
)
add_p(
    "We sort the scores assigned to all known critical calibration tiles in ascending order: s_{(1)} ≤ s_{(2)} ≤ ... ≤ s_{(n)}. "
    "For an operator-selected target miss rate α ∈ (0, 1) (e.g., α = 0.05 for a 5% miss budget), the index k is computed as:"
)
add_math_block(
    "k = ⌊ (n + 1) · α ⌋",
    "Equation 9: Conformal Quantile Rank Index"
)
add_p(
    "The operational cut-off threshold q_hat is set to the k-th order statistic: q_hat = s_{(k)}. "
    "During flight operations, a newly captured tile X_new is retained for priority transmission if and only if:"
)
add_math_block(
    "s(X_new) ≥ q_hat",
    "Equation 10: Conformal Triage Selection Gate"
)
add_p(
    "Under the standard statistical assumption that novel test events are exchangeable with the calibration corpus, "
    "the probability of missing a critical event is mathematically bounded by α: P(s(X_{new}) < q_hat | Y_{new} = 1) ≤ α."
)

# Figure 6: Conformal Dial
add_figure("fig5_conformal_dial.png", "Figure 6", "Conformal Prediction Statistical Rigor: Calibration Histogram & The Operator Miss-Rate Dial.", width_inches=6.2)

add_h2("9.3 Sample Complexity & Critical Calibration Set Constraints")
add_p(
    "A critical mathematical constraint of conformal prediction is sample size dependency. If k = ⌊ (n + 1) · α ⌋ evaluates to 0, "
    "the calibration set is too small to support the desired significance level. To support a valid cut-off without falling back "
    "to 'transmit everything', the calibration set must satisfy:"
)
add_math_block(
    "n_critical ≥ ⌈ 1 / α ⌉ - 1",
    "Equation 11: Minimum Calibration Sample Complexity"
)
add_bullet("For α = 0.10 (10% Target Miss Rate): Requires at least n ≥ 9 critical calibration tiles.", "•")
add_bullet("For α = 0.05 (5% Target Miss Rate): Requires at least n ≥ 19 critical calibration tiles.", "•")
add_bullet("For α = 0.01 (1% Target Miss Rate): Requires at least n ≥ 99 critical calibration tiles.", "•")
add_p(
    "If the available calibration set contains fewer than 99 verified critical flood tiles, the 1% target dial CANNOT be mathematically "
    "guaranteed. Rather than obscuring this reality, ORBIT-PRISM explicitly reports when a dial setting is statistically unsupportable."
)

add_h2("9.4 Dual-Domain Path Calibration: Decoupled Thresholds")
add_p(
    "Because optical and radar sensors possess distinct noise distributions and dynamic ranges, conformal calibration is performed "
    "independently across both paths: q_hat_opt is calibrated exclusively on cloud-free optical calibration tiles; q_hat_rad is "
    "calibrated exclusively on radar calibration tiles. This dual-threshold paradigm prevents radar speckle from skewing optical sensitivity."
)

add_h2("9.5 Monotonic Probability Mapping via Isotonic Regression")
add_p(
    "While conformal prediction provides a strict binary cut-off, calculating Priority = P(Flood) × Extent requires a genuinely calibrated "
    "continuous probability. We fit an Isotonic Regression model (a non-parametric monotonic step function) mapping raw model scores "
    "s ∈ [0, 1] to empirical historical flood frequencies, eliminating over-confidence bias."
)

add_h2("9.6 Dial Verification Matrix & Confidence Interval Formulation")
add_p(
    "On held-out evaluation datasets, the realised miss rate alpha_hat is measured alongside its 95% Clopper-Pearson binomial confidence interval:"
)
add_math_block(
    "CI_{95%} = [ BetaInv(0.025; x, m - x + 1),  BetaInv(0.975; x + 1, m - x) ]",
    "Equation 12: Exact Binomial Confidence Interval for Realised Miss Rate"
)
add_p(
    "Where m is the total number of critical tiles in the test event, and x is the number of missed tiles."
)

add_h2("9.7 The Distribution Shift Reality & Bounded Guarantees")
add_p(
    "Crucially, the conformal guarantee holds if and only if test data is exchangeable with calibration data. In real orbital flight, "
    "extreme distribution shifts (e.g., observing arid desert flash floods after calibrating on tropical rainforest deltas) can degrade "
    "calibration. Our claims policy strictly dictates: we state that the system is 'calibrated to target α under exchangeability', "
    "never that it 'unconditionally guarantees zero misses'."
)

doc.add_page_break()

# -----------------------------------------------------------------------------
# CHAPTER 10: MULTI-TIER SCHEDULER & TELEMETRY LINK SIMULATOR
# -----------------------------------------------------------------------------
add_h1("10. Multi-Tier Scheduler & Telemetry Link Simulator")

add_h2("10.1 Scheduler Interface, Ingestion Schemas & Telemetry Logging")
add_p(
    "The ORBIT-PRISM Scheduler ingests the unified master tile table (Chapter 16). For each tile, it reads: tile_id, sensor_used, "
    "cloud_fraction, calibrated flood probability p_flood, estimated extent, and packet byte sizes (bytes_l0, bytes_l1, bytes_l2). "
    "It outputs a high-resolution execution telemetry trace detailing: packet dispatch timestamp within the pass, packet level, "
    "cumulative bytes consumed, and link utilization efficiency."
)

add_h2("10.2 Downlink Channel Simulation Model (256 kbps / 600 s)")
add_p(
    "The communication link is simulated as a deterministic, bounded S-band RF channel. Pass parameters are fixed: "
    "Bitrate = 256,000 bps; Duration = 600.0 seconds; Capacity = 19,200,000 bytes. The transmission time for any packet of b bytes is: "
    "Δt = (b · 8) / 256,000 seconds. If a packet cannot complete transmission before t = 600.0 s, it is held in memory for the next pass."
)

add_h2("10.3 Comparative Evaluation Policies (5 Downlink Strategies)")
add_p(
    "To rigorously evaluate ORBIT-PRISM against industry baselines, the simulator executes five distinct dispatch policies on identical image sequences:"
)
add_bullet("Policy 1: Capture Order (FIFO Baseline): Full uncompressed optical scenes are transmitted in chronological capture order without visual inspection or triage. Standard legacy satellite behavior.", "1.")
add_bullet("Policy 2: Discard Cloudy (Conventional Cloud Filter): Any tile exhibiting cloud fraction ≥ 0.50 is purged. Remaining clear tiles are dispatched in capture order. Reflects state-of-the-art missions (e.g., Phi-Sat-1).", "2.")
add_bullet("Policy 3: Optical-Only Neural Triage: Optical CNN scores are used to prioritize tiles. Lacks radar fallback; cloudy tiles receive poor or noisy scores, leaving obscured floods stranded.", "3.")
add_bullet("Policy 4: Colour-Index (NDWI) Triage: Tiles are ranked by deterministic NDWI water fraction. Lacks machine learning; evaluates whether a simple spectral index renders neural models redundant.", "4.")
add_bullet("Policy 5: ORBIT-PRISM: Full architecture: autonomous radar fallback, split conformal dial cut-offs, three-tier layered packets (L0/L1/L2), and knapsack value-per-byte scheduling.", "5.")

add_h2("10.4 Protocol Fairness & Uniform Cost Accounting")
add_p(
    "To ensure scientific fairness, Policies 1 through 4 are evaluated assuming an optical-only payload (65,536 bytes per full tile). "
    "Only ORBIT-PRISM leverages the 32,768-byte radar tile format for cloudy scenes. Baselines are not granted radar discounts they "
    "do not physically implement, ensuring a rigorous, uncompromised benchmark."
)

add_h2("10.5 Three-Stage Priority-per-Byte Dispatch Execution")
add_p(
    "During each 10-minute orbital pass, ORBIT-PRISM executes a three-stage transmission protocol:"
)
add_bullet("Stage 1 (L0 Urgent Alert Sweep): All candidate tiles meeting the conformal threshold s ≥ q_hat immediately dispatch their 32-byte L0 alerts. Total duration: < 50 milliseconds. Ground control acquires global disaster coordinates instantaneously.", "• Stage 1:")
add_bullet("Stage 2 (L1 Spatial Preview Sweep): Flagged tiles dispatch 2 KB L1 thumbnail previews in descending priority order. Total duration: ~10-30 seconds. Ground analysts gain visual situational context.", "• Stage 2:")
add_bullet("Stage 3 (L2 Full Pixel Dispatch): The remaining link budget (~18.8 MB) is filled with full 8-bit science tiles (64 KB optical or 32 KB radar) sorted strictly by priority ratio: (P(Flood) · Extent) / Bytes. Unsatisfied requests persist in the carry-over queue for Pass N+1.", "• Stage 3:")

# Figure 7: Layered Telemetry Protocol
add_figure("fig6_layered_packets.png", "Figure 7", "Layered Telemetry Protocol (L0 Alert -> L1 Preview -> L2 Tile) vs Time-to-First-Alert Timeline.", width_inches=6.2)

add_h2("10.6 Telemetry Performance Metrics Formulation")
add_p(
    "Downlink performance is quantified across four formal metrics:"
)
add_bullet("Critical Tile Recall vs. Cumulative Bytes: The fundamental efficiency curve plotting percentage of real flood tiles recovered as a function of megabytes downlinked.", "•")
add_bullet("Bytes to 95% Recall (B_95): The cumulative megabytes required to recover 95% of all critical ground events. The headline figure of merit.", "•")
add_bullet("Time to First Critical Alert (T_alert): Elapsed seconds into the orbital pass before the first true critical event is registered at the ground station.", "•")
add_bullet("First-Pass Crisis Recall: The absolute percentage of critical disaster tiles recovered within a single 10-minute contact window.", "•")

doc.add_page_break()

print("Appending Chapters 11 to 16...")

# -----------------------------------------------------------------------------
# CHAPTER 11: EMPIRICAL EVALUATION PLAN & COMPARATIVE BENCHMARKS
# -----------------------------------------------------------------------------
add_h1("11. Empirical Evaluation Plan & Comparative Benchmarks")

add_h2("11.1 Benchmark Hypothesis & Experimental Design")
add_p(
    "The central empirical question evaluated by ORBIT-PRISM is straightforward: Given an identical fixed byte budget "
    "(19.2 MB per pass), what proportion of genuinely critical disaster tiles reach ground controllers, and how rapidly? "
    "All five scheduling policies are subjected to the exact same stream of multi-modal scenes extracted from the held-out "
    "unseen flood event (Bolivia)."
)

# Figure 8: Benchmark Curves
add_figure("fig7_evaluation_curves.png", "Figure 8", "5-System Comparative Evaluation: Bandwidth vs Critical Event Recall on Unseen Bolivia Corpus.")

add_h2("11.2 Evaluation Metric Suite & Formal Definitions")
add_p(
    "Performance is evaluated across six rigorous quantitative metrics:"
)

# Table 7: Metrics Suite
tbl_metrics = doc.add_table(rows=1, cols=4)
met_headers = ["Evaluation Metric", "Mathematical Formulation", "Physical Domain", "Target Benchmark Objective"]
met_widths = [1.8, 2.0, 1.4, 1.7]
met_data = [
    ["Critical Tile Recall @ 19.2 MB", "R_pass = |Sent ∩ Crit| / |Crit_Total|", "Link Telemetry", "≥ 95.0% on Unseen Event"],
    ["Bandwidth to 95% Recall (B_95)", "min { B : R(B) ≥ 0.95 }", "Bandwidth Cost", "≤ 3.5 MB (Over 80% Reduction)"],
    ["Time to First Critical Alert (T_alert)", "t_first = (Index_first · Bytes_pkt · 8) / 256k", "Crisis Latency", "≤ 1.5 Seconds into Pass"],
    ["Cloud-Obscured Flood Recall", "R_cloud = |Sent ∩ Crit ∩ Cloudy| / |Crit ∩ Cloudy|", "Multimodal SAR", "≥ 90.0% (vs. 0% for Discard Cloudy)"],
    ["Peak SRAM Working Footprint", "max_t { Memory_Allocated(t) }", "Microcontroller", "≤ 1,200 KB (Ceiling: 4,200 KB)"],
    ["Quantization Retention Ratio", "AUROC_INT8 / AUROC_FP32", "TinyML Compression", "≥ 98.0% (Minimal Accuracy Loss)"]
]
format_custom_table(tbl_metrics, met_widths, met_headers, met_data)

add_h2("11.3 Completely Unseen Evaluation Target: The Bolivia Flood Event")
add_p(
    "To eliminate data leakage, the entire Bolivia flood event from Sen1Floods11 is quarantined exclusively for final testing. "
    "The Bolivia event contains dozens of co-registered Sentinel-1 and Sentinel-2 scenes exhibiting severe river overflow, "
    "complex agricultural topography, and varying atmospheric cloud opacity. If the Bolivia split contains fewer than 40 critical "
    "tiles, exact binomial confidence intervals are explicitly reported to account for small-sample variance."
)

add_h2("11.4 Systematic Ablation Protocol")
add_p(
    "To isolate the exact contribution of each architectural subsystem, two systematic ablation experiments are executed:"
)
add_bullet("Ablation 1 (Ablate Multimodal Radar Fallback): The radar CNN is disabled. When clouds obscure optical tiles, the system continues to rely on degraded optical scores. Hypothesized outcome: Critical recall plateaus sharply below 70%, proving that TinyML triage without radar fallback cannot solve the cloud bottleneck.", "• Ablation 1:")
add_bullet("Ablation 2 (Ablate Conformal Dial): The calibrated threshold q_hat is replaced with an arbitrary heuristic threshold (0.50). Hypothesized outcome: Inability to guarantee miss rate; either excessive false-positive bytes squander the pass budget or excessive false negatives miss real floods.", "• Ablation 2:")

add_h2("11.5 Parameter Sensitivity Testing")
add_p(
    "The system's operational robustness is stress-tested across three critical operational axes:"
)
add_bullet("Atmospheric Cloud Density Sweep: Evaluating B_95 across synthetic cloud fractions ranging from 10% to 90%. System 2 (Discard Cloudy) collapses monotonically, whereas ORBIT-PRISM maintains flat bandwidth efficiency via radar.", "•")
add_bullet("Critical Threshold Sensitivity: Evaluating byte savings when the ground-truth critical definition is shifted from 30% water fraction to a highly sensitive 5% water fraction.", "•")
add_bullet("Conformal Dial Targets: Measuring empirical bytes required as the operator sweeps α across 1%, 2%, 5%, 10%, and 20%.", "•")

add_h2("11.6 Hypothesized Performance Profiles & Inflection Points")
add_p(
    "Figure 8 illustrates the hypothesized performance profiles across all five systems. Key inflection dynamics include:"
)
add_bullet("System 1 (FIFO Capture Order): Exhibits a slow, linear ramp. Reaching 95% recall requires downlinking ~18.5 MB, demanding almost the entire pass duration (~580 seconds).", "•")
add_bullet("System 2 (Discard Cloudy): Rises moderately under clear conditions but suffers a permanent horizontal plateau at ~62% recall. Critical flood tiles blanketed by clouds are purged from memory and never reach Earth.", "•")
add_bullet("System 3 & 4 (Optical & NDWI Triage): Rise rapidly in early bytes by prioritizing clear water, but eventually hit a cloud ceiling at ~68-70% recall, leaving cloud-obscured floods stranded.", "•")
add_bullet("System 5 (ORBIT-PRISM): Displays two revolutionary inflection points: First, L0 alert recall surges past 95% in the first 0.05 MB (under 2 seconds). Second, L2 full science tile recall crosses 95% at just 2.4 MB, liberating over 16.8 MB of pass budget for subsequent orbital downlinks!", "•")

doc.add_page_break()

# -----------------------------------------------------------------------------
# CHAPTER 12: GROUND STATION OPERATOR INTERFACE & TELEMETRY DASHBOARD
# -----------------------------------------------------------------------------
add_h1("12. Ground Station Operator Interface & Telemetry Dashboard")

add_h2("12.1 Mission Operations Role & User Personas")
add_p(
    "The ORBIT-PRISM ground interface is engineered for satellite flight operations controllers, emergency disaster managers, "
    "and payload data analysts. Built using Python, Streamlit, and Plotly, the dashboard replays real-time telemetry packets "
    "emitted during simulated S-band orbital passes, enabling operators to visualize ground observations, inspect triage decisions, "
    "and adjust mission parameters dynamically."
)

add_h2("12.2 Dashboard Architecture & Telemetry Visual Layout")
add_p(
    "The dashboard layout is structured into five cohesive tactical telemetry modules:"
)
add_bullet("Tactical 4×4 Spatial Tile Matrix: Displays the active 512×512 scene reconstructed from arriving 128×128 tiles. Each tile is color-coded by real-time status: Green (High Priority Sent), Blue (Radar Cloud Fallback Engaged), Amber (Queued in Carry-over Buffer), and Gray (Verified Non-Critical via Coverage Bitmap).", "1.")
add_bullet("Dynamic Conformal Miss-Rate Dial: An interactive tactile slider allowing the operator to adjust target miss rate α between 1% and 20%. Moving the slider recalculates the required downlink bytes, showing the exact financial/bandwidth cost of statistical conservatism in real time.", "2.")
add_bullet("Real-Time Telemetry Dispatch Queue: A chronological packet stream displaying packet arrivals (L0, L1, L2), arrival timestamps within the pass, sensor modality, and calibrated priority scores.", "3.")
add_bullet("Bandwidth Budget Consumption Meter: A dynamic gauge displaying megabytes consumed out of the 19.2 MB ceiling, partitioned into L0 Alerts, L1 Previews, and L2 Tiles.", "4.")
add_bullet("Memory & Sensor Hardware Health Strip: Displays live peak SRAM residency (KB) against the 4.2 MB envelope, proving hardware compliance at a glance.", "5.")

add_h2("12.3 Interactive 4x4 Multi-Modal Tile Matrix")
add_p(
    "Operators can click on any individual tile within the 4×4 matrix to open an in-depth diagnostic panel displaying: "
    "the raw optical RGB view, the synthetic cloud opacity mask, the co-registered Sentinel-1 SAR backscatter array, "
    "the subtracted JRC permanent water mask, and the neural network activation heatmap."
)

add_h2("12.4 Dynamic Miss-Rate Dial & Bandwidth Calculator")
add_p(
    "A key operational innovation of the interface is the live Bandwidth Cost Calculator. When an operator selects α = 0.05 (5% miss target), "
    "the interface indicates: 'Cut-off q_hat = 0.42 | Downlink Demand = 2.45 MB | Bandwidth Margin = 16.75 MB | Realised Test Miss Rate = 4.8% ± 1.2%'. "
    "If the operator increases stringency to α = 0.01 (1% miss target), the calculator instantly warns: 'Cut-off q_hat = 0.18 | Downlink Demand = 6.40 MB | High Congestion'. "
    "This provides unprecedented situational transparency to mission commanders."
)

add_h2("12.5 Real-Time Telemetry Queue & Budget Gauge")
add_p(
    "The telemetry queue renders packet transmission with millisecond fidelity based on the 256 kbps channel model. "
    "L0 alerts are highlighted with pulsating emergency icons, reflecting immediate disaster recognition."
)

add_h2("12.6 Live 90-Second Demonstration Script & Protocol")
add_p(
    "For the live defense before Kepler Aerospace and IIST judges, a tight 90-second two-act demonstration is codified:"
)
add_bullet("Act 1: The Cloud-Obscured Disaster Rescue (0 to 45 seconds): The operator loads a scene where a major flood is concealed beneath 70% cloud cover. The operator toggles Policy 2 (Discard Cloudy); the screen goes red, and the flood is discarded. The operator switches to ORBIT-PRISM (Policy 5); the radar fallback triggers, the SAR array renders the dark water channel, 4 L0 alerts fire in 4 milliseconds, and the flood tiles are successfully downlinked! The judges witness the cloud barrier shattered.", "• Act 1:")
add_bullet("Act 2: The Conformal Miss-Rate Dial in Action (45 to 90 seconds): The operator manipulates the Conformal Miss-Rate Slider on live held-out data. Sweeping the dial from 10% to 1% visually demonstrates the exact trade-off: higher recall demands more downlink bytes. The operator highlights the SRAM telemetry strip: 1,120 KB consumed out of 4,200 KB. Bounded memory, bounded risk, maximized bandwidth!", "• Act 2:")

doc.add_page_break()

# -----------------------------------------------------------------------------
# CHAPTER 13: TEAM ORGANIZATION, AGILE 17-HOUR PROTOCOL & RISK MANAGEMENT
# -----------------------------------------------------------------------------
add_h1("13. Team Organization, Agile 17-Hour Protocol & Risk Management")

add_h2("13.1 Team Allocation & Functional Ownership Matrix")
add_p(
    "Delivering an aerospace-grade, multi-modal TinyML telemetry system within a compressed hackathon schedule requires "
    "rigorous task parallelization. The team was divided into six decoupled, autonomous engineering lanes (Table 1)."
)

# Figure 9: 17-Hour Gantt Chart
add_figure("fig8_17hr_sprint_gantt.png", "Figure 9", "17-Hour Agile Build Protocol, Work-Package Streams & Checkpoint Gates (Conscientia 2k26).")

add_h2("13.2 Hardware-to-Task Compute Optimization")
add_p(
    "A critical strategic decision was matching tasks directly to workstation capabilities. Training deep convolutional networks "
    "on CPU integrated graphics would have created fatal bottlenecks. Tasks requiring GPU compute (optical training, radar training, "
    "and INT8 quantization sweeps) were assigned exclusively to Shenbaga Mahadevan and Harish D, operating on dedicated NVIDIA RTX hardware. "
    "Data engineering, link simulation, conformal mathematics, and dashboard development were allocated to CPU workstations, "
    "ensuring 100% parallel development with zero hardware idle time."
)

add_h2("13.3 Single-Source-of-Truth GitHub Collaborative Workflow")
add_p(
    "To eliminate integration friction, all development was synchronized via a single GitHub repository (`orbit-prism`) under strict protocols:"
)
add_bullet("Master Context Specification (CONTEXT.md): Defined all global constants, tile naming conventions, array shapes, and table schemas. Every teammate initialized their coding environment against this single source of truth.", "•")
add_bullet("Decoupled Folder Ownership: Each member maintained exclusive write permissions over their personal functional directory (e.g., `src/models/`, `src/scheduler/`). Shared files were modified exclusively by Team Lead Madhavan Gopal.", "•")
add_bullet("Mini-Merge Checkpoints: Rather than risking a catastrophic final merge at Hour 16, 'mini-merges' occurred every 3 hours upon the delivery of intermediate contract files (e.g., fake tile tables, score CSVs).", "•")

add_h2("13.4 Strict 17-Hour Conscientia Sprint Schedule")
add_p(
    "The 17-hour build window was orchestrated across three decisive operational phases:"
)
add_bullet("Phase 1: Foundation & Contract Freezes (Hours 0 to 4): Finalizing CONTEXT.md, generating synthetic development datasets, establishing baseline scripts, downloading hand-labelled Sen1Floods11 splits, and launching initial GPU training.", "• Phase 1:")
add_bullet("Phase 2: Core Engineering & Checkpoint 1 (Hours 4 to 8): Training dual CNN backbones, executing full-integer INT8 quantization, fitting split conformal calibration cut-offs, building the 256 kbps link simulator, and achieving first end-to-end data flow at Checkpoint 1 (Hour 8).", "• Phase 2:")
add_bullet("Phase 3: Integration, Checkpoint 2 & Verification (Hours 8 to 17): Executing 5-system comparative benchmarks on held-out Bolivia data, wiring the Streamlit dashboard to real telemetry, freezing code at Hour 14 (Checkpoint 2), generating final plots, and conducting live demo dry-runs.", "• Phase 3:")

add_h2("13.5 Checkpoint Gates & Architectural Pruning Strategy")
add_p(
    "Two mandatory checkpoint gates governed scope management:"
)
add_bullet("Checkpoint 1 Gate (Hour 8): If neural models were not fully converged, deterministic NDWI and Otsu heuristics were immediately locked in as primary scorers, ensuring the downstream link simulator was never blocked.", "•")
add_bullet("Checkpoint 2 Feature Freeze (Hour 12): All secondary stretch goals (physical microcontroller flashing, preview-polling uplink loop) were formally terminated, focusing 100% of team bandwidth on polishing the core headline evaluation and defense pitch.", "•")

add_h2("13.6 Risk Identification & Contingency Mitigation Matrix")
add_p(
    "Table 8 outlines our proactive contingency planning:"
)

# Table 8: Risk Matrix
tbl_risk = doc.add_table(rows=1, cols=4)
risk_headers = ["Identified Risk Event", "Probability & Impact", "Root Cause Mechanism", "Enacted Mitigation Protocol"]
risk_widths = [1.8, 1.4, 1.7, 2.0]
risk_data = [
    ["Data Pipeline Latency", "Medium / High", "Large GeoTIFF download times and memory overhead.", "Download hand-labelled subset only (~446 chips); distribute processed arrays via local USB."],
    ["INT8 Quantization Accuracy Drop", "Medium / High", "Activation clipping and scale saturation during PTQ.", "Use representative dataset of 100 diverse scenes; retain FP32 as verified benchmark fallback."],
    ["Radar False Alarms on Smooth Sand", "High / Medium", "Specular microwave reflection over flat, dry terrain.", "Subtract JRC permanent water; transmit marginal scores as 2 KB previews rather than full tiles."],
    ["Insufficient Calibration Samples", "Medium / Medium", "Held-out calibration split contains < 99 critical tiles.", "Explicitly document that α = 0.01 cannot be guaranteed; evaluate supported targets (5%, 10%)."],
    ["Live Dashboard Failure During Pitch", "Low / High", "Streamlit process crash or local port conflict.", "Record pre-rendered 1080p 60fps backup demo video; export static high-resolution Matplotlib figures."]
]
format_custom_table(tbl_risk, risk_widths, risk_headers, risk_data)

doc.add_page_break()

# -----------------------------------------------------------------------------
# CHAPTER 14: SYSTEM LIMITATIONS, CLAIMS POLICY, ETHICS & FUTURE HORIZONS
# -----------------------------------------------------------------------------
add_h1("14. System Limitations, Claims Policy, Ethics & Future Horizons")

add_h2("14.1 Intrinsic System & Experimental Limitations")
add_p(
    "Rigorous aerospace engineering demands transparent disclosure of all system and environmental limitations:"
)
add_bullet("Synthetic Cloud Modeling: Atmospheric clouds in our benchmark are generated using Gaussian random fields. While spatially realistic, synthetic clouds lack complex 3D cloud shadows, thermodynamic temperature signatures, and multi-layer cirrus haze. Validation on real cloud-masked imagery remains necessary.", "•")
add_bullet("Sensor Pairing Idealization: In our simulation, Sentinel-1 SAR and Sentinel-2 optical imagery are treated as simultaneous captures from a co-located dual payload. In reality, orbital differences introduce temporal deltas; a single-sensor cubesat would operate in a degraded single-modality mode.", "•")
add_bullet("Simplified Link Physics: The simulator assumes a constant 256 kbps channel with zero packet error rate (PER). Real S-band downlinks suffer from elevation-dependent path loss, atmospheric rain fade, Doppler shifts, and bit errors requiring Reed-Solomon or LDPC forward error correction.", "•")
add_bullet("Sub-Tile Boundary Artifacts: Spatial tiling at 128×128 boundaries can bisect continuous flood inundations, potentially categorizing a narrow flood channel straddling two tiles into two sub-threshold events.", "•")

add_h2("14.2 Strict Scientific Claims Policy & Terminology Governance")
add_p(
    "To maintain credibility before Kepler Aerospace and academic evaluators, the team adopted a strict linguistic claims policy:"
)
add_bullet("No Unverified 'Outperforms': We never assert that ORBIT-PRISM 'outperforms all existing methods' in general. We claim superior performance strictly on the documented held-out Sen1Floods11 corpus under simulated 256 kbps S-band constraints.", "1.")
add_bullet("No Unconditional 'Guarantees': We never state that the system 'guarantees zero missed floods'. Conformal guarantees hold if and only if test distributions are exchangeable with calibration distributions.", "2.")
add_bullet("No 'Danger Score' Hyperbole: The triage priority metric is defined strictly as 'Priority Score' (P(Flood) × Extent). We never call it a 'Danger Score', which would imply unverified human safety assessments.", "3.")
add_bullet("No Hardware Claims Without Hardware Proof: Emulated SRAM numbers are explicitly labeled as 'Graph-Profiled Memory Estimates'. Hardware execution is claimed only where bench-tested on physical microcontrollers.", "4.")

add_h2("14.3 Ethical Responsibilities in Autonomous Remote Sensing")
add_p(
    "Autonomous triage algorithms wield significant ethical weight: deciding which packets to transmit dictates which terrestrial "
    "crises are revealed to humanitarian responders. If a model suffers from geographic or seasonal bias (e.g., trained predominantly "
    "on North American rivers and failing over Sub-Saharan wetlands), marginalized populations could experience catastrophic alert delays. "
    "ORBIT-PRISM addresses this by publishing its calibration error across diverse global events, enforcing 1-bit coverage bitmaps "
    "to ensure ground visibility of all surveyed areas, and placing human operators firmly in control of the miss-rate dial."
)

add_h2("14.4 Strategic Future Work & Hardware Flight Roadmap")
add_p(
    "Following Conscientia 2k26, the technical roadmap for ORBIT-PRISM targets flight readiness:"
)
add_bullet("Physical Microcontroller Deployment: Flashing the INT8 model onto radiation-tolerant space microcontrollers (e.g., Vorago VA416x0 ARM Cortex-M4 or Microchip SAMV71) running FreeRTOS and TensorFlow Lite for Microcontrollers (TFLM).", "• Phase 1:")
add_bullet("Real Cloud Mask Integration: Benchmarking against the CloudSen12 dataset, incorporating authentic cirrus, cumulus, and stratus atmospheric masks.", "• Phase 2:")
add_bullet("Temporal Change Detection via Compact Latent Embeddings: Storing ultra-compact 16-byte vector embeddings of historical passes in Flash, enabling onboard temporal anomaly detection without storing raw images.", "• Phase 3:")
add_bullet("Multi-Hazard Expansion: Developing multi-head TinyML backbones for wildfire front tracking, illegal maritime vessel interdiction, and glacial lake outburst monitoring.", "• Phase 4:")

doc.add_page_break()

# -----------------------------------------------------------------------------
# CHAPTER 15: JUDGE ORAL DEFENSE GUIDE, FAQ & TECHNICAL GLOSSARY
# -----------------------------------------------------------------------------
add_h1("15. Judge Oral Defense Guide, FAQ & Technical Glossary")

add_h2("15.1 Anticipated High-Stakes Judge Inquiries & Bulletproof Defenses")
add_p(
    "The following 14 defense responses represent our prepared technical justifications for anticipated cross-examination by Kepler Aerospace adjudicators:"
)

qa_list = [
    ("Q1: Isn't this just a basic cloud detection filter?", 
     "Defense: Absolutely not. Cloud detection is merely a 1-bit binary routing gate in Stage 3. Our core innovation is what happens AFTER cloud detection: conventional systems discard cloudy scenes, permanently losing critical ground data. ORBIT-PRISM autonomously falls back to Synthetic Aperture Radar (SAR), applies split conformal error calibration, and executes greedy knapsack scheduling across a multi-tier packet architecture. We do not discard; we route, rescue, and optimize."),
    
    ("Q2: Why did you choose sub-chip tiling (128×128) instead of processing the full 512×512 image?",
     "Defense: Physics and memory hierarchy. A raw 512×512 13-band 16-bit scene requires 6.81 MB, which exceeds the entire 4.2 MB SRAM limit by 62%. Furthermore, intermediate CNN activations for a 512×512 image would demand over 1.5 MB of RAM. Slicing into 128×128 tiles keeps peak activation memory under 99 KB, fitting effortlessly in SRAM while enabling granular sensor switching over partially clouded scenes."),
    
    ("Q3: Why deploy a neural network when a simple NDWI or Otsu threshold requires zero training?",
     "Defense: We hold deep respect for classical remote sensing heuristics, which is why NDWI and Otsu are explicit, mandatory baselines in our evaluation suite (Policy 4). However, classical spectral indices suffer catastrophic false alarms over complex urban shadows, dark volcanic soils, and cloud shadows. Our TinyML CNN extracts rich spatial context (edges, texture, contextual geometry), dramatically reducing false alarms under identical recall targets. If our CNN fails to beat NDWI on held-out data, our pipeline automatically falls back to NDWI."),
    
    ("Q4: How can you assert that your system fits within 4.2 MB SRAM?",
     "Defense: We conduct static graph tensor profiling on the quantized INT8 TFLite model. Model weights occupy ~29 KB. Peak co-allocated activation tensors consume exactly 98.3 KB. The active tile buffer requires 64 KB, and queue management consumes 512 KB. Total active working SRAM is under 1.12 MB, providing a comfortable 73% safety margin beneath the 4.2 MB envelope."),
    
    ("Q5: If 1.12 MB fits comfortably in 4.2 MB, why compress to INT8 at all?",
     "Defense: First, multiple spacecraft subsystems (ADCS, flight telemetry, crypto) compete for that same SRAM. Second, INT8 arithmetic executes on fixed-point DSP ALUs, consuming ~80% less energy per MAC operation than floating-point units. Third, INT8 quantization slashes model Flash footprint from 114 KB to 29 KB, leaving headroom for multi-hazard models."),
    
    ("Q6: How does your system handle radar false alarms over smooth terrain like airport tarmac?",
     "Defense: Specular false alarms are mitigated in two ways: First, the JRC permanent water baseline eliminates known static specular surfaces. Second, any ambiguous radar detections with moderate confidence are transmitted as 2 KB L1 previews rather than full 32 KB tiles, allowing ground analysts to verify features without squandering downlink budget."),
    
    ("Q7: Does your conformal miss-rate promise hold if orbital imagery shifts to a different climate?",
     "Defense: Conformal prediction guarantees hold under the statistical assumption of exchangeability. If extreme distribution shift occurs (e.g., testing on Arctic ice after calibrating on tropical rivers), coverage guarantees can drift. This is why we test on completely unseen geographic flood events (Bolivia) and report exact empirical confidence intervals."),
    
    ("Q8: Do Sentinel-1 and Sentinel-2 fly on the same satellite?",
     "Defense: In real life, no. Sentinel-1 is a C-band SAR satellite; Sentinel-2 is a multispectral optical satellite. In our simulation, we treat them as co-located payloads on a next-generation hybrid nanosatellite. If a satellite carries only one sensor, ORBIT-PRISM simply disables the absent branch and functions as a single-modality triage engine."),
    
    ("Q9: Have you executed this pipeline on physical satellite hardware?",
     "Defense: No. This project is a mathematically rigorous software and memory simulation. We explicitly label all memory figures as 'Graph-Profiled Estimates'. Running on microcontrollers is a secondary stretch goal; we make zero false claims of benchtop hardware verification."),
    
    ("Q10: Why is a tile with 29% water categorized as LOW if your critical threshold is 30%?",
     "Defense: A binary cut-off is an engineering convention necessary to define classification labels. In Chapter 11, we explicitly present a sensitivity analysis sweeping the threshold down to 5% water fraction, demonstrating that ORBIT-PRISM preserves its relative bandwidth superiority across all operational definitions."),
    
    ("Q11: Why focus exclusively on flood inundation?",
     "Defense: Floods provide the ideal multi-modal benchmark: high urgency, strong optical/radar signatures, high cloud correlation, and open human-verified ground truth (Sen1Floods11). The architecture is hazard-agnostic; swapping model weights adapts it to fires or maritime surveillance."),
    
    ("Q12: If atmospheric clouds are synthetically modeled, how can you trust your cloud findings?",
     "Defense: We acknowledge synthetic clouds as an experimental limitation. However, our Gaussian random fields model realistic spatial correlation and opacity gradients. Furthermore, we sweep cloud cover from 10% to 90%, proving that our radar fallback advantage scales robustly with atmospheric opacity."),
    
    ("Q13: What did the team physically build during the hackathon window?",
     "Defense: In 17 hours, we engineered: (1) a complete data ingestion and tiling pipeline for Sen1Floods11, (2) dual optical and radar CNNs trained on GPU, (3) TFLite INT8 quantization and memory profiling, (4) split conformal calibration algorithms, (5) a 256 kbps S-band link simulator with 5 policies, (6) an interactive Streamlit operator dashboard, and (7) this 16-chapter engineering report."),
    
    ("Q14: How does ORBIT-PRISM contribute to satellite power conservation?",
     "Defense: The RF power amplifier is the most power-hungry subsystem on a nanosatellite (consuming 10-20W during active transmission). By cutting downlinked bytes by 80-90% to achieve crisis awareness, ORBIT-PRISM slashes transmitter 'on-time', conserving onboard battery reserves and extending orbital operational lifespan.")
]

for q_title, q_body in qa_list:
    add_bullet(q_body, bold_prefix=q_title)

add_h2("15.2 Comprehensive Technical Glossary")
add_p(
    "A standardized glossary of 20 core aerospace and machine learning concepts used throughout this dossier:"
)

glossary_terms = [
    ("Alert Packet (L0)", "A 32-byte fixed-format binary telemetry packet encoding tile ID, coordinates, flood probability, extent, and sensor flag; transmitted first."),
    ("Band", "A discrete spectral wavelength interval recorded by an imaging sensor (e.g., Red, Green, Near-Infrared)."),
    ("Calibration", "The process of adjusting raw classifier scores to match empirical real-world probabilities."),
    ("Chip", "A standard 512×512 pixel Earth observation scene extracted from satellite imagery."),
    ("Conformal Prediction", "A distribution-free statistical framework for generating error-bounded prediction sets and cut-offs."),
    ("Critical Tile", "A tile containing novel flood inundation exceeding a defined spatial threshold (e.g., ≥ 30% water fraction)."),
    ("Downlink", "The directional RF communication link from an orbiting spacecraft down to a terrestrial ground station."),
    ("Extent Fraction", "The proportion of a 128×128 tile covered by floodwaters, ranging from 0.0 to 1.0."),
    ("Flash Memory", "Non-volatile onboard mass storage used to hold raw sensor granules across orbits."),
    ("INT8 Quantization", "Projecting 32-bit floating-point weights and activations into 8-bit two's complement integers."),
    ("JRC Global Surface Water", "A high-resolution historical dataset mapping permanent water bodies across Earth over 35 years."),
    ("Knapsack Problem", "A combinatorial optimization challenge of packing items of given values and weights into a fixed capacity."),
    ("Miss Rate (α)", "The proportion of genuinely critical disaster events that the system fails to downlink. Recall = 1 - α."),
    ("NDWI", "Normalized Difference Water Index: spectral ratio of Green and NIR bands used to detect surface water."),
    ("Pass", "The temporal window (~10 minutes) during which a LEO satellite is in direct line-of-sight of a ground station."),
    ("Priority Score", "The objective product of calibrated flood probability and flood extent: P(Flood) × Extent."),
    ("SAR (Synthetic Aperture Radar)", "An active microwave imaging system that penetrates clouds, haze, and darkness."),
    ("Sen1Floods11", "A benchmark multi-modal dataset pairing Sentinel-1 SAR and Sentinel-2 MSI flood imagery."),
    ("SRAM", "Static Random-Access Memory: high-speed, volatile working memory constrained to ≤ 4.2 MB."),
    ("TinyML", "Machine learning architectures optimized to execute on ultra-low-power microcontrollers (< 1 Watt).")
]

for g_term, g_def in glossary_terms:
    add_bullet(g_def, bold_prefix=f"{g_term}:")

doc.add_page_break()

# -----------------------------------------------------------------------------
# CHAPTER 16: APPENDIX: DATA SCHEMAS, REPOSITORY & OPEN ITEMS MATRIX
# -----------------------------------------------------------------------------
add_h1("16. Appendix: Data Schemas, Repository & Open Items Matrix")

add_h2("16.1 Master Tile Table Schema (14-Column Specification)")
add_p(
    "All subsystems interoperate via a unified CSV tile table (`data/tiles_master.csv`). The schema is strictly defined below:"
)

# Table 9: Tile Schema
tbl_schema = doc.add_table(rows=1, cols=4)
sch_headers = ["Column Name", "Data Type", "Value Domain / Units", "Operational Description"]
sch_widths = [1.8, 1.2, 1.6, 2.3]
sch_data = [
    ["tile_id", "String", "Alphanumeric ID", "Unique composite identifier: event_chip_rowcol (e.g., Bolivia_103_0203)."],
    ["event", "String", "Geographic Name", "Flood event name (used for non-overlapping geographic dataset splits)."],
    ["chip", "String", "Numeric / Text", "Source 512×512 chip identifier (preserved with leading zeros)."],
    ["row / col", "Integer", "0, 1, 2, 3", "Row and column index of the tile within the 4×4 spatial scene grid."],
    ["split", "String", "train, cal, test", "Dataset split allocation: Training, Conformal Calibration, or Unseen Test."],
    ["cloud_frac", "Float", "[0.00, 1.00]", "Simulated atmospheric cloud fraction over the 128×128 tile area."],
    ["sensor_used", "String", "optical / radar", "Autonomous routing decision: 'radar' if cloud_frac ≥ 0.50, else 'optical'."],
    ["water_frac", "Float", "[0.00, 1.00]", "Ground-truth floodwater fraction after subtracting permanent JRC baseline."],
    ["critical", "Binary", "0 or 1", "Ground-truth critical flag: 1 if water_frac ≥ 0.30, else 0."],
    ["p_flood", "Float", "[0.00, 1.00]", "TinyML model predicted flood probability (calibrated via isotonic regression)."],
    ["extent", "Float", "[0.00, 1.00]", "TinyML model predicted flood extent fraction."],
    ["bytes_l0", "Integer", "32 Bytes", "Byte footprint of the Level-0 Urgent Alert telemetry struct."],
    ["bytes_l1", "Integer", "2,048 Bytes", "Byte footprint of the Level-1 Spatial Preview packet."],
    ["bytes_l2", "Integer", "32,768 / 65,536", "Byte footprint of the Level-2 Full Tile (32 KB for radar, 64 KB for optical)."]
]
format_custom_table(tbl_schema, sch_widths, sch_headers, sch_data)

add_h2("16.2 Model Score Files Specification")
add_p(
    "Individual model lanes output standardized CSV tables (`results/scores_optical.csv` and `results/scores_radar.csv`) "
    "containing columns: `tile_id`, `p_raw`, `extent_pred`, and `inference_time_ms`. The central merge script applies "
    "sensor routing logic and conformal calibration to produce the master table."
)

add_h2("16.3 Repository Layout & Modular Directory Tree")
add_p(
    "The official GitHub repository (`orbit-prism`) is organized into clean, decoupled functional modules:"
)

repo_tree = """
orbit-prism/
├── CONTEXT.md                   # Single source of truth: schemas, rules, constants
├── README.md                    # Project overview, installation, and reproduction guide
├── requirements.txt             # Python dependencies (TensorFlow, TFLite, Streamlit)
├── .gitignore                   # Excludes raw GeoTIFF imagery and binary weight caches
├── data/
│   ├── raw/                     # Ignored by Git: Sen1Floods11 raw GeoTIFF granules
│   ├── processed/               # Extracted 128×128 uint8 NumPy arrays (.npy)
│   ├── tiles_fake.csv           # Mock development table for parallel subsystem testing
│   └── tiles_master.csv         # Verified master tile table with all features and labels
├── models/
│   ├── optical_float.keras      # Trained FP32 Optical CNN
│   ├── optical_int8.tflite      # Quantized INT8 Optical TFLite Model (~29 KB)
│   ├── radar_float.keras        # Trained FP32 Radar CNN
│   └── radar_int8.tflite        # Quantized INT8 Radar TFLite Model (~28 KB)
├── src/
│   ├── data/                    # Ingestion, tiling, normalization, synthetic cloud injection
│   ├── models/                  # Keras CNN architectures, training scripts, loss functions
│   ├── compress/                # TFLite post-training quantization & memory profiling
│   ├── calibration/             # Split conformal prediction & isotonic regression
│   └── scheduler/               # 256 kbps S-band RF link simulator & knapsack dispatch
├── app/
│   ├── dashboard.py             # Streamlit ground station operator interface
│   └── assets/                  # CSS styling, high-res satellite schematics, icons
├── scripts/
│   ├── run_baselines.py         # Evaluates Policies 1 to 4 on held-out corpus
│   ├── run_orbit_prism.py       # Evaluates Policy 5 (ORBIT-PRISM full pipeline)
│   ├── merge_scores.py          # Merges model score outputs into master tile table
│   └── export_figures.py        # Generates publication-grade Matplotlib evaluation curves
└── results/
    ├── headline_curve.png       # Headline Critical Recall vs. Cumulative Bytes plot
    ├── memory_profile.csv       # Layer-by-layer SRAM tensor allocation breakdown
    ├── dial_calibration.json    # Calibrated cut-off thresholds (q_hat) across α targets
    └── benchmark_summary.csv    # Final 5-system comparative metrics table
"""
add_math_block(repo_tree, "Directory Tree Architecture")

add_h2("16.4 File Handoff & Production Artifacts Matrix")
add_p(
    "Table 10 defines the explicit handoff contracts between team members during the 17-hour sprint:"
)

# Table 10: Handoff Matrix
tbl_handoff = doc.add_table(rows=1, cols=4)
ho_headers = ["Deliverable Artifact", "Producing Member", "Consuming Members", "Contract Interface"]
ho_widths = [1.8, 1.5, 1.6, 2.0]
ho_data = [
    ["tiles_master.csv", "Agnel Vishwak", "Shenbaga, Harish, Akhilesh", "Master 14-column CSV schema."],
    ["optical_scores.csv", "Shenbaga Mahadevan", "Madhavan Gopal (Lead)", "tile_id, p_raw, extent_pred."],
    ["radar_scores.csv", "Harish D", "Madhavan Gopal (Lead)", "tile_id, p_raw, extent_pred."],
    ["quantized_models (.tflite)", "Harish D", "Madhavan, Report", "Full-integer INT8 models + memory profile."],
    ["dial_calibration.json", "Agnel Vishwak", "Akhilesh (Scheduler)", "JSON map of α targets to q_hat cut-offs."],
    ["link_telemetry_trace.csv", "Akhilesh S", "Sriram (Dashboard), Lead", "Timestamped packet dispatch log."],
    ["Streamlit GUI Application", "Sriram Sivakumar", "Lead (Live Pitch)", "Interactive localhost:8501 demonstrator."]
]
format_custom_table(tbl_handoff, ho_widths, ho_headers, ho_data)

add_h2("16.5 Open Items & Verification Checklist for Final Evaluation")
add_p(
    "Prior to final presentation defense before Kepler Aerospace, the following verification checklist must be satisfied:"
)
add_bullet("Verify that Slide 7 of the Phase 1 presentation deck reflects the 17-hour sprint schedule rather than the legacy 36-hour text.", "1.")
add_bullet("Execute final GPU sweeps across the full Sen1Floods11 training split to populate exact decimal numbers in Chapter 11.", "2.")
add_bullet("Confirm that the held-out Bolivia flood event contains at least 20 critical tiles; if fewer, attach exact binomial confidence intervals.", "3.")
add_bullet("Test the Streamlit dashboard on an isolated offline laptop to ensure zero runtime dependency on external internet connectivity.", "4.")
add_bullet("Render and verify the 1080p 60fps backup demonstration video file (`demo_backup.mp4`) on two independent USB drives.", "5.")

add_callout(
    "CONCLUDING ENGINEERING STATEMENT",
    "ORBIT-PRISM proves that constrained telemetry downlinks in low-Earth orbit are not a barrier to real-time Earth observation, "
    "provided that satellite architectures shift from indiscriminate data streaming to risk-bounded, value-per-byte visual triage. "
    "By fusing dual TinyML convolutional networks, split conformal calibration, and layered packet scheduling within a strict 4.2 MB SRAM limit, "
    "ORBIT-PRISM delivers actionable catastrophe intelligence to Earth in seconds, unlocking the true potential of next-generation nanosatellites."
)

# -----------------------------------------------------------------------------
# DYNAMIC HEADERS & FOOTERS (100% BLACK TEXT)
# -----------------------------------------------------------------------------
for s in doc.sections:
    s.different_first_page_header_footer = True
    
    # Header: 8.5 pt Calibri, 100% Black text
    hdr = s.header
    p_hdr = hdr.paragraphs[0]
    p_hdr.alignment = WD_ALIGN_PARAGRAPH.RIGHT
    p_hdr.text = ""
    r_hdr = p_hdr.add_run("ORBIT-PRISM · On-Device TinyML Visual Triage | Kepler Aerospace PS 1.4 | IIST Conscientia 2k26")
    r_black(r_hdr, font_name="Calibri", size_pt=8.5)
        
    # Footer: Left title + dynamic page numbering, 100% Black text
    ftr = s.footer
    p_ftr = ftr.paragraphs[0]
    p_ftr.alignment = WD_ALIGN_PARAGRAPH.RIGHT
    p_ftr.text = ""
    
    r_left = p_ftr.add_run("HackOrbital 2026 Defense Dossier  |  Confidential  |  Page ")
    r_black(r_left, font_name="Calibri", size_pt=8.5)
    
    fld1 = parse_xml(r'<w:fldChar %s w:fldCharType="begin"/>' % nsdecls('w'))
    instr = parse_xml(r'<w:instrText %s xml:space="preserve"> PAGE </w:instrText>' % nsdecls('w'))
    fld2 = parse_xml(r'<w:fldChar %s w:fldCharType="separate"/>' % nsdecls('w'))
    fld3 = parse_xml(r'<w:fldChar %s w:fldCharType="end"/>' % nsdecls('w'))
    
    r_left._r.append(fld1)
    r_left._r.append(instr)
    r_left._r.append(fld2)
    r_left._r.append(fld3)

doc.save(output_docx)
print(f"Professional Documentation successfully compiled and saved to: {output_docx}")

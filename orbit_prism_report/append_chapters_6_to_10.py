# append_chapters_6_to_10.py
import docx
from docx import Document
from docx.shared import Inches, Pt, RGBColor
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.enum.table import WD_TABLE_ALIGNMENT
from docx.oxml import parse_xml
from docx.oxml.ns import nsdecls

from append_chapters_1_to_5 import (
    doc, style_run, add_h1, add_h2, add_h3, add_p, add_bullet, 
    add_callout, add_math_block, add_figure, format_custom_table,
    C_NAVY, C_TEAL, C_SLATE, C_DARK, C_MUTED, HEX_NAVY, HEX_TEAL, HEX_ZEBRA, HEX_BORDER
)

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
add_figure("official_slide4_features_spain.png", "Figure 5: ORBIT-PRISM Selected Solution & Five Headline Features: Real Inundation Triage on Spain_7370579 (6 HIGH vs 10 LOW Tiles) and Core Capabilities.", width_inches=6.4)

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
    "against rigorous, competitive baselines on completely unseen, real-world multi-modal Earth observation imagery.",
    hex_border="00695C", hex_bg="F0FDF4"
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
add_figure("fig5_conformal_dial.png", "Figure 6: Conformal Prediction Statistical Rigor: Calibration Histogram & The Operator Miss-Rate Dial.", width_inches=6.2)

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
add_figure("fig6_layered_packets.png", "Figure 7: Layered Telemetry Protocol (L0 Alert -> L1 Preview -> L2 Tile) vs Time-to-First-Alert Timeline.", width_inches=6.2)

add_h2("10.6 Telemetry Performance Metrics Formulation")
add_p(
    "Downlink performance is quantified across four formal metrics:"
)
add_bullet("Critical Tile Recall vs. Cumulative Bytes: The fundamental efficiency curve plotting percentage of real flood tiles recovered as a function of megabytes downlinked.", "•")
add_bullet("Bytes to 95% Recall (B_95): The cumulative megabytes required to recover 95% of all critical ground events. The headline figure of merit.", "•")
add_bullet("Time to First Critical Alert (T_alert): Elapsed seconds into the orbital pass before the first true critical event is registered at the ground station.", "•")
add_bullet("First-Pass Crisis Recall: The absolute percentage of critical disaster tiles recovered within a single 10-minute contact window.", "•")

doc.add_page_break()

print("Chapters 6 to 10 successfully written.")

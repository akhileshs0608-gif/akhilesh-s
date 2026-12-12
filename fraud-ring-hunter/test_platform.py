"""
Platform Verification Script for Fraud Ring Hunter.
"""
import sys
from pathlib import Path

# Add project root
proj_dir = Path(__file__).resolve().parent
sys.path.insert(0, str(proj_dir))
if hasattr(sys.stdout, 'reconfigure'):
    sys.stdout.reconfigure(encoding='utf-8')

def run_tests():
    print("==================================================")
    print("1. Testing Data Generation & SQLite Seeding...")
    print("==================================================")
    from data.generator import generate_synthetic_dataset
    stats = generate_synthetic_dataset(num_customers=2200, target_transactions=16000)
    print(f"Data Generation Result: {stats}")
    assert stats["transactions"] >= 15000, "Insufficient transactions"
    assert stats["fraud_rings"] >= 15, "Insufficient fraud rings"

    print("\n==================================================")
    print("2. Testing ML Anomaly Detector (Isolation Forest)...")
    print("==================================================")
    from ml.anomaly_detector import AnomalyDetector
    det = AnomalyDetector()
    det.update_database_anomaly_scores()
    print("ML Anomaly scoring complete!")

    print("\n==================================================")
    print("3. Testing Graph Builder & Pathfinder...")
    print("==================================================")
    from graph.network_builder import NetworkBuilder
    builder = NetworkBuilder()
    G = builder.build_graph_from_db(limit_txns=3000)
    print(f"Graph constructed: {len(G.nodes)} nodes, {len(G.edges)} edges")
    assert len(G.nodes) > 100, "Graph has too few nodes"

    path = builder.find_shortest_collusion_path("C-1100", "C-1101")
    print(f"Collusion path C-1100 -> C-1101: {path}")

    print("\n==================================================")
    print("4. Testing Risk Scorer for FR-1029...")
    print("==================================================")
    from scoring.risk_scorer import FraudRingScorer
    score = FraudRingScorer.calculate_for_ring_id("FR-1029")
    print(f"FR-1029 Score: {score['total_score']} / 100 ({score['tier']})")
    print(f"ASCII Bar: {score['ascii_bar']}")
    assert score["total_score"] >= 70, "FR-1029 score should be high/critical"

    print("\n==================================================")
    print("5. Testing AI Agent & Tool Execution...")
    print("==================================================")
    from agent.investigator import FraudInvestigationAgent
    agent = FraudInvestigationAgent()
    res = agent.query("Why is FR-1029 classified as high risk?")
    print("AI Response Model:", res.get("model_used"))
    print("Trace Steps:", len(res.get("trace", [])))
    print("Response Preview:\n", res["response"][:300])

    print("\n==================================================")
    print("6. Testing PDF SAR Report Generator...")
    print("==================================================")
    from reporting.report_generator import create_fraud_report_pdf
    pdf_bytes = create_fraud_report_pdf("FR-1029", "Test investigator notes")
    print(f"PDF compiled successfully! Size: {len(pdf_bytes)} bytes")
    assert len(pdf_bytes) > 1000, "PDF size too small"

    print("\n==================================================")
    print("7. Testing PyVis Interactive HTML Renderer...")
    print("==================================================")
    from graph.visualizer import render_pyvis_network
    sub_g = builder.get_subgraph_for_ring("FR-1029")
    html_output = render_pyvis_network(sub_g)
    print(f"PyVis HTML rendered! Length: {len(html_output)} characters")
    assert len(html_output) > 500, "PyVis HTML too short"

    print("\n>>> ALL PLATFORM TESTS COMPLETED SUCCESSFULLY! <<<")

if __name__ == "__main__":
    run_tests()

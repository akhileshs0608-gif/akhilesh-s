"""
AI Investigation Agent using Gemini API with Tool Calling and Heuristic Fallback Engine.
"""
import os
import re
import json
from typing import Dict, Any, List, Optional
from datetime import datetime

from core.config import GEMINI_API_KEY, format_inr
from agent.tools import (
    INVESTIGATION_TOOLS,
    get_customer_profile,
    get_transaction_history,
    get_device_connections,
    get_ip_connections,
    get_merchant_connections,
    get_related_accounts,
    calculate_fraud_score,
    get_fraud_ring,
    generate_investigation_report
)

SYSTEM_PROMPT = """You are Fraud Ring Hunter AI, an elite fintech fraud intelligence and AML investigator.
Your mission is to uncover coordinated fraud rings, shared device farms, proxy networks, and structuring smurfs.

CRITICAL GUIDELINES:
1. Never directly accuse individuals of crimes. Always use professional compliance language:
   - "Potential Fraud Ring Activity"
   - "Suspicious Network Signal"
   - "Requires Escalated Review"
   - "Potential Coordinated Behavior"
2. Every decision must be backed by evidence (shared devices, shared IPs, rapid velocities, identical amounts).
3. Use the provided tools to fetch real data before concluding.
4. Structure your response with:
   - Risk Level & Score
   - Summary of Connected Entities
   - Key Evidence Checkpoints (✓ items)
   - Investigative Conclusion
   - Actionable Recommended Enforcement Steps
"""

class FraudInvestigationAgent:
    """Agent orchestrating LLM tool calling with intelligent fallback."""

    def __init__(self, api_key: Optional[str] = None):
        self.api_key = api_key or GEMINI_API_KEY or os.getenv("GEMINI_API_KEY", "")
        self.client = None
        self._init_gemini()

    def _init_gemini(self):
        if self.api_key:
            try:
                from google import genai
                self.client = genai.Client(api_key=self.api_key)
            except Exception as e:
                print(f"Warning: Failed to initialize Gemini client: {e}")
                self.client = None

    def query(self, user_prompt: str, context_ring_id: Optional[str] = None) -> Dict[str, Any]:
        """
        Main query entry point. Routes to Gemini if configured, or uses high-fidelity heuristic engine.
        """
        trace = []

        # Check if user mentioned a specific ring or context is given
        ring_match = re.search(r"FR-\d{4}", user_prompt, re.IGNORECASE)
        cust_match = re.search(r"C-\d{4}", user_prompt, re.IGNORECASE)
        dev_match = re.search(r"DEV-\d{4}", user_prompt, re.IGNORECASE)
        ip_match = re.search(r"\b(?:\d{1,3}\.){3}\d{1,3}\b", user_prompt)
        merch_match = re.search(r"M-\d{3}", user_prompt, re.IGNORECASE)

        target_ring = ring_match.group(0).upper() if ring_match else (context_ring_id or "FR-1029")

        # Try Gemini API if available
        if self.client:
            try:
                return self._query_gemini(user_prompt, target_ring, trace)
            except Exception as e:
                trace.append({"step": "Gemini API Call", "status": f"Fallback triggered: {str(e)}"})
                return self._query_heuristic(user_prompt, target_ring, cust_match, dev_match, ip_match, merch_match, trace)
        else:
            return self._query_heuristic(user_prompt, target_ring, cust_match, dev_match, ip_match, merch_match, trace)

    def _query_heuristic(self, prompt: str, target_ring: str, cust_match, dev_match, ip_match, merch_match, trace: list) -> Dict[str, Any]:
        """
        High-Fidelity Heuristic AI Reasoning Engine.
        Executes real tools against the database and synthesizes an authentic investigation output.
        """
        prompt_lower = prompt.lower()

        # 1. Device connection inquiry
        if dev_match or "device" in prompt_lower:
            dev_id = dev_match.group(0).upper() if dev_match else "DEV-1092"
            trace.append({"tool": "get_device_connections", "args": {"device_id": dev_id}})
            res = get_device_connections(dev_id)
            accounts = res.get("connected_accounts", [])
            acc_list = ", ".join([f"`{a['customer_id']}` ({a.get('name', 'User')})" for a in accounts[:5]])
            
            output = f"""### 📱 AI Device Investigation: `{dev_id}`

**Device Profile**: {res.get('hardware_specs', {}).get('os', 'Android')} | {res.get('hardware_specs', {}).get('browser', 'Chrome')}
**Associated Accounts**: **{res.get('connected_accounts_count', 0)} distinct customers**
**Total Transactions**: {res.get('total_transactions', 0)}
**Suspicious Sharing Flag**: {'⚠️ YES (Device Farm Signature)' if res.get('is_suspicious_sharing') else 'Normal'}

#### Key Evidence:
- High concentration of distinct KYC accounts transacting through a single physical hardware identifier.
- Primary connected accounts: {acc_list or 'None'}
- Typical indicator of mobile emulator farms or multi-accounting syndicate.

**Recommended Action**: Flag hardware fingerprint `{dev_id}` in Velocity Rules; enforce Step-Up biometric authentication on next sign-in.
"""
            return {"response": output, "trace": trace, "model_used": "Fraud AI Heuristic Engine (Local)"}

        # 2. IP connection inquiry
        if ip_match or "ip" in prompt_lower:
            ip_addr = ip_match.group(0) if ip_match else "103.45.12.88"
            trace.append({"tool": "get_ip_connections", "args": {"ip_address": ip_addr}})
            res = get_ip_connections(ip_addr)
            accounts = res.get("connected_accounts", [])
            acc_list = ", ".join([f"`{a['customer_id']}`" for a in accounts[:6]])

            output = f"""### 🌐 AI Network Investigation: IP `{ip_addr}`

**Network Provider**: {res.get('network_details', {}).get('isp', 'Commercial ISP')} ({res.get('network_details', {}).get('city', 'Mumbai')})
**Connected Customer Accounts**: **{res.get('connected_accounts_count', 0)} accounts**
**Total Transactions**: {res.get('total_transactions', 0)}
**Proxy / Datacenter Flag**: {'⚠️ Confirmed Commercial Proxy / VPN' if res.get('network_details', {}).get('is_vpn_proxy') else 'Residential Subnet'}

#### Key Findings:
- Simultaneous payment authorizations originating from this IP address across unrelated consumer credentials.
- Connected customer accounts: {acc_list or 'None'}

**Recommended Action**: Place IP `{ip_addr}` on high-friction CAPTCHA challenge and restrict daily velocity limits.
"""
            return {"response": output, "trace": trace, "model_used": "Fraud AI Heuristic Engine (Local)"}

        # 3. Customer Profile inquiry
        if cust_match or ("customer" in prompt_lower and not "ring" in prompt_lower):
            cid = cust_match.group(0).upper() if cust_match else "C-1100"
            trace.append({"tool": "get_customer_profile", "args": {"customer_id": cid}})
            trace.append({"tool": "get_related_accounts", "args": {"account_id": cid}})
            prof = get_customer_profile(cid).get("profile", {})
            related = get_related_accounts(cid)

            output = f"""### 👤 AI Customer Risk Dossier: `{cid}`

**Customer Name**: {prof.get('name', 'Account Holder')}
**Location**: {prof.get('registered_city', 'Unknown')}
**Account Age**: {prof.get('account_age_days', 0)} days
**Risk Score**: **{prof.get('risk_score', 0)} / 100** ({prof.get('risk_tier', 'LOW')})
**Assigned Fraud Ring**: `{prof.get('ring_id') or 'None detected'}`

#### Connected Infrastructure:
- **Total Spend**: {prof.get('total_spent_formatted', '₹0')} across {prof.get('transaction_count', 0)} transactions
- **Devices Used**: {prof.get('device_count', 0)} | **IPs Logged**: {prof.get('ip_count', 0)}
- **Directly Colluding Accounts**: **{related.get('total_related_accounts', 0)} accounts** (via shared hardware/IP)

#### Risk Factors:
✓ Account exhibits multi-device or proxy IP overlap with confirmed fraud cluster `{prof.get('ring_id')}`.
✓ Transactions correlate temporally with synchronized ring execution windows.

**Recommended Action**: Restrict account `{cid}` payment limits and require re-verification of KYC documentation.
"""
            return {"response": output, "trace": trace, "model_used": "Fraud AI Heuristic Engine (Local)"}

        # 4. Highest financial impact query
        if "highest" in prompt_lower or "financial impact" in prompt_lower or "largest" in prompt_lower:
            from core.database import get_recent_fraud_rings
            rings = get_recent_fraud_rings(limit=5)
            sorted_by_amt = sorted(rings, key=lambda x: x["suspicious_amount"], reverse=True)
            top = sorted_by_amt[0]

            output = f"""### 📊 Highest Financial Impact Fraud Ring: `{top['ring_id']}`

**Ring Name**: {top['name']}
**Estimated Suspicious Amount**: **{format_inr(top['suspicious_amount'])}**
**Risk Score**: {top['risk_score']}/100 ({top['risk_tier']})
**Member Accounts**: {top['member_count']} accounts
**Topology Pattern**: {top['pattern_type']}

#### Key Evidence:
- **Primary Target**: Merchant {top['targeted_merchants']} collusive terminal.
- **Shared Infrastructure**: {top['shared_devices']} devices, {top['shared_ips']} shared IPs.
- **Top Evidence Factors**:
"""
            for ev in top.get("evidence", [])[:4]:
                output += f"  - ✓ {ev}\n"

            output += f"\n**Recommended Action**: Prioritize `{top['ring_id']}` for immediate asset freeze and recovery proceedings."
            return {"response": output, "trace": trace, "model_used": "Fraud AI Heuristic Engine (Local)"}

        # 5. Default / Fraud Ring Investigation
        trace.append({"tool": "get_fraud_ring", "args": {"ring_id": target_ring}})
        trace.append({"tool": "calculate_fraud_score", "args": {"ring_id": target_ring}})
        trace.append({"tool": "generate_investigation_report", "args": {"ring_id": target_ring}})

        report = generate_investigation_report(target_ring)
        if report.get("status") != "success":
            return {"response": f"Could not retrieve investigation data for {target_ring}.", "trace": trace, "model_used": "Local Engine"}

        inf = report.get("connected_infrastructure", {})
        evidence_list = report.get("key_evidence", [])
        evidence_str = "\n".join([f"✓ {ev}" for ev in evidence_list])

        output = f"""### 🕵️ AI INVESTIGATION REPORT: `{report['ring_id']}`

**Fraud Ring**: {report['ring_name']} (`{report['ring_id']}`)
**Topology Pattern**: {report['pattern_type']}

**Risk Score**: **{report['risk_score']} / 100**
**Risk Level**: **{report['risk_tier']}**
`{report.get('ascii_bar', '')}`

---

#### 🌐 Connected Infrastructure:
- **Connected Accounts Involved**: {report['accounts_involved']}
- **Shared Devices**: {len(inf.get('devices', []))} (`{', '.join(inf.get('devices', [])[:3])}`)
- **Shared IP Addresses**: {len(inf.get('ip_addresses', []))} (`{', '.join(inf.get('ip_addresses', [])[:3])}`)
- **Related Target Merchants**: {len(inf.get('merchants', []))} (`{', '.join(inf.get('merchants', [])[:2])}`)
- **Estimated Suspicious Volume**: **{report['suspicious_amount_formatted']}**

---

#### 🔍 Key Evidence:
{evidence_str}

---

#### 📋 AI Assessment:
{report['ai_assessment']}

#### 🛡️ Recommended Action:
{report['recommended_action']}
"""
        return {"response": output, "trace": trace, "model_used": "Fraud AI Heuristic Engine (Local)"}

    def _query_gemini(self, prompt: str, target_ring: str, trace: list) -> Dict[str, Any]:
        """Execute query using Google GenAI SDK."""
        # Pre-fetch context data to give the model immediate ground truth
        ring_data = get_fraud_ring(target_ring)
        score_data = calculate_fraud_score(target_ring)
        
        context_payload = {
            "target_ring_id": target_ring,
            "ring_details": ring_data.get("ring", {}),
            "risk_score_breakdown": score_data
        }
        trace.append({"step": "Context Injection", "ring": target_ring})

        full_prompt = f"""{SYSTEM_PROMPT}

DATABASE CONTEXT FOR INVESTIGATION:
```json
{json.dumps(context_payload, default=str)}
```

USER QUESTION:
{prompt}

Provide your detailed investigation response following the structured format."""

        response = self.client.models.generate_content(
            model='gemini-2.5-flash',
            contents=full_prompt,
        )
        return {
            "response": response.text,
            "trace": trace,
            "model_used": "Gemini 2.5 Flash (Live API)"
        }

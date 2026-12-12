# Fraud Ring Hunter — AI-Powered Coordinated Fraud Detection Platform

[![Python](https://img.shields.io/badge/Python-3.12-blue.svg)](https://www.python.org/)
[![Streamlit](https://img.shields.io/badge/Streamlit-1.58.0-red.svg)](https://streamlit.io/)
[![NetworkX](https://img.shields.io/badge/NetworkX-3.5-orange.svg)](https://networkx.org/)
[![Scikit-Learn](https://img.shields.io/badge/Scikit--Learn-1.9.0-green.svg)](https://scikit-learn.org/)
[![Google GenAI](https://img.shields.io/badge/Google-GenAI%20Gemini-purple.svg)](https://ai.google.dev/)

---

## 1. Project Overview

**Fraud Ring Hunter** is a modern fintech security intelligence platform designed to uncover **coordinated fraud rings** where multiple customers, cards, devices, IP addresses, and merchants are connected and working together.

Traditional fraud detection evaluates transactions in isolation:
> *"Is this individual transaction fraudulent?"*

Fraud Ring Hunter solves the advanced network problem:
> ***"Are multiple seemingly unrelated accounts actually connected and participating in coordinated fraudulent activity?"***

By combining **Heterogeneous Graph Analysis (NetworkX)**, **Unsupervised Machine Learning (Isolation Forest)**, **Granular Risk Scoring (0–100)**, and **Generative AI (Gemini 2.5 Flash with live tools & heuristic fallback)**, the platform identifies hidden payment networks and explains exactly why they are considered suspicious.

---

## 2. Core Architecture

```text
┌────────────────────────────────────────────────────────┐
│                   Payment Stream                       │
│    (16,000+ Transactions, 2,200 Customers, SQLite)     │
└──────────────────────────┬─────────────────────────────┘
                           │
             ┌─────────────┴─────────────┐
             ▼                           ▼
  ┌───────────────────────┐   ┌───────────────────────────┐
  │  ML Anomaly Detection │   │   Graph Network Builder   │
  │  (Isolation Forest +  │   │  (Heterogeneous NetworkX: │
  │   Velocity Features)  │   │   Cust, Dev, IP, Merch)   │
  └──────────┬────────────┘   └─────────────┬─────────────┘
             │                              │
             └─────────────┬────────────────┘
                           ▼
              ┌───────────────────────────┐
              │  Community & Ring Hunter  │
              │ (Bipartite Infrastructure │
              │   Projection Clustering)  │
              └────────────┬──────────────┘
                           ▼
              ┌───────────────────────────┐
              │ 0–100 Composite Scorer    │
              │  (Device: +25, IP: +20,   │
              │   Smurfing: +15, Rapid:15)│
              └────────────┬──────────────┘
                           ▼
              ┌───────────────────────────┐
              │    AI Investigator        │
              │  (Gemini API + 9 Tools +  │
              │   Autonomous Forensics)   │
              └────────────┬──────────────┘
                           ▼
    ┌──────────────────────┴──────────────────────┐
    ▼                                             ▼
┌───────────────────────────────┐   ┌───────────────────────────┐
│ Streamlit Interactive Console │   │    Official SAR Report    │
│  (PyVis Physics Graph, KPIs,  │   │    (Court-Ready Dossier   │
│   Live Surveillance, Chat)    │   │        Export as PDF)     │
└───────────────────────────────┘   └───────────────────────────┘
```

---

## 3. Key Capabilities

### 🔍 Coordinated Fraud Detection
- **Device Farms**: Uncovers 15+ accounts operating through 2–3 physical emulators.
- **Velocity Smurfing**: Pinpoints synchronized bursts of structured amounts (e.g. ₹9,950, ₹9,990) aimed at avoiding reporting thresholds.
- **Card-Mule Networks**: Maps card rotation schemes across multiple identity credentials.
- **Geographic Impossible Velocity**: Detects simultaneous transactions across distant cities via proxy exit nodes.

### 🕸️ Heterogeneous Graph Intelligence
- Visualized using **PyVis** physics simulation and **Plotly**.
- **Collusion Path Finder**: Traces the shortest multi-hop relationship path between any two suspect accounts (e.g. `Customer A → Device X → Customer B`).
- **Entity Ego-Networks**: Instant neighborhood extraction around any customer or hardware identifier.

### 🤖 AI Investigation Agent & Tool Registry
Equipped with 9 tools:
1. `get_customer_profile(customer_id)`
2. `get_transaction_history(customer_id, ring_id)`
3. `get_device_connections(device_id)`
4. `get_ip_connections(ip_address)`
5. `get_merchant_connections(merchant_id)`
6. `get_related_accounts(account_id)`
7. `calculate_fraud_score(ring_id)`
8. `get_fraud_ring(ring_id)`
9. `generate_investigation_report(ring_id)`

*Includes High-Fidelity Heuristic Fallback: Seamlessly works out-of-the-box even without an API key.*

### 📄 Compliance & SAR Reporting
- Compiles official Suspicious Activity Reports (SAR).
- Formats financial exposure in standard Indian Fintech currency (`₹ Lakhs` and `₹ Crores`).
- One-click instant **PDF download** with investigator signature blocks.

### 🎙️ AI Multilingual Voice Narrator
- **4 Languages Supported**: Native voice audio narration in **ಕನ್ನಡ (Kannada)**, **தமிழ் (Tamil)**, **हिन्दी (Hindi)**, and **English**.
- **Every Navigation Page Equipped**: Dedicated audio briefings across Dashboard, Transaction Monitor, Fraud Ring Explorer, Graph Investigation, AI Investigator, Analytics, and Investigation Reports.
- **Interactive Language Prompt**: Voice query asking *"What language do you prefer? Do you want it in English also, or would you prefer Hindi, Tamil, or Kannada?"*.
- **Zero-Clutter Audio**: Plays smoothly in the background without intrusive player widgets, featuring a quick stop button and collapsible transcript.
- **Persistent Selection**: Language preference is globally synchronized across page navigations.

---


## 4. Quickstart Guide

### 1. Installation
```bash
cd C:\Users\deepa\.gemini\antigravity\scratch\fraud-ring-hunter
pip install -r requirements.txt
```

### 2. Configure Environment (Optional)
To enable live Gemini GenAI calls, add your API key in `.env`:
```env
GEMINI_API_KEY=your_gemini_api_key_here
```
*(If left empty, the application uses its built-in local heuristic AI reasoning engine).*

### 3. Launch Application
```bash
streamlit run app.py
```
The application will automatically initialize the database, seed 16,000+ realistic transactions with 18 planted coordinated fraud rings, and train the Isolation Forest anomaly model.

---

## 5. Application Navigation

- **🏠 Dashboard**: Executive summary, KPI cards, timeline charts, and priority ring directory.
- **🔍 Transaction Monitor**: High-throughput transaction stream, anomaly threshold slider, and forensic attribution drawer.
- **🕵️ Fraud Ring Explorer**: Syndicate directory, 0–100 risk meters, and explainable evidence checklists.
- **🕸️ Graph Investigation**: Interactive PyVis force-directed network, customer ego-networks, and collusion path finder.
- **🤖 AI Investigator**: Autonomous multi-tool case dossier generator and live interactive analyst chat.
- **📊 Analytics**: ML anomaly distributions, community size vs risk scatter, and hourly burst heatmaps.
- **📄 Investigation Reports**: SAR dossier preview and downloadable official PDF reports.

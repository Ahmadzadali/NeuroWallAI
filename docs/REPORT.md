# NeuroWallAI — Technical Report

**AI-Powered Network Intrusion Detection System (NIDS)**

---

## 1. Problem Definition

Modern networks face continuous cyber threats: DoS, exploits, reconnaissance, malware, and zero-day patterns. Manual monitoring cannot scale. **NeuroWallAI** automates detection by classifying network flows as benign or malicious using machine learning on the **UNSW-NB15** benchmark dataset, exposed via a real-time API and SOC dashboard.

**Objectives:**
- Binary intrusion detection (Normal vs Attack)
- Attack category estimation
- Risk scoring with confidence
- Live demo for security operations centers

---

## 2. Dataset Explanation

| Property | Value |
|----------|--------|
| Dataset | UNSW-NB15 |
| Training records | 82,332 |
| Testing records | 175,341 |
| Features | 42 (after preprocessing) |
| Attack categories | 10 (9 attacks + Normal) |
| Missing values | None |

**Key features:** duration, protocol, service, connection state, packet/byte counts, TTL, load, jitter, TCP timing, connection statistics.

**Labels:**
- `label`: 0 = Normal, 1 = Attack
- `attack_cat`: Analysis, Backdoor, DoS, Exploits, Fuzzers, Generic, Reconnaissance, Shellcode, Worms, Normal

---

## 3. Data Preprocessing

Pipeline (`src/preprocess.py`):

1. Drop `id` (non-predictive index)
2. Label-encode `proto`, `service`, `state` (fit on train)
3. StandardScaler on numeric columns
4. Save `X_train.npy`, `X_test.npy`, `y_train.npy`, `preprocessor.joblib`

---

## 4. AI Architecture

### 4.1 Random Forest (Baseline)
- 100 trees, max_depth=20, balanced classes
- Input: flat feature vector (42 dims)

### 4.2 CNN
- Conv1D(64) → MaxPool → Conv1D(128) → GlobalAvgPool → Dense
- Input shape: `(features, 1)`

### 4.3 LSTM
- Stacked LSTM(64, 32) on sequence `(1, features)`

### 4.4 CNN + LSTM Hybrid
- Conv1D feature extraction → LSTM temporal modeling

### 4.5 Attack Type Classifier
- Multiclass Random Forest on `attack_cat` for API `attack_type` field

---

## 5. Experimental Results

| Model | Accuracy | F1 (weighted) |
|-------|----------|---------------|
| Random Forest | 90.01% | 90.26% |
| LSTM | 89.23% | 89.50% |
| CNN+LSTM | 90.70% | 90.84% |
| **CNN (best)** | **90.99%** | **91.07%** |

**Best model saved:** `models/best_model.keras`, `models/best_model.h5`

Confusion matrices: `docs/figures/cm_*.png`

Full comparison: `models/model_comparison.json`

---

## 6. System Architecture

```
[UNSW-NB15 CSV] → preprocess → [NumPy arrays]
                      ↓
              Train RF / CNN / LSTM / Hybrid
                      ↓
              compare_models → best_model.keras
                      ↓
              FastAPI (port 8000)
                 /predict  /traffic/live
                      ↓
              React Dashboard (port 5173)
```

**Stack:** Python, TensorFlow, scikit-learn, FastAPI, React, Vite, TailwindCSS, Recharts, Framer Motion.

---

## 7. API Design

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/health` | GET | API + model status |
| `/meta` | GET | Feature metadata |
| `/predict` | POST | Flow features → prediction |
| `/models/comparison` | GET | Accuracy table |
| `/traffic/live` | GET | Synthetic flow + prediction |
| `/traffic/simulate` | GET | Batch demo traffic |

**Predict response:** `is_attack`, `confidence`, `threat_level`, `risk_level`, `attack_type`, `severity`, `model`

---

## 8. Dashboard Features

- SOC layout with sidebar/navbar
- Threat level card, AI confidence gauge
- Live traffic timeline & attack distribution charts
- Global threat map, IP tracking panel
- Real-time activity feed & threat log table
- AI detection panel (POST /predict)
- Sound alert on attack detection
- Model comparison table from API

---

## 9. Demo Scenario

1. Start API: `uvicorn backend.main:app --port 8000`
2. Start UI: `cd frontend && npm run dev`
3. Open Command Center — live traffic auto-scans every 8s
4. AI Detection → Load Attack Sample → Run Detection
5. Observe red alert animation + sound + toast

---

## 10. Conclusion

NeuroWallAI achieves **~91% accuracy** with CNN on UNSW-NB15, outperforming Random Forest and LSTM. The integrated API and dashboard demonstrate a production-style NIDS workflow suitable for academic presentation and SOC demos.

---

## 11. Future Improvements

- Real packet capture (Zeek/Suricata integration)
- WebSocket streaming instead of polling
- Multiclass deep learning end-to-end
- SHAP explainability for analysts
- WPF / mobile clients
- Docker deployment & authentication
- PDF export of this report (`pandoc docs/REPORT.md -o docs/REPORT.pdf`)

---

## 12. Deliverables Checklist

| Item | Location |
|------|----------|
| Source code | `NeuroWallAI/` |
| Trained models | `models/` |
| Report (Markdown) | `docs/REPORT.md` |
| Confusion matrices | `docs/figures/` |
| Demo video | *Record screen during live demo* |

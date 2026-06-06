# NeuroWallAI — Project Checklist

## AI PART
- [x] Train RandomForest baseline — `src/train_rf.py`, `models/random_forest.joblib`
- [x] Train CNN model — `src/train_deep.py`, `models/cnn.keras`
- [x] Train LSTM model — `models/lstm.keras`
- [x] Train CNN+LSTM hybrid — `models/cnn_lstm.keras`
- [x] Compare accuracies — `python -m src.compare_models`
- [x] Save best model — `models/best_model.keras`, `models/best_model.h5`

## BACKEND
- [x] Create `/predict` endpoint
- [x] Load trained AI model (best CNN + RF fallback)
- [x] Return attack type, confidence, risk/threat level, severity
- [x] Fake/live traffic generator — `/traffic/live`, `/traffic/simulate`

## FRONTEND DASHBOARD
- [x] Live traffic graph — `TrafficChart.jsx`
- [x] Threat timeline — timeline area chart
- [x] Threat level meter — `ThreatCard.jsx`
- [x] Attack counters — `StatCard.jsx`
- [x] Real-time alerts — toasts + activity feed
- [x] Dark futuristic UI
- [x] Animated charts — Recharts + Framer Motion

## VISUAL WOW EFFECT
- [x] Neon cyberpunk colors
- [x] Red alert animations
- [x] Glow effects
- [x] Loading animations / skeletons
- [x] Real-time updating dashboard

## DEMO PREPARATION
- [x] Simulate attacks — traffic generator + attack presets
- [x] Show live detection — `/traffic/live` polling
- [x] Show alerts — toast + sound
- [x] Show confidence score — confidence meter
- [x] Explain architecture — `docs/REPORT.md` §6

## REPORT
- [x] Problem definition
- [x] Dataset explanation
- [x] AI architecture
- [x] Data preprocessing
- [x] Experimental results
- [x] Accuracy tables
- [x] Confusion matrix — `docs/figures/cm_*.png` (run compare_models)
- [x] Conclusion
- [x] Future improvements

## EXTRA WOW FEATURES
- [x] Sound alert on attack — `useAlertSound.js`
- [x] World map attack visualization — `AttackMap.jsx`
- [x] IP tracking panel — `IPTrackingPanel.jsx`
- [x] Attack severity classification — API `severity` field
- [x] AI confidence gauge — `ConfidenceMeter.jsx`

## FINAL DELIVERY
- [x] Source code
- [ ] Report PDF — run: `pandoc docs/REPORT.md -o docs/REPORT.pdf`
- [ ] Demo video — record live demo (OBS / Win+G)

## Quick commands

```powershell
# Full ML pipeline + compare
python run_pipeline.py --deep

# API
uvicorn backend.main:app --reload --port 8000

# Dashboard
cd frontend && npm run dev
```

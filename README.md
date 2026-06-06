# NeuroWallAI

AI-powered network attack detection (UNSW-NB15).

## Quick start

```powershell
cd C:\Users\Murad\Desktop\NeuroWallAI
.\venv\Scripts\Activate.ps1
python run_pipeline.py
```

With deep learning (CNN, LSTM, hybrid — takes longer):

```powershell
python run_pipeline.py --deep
```

## Project layout

| Path | Description |
|------|-------------|
| `01_data_analysis.ipynb` | EDA — attack classes, nulls, dtypes |
| `02_data_cleaning.ipynb` | Cleaning walkthrough |
| `src/preprocess.py` | Drop `id`, encode categoricals, scale, save `.npy` |
| `src/train_rf.py` | RandomForest baseline |
| `src/train_deep.py` | CNN, LSTM, CNN+LSTM |
| `dataset/processed/` | `X_train.npy`, `y_train.npy`, … |
| `models/` | `preprocessor.joblib`, `random_forest.joblib`, … |
| `backend/main.py` | FastAPI `/predict` endpoint |

## API

After training:

```powershell
.\venv\Scripts\uvicorn.exe backend.main:app --reload --port 8000
```

- `GET /health` — server status
- `GET /meta` — feature count, classes
- `POST /predict` — JSON body with flow features → attack + confidence + threat level

## Notebooks

Use kernel: `.\venv\Scripts\python.exe`

## React dashboard (SOC UI)

```powershell
cd frontend
npm install
npm run dev
```

Open http://localhost:5173 — requires API on port 8000.

See `frontend/README.md` for details.

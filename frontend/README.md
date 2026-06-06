# NeuroWallAI — Dashboard

Enterprise-style NIDS command center (React + Vite + Tailwind + Framer Motion + Recharts).

## Run

**Terminal 1 — Backend:**
```powershell
cd C:\Users\Murad\Desktop\NeuroWallAI
.\venv\Scripts\Activate.ps1
uvicorn backend.main:app --reload --port 8000
```

**Terminal 2 — Frontend:**
```powershell
cd C:\Users\Murad\Desktop\NeuroWallAI\frontend
npm install
npm run dev
```

Open: **http://localhost:5173**

## Environment

Copy `.env.example` to `.env`:
```
VITE_API_URL=http://127.0.0.1:8000
```

## Features

- SOC layout: sidebar, navbar, glassmorphism dark UI
- Live simulated traffic + API polling when backend is online
- AI Detection Panel → `POST /predict`
- Charts, threat map, terminal, activity feed, logs table

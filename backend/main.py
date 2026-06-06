"""
NeuroWallAI — FastAPI inference server.
Run: uvicorn backend.main:app --reload --port 8000
"""
from __future__ import annotations

import json
import random
from pathlib import Path
from typing import Literal

import joblib
import numpy as np
import tensorflow as tf
from fastapi import FastAPI, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

from backend.traffic_simulator import ATTACK_TYPES, build_traffic_event, generate_flow_payload

ROOT = Path(__file__).resolve().parents[1]
MODELS_DIR = ROOT / "models"
PROCESSED_DIR = ROOT / "dataset" / "processed"

app = FastAPI(
    title="NeuroWallAI",
    description="AI-Powered Network Attack Detection API",
    version="1.0.0",
)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

_binary_model = None
_binary_model_name = "random_forest"
_keras_model = None
_attack_clf = None
_attack_classes: list[str] = []
_preprocessor = None
_meta = None
_feature_cols: list[str] = []
_manifest = None


class FlowFeatures(BaseModel):
    dur: float = 0.0
    proto: str = "tcp"
    service: str = "-"
    state: str = "INT"
    spkts: int = 0
    dpkts: int = 0
    sbytes: int = 0
    dbytes: int = 0
    rate: float = 0.0
    sttl: int = 0
    dttl: int = 0
    sload: float = 0.0
    dload: float = 0.0
    sloss: int = 0
    dloss: int = 0
    sinpkt: float = 0.0
    dinpkt: float = 0.0
    sjit: float = 0.0
    djit: float = 0.0
    swin: int = 0
    stcpb: int = 0
    dtcpb: int = 0
    dwin: int = 0
    tcprtt: float = 0.0
    synack: float = 0.0
    ackdat: float = 0.0
    smean: int = 0
    dmean: int = 0
    trans_depth: int = 0
    response_body_len: int = 0
    ct_srv_src: int = 0
    ct_state_ttl: int = 0
    ct_dst_ltm: int = 0
    ct_src_dport_ltm: int = 0
    ct_dst_sport_ltm: int = 0
    ct_dst_src_ltm: int = 0
    is_ftp_login: int = 0
    ct_ftp_cmd: int = 0
    ct_flw_http_mthd: int = 0
    ct_src_ltm: int = 0
    ct_srv_dst: int = 0
    is_sm_ips_ports: int = 0


class PredictResponse(BaseModel):
    is_attack: bool
    label: int
    confidence: float
    threat_level: Literal["low", "medium", "high", "critical"]
    risk_level: Literal["low", "medium", "high", "critical"]
    attack_type: str
    severity: Literal["info", "low", "medium", "high", "critical"]
    model: str


def _threat_level(confidence: float, is_attack: bool) -> str:
    if not is_attack:
        return "low"
    if confidence >= 0.9:
        return "critical"
    if confidence >= 0.75:
        return "high"
    if confidence >= 0.5:
        return "medium"
    return "low"


def _severity(threat_level: str, is_attack: bool) -> str:
    if not is_attack:
        return "info"
    return threat_level if threat_level in ("low", "medium", "high", "critical") else "medium"


def _load_artifacts():
    global _binary_model, _binary_model_name, _keras_model, _attack_clf, _attack_classes
    global _preprocessor, _meta, _feature_cols, _manifest

    prep_path = MODELS_DIR / "preprocessor.joblib"
    if not prep_path.exists():
        return
    _preprocessor = joblib.load(prep_path)
    _feature_cols = _preprocessor["feature_cols"]

    manifest_path = MODELS_DIR / "model_comparison.json"
    if manifest_path.exists():
        _manifest = json.loads(manifest_path.read_text(encoding="utf-8"))

    best_keras = MODELS_DIR / "best_model.keras"
    best_joblib = MODELS_DIR / "best_model.joblib"
    if best_keras.exists():
        _keras_model = tf.keras.models.load_model(best_keras)
        _binary_model_name = _manifest.get("best_model", "cnn") if _manifest else "cnn"
    elif (MODELS_DIR / "cnn.keras").exists():
        _keras_model = tf.keras.models.load_model(MODELS_DIR / "cnn.keras")
        _binary_model_name = "cnn"

    if best_joblib.exists():
        _binary_model = joblib.load(best_joblib)
        _binary_model_name = _manifest.get("best_model", "random_forest") if _manifest else "random_forest"
    elif (MODELS_DIR / "random_forest.joblib").exists():
        _binary_model = joblib.load(MODELS_DIR / "random_forest.joblib")
        _binary_model_name = "random_forest"

    atk_path = MODELS_DIR / "attack_type_classifier.joblib"
    classes_path = MODELS_DIR / "attack_classes.json"
    if atk_path.exists():
        _attack_clf = joblib.load(atk_path)
    if classes_path.exists():
        _attack_classes = json.loads(classes_path.read_text(encoding="utf-8"))
    elif _preprocessor.get("attack_encoder"):
        _attack_classes = list(_preprocessor["attack_encoder"].classes_)

    meta_path = PROCESSED_DIR / "meta.json"
    if meta_path.exists():
        _meta = json.loads(meta_path.read_text(encoding="utf-8"))
        if not _attack_classes:
            _attack_classes = _meta.get("attack_classes", ATTACK_TYPES)


def _transform_flow(flow: FlowFeatures) -> np.ndarray:
    import pandas as pd

    row = flow.model_dump()
    df = pd.DataFrame([row])
    encoders = _preprocessor["encoders"]
    for col in ["proto", "service", "state"]:
        le = encoders[col]
        val = str(row[col])
        df[col] = le.transform([val])[0] if val in le.classes_ else -1
    numeric_cols = _preprocessor["numeric_cols"]
    scaler = _preprocessor["scaler"]
    df[numeric_cols] = scaler.transform(df[numeric_cols])
    return df[_feature_cols].values.astype(np.float32)


def _predict_attack_type(X: np.ndarray, is_attack: bool) -> str:
    if not is_attack:
        return "Normal"
    if _attack_clf is not None and _attack_classes:
        proba = _attack_clf.predict_proba(X)[0]
        ranked_cols = sorted(range(len(proba)), key=lambda i: proba[i], reverse=True)
        for col in ranked_cols:
            class_id = int(_attack_clf.classes_[col])
            if 0 <= class_id < len(_attack_classes):
                name = _attack_classes[class_id]
                if name != "Normal":
                    return name
    return random.choice([t for t in ATTACK_TYPES if t != "Normal"])


def _run_inference(X: np.ndarray) -> tuple[int, float, str]:
    if _keras_model is not None:
        n = X.shape[1]
        Xr = X.reshape(1, n, 1)
        proba = float(_keras_model.predict(Xr, verbose=0).ravel()[0])
        label = int(proba >= 0.5)
        confidence = proba if label == 1 else 1.0 - proba
        return label, confidence, _binary_model_name

    if _binary_model is not None:
        proba = _binary_model.predict_proba(X)[0]
        label = int(_binary_model.predict(X)[0])
        confidence = float(proba[label])
        return label, confidence, _binary_model_name

    raise HTTPException(503, "No model loaded. Run: python run_pipeline.py && python -m src.compare_models")


@app.on_event("startup")
def startup():
    _load_artifacts()


@app.get("/health")
def health():
    return {
        "status": "ok",
        "model_loaded": _binary_model is not None or _keras_model is not None,
        "best_model": _binary_model_name,
        "manifest": _manifest is not None,
    }


@app.get("/meta")
def meta():
    if _meta is None:
        raise HTTPException(503, "Metadata unavailable")
    return {**_meta, "best_model": _binary_model_name, "comparison": (_manifest or {}).get("comparison")}


@app.get("/models/comparison")
def models_comparison():
    if _manifest is None:
        raise HTTPException(404, "Run: python -m src.compare_models")
    return _manifest


@app.post("/predict", response_model=PredictResponse)
def predict(flow: FlowFeatures):
    if _preprocessor is None:
        raise HTTPException(503, "Preprocessor not loaded")
    X = _transform_flow(flow)
    label, confidence, model_name = _run_inference(X)
    is_attack = label == 1
    attack_type = _predict_attack_type(X, is_attack)

    if not is_attack:
        attack_type = "Normal"
        threat = "low"
        severity = "info"
    else:
        if attack_type == "Normal":
            attack_type = "Generic"
        threat = _threat_level(confidence, True)
        severity = _severity(threat, True)

    return PredictResponse(
        is_attack=is_attack,
        label=label,
        confidence=round(confidence, 4),
        threat_level=threat,
        risk_level=threat,
        attack_type=attack_type,
        severity=severity,
        model=model_name,
    )


@app.get("/traffic/live")
def traffic_live(attack_bias: float = Query(0.35, ge=0.0, le=1.0)):
    """Single synthetic flow with optional ML prediction."""
    flow = generate_flow_payload(attack_bias=attack_bias)
    event = build_traffic_event(flow=flow)
    try:
        pred = predict(FlowFeatures(**flow))
        event.prediction = pred.model_dump()
    except HTTPException:
        event.prediction = None
    return event.model_dump()


@app.get("/traffic/simulate")
def traffic_simulate(count: int = Query(5, ge=1, le=50), attack_bias: float = Query(0.35, ge=0.0, le=1.0)):
    """Batch synthetic traffic for dashboard demo."""
    events = []
    for _ in range(count):
        flow = generate_flow_payload(attack_bias=attack_bias)
        event = build_traffic_event(flow=flow)
        try:
            pred = predict(FlowFeatures(**flow))
            event.prediction = pred.model_dump()
        except HTTPException:
            pass
        events.append(event.model_dump())
    attacks = sum(1 for e in events if e.get("prediction", {}) and e["prediction"].get("is_attack"))
    return {"count": count, "attacks_detected": attacks, "events": events}

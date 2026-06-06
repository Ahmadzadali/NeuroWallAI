"""
Compare all trained models, generate confusion matrices, save best model.
Run: python -m src.compare_models
"""
from __future__ import annotations

import json
import shutil
from pathlib import Path

import joblib
import matplotlib.pyplot as plt
import numpy as np
import tensorflow as tf
from sklearn.ensemble import RandomForestClassifier
from sklearn.metrics import (
    accuracy_score,
    classification_report,
    confusion_matrix,
    f1_score,
)
from tensorflow import keras

ROOT = Path(__file__).resolve().parents[1]
MODELS_DIR = ROOT / "models"
PROCESSED_DIR = ROOT / "dataset" / "processed"
REPORT_DIR = ROOT / "docs" / "figures"


def _load_xy():
    X_train = np.load(PROCESSED_DIR / "X_train.npy")
    y_train = np.load(PROCESSED_DIR / "y_train.npy")
    X_test = np.load(PROCESSED_DIR / "X_test.npy")
    y_test = np.load(PROCESSED_DIR / "y_test.npy")
    return X_train, y_train, X_test, y_test


def _plot_cm(y_true, y_pred, title: str, path: Path):
    REPORT_DIR.mkdir(parents=True, exist_ok=True)
    cm = confusion_matrix(y_true, y_pred)
    fig, ax = plt.subplots(figsize=(5, 4))
    im = ax.imshow(cm, cmap="Blues")
    ax.set_title(title, fontsize=11, fontweight="bold")
    ax.set_xlabel("Predicted")
    ax.set_ylabel("Actual")
    ax.set_xticks([0, 1])
    ax.set_yticks([0, 1])
    ax.set_xticklabels(["Normal", "Attack"])
    ax.set_yticklabels(["Normal", "Attack"])
    for i in range(2):
        for j in range(2):
            ax.text(j, i, str(cm[i, j]), ha="center", va="center", color="white" if cm[i, j] > cm.max() / 2 else "black")
    fig.colorbar(im, ax=ax, fraction=0.046)
    fig.tight_layout()
    fig.savefig(path, dpi=120, bbox_inches="tight")
    plt.close(fig)
    return cm.tolist()


def _eval_keras(model_path: Path, X_test, y_test, reshape_fn):
    model = keras.models.load_model(model_path)
    X = reshape_fn(X_test)
    proba = model.predict(X, verbose=0).ravel()
    y_pred = (proba >= 0.5).astype(int)
    return y_pred


def _train_attack_type_classifier(X_train, y_mc_train):
    """Multiclass RF for attack category labels."""
    clf = RandomForestClassifier(
        n_estimators=80, max_depth=18, n_jobs=-1, random_state=42, class_weight="balanced"
    )
    clf.fit(X_train, y_mc_train)
    return clf


def compare_and_save_best():
    X_train, y_train, X_test, y_test = _load_xy()
    y_mc_train = np.load(PROCESSED_DIR / "y_train_multiclass.npy")
    meta = json.loads((PROCESSED_DIR / "meta.json").read_text(encoding="utf-8"))
    attack_classes = meta["attack_classes"]

    results = []
    confusion_matrices = {}

    # RandomForest
    rf_path = MODELS_DIR / "random_forest.joblib"
    if rf_path.exists():
        rf = joblib.load(rf_path)
        y_pred = rf.predict(X_test)
        acc = accuracy_score(y_test, y_pred)
        f1 = f1_score(y_test, y_pred, average="weighted")
        cm = _plot_cm(y_test, y_pred, "Random Forest", REPORT_DIR / "cm_random_forest.png")
        results.append({"name": "random_forest", "type": "sklearn", "accuracy": acc, "f1": f1, "path": str(rf_path)})
        confusion_matrices["random_forest"] = cm

    # Keras models
    n_features = X_test.shape[1]

    def reshape_cnn(X):
        return X.reshape(-1, n_features, 1)

    def reshape_lstm(X):
        return X.reshape(-1, 1, n_features)

    keras_models = [
        ("cnn", "cnn.keras", reshape_cnn),
        ("lstm", "lstm.keras", reshape_lstm),
        ("cnn_lstm", "cnn_lstm.keras", reshape_cnn),
    ]
    for name, filename, reshape in keras_models:
        path = MODELS_DIR / filename
        if not path.exists():
            continue
        y_pred = _eval_keras(path, X_test, y_test, reshape)
        acc = accuracy_score(y_test, y_pred)
        f1 = f1_score(y_test, y_pred, average="weighted")
        cm = _plot_cm(y_test, y_pred, name.upper(), REPORT_DIR / f"cm_{name}.png")
        results.append({"name": name, "type": "keras", "accuracy": acc, "f1": f1, "path": str(path)})
        confusion_matrices[name] = cm

    if not results:
        raise FileNotFoundError("No trained models found. Run run_pipeline.py first.")

    best = max(results, key=lambda r: r["f1"])
    results_sorted = sorted(results, key=lambda r: r["f1"], reverse=True)

    # Save best model copies
    if best["type"] == "keras":
        shutil.copy2(best["path"], MODELS_DIR / "best_model.keras")
        model = keras.models.load_model(best["path"])
        model.save(MODELS_DIR / "best_model.h5")
        best_deploy = "best_model.keras"
    else:
        shutil.copy2(best["path"], MODELS_DIR / "best_model.joblib")
        best_deploy = "best_model.joblib"

    # Attack-type classifier (multiclass)
    atk_clf = _train_attack_type_classifier(X_train, y_mc_train)
    joblib.dump(atk_clf, MODELS_DIR / "attack_type_classifier.joblib")
    (MODELS_DIR / "attack_classes.json").write_text(
        json.dumps(attack_classes), encoding="utf-8"
    )

    manifest = {
        "best_model": best["name"],
        "best_model_file": best_deploy,
        "best_accuracy": round(best["accuracy"], 4),
        "best_f1": round(best["f1"], 4),
        "comparison": [
            {
                "model": r["name"],
                "accuracy": round(r["accuracy"], 4),
                "f1_weighted": round(r["f1"], 4),
            }
            for r in results_sorted
        ],
        "confusion_matrices": confusion_matrices,
        "attack_classes": attack_classes,
    }
    (MODELS_DIR / "model_comparison.json").write_text(json.dumps(manifest, indent=2), encoding="utf-8")
    (REPORT_DIR.parent / "results_table.json").write_text(
        json.dumps(manifest["comparison"], indent=2), encoding="utf-8"
    )

    print("Model Comparison (by F1):")
    for r in results_sorted:
        mark = " <-- BEST" if r["name"] == best["name"] else ""
        print(f"  {r['name']:15} acc={r['accuracy']:.4f}  f1={r['f1']:.4f}{mark}")
    print(f"\nBest model saved: models/{best_deploy}")
    return manifest


if __name__ == "__main__":
    compare_and_save_best()

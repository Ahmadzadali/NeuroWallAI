"""Train CNN, LSTM, and CNN+LSTM on preprocessed UNSW-NB15 (binary classification)."""
from __future__ import annotations

import json
from pathlib import Path

import numpy as np
import tensorflow as tf
from sklearn.metrics import accuracy_score, f1_score
from sklearn.model_selection import train_test_split
from tensorflow import keras
from tensorflow.keras import layers

ROOT = Path(__file__).resolve().parents[1]
PROCESSED_DIR = ROOT / "dataset" / "processed"
MODELS_DIR = ROOT / "models"

EPOCHS = 15
BATCH_SIZE = 256
VALIDATION_SPLIT = 0.1


def _load_data():
    X = np.load(PROCESSED_DIR / "X_train.npy")
    y = np.load(PROCESSED_DIR / "y_train.npy")
    X_val = np.load(PROCESSED_DIR / "X_test.npy")
    y_val = np.load(PROCESSED_DIR / "y_test.npy")
    return X, y, X_val, y_val


def _reshape_cnn(X: np.ndarray) -> np.ndarray:
    n_features = X.shape[1]
    return X.reshape(-1, n_features, 1)


def _reshape_lstm(X: np.ndarray) -> np.ndarray:
    n_features = X.shape[1]
    return X.reshape(-1, 1, n_features)


def build_cnn(n_features: int) -> keras.Model:
    model = keras.Sequential(
        [
            layers.Input(shape=(n_features, 1)),
            layers.Conv1D(64, 3, activation="relu", padding="same"),
            layers.MaxPooling1D(2),
            layers.Conv1D(128, 3, activation="relu", padding="same"),
            layers.GlobalAveragePooling1D(),
            layers.Dense(64, activation="relu"),
            layers.Dropout(0.3),
            layers.Dense(1, activation="sigmoid"),
        ],
        name="cnn",
    )
    model.compile(optimizer="adam", loss="binary_crossentropy", metrics=["accuracy"])
    return model


def build_lstm(n_features: int) -> keras.Model:
    model = keras.Sequential(
        [
            layers.Input(shape=(1, n_features)),
            layers.LSTM(64, return_sequences=True),
            layers.LSTM(32),
            layers.Dense(64, activation="relu"),
            layers.Dropout(0.3),
            layers.Dense(1, activation="sigmoid"),
        ],
        name="lstm",
    )
    model.compile(optimizer="adam", loss="binary_crossentropy", metrics=["accuracy"])
    return model


def build_hybrid(n_features: int) -> keras.Model:
    inp = layers.Input(shape=(n_features, 1))
    x = layers.Conv1D(64, 3, activation="relu", padding="same")(inp)
    x = layers.MaxPooling1D(2)(x)
    x = layers.Conv1D(128, 3, activation="relu", padding="same")(x)
    x = layers.LSTM(64)(x)
    x = layers.Dense(64, activation="relu")(x)
    x = layers.Dropout(0.3)(x)
    out = layers.Dense(1, activation="sigmoid")(x)
    model = keras.Model(inp, out, name="cnn_lstm")
    model.compile(optimizer="adam", loss="binary_crossentropy", metrics=["accuracy"])
    return model


def _train_and_eval(
    model: keras.Model,
    X_train: np.ndarray,
    y_train: np.ndarray,
    X_val: np.ndarray,
    y_val: np.ndarray,
    name: str,
) -> dict:
    callbacks = [
        keras.callbacks.EarlyStopping(patience=3, restore_best_weights=True, monitor="val_loss"),
    ]
    history = model.fit(
        X_train,
        y_train,
        validation_data=(X_val, y_val),
        epochs=EPOCHS,
        batch_size=BATCH_SIZE,
        callbacks=callbacks,
        verbose=1,
    )
    proba = model.predict(X_val, verbose=0).ravel()
    y_pred = (proba >= 0.5).astype(int)
    metrics = {
        "accuracy": float(accuracy_score(y_val, y_pred)),
        "f1": float(f1_score(y_val, y_pred, average="weighted")),
        "epochs_run": len(history.history["loss"]),
    }
    path = MODELS_DIR / f"{name}.keras"
    model.save(path)
    (MODELS_DIR / f"{name}_metrics.json").write_text(
        json.dumps(metrics, indent=2), encoding="utf-8"
    )
    return metrics


def train_all():
    MODELS_DIR.mkdir(parents=True, exist_ok=True)
    X, y, X_test, y_test = _load_data()
    n_features = X.shape[1]

    # Internal validation slice from train for early stopping during fit
    X_tr, X_val, y_tr, y_val = train_test_split(
        X, y, test_size=VALIDATION_SPLIT, random_state=42, stratify=y
    )

    results = {}

    X_cnn_tr = _reshape_cnn(X_tr)
    X_cnn_val = _reshape_cnn(X_val)
    X_cnn_test = _reshape_cnn(X_test)
    cnn = build_cnn(n_features)
    results["cnn"] = _train_and_eval(cnn, X_cnn_tr, y_tr, X_cnn_test, y_test, "cnn")

    X_lstm_tr = _reshape_lstm(X_tr)
    X_lstm_test = _reshape_lstm(X_test)
    lstm = build_lstm(n_features)
    results["lstm"] = _train_and_eval(lstm, X_lstm_tr, y_tr, X_lstm_test, y_test, "lstm")

    X_hyb_tr = _reshape_cnn(X_tr)
    X_hyb_test = _reshape_cnn(X_test)
    hybrid = build_hybrid(n_features)
    results["cnn_lstm"] = _train_and_eval(hybrid, X_hyb_tr, y_tr, X_hyb_test, y_test, "cnn_lstm")

    (MODELS_DIR / "deep_learning_summary.json").write_text(
        json.dumps(results, indent=2), encoding="utf-8"
    )
    return results


if __name__ == "__main__":
    tf.get_logger().setLevel("ERROR")
    print("Training deep learning models (this may take several minutes)...")
    r = train_all()
    for name, m in r.items():
        print(f"  {name}: accuracy={m['accuracy']:.4f}, f1={m['f1']:.4f}")

"""
UNSW-NB15 preprocessing pipeline.
Fit on training set only; transform train + test; save artifacts.
"""
from __future__ import annotations

import json
from pathlib import Path

import joblib
import numpy as np
import pandas as pd
from sklearn.preprocessing import LabelEncoder, StandardScaler

ROOT = Path(__file__).resolve().parents[1]
DATASET_DIR = ROOT / "dataset"
PROCESSED_DIR = DATASET_DIR / "processed"
MODELS_DIR = ROOT / "models"

TRAIN_CSV = DATASET_DIR / "UNSW_NB15_training-set.csv"
TEST_CSV = DATASET_DIR / "UNSW_NB15_testing-set.csv"

DROP_COLS = ["id"]
CATEGORICAL_COLS = ["proto", "service", "state"]
TARGET_BINARY = "label"
TARGET_MULTICLASS = "attack_cat"


def load_raw() -> tuple[pd.DataFrame, pd.DataFrame]:
    train = pd.read_csv(TRAIN_CSV)
    test = pd.read_csv(TEST_CSV)
    return train, test


def _encode_categorical(
    train: pd.DataFrame, test: pd.DataFrame, col: str, encoders: dict
) -> tuple[pd.Series, pd.Series]:
    le = LabelEncoder()
    train_vals = train[col].astype(str)
    test_vals = test[col].astype(str)
    le.fit(train_vals)
    encoders[col] = le

    train_enc = pd.Series(le.transform(train_vals), index=train.index, name=col)
    unknown = ~test_vals.isin(le.classes_)
    test_mapped = test_vals.map(dict(zip(le.classes_, le.transform(le.classes_))))
    if unknown.any():
        test_mapped = test_mapped.fillna(-1)
    test_enc = pd.Series(test_mapped.astype(float), index=test.index, name=col)
    return train_enc, test_enc


def preprocess(
    save: bool = True,
) -> dict:
    PROCESSED_DIR.mkdir(parents=True, exist_ok=True)
    MODELS_DIR.mkdir(parents=True, exist_ok=True)

    train_df, test_df = load_raw()
    encoders: dict[str, LabelEncoder] = {}

    train = train_df.drop(columns=DROP_COLS, errors="ignore").copy()
    test = test_df.drop(columns=DROP_COLS, errors="ignore").copy()

    y_train_bin = train[TARGET_BINARY].values
    y_test_bin = test[TARGET_BINARY].values
    y_train_mc = train[TARGET_MULTICLASS].values
    y_test_mc = test[TARGET_MULTICLASS].values

    attack_le = LabelEncoder()
    y_train_mc_enc = attack_le.fit_transform(y_train_mc.astype(str))
    y_test_mc_enc = np.array(
        [
            attack_le.transform([v])[0] if v in attack_le.classes_ else -1
            for v in test[TARGET_MULTICLASS].astype(str)
        ]
    )

    for col in CATEGORICAL_COLS:
        tr, te = _encode_categorical(train, test, col, encoders)
        train[col] = tr
        test[col] = te

    feature_cols = [c for c in train.columns if c not in (TARGET_BINARY, TARGET_MULTICLASS)]
    numeric_cols = [c for c in feature_cols if c not in CATEGORICAL_COLS]

    scaler = StandardScaler()
    X_train = train[feature_cols].copy()
    X_test = test[feature_cols].copy()
    X_train[numeric_cols] = scaler.fit_transform(X_train[numeric_cols])
    X_test[numeric_cols] = scaler.transform(X_test[numeric_cols])

    X_train_arr = X_train.values.astype(np.float32)
    X_test_arr = X_test.values.astype(np.float32)

    if save:
        np.save(PROCESSED_DIR / "X_train.npy", X_train_arr)
        np.save(PROCESSED_DIR / "X_test.npy", X_test_arr)
        np.save(PROCESSED_DIR / "y_train.npy", y_train_bin.astype(np.int32))
        np.save(PROCESSED_DIR / "y_test.npy", y_test_bin.astype(np.int32))
        np.save(PROCESSED_DIR / "y_train_multiclass.npy", y_train_mc_enc.astype(np.int32))
        np.save(PROCESSED_DIR / "y_test_multiclass.npy", y_test_mc_enc.astype(np.int32))

        meta = {
            "feature_cols": feature_cols,
            "numeric_cols": numeric_cols,
            "categorical_cols": CATEGORICAL_COLS,
            "n_features": len(feature_cols),
            "attack_classes": attack_le.classes_.tolist(),
            "train_rows": int(len(X_train_arr)),
            "test_rows": int(len(X_test_arr)),
        }
        (PROCESSED_DIR / "meta.json").write_text(json.dumps(meta, indent=2), encoding="utf-8")

        joblib.dump(
            {
                "encoders": encoders,
                "attack_encoder": attack_le,
                "scaler": scaler,
                "feature_cols": feature_cols,
                "numeric_cols": numeric_cols,
            },
            MODELS_DIR / "preprocessor.joblib",
        )

    return {
        "X_train": X_train_arr,
        "X_test": X_test_arr,
        "y_train": y_train_bin,
        "y_test": y_test_bin,
        "feature_cols": feature_cols,
        "meta": {
            "train_shape": X_train_arr.shape,
            "test_shape": X_test_arr.shape,
        },
    }


if __name__ == "__main__":
    result = preprocess(save=True)
    print("Preprocessing complete.")
    print(f"  X_train: {result['meta']['train_shape']}")
    print(f"  X_test:  {result['meta']['test_shape']}")
    print(f"  Saved to: {PROCESSED_DIR}")

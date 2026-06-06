"""
Run full ML pipeline: preprocess -> RandomForest -> (optional) deep learning.
Usage:
  python run_pipeline.py           # preprocess + RF
  python run_pipeline.py --deep    # also train CNN, LSTM, hybrid
"""
from __future__ import annotations

import argparse
import sys


def main():
    parser = argparse.ArgumentParser(description="NeuroWallAI pipeline")
    parser.add_argument("--deep", action="store_true", help="Train CNN, LSTM, CNN+LSTM")
    args = parser.parse_args()

    print("=" * 50)
    print("Step 1/2: Preprocessing...")
    from src.preprocess import preprocess

    preprocess(save=True)
    print("  Done.\n")

    print("=" * 50)
    print("Step 2/2: RandomForest...")
    from src.train_rf import train_random_forest

    m = train_random_forest()
    print(f"  Accuracy: {m['accuracy']:.4f}")
    print(f"  F1:       {m['f1']:.4f}\n")

    if args.deep:
        print("=" * 50)
        print("Step 3: Deep learning (15 epochs each)...")
        from src.train_deep import train_all

        train_all()
        print("  Done.\n")

    print("=" * 50)
    print("Step 4: Compare models & save best...")
    from src.compare_models import compare_and_save_best

    compare_and_save_best()
    print("  Done.\n")

    print("=" * 50)
    print("Pipeline complete.")
    print("  API: uvicorn backend.main:app --reload --port 8000")
    return 0


if __name__ == "__main__":
    sys.exit(main())

import json
import hashlib
from pathlib import Path
from collections import Counter

import pandas as pd

from sklearn.metrics import (
    accuracy_score,
    balanced_accuracy_score,
    classification_report,
    confusion_matrix,
    f1_score
)

from evaluate_diagnostic_v2 import evaluate


ROOT = Path(__file__).resolve().parents[4]

DATASET = (
    ROOT / "ml/evidence_classifier/data/evaluation/"
    "datasets/ukraine_war_claims_v1.json"
)

OUTPUT = (
    ROOT / "ml/evidence_classifier/data/evaluation/"
    "results/e15_ukraine_war_results.csv"
)

EXPECTED_SHA256 = (
    "e95f6f9831bc33b401e10134b14c7493e"
    "5581ec48a5ca194c7178622f2ab0c58"
)

LABELS = ["SUPPORTS", "REFUTES"]


def load_dataset():
    """Load and verify the frozen evaluation dataset."""

    raw_data = DATASET.read_bytes()

    actual_hash = hashlib.sha256(raw_data).hexdigest()

    if actual_hash != EXPECTED_SHA256:
        raise ValueError(
            "Dataset checksum mismatch. "
            "The frozen dataset has been modified."
        )

    print("Dataset integrity: PASSED")
    print("SHA-256:", actual_hash)

    return json.loads(raw_data.decode("utf-8"))


def print_metrics(df):
    """Print overall classification metrics."""

    y_true = df["verifiedLabel"]
    y_pred = df["prediction"]

    accuracy = accuracy_score(y_true, y_pred)

    balanced_accuracy = balanced_accuracy_score(
        y_true, y_pred
    )

    macro_f1 = f1_score(
        y_true,
        y_pred,
        labels=LABELS,
        average="macro",
        zero_division=0
    )

    majority_baseline = (
        y_true.value_counts().max() / len(df)
    )

    print("\n=== OVERALL PERFORMANCE ===")

    print(f"Samples: {len(df)}")
    print(f"Correct: {df['correct'].sum()}")
    print(f"Accuracy: {accuracy:.4f}")
    print(f"Balanced accuracy: {balanced_accuracy:.4f}")
    print(f"Macro F1: {macro_f1:.4f}")
    print(f"Majority baseline: {majority_baseline:.4f}")

    print(
        f"Improvement over baseline: "
        f"{(accuracy - majority_baseline) * 100:+.2f} pp"
    )

    print("\n=== PREDICTION DISTRIBUTION ===")

    for label, count in Counter(y_pred).items():
        percentage = count / len(df) * 100

        print(f"{label}: {count} ({percentage:.2f}%)")

    print("\n=== CLASSIFICATION REPORT ===")

    print(classification_report(
        y_true,
        y_pred,
        labels=LABELS,
        digits=4,
        zero_division=0
    ))

    print("\n=== CONFUSION MATRIX ===")

    matrix = confusion_matrix(
        y_true,
        y_pred,
        labels=LABELS
    )

    matrix_df = pd.DataFrame(
        matrix,
        index=[f"Actual {label}" for label in LABELS],
        columns=[f"Predicted {label}" for label in LABELS]
    )

    print(matrix_df)


def print_group_metrics(df, group_column):
    """Evaluate performance across dataset subgroups."""

    print(f"\n=== PERFORMANCE BY {group_column.upper()} ===")

    rows = []

    for group_name, group in df.groupby(group_column):

        y_true = group["verifiedLabel"]
        y_pred = group["prediction"]

        rows.append({
            "group": group_name,
            "samples": len(group),
            "correct": int(group["correct"].sum()),
            "accuracy": accuracy_score(y_true, y_pred),
            "balanced_accuracy": balanced_accuracy_score(
                y_true, y_pred
            ),
            "macro_f1": f1_score(
                y_true,
                y_pred,
                labels=LABELS,
                average="macro",
                zero_division=0
            ),
            "baseline": (
                y_true.value_counts().max() / len(group)
            )
        })

    summary = pd.DataFrame(rows)

    print(summary.to_string(
        index=False,
        float_format=lambda value: f"{value:.4f}"
    ))


def print_errors(df):
    """Display incorrectly classified samples."""

    print("\n=== MISCLASSIFIED SAMPLES ===")

    errors = df[~df["correct"]]

    if errors.empty:
        print("No classification errors.")
        return

    columns = [
        "id",
        "claim",
        "verifiedLabel",
        "prediction",
        "pSupports"
    ]

    print(errors[columns].to_string(index=False))


def main():

    dataset = load_dataset()

    print("\n=== E15 UKRAINE WAR CROSS-DOMAIN EVALUATION ===")
    print("Total samples:", len(dataset))

    results = evaluate(dataset)

    df = pd.DataFrame(results)

    print_metrics(df)

    print_group_metrics(df, "category")

    print_group_metrics(df, "claimOrigin")

    print_errors(df)

    # Save complete evaluation results.
    OUTPUT.parent.mkdir(parents=True, exist_ok=True)

    df.to_csv(
        OUTPUT,
        index=False,
        encoding="utf-8"
    )

    print("\nResults saved to:", OUTPUT)


if __name__ == "__main__":
    main()
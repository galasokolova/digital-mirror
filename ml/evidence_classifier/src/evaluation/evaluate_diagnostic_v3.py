import json
from pathlib import Path
from collections import Counter

from sklearn.metrics import (
    accuracy_score,
    balanced_accuracy_score,
    classification_report,
    confusion_matrix,
    f1_score,
)

import evaluate_diagnostic_v2 as evaluator

ROOT = Path(__file__).resolve().parents[4]
DATA_DIR = ROOT / "ml/evidence_classifier/data/evaluation"

V3_DATASET = (
    DATA_DIR / "datasets" / "diagnostic_claims_v3.json"
)

OUTPUT = (
    DATA_DIR / "results" / "diagnostic_results_v3_corrected.csv"
)

LABELS = ["SUPPORTS", "REFUTES"]


def print_classification_metrics(results):
    y_true = [item["verifiedLabel"] for item in results]
    y_pred = [item["prediction"] for item in results]

    true_counts = Counter(y_true)
    pred_counts = Counter(y_pred)

    accuracy = accuracy_score(y_true, y_pred)
    baseline = max(true_counts.values()) / len(y_true)

    print("\n=== CLASS DISTRIBUTION ===")

    for label in LABELS:
        print(
            f"{label:<8} "
            f"Actual: {true_counts[label]:>3} "
            f"({true_counts[label] / len(y_true):.1%}) | "
            f"Predicted: {pred_counts[label]:>3} "
            f"({pred_counts[label] / len(y_pred):.1%})"
        )

    print("\n=== CLASSIFICATION REPORT ===")

    print(classification_report(
        y_true,
        y_pred,
        labels=LABELS,
        digits=4,
        zero_division=0,
    ))

    print("\n=== CONFUSION MATRIX ===")
    print("Label order:", LABELS)
    print("Rows: actual labels")
    print("Columns: predicted labels")

    print(confusion_matrix(
        y_true,
        y_pred,
        labels=LABELS,
    ))

    print("\n=== OVERALL METRICS ===")
    print(f"Accuracy:          {accuracy:.4f}")
    print(f"Majority baseline: {baseline:.4f}")

    print(
        f"Balanced accuracy: "
        f"{balanced_accuracy_score(y_true, y_pred):.4f}"
    )

    print(
        f"Macro F1-score:    "
        f"{f1_score(y_true, y_pred, labels=LABELS, average='macro'):.4f}"
    )

    print(
        f"Baseline improvement: "
        f"{(accuracy - baseline) * 100:.2f} percentage points"
    )


def main():
    with V3_DATASET.open(encoding="utf-8") as file:
        dataset = json.load(file)

    print("=== E06b DIAGNOSTIC V3 ===")
    print(f"Claims: {len(dataset)}")
    print(f"Pairs: {len(dataset) // 2}\n")

    results = evaluator.evaluate(dataset)

    evaluator.print_summary(results)
    print_classification_metrics(results)

    # Preserve the original V3 results.
    evaluator.OUTPUT = OUTPUT
    evaluator.save_csv(results)


if __name__ == "__main__":
    main()

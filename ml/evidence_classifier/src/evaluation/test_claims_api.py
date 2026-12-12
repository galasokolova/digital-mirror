import csv
import json
import urllib.request
from collections import Counter
from pathlib import Path

from sklearn.metrics import (
    accuracy_score,
    balanced_accuracy_score,
    classification_report,
    confusion_matrix,
)

BASE_URL = "http://127.0.0.1:8080"

PROJECT_ROOT = Path(__file__).resolve().parents[4]

CLAIMS_FILE = (
    PROJECT_ROOT
    / "orchestrator"
    / "src"
    / "main"
    / "resources"
    / "data"
    / "claims.json"
)

RESULTS_DIR = (
    PROJECT_ROOT
    / "ml"
    / "evidence_classifier"
    / "data"
    / "evaluation"
    / "results"
)

RESULTS_FILE = RESULTS_DIR / "installation_claims_results.csv"

LABELS = ["REFUTES", "SUPPORTS"]


def main():
    with CLAIMS_FILE.open(encoding="utf-8") as file:
        claims = json.load(file)

    results = []
    errors = []

    print(
        f"{'ID':<12} {'Verified':<12} "
        f"{'Predicted':<12} {'P(SUPPORTS)':>12} {'Correct':>9}"
    )
    print("-" * 65)

    # Evaluate each claim through the installation API.
    for claim in claims:
        claim_id = claim["id"]

        request = urllib.request.Request(
            f"{BASE_URL}/api/claims/{claim_id}/analyze",
            data=b"",
            method="POST",
        )

        try:
            with urllib.request.urlopen(request, timeout=30) as response:
                result = json.load(response)

            verified = claim["verifiedLabel"]
            predicted = result["prediction"]
            p_supports = float(result["pSupports"])

            if verified not in LABELS or predicted not in LABELS:
                raise ValueError("Unexpected classification label")

        except Exception as error:
            errors.append(claim_id)
            print(f"{claim_id:<12} ERROR: {error}")
            continue

        is_correct = verified == predicted

        results.append({
            "id": claim_id,
            "claim": claim["claim"],
            "verified_label": verified,
            "predicted_label": predicted,
            "p_supports": p_supports,
            "correct": is_correct,
        })

        print(
            f"{claim_id:<12} {verified:<12} "
            f"{predicted:<12} {p_supports:>12.4f} "
            f"{'YES' if is_correct else 'NO':>9}"
        )

    print("-" * 65)

    # Report evaluation coverage.
    print(f"Total claims: {len(claims)}")
    print(f"Evaluated claims: {len(results)}")
    print(f"Failed requests: {len(errors)}")

    if not results:
        print("Evaluation failed: no successful predictions.")
        return

    # Extract actual and predicted labels.
    y_true = [row["verified_label"] for row in results]
    y_pred = [row["predicted_label"] for row in results]

    # Calculate evaluation metrics.
    accuracy = accuracy_score(y_true, y_pred)
    balanced_accuracy = balanced_accuracy_score(y_true, y_pred)

    # Calculate the majority-class baseline.
    class_counts = Counter(y_true)
    majority_label, majority_count = class_counts.most_common(1)[0]
    baseline = majority_count / len(y_true)

    correct = sum(row["correct"] for row in results)

    print("\n=== OVERALL PERFORMANCE ===")
    print(f"Correct: {correct}/{len(results)}")
    print(f"Accuracy: {accuracy:.2%}")
    print(f"Balanced accuracy: {balanced_accuracy:.2%}")
    print(f"Majority class: {majority_label}")
    print(f"Majority class baseline: {baseline:.2%}")
    print(f"Improvement over baseline: {(accuracy - baseline) * 100:.2f} pp")

    # Display class-specific metrics.
    print("\n=== CLASSIFICATION REPORT ===")
    print(classification_report(
        y_true,
        y_pred,
        labels=LABELS,
        digits=4,
        zero_division=0,
    ))

    # Display the confusion matrix.
    matrix = confusion_matrix(
        y_true,
        y_pred,
        labels=LABELS,
    )

    print("\n=== CONFUSION MATRIX ===")
    print("Rows: actual labels")
    print("Columns: predicted labels")
    print(f"Label order: {LABELS}")
    print(matrix)

    # Display prediction distribution.
    print("\n=== PREDICTION DISTRIBUTION ===")

    prediction_counts = Counter(y_pred)

    for label in LABELS:
        count = prediction_counts[label]
        print(f"{label}: {count}/{len(results)} ({count / len(results):.2%})")

    # Do not overwrite complete results with a partial evaluation.
    if errors:
        print("\nWARNING: Evaluation is incomplete.")
        print(f"Failed claim IDs: {', '.join(errors)}")
        print("CSV was not saved.")
        return

    # Save individual predictions to CSV.
    RESULTS_DIR.mkdir(parents=True, exist_ok=True)

    with RESULTS_FILE.open("w", encoding="utf-8", newline="") as file:
        writer = csv.DictWriter(
            file,
            fieldnames=[
                "id",
                "claim",
                "verified_label",
                "predicted_label",
                "p_supports",
                "correct",
            ],
        )

        writer.writeheader()
        writer.writerows(results)

    print(f"\nResults saved to: {RESULTS_FILE}")


if __name__ == "__main__":
    main()

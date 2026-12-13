import hashlib
import json
from pathlib import Path

import pandas as pd

from e16a_evidence_ablation import (
    FeverPredictor,
    experimental_predict
)


# Project paths
ROOT = Path(__file__).resolve().parents[4]

DATASET = (
    ROOT / "ml" / "evidence_classifier"
    / "data" / "evaluation" / "datasets"
    / "counterfactual_evidence_v1.json"
)

RESULTS_DIR = (
    ROOT / "ml" / "evidence_classifier"
    / "data" / "evaluation" / "results"
)

OUTPUT = RESULTS_DIR / "e16b_counterfactual_results.csv"

PAIRS_OUTPUT = RESULTS_DIR / "e16b_counterfactual_pairs.csv"

EXPECTED_SHA256 = (
    "cc9a2c0d1e20979f1b234e1ffb4812799"
    "9564d19c76700f7513b626a9f6056c9"
)


def load_dataset():
    """Load and verify the frozen counterfactual dataset."""

    raw = DATASET.read_bytes()

    actual_hash = hashlib.sha256(raw).hexdigest()

    if actual_hash != EXPECTED_SHA256:
        raise ValueError("Dataset checksum mismatch.")

    return json.loads(raw)


def run_experiment(predictor, dataset):
    """Evaluate supporting and refuting evidence."""

    results = []

    for item in dataset:

        conditions = {
            "SUPPORTS": item["supportingEvidence"],
            "REFUTES": item["refutingEvidence"]
        }

        for expected_label, evidence in conditions.items():

            result = experimental_predict(
                predictor,
                item["claim"],
                evidence,
                wiki_title=""
            )

            results.append({
                "id": item["id"],
                "category": item["category"],
                "claim": item["claim"],
                "evidence": evidence,
                "expectedLabel": expected_label,
                "prediction": result["prediction"],
                "pSupports": result["p_supports"],
                "pRefutes": result["p_refutes"],
                "confidence": result["confidence"],
                "correct": (
                    result["prediction"] == expected_label
                )
            })

            print(
                f"{item['id']} | "
                f"{item['category']:8} | "
                f"Expected: {expected_label:8} | "
                f"Predicted: {result['prediction']:8} | "
                f"P(SUPPORTS): {result['p_supports']:.4f}"
            )

    return pd.DataFrame(results)


def analyze_pairs(df):
    """Compare opposite evidence for each fixed claim."""

    pairs = []

    for claim_id, group in df.groupby("id"):

        if (
            len(group) != 2
            or set(group["expectedLabel"])
            != {"SUPPORTS", "REFUTES"}
        ):
            raise ValueError(f"Invalid pair: {claim_id}")

        supporting = group[
            group["expectedLabel"] == "SUPPORTS"
        ].iloc[0]

        refuting = group[
            group["expectedLabel"] == "REFUTES"
        ].iloc[0]

        gap = round(
            supporting["pSupports"]
            - refuting["pSupports"],
            4
        )

        pairs.append({
            "id": claim_id,
            "category": supporting["category"],
            "claim": supporting["claim"],
            "supportingPrediction": supporting["prediction"],
            "refutingPrediction": refuting["prediction"],
            "pSupportsWithSupportingEvidence": (
                supporting["pSupports"]
            ),
            "pSupportsWithRefutingEvidence": (
                refuting["pSupports"]
            ),
            "probabilityGap": gap,
            "correctDirection": gap > 0,
            "bothCorrect": (
                supporting["correct"]
                and refuting["correct"]
            ),
            "predictionFlip": (
                supporting["prediction"]
                != refuting["prediction"]
            ),
            "reverseFlip": (
                supporting["prediction"] == "REFUTES"
                and refuting["prediction"] == "SUPPORTS"
            )
        })

    return pd.DataFrame(pairs)


def print_metrics(df, pairs):
    """Print individual and paired evaluation metrics."""

    print("\n=== INDIVIDUAL PREDICTION METRICS ===")

    print("Total predictions:", len(df))
    print("Correct predictions:", int(df["correct"].sum()))
    print("Accuracy:", f"{df['correct'].mean():.2%}")

    for label in ["SUPPORTS", "REFUTES"]:

        group = df[df["expectedLabel"] == label]

        print(
            f"{label} recall:",
            f"{group['correct'].mean():.2%}"
        )

    print("\nConfusion matrix:")

    matrix = pd.crosstab(
        df["expectedLabel"],
        df["prediction"]
    ).reindex(
        index=["SUPPORTS", "REFUTES"],
        columns=["SUPPORTS", "REFUTES"],
        fill_value=0
    )

    print(matrix)

    print("\n=== PAIRED EVIDENCE METRICS ===")

    print("Total pairs:", len(pairs))

    print(
        "Correct direction:",
        int(pairs["correctDirection"].sum())
    )

    print(
        "Directional accuracy:",
        f"{pairs['correctDirection'].mean():.2%}"
    )

    print(
        "Both predictions correct:",
        int(pairs["bothCorrect"].sum())
    )

    print(
        "Both correct rate:",
        f"{pairs['bothCorrect'].mean():.2%}"
    )

    print(
        "Prediction flip rate:",
        f"{pairs['predictionFlip'].mean():.2%}"
    )

    print(
        "Reverse flips:",
        int(pairs["reverseFlip"].sum())
    )

    print(
        "Mean probability gap:",
        f"{pairs['probabilityGap'].mean() * 100:+.2f} pp"
    )

    print(
        "Zero probability gaps:",
        int((pairs["probabilityGap"] == 0).sum())
    )

    print("\n=== RESULTS BY CATEGORY ===")

    for category, group in pairs.groupby("category"):

        print(f"\nCategory: {category}")
        print("Pairs:", len(group))

        print(
            "Directional accuracy:",
            f"{group['correctDirection'].mean():.2%}"
        )

        print(
            "Both correct rate:",
            f"{group['bothCorrect'].mean():.2%}"
        )

        print(
            "Mean probability gap:",
            f"{group['probabilityGap'].mean() * 100:+.2f} pp"
        )

    print("\n=== INDIVIDUAL PAIR RESULTS ===")

    columns = [
        "id",
        "category",
        "supportingPrediction",
        "refutingPrediction",
        "probabilityGap",
        "correctDirection",
        "bothCorrect"
    ]

    print(pairs[columns].to_string(index=False))


def main():

    print("=== E16b: COUNTERFACTUAL EVIDENCE ===")

    dataset = load_dataset()

    print("Dataset checksum: VERIFIED")

    predictor = FeverPredictor()

    print("\n=== RUNNING EXPERIMENT ===")

    results = run_experiment(predictor, dataset)

    if len(results) != len(dataset) * 2:
        raise ValueError("Unexpected number of predictions.")

    if results.duplicated(["id", "expectedLabel"]).any():
        raise ValueError("Duplicate experimental results.")

    pairs = analyze_pairs(results)

    if len(pairs) != len(dataset):
        raise ValueError("Unexpected number of pairs.")

    print_metrics(results, pairs)

    RESULTS_DIR.mkdir(parents=True, exist_ok=True)

    results.to_csv(OUTPUT, index=False)
    pairs.to_csv(PAIRS_OUTPUT, index=False)

    print("\n=== EXPERIMENT COMPLETE ===")
    print("Predictions saved:", OUTPUT)
    print("Pair analysis saved:", PAIRS_OUTPUT)


if __name__ == "__main__":
    main()

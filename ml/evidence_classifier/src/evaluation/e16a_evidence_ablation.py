import hashlib
import json
import sys
from pathlib import Path

import numpy as np
import pandas as pd


# Project paths
ROOT = Path(__file__).resolve().parents[4]
SRC = ROOT / "ml" / "evidence_classifier" / "src"

sys.path.insert(0, str(SRC))

from final_model.predictor import FeverPredictor
from models.train_fever_relationship_model import make_features


DATASET = (
    ROOT / "ml" / "evidence_classifier"
    / "data" / "evaluation" / "datasets"
    / "ukraine_war_claims_v1.json"
)

E15_RESULTS = (
    ROOT / "ml" / "evidence_classifier"
    / "data" / "evaluation" / "results"
    / "e15_ukraine_war_results.csv"
)

EXPECTED_SHA256 = (
    "e95f6f9831bc33b401e10134b14c7493e"
    "5581ec48a5ca194c7178622f2ab0c58"
)

OUTPUT = (
    ROOT / "ml" / "evidence_classifier"
    / "data" / "evaluation" / "results"
    / "e16a_evidence_ablation_results.csv"
)

IRRELEVANT_EVIDENCE = (
    "A triangle is a polygon with three sides. "
    "The sum of its interior angles in Euclidean "
    "geometry is 180 degrees."
)

CONDITIONS = ["original", "empty", "irrelevant"]


def load_dataset():
    """Load and verify the frozen E15 dataset."""

    raw = DATASET.read_bytes()
    actual_hash = hashlib.sha256(raw).hexdigest()

    if actual_hash != EXPECTED_SHA256:
        raise ValueError("E15 dataset checksum mismatch.")

    return json.loads(raw)


def experimental_predict(
    predictor, claim, evidence, wiki_title=""
):
    """Run inference without production evidence validation."""

    claim = claim.strip()
    evidence = evidence.strip()
    wiki_title = wiki_title.strip()

    # Preserve the original preprocessing pipeline
    context_evidence = (
        "Wikipedia article: "
        + wiki_title
        + ". "
        + evidence
    )

    df = pd.DataFrame([{
        "claim": claim,
        "evidence": evidence,
        "wiki_titles": wiki_title,
        "context_evidence": context_evidence
    }])

    # Reuse the original fitted feature extraction components
    X = make_features(
        df,
        predictor.claim_vectorizer,
        predictor.evidence_vectorizer,
        predictor.similarity_vectorizer,
        predictor.scaler
    )

    if not np.isfinite(X.data).all():
        raise ValueError("Non-finite feature values detected.")

    probabilities = predictor.model.predict_proba(X)[0]

    support_index = predictor.classes.index("SUPPORTS")
    refute_index = predictor.classes.index("REFUTES")

    p_supports = float(probabilities[support_index])
    p_refutes = float(probabilities[refute_index])

    prediction = predictor.model.predict(X)[0]

    return {
        "prediction": str(prediction),
        "p_supports": round(p_supports, 4),
        "p_refutes": round(p_refutes, 4),
        "confidence": round(
            max(p_supports, p_refutes), 4
        )
    }


def verify_original_predictions(predictor, dataset):
    """Compare direct inference with saved E15 API results."""

    previous = pd.read_csv(E15_RESULTS).set_index("id")

    if not previous.index.is_unique:
        raise ValueError("Duplicate IDs in E15 results.")

    if set(previous.index) != {item["id"] for item in dataset}:
        raise ValueError("E15 result IDs do not match dataset.")

    mismatches = []
    max_difference = 0.0

    for item in dataset:

        result = experimental_predict(
            predictor,
            item["claim"],
            item["evidence"],
            item.get("wikiTitle") or ""
        )

        expected = previous.loc[item["id"]]

        support_difference = abs(
            result["p_supports"] - expected["pSupports"]
        )

        refute_difference = abs(
            result["p_refutes"] - expected["pRefutes"]
        )

        difference = max(
            support_difference,
            refute_difference
        )

        max_difference = max(
            max_difference, difference
        )

        if (
            result["prediction"] != expected["prediction"]
            or difference > 1e-8
        ):
            mismatches.append(item["id"])

    print("\n=== BASELINE REPRODUCIBILITY ===")
    print("Total claims:", len(dataset))
    print("Matching results:", len(dataset) - len(mismatches))
    print("Mismatches:", len(mismatches))
    print("Maximum probability difference:", max_difference)

    if mismatches:
        print("Mismatch IDs:", mismatches)
        raise ValueError("Baseline verification failed.")

    print("Status: PASSED")


def test_empty_evidence(predictor):
    """Check whether the model accepts empty evidence."""

    claim = "Mars has two natural satellites."

    conditions = {
        "original": "Mars has two moons, Phobos and Deimos.",
        "empty": "",
        "irrelevant": "Venus has a dense atmosphere."
    }

    print("\n=== EMPTY EVIDENCE TECHNICAL TEST ===")
    print("Claim:", claim)

    for condition, evidence in conditions.items():

        result = experimental_predict(
            predictor,
            claim,
            evidence
        )

        print(f"\nCondition: {condition}")
        print(f"Evidence: {evidence!r}")
        print("Prediction:", result["prediction"])
        print("P(SUPPORTS):", result["p_supports"])
        print("P(REFUTES):", result["p_refutes"])
        print("Confidence:", result["confidence"])

def run_experiment(predictor, dataset):
    """Evaluate each claim under three evidence conditions."""

    results = []

    for item in dataset:

        conditions = {
            "original": item["evidence"],
            "empty": "",
            "irrelevant": IRRELEVANT_EVIDENCE
        }

        for condition, evidence in conditions.items():

            prediction = experimental_predict(
                predictor,
                item["claim"],
                evidence,
                item.get("wikiTitle") or ""
            )

            results.append({
                "id": item["id"],
                "category": item["category"],
                "claim": item["claim"],
                "condition": condition,
                "evidence": evidence,
                "originalLabel": item["verifiedLabel"],
                "prediction": prediction["prediction"],
                "pSupports": prediction["p_supports"],
                "pRefutes": prediction["p_refutes"],
                "confidence": prediction["confidence"],
                "matchesOriginalLabel": (
                    prediction["prediction"]
                    == item["verifiedLabel"]
                )
            })

            print(
                f"{item['id']} | "
                f"{condition:10} | "
                f"{prediction['prediction']:8} | "
                f"P(SUPPORTS): "
                f"{prediction['p_supports']:.4f}"
            )

    return pd.DataFrame(results)

def print_condition_metrics(df):
    """Summarize model behaviour under each condition."""

    print("\n=== CONDITION METRICS ===")

    for condition in CONDITIONS:

        group = df[df["condition"] == condition]

        agreement = group["matchesOriginalLabel"].mean()

        mean_confidence = group["confidence"].mean()

        supports_rate = (
            group["prediction"] == "SUPPORTS"
        ).mean()

        refutes_rate = (
            group["prediction"] == "REFUTES"
        ).mean()

        print(f"\nCondition: {condition}")
        print("Samples:", len(group))

        print(
            "Original-label agreement:",
            f"{agreement:.2%}"
        )

        print(
            "Mean confidence:",
            f"{mean_confidence:.2%}"
        )

        print(
            "SUPPORTS predictions:",
            f"{supports_rate:.2%}"
        )

        print(
            "REFUTES predictions:",
            f"{refutes_rate:.2%}"
        )

def print_comparison_metrics(df):
    """Compare modified evidence with original evidence."""

    original = (
        df[df["condition"] == "original"]
        .set_index("id")
        .sort_index()
    )

    print("\n=== PAIRED COMPARISON ===")

    for condition in ["empty", "irrelevant"]:

        modified = (
            df[df["condition"] == condition]
            .set_index("id")
            .sort_index()
        )

        if not original.index.equals(modified.index):
            raise ValueError("Claim IDs do not match.")

        prediction_flips = (
            original["prediction"]
            != modified["prediction"]
        )

        probability_change = (
            modified["pSupports"]
            - original["pSupports"]
        )

        confidence_change = (
            modified["confidence"]
            - original["confidence"]
        )

        original_label_probability = np.where(
            original["originalLabel"] == "SUPPORTS",
            original["pSupports"],
            original["pRefutes"]
        )

        modified_label_probability = np.where(
            original["originalLabel"] == "SUPPORTS",
            modified["pSupports"],
            modified["pRefutes"]
        )

        reference_probability_change = (
            modified_label_probability
            - original_label_probability
        )

        print(f"\nOriginal vs {condition}")

        print(
            "Prediction flips:",
            int(prediction_flips.sum())
        )

        print(
            "Prediction flip rate:",
            f"{prediction_flips.mean():.2%}"
        )

        print(
            "Mean absolute probability change:",
            f"{probability_change.abs().mean():.2%}"
        )

        print(
            "Mean signed P(SUPPORTS) change:",
            f"{probability_change.mean() * 100:+.2f} pp"
        )

        print(
            "Mean original-label probability change:",
            f"{reference_probability_change.mean() * 100:+.2f} pp"
        )

        print(
            "Mean confidence change:",
            f"{confidence_change.mean() * 100:+.2f} pp"
        )

        print(
            "Confidence increased:",
            int((confidence_change > 0).sum())
        )

        print(
            "Confidence decreased:",
            int((confidence_change < 0).sum())
        )

        print(
            "Confidence unchanged:",
            int((confidence_change == 0).sum())
        )

def main():

    print("=== E16a: EVIDENCE ABLATION ===")

    dataset = load_dataset()
    print("Dataset checksum: VERIFIED")

    predictor = FeverPredictor()

    verify_original_predictions(predictor, dataset)

    print("\n=== RUNNING FULL EXPERIMENT ===")

    results = run_experiment(predictor, dataset)

    expected_rows = len(dataset) * len(CONDITIONS)

    if len(results) != expected_rows:
        raise ValueError("Unexpected number of results.")

    if results.duplicated(["id", "condition"]).any():
        raise ValueError("Duplicate experimental results.")

    print_condition_metrics(results)

    print_comparison_metrics(results)

    OUTPUT.parent.mkdir(parents=True, exist_ok=True)

    results.to_csv(OUTPUT, index=False)

    print("\n=== EXPERIMENT COMPLETE ===")
    print("Total predictions:", len(results))
    print("Results saved:", OUTPUT)

if __name__ == "__main__":
    main()

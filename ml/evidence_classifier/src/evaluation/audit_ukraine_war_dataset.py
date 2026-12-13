import json
from pathlib import Path
from collections import Counter

ROOT = Path(__file__).resolve().parents[4]

DATASET = (
    ROOT
    / "ml/evidence_classifier/data/evaluation"
    / "datasets/ukraine_war_claims_v1.json"
)

REQUIRED_FIELDS = {
    "id",
    "category",
    "claim",
    "evidence",
    "wikiTitle",
    "verifiedLabel",
    "sourceName",
    "sourceUrl",
    "sourceDate",
    "claimOrigin"
}

VALID_LABELS = {"SUPPORTS", "REFUTES"}
VALID_ORIGINS = {"constructed", "real_world"}


def audit_dataset(dataset):
    errors = []

    ids = Counter(item["id"] for item in dataset)
    labels = Counter(item["verifiedLabel"] for item in dataset)
    categories = Counter(item["category"] for item in dataset)
    origins = Counter(item["claimOrigin"] for item in dataset)

    # Check dataset size.
    if len(dataset) != 40:
        errors.append("Expected 40 samples.")

    # Check duplicate IDs.
    for item_id, count in ids.items():
        if count > 1:
            errors.append(f"Duplicate ID: {item_id}")

    # Check individual records.
    for item in dataset:
        item_id = item["id"]

        missing = REQUIRED_FIELDS - item.keys()

        if missing:
            errors.append(
                f"{item_id}: Missing fields {missing}"
            )

        if item["verifiedLabel"] not in VALID_LABELS:
            errors.append(f"{item_id}: Invalid label")

        if item["claimOrigin"] not in VALID_ORIGINS:
            errors.append(f"{item_id}: Invalid origin")

        for field in [
            "claim", "evidence", "sourceName", "sourceUrl"
        ]:
            if not str(item.get(field) or "").strip():
                errors.append(f"{item_id}: Empty {field}")

        if not item.get("sourceUrl", "").startswith("https://"):
            errors.append(f"{item_id}: Invalid source URL")

        if item["claimOrigin"] == "real_world":
            if not item.get("claimSourceUrl"):
                errors.append(
                    f"{item_id}: Missing claim source"
                )

    # Check class balance.
    if labels != {"SUPPORTS": 20, "REFUTES": 20}:
        errors.append("Unexpected class distribution.")

    # Check category balance.
    if len(categories) != 8:
        errors.append("Expected 8 categories.")

    for category, count in categories.items():
        if count != 5:
            errors.append(
                f"{category}: Expected 5 samples, got {count}"
            )

    # Check exact duplicate claims.
    claims = Counter(
        item["claim"].strip().casefold()
        for item in dataset
    )

    for claim, count in claims.items():
        if count > 1:
            errors.append(f"Duplicate claim: {claim}")

    print("=== DATASET STRUCTURAL AUDIT ===")
    print("Total samples:", len(dataset))
    print("Labels:", labels)
    print("Categories:", categories)
    print("Origins:", origins)

    print("\n=== AUDIT RESULT ===")

    if errors:
        for error in errors:
            print("ERROR:", error)

        print("Status: FAILED")
    else:
        print("Errors: 0")
        print("Status: PASSED")

    return errors


def main():
    dataset = json.loads(
        DATASET.read_text(encoding="utf-8")
    )

    errors = audit_dataset(dataset)

    if errors:
        raise SystemExit(1)


if __name__ == "__main__":
    main()

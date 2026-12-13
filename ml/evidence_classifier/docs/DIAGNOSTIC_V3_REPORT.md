# E06b — Diagnostic V3 Evaluation Report

## 1. Objective

Evaluate the strengths, weaknesses, and classification behaviour of the trained E06b evidence relationship classifier using a controlled diagnostic dataset.

The model was not retrained or modified during this evaluation.

## 2. Dataset

The diagnostic dataset contains 180 claim-evidence samples organized into 90 pairs.

| Category | Samples |
|---|---:|
| Entity substitution | 30 |
| Number substitution | 30 |
| Date substitution | 30 |
| Negation | 30 |
| Relation changes | 30 |
| Paraphrasing | 30 |
| **Total** | **180** |

Class distribution:

- SUPPORTS: 105 samples
- REFUTES: 75 samples

The dataset contains 75 contradiction pairs and 15 paraphrase pairs.

## 3. Evaluation Results

| Metric | Result |
|---|---:|
| Accuracy | 77.78% |
| Majority class baseline | 58.33% |
| Balanced accuracy | 74.67% |
| Macro F1-score | 75.40% |
| Improvement over baseline | 19.44 pp |
| Correct predictions | 140/180 |

### Classification Report

| Class | Precision | Recall | F1-score |
|---|---:|---:|---:|
| SUPPORTS | 74.81% | 93.33% | 83.05% |
| REFUTES | 85.71% | 56.00% | 67.74% |

### Confusion Matrix

Rows represent actual labels. Columns represent predicted labels.

| Actual / Predicted | SUPPORTS | REFUTES |
|---|---:|---:|
| SUPPORTS | 98 | 7 |
| REFUTES | 33 | 42 |

### Prediction Distribution

| Class | Actual | Predicted |
|---|---:|---:|
| SUPPORTS | 58.33% | 72.78% |
| REFUTES | 41.67% | 27.22% |

The model shows a clear tendency to predict SUPPORTS.

## 4. Performance by Category

| Category | Correct | Accuracy |
|---|---:|---:|
| Negation | 30/30 | 100.00% |
| Date | 28/30 | 93.33% |
| Paraphrase | 26/30 | 86.67% |
| Number | 19/30 | 63.33% |
| Relation | 19/30 | 63.33% |
| Entity | 18/30 | 60.00% |

## 5. Pair Analysis

| Metric | Result |
|---|---:|
| Both claims classified correctly | 50/90 (55.56%) |
| Correct contradiction ordering | 67/75 (89.33%) |
| Stable paraphrase predictions | 11/15 (73.33%) |

The model frequently assigns a higher SUPPORTS probability to the supported claim than to the refuted claim. However, both claims may still receive the same predicted label.

For example, in diagnostic pair 007:

| Verified label | P(SUPPORTS) | Prediction |
|---|---:|---|
| SUPPORTS | 0.9871 | SUPPORTS |
| REFUTES | 0.9523 | SUPPORTS |

This demonstrates that correct probability ordering does not necessarily result in correct classification.

## 6. Reproducibility Verification

During the evaluation audit, an inconsistency was identified between the diagnostic API request field `wikiTitle` and the expected FastAPI field `wiki_title`.

The request field was corrected, and all 180 samples were evaluated again.

All diagnostic samples had an empty context title.

The original and corrected result files produced identical SHA-256 hashes, confirming that the correction did not change any recorded predictions or probabilities.

The original results were preserved.

## 7. Limitations

- The model incorrectly classifies 44% of REFUTES samples.
- Entity, number, and relation substitutions remain challenging.
- High performance on explicit negation does not demonstrate general semantic reasoning.
- High SUPPORTS probabilities do not guarantee factual correctness.
- The diagnostic dataset is controlled and does not represent the full complexity of real-world misinformation.
- Pair ordering is verified for the current dataset, but the evaluation implementation remains order-dependent.

## 8. Relevance to the Installation

These limitations are relevant to *The Anatomy of Distortion: A Digital Mirror*.

The installation does not present the machine as an objective source of truth. Instead, it exposes differences between human judgment, machine predictions, and curated verified evidence.

The evaluation demonstrates that machine confidence and classification correctness are not equivalent.

## 9. Next Steps

- E15 — Ukraine War Domain Evaluation.
- E16 — Evidence Contribution Evaluation.
- Evaluate the model on domain-specific claims without retraining.
- Document the model's limitations within the installation context.

## 10. Reproduction

Run from the project root while the ML API is active:

```bash
ml/.venv/Scripts/python.exe ml/evidence_classifier/src/evaluation/evaluate_diagnostic_v3.py
```

Dataset:

`data/evaluation/datasets/diagnostic_claims_v3.json`

Original results:

`data/evaluation/results/diagnostic_results_v3.csv`

Verified results:

`data/evaluation/results/diagnostic_results_v3_corrected.csv`

All paths above are relative to `ml/evidence_classifier/`.
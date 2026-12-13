# E16 — Evidence Contribution Analysis

## 1. Research Objective

The objective of this experiment was to investigate how evidence contributes to the predictions of the E06b claim-evidence relationship classifier.

Previous experiments demonstrated that the model achieved 77.96% accuracy on the FEVER development dataset. However, a claim-only baseline achieved 73.94%, raising an important research question:

**What does the evidence actually add?**

Two complementary experiments were conducted:

- **E16a — Evidence Ablation:** investigates the effect of removing or replacing relevant evidence.
- **E16b — Counterfactual Evidence:** investigates whether the model distinguishes supporting evidence from contradictory evidence.

The trained E06b model remained unchanged throughout both experiments.

## 2. Experimental Setup

| Component | Configuration |
|---|---|
| Model | E06b |
| Algorithm | Logistic Regression |
| Text representation | TF-IDF |
| Additional features | Claim-evidence relationship features |
| Training | No additional training |
| Model parameters | Unchanged |
| Classification labels | SUPPORTS, REFUTES |
| E16a predictions | 120 |
| E16b predictions | 20 |
| Total experimental predictions | 140 |

Both experiments reused the original fitted vectorizers, feature extraction pipeline, scaler, and classifier.

Direct model inference was used because the production API intentionally rejects empty evidence. No production validation rules were modified.

## 3. E16a — Evidence Ablation

### 3.1 Methodology

The experiment used the 40 claims from the frozen E15 Ukraine War evaluation dataset.

Each claim was evaluated under three conditions:

- **Original:** the original relevant evidence.
- **Empty:** an empty evidence string.
- **Irrelevant:** a fixed unrelated passage about triangle geometry.

The claim, model parameters, and preprocessing pipeline remained unchanged.

Before running the experiment, all 40 original predictions were compared with the previously saved E15 API results.

### 3.2 Baseline Reproducibility

| Metric | Result |
|---|---:|
| Compared predictions | 40 |
| Matching predictions | 40 |
| Mismatches | 0 |
| Maximum probability difference | 0.0 |
| Verification status | PASSED |

Direct inference reproduced the original E15 predictions and reported probabilities exactly.

### 3.3 Experimental Results

| Metric | Original | Empty | Irrelevant |
|---|---:|---:|---:|
| Samples | 40 | 40 | 40 |
| Original-label agreement | 67.50% | 52.50% | 50.00% |
| Mean confidence | 73.36% | 86.49% | 95.78% |
| SUPPORTS predictions | 47.50% | 87.50% | 0.00% |
| REFUTES predictions | 52.50% | 12.50% | 100.00% |

For the modified evidence conditions, original-label agreement is reported instead of classification accuracy because the original labels do not necessarily describe the relationship between the claim and the modified evidence.

### 3.4 Paired Comparison

| Metric | Original vs Empty | Original vs Irrelevant |
|---|---:|---:|
| Prediction flips | 16 | 19 |
| Prediction flip rate | 40.00% | 47.50% |
| Mean absolute probability change | 38.52 pp | 36.78 pp |
| Mean signed P(SUPPORTS) change | +37.65 pp | -36.78 pp |
| Mean original-label probability change | -11.45 pp | -12.07 pp |
| Mean confidence change | +13.13 pp | +22.43 pp |
| Confidence increased | 32/40 | 39/40 |

All changes are calculated relative to the original evidence condition.

### 3.5 Interpretation

The results demonstrate that evidence substantially influences the model's predictions.

Removing evidence reduced original-label agreement by 15 percentage points. Replacing evidence with the selected irrelevant passage reduced agreement by 17.5 percentage points.

Without evidence, the model strongly favored SUPPORTS. With the selected irrelevant passage, it classified every claim as REFUTES.

A particularly important observation was that model confidence increased when evidence was removed or replaced with unrelated information.

This suggests that the model does not reliably associate insufficient evidence with uncertainty.

### 3.6 Examples of High Confidence Without Evidence

| Claim ID | Original Label | Prediction | Confidence |
|---|---|---|---:|
| ukr-017 | REFUTES | SUPPORTS | 96.63% |
| ukr-030 | REFUTES | SUPPORTS | 95.71% |
| ukr-010 | REFUTES | SUPPORTS | 95.25% |

These examples demonstrate that high model confidence does not necessarily indicate reliable evidence-based reasoning.

## 4. E16b — Counterfactual Evidence

### 4.1 Methodology

A synthetic diagnostic dataset containing 10 fixed claims was created.

Each claim was paired with two evidence passages:

- Supporting evidence.
- Refuting evidence.

The dataset covered five contradiction categories.

| Category | Claims | Predictions |
|---|---:|---:|
| Explicit negation | 2 | 4 |
| Numerical contradiction | 2 | 4 |
| Date contradiction | 2 | 4 |
| Entity substitution | 2 | 4 |
| Semantic contradiction | 2 | 4 |
| Total | 10 | 20 |

The objective was to isolate the model's response to changes in the relationship between a claim and its evidence.

### 4.2 Evaluation Metrics

In addition to classification accuracy and recall, the following paired metrics were calculated:

- **Directional Accuracy:** the proportion of pairs where supporting evidence receives a higher SUPPORTS probability than refuting evidence.
- **Both Correct Rate:** the proportion of pairs where both evidence passages are classified correctly.
- **Prediction Flip Rate:** the proportion of pairs where changing the evidence changes the predicted class.
- **Reverse Flip:** a class change in the opposite direction to the expected relationship.
- **Probability Gap:** the SUPPORTS probability with supporting evidence minus the SUPPORTS probability with refuting evidence.

### 4.3 Overall Results

| Metric | Result |
|---|---:|
| Total predictions | 20 |
| Correct predictions | 13 |
| Accuracy | 65.00% |
| Majority-class baseline | 50.00% |
| SUPPORTS recall | 100.00% |
| REFUTES recall | 30.00% |
| Balanced accuracy | 65.00% |
| Macro F1 | 0.6011 |
| Directional accuracy | 90.00% |
| Both correct rate | 30.00% |
| Prediction flip rate | 30.00% |
| Reverse flips | 0 |
| Mean probability gap | +22.54 pp |

### 4.4 Confusion Matrix

Rows represent expected labels. Columns represent predicted labels.

| Actual / Predicted | SUPPORTS | REFUTES |
|---|---:|---:|
| SUPPORTS | 10 | 0 |
| REFUTES | 7 | 3 |

The model correctly classified all supporting evidence passages but detected only three of the ten contradictions.

### 4.5 Results by Category

| Category | Directional Accuracy | Both Correct Rate | Mean Probability Gap |
|---|---:|---:|---:|
| Date | 100% | 100% | +69.88 pp |
| Number | 100% | 50% | +26.66 pp |
| Negation | 100% | 0% | +12.10 pp |
| Entity | 100% | 0% | +4.04 pp |
| Semantic | 50% | 0% | +0.04 pp |

### 4.6 Individual Pair Results

| ID | Category | Supporting P(S) | Refuting P(S) | Gap (pp) | Both Correct |
|---|---|---:|---:|---:|---|
| cf-001 | Negation | 0.9141 | 0.7307 | +18.34 | No |
| cf-002 | Negation | 0.9566 | 0.8981 | +5.85 | No |
| cf-003 | Number | 0.9613 | 0.4469 | +51.44 | Yes |
| cf-004 | Number | 0.9593 | 0.9406 | +1.87 | No |
| cf-005 | Date | 0.8616 | 0.1662 | +69.54 | Yes |
| cf-006 | Date | 0.8594 | 0.1571 | +70.23 | Yes |
| cf-007 | Entity | 0.9532 | 0.9013 | +5.19 | No |
| cf-008 | Entity | 0.9036 | 0.8748 | +2.88 | No |
| cf-009 | Semantic | 0.9461 | 0.9408 | +0.53 | No |
| cf-010 | Semantic | 0.8036 | 0.8081 | -0.45 | No |

P(S) represents the predicted probability of SUPPORTS.

## 5. Error Analysis

### 5.1 Numerical Contradictions

The model successfully detected a contradiction involving digits:

- Supporting evidence: 120 samples.
- Refuting evidence: 80 samples.
- Probability gap: 51.44 percentage points.

However, it failed to detect a contradiction involving numbers written as words:

- Supporting evidence: six elevators.
- Refuting evidence: four elevators.
- Probability gap: 1.87 percentage points.

The current numerical feature extraction uses a regular expression that detects digits but does not recognize numbers written as words.

These observations are consistent with a limitation of the current numerical features. However, a larger controlled experiment using identical claims with different numerical representations is required to establish the effect.

### 5.2 Date Contradictions

Both date contradiction pairs were classified correctly.

The existing number overlap and number mismatch features may contribute to this behavior. Their individual contribution has not been isolated in this experiment.

### 5.3 Negation and Entity Substitution

The model responded in the expected probability direction for all four negation and entity pairs.

However, none of these pairs was fully classified correctly.

This indicates that detecting changes in evidence does not necessarily result in successful contradiction classification.

### 5.4 Semantic Contradictions

The weakest results were observed in the semantic category.

For example:

**Claim:** The temperature increased during the experiment.

| Evidence | P(SUPPORTS) |
|---|---:|
| The temperature rose during the experiment. | 0.8036 |
| The temperature fell during the experiment. | 0.8081 |

The contradictory evidence received a slightly higher SUPPORTS probability than the supporting evidence.

The current TF-IDF representation and handcrafted relationship features do not reliably distinguish all semantic contradictions.

## 6. Combined Findings

The two experiments provide complementary insights.

| Research Question | Finding |
|---|---|
| Does evidence influence predictions? | Yes, substantially on the evaluated samples. |
| Does original evidence improve agreement with verified labels? | Yes, compared with the two modified conditions. |
| Does the model reliably detect contradictions? | No. |
| Does the model distinguish insufficient evidence from contradiction? | Not reliably. |
| Does high confidence guarantee correctness? | No. |
| Does evidence sensitivity demonstrate semantic understanding? | No. |

E16a demonstrated that evidence contributes to the model's predictions.

E16b demonstrated that the model often responds in the expected probability direction but fails to classify many contradictory relationships correctly.

Together, these findings show that evidence sensitivity and reliable evidence-based reasoning are different capabilities.

## 7. Relationship to Previous Experiments

| Evaluation | Samples | Accuracy | SUPPORTS Recall | REFUTES Recall |
|---|---:|---:|---:|---:|
| FEVER E06b | 13,202 | 77.96% | — | — |
| Diagnostic V3 | 180 | 77.78% | 93.33% | 56.00% |
| Installation Claims | 12 | 66.67% | 100.00% | 42.86% |
| E15 Ukraine War | 40 | 67.50% | 65.00% | 70.00% |
| E16b Counterfactual | 20 | 65.00% | 100.00% | 30.00% |

These datasets differ in size, composition, and difficulty. Their results should not be treated as directly comparable benchmark scores.

The experiments collectively reveal that model performance and class preference depend on the characteristics of the input data.

## 8. Relevance to the Installation

The findings are directly relevant to *The Anatomy of Distortion: A Digital Mirror*.

The installation explores the relationship between human judgment, machine interpretation, evidence, and trust.

The model's ability to produce highly confident predictions without sufficient evidence demonstrates an important limitation of artificial intelligence.

Rather than presenting the machine as an authoritative source of truth, the installation presents its predictions as interpretations that can be compared with independently verified information.

The curated verified labels remain the reference used to evaluate distortion.

## 9. Future Improvements

| Improvement | Objective |
|---|---|
| Number normalization | Recognize numbers written as words. |
| Improved negation features | Detect more complex negative relationships. |
| Entity relationship features | Improve detection of entity substitutions. |
| NOT ENOUGH INFO class | Distinguish insufficient evidence from contradiction. |
| Semantic embeddings | Improve representation of semantic relationships. |
| Transformer-based NLI | Investigate contextual claim-evidence reasoning. |
| Probability calibration | Improve the reliability of reported confidence. |
| Expanded diagnostic datasets | Evaluate improvements using larger controlled samples. |

The current E06b model will remain the reproducible baseline for future experiments.

## 10. Limitations

- E16a contains only 40 claims from a curated evaluation dataset.
- Only one irrelevant passage was used.
- The irrelevant passage contains a number, which may activate numerical mismatch features.
- Empty and irrelevant evidence may represent out-of-distribution inputs.
- Empty-evidence inference is not equivalent to a separately trained claim-only model.
- E16b contains only 10 synthetic pairs, with two pairs per category.
- Some supporting passages repeat the original claims, potentially favoring lexical similarity.
- The exact contribution of individual relationship features was not isolated.
- The model supports only two classification labels.
- Reported confidence represents the maximum predicted class probability and has not been independently calibrated.
- The experiments do not establish general-purpose fact-checking or semantic reasoning capabilities.

## 11. Reproducibility

### Evaluation Scripts

- `ml/evidence_classifier/src/evaluation/e16a_evidence_ablation.py`
- `ml/evidence_classifier/src/evaluation/e16b_counterfactual_evidence.py`

### Evaluation Datasets

- `ml/evidence_classifier/data/evaluation/datasets/ukraine_war_claims_v1.json`
- `ml/evidence_classifier/data/evaluation/datasets/counterfactual_evidence_v1.json`

### Dataset Checksums (SHA256)

**E15 Ukraine War dataset:**

`e95f6f9831bc33b401e10134b14c7493e5581ec48a5ca194c7178622f2ab0c58`

**E16b Counterfactual dataset:**

`cc9a2c0d1e20979f1b234e1ffb48127999564d19c76700f7513b626a9f6056c9`

### Result Files

- `e16a_evidence_ablation_results.csv`
- `e16b_counterfactual_results.csv`
- `e16b_counterfactual_pairs.csv`

All result files are located in:

`ml/evidence_classifier/data/evaluation/results/`

### Execution

From the project root, using the configured Python environment:

```bash
python ml/evidence_classifier/src/evaluation/e16a_evidence_ablation.py

python ml/evidence_classifier/src/evaluation/e16b_counterfactual_evidence.py
```

The Spring Boot orchestrator and FastAPI service are not required for these experiments.

### Validation Status

| Validation | Status |
|---|---|
| E15 baseline reproducibility | PASSED |
| Dataset checksum verification | PASSED |
| E16a result integrity audit | PASSED |
| E16b dataset audit | PASSED |
| E16b result integrity audit | PASSED |
| Probability consistency | PASSED |
| Duplicate record checks | PASSED |

## 12. Conclusion

The E16 experiments demonstrate that evidence provides a measurable contribution to the E06b classifier.

However, the model remains sensitive to statistical and lexical relationships that do not always correspond to logical entailment or contradiction.

Relevant evidence improved agreement with the verified labels, while missing and irrelevant evidence produced substantial prediction changes and unexpectedly high confidence.

The counterfactual experiment further demonstrated that correct probability direction does not necessarily lead to correct classification.

These limitations support the conceptual objective of the installation: exploring the difference between confidence, interpretation, evidence, and truth.

The current model is suitable as an experimental component of the interactive installation, but it should not be considered a reliable standalone fact-checking system.
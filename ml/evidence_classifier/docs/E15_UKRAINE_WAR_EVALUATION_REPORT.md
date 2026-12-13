# E15 — Ukraine War Cross-Domain Evaluation

## 1. Objective

Evaluate the existing E06b evidence relationship classifier on claims related to Russia's war against Ukraine.

The experiment investigates:

- Cross-domain classification performance.
- Class prediction bias.
- Performance across thematic categories.
- Differences between constructed and real-world claims.
- Classification errors and model limitations.
- Suitability of the model for the Digital Mirror installation.

No additional training, parameter optimization, or threshold adjustment was performed.

## 2. Dataset

A curated domain-specific evaluation dataset was created using documentary evidence from international institutions and fact-checking organizations.

| Parameter | Value |
|---|---:|
| Total samples | 40 |
| SUPPORTS | 20 |
| REFUTES | 20 |
| Thematic categories | 8 |
| Constructed claims | 26 |
| Real-world claims | 14 |
| Majority-class baseline | 50% |

Each sample contains a claim, evidence, a verified relationship label, source information, and claim provenance.

All Wikipedia title fields were intentionally left empty.

The dataset underwent structural validation, semantic review, corrections, and screening for explicit fact-checking verdicts in the evidence.

External source verification was partial.

The dataset was frozen before model evaluation.

## 3. Experimental Setup

- Model: E06b
- Algorithm: Logistic Regression
- Features: TF-IDF and numerical relationship features
- Inference: FastAPI prediction endpoint
- Dataset: `ukraine_war_claims_v1.json`
- Evaluation script: `evaluate_ukraine_war.py`
- Results: `e15_ukraine_war_results.csv`

## 4. Overall Results

| Metric | Result |
|---|---:|
| Correct predictions | 27/40 |
| Incorrect predictions | 13/40 |
| Accuracy | 67.50% |
| Balanced Accuracy | 67.50% |
| Macro F1 | 0.6748 |
| Majority-class baseline | 50.00% |
| Improvement over baseline | +17.50 pp |

The model correctly classified seven more samples than a constant majority-class classifier.

However, its performance remains insufficient for reliable automated fact-checking.

## 5. Classification Metrics

| Class | Precision | Recall | F1-score | Support |
|---|---:|---:|---:|---:|
| SUPPORTS | 0.6842 | 0.6500 | 0.6667 | 20 |
| REFUTES | 0.6667 | 0.7000 | 0.6829 | 20 |

### Confusion Matrix

| Actual / Predicted | SUPPORTS | REFUTES |
|---|---:|---:|
| SUPPORTS | 13 | 7 |
| REFUTES | 6 | 14 |

### Prediction Distribution

| Prediction | Count | Percentage |
|---|---:|---:|
| SUPPORTS | 19 | 47.50% |
| REFUTES | 21 | 52.50% |

Unlike previous evaluations, E15 did not exhibit a strong preference for SUPPORTS.

This suggests that the observed prediction bias depends on the evaluation data. A balanced prediction distribution does not, however, demonstrate the absence of other forms of bias.

## 6. Performance by Category

| Category | Correct | Accuracy |
|---|---:|---:|
| Historical facts and disinformation | 5/5 | 100% |
| International law and courts | 5/5 | 100% |
| Civilian infrastructure and humanitarian impact | 4/5 | 80% |
| NATO and international relations | 4/5 | 80% |
| Crimea 2014 | 3/5 | 60% |
| Documented statements and official decisions | 3/5 | 60% |
| Sanctions and international resolutions | 3/5 | 60% |
| Full-scale invasion 2022 | 0/5 | 0% |

Performance varied considerably across categories.

The full-scale invasion category produced five incorrect predictions, including errors involving numerical contradictions, dates, and supported factual statements.

Each category contains only five samples. These results should therefore be interpreted as preliminary observations rather than reliable estimates of category-level performance.

## 7. Performance by Claim Origin

| Metric | Constructed | Real-world |
|---|---:|---:|
| Samples | 26 | 14 |
| Correct predictions | 16 | 11 |
| Accuracy | 61.54% | 78.57% |
| Balanced Accuracy | 58.33% | 87.50% |
| Macro F1 | 0.5752 | 0.7143 |
| Majority-class baseline | 69.23% | 85.71% |

Although real-world claims achieved higher accuracy, neither subgroup exceeded its own majority-class accuracy baseline.

The real-world subgroup contains only two REFUTES samples. Both were classified correctly, but this is insufficient to establish reliable performance on real-world disinformation.

## 8. Error Analysis

### 8.1 Semantic Equivalence and Negation

**Sample:** ukr-005

**Claim:** Resolution 68/262 called on states not to recognize changes to Crimea's status based on the referendum.

**Evidence:** Paragraph 6 requests that states and international organizations withhold recognition of status changes resulting from the Crimean referendum.

| Parameter | Result |
|---|---|
| Expected | SUPPORTS |
| Predicted | REFUTES |
| P(SUPPORTS) | 0.0017 |
| P(REFUTES) | 0.9983 |

The model failed to recognize the semantic equivalence between "not to recognize" and "withhold recognition".

A possible explanation is the negation mismatch feature. However, feature contribution analysis would be required to confirm this hypothesis.

### 8.2 Numerical Contradiction

**Sample:** ukr-010

The claim specifies four nuclear reactor units, while the evidence specifies six.

| Parameter | Result |
|---|---|
| Expected | REFUTES |
| Predicted | SUPPORTS |
| P(SUPPORTS) | 0.5408 |

The model failed to identify the numerical contradiction.

One possible limitation is the representation of numbers written as words.

### 8.3 Quantitative Reasoning

**Sample:** ukr-007

The claim states that fewer than 100 UN member states voted in favour of a resolution, while the evidence reports 141 votes in favour.

| Parameter | Result |
|---|---|
| Expected | REFUTES |
| Predicted | SUPPORTS |
| P(SUPPORTS) | 0.5473 |

The model failed to identify the contradiction involving a numerical comparison.

TF-IDF does not explicitly perform arithmetic or interpret quantitative relationships.

### 8.4 Most Confident Errors

| Sample | Expected | Predicted | Confidence |
|---|---|---|---:|
| ukr-005 | SUPPORTS | REFUTES | 99.83% |
| ukr-018 | SUPPORTS | REFUTES | 76.39% |
| ukr-003 | SUPPORTS | REFUTES | 74.22% |
| ukr-031 | SUPPORTS | REFUTES | 73.66% |
| ukr-038 | SUPPORTS | REFUTES | 69.22% |

All five most confident errors were incorrect REFUTES predictions.

The results demonstrate that a high model-assigned probability does not guarantee a correct classification.

## 9. Comparison with Previous Evaluations

| Dataset | Samples | Accuracy | Macro F1 |
|---|---:|---:|---:|
| FEVER Validation | 13,202 | 77.96% | 0.7788 |
| Diagnostic V3 | 180 | 77.78% | 0.7540 |
| Installation Claims | 12 | 66.67% | 0.6571 |
| E15 Ukraine War | 40 | 67.50% | 0.6748 |

E15 accuracy was 10.46 percentage points lower than FEVER validation accuracy.

This difference is consistent with domain shift, although differences in dataset construction, sample size, and difficulty may also contribute.

## 10. Relevance to the Installation

The Anatomy of Distortion: A Digital Mirror explores the relationship between human judgment, machine interpretation, and documentary evidence.

The experiment demonstrates that:

- Machine predictions can differ from verified evidence relationships.
- High model confidence does not guarantee correctness.
- Classification behaviour changes across evaluation datasets.
- Numerical and semantic contradictions remain challenging.

These limitations are relevant to the artistic concept of the installation.

The model is presented as a fallible machine interpretation rather than an authoritative fact-checking system.

Its predicted probabilities should not be interpreted as objective probabilities of truth.

## 11. Limitations

- Small evaluation dataset.
- Only five samples per thematic category.
- Unequal class distributions within claim-origin subgroups.
- Only two real-world REFUTES samples.
- Partial external source verification.
- Related claims and shared documentary sources.
- No independent assessment of annotation agreement.
- No probability calibration assessment.
- No NOT ENOUGH INFO class.
- Possible overlap with previously encountered training information has not been ruled out.

E15 should be considered a pilot cross-domain evaluation, not an independent benchmark of general fact-checking performance.

## 12. Reproducibility

Dataset freeze commit:

`6d644fe`

Dataset SHA-256:

`e95f6f9831bc33b401e10134b14c7493e5581ec48a5ca194c7178622f2ab0c58`

### Results File Audit

| Check | Result |
|---|---:|
| Rows | 40 |
| Unique IDs | 40 |
| Correct predictions | 27 |
| Incorrect predictions | 13 |
| Missing predictions | 0 |
| Maximum probability sum deviation | 0.0 |

With the E06b prediction API running, execute from the project root:

`python ml/evidence_classifier/src/evaluation/evaluate_ukraine_war.py`

## 13. Conclusion

The E06b model achieved 67.50% accuracy on the curated Ukraine war evaluation dataset, exceeding the overall majority-class baseline by 17.50 percentage points.

The experiment revealed limitations involving semantic equivalence, numerical reasoning, and confident incorrect predictions.

Unlike previous evaluations, the model did not show a strong preference for SUPPORTS.

The results support the use of E06b as a fallible experimental component of the Digital Mirror installation, but not as a reliable automated fact-checking system.

The next experiment, E16, will investigate how changes in the supplied evidence affect model predictions without additional training.
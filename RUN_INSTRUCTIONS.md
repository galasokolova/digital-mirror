# Digital Mirror — Run Instructions

**The Anatomy of Distortion: A Digital Mirror**

Milestone 2 — December 2026

## 1. Tested Environment

The installation was successfully tested on the following environment:

| Component | Version |
|---|---|
| Operating System | Windows 11 (64-bit) |
| Java (OpenJDK) | 21.0.2 |
| Apache Maven | 3.9.5 |
| Python | 3.12.0 |
| scikit-learn | 1.9.1 |
| joblib | 1.6.0 |
| FastAPI | 0.165.0 |
| Uvicorn | 0.54.0 |

A webcam, speakers, a modern web browser, and an internet connection for dependency installation and externally hosted resources are recommended.

Physical Arduino hardware is not required for the simulated prototype.

## 2. Clone the Repository

```bash
git clone --branch experiment/installation-model-evaluation https://github.com/galasokolova/digital-mirror.git
cd digital-mirror
```

## 3. Trained Model

The trained E06b evidence classification model is included in the repository:

```text
ml/evidence_classifier/models/fever_relationship_logreg.joblib
```


## 4. Set Up the Python Environment

The following commands are intended for Windows using Git Bash.

From the repository root:

```bash
python -m venv ml/.venv
ml/.venv/Scripts/python.exe -m pip install --upgrade pip
ml/.venv/Scripts/python.exe -m pip install -r ml/requirements.txt
```

Verify the installed dependencies:

```bash
python -m pip check
```

Expected output:

```text
No broken requirements found.
```

## 5. Start the Installation

From the repository root:

```bash
cd orchestrator
mvn spring-boot:run
```

The Spring Boot orchestrator automatically starts the local FastAPI service and loads the trained E06b model.

The installation is opened in a web browser:

http://localhost:8080/

Allow camera access, press **ACTIVATE**, and follow the on-screen instructions.

Use the virtual potentiometer and interaction buttons to experience the installation without physical Arduino hardware.

Press F11 to enter fullscreen mode.

## 6. Verify the ML Service

While the application is running, open a second terminal:

```bash
curl http://127.0.0.1:8000/health
```

Expected response:

```json
{
  "status": "ok",
  "model_loaded": true,
  "model_version": "e06b"
}
```

## 7. Reproduce the Installation Evaluation

In a second terminal, navigate to the repository root and activate the Python environment:

```bash
source ml/.venv/Scripts/activate
```

Run the evaluation script:

```bash
python ml/evidence_classifier/src/evaluation/test_claims_api.py
```

Expected results:

| Metric | Result |
|---|---:|
| Evaluated claims | 12 |
| Failed API requests | 0 |
| Correct predictions | 8 |
| Accuracy | 66.67% |
| Balanced accuracy | 71.43% |
| REFUTES recall | 42.86% |
| SUPPORTS recall | 100.00% |
| Macro F1-score | 0.6571 |

The evaluation results are saved to:

```text
ml/evidence_classifier/data/evaluation/results/installation_claims_results.csv
```

## 8. Stop the Installation

Press Ctrl+C in the terminal running Spring Boot.

The orchestrator automatically stops the ML service it started.

## 9. Reproducibility Verification

The project was cloned into a separate directory, and all Python dependencies were installed in a new virtual environment.

All 12 model predictions and reported probability scores were successfully reproduced. No API requests failed, and the generated evaluation CSV matched the original version.

All 14 frontend functional checks passed, including camera access, FaceMesh tracking, machine speech, video playback, simulated hardware interaction, ML prediction display, mirror distortion, and documentary evidence presentation.

The clean installation test was conducted on Windows 11. Cross-platform compatibility and physical Arduino interaction were outside the scope of this test.

## 10. Model Limitations

E06b is an experimental claim–evidence classification model, not an autonomous fact-checking system.

The model demonstrates a tendency to predict SUPPORTS and does not reliably identify all contradictory evidence.

Verified reference labels are curated independently of the model's predictions.

These limitations are intentionally acknowledged within the installation.

**Truth is not determined by confidence.**
# The Anatomy of Distortion: A Digital Mirror

**An interactive art installation exploring human perception, artificial intelligence, trust and disinformation surrounding Russia’s war against Ukraine.**

**Author:** Galina Sokolova · IADE · 2026/2027 · Milestone 2

## Artistic concept

The mirror represents perception rather than physical appearance alone. Human belief and machine interpretation are compared independently with curated, documented references. Differences are expressed through generative glass fragmentation. The machine is not an authority on truth.

## Visitor experience

1. **Start Experience:** activate the installation using the screen or physical START/NEXT button.
2. **Introduction:** an edited audiovisual sequence presents the beginning of the full-scale invasion of Ukraine, initial public reactions and the decision to resist and defend the country. SKIP bypasses the introduction.
3. **Machine introduction:** an animated mask introduces the experience within a perspective mirror corridor.
4. **Information:** the visitor sees a live reflection alongside a video or written claim.
5. **Personal judgment:** human and machine reflections appear side by side. The visitor adjusts trust from 0 to 100% and presses CONFIRM.
6. **Distortion and verified reference:** both reflections fracture independently. Scores, the verified label, a factual explanation and source are revealed.
7. **Explore evidence:** where available, documentary sequences present photographs, documents, dates and explanations. NEXT advances to another claim.

## Distortion

`D_h = |T - U|` and `D_m = |T - M|`, where T is the curated reference (REFUTES = 0, SUPPORTS = 1), U is human trust and M is model P(SUPPORTS). Both scores range from 0 to 1. A shared generative shatter engine translates the differences into visual fragmentation. The human reflection remains live inside fragments.

## Machine learning

The locally trained E06b classifier combines separate TF-IDF representations, seven claim–evidence relationship features and balanced Logistic Regression. It classifies supplied evidence as SUPPORTS or REFUTES; it does not retrieve evidence or independently establish truth. The runtime contains 41 claims, including the original Crimea round; E15 evaluates a frozen balanced subset of 40.

| Evaluation | Samples | Accuracy | SUPPORTS recall | REFUTES recall |
|---|---:|---:|---:|---:|
| FEVER development | 13,202 | 77.96% | 83.87% | 72.05% |
| Diagnostic V3 | 180 | 77.78% | 93.33% | 56.00% |
| E15 Ukraine war | 40 | 67.50% | 65.00% | 70.00% |
| E16b counterfactual | 20 | 65.00% | 100.00% | 30.00% |

E16a (40 claims, unchanged model): original evidence yielded 67.5% agreement with verified labels; empty evidence 52.5%; irrelevant evidence 50%. Mean confidence increased from 73.36% to 86.49% and 95.78%, respectively. Modified-evidence agreement is not accuracy against newly verified relationship labels. These findings motivate the artistic distinction between confidence and truth. The model has no NOT ENOUGH INFO class.

## Architecture

- [`frontend/`](frontend/): JavaScript, p5.js, facial landmark tracking, WebGL mask, Canvas 2D glass rendering, audiovisual presentation and interaction state machine.
- [`orchestrator/`](orchestrator/): Java 21 / Spring Boot, REST API, verified references, distortion calculations, ML lifecycle and serial communication (jSerialComm).
- [`ml/`](ml/README.md): Python, FastAPI, scikit-learn, trained model and experimental reports.
- [`arduino/`](arduino/): Arduino Uno firmware and physical interface.

Arduino → USB serial → Spring Boot → `/api/hardware/state` → browser adapter. The browser uses the existing interaction workflow for physical and on-screen controls. The orchestrator calls the local ML API for inference.

## Physical controller

| Component | Pin | Function |
|---|---|---|
| START/NEXT | D2 | Activate / advance |
| CONFIRM | D3 | Submit trust |
| EXPLORE EVIDENCE | D4 | Open available evidence |
| SKIP | D5 | Skip introductory video |
| 10 kΩ potentiometer | A0 | Trust score |

Buttons connect to GND using INPUT_PULLUP; potentiometer outer terminals connect to 5V and GND, wiper to A0. Serial communication uses 9600 baud, request `?`, response `analog,start,confirm,explore,skip` (button event flags 0/1). Firmware debounces button presses; backend normalizes analog input and maintains event counters. The browser polls hardware state. Screen controls remain available as a fallback.

## Running the prototype

Requirements: Java 21, Maven, Python 3.12 with `ml/.venv`, installed dependencies, webcam, speakers, trained E06b model. Follow [ML setup](ml/evidence_classifier/README.md) and [run instructions](RUN_INSTRUCTIONS.md). Model: `ml/evidence_classifier/models/fever_relationship_logreg.joblib`.

For physical control, upload `arduino/DigitalMirrorArduino/DigitalMirrorArduino.ino`, connect the Uno and close Arduino Serial Monitor. In `orchestrator/src/main/resources/application.properties`, set:

```properties
arduino.enabled=true
arduino.port=COM3
arduino.baud-rate=9600
```

Replace COM3 with the actual serial port. For screen-only operation set `arduino.enabled=false`.

From the repository root:

```bash
cd orchestrator
mvn spring-boot:run
```

The orchestrator starts the local ML service if necessary, checks readiness and opens the browser. Visit http://localhost:8080/ if needed. Allow camera access, use START EXPERIENCE and optionally F11. Stop with Ctrl+C; the orchestrator stops the ML process it started. Optional OpenAI-backed dialogue may require credentials and incur costs; do not commit secrets.

## Milestone 2 status

Implemented and functionally tested: physical Arduino controls, screen fallback, introductory video, mirror corridor, live reflection, machine mask, claim presentation, dual evaluation and distortion, verified facts and documentary evidence. The trained model was frozen during final evaluation.

Further work: typography and control styling, audio controls, evidence replay/skip, voice control, glass highlights, persistent visual traces and exhibition refinement. Sound sensor integration was deferred. These are not claimed as completed features.

## Academic context

Master’s programme: Mestrado em Computação Criativa e Inteligência Artificial, IADE.

| Curricular unit | Contribution |
|---|---|
| Automatic Applied Learning | Model training, evaluation and diagnostics |
| Physical Computing and Internet of Things | Live analog and digital inputs, serial integration |
| Introduction to Artificial Intelligence | Machine interpretation, dialogue and limitations |
| Creative Programming | Interactive generative graphics and audiovisual experience |

## Research and credits

- [Initial research](ml/evidence_classifier/docs/ML_RESEARCH_REPORT.md)
- [FEVER experiments](ml/evidence_classifier/docs/FEVER_EXPERIMENTS_REPORT.md)
- [Diagnostic V3](ml/evidence_classifier/docs/DIAGNOSTIC_V3_REPORT.md)
- [E15 domain evaluation](ml/evidence_classifier/docs/E15_UKRAINE_WAR_EVALUATION_REPORT.md)
- [E16 evidence contribution](ml/evidence_classifier/docs/E16_EVIDENCE_CONTRIBUTION_REPORT.md)
- [European Court of Human Rights, Crimea case](https://hudoc.echr.coe.int/#%7B%22itemid%22:%5B%22001-207622%22%5D%7D)
- Video excerpts: [source 1](https://youtu.be/riF-RaD8zq8), [source 2](https://www.youtube.com/watch?v=sjgXQIBsXFg&t=205s), selected and shortened by Galina Sokolova. Original authorship and reuse permissions require confirmation.
- Background music generated using Gemini.
- [Medal image](https://commons.wikimedia.org/wiki/File:Medal_For_the_Return_of_Crimea_avers.png) and [related Ukrainian reporting](https://antikor.ua/ru/articles/201058-kak_medalj_za_vozvrashchenie_kryma_pokazala_vremja_podgotovki_vtorhenija_rossii_v_ukrainu/print). Historical primary documents are presented as documentary artifacts, not independent fact-checking authorities.

**Truth is not determined by confidence.**

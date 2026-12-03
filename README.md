# The Anatomy of Distortion: A Digital Mirror

**An interactive art installation exploring human perception, artificial intelligence, and disinformation surrounding Russia’s war against Ukraine.**

## About the Project

Digital Mirror invites visitors to reflect on how they perceive, evaluate, and trust information.

Through a series of video clips, visitors encounter claims related to Russia’s war against Ukraine. They evaluate each statement while a machine learning model independently assesses the same claim against curated evidence.

The installation compares human judgment, machine prediction, and documented facts.

Rather than presenting artificial intelligence as an authority on truth, Digital Mirror exposes the limitations of both human and machine judgment.

**What happens when the information we believe conflicts with documented reality?**

The installation transforms this conflict into a visual experience: the visitor's reflection fractures like a broken mirror.

## Artistic Concept

The mirror is a metaphor for perception.

It does not simply reflect the visitor's physical appearance. It reflects the relationship between their beliefs and documented reality.

The installation explores three interconnected ideas:

- **Human perception** — how people interpret information and form beliefs.
- **Machine perception** — how artificial intelligence evaluates information through learned statistical patterns.
- **Documented reality** — what can be established through evidence and historical documentation.

The machine is not presented as an objective source of truth. Its predictions can also be incorrect.

The final reference is based on curated evidence rather than the machine's confidence.

## Installation Layout

The installation consists of two interactive screens.

| Position | Panel | Description |
|---|---|---|
| Left | Digital Mirror | A live reflection of the visitor that transforms between a human reflection, an animated metallic mask, and a shattered mirror. |
| Right | Information Canvas | Displays video clips, verified facts, historical documents, photographs, and documentary evidence. |
| Bottom | Interaction Panel | Displays the claim, trust level, human and machine evaluations, and navigation controls. |

### Human Reflection

The visitor sees a live, horizontally mirrored camera image.

After submitting an evaluation, the reflection may fracture according to the difference between the visitor's judgment and the verified reference.

### Machine Reflection

During machine speech, the human reflection transforms into a three-dimensional metallic mask generated from the visitor's facial landmarks.

The mask follows the visitor's facial geometry while maintaining independent mouth animation during speech.

The human and machine reflections occupy the same screen, creating a unified visual identity.

### Information Canvas

The information screen presents:

- Video clips containing claims.
- Verified facts and explanations.
- Historical photographs and documents.
- Animated documentary evidence.
- References to supporting sources.

During the documentary presentation, the information screen expands to occupy the available installation space and returns to its original position afterward.

## Interaction Flow

### 1. Introduction

The machine appears as a metallic mask and introduces the installation:

> I am a mirror. Yet I do not reflect your face. I reflect what you choose to believe.

The visitor is invited to begin the experience.

### 2. Information Presentation

A video clip plays on the information screen.

During playback, the machine remains silent, and the visitor sees their own reflection.

The claim appears as a short written statement after the video.

### 3. Human Evaluation

The machine asks:

> You have heard the statement. How much do you believe it?

The visitor adjusts their trust level using a potentiometer or the on-screen simulator.

| Score | Interpretation |
|---:|---|
| 0% | Complete disbelief |
| 25% | Low trust |
| 50% | Uncertainty |
| 75% | High trust |
| 100% | Complete belief |

The visitor presses **CONFIRM** to submit the evaluation.

### 4. Machine Evaluation

The local machine learning model evaluates the claim against a curated evidence passage.

Its `p_supports` output represents the machine's estimated support for the claim.

The human and machine scores are displayed side by side.

The metallic mask communicates both evaluations and acknowledges its own limitations:

> But I am only a machine. My judgment is not the truth. Let us examine the evidence.

### 5. Reflection Distortion

The human reflection fractures according to the difference between the visitor's evaluation and the verified reference.

The greater the difference, the stronger the visual distortion.

### 6. Verified Facts

The information screen presents the verified result, a concise explanation, and the source of the evidence.

For claims with a documentary presentation, the visitor can explore additional evidence.

### 7. Documentary Evidence

The information screen expands to present historical documents, photographs, dates, and supporting explanations through an animated sequence.

After the presentation, the screen returns to its original size.

The visitor can continue to the next round.

## The Anatomy of Distortion

The distortion index measures the difference between the visitor's trust score and the verified reference.

**D = |H − V|**

Where:

| Symbol | Description |
|---|---|
| D | Distortion intensity |
| H | Human trust score |
| V | Verified reference value |

The verified reference is represented as:

- `REFUTES` = 0
- `SUPPORTS` = 1

### Examples

| Verified reference | Human trust | Distortion |
|---:|---:|---:|
| 0 | 0.00 | 0.00 |
| 0 | 0.25 | 0.25 |
| 0 | 0.50 | 0.50 |
| 0 | 0.85 | 0.85 |
| 0 | 1.00 | 1.00 |
| 1 | 0.85 | 0.15 |
| 1 | 1.00 | 0.00 |

The backend calculates human and machine distortion values independently. However, the current visual implementation applies the shattered mirror effect to the human reflection.

The machine's assessment is communicated through its score, animated mask, and speech.

## Shattered Mirror

The shattered mirror is a generative visual effect that transforms numerical distortion into the physical appearance of broken glass.

The effect uses Delaunay triangulation to generate irregular glass fragments.

Each fragment contains a displaced portion of the live camera reflection.

Distortion intensity influences:

- The number of fracture points.
- The complexity of the fracture pattern.
- The displacement of reflected images.
- The visibility of glass edges.
- The density of microchips.
- The shading of individual fragments.
- The number of falling glass shards.
- The intensity of the initial flash.

| Distortion | Visual response |
|---:|---|
| 0.00 | Intact reflection |
| 0.25 | Subtle fractures |
| 0.50 | Visible fragmentation and displaced reflections |
| 0.75 | Significant fragmentation and falling glass |
| 1.00 | Maximum distortion |

The fracture pattern is generated dynamically, creating a different visual result for each evaluation.

The reflection remains live inside the glass fragments.

## Machine Learning

Digital Mirror uses a locally trained evidence classification model.

The current model, E06b, is based on:

- TF-IDF feature extraction.
- Logistic Regression.
- Supervised learning.
- Claim–evidence classification.

The model estimates whether a provided evidence passage supports or refutes a claim.

Its prediction is used as the machine's evaluation within the installation.

### Model Limitations

The model is not an autonomous fact-checking system.

It does not independently investigate historical events, search for evidence, or establish objective truth.

Its predictions depend on the training data, input text, and learned statistical relationships.

Verified reference labels and documentary evidence are curated separately.

This distinction is an intentional part of the artistic concept.

### Human Intent Classification

A separate intent classifier is being developed to support simple verbal interactions with visitors, including:

- Greetings and farewells.
- Expressions of gratitude.
- Agreement and disagreement.
- Uncertainty.
- Questions and requests for clarification.

This component is intended to make the machine's interaction more natural.

## Academic Context

The project is being developed at **IADE** during the first semester of the **2026/2027 academic year**.

| Curricular unit | Contribution |
|---|---|
| Aprendizagem Automática Aplicada | Dataset preparation, feature extraction, model training, experimentation, and evaluation |
| Computação Física e Internet das Coisas | Arduino, potentiometer, physical buttons, and USB serial communication |
| Introdução à Inteligência Artificial | Machine perception, human–AI interaction, interpretation of model outputs, and AI limitations |
| Programação Criativa | p5.js, FaceMesh, WEBGL, generative geometry, animated masks, and interactive visual effects |

## Technology Stack

| Technology | Purpose |
|---|---|
| Java 21 | Backend application logic |
| Spring Boot | Application orchestration and REST API |
| Python | Machine learning development |
| scikit-learn | Model training and evaluation |
| FastAPI | Local machine learning API |
| JavaScript | Frontend interaction and application control |
| p5.js | Creative coding and generative visual effects |
| ml5.js FaceMesh | Real-time facial landmark detection |
| WEBGL | Three-dimensional machine mask rendering |
| Canvas 2D API | Glass fragment rendering and reflection distortion |
| Web Speech API | Machine voice and speech synthesis |
| HTML and CSS | Fullscreen installation interface |
| Arduino Uno | Physical interaction controls |

## System Architecture

The installation is organized into four main components.

| Directory | Responsibility |
|---|---|
| [`frontend/`](frontend/) | Interactive interface, shared camera, face tracking, machine mask, shattered mirror, video playback, speech, and documentary presentation |
| [`orchestrator/`](orchestrator/) | Spring Boot application, claim sessions, interaction results, ML communication, verified references, and distortion calculations |
| [`ml/`](ml/README.md) | Machine learning datasets, experiments, trained models, evidence classification, and intent classification |
| [`arduino/`](arduino/README.md) | Physical interaction firmware and hardware documentation |

The frontend communicates with the Spring Boot orchestrator, which communicates with the local FastAPI machine learning service.

The application uses a state machine to coordinate video playback, human evaluation, machine speech, confirmation, distortion, and evidence presentation.

## Physical Interaction

The final installation is designed to use a minimal physical control interface.

| Component | Function |
|---|---|
| Potentiometer | Adjust the visitor's trust level |
| START/NEXT button | Begin the experience or continue to the next claim |
| CONFIRM button | Submit the visitor's evaluation |
| Webcam | Capture the visitor's reflection and facial landmarks |
| Display | Present the digital mirror and information canvas |
| Speakers | Play video audio and machine speech |

The current prototype uses an on-screen Arduino simulator.

Physical hardware integration is in development.

## Prototype Status

### Implemented

- [x] Unified two-screen installation layout
- [x] Fullscreen interface
- [x] Shared webcam and real-time FaceMesh tracking
- [x] Live human reflection
- [x] Three-dimensional metallic machine mask
- [x] Animated machine speech
- [x] Human-to-machine reflection transitions
- [x] Video and claim presentation
- [x] Interaction state machine
- [x] Local evidence classification model
- [x] Spring Boot and FastAPI integration
- [x] Human and machine trust scores
- [x] Independent distortion calculations
- [x] Generative shattered mirror effect
- [x] Animated falling glass fragments
- [x] Verified fact presentation
- [x] Animated documentary evidence
- [x] Information screen expansion and restoration
- [x] On-screen Arduino simulator

### In Development

- [ ] Physical Arduino integration
- [ ] Additional documentary rounds
- [ ] Human intent classifier integration
- [ ] Natural verbal interaction
- [ ] Improved machine voice and mouth animation
- [ ] Final audiovisual presentation
- [ ] Performance optimization
- [ ] Final exhibition design

## Running the Prototype

### Prerequisites

- Java 21
- Maven
- Python virtual environment located in `ml/.venv`
- Installed Python dependencies
- Trained E06b evidence classification model
- Webcam and microphone/speaker access as required by the installation

Follow the [evidence classifier setup instructions](ml/evidence_classifier/README.md) to prepare the Python environment and model.

### Start the Installation

From the repository root:

```powershell
cd orchestrator
mvn spring-boot:run
```

The Spring Boot orchestrator automatically:

1. Checks whether the local ML service is running.
2. Starts FastAPI using the project's Python virtual environment if necessary.
3. Waits until the E06b model is loaded.
4. Opens the installation in the browser.

The installation is available at [http://localhost:8080/](http://localhost:8080/).

Allow camera access, press **ACTIVATE**, and use the on-screen controls.

Press **F11** for the fullscreen experience.

### Stop the Installation

Press `Ctrl+C` in the terminal.

The orchestrator automatically stops the ML process it started.

### Manual ML Service Startup

For independent machine learning development and testing, automatic startup can be disabled in `application.properties`:

```properties
ml.autostart.enabled=false
```

The ML service can then be started manually.

## Research and Documentation

- [Initial ML Research](ml/evidence_classifier/docs/ML_RESEARCH_REPORT.md)
- [FEVER Experiments](ml/evidence_classifier/docs/FEVER_EXPERIMENTS_REPORT.md)
- [Evidence Classifier](ml/evidence_classifier/README.md)
- [Human Intent Classifier](ml/intent_classifier/README.md)
- [Arduino Documentation](arduino/README.md)

## Final Reflection

Digital Mirror is not designed to tell visitors what to believe.

It invites them to examine the relationship between belief, confidence, evidence, and reality.

Both humans and machines can make mistakes.

**Truth is not determined by confidence.**

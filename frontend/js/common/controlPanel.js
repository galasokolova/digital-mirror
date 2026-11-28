// Manages the virtual Arduino control panel and its DOM elements.
class ControlPanel {

    constructor(flow) {
        this.flow = flow;

        // Create the interface only once.
        this.createPanel();
    }

    createPanel() {

        this.panel = document.createElement("section");
        this.panel.id = "arduino-simulator";

        this.panel.innerHTML = `

            <!-- Claim question and transcript. -->
            <div id="statement-container">
                <div id="statement-label" hidden>
                    HOW MUCH DO YOU BELIEVE THIS CLAIM?
                </div>

                <div id="spoken-statement">
                    Press START to begin.
                </div>
            </div>

            <!-- Verified answer and explanation. -->
            <div id="verified-answer-container" hidden>
                <span id="verified-answer"></span>
                <span id="verified-explanation"></span>
            </div>

            <!-- Virtual 10-bit Arduino input. -->
            <div class="trust-control">
                <input
                    id="sim-pot"
                    type="range"
                    min="0"
                    max="1023"
                    step="1"
                    value="512"
                    aria-label="Trust score"
                >

                <output id="sim-score">0.50</output>
            </div>

            <!-- Trust scale labels. -->
            <div class="trust-labels">
                <span>REFUTES</span>
                <span>UNSURE</span>
                <span>SUPPORTS</span>
            </div>

            <!-- Navigation buttons. -->
            <div class="navigation-buttons">
                <button id="sim-next" type="button">
                    START/NEXT
                </button>

                <button id="sim-confirm" type="button">
                    CONFIRM
                </button>
            </div>

            <!-- Current operation status. -->
            <div id="sim-status" aria-live="polite">
                Ready
            </div>
        `;

        document.body.appendChild(this.panel);

        // Cache references to the interface elements.
        this.pot = this.panel.querySelector("#sim-pot");
        this.nextButton = this.panel.querySelector("#sim-next");
        this.confirmButton = this.panel.querySelector("#sim-confirm");
        this.status = this.panel.querySelector("#sim-status");
        this.statementLabel = this.panel.querySelector("#statement-label");
        this.scoreOutput = this.panel.querySelector("#sim-score");

        this.verifiedAnswerContainer =
            this.panel.querySelector("#verified-answer-container");

        this.verifiedAnswer =
            this.panel.querySelector("#verified-answer");

        this.verifiedExplanation =
            this.panel.querySelector("#verified-explanation");
    }

    // Register event handlers supplied by the main controller.
    bindEvents({ onScoreChange, onNext, onConfirm }) {

        this.pot.addEventListener("input", () => {

            const score = Number(this.pot.value) / 1023;

            onScoreChange(score);
        });

        this.nextButton.addEventListener("click", onNext);

        this.confirmButton.addEventListener("click", onConfirm);
    }

    // Reset the virtual potentiometer to its neutral position.
    resetPotentiometer() {
        this.pot.value = 512;
    }

    // Display the current operation status.
    setStatus(message) {
        this.status.textContent = message;
    }

    // Render the current state without changing the state machine.
    render(busy = false) {

        const phase = this.flow.phase;

        // Display the question after video playback.
        const showQuestion = ![
            "IDLE",
            "ANALYZING",
            "PLAYING_VIDEO"
        ].includes(phase);

        this.statementLabel.hidden = !showQuestion;

        this.statementLabel.style.display =
            showQuestion ? "" : "none";

        // Read the verified result.
        const reveal = this.flow.revealData;

        const showAnswer =
            phase === "REVEALED" && !!reveal;

        this.verifiedAnswerContainer.hidden = !showAnswer;

        // Convert backend labels into readable answers.
        const label = String(
            reveal?.verifiedLabel ?? ""
        ).toUpperCase();

        const answer = ({
            SUPPORTS: "TRUE",
            REFUTES: "FALSE",
            TRUE: "TRUE",
            FALSE: "FALSE"
        })[label] || "UNKNOWN";

        this.verifiedAnswer.textContent =
            showAnswer ? answer : "";

        this.verifiedAnswer.dataset.answer = answer;

        // Display the explanation for false claims.
        this.verifiedExplanation.textContent =
            showAnswer && answer === "FALSE"
                ? reveal.explanation || ""
                : "";

        // Display the normalized human score.
        this.scoreOutput.textContent =
            this.flow.humanScore.toFixed(2);

        // Enable evaluation only during CHOOSING.
        this.pot.disabled =
            busy || phase !== "CHOOSING";

        // Enable navigation from stable states.
        this.nextButton.disabled =
            busy ||
            !["IDLE", "CHOOSING", "REVEALED"].includes(phase);

        // Allow confirmation or retrying a failed reveal.
        this.confirmButton.disabled =
            busy ||
            !["CHOOSING", "ANIMATING"].includes(phase);
    }
}

/**
 * Manages the virtual Arduino control panel,
 * trust input and navigation buttons.
 */
class ControlPanel {

    constructor(flow) {

        this.flow = flow;

        this.createPanel();
    }

    // ==========================================
    // CREATE CONTROL PANEL
    // ==========================================

    createPanel() {

        this.panel = document.createElement("section");

        this.panel.id = "arduino-simulator";

        this.panel.innerHTML = `

            <!-- Claim statement. -->
            <div id="statement-container">

                <div id="statement-label" hidden>

                    HOW MUCH DO YOU BELIEVE THIS CLAIM?

                </div>

                <div id="spoken-statement">

                    Press ACTIVATE to enable the mirror.

                </div>

            </div>

            <!-- Human trust input. -->
            <div id="trust-input-container" hidden>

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

                    <div class="trust-readout">

                        <div class="trust-readout-label">

                            YOUR TRUST

                        </div>

                        <output id="sim-score">

                            50%

                        </output>

                        <div id="sim-verdict">

                            UNSURE

                        </div>

                    </div>

                </div>

                <!-- Trust scale labels. -->
                <div class="trust-labels">

                    <span>LIE</span>

                    <span>UNSURE</span>

                    <span>TRUE</span>

                </div>

            </div>

            <!-- Navigation buttons. -->
            <div class="navigation-buttons">

                <button
                    id="sim-next"
                    type="button"
                >

                    ACTIVATE

                </button>

                <button
                    id="sim-confirm"
                    type="button"
                    hidden
                >

                    CONFIRM

                </button>

            </div>

            <!-- Current operation status. -->
            <div
                id="sim-status"
                aria-live="polite"
            >

                Ready

            </div>
        `;

        document.body.appendChild(this.panel);

        // Cache references to the interface elements.
        this.pot =
            this.panel.querySelector("#sim-pot");

        this.nextButton =
            this.panel.querySelector("#sim-next");

        this.confirmButton =
            this.panel.querySelector("#sim-confirm");

        this.status =
            this.panel.querySelector("#sim-status");

        this.statementLabel =
            this.panel.querySelector("#statement-label");

        this.scoreOutput =
            this.panel.querySelector("#sim-score");

        this.verdictOutput =
            this.panel.querySelector("#sim-verdict");

        this.trustInputContainer =
            this.panel.querySelector("#trust-input-container");

        // Create an independent interface layer over the mirror.
        this.overlay = document.createElement("div");

        this.overlay.id = "mirror-overlay";

        document.getElementById("mirror-container")
            .appendChild(this.overlay);

        // Move the statement to the shared statement area.
        const statement = this.panel.querySelector(
            "#spoken-statement"
        );

        document.getElementById("shared-statement-container")
            .appendChild(statement);

        // Move the interaction controls to the mirror.
        this.overlay.append(
            this.statementLabel,
            this.trustInputContainer,
            this.panel.querySelector(".navigation-buttons")
        );

        // Simplify the question.
        this.statementLabel.textContent =
            "How much do you believe this?";

        // Remove the unused statement container.
        this.panel.querySelector("#statement-container")
            .remove();

        // Create the human result display.
        this.humanResult = document.createElement("div");

        this.humanResult.id = "human-result";

        this.humanResult.hidden = true;

        this.humanResult.innerHTML = `
            <div class="human-result-heading">
                YOUR RESULT
            </div>
        
            <div class="human-result-grid">
        
                <div class="human-result-item">
                    <output id="result-trust">0%</output>
                    <span>TRUST</span>
                </div>
        
                <div class="human-result-item">
                    <output id="result-distortion">0%</output>
                    <span>DISTORTION</span>
                </div>
        
            </div>
        `;

        // Place the result above the navigation buttons.
        this.overlay.insertBefore(
            this.humanResult,
            this.overlay.querySelector(".navigation-buttons")
        );
    }

    // ==========================================
    // EVENT HANDLERS
    // ==========================================

    bindEvents({
                   onScoreChange,
                   onNext,
                   onConfirm
               }) {

        this.pot.addEventListener("input", () => {

            const rawValue = Number(
                this.pot.value
            );

            // Preserve an exact neutral position.
            const score =
                rawValue === 511 || rawValue === 512
                    ? 0.5
                    : rawValue / 1023;

            onScoreChange(score);
        });

        this.nextButton.addEventListener(
            "click",
            onNext
        );

        this.confirmButton.addEventListener(
            "click",
            onConfirm
        );
    }

    // ==========================================
    // POTENTIOMETER
    // ==========================================

    resetPotentiometer() {

        this.pot.value = 512;
    }

    // ==========================================
    // STATUS
    // ==========================================

    setStatus(message) {

        this.status.textContent = message;
    }

    showHumanResult(result) {

        const trust = Math.round(
            result.humanScore * 100
        );

        const distortion = Math.round(
            result.humanDistortion * 100
        );

        this.humanResult.querySelector(
            "#result-trust"
        ).textContent = `${trust}%`;

        const distortionOutput =
            this.humanResult.querySelector(
                "#result-distortion"
            );

        distortionOutput.textContent =
            `${distortion}%`;

        // Gradually change the color from green to red.
        const hue = 120 * (
            1 - result.humanDistortion
        );

        distortionOutput.style.color =
            `hsl(${hue}, 75%, 65%)`;

        this.humanResult.hidden = false;
    }

    hideHumanResult() {

        this.humanResult.hidden = true;
    }

    // ==========================================
    // RENDER USER INTERFACE
    // ==========================================

    render(busy = false) {

        const phase = this.flow.phase;

        const score = this.flow.humanScore;

        // ======================================
        // CLAIM QUESTION
        // ======================================

        const showQuestion =
            phase === "CHOOSING";

        this.statementLabel.hidden =
            !showQuestion;

        this.statementLabel.style.display =
            showQuestion ? "" : "none";

        // ======================================
        // TRUST INPUT
        // ======================================

        this.trustInputContainer.hidden =
            phase !== "CHOOSING";

        this.pot.disabled =
            busy || phase !== "CHOOSING";

        // ======================================
        // TRUST PERCENTAGE
        // ======================================

        const percentage =
            EvaluationDisplay.getPercentage(score);

        const verdict =
            EvaluationDisplay.getVerdict(score);

        this.scoreOutput.textContent =
            `${percentage}%`;

        this.verdictOutput.textContent =
            verdict;

        this.verdictOutput.dataset.verdict =
            verdict;

        this.scoreOutput.dataset.verdict =
            verdict;

        // ======================================
        // START / NEXT BUTTON
        // ======================================

        const canStartNext = [

            "IDLE",

            "REVEALED"

        ].includes(phase);

        this.nextButton.hidden =
            !canStartNext;

        this.nextButton.disabled =
            busy || !canStartNext;

        // ======================================
        // CONFIRM BUTTON
        // ======================================

        const canConfirm = [

            "CHOOSING",

            "ANIMATING"

        ].includes(phase);

        this.confirmButton.hidden =
            !canConfirm || busy;

        this.confirmButton.disabled =
            busy || !canConfirm;

        // Control the visibility of the mirror interface.
        const showOverlay =
            !busy &&
            ["IDLE", "CHOOSING", "ANIMATING", "REVEALED"]
                .includes(phase);

        this.overlay.classList.toggle(
            "is-visible",
            showOverlay
        );
    }
}
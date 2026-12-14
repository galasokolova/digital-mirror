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
        this.humanResult = new MirrorResultDisplay(
            this.overlay,
            "YOUR RESULT"
        );

        // Place the result above the navigation buttons.
        this.overlay.insertBefore(
            this.humanResult.element,
            this.overlay.querySelector(".navigation-buttons")
        );

        // Create an independent machine interface layer.
        this.machineOverlay = document.createElement("div");

        this.machineOverlay.id = "machine-overlay";

        document.getElementById("information-container")
            .appendChild(this.machineOverlay);

        // Create the machine result display.
        this.machineResult = new MirrorResultDisplay(
            this.machineOverlay,
            "MACHINE RESULT",
            "P(SUPPORTS)"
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
    /**
     * Displays both reflection results.
     */
    showResults(result) {

        this.humanResult.show(
            result.humanScore,
            result.humanDistortion
        );

        this.machineResult.show(
            result.machineScore,
            result.machineDistortion
        );
    }

    /**
     * Hides both reflection results.
     */
    hideResults() {

        this.humanResult.hide();

        this.machineResult.hide();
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

        // Display machine results only in dual mode.
        const showMachineResult =
            showOverlay &&
            phase === "REVEALED" &&
            window.mirrorController?.getMode() === "dual";

        this.machineOverlay.classList.toggle(
            "is-visible",
            showMachineResult
        );
    }
}
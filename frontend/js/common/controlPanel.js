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
            !canConfirm;

        this.confirmButton.disabled =
            busy || !canConfirm;
    }
}
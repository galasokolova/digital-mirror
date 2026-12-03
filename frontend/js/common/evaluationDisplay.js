/**
 * Displays human and machine trust evaluations.
 */
class EvaluationDisplay {

    constructor(container) {

        this.container = container;

        this.createDisplay();
    }

    createDisplay() {

        this.element = document.createElement("section");

        this.element.id = "evaluation-display";

        this.element.hidden = true;

        this.element.innerHTML = `

            <div class="evaluation-heading">
                TWO PERCEPTIONS. ONE CLAIM.
            </div>

            <div class="evaluation-grid">

                <div class="evaluation-card">

                    <div class="evaluation-label">
                        HUMAN TRUST
                    </div>

                    <div id="human-percentage"
                         class="evaluation-percentage">
                        0%
                    </div>

                    <div class="evaluation-track">
                        <div id="human-trust-bar"
                             class="evaluation-bar">
                        </div>
                    </div>

                    <div id="human-verdict"
                         class="evaluation-verdict">
                    </div>

                </div>

                <div class="evaluation-card">

                    <div class="evaluation-label">
                        MACHINE TRUST
                    </div>

                    <div id="machine-percentage"
                         class="evaluation-percentage">
                        0%
                    </div>

                    <div class="evaluation-track">
                        <div id="machine-trust-bar"
                             class="evaluation-bar">
                        </div>
                    </div>

                    <div id="machine-verdict"
                         class="evaluation-verdict">
                    </div>

                </div>

            </div>

            <div class="evaluation-footer">
                BELIEF IS NOT EVIDENCE.
            </div>
        `;

        this.container.appendChild(this.element);
    }

    // Convert a normalized score into a readable verdict.
    static getVerdict(score) {

        if (score > 0.5) return "TRUE";

        if (score < 0.5) return "LIE";

        return "UNSURE";
    }

    // Convert a normalized score into a percentage.
    static getPercentage(score) {

        return Math.round(score * 100);
    }

    updateCard(type, score) {

        if (
            !Number.isFinite(score) ||
            score < 0 ||
            score > 1
        ) {

            throw new Error("Invalid evaluation score.");
        }

        const percentage =
            EvaluationDisplay.getPercentage(score);

        const verdict =
            EvaluationDisplay.getVerdict(score);

        const percentageElement =
            this.element.querySelector(
                `#${type}-percentage`
            );

        const verdictElement =
            this.element.querySelector(
                `#${type}-verdict`
            );

        const bar =
            this.element.querySelector(
                `#${type}-trust-bar`
            );

        percentageElement.textContent =
            `${percentage}%`;

        verdictElement.textContent = verdict;

        verdictElement.dataset.verdict = verdict;

        bar.style.width = `${percentage}%`;
    }

    show(humanScore, machineScore) {

        this.updateCard("human", humanScore);

        this.updateCard("machine", machineScore);

        this.element.hidden = false;
    }

    hide() {

        this.element.hidden = true;
    }
}
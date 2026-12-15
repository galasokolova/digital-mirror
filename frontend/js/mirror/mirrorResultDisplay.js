/**
 * Displays trust and distortion values
 * for a human or machine reflection.
 */
class MirrorResultDisplay {

    constructor(container, title, scoreLabel = "TRUST") {

        this.container = container;

        this.element = document.createElement("div");

        this.element.className = "mirror-result";
        this.element.hidden = true;

        this.element.innerHTML = `
            <div class="mirror-result-heading"></div>

            <div class="mirror-result-grid">

                <div class="mirror-result-item">
                    <output class="result-trust">0%</output>
                    <span class="result-score-label"></span>
                </div>

                <div class="mirror-result-item">
                    <output class="result-distortion">0%</output>
                    <span>DISTORTION</span>
                </div>

            </div>
        `;

        this.element.querySelector(
            ".mirror-result-heading"
        ).textContent = title;

        this.element.querySelector(
            ".result-score-label"
        ).textContent = scoreLabel;

        this.trustOutput = this.element.querySelector(
            ".result-trust"
        );

        this.distortionOutput = this.element.querySelector(
            ".result-distortion"
        );

        this.container.appendChild(this.element);
    }

    /**
     * Displays normalized evaluation values.
     */
    show(trust, distortion) {

        if (
            !this.isValidScore(trust) ||
            !this.isValidScore(distortion)
        ) {
            throw new Error("Invalid mirror result.");
        }

        this.trustOutput.textContent =
            `${Math.round(trust * 100)}%`;

        this.distortionOutput.textContent =
            `${Math.round(distortion * 100)}%`;

        // Map distortion from green to red.
        const hue = 120 * (1 - distortion);

        this.distortionOutput.style.color =
            `hsl(${hue}, 75%, 65%)`;

        this.element.hidden = false;
    }

    /**
     * Validates a normalized value.
     */
    isValidScore(value) {

        return Number.isFinite(value) &&
            value >= 0 &&
            value <= 1;
    }

    /**
     * Hides the current result.
     */
    hide() {

        this.element.hidden = true;
    }
}
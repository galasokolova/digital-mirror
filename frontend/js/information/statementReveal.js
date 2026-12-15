/**
 * Visualizes the verified truth of a claim
 * using a red stamp or a green neon glow.
 */
class StatementReveal {

    constructor() {

        this.container = document.getElementById(
            "shared-statement-container"
        );

        this.statement = document.getElementById(
            "spoken-statement"
        );

        if (!this.container || !this.statement) {

            throw new Error(
                "Statement reveal elements are missing."
            );
        }

        this.stamp = document.createElement("div");

        this.stamp.id = "truth-stamp";

        this.stamp.textContent = "LIE";

        this.stamp.hidden = true;

        this.container.appendChild(this.stamp);
    }

    /**
     * Reveals the verified label of the current claim.
     */
    reveal(verifiedLabel) {

        this.reset();

        const label = String(
            verifiedLabel
        ).toUpperCase();

        switch (label) {

            case "REFUTES":

                this.container.classList.add(
                    "statement-refuted"
                );

                this.stamp.hidden = false;

                break;

            case "SUPPORTS":

                this.container.classList.add(
                    "statement-supported"
                );

                break;

            default:

                console.warn(
                    "Unsupported verified label:",
                    verifiedLabel
                );
        }
    }

    /**
     * Removes the previous visual verdict.
     */
    reset() {

        this.container.classList.remove(
            "statement-refuted",
            "statement-supported"
        );

        this.stamp.hidden = true;
    }
}
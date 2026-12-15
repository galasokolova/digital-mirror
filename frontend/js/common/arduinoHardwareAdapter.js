/**
 * Connects the physical Arduino controller
 * to the existing installation interaction logic.
 */
class ArduinoHardwareAdapter {

    constructor(controller) {

        this.controller = controller;

        this.endpoint = "/api/hardware/state";
        this.pollInterval = 100;

        this.previousState = null;
        this.running = false;

        // Track the active evaluation phase.
        this.wasChoosing = false;

        // Ignore minor analog fluctuations.
        this.potentiometerThreshold = 3;
        this.lastPotentiometerValue = null;
    }

    start() {

        if (this.running) return;

        this.running = true;

        this.poll();
    }


    async poll() {

        if (!this.running) return;

        try {

            const response = await fetch(this.endpoint, {
                cache: "no-store"
            });

            if (!response.ok) {
                throw new Error("Hardware API unavailable.");
            }

            const state = await response.json();

            if (!state.connected) {

                this.previousState = null;
                this.wasChoosing = false;
                this.lastPotentiometerValue = null;

                return;
            }

            // Establish the initial event counter baseline.
            if (!this.previousState) {

                this.previousState = state;

                console.log("[Hardware] Arduino connected.");

                return;
            }

            const previous = this.previousState;

            this.previousState = state;

            // Update the trust score before processing confirmation.
            this.handlePotentiometer(state);

            // Detect a new START / NEXT button press.
            if (state.startNextCount > previous.startNextCount) {

                this.handleStartNext();
            }

            // Detect a new CONFIRM button press.
            if (state.confirmCount > previous.confirmCount) {

                this.handleConfirm();
            }

            // Detect a new EXPLORE EVIDENCE button press.
            if (
                state.exploreEvidenceCount >
                previous.exploreEvidenceCount
            ) {

                this.handleExploreEvidence();
            }

            // Detect a new SKIP button press.
            if (state.skipCount > previous.skipCount) {

                this.handleSkip();
            }

        } catch (error) {

            this.previousState = null;
            this.wasChoosing = false;
            this.lastPotentiometerValue = null;

        } finally {

            if (this.running) {

                setTimeout(
                    () => this.poll(),
                    this.pollInterval
                );
            }
        }
    }


    handleStartNext() {

        const controller = this.controller;

        if (controller.busy) return;

        const phase = controller.flow.phase;

        if (
            !controller.introCompleted ||
            phase === "IDLE" ||
            phase === "REVEALED"
        ) {

            controller.run(
                () => controller.startNext()
            );
        }
    }

    handleSkip() {

        const controller = this.controller;

        // Skip the active introduction.
        if (controller.intro.active) {

            controller.intro.complete();

            return;
        }
    }


    handlePotentiometer(state) {

        const controller = this.controller;

        const isChoosing =
            !controller.busy &&
            controller.flow.phase === "CHOOSING";

        if (!isChoosing) {

            this.wasChoosing = false;
            this.lastPotentiometerValue = null;

            return;
        }

        const rawValue = state.potentiometerValue;

        const enteringChoosing = !this.wasChoosing;

        this.wasChoosing = true;

        const hasChanged =
            this.lastPotentiometerValue === null ||
            Math.abs(
                rawValue - this.lastPotentiometerValue
            ) >= this.potentiometerThreshold;

        if (!enteringChoosing && !hasChanged) {

            return;
        }

        this.lastPotentiometerValue = rawValue;

        // Preserve the exact neutral position.
        const score =
            rawValue === 511 || rawValue === 512
                ? 0.5
                : state.trustScore;

        // Synchronize the virtual potentiometer.
        controller.panel.pot.value =
            Math.round(score * 1023);

        // Update the human evaluation.
        controller.flow.setHumanScore(score);

        // Refresh the trust percentage and verdict.
        controller.updateUI();
    }

    handleConfirm() {

        const controller = this.controller;

        if (controller.busy) return;

        if (controller.flow.phase !== "CHOOSING") {

            return;
        }

        controller.run(
            () => controller.confirmRound()
        );
    }

    handleExploreEvidence() {

        const controller = this.controller;

        if (controller.busy) return;

        if (controller.flow.phase !== "REVEALED") {

            return;
        }

        // Reuse the existing evidence button interaction.
        const evidenceButton =
            document.querySelector(".evidence-button");

        if (!evidenceButton || evidenceButton.disabled) {

            return;
        }

        evidenceButton.click();
    }

    stop() {

        this.running = false;
        this.previousState = null;
    }
}

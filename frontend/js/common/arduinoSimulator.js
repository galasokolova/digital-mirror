// Coordinates interaction, media, visual effects
// and documentary presentations.

class ArduinoSimulator {

    constructor(flow) {

        this.flow = flow;

        this.busy = false;

        this.panel = new ControlPanel(flow);

        this.informationVideo =
            new InformationVideo();

        this.evidencePresentation =
            new EvidencePresentation();

        this.effects = new RoundEffects();

        this.dialogue = new MachineDialogue(flow);

        this.bindEvents();

        this.updateUI();
    }

    // ==========================================
    // EVENT HANDLERS
    // ==========================================

    bindEvents() {

        this.panel.bindEvents({

            onScoreChange: score => {

                this.flow.setHumanScore(score);

                this.updateUI();
            },

            onNext: () => {

                this.run(() => this.startNext());
            },

            onConfirm: () => {

                this.run(() => this.confirmRound());
            }
        });
    }

    // ==========================================
    // START / NEXT
    // ==========================================

    async startNext() {

        this.dialogue.stop();

        await this.evidencePresentation.collapse();

        if (this.flow.phase === "IDLE") {

            await this.dialogue.greet();
        }

        this.informationVideo.reset();

        this.informationVideo.statement.textContent =
            "Loading statement...";

        this.panel.setStatus("Loading statement...");

        const pending = this.flow.next();

        this.updateUI();

        try {

            await pending;

            this.effects.reset();

            this.panel.resetPotentiometer();

            this.updateUI();

            this.panel.setStatus("Watch the video.");

            await this.informationVideo.loadClaim(

                this.flow.claim,

                () => {

                    this.panel.setStatus(
                        "Press PLAY to start the video."
                    );
                }
            );

            this.flow.videoEnded();

            this.flow.setHumanScore(512 / 1023);

            window.machineMask?.setAnalysis?.(
                this.flow.analysis
            );

            this.panel.setStatus(
                "Evaluate the statement."
            );

            this.updateUI();

            await this.dialogue.inviteEvaluation();

        } catch (error) {

            this.flow.presentationFailed();

            if (this.flow.phase === "IDLE") {

                this.informationVideo.reset();

                this.informationVideo.statement.textContent =
                    "Press START to begin.";
            }

            throw error;
        }
    }

    // ==========================================
    // CONFIRM
    // ==========================================

    async confirmRound() {

        const isNewConfirmation =
            this.flow.phase === "CHOOSING";

        if (isNewConfirmation) {

            const pending = this.flow.confirm();

            this.updateUI();

            await pending;
        }

        const result = this.flow.confirmation;

        if (isNewConfirmation) {

            this.panel.setStatus(
                "Comparing evaluations..."
            );

            await this.dialogue.compareEvaluations();
        }

        const distortion = this.effects.apply(result);

        this.panel.setStatus(

            `Human distortion: ${distortion.human.toFixed(2)} | ` +

            `Machine distortion: ${distortion.machine.toFixed(2)}`
        );

        // Allow both mirrors to display distortion.
        await this.evidencePresentation.waitForDistortion();

        const pendingReveal = this.flow.reveal();

        this.updateUI();

        const reveal = await pendingReveal;

        // Display a short verified fact.
        this.showVerifiedFact(reveal);

        this.panel.setStatus(
            "Explore the evidence or continue."
        );

        this.updateUI();

        await this.dialogue.reactToTruth();
    }

    // ==========================================
    // VERIFIED FACT
    // ==========================================

    showVerifiedFact(reveal) {

        this.informationVideo.showFact(

            reveal,

            () => {

                this.run(
                    () => this.exploreEvidence()
                );
            }
        );
    }

    // ==========================================
    // EXPLORE EVIDENCE
    // ==========================================

    async exploreEvidence() {

        if (this.flow.phase !== "REVEALED") {

            return;
        }

        const reveal = this.flow.revealData;

        if (!reveal) return;

        const evidence =
            EVIDENCE_REGISTRY[reveal.claimId];

        if (!evidence?.scenes?.length) return;

        this.dialogue.stop();

        this.panel.setStatus(
            "Playing documentary evidence..."
        );

        try {

            // Expand the information screen.
            await this.evidencePresentation.expand();

            // Play all documentary scenes.
            await this.informationVideo.playEvidence(
                reveal
            );

        } finally {

            // Restore the original layout even after an error.
            this.showVerifiedFact(reveal);

            await this.evidencePresentation.collapse();

            this.updateUI();
        }

        this.panel.setStatus(
            "Evidence presentation completed."
        );
    }

    // ==========================================
    // ACTION MANAGEMENT
    // ==========================================

    async run(action) {

        if (this.busy) return;

        this.busy = true;

        try {

            this.updateUI();

            await action();

        } catch (error) {

            console.error(error);

            this.panel.setStatus(error.message);

        } finally {

            this.busy = false;

            this.updateUI();
        }
    }

    // ==========================================
    // UI
    // ==========================================

    updateUI() {

        this.panel.render(this.busy);

        document.body.classList.toggle(

            "round-revealed",

            this.flow.phase === "REVEALED"
        );

        document.querySelectorAll(
            ".evidence-button"
        ).forEach(button => {

            button.disabled = this.busy;
        });
    }
}

// Initialize the main application controller.
window.addEventListener("DOMContentLoaded", () => {

    window.arduinoSimulator =
        new ArduinoSimulator(interactionFlow);
});
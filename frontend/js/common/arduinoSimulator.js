// Coordinates the interaction flow, interface, media,
// visual effects and machine dialogue.
class ArduinoSimulator {

    constructor(flow) {

        // Shared state machine.
        this.flow = flow;

        // Prevent concurrent user operations.
        this.busy = false;

        // Initialize independent components.
        this.panel = new ControlPanel(flow);

        this.informationVideo = new InformationVideo();

        this.effects = new RoundEffects();

        this.dialogue = new MachineDialogue(flow);

        // Connect interface events to controller actions.
        this.bindEvents();

        // Render the initial state.
        this.updateUI();
    }

    // Connect user interface events.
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

    // START / NEXT

    async startNext() {

        // Stop dialogue from the previous round.
        this.dialogue.stop();

        // Greet the participant before the first claim.
        if (this.flow.phase === "IDLE") {

            await this.dialogue.greet();
        }

        // Remove previous evidence and stop media.
        this.informationVideo.reset();

        this.informationVideo.statement.textContent =
            "Loading statement...";

        this.panel.setStatus("Loading statement...");

        // Request the next claim and machine prediction.
        const pending = this.flow.next();

        this.updateUI();

        try {

            await pending;

            // Reset visual effects.
            this.effects.reset();

            // Reset the virtual potentiometer.
            this.panel.resetPotentiometer();

            this.updateUI();

            // Play the claim video.
            this.panel.setStatus("Watch the video.");

            await this.informationVideo.loadClaim(
                this.flow.claim,
                () => {
                    this.panel.setStatus(
                        "Press PLAY to start the video."
                    );
                }
            );

            // Transition to the evaluation phase.
            this.flow.videoEnded();

            // Initialize the neutral human evaluation.
            this.flow.setHumanScore(512 / 1023);

            // Display the machine prediction.
            window.machineMask?.setAnalysis?.(
                this.flow.analysis
            );

            this.panel.setStatus("Evaluate the statement.");

            this.updateUI();

            // Invite the human participant to evaluate the claim.
            await this.dialogue.inviteEvaluation();

        } catch (error) {

            // Recover from a failed presentation.
            this.flow.presentationFailed();

            if (this.flow.phase === "IDLE") {

                this.informationVideo.reset();

                this.informationVideo.statement.textContent =
                    "Press START to begin.";
            }

            throw error;
        }
    }

    // CONFIRM

    async confirmRound() {

        // Submit the evaluation only once.
        const isNewConfirmation =
            this.flow.phase === "CHOOSING";

        if (isNewConfirmation) {

            const pending = this.flow.confirm();

            this.updateUI();

            await pending;
        }

        // Read the backend confirmation result.
        const result = this.flow.confirmation;

        // Compare evaluations before revealing the truth.
        // Skip repeated dialogue when retrying a failed reveal.
        if (isNewConfirmation) {

            this.panel.setStatus(
                "Comparing evaluations..."
            );

            await this.dialogue.compareEvaluations();
        }

        // Apply the visual distortion calculated by the backend.
        const distortion = this.effects.apply(result);

        this.panel.setStatus(
            `Human distortion: ${distortion.human.toFixed(2)} | ` +
            `Machine distortion: ${distortion.machine.toFixed(2)}`
        );

        // Request the verified answer and evidence.
        const pendingReveal = this.flow.reveal();

        this.updateUI();

        const reveal = await pendingReveal;

        // Display the verified answer.
        this.updateUI();

        // Display the evidence on the information screen.
        await this.informationVideo.showEvidence(reveal);

        // Generate a reaction to the verified result.
        await this.dialogue.reactToTruth();
    }

    // ACTION MANAGEMENT

    // Serialize user actions and recover from errors.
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

    // Delegate interface rendering to ControlPanel.
    updateUI() {

        this.panel.render(this.busy);
    }
}

// Initialize the main controller after the document is ready.
window.addEventListener("DOMContentLoaded", () => {

    window.arduinoSimulator =
        new ArduinoSimulator(interactionFlow);
});
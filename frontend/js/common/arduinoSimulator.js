/**
 * Coordinates the installation interaction,
 * mirror transitions, machine dialogue,
 * evaluations and documentary evidence.
 */
class ArduinoSimulator {

    constructor(flow) {

        this.flow = flow;
        this.busy = false;
        this.introCompleted = false;
        this.panel = new ControlPanel(flow);
        this.evaluationDisplay = new EvaluationDisplay(this.panel.panel);
        this.mirror = window.mirrorController;
        this.informationVideo = new InformationVideo();
        this.evidencePresentation = new EvidencePresentation();
        this.effects = new RoundEffects();
        this.dialogue = new MachineDialogue(flow);
        this.startScreen = new StartScreen(
            () => this.run(() => this.playIntroduction())
        );
        this.intro = new IntroPresentation();
        this.music = new BackgroundMusic();

        this.bindEvents();

        this.mirror.showMachine();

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
    // MACHINE SPEECH
    // ==========================================

    /**
     * Displays the machine mask, plays its dialogue
     * and optionally restores the human reflection.
     */

    async speakAsMachine(
        phase,
        context = {},
        returnToHuman = true
    ) {
        // Lower the soundtrack during speech.
        this.music.setContext("speech");

        try {
            this.mirror.showMachine();

            await this.mirror.waitForTransition();

            await this.dialogue.speak(phase, context);

            if (returnToHuman) {
                this.mirror.showHuman();
                await this.mirror.waitForTransition();
            }
        } finally {
            // Restore the soundtrack after speech.
            this.music.setContext("normal");
        }
    }


    // ==========================================
    // INTRODUCTION
    // ==========================================

    async playIntroduction() {

        if (this.introCompleted) return;

        // Close the start screen and restore the
        // original mirror layout.
        this.startScreen.close();

        // Unlock audio playback using the visitor's START click.
        // The soundtrack remains silent throughout the intro.
        this.music.prime();

        // Continue with the existing intro video.
        this.dialogue.stop();

        this.informationVideo.reset();

        this.informationVideo.statement.textContent = "";

        this.panel.setStatus("Introduction.");

        await this.intro.play();

        // Fade in the background music after the intro or SKIP.
        this.music.start();

        // Introduce the machine after the video.
        this.panel.setStatus("Listen to the mirror.");

        await this.speakAsMachine(
            "IDLE",
            {},
            false
        );

        this.introCompleted = true;

        this.informationVideo.statement.textContent =
            "Press START to begin.";

        this.panel.setStatus("Ready.");

        this.updateUI();
    }

    // ==========================================
    // START / NEXT
    // ==========================================

    async startNext() {

        // The first interaction activates the introduction.
        if (!this.introCompleted) {

            await this.playIntroduction();

            return;
        }

        this.dialogue.stop();

        await this.evidencePresentation.collapse();

        this.informationVideo.reset();

        this.evaluationDisplay.hide();

        this.effects.reset();

        this.panel.resetPotentiometer();

        try {

            this.informationVideo.statement.textContent = "";

            this.panel.setStatus("Loading statement...");

            // Retrieve the claim and machine evaluation.
            const pending = this.flow.next();

            this.updateUI();

            await pending;

            // Introduce the video.
            this.panel.setStatus("Listen to the mirror.");

            await this.speakAsMachine(
                "BEFORE_VIDEO"
            );

            // Display the human reflection during playback.
            this.panel.setStatus("Watch the video.");

            // Reduce the soundtrack while the claim video plays.
            this.music.setContext("video");

            try {
                await this.informationVideo.loadClaim(
                    this.flow.claim,
                    () => {
                        this.panel.setStatus(
                            "Press PLAY to start the video."
                        );
                    }
                );
            } finally {
                this.music.setContext("normal");
            }

            // Move to the evaluation phase.
            this.flow.videoEnded();

            this.flow.setHumanScore(0.5);

            this.updateUI();

            // Ask immediately after playback.
            this.panel.setStatus("Listen to the mirror.");

            await this.speakAsMachine(

                "CHOOSING",

                {
                    claim: this.flow.claim?.text
                }
            );

            // The human reflection is restored.
            this.panel.setStatus(
                "Evaluate the statement."
            );

            this.updateUI();

        } catch (error) {

            this.flow.presentationFailed();

            if (this.flow.phase === "IDLE") {

                this.mirror.showMachine();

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

            // Submit the human evaluation.
            const pending = this.flow.confirm();

            this.updateUI();

            await pending;

            const result = this.flow.confirmation;

            // Display both evaluation results.
            this.evaluationDisplay.show(

                result.humanScore,

                result.machineScore
            );

            this.panel.setStatus(
                "Comparing evaluations..."
            );

            // Display the machine and pronounce both scores.
            await this.speakAsMachine(

                "ANIMATING",

                {
                    claim: this.flow.claim?.text,

                    humanScore: result.humanScore,

                    machineScore: result.machineScore
                }
            );

        } else {

            // Restore the human reflection when retrying.
            this.mirror.showHuman();

            await this.mirror.waitForTransition();
        }

        // Apply human distortion only.
        const distortion = this.effects.apply(
            this.flow.confirmation
        );

        console.log(
            "[Human distortion]",
            distortion.human
        );

        this.panel.setStatus(
            "Observe your reflection."
        );

        // Allow the visitor to observe the distortion.
        await this.evidencePresentation.waitForDistortion();

        // Retrieve the verified result.
        const pendingReveal = this.flow.reveal();

        this.updateUI();

        const reveal = await pendingReveal;

        // Display the verified fact on the information screen.
        this.showVerifiedFact(reveal);

        this.updateUI();

        // Introduce the verified evidence.
        await this.speakAsMachine(

            "REVEALED",

            {
                claim: this.flow.claim?.text,

                verifiedLabel: reveal.verifiedLabel,

                explanation: reveal.explanation
            }
        );

        this.panel.setStatus(
            "Explore the evidence or continue."
        );

        this.updateUI();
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
    // DOCUMENTARY EVIDENCE
    // ==========================================

    async exploreEvidence() {

        if (this.flow.phase !== "REVEALED") {

            return;
        }

        const reveal = this.flow.revealData;

        if (!reveal) return;

        const evidence =
            EVIDENCE_REGISTRY[reveal.claimId];

        if (!evidence?.scenes?.length) {

            return;
        }

        this.dialogue.stop();

        try {

            // Introduce the documentary presentation.
            await this.speakAsMachine(

                "BEFORE_EVIDENCE",

                {},

                false
            );

            this.panel.setStatus(
                "Playing documentary evidence..."
            );

            // Expand the information screen.
            await this.evidencePresentation.expand();

            // Play the documentary scenes.
            await this.informationVideo.playEvidence(
                reveal
            );

        } finally {

            // Restore the verified fact and normal layout.
            this.showVerifiedFact(reveal);

            await this.evidencePresentation.collapse();

            this.mirror.showHuman();

            this.updateUI();
        }

        // Comment on the completed evidence presentation.
        await this.speakAsMachine(
            "AFTER_EVIDENCE"
        );

        this.panel.setStatus(
            "Evidence presentation completed."
        );

        this.updateUI();
    }

    // ==========================================
    // ACTION MANAGEMENT
    // ==========================================

    /**
     * Prevents simultaneous interaction actions.
     */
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
    // USER INTERFACE
    // ==========================================

    updateUI() {

        this.panel.render(this.busy);

        document.body.classList.toggle(

            "round-revealed",

            this.flow.phase === "REVEALED"
        );

        // Update the initial navigation button.
        if (!this.introCompleted) {

            this.panel.nextButton.textContent =
                "ACTIVATE";

        } else if (this.flow.phase === "IDLE") {

            this.panel.nextButton.textContent =
                "START";

        } else {

            this.panel.nextButton.textContent =
                "NEXT";
        }

        // Prevent evidence interaction during active operations.
        document.querySelectorAll(
            ".evidence-button"
        ).forEach(button => {

            button.disabled = this.busy;
        });
    }
}

// Initialize the installation controller.
window.addEventListener("DOMContentLoaded", () => {

    window.arduinoSimulator =
        new ArduinoSimulator(interactionFlow);
});
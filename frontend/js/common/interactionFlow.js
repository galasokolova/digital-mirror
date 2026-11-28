// State machine: owns the current claim, evaluation and verified result.
class InteractionFlow {
    constructor() {
        this.phase = "IDLE"; // Initial state.
        this.claim = null; // Claim returned by the backend.
        this.analysis = null; // Machine prediction.
        this.confirmation = null; // Backend distortion results.
        this.revealData = null; // Curated verdict and evidence.
        this.humanScore = 0.5; // Neutral initial evaluation.
    }

    async next() {
        // Only allow a new round from a stable state.
        if (!["IDLE", "CHOOSING", "REVEALED"].includes(this.phase)) {
            throw new Error("Cannot start next claim now");
        }
        this.phase = "ANALYZING";
        this.claim = this.analysis = this.confirmation = this.revealData = null;
        this.humanScore = 0.5;
        try {
            this.claim = await ClaimAPI.next(); // Fetch the next claim.
            this.analysis = await ClaimAPI.analyze(this.claim.id); // Fetch prediction.
            this.phase = "PLAYING_VIDEO"; // Keep evaluation locked.
            return { claim: this.claim, analysis: this.analysis };
        } catch (error) {
            this.phase = "IDLE"; // Allow another attempt.
            throw error;
        }
    }

    // Called after playback ends or the text-only fallback is displayed.
    videoEnded() {
        if (this.phase !== "PLAYING_VIDEO") return;
        this.phase = "CHOOSING";
    }

    // Recover from a failed presentation without accepting an unseen claim.
    presentationFailed() {
        if (this.phase === "PLAYING_VIDEO") this.phase = "IDLE";
    }

    setHumanScore(value) {
        if (this.phase !== "CHOOSING") return; // Guard against late input.
        if (!Number.isFinite(value)) throw new Error("Invalid human score");
        this.humanScore = Math.max(0, Math.min(1, value)); // Clamp to [0, 1].
    }

    async confirm() {
        if (this.phase !== "CHOOSING") throw new Error("Cannot confirm in phase " + this.phase);
        this.phase = "CONFIRMING";
        try {
            // Send the human evaluation to the existing backend endpoint.
            this.confirmation = await ClaimAPI.confirm(this.claim.id, this.humanScore);
            this.phase = "ANIMATING";
            return this.confirmation;
        } catch (error) {
            this.phase = "CHOOSING"; // Allow confirmation to be retried.
            throw error;
        }
    }

    async reveal() {
        if (this.phase !== "ANIMATING") throw new Error("Cannot reveal in phase " + this.phase);
        this.phase = "REVEALING"; // Prevent duplicate requests.
        try {
            this.revealData = await ClaimAPI.reveal(this.claim.id);
            this.phase = "REVEALED";
            return this.revealData;
        } catch (error) {
            this.phase = "ANIMATING"; // Allow the reveal request to be retried.
            throw error;
        }
    }
}

// Shared instance used by the UI controller.
const interactionFlow = new InteractionFlow();

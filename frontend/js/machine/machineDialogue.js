// Coordinates phase-specific dialogue for the Machine Mirror.
class MachineDialogue {

    constructor(flow) {
        this.flow = flow;
    }

    // Stop the current machine dialogue.
    stop() {
        window.machineMask?.stopSpeech?.();
    }

    // Greet the human participant.
    async greet() {

        await this.speak("IDLE");
    }

    // Invite the participant to evaluate the claim.
    async inviteEvaluation() {

        await this.speak("CHOOSING", {
            claim: this.flow.claim?.text
        });
    }

    // Compare human and machine evaluations.
    async compareEvaluations() {

        const result = this.flow.confirmation;

        await this.speak("ANIMATING", {

            claim: this.flow.claim?.text,

            humanScore: result.humanScore,

            machineScore: result.machineScore
        });
    }

    // React to the verified result and evidence.
    async reactToTruth() {

        const result = this.flow.confirmation;
        const reveal = this.flow.revealData;

        await this.speak("REVEALED", {

            claim: this.flow.claim?.text,

            humanScore: result.humanScore,

            machineScore: result.machineScore,

            verifiedLabel: reveal.verifiedLabel,

            explanation: reveal.explanation
        });
    }

    // Forward dialogue requests to the machine speech system.
    async speak(phase, context = {}) {

        const mask = window.machineMask;

        if (typeof mask?.speakPhase !== "function") {

            console.warn("Machine speech is not initialized.");

            return;
        }

        try {

            await mask.speakPhase(phase, context);

        } catch (error) {

            // Dialogue failures must not interrupt the installation.
            console.error("Machine dialogue failed:", error);
        }
    }
}
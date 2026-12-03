/**
 * API client for machine dialogue.
 * Supports local mock responses and remote generation.
 */
const SpeechAPI = {

    // true  - local mock responses
    // false - remote API responses
    mockMode: true,

    baseUrl: "/api/speech",

    // ==========================================
    // GENERATE DIALOGUE
    // ==========================================

    async generate(context) {

        if (this.mockMode) {

            return this.generateMock(context);
        }

        const response = await fetch(

            `${this.baseUrl}/generate`,

            {
                method: "POST",

                headers: {
                    "Content-Type": "application/json"
                },

                body: JSON.stringify(context)
            }
        );

        if (!response.ok) {

            throw new Error(
                `Speech API error: ${response.status}`
            );
        }

        return response.json();
    },

    // ==========================================
    // MOCK DIALOGUE
    // ==========================================

    generateMock(context) {

        let text = "";

        switch (context.phase) {

            // ==================================
            // INTRODUCTION
            // ==================================

            case "IDLE":

                text =
                    "I am a mirror. " +
                    "Yet I do not reflect your face. " +
                    "I reflect what you choose to believe. " +
                    "Step closer. " +
                    "Adjust your trust, examine the evidence, " +
                    "and let us see where human intuition ends " +
                    "and manipulation begins. " +
                    "Press START to begin.";

                break;

            // ==================================
            // BEFORE VIDEO
            // ==================================

            case "BEFORE_VIDEO":

                text =
                    "Watch carefully. " +
                    "Listen to what is being said. " +
                    "Then decide how much you believe.";

                break;

            // ==================================
            // AFTER VIDEO
            // ==================================

            case "CHOOSING":

                text =
                    "You have heard the statement. " +
                    "How much do you believe it? " +
                    "Adjust your trust using the knob, " +
                    "then press Confirm.";

                break;

            // ==================================
            // COMPARE EVALUATIONS
            // ==================================

            case "ANIMATING": {

                const human = Number(
                    context.humanScore
                );

                const machine = Number(
                    context.machineScore
                );

                // Validate both normalized scores.
                if (
                    context.humanScore == null ||
                    context.machineScore == null ||
                    !Number.isFinite(human) ||
                    !Number.isFinite(machine) ||
                    human < 0 ||
                    human > 1 ||
                    machine < 0 ||
                    machine > 1
                ) {

                    text =
                        "Our judgments may differ. " +
                        "But I am only a machine. " +
                        "Let us examine the evidence.";

                    break;
                }

                // Convert normalized scores into percentages.
                const humanPercent =
                    Math.round(human * 100);

                const machinePercent =
                    Math.round(machine * 100);

                text =
                    `Your trust in this claim is ${humanPercent} percent. ` +

                    `My model assigns it a score of ${machinePercent} percent. ` +

                    "But I am only a machine. " +

                    "My judgment is not the truth. " +

                    "Let us examine the evidence.";

                break;
            }

            // ==================================
            // VERIFIED FACT
            // ==================================

            case "REVEALED":

                text =
                    "What we believe and what actually happened " +
                    "are not always the same. " +
                    "Look at the verified facts. " +
                    "You can explore the evidence before moving on.";

                break;

            // ==================================
            // BEFORE EVIDENCE
            // ==================================

            case "BEFORE_EVIDENCE":

                text =
                    "Let us look beyond the statement. " +
                    "The documents tell their own story.";

                break;

            // ==================================
            // AFTER EVIDENCE
            // ==================================

            case "AFTER_EVIDENCE":

                text =
                    "Has your perspective changed? " +
                    "Remember, confidence is not the same as truth.";

                break;

            // ==================================
            // DEFAULT
            // ==================================

            default:

                text = "";

                break;
        }

        console.log(

            "[MOCK SPEECH]",

            context.phase,

            text
        );

        return { text };
    }
};
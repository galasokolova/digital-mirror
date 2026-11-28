// API client for dynamic machine speech generation.

const SpeechAPI = {

    // true  - local mock responses (free)
    // false - real OpenAI API
    mockMode: true,

    baseUrl: "/api/speech",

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

    // Generate a local response without external API calls.
    generateMock(context) {

        const responses = {

            IDLE: [
                "Hello. Shall we explore what we believe?",
                "Welcome. Let us examine a statement together.",
                "I am ready. Let us begin."
            ],

            CHOOSING: [
                "How much do you believe this statement?",
                "What do you think? Is this statement true?",
                "Consider the statement carefully."
            ],

            ANIMATING: [
                "Let us compare our evaluations.",
                "Our judgments may be different.",
                "Interesting. Let us examine our perceptions."
            ],

            REVEALED: [
                "Now we can examine the verified evidence.",
                "Belief and evidence are not always the same.",
                "The evidence gives us another perspective."
            ]
        };

        const options = responses[context.phase] || [
            "Let us continue."
        ];

        const text = options[
            Math.floor(Math.random() * options.length)
            ];

        console.log("[MOCK SPEECH]", context.phase, text);

        return { text };
    }
};
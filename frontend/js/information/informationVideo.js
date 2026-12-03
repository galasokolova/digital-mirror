// Manages claim videos and verified information.

class InformationVideo {

    constructor() {

        this.video = document.getElementById(
            "information-video"
        );

        this.statement = document.getElementById(
            "spoken-statement"
        );

        if (!this.video || !this.statement) {

            throw new Error(
                "Information display elements are missing"
            );
        }

        this.evidencePanel =
            document.createElement("div");

        this.evidencePanel.id = "information-evidence";

        this.evidencePanel.style.display = "none";

        this.video.after(this.evidencePanel);

        this.sequence = new EvidenceSequence(
            this.evidencePanel
        );
    }

    // ==========================================
    // RESET
    // ==========================================

    reset() {

        this.video.pause();

        this.video.removeAttribute("src");

        this.video.load();

        this.video.style.display = "none";

        this.evidencePanel.replaceChildren();

        this.evidencePanel.className = "";

        this.evidencePanel.style.display = "none";
    }

    // ==========================================
    // CLAIM VIDEO
    // ==========================================

    async loadClaim(claim, onManualPlay = () => {}) {

        this.reset();

        const claimText = claim.text;

        if (
            typeof claimText !== "string" ||
            !claimText.trim()
        ) {

            throw new Error("Claim text is missing");
        }

        this.statement.textContent = "";

        const media = VIDEO_REGISTRY[claim.id];

        // Display text immediately if no video exists.
        if (!media?.src) {

            this.statement.textContent = claimText;

            return;
        }

        this.video.style.display = "block";

        this.video.playsInline = true;

        this.video.muted = false;

        this.video.loop = false;

        this.video.controls = true;

        await new Promise((resolve, reject) => {

            const cleanup = () => {

                this.video.removeEventListener(
                    "ended", ended
                );

                this.video.removeEventListener(
                    "error", failed
                );
            };

            const ended = () => {

                cleanup();

                resolve();
            };

            const failed = () => {

                cleanup();

                reject(
                    new Error(
                        "Claim video could not be loaded"
                    )
                );
            };

            this.video.addEventListener(
                "ended", ended
            );

            this.video.addEventListener(
                "error", failed
            );

            this.video.src = media.src;

            this.video.load();

            this.video.play().catch(error => {

                if (error.name === "NotAllowedError") {

                    onManualPlay();

                } else {

                    cleanup();

                    reject(error);
                }
            });
        });

        this.statement.textContent = claimText;
    }

    // ==========================================
    // VERIFIED FACT
    // ==========================================

    showFact(reveal, onExplore) {

        this.reset();

        const panel = this.evidencePanel;

        panel.className = "fact-summary";

        panel.style.display = "flex";

        if (!reveal) {

            panel.textContent =
                "Verified information is unavailable.";

            return;
        }

        if (reveal.claim) {

            this.statement.textContent = reveal.claim;
        }

        const label = String(
            reveal.verifiedLabel
        ).toUpperCase();

        const verdict = {

            REFUTES: {
                text: "CLAIM REFUTED",
                className: "refuted"
            },

            SUPPORTS: {
                text: "CLAIM SUPPORTED",
                className: "supported"
            }

        }[label] || {

            text: "UNVERIFIED",
            className: "unverified"
        };

        panel.append(

            this.createText(
                "div",
                "VERIFIED FACT",
                "fact-label"
            ),

            this.createText(
                "h3",
                verdict.text,
                `fact-verdict ${verdict.className}`
            ),

            this.createText(
                "p",
                reveal.explanation ||
                reveal.evidence ||
                "Evidence is unavailable.",
                "fact-text"
            ),

            this.createText(
                "div",
                reveal.sourceTitle || "",
                "fact-source"
            )
        );

        // Offer documentary playback when available.
        const evidence =
            EVIDENCE_REGISTRY[reveal.claimId];

        if (evidence?.scenes?.length && onExplore) {

            const button =
                document.createElement("button");

            button.type = "button";

            button.className = "evidence-button";

            button.textContent = "EXPLORE EVIDENCE";

            button.addEventListener(
                "click",
                onExplore
            );

            panel.appendChild(button);
        }

        panel.scrollTop = 0;
    }

    // ==========================================
    // DOCUMENTARY PRESENTATION
    // ==========================================

    async playEvidence(reveal) {

        const evidence =
            EVIDENCE_REGISTRY[reveal.claimId];

        if (!evidence?.scenes?.length) {

            return;
        }

        this.reset();

        this.evidencePanel.style.display = "flex";

        await this.sequence.play(
            evidence.scenes
        );
    }

    // ==========================================
    // DOM UTILITIES
    // ==========================================

    createText(tag, text, className = "") {

        const element =
            document.createElement(tag);

        element.className = className;

        element.textContent = text;

        return element;
    }
}
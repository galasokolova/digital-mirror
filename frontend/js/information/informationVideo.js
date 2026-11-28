// Controls the existing information video and the evidence display beside it.
class InformationVideo {
    constructor() {
        this.video = document.getElementById("information-video"); // Existing HTML video.
        this.statement = document.getElementById("spoken-statement"); // Text below the screens.
        if (!this.video || !this.statement) throw new Error("Information display elements are missing");
        this.words = []; // Timestamped transcript from VIDEO_REGISTRY.
        this.lastWordIndex = -1; // Avoid rebuilding unchanged text.
        this.originalDisplay = this.video.style.display;
        // Insert evidence into the same parent without changing the existing HTML file.
        this.evidencePanel = document.createElement("div");
        this.evidencePanel.id = "information-evidence";
        this.evidencePanel.style.cssText = "display:none;width:100%;height:100%;min-height:0;box-sizing:border-box;overflow:auto;color:white;background:#111922;padding:12px;";
        this.video.after(this.evidencePanel);
        this.animate = this.animate.bind(this); // Preserve the instance in the frame callback.
        requestAnimationFrame(this.animate);
    }

    // Stop old media and remove evidence before starting another round.
    reset() {
        this.video.pause();
        this.video.removeAttribute("src");
        this.video.load();
        this.video.style.display = this.originalDisplay;
        this.evidencePanel.querySelectorAll("video").forEach(video => video.pause());
        this.evidencePanel.replaceChildren();
        this.evidencePanel.style.display = "none";
        this.words = [];
        this.lastWordIndex = -1;
    }

    // Resolve only when the claim video ends, or immediately for text-only claims.
    async loadClaim(claim, onManualPlay = () => {}) {
        this.reset();
        this.statement.textContent = "";
        const data = VIDEO_REGISTRY[claim.id]; // Match the backend claim ID.
        const transcript = data?.words.map(word => word.text).join(" ");
        if (!data || transcript !== claim.text.trim()) {
            // Do not play unrelated footage or block claims without registered media.
            this.statement.textContent = claim.text;
            if (data) console.warn("Video transcript does not match claim:", claim.id);
            return;
        }
        this.words = data.words;


        // Register completion and error listeners before starting playback.
        await new Promise((resolve, reject) => {
            const cleanup = () => {
                this.video.removeEventListener("ended", ended);
                this.video.removeEventListener("error", failed);
            };
            const ended = () => { cleanup(); resolve(); };
            const failed = () => { cleanup(); reject(new Error("Claim video could not be loaded")); };
            this.video.addEventListener("ended", ended);
            this.video.addEventListener("error", failed);
            this.video.loop = false; // A looping video would never finish the round.
            this.video.controls = true; // Manual playback if autoplay is blocked.
            this.video.src = data.src;
            this.video.load();
            this.video.play().catch(error => {
                if (error.name === "NotAllowedError") onManualPlay();
                else { cleanup(); reject(error); }
            });
        });
        // Ensure the entire claim remains visible after playback.
        this.words = [];
        this.statement.textContent = claim.text;
    }

    // Synchronize the transcript with the current video time.
    animate() {
        this.updateStatement();
        requestAnimationFrame(this.animate);
    }

    updateStatement() {
        if (!this.words.length) return;
        let currentIndex = -1;
        for (let i = 0; i < this.words.length; i++) {
            if (this.video.currentTime < this.words[i].time) break;
            currentIndex = i;
        }
        if (currentIndex === this.lastWordIndex) return;
        this.lastWordIndex = currentIndex;
        this.statement.replaceChildren();
        for (let i = 0; i <= currentIndex; i++) {
            const span = document.createElement("span");
            span.textContent = this.words[i].text + " ";
            if (i === currentIndex) span.classList.add("current-word");
            this.statement.appendChild(span);
        }
    }

    /**
     * Displays the verified source after the user confirms the evaluation.
     *
     * reveal contains verified information returned by the backend:
     * - verifiedLabel
     * - explanation
     * - evidence
     * - sourceTitle
     * - sourceUrl
     */
    showEvidence(reveal) {

        this.reset();

        this.video.style.display = "none";

        const panel = this.evidencePanel;

        panel.style.display = "flex";
        panel.style.flexDirection = "column";
        panel.style.gap = "16px";

        if (!reveal) {
            panel.textContent =
                "Verified information is unavailable.";
            return;
        }

        console.log("REVEAL DATA:", reveal);

        // Keep the original claim visible.
        this.statement.textContent = reveal.claim ?? "";

        // Source title.
        const heading = document.createElement("h3");

        heading.className = "evidence-heading";
        heading.textContent =
            reveal.sourceTitle || "Verified source";

        panel.appendChild(heading);

        // Evidence.
        const evidence = document.createElement("p");

        evidence.className = "evidence-text";
        evidence.textContent =
            reveal.evidence || "Evidence is unavailable.";

        panel.appendChild(evidence);

        // Explanation.
        if (reveal.explanation) {

            const explanation = document.createElement("p");

            explanation.className = "evidence-explanation";
            explanation.textContent = reveal.explanation;

            panel.appendChild(explanation);
        }

        // Original source.
        if (reveal.sourceUrl) {

            const url = new URL(
                reveal.sourceUrl,
                document.baseURI
            );

            if (["https:", "http:"].includes(url.protocol)) {

                const link = document.createElement("a");

                link.href = url.href;
                link.textContent = "Read original source";
                link.target = "_blank";
                link.rel = "noopener noreferrer";
                link.className = "evidence-source-link";

                panel.appendChild(link);
            }
        }
    }
}

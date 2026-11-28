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
            this.statement.textContent = claim.claim;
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
        this.statement.textContent = claim.claim;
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

        // Stop the original video and clear previous evidence.
        this.reset();

        // Hide the original information video.
        this.video.style.display = "none";

        // Get the evidence container.
        const panel = this.evidencePanel;

        // Display the evidence container.
        panel.style.display = "flex";
        panel.style.flexDirection = "column";

        // Validate the backend response.
        if (!reveal) {
            panel.textContent = "Verified information is unavailable.";
            return;
        }

        // Get the original source URL.
        const sourceUrl = reveal.sourceUrl;

        // Get the title of the original source.
        const sourceTitle = reveal.sourceTitle || "Verified source";

        // Create the source heading.
        const heading = document.createElement("h3");

        heading.className = "evidence-heading";
        heading.textContent = sourceTitle;

        // Add the heading to the evidence panel.
        panel.appendChild(heading);

        // Create an embedded web page when a valid source URL exists.
        if (sourceUrl) {

            // Validate the URL protocol.
            const url = new URL(sourceUrl, document.baseURI);

            if (url.protocol === "https:" || url.protocol === "http:") {

                // Create an iframe for the original web page.
                const iframe = document.createElement("iframe");

                // Assign the source URL.
                iframe.src = url.href;

                // Assign CSS class and accessible title.
                iframe.className = "evidence-iframe";
                iframe.title = sourceTitle;

                // Add the web page to the information screen.
                panel.appendChild(iframe);

                // Create a clickable link to the original source.
                const link = document.createElement("a");

                // Set the link destination.
                link.href = url.href;

                // Display the full URL instead of the source title.
                link.textContent = sourceUrl;

                // Open the source in a separate browser tab.
                link.target = "_blank";

                // Prevent the opened page from accessing this window.
                link.rel = "noopener noreferrer";

                // Assign the CSS class.
                link.className = "evidence-source-link";

                // Add the source link below the embedded page.
                panel.appendChild(link);
            }
        }

        // Create a fallback section for websites that block embedding.
        const fallback = document.createElement("details");
        // Expand the evidence section by default.
        fallback.open = true;
        // Inspect the complete verified backend response.
        console.log("REVEAL DATA:", reveal);

        fallback.className = "evidence-fallback";

        // Create the expandable section heading.
        const summary = document.createElement("summary");

        summary.textContent = "Read verified evidence";

        // Create the evidence text.
        const evidenceText = document.createElement("p");

        // Display the curated evidence from the backend.
        evidenceText.textContent =
            reveal.evidence ||
            reveal.explanation ||
            "Evidence text is unavailable.";

        // Assemble the fallback section.
        fallback.appendChild(summary);
        fallback.appendChild(evidenceText);

        // Add the fallback section to the information screen.
        panel.appendChild(fallback);
    }
}

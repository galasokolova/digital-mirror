// Controls the information video and verified evidence display.
class InformationVideo {

    constructor() {

        this.video = document.getElementById("information-video");
        this.statement = document.getElementById("spoken-statement");

        if (!this.video || !this.statement) {
            throw new Error("Information display elements are missing");
        }

        this.originalDisplay = this.video.style.display;

        // Create the evidence panel.
        this.evidencePanel = document.createElement("div");

        this.evidencePanel.id = "information-evidence";

        this.evidencePanel.style.cssText = `
            display: none;
            width: 100%;
            height: 100%;
            min-height: 0;
            box-sizing: border-box;
            overflow: auto;
            color: white;
            background: #111922;
            padding: 12px;
        `;

        this.video.after(this.evidencePanel);
    }

    // RESET

    // Stop old media and remove previous evidence.
    reset() {

        this.video.pause();

        this.video.removeAttribute("src");

        this.video.load();

        this.video.style.display = this.originalDisplay;

        this.evidencePanel
            .querySelectorAll("video")
            .forEach(video => video.pause());

        this.evidencePanel.replaceChildren();

        this.evidencePanel.style.display = "none";
    }

    // CLAIM AND VIDEO

    // Play the video and display the claim after playback.
    async loadClaim(claim, onManualPlay = () => {}) {

        this.reset();

        const claimText = claim.text;

        // Validate the claim returned by the backend.
        if (typeof claimText !== "string" || !claimText.trim()) {
            throw new Error("Claim text is missing");
        }

        // Hide the claim during video playback.
        this.statement.textContent = "";

        // Find the video associated with the claim.
        const data = VIDEO_REGISTRY[claim.id];

        // Display the claim immediately if no video is registered.
        if (!data) {

            this.video.style.display = "none";

            this.statement.textContent = claimText;

            return;
        }

        // Configure the video.
        this.video.style.display = "block";

        this.video.style.objectFit = "contain";

        this.video.playsInline = true;

        this.video.muted = false;

        console.log("PLAYING VIDEO:", data.src);

        // Wait until video playback finishes.
        await new Promise((resolve, reject) => {

            // Remove event listeners after playback.
            const cleanup = () => {

                this.video.removeEventListener(
                    "ended", ended
                );

                this.video.removeEventListener(
                    "error", failed
                );
            };

            // Video completed successfully.
            const ended = () => {

                cleanup();

                resolve();
            };

            // Video could not be loaded.
            const failed = () => {

                cleanup();

                reject(
                    new Error("Claim video could not be loaded")
                );
            };

            // Register video event listeners.
            this.video.addEventListener("ended", ended);

            this.video.addEventListener("error", failed);

            // Disable looping.
            this.video.loop = false;

            // Allow manual playback if autoplay is blocked.
            this.video.controls = true;

            // Load the video.
            this.video.src = data.src;

            this.video.load();

            // Start playback automatically.
            this.video.play().catch(error => {

                if (error.name === "NotAllowedError") {

                    console.warn("Autoplay blocked");

                    onManualPlay();

                } else {

                    cleanup();

                    reject(error);
                }
            });
        });

        // Display the original claim after playback.
        this.statement.textContent = claimText;

        console.log("VIDEO FINISHED:", claim.id);
    }

    // Display a short verified fact after confirmation.
    showFact(reveal, onExplore) {

        this.reset();

        this.video.style.display = "none";

        const panel = this.evidencePanel;

        panel.style.cssText = `
        display: flex;
        width: 100%;
        height: 100%;
        min-height: 0;
        box-sizing: border-box;
    `;

        panel.classList.add("fact-summary");

        if (!reveal) {

            panel.textContent =
                "Verified information is unavailable.";

            return;
        }

        const media = VIDEO_REGISTRY[reveal.claimId];

        // Keep the original claim below the screens.
        this.statement.textContent = reveal.claim ?? "";

        // Label.
        const label = document.createElement("div");

        label.className = "fact-label";

        label.textContent = "VERIFIED FACT";

        panel.appendChild(label);

        // Verdict.
        const verdict = document.createElement("h3");

        verdict.className = "fact-verdict";

        const verifiedLabel = reveal.verifiedLabel;

        if (verifiedLabel === "REFUTES") {

            verdict.textContent = "CLAIM REFUTED";

            verdict.classList.add("refuted");

        } else if (verifiedLabel === "SUPPORTS") {

            verdict.textContent = "CLAIM SUPPORTED";

            verdict.classList.add("supported");

        } else {

            verdict.textContent = "UNVERIFIED";

            verdict.classList.add("unverified");
        }

        panel.appendChild(verdict);

        // Verified fact.
        const fact = document.createElement("p");

        fact.className = "fact-text";

        fact.textContent =
            media?.conclusion ||
            reveal.explanation ||
            reveal.evidence ||
            "Verified information is unavailable.";

        panel.appendChild(fact);

        // Source.
        const source = document.createElement("div");

        source.className = "fact-source";

        source.textContent =
            reveal.sourceTitle || "Documentary evidence";

        panel.appendChild(source);

        // Optional exploration.
        const button = document.createElement("button");

        button.type = "button";

        button.className = "evidence-button";

        button.textContent = "EXPLORE EVIDENCE";

        button.addEventListener("click", onExplore);

        panel.appendChild(button);

        panel.scrollTop = 0;
    }

    // Add navigation back to the three-screen layout.
    addReturnButton(onReturn) {

        const button = document.createElement("button");

        button.type = "button";

        button.className =
            "evidence-button evidence-back-button";

        button.textContent = "← RETURN TO MIRRORS";

        button.addEventListener("click", onReturn);

        this.evidencePanel.prepend(button);
    }

    // VERIFIED EVIDENCE

    // Display verified information after confirmation.
    // Display verified information and documentary evidence.
    showEvidence(reveal) {

        this.reset();

        this.video.style.display = "none";

        const panel = this.evidencePanel;

        panel.style.cssText = `
        display: flex;
        flex-direction: column;
        gap: 16px;
        width: 100%;
        height: 100%;
        min-height: 0;
        box-sizing: border-box;
        overflow-y: auto;
        overflow-x: hidden;
        color: white;
        background: #111922;
        padding: 16px;
    `;

        if (!reveal) {
            panel.textContent = "Verified information is unavailable.";
            return;
        }

        console.log("REVEAL DATA:", reveal);

        // Find additional documentary evidence.
        const media = VIDEO_REGISTRY[reveal.claimId];

        console.log("CLAIM ID:", reveal.claimId);
        console.log("REGISTERED EVIDENCE:", media);

        // Keep the original claim visible.
        this.statement.textContent = reveal.claim ?? "";

        // Helper for creating text elements.
        const addText = (tag, text, className = "") => {

            const element = document.createElement(tag);

            element.textContent = text;
            element.className = className;
            element.style.flexShrink = "0";

            panel.appendChild(element);

            return element;
        };

        // Evidence title.
        addText(
            "h3",
            media?.evidenceTitle ||
            reveal.sourceTitle ||
            "Verified Evidence",
            "evidence-heading"
        );

        // IMAGE GALLERY

        if (media?.evidenceImages?.length) {

            const gallery = document.createElement("div");

            gallery.className = "evidence-gallery";

            gallery.style.cssText = `
            display: grid;
            grid-template-columns: repeat(2, minmax(0, 1fr));
            gap: 12px;
            width: 100%;
            flex-shrink: 0;
        `;

            for (const item of media.evidenceImages) {

                const figure = document.createElement("figure");

                figure.style.cssText = `
                margin: 0;
                text-align: center;
            `;

                const image = document.createElement("img");

                image.src = item.src;
                image.alt = item.caption;

                image.style.cssText = `
                width: 100%;
                height: 220px;
                object-fit: contain;
            `;

                image.addEventListener("error", () => {

                    console.error(
                        "Evidence image could not be loaded:",
                        item.src
                    );
                });

                const caption = document.createElement("figcaption");

                caption.textContent = item.caption;

                caption.style.cssText = `
                font-size: 12px;
                color: #b9c5d0;
                margin-top: 8px;
            `;

                figure.appendChild(image);
                figure.appendChild(caption);

                gallery.appendChild(figure);
            }

            panel.appendChild(gallery);
        }

        // DOCUMENTARY EVIDENCE

        if (media?.evidenceDetails?.length) {

            for (const item of media.evidenceDetails) {

                const section = document.createElement("section");

                section.style.cssText = `
                border-top: 1px solid #34444d;
                padding-top: 12px;
                flex-shrink: 0;
            `;

                const date = document.createElement("div");

                date.textContent = item.date || "";

                date.style.cssText = `
                color: #e5b66d;
                font-size: 13px;
                font-weight: bold;
                margin-bottom: 6px;
            `;

                const title = document.createElement("h4");

                title.textContent = item.title;

                title.style.cssText = `
                color: #00e5c0;
                margin: 6px 0;
            `;

                const description = document.createElement("p");

                description.textContent = item.text;

                description.style.cssText = `
                font-size: 14px;
                line-height: 1.5;
                margin: 8px 0;
            `;

                section.appendChild(date);
                section.appendChild(title);
                section.appendChild(description);

                if (item.reference) {

                    const reference = document.createElement("small");

                    reference.textContent = item.reference;

                    reference.style.color = "#8fa5b5";

                    section.appendChild(reference);
                }

                panel.appendChild(section);
            }
        }

        // BACKEND EVIDENCE

        addText(
            "h4",
            "Verified Evidence",
            "evidence-heading"
        );

        addText(
            "p",
            reveal.evidence || "Evidence is unavailable.",
            "evidence-text"
        );

        // FINAL CONCLUSION

        const conclusion = document.createElement("section");

        conclusion.style.cssText = `
        border-top: 1px solid #34444d;
        padding-top: 16px;
        flex-shrink: 0;
    `;

        const verdict = document.createElement("h3");

        const isRefuted =
            reveal.verifiedLabel === "REFUTES";

        verdict.textContent = isRefuted
            ? "REFUTED"
            : reveal.verifiedLabel === "SUPPORTS"
                ? "SUPPORTED"
                : "UNVERIFIED";

        verdict.style.color = isRefuted
            ? "#ff526f"
            : reveal.verifiedLabel === "SUPPORTS"
                ? "#00e5c0"
                : "#b9c5d0";

        const explanation = document.createElement("p");

        explanation.textContent =
            media?.conclusion ||
            reveal.explanation ||
            "";

        explanation.style.cssText = `
        font-size: 16px;
        font-weight: bold;
        line-height: 1.5;
    `;

        conclusion.appendChild(verdict);
        conclusion.appendChild(explanation);

        panel.appendChild(conclusion);

        // DOCUMENTARY SOURCES

        addText("h4", "Sources", "evidence-heading");

        const sources = [...(media?.sources || [])];

        // Include the backend source if it is not already registered.
        if (
            reveal.sourceUrl &&
            !sources.some(item => item.url === reveal.sourceUrl)
        ) {
            sources.push({
                title: reveal.sourceTitle || "Original source",
                url: reveal.sourceUrl
            });
        }

        for (const item of sources) {

            let url;

            try {
                url = new URL(item.url, document.baseURI);
            } catch {
                console.warn("Invalid source URL:", item.url);
                continue;
            }

            if (!["http:", "https:"].includes(url.protocol)) {
                continue;
            }

            const link = document.createElement("a");

            link.href = url.href;
            link.textContent = item.title;
            link.target = "_blank";
            link.rel = "noopener noreferrer";

            link.style.cssText = `
            display: block;
            color: #00e5c0;
            font-size: 13px;
            line-height: 1.5;
            overflow-wrap: anywhere;
            flex-shrink: 0;
        `;

            panel.appendChild(link);
        }

        // Start at the top of the evidence panel.
        panel.scrollTop = 0;
    }
}
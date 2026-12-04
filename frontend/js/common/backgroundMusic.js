/**
 * Continuous installation soundtrack.
 * Primed by a visitor click, silent during the intro,
 * and gently ducked under spoken dialogue and claim videos.
 */
class BackgroundMusic {
    constructor() {
        this.audio = new Audio("assets/audio/Rite_of_the_Stone_Altar.mp3");
        this.audio.preload = "auto";
        this.audio.loop = true;
        this.audio.volume = 0;

        this.normalVolume = 0.10;
        this.duckedVolume = 0.05;
        this.started = false;
        this.context = "normal";
        this.fadeFrame = null;

        this.audio.addEventListener("error", () => {
            console.error("[BackgroundMusic] Audio file could not be loaded.");
        });

        // If a browser blocks automatic playback after the intro,
        // retry only when the visitor interacts with the page.
        document.addEventListener("pointerdown", () => {
            if (this.started && this.audio.paused) {
                this.audio.play().catch(error => {
                    console.warn("[BackgroundMusic] Playback blocked:", error);
                });
            }
        }, { capture: true });
    }

    /**
     * Must be called synchronously from the START button click.
     * Playback runs silently while the intro video is visible.
     */
    prime() {
        if (!this.audio.paused) return;

        this.audio.volume = 0;
        this.audio.play().catch(error => {
            console.warn("[BackgroundMusic] Unable to prime audio:", error);
        });
    }

    /** Make the soundtrack audible after intro completion or SKIP. */
    start() {
        this.started = true;

        if (this.audio.paused) {
            this.audio.play().catch(error => {
                console.warn("[BackgroundMusic] Playback blocked:", error);
            });
        }

        this.fadeTo(this.targetVolume(), 1000);
    }

    /** Set the sound mix based on what the visitor is hearing. */
    setContext(context) {
        this.context = context;

        if (this.started) {
            this.fadeTo(this.targetVolume(), 550);
        }
    }

    targetVolume() {
        return this.context === "speech" || this.context === "video"
            ? this.duckedVolume
            : this.normalVolume;
    }

    fadeTo(target, durationMs) {
        if (this.fadeFrame !== null) {
            cancelAnimationFrame(this.fadeFrame);
            this.fadeFrame = null;
        }

        const initialVolume = this.audio.volume;
        const startTime = performance.now();
        const destination = Math.max(0, Math.min(1, target));

        const frame = now => {
            const progress = Math.min(1, (now - startTime) / durationMs);
            const eased = progress * progress * (3 - 2 * progress);

            this.audio.volume = initialVolume +
                (destination - initialVolume) * eased;

            if (progress < 1) {
                this.fadeFrame = requestAnimationFrame(frame);
            } else {
                this.fadeFrame = null;
            }
        };

        this.fadeFrame = requestAnimationFrame(frame);
    }
}

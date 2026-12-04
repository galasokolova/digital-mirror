
class IntroPresentation {

    constructor() {
        this.video = document.getElementById("intro-video");
        this.overlay = document.getElementById("intro-overlay");
        this.skipButton = document.getElementById("intro-skip");
        this.playButton = document.getElementById("intro-play");

        if (!this.video || !this.overlay ||
            !this.skipButton || !this.playButton) {
            throw new Error("Intro elements are missing.");
        }

        this.active = false;
        this.finish = null;

        this.skipButton.addEventListener("click", () => {
            this.complete();
        });

        this.playButton.addEventListener("click", () => {
            this.startPlayback();
        });

        this.video.addEventListener("ended", () => {
            this.complete();
        });

        this.video.addEventListener("error", () => {

            if (!this.active) {
                return;
            }

            console.error("[Intro] Video could not be loaded.");

            this.complete();
        });
    }

    async play() {
        if (this.active) {
            return;
        }

        this.active = true;

        document.body.classList.add("intro-active");

        this.overlay.hidden = false;
        this.skipButton.hidden = false;
        this.playButton.hidden = true;
        this.playButton.textContent = "PLAY INTRO";

        this.video.currentTime = 0;
        this.video.muted = false;
        this.video.volume = 0.5;

        const finished = new Promise(resolve => {
            this.finish = resolve;
        });

        this.startPlayback();

        await finished;
    }

    async startPlayback() {
        if (!this.active) {
            return;
        }

        if (this.video.error) {
            this.complete();
            return;
        }

        try {
            await this.video.play();
            this.playButton.hidden = true;
        } catch (error) {
            if (!this.active) {
                return;
            }

            console.warn("[Intro] Playback blocked:", error);
            this.showManualPlay();
        }
    }

    showManualPlay() {
        this.playButton.hidden = false;
        this.playButton.focus();
    }

    complete() {
        if (!this.active) {
            return;
        }

        this.active = false;

        this.video.pause();

        // Fade out the overlay before removing it.
        this.overlay.classList.add("intro-leaving");

        window.setTimeout(() => {
            this.overlay.hidden = true;
            this.overlay.classList.remove("intro-leaving");
            document.body.classList.remove("intro-active");

            const resolve = this.finish;
            this.finish = null;

            resolve?.();
        }, 700);
    }
}

/**
 * Controls the visible reflection inside
 * the unified mirror container.
 */
class MirrorController {

    constructor() {

        this.container = document.getElementById(
            "mirror-container"
        );

        if (!this.container) {
            throw new Error(
                "Mirror container was not found."
            );
        }

        this.mode = "machine";

        this.transitionDuration = 1200;

        this.setMode(this.mode);
    }

    /**
     * Changes the active reflection.
     */
    setMode(mode) {

        const allowedModes = [
            "human",
            "machine",
            "empty"
        ];

        if (!allowedModes.includes(mode)) {

            throw new Error(
                `Unknown mirror mode: ${mode}`
            );
        }

        this.mode = mode;

        this.container.dataset.mode = mode;
    }

    /**
     * Displays the machine reflection.
     */
    showMachine() {

        this.setMode("machine");
    }

    /**
     * Displays the human reflection.
     */
    showHuman() {

        this.setMode("human");
    }

    /**
     * Hides both reflections.
     */
    hide() {

        this.setMode("empty");
    }

    /**
     * Displays the human reflection
     * and activates its distortion.
     */
    showDistortion(value) {

        this.showHuman();

        window.setHumanDistortion?.(value);
    }

    /**
     * Restores the initial mirror state.
     */
    reset() {

        window.resetHumanMirror?.();

        this.showMachine();
    }

    /**
     * Waits for the CSS transition to finish.
     */
    waitForTransition() {

        return new Promise(resolve => {

            setTimeout(
                resolve,
                this.transitionDuration
            );
        });
    }

    /**
     * Returns the current mirror mode.
     */
    getMode() {

        return this.mode;
    }
}

window.mirrorController = new MirrorController();
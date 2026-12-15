/**
 * Controls the visible reflection inside
 * the unified mirror container.
 */
class MirrorController {

    constructor() {

        this.container = document.getElementById(
            "mirror-container"
        );

        this.informationContainer = document.getElementById(
            "information-container"
        );

        this.machineContainer = document.getElementById(
            "side-canvas-container"
        );

        if (
            !this.container ||
            !this.informationContainer ||
            !this.machineContainer
        ) {

            throw new Error(
                "Mirror containers were not found."
            );
        }

        this.mode = "machine";

        this.transitionDuration = 1200;

        this.setMode(this.mode);
    }

    /**
     * Changes the active reflection layout.
     */
    setMode(mode) {

        const allowedModes = [
            "human",
            "machine",
            "dual",
            "empty"
        ];

        if (!allowedModes.includes(mode)) {

            throw new Error(
                `Unknown mirror mode: ${mode}`
            );
        }

        // Select the machine mirror destination.
        const targetContainer =
            mode === "dual"
                ? this.informationContainer
                : this.container;

        // Move the existing machine canvas without recreating it.
        if (
            this.machineContainer.parentElement !==
            targetContainer
        ) {

            targetContainer.appendChild(
                this.machineContainer
            );
        }

        this.mode = mode;

        this.container.dataset.mode = mode;

        this.informationContainer.dataset.mode = mode;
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
     * Displays both reflections simultaneously.
     */
    showDual() {

        this.setMode("dual");
    }

    /**
     * Hides both reflections.
     */
    hide() {

        this.setMode("empty");
    }

    /**
     * Activates human distortion while preserving
     * the dual reflection layout.
     */
    showDistortion(value) {

        if (this.mode !== "dual") {

            this.showHuman();
        }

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
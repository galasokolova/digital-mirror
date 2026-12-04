/**
 * Static opening screen for Digital Mirror.
 * Does not move or initialize either p5 canvas.
 */
class StartScreen {

    constructor(onStart) {
        this.onStart = onStart;
        this.active = false;
        this.started = false;

        this.createScreen();
        this.open();
    }

    createScreen() {
        this.root = document.createElement("section");
        this.root.id = "start-screen";
        this.root.setAttribute("aria-label", "Digital Mirror opening screen");

        this.root.innerHTML = `
            <div class="start-background" aria-hidden="true"></div>
            <div id="start-screen-ui">
                <p class="start-screen-eyebrow">AN INTERACTIVE INSTALLATION</p>
                <h1 class="start-screen-title">THE ANATOMY OF DISTORTION</h1>
                <p class="start-screen-subtitle">A DIGITAL MIRROR</p>
                <p class="start-screen-topic">THE RUSSIAN INVASION OF UKRAINE</p>
                <button id="start-experience" type="button">
                    START EXPERIENCE <span aria-hidden="true">→</span>
                </button>
            </div>
        `;

        document.body.appendChild(this.root);
        this.button = this.root.querySelector("#start-experience");

        this.button.addEventListener("click", () => {
            if (this.started) return;

            this.started = true;
            this.button.disabled = true;
            this.close();
            this.onStart?.();
        });
    }

    open() {
        if (this.active) return;

        this.active = true;
        this.started = false;
        this.root.hidden = false;
        this.button.disabled = false;
        document.body.classList.add("startup-active");
    }

    close() {
        if (!this.active) return;

        this.active = false;
        this.root.hidden = true;
        document.body.classList.remove("startup-active");
    }
}

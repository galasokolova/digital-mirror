// Controls the expansion and restoration of the information screen.
class EvidencePresentation {

    constructor() {

        this.container = document.querySelector(".canvas-row");

        if (!this.container) {
            throw new Error("Canvas row is missing");
        }

        this.expanded = false;

        this.transitionDuration = 1800;

        this.distortionDuration = 3000;
    }

    wait(duration) {

        return new Promise(resolve => {
            setTimeout(resolve, duration);
        });
    }

    async waitForDistortion() {

        await this.wait(this.distortionDuration);
    }

    prepareLayout() {

        const height =
            this.container.getBoundingClientRect().height;

        this.container.style.setProperty(
            "--normal-row-height",
            `${height}px`
        );

        this.container.classList.add("presentation-ready");

        // Force the browser to apply the initial layout.
        this.container.getBoundingClientRect();
    }

    async expand() {

        if (this.expanded) return;

        this.prepareLayout();

        document.body.classList.add("evidence-mode");

        this.expanded = true;

        await this.wait(this.transitionDuration);
    }

    async collapse() {

        if (!this.expanded) return;

        document.body.classList.remove("evidence-mode");

        await this.wait(this.transitionDuration);

        this.container.classList.remove("presentation-ready");

        this.container.style.removeProperty(
            "--normal-row-height"
        );

        this.expanded = false;
    }
}
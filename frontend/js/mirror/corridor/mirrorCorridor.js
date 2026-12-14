/**
 * Mirror Corridor
 *
 * Creates a perspective corridor surrounding
 * the mirror and information screens.
 *
 * The corridor is rendered only when the
 * installation layout changes.
 */
class MirrorCorridor {

    constructor() {

        this.container = document.querySelector(".canvas-row");

        this.canvas = document.createElement("canvas");

        this.canvas.id = "mirror-corridor";

        this.canvas.setAttribute("aria-hidden", "true");

        document.body.prepend(this.canvas);

        this.context = this.canvas.getContext("2d");

        this.frameCount = 15;

        this.resizeObserver = new ResizeObserver(
            () => this.render()
        );

        this.resizeObserver.observe(this.container);

        window.addEventListener(
            "resize",
            () => this.render()
        );

        this.render();
    }

    /**
     * Interpolates between two values.
     */
    interpolate(start, end, amount) {

        return start + (end - start) * amount;
    }

    /**
     * Renders the perspective corridor.
     */
    render() {

        const width = window.innerWidth;
        const height = window.innerHeight;

        this.canvas.width = width;
        this.canvas.height = height;

        const ctx = this.context;

        const bounds = this.container.getBoundingClientRect();

        if (bounds.width === 0 || bounds.height === 0) {
            return;
        }

        // Draw the dark background.
        ctx.fillStyle = "#080b10";

        ctx.fillRect(0, 0, width, height);

        // Define the outer and inner corridor boundaries.
        const outer = {
            left: 4,
            top: 4,
            right: width - 4,
            bottom: height - 4
        };

        const inner = {
            left: bounds.left,
            top: bounds.top,
            right: bounds.right,
            bottom: bounds.bottom
        };

        // Create the metallic gradient.
        const gradient = ctx.createLinearGradient(
            0, 0,
            width, height
        );

        gradient.addColorStop(0, "#8998a5");
        gradient.addColorStop(0.25, "#26313b");
        gradient.addColorStop(0.5, "#657582");
        gradient.addColorStop(0.75, "#182129");
        gradient.addColorStop(1, "#8998a5");

        // Draw the corridor frames.
        for (let i = 0; i < this.frameCount; i++) {

            const progress = i / (this.frameCount - 1);

            // Nonlinear spacing creates perspective depth.
            const depth = 1 - Math.pow(1 - progress, 4);

            const left = this.interpolate(
                outer.left, inner.left, depth
            );

            const top = this.interpolate(
                outer.top, inner.top, depth
            );

            const right = this.interpolate(
                outer.right, inner.right, depth
            );

            const bottom = this.interpolate(
                outer.bottom, inner.bottom, depth
            );

            ctx.globalAlpha = 0.9 - progress * 0.45;

            ctx.strokeStyle = gradient;

            ctx.lineWidth = this.interpolate(
                3, 0.8, progress
            );

            ctx.strokeRect(
                left,
                top,
                right - left,
                bottom - top
            );
        }

        ctx.globalAlpha = 1;

        // Draw perspective corner lines.
        ctx.strokeStyle = "#465560";

        ctx.lineWidth = 1;

        ctx.beginPath();

        ctx.moveTo(outer.left, outer.top);
        ctx.lineTo(inner.left, inner.top);

        ctx.moveTo(outer.right, outer.top);
        ctx.lineTo(inner.right, inner.top);

        ctx.moveTo(outer.left, outer.bottom);
        ctx.lineTo(inner.left, inner.bottom);

        ctx.moveTo(outer.right, outer.bottom);
        ctx.lineTo(inner.right, inner.bottom);

        ctx.stroke();
    }
}

window.mirrorCorridor = new MirrorCorridor();
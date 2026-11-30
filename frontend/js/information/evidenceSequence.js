// Plays a sequence of documentary evidence scenes.

class EvidenceSequence {

    constructor(container) {

        if (!container) {

            throw new Error(
                "Evidence sequence container is missing"
            );
        }

        this.container = container;

        this.running = false;

        this.fadeDuration = 900;

        this.currentScene = null;
    }

    // TIMING

    wait(duration) {

        return new Promise(resolve => {

            setTimeout(resolve, duration);
        });
    }

    // PLAY SEQUENCE

    async play(scenes) {

        if (this.running) return;

        if (!Array.isArray(scenes) || !scenes.length) {

            throw new Error(
                "Evidence sequence is empty"
            );
        }

        this.running = true;

        this.container.replaceChildren();

        this.container.classList.add(
            "evidence-sequence"
        );

        try {

            // Load documentary images before playback.
            await this.preloadImages(scenes);

            // Play each scene in order.
            for (const scene of scenes) {

                await this.playScene(scene);
            }

        } finally {

            this.running = false;

            this.currentScene = null;

            this.container.replaceChildren();

            this.container.classList.remove(
                "evidence-sequence"
            );
        }
    }

    // PRELOAD IMAGES

    async preloadImages(scenes) {

        const images = scenes.filter(
            scene => scene.src
        );

        await Promise.all(

            images.map(scene => {

                return new Promise(resolve => {

                    const image = new Image();

                    image.onload = resolve;

                    image.onerror = () => {

                        console.warn(
                            "Evidence image unavailable:",
                            scene.src
                        );

                        resolve();
                    };

                    image.src = scene.src;
                });
            })
        );
    }

    // PLAY SINGLE SCENE

    async playScene(scene) {

        console.log(
            "EVIDENCE SCENE:",
            scene.type,
            scene.title || scene.date
        );

        const element = this.createScene(scene);

        this.currentScene = element;

        this.container.replaceChildren(element);

        // Fade in.
        await this.animateOpacity(
            element,
            0,
            1
        );

        // Keep the scene visible.
        await this.wait(
            scene.duration || 5000
        );

        // Fade out.
        await this.animateOpacity(
            element,
            1,
            0
        );

        element.remove();
    }

    // SCENE FACTORY

    createScene(scene) {

        const element =
            document.createElement("section");

        element.className =
            `documentary-scene scene-${scene.type}`;

        switch (scene.type) {

            case "image":

                this.renderImage(element, scene);

                break;

            case "document":

                this.renderDocument(element, scene);

                break;

            case "date":

                this.renderDate(element, scene);

                break;

            case "conclusion":

                this.renderConclusion(element, scene);

                break;

            default:

                throw new Error(
                    `Unsupported scene type: ${scene.type}`
                );
        }

        return element;
    }

    // IMAGE SCENE

    renderImage(element, scene) {

        element.append(

            this.createText(
                "h2",
                scene.title,
                "scene-title"
            ),

            this.createImage(scene),

            this.createText(
                "p",
                scene.caption,
                "scene-caption"
            )
        );
    }

    // DOCUMENT SCENE

    renderDocument(element, scene) {

        element.append(

            this.createText(
                "h2",
                scene.title,
                "scene-title"
            ),

            this.createText(
                "div",
                scene.date,
                "document-date"
            ),

            this.createImage(scene),

            this.createText(
                "p",
                scene.caption,
                "scene-caption"
            )
        );
    }

    // DATE SCENE

    renderDate(element, scene) {

        element.append(

            this.createText(
                "div",
                scene.date,
                "scene-date"
            ),

            this.createText(
                "p",
                scene.caption,
                "scene-caption"
            )
        );

        if (scene.source) {

            element.appendChild(

                this.createText(
                    "small",
                    scene.source,
                    "scene-source"
                )
            );
        }
    }

    // CONCLUSION SCENE

    renderConclusion(element, scene) {

        element.append(

            this.createText(
                "h2",
                scene.title,
                "scene-conclusion"
            ),

            this.createText(
                "p",
                scene.caption,
                "scene-final-caption"
            )
        );
    }

    // DOM UTILITIES

    createText(tag, text, className) {

        const element =
            document.createElement(tag);

        element.className = className;

        element.textContent = text || "";

        return element;
    }

    createImage(scene) {

        const image =
            document.createElement("img");

        image.className = "scene-image";

        image.alt =
            scene.title || "Documentary evidence";

        image.addEventListener("error", () => {

            const message = this.createText(
                "p",
                "Documentary image unavailable.",
                "scene-caption"
            );

            image.replaceWith(message);
        });

        image.src = scene.src;

        return image;
    }

    // ANIMATION

    async animateOpacity(element, from, to) {

        const animation = element.animate(

            [
                { opacity: from },
                { opacity: to }
            ],

            {
                duration: this.fadeDuration,

                easing: "ease-in-out",

                fill: "forwards"
            }
        );

        await animation.finished;
    }
}
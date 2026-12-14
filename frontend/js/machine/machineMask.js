/**
 * Machine Mirror
 *
 * A silver three-dimensional reflection
 * based on the visitor's facial landmarks.
 */
const machineMaskSketch = (p) => {

    let geometry;
    let renderer;
    let machineSpeech;

    // Machine mirror distortion.
    let shatteredMirror;
    let sourceCanvas;
    let shatterCanvas;
    let shatterContext;

    let speaking = false;

    // ==========================================
    // SETUP
    // ==========================================

    p.setup = function() {

        const canvas = p.createCanvas(
            640,
            480,
            p.WEBGL
        );

        sourceCanvas = canvas.elt;

        p.pixelDensity(1);
        p.frameRate(30);

        // Create a separate 2D canvas for the shatter effect.
        shatterCanvas = document.createElement("canvas");

        shatterCanvas.id = "machine-shatter-canvas";

        shatterCanvas.width = p.width;
        shatterCanvas.height = p.height;

        shatterCanvas.hidden = true;

        document.getElementById("side-canvas-container")
            .appendChild(shatterCanvas);

        // Initialize the 2D rendering context.
        shatterContext = shatterCanvas.getContext("2d");

        // Reuse the shared shatter engine.
        shatteredMirror = new ShatteredMirror(
            p.width,
            p.height,
            shatterContext
        );

        geometry = new MachineFaceGeometry(p);

        renderer = new MachineFaceRenderer(p);

        machineSpeech = new MachineSpeech(
            isSpeaking => {

                speaking = isSpeaking;
            }
        );
    };

    // ==========================================
    // DRAW
    // ==========================================

    p.draw = function() {

        // Skip rendering when the machine mirror is hidden.
        const mode = window.mirrorController?.getMode();

        if (
            mode &&
            mode !== "machine" &&
            mode !== "dual"
        ) return;

        p.background(8, 11, 16);

        const tracker = window.faceTracker;

        if (!tracker?.isReady()) return;

        const keypoints = tracker.getKeypoints();

        const triangles = tracker.getTriangles();

        // Update the face when landmarks are available.
        if (keypoints.length > 0) {

            geometry.update(
                keypoints,
                triangles
            );
        }

        // Preserve the last face temporarily
        // when tracking is interrupted.
        if (!geometry.hasGeometry()) return;

        const time = p.millis() / 1000;

        geometry.animateMouth(
            speaking,
            time
        );

        renderer.render(
            geometry.getPoints(),
            geometry.getTriangles()
        );

        // Render the distorted machine reflection.
        if (shatteredMirror?.getIsBroken()) {

            // Clear the previous frame.
            shatterContext.fillStyle = "#080b10";

            shatterContext.fillRect(
                0,
                0,
                shatterCanvas.width,
                shatterCanvas.height
            );

            // Apply distortion to the current WEBGL frame.
            shatteredMirror.render(
                sourceCanvas,
                p.deltaTime
            );
        }
    };

    // ==========================================
// DISTORTION CONTROL
// ==========================================

    p.setDistortion = function(value) {

        if (
            !Number.isFinite(value) ||
            value < 0 ||
            value > 1
        ) {
            throw new Error("Invalid machine distortion.");
        }

        if (!shatteredMirror) return;

        shatteredMirror.setDistortion(value);

        const isBroken = shatteredMirror.getIsBroken();

        shatterCanvas.hidden = !isBroken;

        // Keep WEBGL rendering active behind the 2D canvas.
        sourceCanvas.style.opacity =
            isBroken ? "0" : "";
    };

    p.resetDistortion = function() {

        if (!shatteredMirror) return;

        shatteredMirror.reset();

        shatterCanvas.hidden = true;

        sourceCanvas.style.opacity = "";
    };

    // ==========================================
    // SPEECH CONTROL
    // ==========================================

    p.speakPhase = async (
        phase,
        context = {}
    ) => {

        if (!machineSpeech) return;

        await machineSpeech.speakPhase(
            phase,
            context
        );
    };

    p.speakPrediction = (
        human,
        machine,
        verifiedLabel
    ) => {

        return machineSpeech?.speakDialogue(
            human,
            machine,
            verifiedLabel
        );
    };

    p.stopSpeech = () => {

        machineSpeech?.stop();
    };

    // ==========================================
    // TEMPORARY COMPATIBILITY
    // ==========================================

    /**
     * Preserves compatibility with the current
     * ArduinoSimulator until its refactoring.
     */
    p.setAnalysis = () => {

        // The machine HUD is no longer displayed.
    };

    // ==========================================
    // TESTING
    // ==========================================

    p.testSpeaking = (value) => {

        speaking = Boolean(value);
    };

    p.resetGeometry = () => {

        geometry?.reset();
    };
};

window.machineMask = new p5(
    machineMaskSketch,
    "side-canvas-container"
);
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

    let speaking = false;

    // ==========================================
    // SETUP
    // ==========================================

    p.setup = function() {

        p.createCanvas(
            640,
            480,
            p.WEBGL
        );

        p.pixelDensity(1);
        p.frameRate(30);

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
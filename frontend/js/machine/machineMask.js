const machineMaskSketch = (p) => {

    let faceMesh = [];
    let hud;
    let machineSpeech;

    let speaking = false;
    let mouthLevel = 0;

    const { FACE_W, FACE_H } = MACHINE_FACE_CONFIG;

    let machineSupport = 74;
    let machineRefute = 26;

    p.setup = function setup() {
        p.createCanvas(640, 480, p.WEBGL);

        p.ortho(
            -p.width / 2,
            p.width / 2,
            -p.height / 2,
            p.height / 2,
            -1000,
            1000
        );

        p.pixelDensity(1);
        p.frameRate(30);

        hud = p.createGraphics(640, 480);
        hud.pixelDensity(1);

        faceMesh = createMachineFace(p);

        machineSpeech = new MachineSpeech((isSpeaking) => {
            speaking = isSpeaking;
        });
    };

// --------------------------------------
// MAIN DRAW
// --------------------------------------

    p.draw = function draw() {
        try {
            p.background(3, 7, 14);

            const time = p.frameCount * 0.2;

            const target = speaking
                ? 7 + 9 * p.abs(p.sin(time * 3))
                : 0;

            mouthLevel = p.lerp(mouthLevel, target, 0.4);

            p.push();

            try {
                const layout = calculateFaceLayout();

                p.translate(layout.x, layout.y, 0);

                p.rotateY(p.sin(p.frameCount * 0.005) * 0.20);
                p.rotateX(-0.04);

                p.scale(layout.scale);

                drawMachineFace(p, faceMesh, mouthLevel, time);

            } finally {
                p.pop();
            }

            drawMachineHUD(p, hud, machineSupport, machineRefute);

        } catch (error) {
            console.error("MACHINE MASK ERROR:", error);
            p.noLoop();
        }
    };

    function calculateFaceLayout() {
        const availableWidth = p.width * 0.75;
        const availableHeight = p.height * 0.75;

        const faceWidth = FACE_W * 2;
        const faceHeight = FACE_H * 2;

        const scaleX = availableWidth / faceWidth;
        const scaleY = availableHeight / faceHeight;

        return {
            scale: Math.min(scaleX, scaleY),
            x: 0,
            y: 0
        };
    }

    // Integration hook: call machineMask.setAnalysis(analysis) after ANALYZE.
    p.setAnalysis = (analysis) => {
        if (!analysis) return;
        const support = Number(analysis.pSupports);
        const refute = Number(analysis.pRefutes);
        if (!Number.isFinite(support) || !Number.isFinite(refute)) return;
        machineSupport = Math.round(p.constrain(support, 0, 1) * 100);
        machineRefute = Math.round(p.constrain(refute, 0, 1) * 100);
    };

    p.speakPrediction = (human, machine, verifiedLabel) => {

        return machineSpeech.speakDialogue(
            human,
            machine,
            verifiedLabel
        );
    };
    // Delegate phase-specific dialogue to the speech component.
    p.speakPhase = async (phase, context = {}) => {
        if (!machineSpeech) {
            console.warn("Machine speech is not initialized.");
            return;
        }
        await machineSpeech.speakPhase(phase, context);
    };

    p.stopSpeech = () => machineSpeech?.stop();
};

window.machineMask = new p5(
    machineMaskSketch,
    "side-canvas-container"
);
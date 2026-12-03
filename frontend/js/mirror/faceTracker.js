/**
 * Shared webcam and FaceMesh tracker.
 *
 * Provides facial landmarks and triangle topology
 * to both human and machine reflections.
 */
class FaceTracker {

    constructor() {

        this.model = null;
        this.video = null;

        this.faces = [];
        this.triangles = [];

        this.initialized = false;
        this.tracking = false;

        this.options = {
            maxFaces: 1,
            refineLandmarks: false,
            flipped: false
        };
    }

    /**
     * Loads the FaceMesh model.
     * Must be called from p5 preload().
     */
    preload() {

        if (this.model) return;

        this.model = ml5.faceMesh(this.options);
    }

    /**
     * Initializes the shared webcam
     * and starts face tracking.
     */
    initialize(p, videoWidth = 640, videoHeight = 480) {

        if (this.initialized) return;

        if (!this.model) {

            throw new Error(
                "FaceMesh model has not been loaded."
            );
        }

        this.video = p.createCapture(p.VIDEO);

        this.video.size(
            videoWidth,
            videoHeight
        );

        this.video.hide();

        this.triangles = this.model.getTriangles();

        this.initialized = true;

        this.start();

        console.log("[FaceTracker] Initialized.");
    }

    /**
     * Starts continuous face detection.
     */
    start() {

        if (!this.initialized || this.tracking) {
            return;
        }

        this.model.detectStart(
            this.video,
            results => {

                this.faces = results ?? [];
            }
        );

        this.tracking = true;

        console.log("[FaceTracker] Tracking started.");
    }

    /**
     * Stops face detection without releasing
     * the shared webcam.
     */
    stop() {

        if (!this.tracking) return;

        this.model.detectStop();

        this.tracking = false;
        this.faces = [];
    }

    /**
     * Returns the shared webcam.
     */
    getVideo() {

        return this.video;
    }

    /**
     * Returns all detected faces.
     */
    getFaces() {

        return this.faces;
    }

    /**
     * Returns the first detected face.
     */
    getFace() {

        return this.faces[0] ?? null;
    }

    /**
     * Returns the facial landmarks.
     */
    getKeypoints() {

        return this.getFace()?.keypoints ?? [];
    }

    /**
     * Returns the FaceMesh triangle topology.
     */
    getTriangles() {

        return this.triangles;
    }

    /**
     * Checks whether a face is currently detected.
     */
    hasFace() {

        return this.faces.length > 0;
    }

    /**
     * Checks whether the tracker is initialized.
     */
    isReady() {

        return this.initialized;
    }
}

window.faceTracker = new FaceTracker();
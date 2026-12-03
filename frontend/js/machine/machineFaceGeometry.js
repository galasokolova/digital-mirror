/**
 * Builds machine face geometry from shared
 * FaceMesh landmarks.
 */
class MachineFaceGeometry {

    constructor(p) {

        this.p = p;

        this.points = [];
        this.renderPoints = [];
        this.triangles = [];

        this.faceScale = 1.6;
        this.depthScale = 1.0;

        this.smoothing = 0.08;
        this.deadZone = 1.5;

        this.mouthLevel = 0;

        // Inner lip landmarks.
        this.upperLip = [
            78, 191, 80, 81, 82,
            13, 312, 311, 310, 415, 308
        ];

        this.lowerLip = [
            78, 95, 88, 178, 87,
            14, 317, 402, 318, 324, 308
        ];

        // Outer lip landmarks.
        this.outerUpperLip = [
            61, 185, 40, 39, 37,
            0, 267, 269, 270, 409, 291
        ];

        this.outerLowerLip = [
            61, 146, 91, 181, 84,
            17, 314, 405, 321, 375, 291
        ];

        // Chin and lower jaw landmarks.
        this.jawPoints = [
            172, 136, 150, 149, 176,
            148, 152, 377, 400, 378,
            379, 365, 397
        ];
    }

    /**
     * Updates geometry using the shared face tracker.
     */
    update(keypoints, triangles) {

        if (!keypoints?.length) return false;

        this.triangles = triangles;

        const center = this.calculateCenter(keypoints);

        for (let i = 0; i < keypoints.length; i++) {

            const point = keypoints[i];

            const x =
                -(point.x - center.x) *
                this.faceScale;

            const y =
                (point.y - center.y) *
                this.faceScale;

            const z =
                -((point.z ?? 0) - center.z) *
                this.depthScale *
                this.faceScale;

            this.smoothPoint(i, x, y, z);
        }

        return true;
    }

    /**
     * Calculates the center of the detected face.
     */
    calculateCenter(keypoints) {

        let x = 0;
        let y = 0;
        let z = 0;

        for (const point of keypoints) {

            x += point.x;
            y += point.y;
            z += point.z ?? 0;
        }

        const count = keypoints.length;

        return {
            x: x / count,
            y: y / count,
            z: z / count
        };
    }

    /**
     * Reduces landmark jitter.
     */
    smoothPoint(index, x, y, z) {

        if (!this.points[index]) {

            this.points[index] =
                this.p.createVector(x, y, z);

            return;
        }

        const current = this.points[index];

        const dx = x - current.x;
        const dy = y - current.y;
        const dz = z - current.z;

        const distance = Math.sqrt(
            dx * dx +
            dy * dy +
            dz * dz
        );

        if (distance < this.deadZone) return;

        current.x = this.p.lerp(
            current.x, x, this.smoothing
        );

        current.y = this.p.lerp(
            current.y, y, this.smoothing
        );

        current.z = this.p.lerp(
            current.z, z, this.smoothing
        );
    }

    /**
     * Creates independent machine mouth movement.
     */
    /**
     * Animates independent mouth articulation
     * with alternating open and closed phases.
     */
    /**
     * Animates independent mouth articulation
     * with alternating open and closed phases.
     */
    /**
     * Generates fast and irregular speech articulation.
     */
    animateMouth(speaking, time) {

        let target = 0;

        if (speaking) {

            // Generate rapid articulation.
            const wave = Math.sin(
                time * 34 +
                Math.sin(time * 7) * 1.5
            );

            // Generate short mouth closures.
            const articulation = Math.max(
                0,
                (wave + 0.25) / 1.25
            );

            // Vary the opening between syllables.
            const variation =
                0.75 + 0.25 * Math.sin(time * 11);

            target = 36 * articulation * variation;
        }

        // Make articulation more responsive.
        const smoothing =
            target > this.mouthLevel ? 0.85 : 0.95;

        this.mouthLevel = this.p.lerp(
            this.mouthLevel,
            target,
            smoothing
        );

        // Ensure complete mouth closure.
        if (this.mouthLevel < 0.8) {

            this.mouthLevel = 0;
        }

        // Preserve the original tracked geometry.
        this.renderPoints = this.points.map(
            point => point.copy()
        );

        this.applyMouthMovement();
    }

    /**
     * Replaces the inner lip opening with
     * an independently animated opening.
     */
    /**
     * Animates the inner lips, outer lips
     * and lower jaw independently of the visitor.
     */
    applyMouthMovement() {

        const points = this.renderPoints;

        // Animate the inner lips.
        for (let i = 0; i < this.upperLip.length; i++) {

            const upper = points[this.upperLip[i]];
            const lower = points[this.lowerLip[i]];

            if (!upper || !lower) continue;

            const centerY = (upper.y + lower.y) / 2;

            const weight = Math.sin(
                Math.PI * i /
                (this.upperLip.length - 1)
            );

            const opening = this.mouthLevel * weight;

            upper.y = centerY - opening * 0.30;
            lower.y = centerY + opening * 0.70;
        }

        // Animate the outer lips.
        for (let i = 0; i < this.outerUpperLip.length; i++) {

            const upper = points[this.outerUpperLip[i]];
            const lower = points[this.outerLowerLip[i]];

            if (!upper || !lower) continue;

            const weight = Math.sin(
                Math.PI * i /
                (this.outerUpperLip.length - 1)
            );

            upper.y -= this.mouthLevel * weight * 0.25;
            lower.y += this.mouthLevel * weight * 0.60;
        }

        // Animate the lower jaw and chin.
        for (let i = 0; i < this.jawPoints.length; i++) {

            const point = points[this.jawPoints[i]];

            if (!point) continue;

            const weight = Math.sin(
                Math.PI * i /
                (this.jawPoints.length - 1)
            );

            point.y += this.mouthLevel * weight * 0.45;
        }
    }

    getPoints() {

        return this.renderPoints;
    }

    getTriangles() {

        return this.triangles;
    }

    hasGeometry() {

        return this.points.length > 0;
    }

    reset() {

        this.points = [];
        this.renderPoints = [];
        this.mouthLevel = 0;
    }
}
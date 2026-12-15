/**
 * Calculates facial framing parameters
 * from FaceMesh landmarks.
 */
class FaceFraming {

    constructor(canvasWidth, canvasHeight) {

        this.width = canvasWidth;
        this.height = canvasHeight;

        this.targetFaceHeight = canvasHeight * 0.65;

        this.faceScale = 1.2;

        this.smoothing = 0.15;
        this.deadZone = 2.5;

        this.smoothedCenterX = null;
        this.smoothedCenterY = null;
    }

    /**
     * Calculates the bounding box of the face.
     */
    getFaceBounds(keypoints) {

        if (!keypoints?.length) {
            return null;
        }

        let minX = Infinity;
        let minY = Infinity;

        let maxX = -Infinity;
        let maxY = -Infinity;

        for (const point of keypoints) {

            minX = Math.min(minX, point.x);
            minY = Math.min(minY, point.y);

            maxX = Math.max(maxX, point.x);
            maxY = Math.max(maxY, point.y);
        }

        return {
            minX,
            minY,
            maxX,
            maxY,

            width: maxX - minX,
            height: maxY - minY,

            centerX: (minX + maxX) / 2,
            centerY: (minY + maxY) / 2
        };
    }


    /**
     * Calculates the face-centered transformation
     * while preserving natural changes in face size.
     */
    /**
     * Returns smoothed face framing parameters
     * while preserving natural changes in face size.
     */
    getTransform(keypoints) {

        const bounds = this.getFaceBounds(keypoints);

        if (bounds && bounds.height > 0) {

            this.smoothCenter(
                bounds.centerX,
                bounds.centerY
            );
        }

        return {
            centerX: this.smoothedCenterX ?? this.width / 2,
            centerY: this.smoothedCenterY ?? this.height / 2,
            scale: this.faceScale
        };
    }

    /**
     * Reduces facial tracking jitter using
     * a dead zone and linear interpolation.
     */
    smoothCenter(x, y) {

        // Initialize the center on the first detection.
        if (this.smoothedCenterX === null ||
            this.smoothedCenterY === null) {

            this.smoothedCenterX = x;
            this.smoothedCenterY = y;

            return;
        }

        const dx = x - this.smoothedCenterX;
        const dy = y - this.smoothedCenterY;

        const distance = Math.hypot(dx, dy);

        // Ignore minor tracking fluctuations.
        if (distance < this.deadZone) {
            return;
        }

        // Smooth significant movements.
        this.smoothedCenterX += dx * this.smoothing;
        this.smoothedCenterY += dy * this.smoothing;
    }
}
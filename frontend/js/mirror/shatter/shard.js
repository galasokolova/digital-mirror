/**
 * Represents an individual glass shard.
 */
class Shard {

    constructor(vertices, impactX, impactY, distortion, canvasWidth) {

        this.vertices = vertices;
        this.distortion = distortion;

        this.cx = (
            vertices[0].x +
            vertices[1].x +
            vertices[2].x
        ) / 3;

        this.cy = (
            vertices[0].y +
            vertices[1].y +
            vertices[2].y
        ) / 3;

        this.distToImpact = ShatterMath.distance(
            this.cx,
            this.cy,
            impactX,
            impactY
        );

        this.area = this.calculateArea();

        this.polyVerts = [];
        this.edges = [];
        this.chips = [];

        this.posX = 0;
        this.posY = 0;

        this.vx = 0;
        this.vy = 0;

        this.angle = 0;
        this.vRot = 0;

        this.gravity = 0;
        this.delay = 0;

        this.createGeometry();

        this.createReflectionOffset(
            impactX,
            impactY,
            canvasWidth
        );

        this.shade = ShatterMath.random([
            { rgb: "190, 225, 245", alpha: 0.18 },
            { rgb: "10, 18, 30", alpha: 0.32 },
            { rgb: "255, 255, 255", alpha: 0.06 },
            { rgb: "0, 0, 0", alpha: 0.42 },
            { rgb: "120, 150, 170", alpha: 0.12 }
        ]);
    }

    calculateArea() {

        const [a, b, c] = this.vertices;

        return Math.abs(
            (
                a.x * (b.y - c.y) +
                b.x * (c.y - a.y) +
                c.x * (a.y - b.y)
            ) / 2
        );
    }

    createGeometry() {

        for (let i = 0; i < 3; i++) {

            const p1 = this.vertices[i];

            const p2 = this.vertices[(i + 1) % 3];

            this.createEdge(p1, p2);
        }
    }

    createEdge(p1, p2) {

        const edgeLen = ShatterMath.distance(
            p1.x,
            p1.y,
            p2.x,
            p2.y
        );

        if (edgeLen < 0.001) return;

        const edgeAngle = Math.atan2(
            p2.y - p1.y,
            p2.x - p1.x
        );

        // Calculate the inward-facing normal.
        let nx = -(p2.y - p1.y) / edgeLen;
        let ny = (p2.x - p1.x) / edgeLen;

        if (
            nx * (this.cx - p1.x) +
            ny * (this.cy - p1.y) < 0
        ) {
            nx = -nx;
            ny = -ny;
        }

        const subSteps = ShatterMath.clamp(
            Math.floor(edgeLen / 28),
            1,
            4
        );

        const edgePts = [p1];

        // Generate irregular edge subdivisions.
        for (let step = 1; step < subSteps; step++) {

            const t = step / subSteps;

            const jag =
                ShatterMath.random(-1.8, 1.8) * this.distortion;

            edgePts.push({
                x: ShatterMath.lerp(p1.x, p2.x, t) + nx * jag,
                y: ShatterMath.lerp(p1.y, p2.y, t) + ny * jag
            });
        }

        this.polyVerts.push(...edgePts);

        edgePts.push(p2);

        const palette = ShatterMath.random([

            {
                color: "220, 240, 255",
                width: ShatterMath.random(0.8, 1.6),
                alpha: ShatterMath.random(0.45, 0.85)
            },

            {
                color: "140, 175, 195",
                width: ShatterMath.random(0.5, 1.1),
                alpha: ShatterMath.random(0.3, 0.6)
            },

            {
                color: "15, 25, 30",
                width: ShatterMath.random(0.7, 1.8),
                alpha: ShatterMath.random(0.55, 0.9)
            },

            {
                color: "255, 255, 255",
                width: ShatterMath.random(0.3, 0.7),
                alpha: ShatterMath.random(0.2, 0.45)
            }
        ]);

        this.edges.push({

            pts: edgePts,

            color: palette.color,

            width:
                palette.width *
                ShatterMath.lerp(0.5, 1, this.distortion),

            alpha: palette.alpha
        });

        this.createChips(
            p1,
            p2,
            nx,
            ny,
            edgeLen,
            edgeAngle
        );
    }

    createChips(p1, p2, nx, ny, edgeLen, edgeAngle) {

        const baseChipCount = Math.min(
            100,
            Math.floor(edgeLen / ShatterMath.random(1, 10))
        );

        const chipCount = Math.floor(
            baseChipCount *
            Math.pow(this.distortion, 2)
        );

        for (let i = 0; i < chipCount; i++) {

            const t = ShatterMath.random(0.1, 0.6);
            const inset = ShatterMath.random(0.6, 2.4);

            this.chips.push({

                x: ShatterMath.lerp(p1.x, p2.x, t) + nx * inset,

                y: ShatterMath.lerp(p1.y, p2.y, t) + ny * inset,

                rx: ShatterMath.random(2.0, 4.8),

                ry: ShatterMath.random(0.8, 2.0),

                angle:
                    edgeAngle +
                    ShatterMath.random(-0.25, 0.25),

                isDark: ShatterMath.random() < 0.45,

                alpha: ShatterMath.random(0.2, 0.85)
            });
        }
    }

    createReflectionOffset(impactX, impactY, canvasWidth) {

        const angleFromCenter = Math.atan2(
            this.cy - impactY,
            this.cx - impactX
        );

        const shift = ShatterMath.map(
            this.distToImpact,
            0,
            canvasWidth * 0.7,
            28,
            8,
            true
        ) * ShatterMath.random(0.5, 1.4) * this.distortion;

        this.targetOffsetX =
            Math.cos(angleFromCenter) * shift +
            ShatterMath.random(-14, 14) * this.distortion;

        this.targetOffsetY =
            Math.sin(angleFromCenter) * shift +
            ShatterMath.random(-14, 14) * this.distortion;
    }

    startFalling(isSmallCenter) {

        this.posX = 0;
        this.posY = 0;
        this.angle = 0;

        if (isSmallCenter) {

            this.vx = ShatterMath.random(-2.8, 2.8);
            this.vy = ShatterMath.random(-3.5, -0.5);

            this.gravity = ShatterMath.random(0.45, 0.6);

            this.vRot = ShatterMath.random(-0.07, 0.07);

            this.delay = ShatterMath.random(0, 3);

        } else {

            this.vx = ShatterMath.random(-1.2, 1.2);
            this.vy = ShatterMath.random(0.5, 1.8);

            this.gravity = 2;

            this.vRot = ShatterMath.random(-0.025, 0.025);

            this.delay = 5;
        }
    }

    update(dt = 1) {

        if (this.delay > 0) {

            this.delay -= dt;

            return;
        }

        this.vy += this.gravity * dt;

        this.posX += this.vx * dt;
        this.posY += this.vy * dt;

        this.angle += this.vRot * dt;
    }

    isOutside(canvasHeight) {

        return this.cy + this.posY >
            canvasHeight + 250;
    }

    isVisible(canvasWidth, canvasHeight) {

        return (
            this.cx >= 0 &&
            this.cx <= canvasWidth &&
            this.cy >= 0 &&
            this.cy <= canvasHeight
        );
    }
}

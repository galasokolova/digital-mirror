/**
 * Generates glass shards and selects falling fragments.
 */
class ShardGenerator {

    constructor(canvasWidth, canvasHeight) {

        this.width = canvasWidth;
        this.height = canvasHeight;

        this.maxShatterPoints = 55;
        this.maxEdgePoints = 10;

        this.padding = 60;
    }

    generate(impactX, impactY, distortion) {

        if (distortion <= 0) {

            return {
                shards: [],
                fallingShards: []
            };
        }

        const pointCount = Math.max(
            1,
            Math.round(this.maxShatterPoints * distortion)
        );

        const points = this.generatePoints(
            impactX,
            impactY,
            pointCount,
            distortion
        );

        const triangles = Delaunay.triangulate(points);

        const allShards = [];

        for (const triangle of triangles) {

            const vertices = triangle.map(point => ({
                x: point[0],
                y: point[1]
            }));

            const shard = new Shard(
                vertices,
                impactX,
                impactY,
                distortion,
                this.width
            );

            if (shard.area > 0.001) {
                allShards.push(shard);
            }
        }

        return this.selectFallingShards(
            allShards,
            distortion
        );
    }

    generatePoints(cx, cy, pointCount, distortion) {

        const points = [[cx, cy]];

        const pad = this.padding;

        points.push(
            [-pad, -pad],
            [this.width + pad, -pad],
            [this.width + pad, this.height + pad],
            [-pad, this.height + pad]
        );

        const edgePointCount = Math.round(
            this.maxEdgePoints * distortion
        );

        // Generate boundary points.
        for (let i = 0; i < edgePointCount; i++) {

            const edge = Math.floor(ShatterMath.random(4));

            switch (edge) {

                case 0:
                    points.push([
                        ShatterMath.random(-pad, this.width + pad),
                        -pad
                    ]);
                    break;

                case 1:
                    points.push([
                        this.width + pad,
                        ShatterMath.random(-pad, this.height + pad)
                    ]);
                    break;

                case 2:
                    points.push([
                        ShatterMath.random(-pad, this.width + pad),
                        this.height + pad
                    ]);
                    break;

                case 3:
                    points.push([
                        -pad,
                        ShatterMath.random(-pad, this.height + pad)
                    ]);
                    break;
            }
        }

        const maxDist = Math.hypot(
            this.width,
            this.height
        );

        // Generate fracture points around the impact.
        for (let i = 0; i < pointCount; i++) {

            const angle = ShatterMath.random(Math.PI * 2);

            const radius =
                Math.pow(ShatterMath.random(), 2.2) *
                maxDist *
                0.85;

            const px = cx + Math.cos(angle) * radius;
            const py = cy + Math.sin(angle) * radius;

            points.push([px, py]);
        }

        return points;
    }

    selectFallingShards(allShards, distortion) {

        const smallCount =
            distortion >= 0.95 ? 2 :
                distortion >= 0.65 ? 1 :
                    0;

        const largeCount =
            distortion >= 0.4 ? 1 : 0;

        const centerCandidates = allShards

            .filter(shard =>

                shard.distToImpact < 110 &&

                shard.area < 3500 &&

                shard.area > 150 &&

                shard.isVisible(
                    this.width,
                    this.height
                )
            )

            .sort((a, b) =>
                a.distToImpact - b.distToImpact
            );

        const smallShards = centerCandidates.slice(
            0,
            smallCount
        );

        let topCandidates = allShards

            .filter(shard =>

                !smallShards.includes(shard) &&

                shard.cy < this.height * 0.42 &&

                shard.cy > 10 &&

                shard.area > 3500 &&

                shard.isVisible(
                    this.width,
                    this.height
                )
            )

            .sort((a, b) => b.area - a.area);

        // Fall back to other visible upper shards.
        if (topCandidates.length === 0) {

            topCandidates = allShards

                .filter(shard =>

                    !smallShards.includes(shard) &&

                    shard.cy < this.height * 0.5 &&

                    shard.isVisible(
                        this.width,
                        this.height
                    )
                )

                .sort((a, b) => b.area - a.area);
        }

        const largeShards = topCandidates.slice(
            0,
            largeCount
        );

        const chosenToFall = new Set([
            ...smallShards,
            ...largeShards
        ]);

        const shards = [];
        const fallingShards = [];

        for (const shard of allShards) {

            if (chosenToFall.has(shard)) {

                shard.startFalling(
                    smallShards.includes(shard)
                );

                fallingShards.push(shard);

            } else {

                shards.push(shard);
            }
        }

        return {
            shards,
            fallingShards
        };
    }
}
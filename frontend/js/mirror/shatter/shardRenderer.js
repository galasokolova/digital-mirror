/**
 * Renders static and falling glass shards.
 */
class ShardRenderer {

    constructor(canvasWidth, canvasHeight, context) {

        this.width = canvasWidth;
        this.height = canvasHeight;

        this.context = context;

        // Create an independent offscreen canvas.
        this.glassLayer = document.createElement("canvas");

        this.glassLayer.width = canvasWidth;
        this.glassLayer.height = canvasHeight;

        this.glassContext = this.glassLayer.getContext("2d");
    }

    createPolygonPath(ctx, vertices, offsetX = 0, offsetY = 0) {

        if (!vertices.length) return;

        ctx.beginPath();

        ctx.moveTo(
            vertices[0].x + offsetX,
            vertices[0].y + offsetY
        );

        for (let i = 1; i < vertices.length; i++) {

            ctx.lineTo(
                vertices[i].x + offsetX,
                vertices[i].y + offsetY
            );
        }

        ctx.closePath();
    }

    drawEdgesAndChips(
        ctx,
        shard,
        alphaMult,
        offsetX = 0,
        offsetY = 0
    ) {

        // Render glass edges.
        for (const edge of shard.edges) {

            ctx.strokeStyle =
                `rgba(${edge.color}, ${edge.alpha * alphaMult})`;

            ctx.lineWidth = edge.width;

            ctx.beginPath();

            ctx.moveTo(
                edge.pts[0].x + offsetX,
                edge.pts[0].y + offsetY
            );

            for (let i = 1; i < edge.pts.length; i++) {

                ctx.lineTo(
                    edge.pts[i].x + offsetX,
                    edge.pts[i].y + offsetY
                );
            }

            ctx.stroke();
        }

        // Render microchips.
        for (const chip of shard.chips) {

            ctx.save();

            ctx.translate(
                chip.x + offsetX,
                chip.y + offsetY
            );

            ctx.rotate(chip.angle);

            ctx.beginPath();

            ctx.ellipse(
                0,
                0,
                chip.rx,
                chip.ry,
                0,
                0,
                Math.PI * 2
            );

            if (chip.isDark) {

                ctx.fillStyle =
                    `rgba(5, 10, 14, ${chip.alpha * alphaMult})`;

                ctx.fill();

                ctx.strokeStyle =
                    `rgba(210, 235, 250, ${chip.alpha * 0.5 * alphaMult})`;

                ctx.lineWidth = 0.5;

                ctx.stroke();

            } else {

                ctx.fillStyle =
                    `rgba(225, 242, 255, ${chip.alpha * 0.65 * alphaMult})`;

                ctx.fill();
            }

            ctx.restore();
        }
    }

    cacheGlassDetails(shards, distortion) {

        this.clear();

        const ctx = this.glassContext;

        for (const shard of shards) {

            this.drawEdgesAndChips(
                ctx,
                shard,
                distortion
            );
        }
    }

    renderStaticShards(
        reflection,
        shards,
        progress,
        distortion
    ) {

        const ctx = this.context;

        for (const shard of shards) {

            const offsetX =
                shard.targetOffsetX * progress;

            const offsetY =
                shard.targetOffsetY * progress;

            ctx.save();

            this.createPolygonPath(
                ctx,
                shard.polyVerts
            );

            ctx.clip();

            // Draw the live mirrored reflection.
            ctx.drawImage(
                reflection,
                offsetX,
                offsetY,
                this.width,
                this.height
            );

            const shadeAlpha =
                shard.shade.alpha *
                distortion *
                progress;

            ctx.fillStyle =
                `rgba(${shard.shade.rgb}, ${shadeAlpha})`;

            this.createPolygonPath(
                ctx,
                shard.polyVerts
            );

            ctx.fill();

            ctx.restore();
        }

        // Overlay cached glass details.
        ctx.save();

        ctx.globalAlpha = progress;

        ctx.drawImage(
            this.glassLayer,
            0,
            0,
            this.width,
            this.height
        );

        ctx.restore();
    }

    renderFallingShard(reflection, shard, distortion) {

        const ctx = this.context;

        ctx.save();

        ctx.translate(
            shard.cx + shard.posX,
            shard.cy + shard.posY
        );

        ctx.rotate(shard.angle);

        // Render the shadow beneath the shard.
        ctx.shadowColor = "rgba(0, 0, 0, 0.85)";
        ctx.shadowBlur = 18;

        ctx.shadowOffsetX = 8;
        ctx.shadowOffsetY = 14;

        this.createPolygonPath(
            ctx,
            shard.polyVerts,
            -shard.cx,
            -shard.cy
        );

        ctx.fillStyle = "rgba(20, 25, 30, 1)";
        ctx.fill();

        ctx.shadowColor = "transparent";
        ctx.shadowBlur = 0;
        ctx.shadowOffsetX = 0;
        ctx.shadowOffsetY = 0;

        ctx.clip();

        // Render the reflection inside the moving shard.
        ctx.drawImage(
            reflection,
            -shard.cx + shard.targetOffsetX,
            -shard.cy + shard.targetOffsetY,
            this.width,
            this.height
        );

        ctx.fillStyle =
            `rgba(210, 235, 255, ${0.22 * distortion})`;

        this.createPolygonPath(
            ctx,
            shard.polyVerts,
            -shard.cx,
            -shard.cy
        );

        ctx.fill();

        ctx.restore();

        // Render moving glass edges.
        ctx.save();

        ctx.translate(
            shard.cx + shard.posX,
            shard.cy + shard.posY
        );

        ctx.rotate(shard.angle);

        this.drawEdgesAndChips(
            ctx,
            shard,
            distortion,
            -shard.cx,
            -shard.cy
        );

        ctx.restore();
    }

    clear() {

        this.glassContext.clearRect(
            0,
            0,
            this.width,
            this.height
        );
    }
}

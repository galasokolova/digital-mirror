/**
 * Controls the shattered mirror distortion effect.
 */
class ShatteredMirror {

    constructor(
        canvasWidth,
        canvasHeight,
        context
    ) {

        this.width = canvasWidth;
        this.height = canvasHeight;
        this.context = context;

        this.generator = new ShardGenerator(
            canvasWidth,
            canvasHeight
        );

        this.renderer = new ShardRenderer(
            canvasWidth,
            canvasHeight,
            this.context
        );

        this.shards = [];
        this.fallingShards = [];

        this.distortion = 0;

        this.isBroken = false;

        this.shatterProgress = 0;
        this.flashAlpha = 0;

        this.maxFlashAlpha = 180;
    }

    setDistortion(
        value,
        impactX = this.width / 2,
        impactY = this.height / 2
    ) {

        if (value == null) return;

        const intensity = Number(value);

        if (!Number.isFinite(intensity)) return;

        this.reset();

        this.distortion = ShatterMath.clamp(
            intensity,
            0,
            1
        );

        if (this.distortion === 0) return;

        this.triggerShatter(
            impactX,
            impactY
        );
    }

    triggerShatter(impactX, impactY) {

        if (this.isBroken) return;

        this.isBroken = true;

        this.shatterProgress = 0.15;

        this.flashAlpha =
            this.maxFlashAlpha *
            this.distortion;

        const result = this.generator.generate(
            impactX,
            impactY,
            this.distortion
        );

        this.shards = result.shards;

        this.fallingShards = result.fallingShards;

        this.renderer.cacheGlassDetails(
            this.shards,
            this.distortion
        );

        console.log("[ShatteredMirror]", {

            distortion: this.distortion,

            staticShards: this.shards.length,

            fallingShards: this.fallingShards.length
        });
    }

    render(reflection, deltaTimeMs) {

        if (!reflection) return;

        if (!this.isBroken) {

            this.context.drawImage(
                reflection,
                0,
                0,
                this.width,
                this.height
            );

            return;
        }

        // Normalize animation speed to 60 FPS.
        const dt = ShatterMath.clamp(
            deltaTimeMs / (1000 / 60),
            0,
            3
        );

        const progressSpeed =
            1 - Math.pow(1 - 0.45, dt);

        this.shatterProgress = ShatterMath.lerp(
            this.shatterProgress,
            1,
            progressSpeed
        );

        this.renderer.renderStaticShards(
            reflection,
            this.shards,
            this.shatterProgress,
            this.distortion
        );

        this.updateFallingShards(
            reflection,
            dt
        );

        this.renderFlash(dt);
    }

    updateFallingShards(reflection, dt) {

        for (
            let i = this.fallingShards.length - 1;
            i >= 0;
            i--
        ) {

            const shard = this.fallingShards[i];

            shard.update(dt);

            if (shard.isOutside(this.height)) {

                this.fallingShards.splice(i, 1);

                continue;
            }

            this.renderer.renderFallingShard(
                reflection,
                shard,
                this.distortion
            );
        }
    }

    renderFlash(dt) {

        if (this.flashAlpha <= 0) return;

        const ctx = this.context;

        ctx.save();

        ctx.fillStyle =
            `rgba(255, 255, 255, ${this.flashAlpha / 255})`;

        ctx.fillRect(
            0,
            0,
            this.width,
            this.height
        );

        ctx.restore();

        this.flashAlpha = Math.max(
            0,
            this.flashAlpha - 35 * dt
        );
    }

    reset() {

        this.isBroken = false;

        this.distortion = 0;

        this.shatterProgress = 0;
        this.flashAlpha = 0;

        this.shards = [];
        this.fallingShards = [];

        this.renderer.clear();
    }

    getDistortion() {

        return this.distortion;
    }

    getIsBroken() {

        return this.isBroken;
    }
}
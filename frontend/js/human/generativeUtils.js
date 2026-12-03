/**
 * Creates a decorative vignette around the mirror.
 */
function createVignetteLayer(w, h, depth = 60) {

    const layer = createGraphics(w, h);

    layer.pixelDensity(1);

    layer.clear();

    layer.noFill();

    for (let r = 0; r < depth; r += 5) {

        layer.stroke(
            0,
            map(r, 0, depth, 220, 0)
        );

        layer.strokeWeight(6);

        layer.rect(
            r,
            r,
            w - r * 2,
            h - r * 2
        );
    }

    return layer;
}
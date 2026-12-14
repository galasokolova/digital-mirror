/**
 * Creates a smooth elliptical vignette.
 *
 * The vignette blends the reflection into
 * the dark installation background.
 */
function createVignetteLayer(w, h) {

    const layer = createGraphics(w, h);

    layer.pixelDensity(1);
    layer.clear();

    const ctx = layer.drawingContext;

    ctx.save();

    // Position the gradient at the canvas center.
    ctx.translate(w / 2, h / 2);

    // Create an elliptical gradient.
    ctx.scale(w / 2, h / 2);

    const gradient = ctx.createRadialGradient(
        0, 0, 0,
        0, 0, 1
    );

    gradient.addColorStop(
        0.0, "rgba(8, 11, 16, 0)"
    );

    gradient.addColorStop(
        0.45, "rgba(8, 11, 16, 0)"
    );

    gradient.addColorStop(
        0.65, "rgba(8, 11, 16, 0.25)"
    );

    gradient.addColorStop(
        0.85, "rgba(8, 11, 16, 0.85)"
    );

    gradient.addColorStop(
        1.0, "rgba(8, 11, 16, 1)"
    );

    ctx.fillStyle = gradient;

    ctx.fillRect(-1, -1, 2, 2);

    ctx.restore();

    return layer;
}

/**
 * Creates a smooth edge feathering layer
 * for the webcam image.
 */
function createEdgeFeatherLayer(w, h, depth = 80) {

    const layer = createGraphics(w, h);

    layer.pixelDensity(1);
    layer.clear();

    const ctx = layer.drawingContext;

    const opaque = "rgba(8, 11, 16, 1)";
    const transparent = "rgba(8, 11, 16, 0)";

    // Left edge.
    let gradient = ctx.createLinearGradient(
        0, 0, depth, 0
    );

    gradient.addColorStop(0, opaque);
    gradient.addColorStop(1, transparent);

    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, depth, h);

    // Right edge.
    gradient = ctx.createLinearGradient(
        w, 0, w - depth, 0
    );

    gradient.addColorStop(0, opaque);
    gradient.addColorStop(1, transparent);

    ctx.fillStyle = gradient;
    ctx.fillRect(w - depth, 0, depth, h);

    // Top edge.
    gradient = ctx.createLinearGradient(
        0, 0, 0, depth
    );

    gradient.addColorStop(0, opaque);
    gradient.addColorStop(1, transparent);

    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, w, depth);

    // Bottom edge.
    gradient = ctx.createLinearGradient(
        0, h, 0, h - depth
    );

    gradient.addColorStop(0, opaque);
    gradient.addColorStop(1, transparent);

    ctx.fillStyle = gradient;
    ctx.fillRect(0, h - depth, w, depth);

    return layer;
}
/**
 * Human Mirror
 *
 * Displays the shared webcam reflection and applies
 * the shattered mirror distortion after confirmation.
 *
 * Distortion = |Truth - Evaluation|
 */

let reflectionBuffer;
let vignetteLayer;
let shatteredMirror;
let faceFraming;
let edgeFeatherLayer;

let pendingHumanDistortion = null;

// ==========================================
// PRELOAD
// ==========================================

function preload() {

  window.faceTracker.preload();
}

// ==========================================
// SETUP
// ==========================================

function setup() {

  const canvas = createCanvas(640, 480);

  canvas.parent("human-canvas-container");

  pixelDensity(1);

  frameRate(30);

  // Create a buffer for the mirrored camera image.
  reflectionBuffer = createGraphics(
      width,
      height
  );

  // Initialize automatic face framing.
  faceFraming = new FaceFraming(width, height);

  reflectionBuffer.pixelDensity(1);

  // Create the decorative vignette.
  vignetteLayer = createVignetteLayer(
      width,
      height
  );

  // Create the webcam edge feathering layer.
  edgeFeatherLayer = createEdgeFeatherLayer(
      width,
      height,
      80
  );

  // Initialize the distortion effect.
  shatteredMirror = new ShatteredMirror(
    width,
    height,
    drawingContext
  );

  // Initialize the shared webcam and FaceMesh.
  window.faceTracker.initialize(
      window,
      width,
      height
  );

  // Apply a distortion requested before setup completed.
  if (pendingHumanDistortion !== null) {

    shatteredMirror.setDistortion(
        pendingHumanDistortion
    );

    pendingHumanDistortion = null;
  }
}

// ==========================================
// DRAW
// ==========================================

function draw() {

  // Skip rendering when the human mirror is hidden.
  const mode = window.mirrorController?.getMode();

  if (
      mode &&
      mode !== "human" &&
      mode !== "dual"
  ) return;

  if (document.body.classList.contains("evidence-mode")) {
    return;
  }

  background(8, 11, 16);

  const video = window.faceTracker.getVideo();

  if (!video?.elt || video.elt.readyState < 2) {
    return;
  }

  updateReflection(video);

  // Render either the intact or shattered reflection.
  shatteredMirror.render(
      reflectionBuffer.canvas,
      deltaTime
  );

  // Render the vignette above the reflection.
  if (vignetteLayer) {

    image(
        vignetteLayer,
        0,
        0
    );
  }
}

// ==========================================
// REFLECTION BUFFER
// ==========================================

function updateReflection(video) {

  reflectionBuffer.background(8, 11, 16);

  const keypoints = window.faceTracker.getKeypoints();

  const transform = faceFraming.getTransform(keypoints);

  reflectionBuffer.push();

  // Move the origin to the center of the canvas.
  reflectionBuffer.translate(
      width / 2,
      height / 2
  );

  // Apply horizontal mirroring and uniform scaling.
  reflectionBuffer.scale(
      -transform.scale,
      transform.scale
  );

  // Align the face center with the canvas center.
  reflectionBuffer.translate(
      -transform.centerX,
      -transform.centerY
  );

  reflectionBuffer.image(
      video,
      0,
      0,
      width,
      height
  );

  // Blend the webcam edges into the background.
  reflectionBuffer.image(
      edgeFeatherLayer,
      0,
      0,
      width,
      height
  );

  reflectionBuffer.pop();
}

// ==========================================
// DISTORTION CONTROL
// ==========================================

/**
 * Activates distortion after CONFIRM.
 */
window.setHumanDistortion = function(value) {

  if (value == null) return;

  const intensity = Number(value);

  if (!Number.isFinite(intensity)) return;

  if (!shatteredMirror) {

    pendingHumanDistortion = intensity;

    return;
  }

  shatteredMirror.setDistortion(
      intensity
  );
};

/**
 * Restores the mirror for the next round.
 */
window.resetHumanMirror = function() {

  pendingHumanDistortion = null;

  shatteredMirror?.reset();
};
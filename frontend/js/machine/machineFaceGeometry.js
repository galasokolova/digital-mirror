// Shared face dimensions and mesh resolution.
const MACHINE_FACE_CONFIG = Object.freeze({
    ROWS: 28, COLS: 34, FACE_W: 145, FACE_H: 205, FACE_D: 75
});

// Gaussian profile used for facial features and mouth deformation.
function machineFaceGauss(p, x, center, spread) {
    const d = (x - center) / spread;
    return p.exp(-d * d);
}

// Generate the static facial mesh.
function createMachineFace(p) {
    const { ROWS, COLS, FACE_W, FACE_H, FACE_D } = MACHINE_FACE_CONFIG;
        const faceMesh = [];

        for (let i = 0; i <= ROWS; i++) {
            let row = [];

            let v = p.map(i, 0, ROWS, -1, 1);

            for (let j = 0; j <= COLS; j++) {
                let u = p.map(j, 0, COLS, -1, 1);

                // Human face outline
                let outline = p.sqrt(p.max(0, 1 - v * v));

                // Narrower jaw
                let jaw = p.map(
                    p.constrain(v, 0, 1),
                    0, 1,
                    1, 0.72
                );

                let x = u * FACE_W * outline * jaw;
                let y = v * FACE_H;

                // Base curved surface
                let z = FACE_D * p.sqrt(p.max(0, 1 - u * u));

                // Forehead
                z += 12 * machineFaceGauss(p, v, -0.65, 0.3);

                // Nose bridge and tip
                z += 30 *
                    machineFaceGauss(p, u, 0, 0.14) *
                    machineFaceGauss(p, v, 0.02, 0.34);

                z += 25 *
                    machineFaceGauss(p, u, 0, 0.18) *
                    machineFaceGauss(p, v, 0.25, 0.13);

                // Eye sockets
                z -= 22 *
                    machineFaceGauss(p, p.abs(u), 0.43, 0.18) *
                    machineFaceGauss(p, v, -0.25, 0.11);

                // Brow ridges
                z += 9 *
                    machineFaceGauss(p, p.abs(u), 0.43, 0.23) *
                    machineFaceGauss(p, v, -0.39, 0.07);

                // Cheekbones
                z += 13 *
                    machineFaceGauss(p, p.abs(u), 0.52, 0.22) *
                    machineFaceGauss(p, v, 0.08, 0.20);

                // Mouth indentation
                z -= 13 *
                    machineFaceGauss(p, u, 0, 0.37) *
                    machineFaceGauss(p, v, 0.52, 0.09);

                // Lips
                z += 7 *
                    machineFaceGauss(p, u, 0, 0.30) *
                    machineFaceGauss(p, v, 0.46, 0.04);

                z += 8 *
                    machineFaceGauss(p, u, 0, 0.30) *
                    machineFaceGauss(p, v, 0.59, 0.05);

                // Chin
                z += 18 *
                    machineFaceGauss(p, u, 0, 0.38) *
                    machineFaceGauss(p, v, 0.79, 0.15);

                row.push({
                    x, y, z, u, v,
                    phase: p.random(p.TWO_PI)
                });
            }

            faceMesh.push(row);
        }
    
    return faceMesh;
}

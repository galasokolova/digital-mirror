// Render the animated mesh and eyes without owning speech state.
function drawMachineFace(p, faceMesh, mouthLevel, time) {
    const { ROWS, COLS } = MACHINE_FACE_CONFIG;
        let points = [];

        // Calculate animated geometry once
        for (let i = 0; i <= ROWS; i++) {
            let row = [];

            for (let j = 0; j <= COLS; j++) {
                let vertex = faceMesh[i][j];

                let x = vertex.x;
                let y = vertex.y;
                let z = vertex.z;

                z += 0.7 * p.sin(time + vertex.phase);

                // Mouth deformation
                let mouth =
                    machineFaceGauss(p, vertex.u, 0, 0.25) *
                    machineFaceGauss(p, vertex.v, 0.53, 0.13);

                let lipDirection = vertex.v > 0.53 ? 1 : -1;

                y += mouthLevel * mouth * lipDirection;

                z -= mouthLevel * mouth * 0.25;

                row.push({
                    x, y, z,
                    phase: vertex.phase
                });
            }

            points.push(row);
        }

        // Mesh lines
        p.noFill();
        p.stroke(70, 150, 190, 95);
        p.strokeWeight(0.6);

        p.beginShape(p.LINES);

        for (let i = 0; i <= ROWS; i++) {
            for (let j = 0; j <= COLS; j++) {
                let vertex = points[i][j];

                if (j < COLS) {
                    let r = points[i][j + 1];

                    p.vertex(vertex.x, vertex.y, vertex.z);
                    p.vertex(r.x, r.y, r.z);
                }

                if (i < ROWS) {
                    let below = points[i + 1][j];

                    p.vertex(vertex.x, vertex.y, vertex.z);
                    p.vertex(below.x, below.y, below.z);
                }
            }
        }

        p.endShape();

        // Points
        p.stroke(175, 225, 245, 190);
        p.strokeWeight(2);

        p.beginShape(p.POINTS);

        for (let i = 0; i <= ROWS; i++) {
            for (let j = 0; j <= COLS; j++) {
                let vertex = points[i][j];

                p.vertex(vertex.x, vertex.y, vertex.z);
            }
        }

        p.endShape();

        drawMachineEyes(p, time);
    
}

// Render the eyes and their subtle movement.
function drawMachineEyes(p, time) {
        const eyeY = -15;
        const eyeZ = 80;
        const eyeSpacing = 60;

        for (const side of [-1, 1]) {
            p.push();

            p.translate(side * eyeSpacing, eyeY, eyeZ);

            // Subtle eye movement
            const lookX = p.sin(time * 0.7) * 2;
            const lookY = p.cos(time * 0.5) * 1.5;

            // Outer eye shape
            p.noFill();
            p.stroke(80, 175, 215, 170);
            p.strokeWeight(1.3);

            p.beginShape();
            for (let a = 0; a <= p.TWO_PI + 0.01; a += 0.12) {
                const x = 40 * p.cos(a);
                const y = 28 * p.sin(a);
                p.vertex(x, y, 0);
            }
            p.endShape(p.CLOSE);

            // Iris rings
            p.push();
            p.translate(lookX, lookY, 3);

            p.noFill();

            for (let radius of [18, 10]) {
                p.stroke(110, 215, 245, 180);
                p.strokeWeight(1);

                p.beginShape();
                for (let a = 0; a <= p.TWO_PI + 0.01; a += 0.2) {
                    p.vertex(
                        radius * p.cos(a),
                        radius * p.sin(a),
                        0
                    );
                }
                p.endShape(p.CLOSE);
            }

            // Dark pupil
            p.noStroke();
            p.fill(5, 15, 25);
            p.ellipse(0, 0, 7, 7);

            // Central glowing p.point
            p.stroke(220, 245, 255);
            p.strokeWeight(3);
            p.point(0, 0, 5);

            p.pop();
            p.pop();
        }
    
}

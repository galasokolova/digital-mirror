/**
 * Renders a solid silver machine face.
 */
class MachineFaceRenderer {

    constructor(p) {

        this.p = p;

        this.material = [
            155,
            160,
            165
        ];

        // Landmarks defining the inner mouth boundary.
        this.innerMouth = new Set([
            78, 191, 80, 81, 82,
            13, 312, 311, 310, 415,
            308, 324, 318, 402, 317,
            14, 87, 178, 88, 95
        ]);
    }

    /**
     * Configures matte surface lighting.
     */
    configureLighting() {

        const p = this.p;

        p.ambientLight(85);

        p.directionalLight(
            220, 225, 230,
            -0.5, 0.5, -1
        );

        p.directionalLight(
            80, 90, 110,
            1, -0.3, -0.5
        );

        p.ambientMaterial(
            ...this.material
        );

        p.noStroke();
    }

    /**
     * Renders the triangulated face surface.
     */
    render(points, triangles) {

        if (!points?.length ||
            !triangles?.length) {

            return;
        }

        const p = this.p;

        this.configureLighting();

        p.beginShape(p.TRIANGLES);

        for (const triangle of triangles) {
            // Skip triangles covering the mouth cavity.
            if (triangle.every(index => this.innerMouth.has(index))) {
                continue;
            }

            const a = points[triangle[0]];
            const b = points[triangle[1]];
            const c = points[triangle[2]];

            if (!a || !b || !c) continue;

            const edge1 = p5.Vector.sub(b, a);
            const edge2 = p5.Vector.sub(c, a);

            const surfaceNormal =
                edge1.cross(edge2).normalize();

            if (surfaceNormal.z < 0) {

                surfaceNormal.mult(-1);
            }

            p.normal(
                surfaceNormal.x,
                surfaceNormal.y,
                surfaceNormal.z
            );

            p.vertex(a.x, a.y, a.z);
            p.vertex(b.x, b.y, b.z);
            p.vertex(c.x, c.y, c.z);
        }

        p.endShape();
    }
}
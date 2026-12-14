/**
 * Delaunay triangulation using the Bowyer-Watson algorithm.
 */
class Delaunay {

    static triangulate(points) {

        const superTriangle = [
            [-10000, -10000],
            [10000, -10000],
            [0, 10000]
        ];

        let triangles = [superTriangle];

        for (const point of points) {

            const badTriangles = [];

            for (const triangle of triangles) {

                if (this.inCircumcircle(
                    point,
                    triangle[0],
                    triangle[1],
                    triangle[2]
                )) {
                    badTriangles.push(triangle);
                }
            }

            const polygon = [];

            for (const triangle of badTriangles) {

                const edges = [
                    [triangle[0], triangle[1]],
                    [triangle[1], triangle[2]],
                    [triangle[2], triangle[0]]
                ];

                for (const edge of edges) {

                    let shared = false;

                    for (const other of badTriangles) {

                        if (triangle === other) continue;

                        if (
                            other.includes(edge[0]) &&
                            other.includes(edge[1])
                        ) {
                            shared = true;
                            break;
                        }
                    }

                    if (!shared) {
                        polygon.push(edge);
                    }
                }
            }

            const badSet = new Set(badTriangles);

            triangles = triangles.filter(
                triangle => !badSet.has(triangle)
            );

            for (const edge of polygon) {

                triangles.push([
                    edge[0],
                    edge[1],
                    point
                ]);
            }
        }

        return triangles.filter(
            triangle => !triangle.some(
                vertex => superTriangle.includes(vertex)
            )
        );
    }

    static inCircumcircle(p, a, b, c) {

        const ax = a[0] - p[0];
        const ay = a[1] - p[1];

        const bx = b[0] - p[0];
        const by = b[1] - p[1];

        const cx = c[0] - p[0];
        const cy = c[1] - p[1];

        const det =
            (ax * ax + ay * ay) * (bx * cy - cx * by) -
            (bx * bx + by * by) * (ax * cy - cx * ay) +
            (cx * cx + cy * cy) * (ax * by - bx * ay);

        const orient =
            (b[0] - a[0]) * (c[1] - a[1]) -
            (b[1] - a[1]) * (c[0] - a[0]);

        // Ignore degenerate triangles.
        if (Math.abs(orient) < 0.00000001) {
            return false;
        }

        return orient > 0
            ? det > 0
            : det < 0;
    }
}
/**
 * Renders a square grid of cells mapped onto a 3D torus, reflecting its periodic boundary conditions.
 * The torus geometry is ray-marched once per canvas size; rotating the torus only shifts the UV lookup.
 * @param {HTMLCanvasElement} canvas Square canvas element.
 */
let torusView = function (canvas) {

    /*_______________________________________
    |   General variables
    */

    /**
     * Public methods.
     */
    let publicAPIs = {};

    /**
     * Torus geometry parameters in normalized [-1, 1] canvas coordinates and inclination in radians.
     */
    const ringRadius = 0.64;
    const tubeRadius = 0.32;
    const tilt = 0.85;

    /**
     * User-controlled UV offsets along the major ring and around the tube cross-section.
     */
    let turnAlong = 0;
    let turnAround = 0;

    /**
     * Side length in pixels of the precomputed torus map.
     */
    let size = 0;

    /**
     * Per-pixel UV coordinates (along, around), shading factor (light), alpha (opacity),
     * and compact list of non-transparent pixel indices (opaquePixels).
     */
    let along;
    let around;
    let light;
    let opacity;
    let opaquePixels;

    /**
     * Cached ImageData buffer written on every frame.
     */
    let image;

    /**
     * Precomputes the torus surface intersection, UV coordinates, lighting, and opacity for every pixel.
     */
    function computeShape() {
        size = canvas.width;
        const totalPixels = size * size;

        along = new Float32Array(totalPixels);
        around = new Float32Array(totalPixels);
        light = new Float32Array(totalPixels);
        opacity = new Uint8Array(totalPixels);
        image = new ImageData(size, size);

        const sinTilt = Math.sin(tilt);
        const cosTilt = Math.cos(tilt);
        const pixel = 2 / size;
        const invTwoPi = 1 / (2 * Math.PI);

        // Tight screen-space bounding box of the tilted torus, padded by one pixel for anti-aliasing
        const maxPx = ringRadius + tubeRadius + pixel;
        const maxPy = ringRadius * Math.abs(cosTilt) + tubeRadius + pixel;

        const tempOpaque = new Uint32Array(totalPixels);
        let opaqueCount = 0;

        for (let row = 0; row < size; row++) {
            const py = 1 - (row + 0.5) * pixel;
            if (Math.abs(py) > maxPy) continue;

            const rowOffset = row * size;
            for (let column = 0; column < size; column++) {
                const px = (column + 0.5) * pixel - 1;
                if (Math.abs(px) > maxPx) continue;

                let depth = -1.2;
                let closest = Infinity;
                let x = px;
                let y = 0;
                let z = 0;
                let radialDist = 0;
                let fromRing = 0;
                let distance = 0;

                for (let step = 0; step < 120 && depth < 1.2; step++) {
                    // Transform from screen space to torus space (lying on z = 0)
                    y = py * cosTilt + depth * sinTilt;
                    z = py * sinTilt - depth * cosTilt;

                    radialDist = Math.sqrt(x * x + y * y);
                    fromRing = radialDist - ringRadius;
                    distance = Math.sqrt(fromRing * fromRing + z * z) - tubeRadius;
                    if (distance < closest) closest = distance;
                    if (distance < 0.00002) break;
                    depth += distance;
                }

                // Anti-alias the silhouette within a single pixel
                if (closest > pixel) continue;

                const alpha = Math.round(255 * Math.min(1, 1 - closest / pixel));
                if (alpha <= 0) continue;

                const k = rowOffset + column;
                opacity[k] = alpha;
                along[k] = Math.atan2(y, x) * invTwoPi + 1;
                around[k] = Math.atan2(z, fromRing) * invTwoPi + 1;

                // Headlight shading from the viewer's direction
                const facing = -((fromRing / tubeRadius) * (y / radialDist) * sinTilt - (z / tubeRadius) * cosTilt);
                light[k] = 0.45 + 0.55 * Math.max(0, facing);

                tempOpaque[opaqueCount++] = k;
            }
        }

        opaquePixels = tempOpaque.slice(0, opaqueCount);
    }

    /**
     * Draws the tissue concentrations onto the precomputed torus silhouette.
     * @param {CanvasRenderingContext2D} ctx Canvas 2D rendering context.
     * @param {{ size: Number, x: Float32Array, y: Float32Array }} grid Flat cell concentration buffers.
     */
    publicAPIs.draw = (ctx, grid) => {
        if (size !== canvas.width) computeShape();

        const n = grid.size;
        const xBuf = grid.x;
        const yBuf = grid.y;
        const data = image.data;
        const isDark = document.documentElement.dataset.theme === "dark";

        for (let idx = 0; idx < opaquePixels.length; idx++) {
            const k = opaquePixels[idx];
            const i = Math.floor(((along[k] + turnAlong) % 1) * n);
            const j = Math.floor(((around[k] + turnAround) % 1) * n);
            const cellIndex = i * n + j;

            let diff = xBuf[cellIndex] - yBuf[cellIndex];
            if (diff < 0) diff = 0;
            else if (diff > 1) diff = 1;
            const ink = 1 - diff;

            const tone = isDark
                ? (0.16 + 0.84 * ink) * light[k]
                : (1 - 0.88 * ink) * (0.35 + 0.65 * light[k]);

            const shade = tone * 255;
            const offset = k * 4;
            data[offset] = shade;
            data[offset + 1] = shade;
            data[offset + 2] = shade;
            data[offset + 3] = opacity[k];
        }

        ctx.putImageData(image, 0, 0);
    };

    /**
     * Rotates the torus texture offsets according to pointer movement.
     * @param {Number} dx Horizontal displacement, as a fraction of canvas width.
     * @param {Number} dy Vertical displacement, as a fraction of canvas width.
     */
    publicAPIs.turn = (dx, dy) => {
        turnAlong = (turnAlong + 1 - (dx * 0.5) % 1) % 1;
        turnAround = (turnAround + 1 + (dy * 0.8) % 1) % 1;
    };

    // Returns public methods
    return publicAPIs;
};

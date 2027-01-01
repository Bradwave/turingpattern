/**
 * A square grid of cells seen on a torus, which is what it becomes when its opposite sides touch.
 * The shape is computed once: for every pixel, which point of the grid is there and how much light it gets.
 * To turn the torus it's enough to move the grid along it.
 * @param {*} canvas Canvas, a square.
 */
let torusView = function (canvas) {

    /**
     * Public methods.
     */
    let publicAPIs = {};

    /**
     * Radius of the ring and of its section, with the canvas going from -1 to 1. Inclination, in radians.
     */
    const ringRadius = .64, tubeRadius = .32, tilt = .85;

    /**
     * Turns done by the user, along the ring and around the tube.
     */
    let turnAlong = 0, turnAround = 0;

    /**
     * Size in pixels of the computed shape.
     */
    let size = 0;

    /**
     * For every pixel: position along the ring and around the tube (from 0 to 1), light, opacity (from 0 to 255).
     */
    let along, around, light, opacity;

    let image;

    /**
     * Finds the torus behind every pixel, going forward by the distance from it.
     */
    function computeShape() {
        size = canvas.width;
        [along, around, light, opacity] = [0, 0, 0, 0].map(() => new Float32Array(size * size));
        image = new ImageData(size, size);

        const [sin, cos] = [Math.sin(tilt), Math.cos(tilt)];
        const pixel = 2 / size;

        for (let row = 0; row < size; row++) {
            for (let column = 0; column < size; column++) {
                const px = (column + .5) * pixel - 1, py = 1 - (row + .5) * pixel;

                let depth = -1.2, closest = Infinity, x, y, z, fromRing, distance;
                for (let i = 0; i < 120 && depth < 1.2; i++) {
                    // From the screen to the space of the torus, which lies on the plane z = 0
                    x = px;
                    y = py * cos + depth * sin;
                    z = py * sin - depth * cos;

                    fromRing = Math.hypot(x, y) - ringRadius;
                    distance = Math.hypot(fromRing, z) - tubeRadius;
                    closest = Math.min(closest, distance);
                    if (distance < .00002) break;
                    depth += distance;
                }

                // The border fades within a pixel
                if (closest > pixel) continue;
                const k = row * size + column;
                opacity[k] = 255 * Math.min(1, 1 - closest / pixel);
                along[k] = Math.atan2(y, x) / (2 * Math.PI) + 1;
                around[k] = Math.atan2(z, fromRing) / (2 * Math.PI) + 1;

                // The light comes from the eye: the less a point faces it, the darker it is
                const r = Math.hypot(x, y), t = tubeRadius;
                const facing = -(fromRing / t * y / r * sin - z / t * cos);
                light[k] = .45 + .55 * Math.max(0, facing);
            }
        }
    }

    /**
     * Draws the cells.
     * @param {*} ctx Context of the canvas.
     * @param {*} grid Cells.
     */
    publicAPIs.draw = (ctx, grid) => {
        if (size != canvas.width) computeShape();

        const n = grid.length, { data } = image;
        // On white a dark cell is ink, on black it's light: in the middle there is the grey of the background
        const isDark = document.documentElement.dataset.theme === "dark";

        for (let k = 0; k < along.length; k++) {
            if (opacity[k] == 0) continue;

            const i = Math.floor((along[k] + turnAlong) % 1 * n), j = Math.floor((around[k] + turnAround) % 1 * n);
            const cell = grid[i][j];
            const ink = 1 - constrain(cell.x - cell.y, 0, 1);
            const tone = isDark ? (.16 + .84 * ink) * light[k] : (1 - .88 * ink) * (.35 + .65 * light[k]);

            data[4 * k] = data[4 * k + 1] = data[4 * k + 2] = 255 * tone;
            data[4 * k + 3] = opacity[k];
        }
        ctx.putImageData(image, 0, 0);
    }

    /**
     * Turns the torus.
     * @param {Number} dx Movement to the right, in parts of the canvas.
     * @param {Number} dy Movement down.
     */
    publicAPIs.turn = (dx, dy) => {
        turnAlong = (turnAlong + 1 - dx * .5 % 1) % 1;
        turnAround = (turnAround + 1 + dy * .8 % 1) % 1;
    }

    // Returns public methods
    return publicAPIs;
}

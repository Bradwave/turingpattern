/**
 * Structure of cells.
 */
class cellsStructure {

    /**
     * 
     * @param {Number} numberOfCells Number of cells.
     * @param {Number} deltaTime dt.
     * @param {Number} maxTime Max number of iterations.
     * @param {Number} reps Iterations per time tick.
     * @param {Number} noiseFactor Noise factor.
     * @param {Number} noiseFactor2 Continuos noise factor.
     */
    constructor(numberOfCells, deltaTime, maxTime, reps, noiseFactor, noiseFactor2) {
        this.cells = [];
        this.newCells = [];

        this.numberOfCells = numberOfCells;

        this.deltaTime = deltaTime;
        this.maxTime = maxTime;
        this.reps = reps;

        this.noiseFactor = noiseFactor;
        this.noiseFactor2 = noiseFactor2;
    }

    /**
     * Reset cells.
     */
    resetCells() { }

    /**
     * Moves system forward in time.
     */
    nextStep() { }

    /**
     * Changes the values of the model while it runs, without going back to the start.
     * @param {*} values New values.
     */
    change(values) {
        Object.assign(this, values);
    }

    /**
     * Returns the cells of the ring in the current status.
     * @returns {*} Cells of the ring.
     */
    getCells() {
        return this.cells;
    }
}

/**
 * Ring of cells.
 */
class cellsRing extends cellsStructure {

    /**
     * Constructor for the cell fo ring.
     */
    constructor(options) {
        super(
            toDefaultIfUndefined(options.numberOfCells, 200),
            toDefaultIfUndefined(options.deltaTime, .05),
            toDefaultIfUndefined(options.maxTime, Infinity),
            toDefaultIfUndefined(options.reps, 1),
            toDefaultIfUndefined(options.noiseFactor, .05),
            toDefaultIfUndefined(options.noiseFactor2, 0)
        );

        this.t = 0;

        this.isThree = toDefaultIfUndefined(options.threeMorphogens, false);

        this.eqX = toDefaultIfUndefined(options.eqX, .5);
        this.eqY = toDefaultIfUndefined(options.eqY, .5);
        this.eqZ = toDefaultIfUndefined(options.eqZ, 0);

        this.mu = options.mu;
        this.nu = options.nu;
        this.muZ = options.muZ;

        this.a = options.a;
        this.b = options.b;
        this.c = options.c;
        this.d = options.d;

        this.a13 = options.a13;
        this.a23 = options.a23;
        this.a31 = options.a31;
        this.a32 = options.a32;
        this.a33 = options.a33;

        this.resetCells();
    }

    /**
     * Sets cells to a disturbed initial status.
     */
    resetCells() {
        this.cells = [...Array(this.numberOfCells)].map(() => {
            return {
                x: this.eqX + Math.random() * this.noiseFactor - this.noiseFactor / 2,
                y: this.eqY + Math.random() * this.noiseFactor - this.noiseFactor / 2,
                z: this.isThree ? (this.eqY + Math.random() * this.noiseFactor - this.noiseFactor / 2) : 0
            }
        });

        this.t = 0;
    }

    /**
     * Moves system forward in time.
     */
    nextStep() {
        this.newCells = [];
        for (let j = 0; j < this.reps; j++) {
            // Executes if time is in range
            if (this.t++ < this.maxTime) {
                for (let i = 0; i < this.numberOfCells; i++) {

                    // New indexes are calculated
                    const prevI = (this.numberOfCells + i - 1) % this.numberOfCells;
                    const nextI = (i + 1) % this.numberOfCells;

                    // xInc[r] = a * x[r] + b * y[r] + mu * (x[r - 1] + 2 * x[r] + x[r - 1])
                    const xInc = this.a * this.cells[i].x + this.b * this.cells[i].y
                        + (this.isThree ? this.a13 * this.cells[i].z : 0)
                        + this.mu * (this.cells[prevI].x - 2 * this.cells[i].x + this.cells[nextI].x);

                    // yInc[r] = c * x[r] + d * y[r] + mu * (y[r - 1] + 2 * y[r] + y[r - 1])
                    const yInc = this.c * this.cells[i].x + this.d * this.cells[i].y
                        + (this.isThree ? this.a23 * this.cells[i].z : 0)
                        + this.nu * (this.cells[prevI].y - 2 * this.cells[i].y + this.cells[nextI].y);

                    const zInc = this.isThree ? (
                        this.a31 * this.cells[i].x + this.a32 * this.cells[i].y
                        + this.a33 * this.cells[i].z
                        + this.muZ * (this.cells[prevI].z - 2 * this.cells[i].z + this.cells[nextI].z)
                    ) : 0;

                    this.newCells[i] = {
                        // x[r] += deltaTime * (xInc[r] + noise)
                        x: this.cells[i].x
                            + this.deltaTime * (xInc + this.noiseFactor2 * (Math.random() - .5)),
                        // y[r] += deltaTime * (yInc[r] + noise)
                        y: this.cells[i].y
                            + this.deltaTime * (yInc + this.noiseFactor2 * (Math.random() - .5)),
                        // y[r] += deltaTime * (yInc[r] + noise)
                        z: this.cells[i].z
                            + this.deltaTime * (zInc + this.noiseFactor2 * (Math.random() - .5))
                    }
                }
                // Cells are updated
                this.cells = this.newCells;
            } else {
                // Resets time and cells
                this.t = 0;
                this.resetCells();
            }
        }
    }

    /**
     * Get the three morphogens mode activation status.
     * @returns Returns true if there are three morphogens, false otherwise.
     */
    isThreeModeActive () {
        return this.isThree;
    }
}

/**
 * Tissue of cells.
 */
class cellsTissue extends cellsStructure {

    /**
     * Constructor for the tissue of cells.
     * @param {Object} options Tissue configuration options.
     */
    constructor(options) {
        super(
            Math.round(toDefaultIfUndefined(options.numberOfCells, 200)),
            toDefaultIfUndefined(options.deltaTime, 1),
            toDefaultIfUndefined(options.maxTime, Infinity),
            Math.round(toDefaultIfUndefined(options.reps, 1)),
            toDefaultIfUndefined(options.noiseFactor, .1),
            toDefaultIfUndefined(options.noiseFactor2, 0)
        );

        this.margin = toDefaultIfUndefined(options.torusWrap, true) == true ? 0 : 1;

        this.eqX = constrain(toDefaultIfUndefined(options.eqX, 1), this.noiseFactor, 1);
        this.eqY = constrain(toDefaultIfUndefined(options.eqY, 0), 0, 1 - this.noiseFactor);

        this.mu = options.mu;
        this.nu = options.nu;
        this.feed = options.feed;
        this.kill = options.kill;

        const total = this.numberOfCells * this.numberOfCells;
        this.x = new Float32Array(total);
        this.y = new Float32Array(total);
        this.nextX = new Float32Array(total);
        this.nextY = new Float32Array(total);

        this.resetCells();
    }

    /**
     * Returns the flat concentration buffers and grid dimension of the tissue.
     * @returns {{ size: Number, x: Float32Array, y: Float32Array }} Current tissue state.
     */
    getCells() {
        return {
            size: this.numberOfCells,
            x: this.x,
            y: this.y
        };
    }

    /**
     * Sets cells to a disturbed initial status.
     */
    resetCells() {
        const n = this.numberOfCells;
        const total = n * n;
        if (this.x.length !== total) {
            this.x = new Float32Array(total);
            this.y = new Float32Array(total);
            this.nextX = new Float32Array(total);
            this.nextY = new Float32Array(total);
        }

        const eqX = this.eqX;
        const eqY = this.eqY;
        const noise = this.noiseFactor;

        for (let idx = 0; idx < total; idx++) {
            this.x[idx] = eqX - Math.random() * noise;
            this.y[idx] = eqY + Math.random() * noise;
        }

        // Creates a patch of different cells
        const start = Math.round(n * 0.45);
        const end = Math.round(n * 0.55);
        for (let i = start; i < end; i++) {
            const rowOffset = i * n;
            for (let j = start; j < end; j++) {
                this.y[rowOffset + j] = eqX - Math.random() * noise;
            }
        }

        if (this.margin > 0) {
            this.nextX.set(this.x);
            this.nextY.set(this.y);
        }

        this.t = 0;
    }

    /**
     * Moves system forward in time using an inlined 9-point Laplacian stencil.
     */
    nextStep() {
        const n = this.numberOfCells;
        const margin = this.margin;
        const limit = n - margin;
        const mu = this.mu;
        const nu = this.nu;
        const feed = this.feed;
        const killPlusFeed = this.kill + feed;
        const dt = this.deltaTime;
        const noise2 = this.noiseFactor2;

        for (let rep = 0; rep < this.reps; rep++) {
            // Executes if time is in range
            if (this.t++ < this.maxTime) {
                const xBuf = this.x;
                const yBuf = this.y;
                const nextXBuf = this.nextX;
                const nextYBuf = this.nextY;

                for (let i = margin; i < limit; i++) {
                    const prevRow = (i === 0 ? n - 1 : i - 1) * n;
                    const currRow = i * n;
                    const nextRow = (i === n - 1 ? 0 : i + 1) * n;

                    for (let j = margin; j < limit; j++) {
                        const prevJ = j === 0 ? n - 1 : j - 1;
                        const nextJ = j === n - 1 ? 0 : j + 1;
                        const idx = currRow + j;

                        const cx = xBuf[idx];
                        const cy = yBuf[idx];

                        const lapX = -cx
                            + 0.2 * (xBuf[nextRow + j] + xBuf[prevRow + j]
                                + xBuf[currRow + nextJ] + xBuf[currRow + prevJ])
                            + 0.05 * (xBuf[nextRow + nextJ] + xBuf[nextRow + prevJ]
                                + xBuf[prevRow + nextJ] + xBuf[prevRow + prevJ]);

                        const lapY = -cy
                            + 0.2 * (yBuf[nextRow + j] + yBuf[prevRow + j]
                                + yBuf[currRow + nextJ] + yBuf[currRow + prevJ])
                            + 0.05 * (yBuf[nextRow + nextJ] + yBuf[nextRow + prevJ]
                                + yBuf[prevRow + nextJ] + yBuf[prevRow + prevJ]);

                        const xyy = cx * cy * cy;
                        const xInc = mu * lapX - xyy + feed * (1 - cx);
                        const yInc = nu * lapY + xyy - killPlusFeed * cy;

                        let nx = cx + (noise2 ? (xInc + noise2 * (Math.random() - 0.5)) : xInc) * dt;
                        let ny = cy + (noise2 ? (yInc + noise2 * (Math.random() - 0.5)) : yInc) * dt;

                        nextXBuf[idx] = nx > 1 ? 1 : (nx < 0 ? 0 : nx);
                        nextYBuf[idx] = ny > 1 ? 1 : (ny < 0 ? 0 : ny);
                    }
                }

                // Swaps buffers for the next iteration
                this.x = nextXBuf;
                this.y = nextYBuf;
                this.nextX = xBuf;
                this.nextY = yBuf;
            } else {
                // Resets time and cells
                this.t = 0;
                this.resetCells();
            }
        }
    }
}
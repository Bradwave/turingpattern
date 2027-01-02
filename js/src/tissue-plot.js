/**
 * Plots a tissue of cells.
 * @param {Number} idNumber Id of the tissue plot.
 * @param {cellsTissue} inputTissue Tissue of cells.
 * @param {Object} inputOptions Options.
 */
let tissuePlot = function (idNumber, inputTissue, inputOptions = {}) {

    /*_______________________________________
    |   General variables
    */

    /**
     * Public methods.
     */
    let publicAPIs = {};

    /**
     * Tissue of cells.
     */
    let tissue;

    /**
     * Updates the plot with a new tissue instance.
     * @param {cellsTissue} inputTissue Tissue of cells.
     */
    publicAPIs.updatePlot = (inputTissue) => {
        tissue = inputTissue;
    };

    /**
     * @returns {cellsTissue} The tissue of cells.
     */
    publicAPIs.getCells = () => tissue;

    // Creates the plot
    publicAPIs.updatePlot(inputTissue, inputOptions);

    /*_______________________________________
    |   Resizing variables
    */

    /**
     * Width of the plot.
     */
    let width;

    /**
     * Height of the plot.
     */
    let height;

    /*_______________________________________
    |   HTML elements
    */

    /**
     * Refresh button.
     */
    let refresh = document.getElementById("refresh-" + idNumber);

    if (refresh !== null) {
        refresh.onclick = () => {
            tissue.resetCells();
            publicAPIs.drawCells();
        };
    }

    /**
     * True when the tissue is displayed as a 3D torus, false for the flat square grid.
     */
    let isTorus = false;

    /**
     * Cached torus renderer reused across square <-> torus toggles.
     */
    let torus = null;

    // The opposite sides of the tissue touch, so it closes in a torus
    addViewButton(document.querySelector("#plot-" + idNumber + " .plot-controls > div"), [
        { icon: "square", title: ["Vedi il quadrato", "See the square"] },
        { icon: "torus", title: ["Vedi il toro", "See the torus"] }
    ], (view) => {
        isTorus = view == 1;
        if (isTorus && !torus) {
            torus = new torusView(canvas);
        }
        canvas.classList.toggle("as-torus", isTorus);
        publicAPIs.drawCells();
    });

    /*_______________________________________
    |   Canvas
    */

    const canvas = document.getElementById("canvas-" + idNumber);
    const ctx = canvas.getContext('2d');

    /**
     * Offscreen buffer canvas and ImageData used to draw the square grid in a single blit.
     */
    const bufferCanvas = document.createElement("canvas");
    const bufferCtx = bufferCanvas.getContext("2d");
    let bufferImage = null;
    let bufferGridSize = 0;

    /**
     * Device dpi.
     */
    let dpi;

    /**
     * Parses a CSS hex color string into an [r, g, b] byte tuple.
     * @param {String} hex Hex color string (#rgb or #rrggbb).
     * @returns {Array<Number>} RGB components in [0, 255].
     */
    function parseHexColor(hex) {
        if (hex.length === 4) {
            return [
                parseInt(hex[1] + hex[1], 16),
                parseInt(hex[2] + hex[2], 16),
                parseInt(hex[3] + hex[3], 16)
            ];
        }
        return [
            parseInt(hex.slice(1, 3), 16),
            parseInt(hex.slice(3, 5), 16),
            parseInt(hex.slice(5, 7), 16)
        ];
    }

    /**
     * Resize the canvas to fill the HTML canvas element.
     */
    publicAPIs.resizeCanvas = () => {
        // Get the device dpi
        dpi = window.devicePixelRatio;

        // Sets the canvas width and height based on the dpi resolution of the page
        const styleWidth = +getComputedStyle(canvas).getPropertyValue("width").slice(0, -2);
        const styleHeight = +getComputedStyle(canvas).getPropertyValue("height").slice(0, -2);
        const minDim = Math.min(styleWidth, styleHeight);
        canvas.setAttribute('height', Math.round(minDim * dpi));
        canvas.setAttribute('width', Math.round(minDim * dpi));

        // Saves the width and height of the resized canvas
        width = Math.round(canvas.offsetWidth * dpi);
        height = Math.round(canvas.offsetHeight * dpi);

        // Disable interpolation
        ctx.imageSmoothingEnabled = false;
    };

    /*_______________________________________
    |   Animation
    */

    const animation = plotAnimation(idNumber, canvas, () => {
        // Updates the tissue
        tissue.nextStep();
        // Draws the tissue
        publicAPIs.drawCells();
    });

    publicAPIs.play = animation.play;

    /**
     * Draws the cells of the tissue.
     */
    publicAPIs.drawCells = () => {
        const grid = tissue.getCells();

        // Clears the canvas
        ctx.clearRect(0, 0, width, height);

        if (isTorus) {
            torus.draw(ctx, grid);
            return;
        }

        const gridSize = grid.size;
        if (bufferGridSize !== gridSize) {
            bufferGridSize = gridSize;
            bufferCanvas.width = gridSize;
            bufferCanvas.height = gridSize;
            bufferImage = bufferCtx.createImageData(gridSize, gridSize);
        }

        const data = bufferImage.data;
        const xBuf = grid.x;
        const yBuf = grid.y;
        const [r, g, b] = parseHexColor(themeColor("primary"));

        for (let i = 0; i < gridSize; i++) {
            const rowOffset = i * gridSize;
            for (let j = 0; j < gridSize; j++) {
                const idx = rowOffset + j;
                let alpha = 1 - (xBuf[idx] - yBuf[idx]);
                if (alpha < 0) alpha = 0;
                else if (alpha > 1) alpha = 1;

                const pixel = (j * gridSize + i) * 4;
                data[pixel] = r;
                data[pixel + 1] = g;
                data[pixel + 2] = b;
                data[pixel + 3] = Math.round(alpha * 255);
            }
        }

        bufferCtx.putImageData(bufferImage, 0, 0);
        ctx.imageSmoothingEnabled = false;
        ctx.drawImage(bufferCanvas, 0, 0, width, height);
    };

    /*_______________________________________
    |   Torus rotation
    */

    /**
     * Last recorded pointer coordinates for touch-compatible drag deltas.
     */
    let lastPointerX = 0;
    let lastPointerY = 0;

    // The torus turns with the mouse or with a finger
    canvas.addEventListener("pointerdown", (e) => {
        if (!isTorus) return;
        lastPointerX = e.clientX;
        lastPointerY = e.clientY;
        canvas.setPointerCapture(e.pointerId);
    });

    canvas.addEventListener("pointermove", (e) => {
        if (!isTorus || !canvas.hasPointerCapture(e.pointerId)) return;
        const dx = (e.clientX - lastPointerX) / canvas.offsetWidth;
        const dy = (e.clientY - lastPointerY) / canvas.offsetWidth;
        lastPointerX = e.clientX;
        lastPointerY = e.clientY;
        torus.turn(dx, dy);
        publicAPIs.drawCells();
    });

    publicAPIs.resizeCanvas();
    publicAPIs.drawCells();

    // Returns public methods
    return publicAPIs;
};
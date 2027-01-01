/**
 * Plots a ring of cells.
 * @param {Number} idNumber Id of the ring plot.
 * @param {*} inputRing Ring of cells.
 * @param {*} inputOptions Options
 */
let ringPlot = function (idNumber, inputRing, inputOptions = []) {

    /*_______________________________________
    |   General variables
    */

    /**
     * Public methods.
     */
    let publicAPIs = {};

    /**
     * 
     */
    let ring;

    /**
     * Number of rings plotted.
     */
    let numOfRings;

    /**
     * Vertical scale of the plot.
     */
    let vScale;

    /**
     * Vertical position of the starting equilibrium status.
     */
    let verticalOffsetScale;

    /**
     * Vertical position of the starting equilibrium status.
     */
    let squared;

    /**
     * True if the animation is playing, false if paused.
     */
    let isPlaying = false;

    /**
     * Updates the plot.
     * @param {cellsRing} inputRing Ring of cells.
     * @param {*} options
     */
    publicAPIs.updatePlot = (inputRing, options = []) => {
        numOfRings = toDefaultIfUndefined(options.numOfRings, 3);
        vScale = toDefaultIfUndefined(options.verticalScale, 10);
        verticalOffsetScale = toDefaultIfUndefined(options.startingPosition, .5);
        squared = toDefaultIfUndefined(options.squared, false);

        ring = inputRing;
    }

    /**
     * @returns {cellsRing} The ring of cells.
     */
    publicAPIs.getCells = () => ring;

    // Creates the plot
    publicAPIs.updatePlot(inputRing, inputOptions);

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
     * Play/pause button.
     */
    let playPause = document.getElementById("play-pause-" + idNumber);

    /**
     * Next step button.
     */
    let skip = document.getElementById("skip-" + idNumber);

    /**
     * Refresh button.
     */
    let refresh = document.getElementById("refresh-" + idNumber);

    playPause.onclick = () => {
        // Turns play button into pause and viceversa
        playPause.innerHTML = isPlaying ? "play_arrow" : "pause";
        // Toggles the animation on and off
        toggleAnimation();
    }

    skip.onclick = () => {
        // Updates the ring status
        ring.nextStep();
        // Draws the ring
        publicAPIs.drawCells();
    }

    if (refresh !== null) {
        refresh.onclick = () => {
            ring.resetCells();
            publicAPIs.drawCells();
        }
    }

    /**
     * Button to see the cells as an actual ring, and back.
     */
    const shapeButton = addShapeButton(playPause.parentElement, "Mostra come anello", "Mostra come grafico", (isOn) => {
        isRing = isOn;
        canvas.classList.toggle("as-ring", isRing);
        publicAPIs.resizeCanvas();
        publicAPIs.drawCells();
    });

    /**
     * True if the cells are drawn as an actual ring, false for a graph.
     */
    let isRing = false;

    /**
     * Starts the animation, if it is paused.
     */
    publicAPIs.play = () => {
        if (!isPlaying) playPause.onclick();
    }

    /*_______________________________________
    |   Canvas
    */

    const canvas = document.getElementById("canvas-" + idNumber);
    const ctx = canvas.getContext('2d');

    /**
     * Height of the graph, in the page.
     */
    const graphHeight = parseFloat(canvas.style.height);

    /**
     * Device dpi.
     */
    let dpi;

    /**
     * Resize the canvas to fill the HTML canvas element.
     */
    publicAPIs.resizeCanvas = () => {
        // Get the device dpi
        dpi = window.devicePixelRatio;

        // Sets the canvas width and height based on the dpi resolution of the page
        const styleWidth = +getComputedStyle(canvas).getPropertyValue("width").slice(0, -2);
        const styleHeight = +getComputedStyle(canvas).getPropertyValue("height").slice(0, -2);
        canvas.setAttribute('height', Math.round(styleHeight * dpi));
        canvas.setAttribute('width', Math.round(styleWidth * dpi));

        // Saves the width and height of the resized canvas, multiplied by dpi?
        width = Math.round(canvas.offsetWidth * dpi);
        height = Math.round(canvas.offsetHeight * dpi);
    }

    /*_______________________________________
    |   Animation
    */

    /**
     * Toggles the animation on and off.
     */
    function toggleAnimation() {
        isPlaying = !isPlaying;
        if (isPlaying) {
            // Starts the animation
            requestAnimationFrame(animate);
        }
    }

    /**
     * A (probably poor) implementation of the pause-able loop.
     * @returns Early return if not playing.
     */
    function animate() {
        if (!isPlaying) {
            return;
        }
        // Updates the ring status
        ring.nextStep();
        // Draws the ring
        publicAPIs.drawCells();
        // Keeps executing this function
        requestAnimationFrame(animate);
    }

    document.addEventListener('keydown', (e) => {
        if (document.activeElement === canvas) {
            switch (e.code) {
                case "KeyN":
                    ring.nextStep();
                    publicAPIs.drawCells();
                    break;
                case "KeyP":
                    // Turns play button into pause and viceversa
                    playPause.innerHTML = isPlaying ? "play_arrow" : "pause";
                    toggleAnimation();
            }
        }
    });

    /**
     * Draws the cells of the ring.
     */
    publicAPIs.drawCells = () => {
        // Clears the canvas
        ctx.clearRect(0, 0, width, height);

        // X morphogen in red, Y in black, Z (if there is one) in grey
        const [red, ink] = [themeColor("accent"), themeColor("primary")];
        const morphogens = [{ name: "x", color: red, alpha: .73 }, { name: "y", color: ink, alpha: .73 }];
        if (ring.isThreeModeActive()) {
            morphogens.push({ name: "z", color: ink, alpha: .38 });
        }

        if (isRing) {
            drawRing(morphogens);
        } else {
            drawGraph(morphogens);
        }
        ctx.globalAlpha = 1;
    }

    /**
     * Draws the ring as a graph, repeated on both sides.
     */
    function drawGraph(morphogens) {
        const cells = ring.getCells();
        const ringWidth = width / numOfRings;
        const cellWidth = ringWidth / cells.length;
        const ringIndex = Math.floor(numOfRings / 2);

        // Draws a rounded rectangle representing the ring space
        ctx.globalAlpha = .06;
        ctx.fillStyle = themeColor("primary");
        roundedRect(ringWidth * ringIndex, 0, ringWidth, height, 15);

        for (let j = 0; j < numOfRings; j++) {
            morphogens.forEach(({ name, color, alpha }) => {
                ctx.strokeStyle = color;
                ctx.globalAlpha = j == ringIndex ? alpha : alpha * .34;
                ctx.lineWidth = squared ? 3 : 2;

                const y = (i) => height * (1 - verticalOffsetScale) - cells[i % cells.length][name] * vScale * dpi;
                const x = (i) => cellWidth * i + ringWidth * j;

                ctx.beginPath();
                ctx.moveTo(x(0), y(0));
                for (let i = 0; i < cells.length; i++) {
                    if (squared) {
                        // A step for every cell
                        ctx.lineTo(x(i), y(i));
                        ctx.lineTo(x(i + 1), y(i));
                    } else {
                        ctx.lineTo(x(i + 1), y(i + 1));
                    }
                }
                ctx.stroke();
            });
        }
    }

    /**
     * Draws an actual ring: the concentrations go from the inner to the outer border.
     */
    function drawRing(morphogens) {
        const cells = ring.getCells();
        const outer = Math.min(width, height) / 2 - dpi;
        const inner = outer * .4;

        ctx.save();
        ctx.translate(width / 2, height / 2);

        // The space of the ring, and nothing is drawn out of it
        ctx.beginPath();
        ctx.arc(0, 0, outer, 0, 2 * Math.PI);
        ctx.arc(0, 0, inner, 0, 2 * Math.PI, true);
        ctx.globalAlpha = .06;
        ctx.fillStyle = themeColor("primary");
        ctx.fill();
        ctx.clip();

        // The first cell is on top
        const angle = (i) => 2 * Math.PI * i / cells.length - Math.PI / 2;

        morphogens.forEach(({ name, color, alpha }) => {
            ctx.strokeStyle = color;
            ctx.globalAlpha = alpha;
            ctx.lineWidth = (squared ? 2 : 1.5) * dpi;

            const radius = (i) => {
                // The same height it has in the graph, from 0 to 1
                const part = verticalOffsetScale + cells[i % cells.length][name] * vScale / graphHeight;
                return inner + (outer - inner) * Math.max(-.2, Math.min(1.2, part));
            };

            ctx.beginPath();
            for (let i = 0; i < cells.length; i++) {
                if (squared) {
                    ctx.arc(0, 0, radius(i), angle(i), angle(i + 1));
                } else {
                    ctx.lineTo(radius(i) * Math.cos(angle(i)), radius(i) * Math.sin(angle(i)));
                }
            }
            ctx.closePath();
            ctx.stroke();
        });

        ctx.restore();
    }

    /**
     * Draws a rounded rectangle.
     * @param {Number} x Coordinate x of the anchor point.
     * @param {Number} y Coordinate y of the anchor point.
     * @param {Number} width Width of the rectangle.
     * @param {Number} height Height of the rectangle.
     * @param {Number} radius Radius of the rounded corner.
     */
    function roundedRect(x, y, width, height, radius) {
        ctx.beginPath();
        ctx.moveTo(x, y + radius);
        ctx.lineTo(x, y + height - radius);
        ctx.arcTo(x, y + height, x + radius, y + height, radius);
        ctx.lineTo(x + width - radius, y + height);
        ctx.arcTo(x + width, y + height, x + width, y + height - radius, radius);
        ctx.lineTo(x + width, y + radius);
        ctx.arcTo(x + width, y, x + width - radius, y, radius);
        ctx.lineTo(x + radius, y);
        ctx.arcTo(x, y, x, y + radius, radius);
        ctx.fill();
    }

    publicAPIs.resizeCanvas();
    publicAPIs.drawCells();

    // Returns public methods
    return publicAPIs;
}
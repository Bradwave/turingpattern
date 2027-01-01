/**
 * Manages plots, sort of...
 */
let plotsManager = new function () {

    /**
     * Number of milliseconds to wait after resizing.
     * @type {Number}
     */
    const waitTime = 200;

    let resizeTimeout;

    /**
     * Spinning loaders
     */
    let loaders = [...document.getElementsByClassName("plot loader")];

    /*_______________________________________
    |   Ring plots
    */

    // Ring plots variables
    const JC1 = .28, JC2 = .21, JC3 = .2, JC4 = .25;
    const JD1 = 0, JD2 = -.1, JD3 = .1;

    /**
     * Ring plots.
     */
    let plots = [
        // Stationary, extreme long wave length, unstable
        new ringPlot(1, new cellsRing({
            numberOfCells: 200, deltaTime: .005, maxTime: 408,
            noiseFactor: .02,
            eqX: .2, eqY: .8,
            mu: .25, nu: .25, a: 1, b: 1, c: 1, d: 1
        }), {
            startingPosition: .25
        }),
        // Stationary, extreme long wave length, stable
        new ringPlot(2, new cellsRing({
            numberOfCells: 200,
            noiseFactor: .14,
            eqX: -.1, eqY: .1,
            mu: .25, nu: .25, a: -1, b: 1, c: 1, d: -1
        }), {
            startingPosition: .5,
            verticalScale: 200
        }),
        // Stationary, extreme long wave length, stable, with noise
        new ringPlot(3, new cellsRing({
            numberOfCells: 200,
            noiseFactor: .14, noiseFactor2: .1,
            eqX: -.1, eqY: .1,
            mu: .25, nu: .25, a: -1, b: 1, c: 1, d: -1
        }), {
            startingPosition: .5,
            verticalScale: 200
        }),
        // Oscillatory, extreme long wave length, unstable
        new ringPlot(4, new cellsRing({
            numberOfCells: 200, maxTime: 120,
            eqX: -.3, eqY: .3,
            mu: .25, nu: .25, a: 1, b: 1, c: -1, d: 1
        }), {
            startingPosition: .5
        }),
        // Oscillatory, extreme long wave length, stable
        new ringPlot(5, new cellsRing({
            numberOfCells: 200,
            noiseFactor: .14,
            eqX: -.3, eqY: .3,
            mu: .25, nu: .25, a: -1, b: 1, c: -1, d: -1
        }), {
            startingPosition: .5,
            verticalScale: 100
        }),
        // Oscillatory, extreme long wave length, stable, with noise
        new ringPlot(6, new cellsRing({
            numberOfCells: 200,
            noiseFactor: .14, noiseFactor2: .3,
            eqX: -.3, eqY: .3,
            mu: .25, nu: .25, a: -1, b: 1, c: -1, d: -1
        }), {
            startingPosition: .5,
            verticalScale: 100
        }),
        // Stationary, extreme short wave length, lots of cells
        new ringPlot(7, new cellsRing({
            numberOfCells: 100, reps: 2, maxTime: 1000,
            noiseFactor: 0.025,
            eqX: 0, eqY: 0,
            mu: 1, nu: 0, a: JC1 - 1, b: 1, c: -1, d: JC1
        }), {
            startingPosition: .5,
            verticalScale: 600
        }),
        // Stationary, extreme short wave length, lots of cells, stable
        new ringPlot(8, new cellsRing({
            numberOfCells: 100, reps: 5, maxTime: 6000,
            noiseFactor: 0.05,
            eqX: 0, eqY: 0,
            mu: 1, nu: 0, a: JC2 - 1, b: 1, c: -1, d: JC2
        }), {
            startingPosition: .5,
            verticalScale: 1500
        }),
        // Stationary, extreme short wave length, lots of cells, very stable
        new ringPlot(9, new cellsRing({
            numberOfCells: 100, reps: 5, maxTime: 6000,
            noiseFactor: 0.05,
            eqX: 0, eqY: 0,
            mu: 1, nu: 0, a: JC3 - 1, b: 1, c: -1, d: JC3
        }), {
            startingPosition: .5,
            verticalScale: 1500
        }),
        // Stationary, extreme short wave length, even number of cells
        new ringPlot(10, new cellsRing({
            numberOfCells: 10, reps: 10, maxTime: 3600,
            noiseFactor: .0025,
            eqX: 0, eqY: 0,
            mu: 1, nu: 0, a: JC4 - 1, b: 1, c: -1, d: JC4
        }), {
            squared: true,
            startingPosition: .5,
            verticalScale: 300
        }),
        // Stationary, extreme short wave length, odd number of cells
        new ringPlot(11, new cellsRing({
            numberOfCells: 11, reps: 10, maxTime: 3600,
            noiseFactor: .0025,
            eqX: 0, eqY: 0,
            mu: 1, nu: 0, a: JC4 - 1, b: 1, c: -1, d: JC4
        }), {
            squared: true,
            startingPosition: .5,
            verticalScale: 300
        }),
        // Stationary, finite short wave
        new ringPlot(13, new cellsRing({
            numberOfCells: 100, maxTime: 1000,
            noiseFactor: 0.05,
            eqX: 0, eqY: 0,
            mu: 1, nu: .5, a: JD1 - 2, b: 2.5, c: -1.25, d: JD1 + 1.5
        }), {
            startingPosition: .5,
            verticalScale: 600
        }),
        // Stationary, finite short wave, unstable
        new ringPlot(14, new cellsRing({
            numberOfCells: 100, maxTime: 800,
            noiseFactor: 0.05,
            eqX: 0, eqY: 0,
            mu: 1, nu: .5, a: JD2 - 2, b: 2.5, c: -1.25, d: JD2 + 1.5
        }), {
            startingPosition: .5,
            verticalScale: 600
        }),
        // Stationary, finite short wave, stable
        new ringPlot(15, new cellsRing({
            numberOfCells: 100, maxTime: 400,
            noiseFactor: 0.05,
            eqX: 0, eqY: 0,
            mu: 1, nu: .5, a: JD3 - 2, b: 2.5, c: -1.25, d: JD3 + 1.5
        }), {
            startingPosition: .5,
            verticalScale: 600
        }),
        // General ring plot
        new ringPlot(16, new cellsRing({
            numberOfCells: 100, maxTime: 400,
            noiseFactor: 0.05,
            eqX: 0, eqY: 0,
            mu: 1, nu: 0, a: -.1, b: 1, c: -1, d: .1
        }), {
            startingPosition: .5,
            verticalScale: 600
        }),
        // General tissue plot
        new tissuePlot(17, new cellsTissue({
            numberOfCells: 100, reps: 5,
            eqX: 1, eqY: 0,
            noiseFactor: 0.25, noiseFactor2: 0.05,
            mu: 1, nu: 0.5, feed: .055, kill: 0.062
        }), {

        }),
        // Three morphogens, short wave length
        new ringPlot(20, new cellsRing({
            numberOfCells: 100, maxTime: 1200,
            noiseFactor: 0.01, threeMorphogens: true,
            eqX: 0, eqY: 0, eqZ: 0,
            mu: 2 / 3, nu: 1 / 3, muZ: 0,
            a: -10 / 3, b: 3, a13: -1,
            c: -2, d: 7 / 3, a23: 0,
            a31: 3, a32: -4, a33: 0
        }), {
            startingPosition: .5,
            verticalScale: 800
        }),
        // Three morphogens, finite wave length
        new ringPlot(21, new cellsRing({
            numberOfCells: 20, maxTime: 800,
            noiseFactor: 0.5, threeMorphogens: true,
            eqX: 0, eqY: 0, eqZ: 0,
            mu: 1, nu: 0, muZ: 0,
            a: -1, b: -1, a13: 0,
            c: 1, d: 0, a23: -1,
            a31: 0, a32: 1, a33: 0
        }), {
            squared: true,
            startingPosition: .5,
            verticalScale: 200
        }),
    ];

    window.onresize = () => {
        plots.forEach((plot) => {
            // Resize the canvas
            plot.resizeCanvas();
        });

        loaders.forEach((loader) => {
            // Displays the loader while waiting
            loader.style.visibility = "visible";
            loader.style.animationPlayState = "running";
        });

        clearTimeout(resizeTimeout);
        resizeTimeout = setTimeout(() => {
            plots.forEach((plot) => {
                // Draws the ring after waiting (for better performances)
                plot.drawCells();
            });

            loaders.forEach((loader) => {
                // Displays the loader while waiting
                loader.style.visibility = "hidden";
                loader.style.animationPlayState = "paused";
            });
        }, waitTime);
    }

    window.onclick = (e) => {
        e.target.focus();
    }

    /*_______________________________________
    |   The two models with sliders
    */

    const ringModel = plots[14], tissueModel = plots[15];

    /**
     * Writes the buttons of the examples: the first one has the values of the beginning.
     */
    function addExamples(container, examples, onChoice) {
        Object.entries(examples).forEach(([name, values], i) => {
            const button = document.createElement("button");
            button.type = "button";
            button.textContent = name;
            button.setAttribute("aria-pressed", i == 0);
            button.onclick = () => {
                unpress(container);
                button.setAttribute("aria-pressed", true);
                onChoice(values);
            };
            container.append(button);
        });
    }

    const unpress = (container) =>
        [...container.children].forEach(button => button.setAttribute("aria-pressed", false));

    /*_______________________________________
    |   Ring
    */

    const ringExamples = document.getElementById("ring-examples");

    const ringControls = modelControls(document.getElementById("ring-controls"), {
        "reazione": [
            { id: "a", name: "<i>a</i>", title: "Quanto X fa crescere X", min: -4, max: 4, step: .05, value: -.1 },
            { id: "b", name: "<i>b</i>", title: "Quanto Y fa crescere X", min: -4, max: 4, step: .05, value: 1 },
            { id: "c", name: "<i>c</i>", title: "Quanto X fa crescere Y", min: -4, max: 4, step: .05, value: -1 },
            { id: "d", name: "<i>d</i>", title: "Quanto Y fa crescere Y", min: -4, max: 4, step: .05, value: .1 }
        ],
        "diffusione": [
            { id: "mu", name: "<i>μ</i>", title: "Diffusione di X", min: 0, max: 2, step: .05, value: 1, least: 0 },
            { id: "nu", name: "<i>ν</i>", title: "Diffusione di Y", min: 0, max: 2, step: .05, value: 0, least: 0 },
            { id: "noiseFactor2", name: "rumore", title: "Rumore continuo nel tempo", min: 0, max: 1, step: .01, value: 0, least: 0 }
        ],
        "partenza": [
            { id: "numberOfCells", name: "cellule", title: "Numero di cellule", min: 3, max: 200, step: 1, value: 100, least: 3, most: 1000 },
            { id: "eqX", name: "<i>X</i>", title: "Concentrazione iniziale di X", min: -1, max: 1, step: .05, value: 0 },
            { id: "eqY", name: "<i>Y</i>", title: "Concentrazione iniziale di Y", min: -1, max: 1, step: .05, value: 0 },
            { id: "noiseFactor", name: "rumore", title: "Rumore nella configurazione iniziale", min: 0, max: .5, step: .005, value: .05, least: 0 }
        ],
        "grafico": [
            { id: "verticalScale", name: "altezza", title: "Ingrandimento verticale", min: 5, max: 1500, step: 5, value: 600, least: 1 },
            { id: "startingPosition", name: "zero", title: "Altezza dello zero nel grafico", min: 0, max: 1, step: .05, value: .5 },
            { id: "deltaTime", name: "<i>dt</i>", title: "Durata di un passo", min: .005, max: .1, step: .005, value: .05, least: .0001 },
            { id: "maxTime", name: "durata", title: "Passi prima di ricominciare", min: 50, max: 3000, step: 50, value: 400, least: 1, endless: true }
        ]
    }, changeRing);

    /**
     * Values that need new cells.
     */
    const ringStart = ["numberOfCells", "eqX", "eqY", "noiseFactor"];
    const ringModelValues = ["a", "b", "c", "d", "mu", "nu", "noiseFactor2", "deltaTime", "maxTime"];

    const valuesOf = (controls, ids) => Object.fromEntries(ids.map(id => [id, controls.get(id)]));

    /**
     * Updates the ring when a slider moves, or everything when an example is chosen.
     * @param {String} id Id of the slider, nothing for an example.
     */
    function changeRing(id) {
        if (id) unpress(ringExamples);

        const ring = ringModel.getCells();
        ring.change(valuesOf(ringControls, [...ringModelValues, ...ringStart]));
        ring.numberOfCells = Math.round(ring.numberOfCells);
        if (!id || ringStart.includes(id)) ring.resetCells();

        ringModel.updatePlot(ring, {
            // A few cells are seen better as steps
            squared: ring.numberOfCells <= 30,
            startingPosition: ringControls.get("startingPosition"),
            verticalScale: ringControls.get("verticalScale")
        });
        ringModel.drawCells();
        describeRing();
    }

    /**
     * Writes which of the cases of the page this is: of all the waves that fit in the ring, the one that grows more.
     */
    function describeRing() {
        const { a, b, c, d, mu, nu, numberOfCells } = valuesOf(ringControls, ["a", "b", "c", "d", "mu", "nu", "numberOfCells"]);

        let best = { growth: -Infinity };
        for (let s = 0; s <= numberOfCells / 2; s++) {
            const u = 4 * Math.sin(Math.PI * s / numberOfCells) ** 2;
            const [p, q] = [a - mu * u, d - nu * u];
            const delta = (p - q) ** 2 + 4 * b * c;
            const growth = (p + q + (delta > 0 ? Math.sqrt(delta) : 0)) / 2;
            if (growth > best.growth + 1e-9) best = { growth: growth, isOscillating: delta < 0, s: s };
        }

        const length = best.s == 0 ? "≫ 1" : (best.s >= Math.floor(numberOfCells / 2) ? "breve" :
            "finita (" + +(numberOfCells / best.s).toFixed(1) + " cellule)");
        document.getElementById("ring-state").textContent =
            "caso " + (best.isOscillating ? "oscillatorio" : "stazionario") + ", lunghezza d'onda " + length + ": "
            + (best.growth > 1e-3 ? "instabile" : (best.growth < -1e-3 ? "stabile" : "al limite della stabilità"));
    }

    addExamples(ringExamples, {
        "iniziale": {},
        "stazionario, λ ≫ 1": {
            a: 1, b: 1, c: 1, d: 1, mu: .25, nu: .25, numberOfCells: 200,
            noiseFactor: .02, eqX: .2, eqY: .8, deltaTime: .005, maxTime: 400, verticalScale: 5, startingPosition: .1
        },
        "oscillatorio, λ ≫ 1": {
            a: 1, b: 1, c: -1, d: 1, mu: .25, nu: .25, numberOfCells: 200,
            eqX: -.3, eqY: .3, maxTime: 120, verticalScale: 5
        },
        "stazionario, λ breve": { a: -.75, b: 1, c: -1, d: .25, mu: 1, nu: 0, numberOfCells: 20, noiseFactor: .005, maxTime: 2400, verticalScale: 300 },
        "stazionario, λ finita": { a: -1.9, b: 2.5, c: -1.25, d: 1.6, mu: 1, nu: .5, maxTime: 600, verticalScale: 300 }
    }, (values) => {
        ringControls.setAll(values);
        changeRing();
        ringModel.play();
    });

    describeRing();

    /*_______________________________________
    |   Tissue
    */

    const tissueExamples = document.getElementById("tissue-examples");

    const tissueControls = modelControls(document.getElementById("tissue-controls"), {
        "reazione": [
            { id: "feed", name: "<i>f</i>", title: "Feed: quanta X arriva", min: 0, max: .1, step: .001, value: .055, least: 0 },
            { id: "kill", name: "<i>k</i>", title: "Kill: quanta Y va via", min: .03, max: .08, step: .0005, value: .062, least: 0 }
        ],
        "diffusione": [
            { id: "mu", name: "<i>μ</i>", title: "Diffusione di X", min: 0, max: 1, step: .05, value: 1, least: 0 },
            { id: "nu", name: "<i>ν</i>", title: "Diffusione di Y", min: 0, max: 1, step: .05, value: .5, least: 0 },
            { id: "noiseFactor2", name: "rumore", title: "Rumore continuo nel tempo", min: 0, max: .2, step: .01, value: .05, least: 0 }
        ],
        "partenza": [
            { id: "numberOfCells", name: "cellule", title: "Cellule per lato", min: 20, max: 200, step: 10, value: 100, least: 5, most: 400 },
            { id: "eqX", name: "<i>X</i>", title: "Concentrazione iniziale di X", min: 0, max: 1, step: .05, value: 1, least: 0, most: 1 },
            { id: "eqY", name: "<i>Y</i>", title: "Concentrazione iniziale di Y", min: 0, max: 1, step: .05, value: 0, least: 0, most: 1 },
            { id: "noiseFactor", name: "rumore", title: "Rumore nella configurazione iniziale", min: 0, max: 1, step: .05, value: .25, least: 0, most: 1 }
        ],
        "tempo": [
            { id: "reps", name: "velocità", title: "Passi per ogni immagine", min: 1, max: 20, step: 1, value: 5, least: 1, most: 100 },
            { id: "deltaTime", name: "<i>Δt</i>", title: "Durata di un passo", min: .1, max: 1, step: .05, value: 1, least: .01, most: 1.2 },
            { id: "maxTime", name: "durata", title: "Passi prima di ricominciare", min: 500, max: 20000, step: 500, value: Infinity, least: 1, endless: true }
        ]
    }, changeTissue);

    const tissueStart = ["numberOfCells", "eqX", "eqY", "noiseFactor"];
    const tissueModelValues = ["feed", "kill", "mu", "nu", "noiseFactor2", "reps", "deltaTime", "maxTime"];

    /**
     * Updates the tissue when a slider moves, or everything when an example is chosen.
     * @param {String} id Id of the slider, nothing for an example.
     */
    function changeTissue(id) {
        if (id) unpress(tissueExamples);

        const tissue = tissueModel.getCells();
        tissue.change(valuesOf(tissueControls, tissueModelValues));
        tissue.reps = Math.round(tissue.reps);

        if (!id || tissueStart.includes(id)) {
            // New cells, with the same values
            tissueModel.updatePlot(new cellsTissue(valuesOf(tissueControls, [...tissueStart, ...tissueModelValues])));
        }
        tissueModel.drawCells();
    }

    addExamples(tissueExamples, {
        "iniziale": {},
        "labirinto": { feed: .029, kill: .057, noiseFactor: .05, noiseFactor2: .01, reps: 10 },
        "macchie": { feed: .0367, kill: .0649, noiseFactor: .05, noiseFactor2: .01, reps: 10 },
        "buchi": { feed: .039, kill: .058, noiseFactor: .05, noiseFactor2: .01, reps: 10 }
    }, (values) => {
        tissueControls.setAll(values);
        changeTissue();
        tissueModel.play();
    });

    // On theme change
    window.addEventListener("themechange", () => plots.forEach(plot => plot.drawCells()));
}

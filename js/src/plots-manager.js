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
        examples.forEach(({ icon: exampleIcon, name, title = name, values }, i) => {
            const button = document.createElement("button");
            button.type = "button";
            language.write(() => {
                button.innerHTML = icon(exampleIcon) + language.say(...name);
                button.title = language.say(...title);
            });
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

    const ringControls = modelControls(document.getElementById("ring-controls"), [
        {
            icon: "reaction", name: ["reazione", "reaction"], sliders: [
                { id: "a", name: "a", title: ["Quanto X fa crescere X", "How much X makes X grow"], min: -4, max: 4, step: .05, value: -.1 },
                { id: "b", name: "b", title: ["Quanto Y fa crescere X", "How much Y makes X grow"], min: -4, max: 4, step: .05, value: 1 },
                { id: "c", name: "c", title: ["Quanto X fa crescere Y", "How much X makes Y grow"], min: -4, max: 4, step: .05, value: -1 },
                { id: "d", name: "d", title: ["Quanto Y fa crescere Y", "How much Y makes Y grow"], min: -4, max: 4, step: .05, value: .1 }
            ]
        },
        {
            icon: "diffusion", name: ["diffusione", "diffusion"], sliders: [
                { id: "mu", name: "μ", title: ["Diffusione di X", "Diffusion of X"], min: 0, max: 2, step: .05, value: 1, least: 0 },
                { id: "nu", name: "ν", title: ["Diffusione di Y", "Diffusion of Y"], min: 0, max: 2, step: .05, value: 0, least: 0 },
                { id: "noiseFactor2", icon: "noise", title: ["Rumore continuo nel tempo", "Noise continuously in time"], min: 0, max: 1, step: .01, value: 0, least: 0 }
            ]
        },
        {
            icon: "start", name: ["partenza", "start"], sliders: [
                { id: "numberOfCells", icon: "cells", title: ["Numero di cellule", "Number of cells"], min: 3, max: 200, step: 1, value: 100, least: 3, most: 1000 },
                { id: "eqX", name: "X", title: ["Concentrazione iniziale di X", "Initial concentration of X"], min: -1, max: 1, step: .05, value: 0 },
                { id: "eqY", name: "Y", title: ["Concentrazione iniziale di Y", "Initial concentration of Y"], min: -1, max: 1, step: .05, value: 0 },
                { id: "noiseFactor", icon: "noise", title: ["Rumore nella configurazione iniziale", "Noise in the initial configuration"], min: 0, max: .5, step: .005, value: .05, least: 0 }
            ]
        },
        {
            icon: "graph", name: ["grafico", "graph"], sliders: [
                { id: "verticalScale", icon: "height", title: ["Ingrandimento verticale", "Vertical scale"], min: 5, max: 1500, step: 5, value: 600, least: 1 },
                { id: "startingPosition", icon: "zero", title: ["Altezza dello zero nel grafico", "Height of zero in the graph"], min: 0, max: 1, step: .05, value: .5 },
                { id: "deltaTime", name: "dt", title: ["Durata di un passo", "Length of a step"], min: .005, max: .1, step: .005, value: .05, least: .0001 },
                { id: "maxTime", icon: "duration", title: ["Passi prima di ricominciare", "Steps before starting again"], min: 50, max: 3000, step: 50, value: 400, least: 1, endless: true }
            ]
        }
    ], changeRing);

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

        const { say } = language;
        const length = best.s == 0 ? "≫ 1" : (best.s >= Math.floor(numberOfCells / 2) ? say("breve", "short") :
            say("finita", "finite") + " (" + +(numberOfCells / best.s).toFixed(1) + say(" cellule)", " cells)"));
        const kind = best.isOscillating ? say("oscillatorio", "oscillatory") : say("stazionario", "stationary");
        const stability = best.growth > 1e-3 ? say("instabile", "unstable") :
            (best.growth < -1e-3 ? say("stabile", "stable") : say("al limite della stabilità", "at the edge of stability"));
        document.getElementById("ring-state").innerHTML = [kind, "λ " + length, stability].map(part => "<span>" + part + "</span>").join(" · ");
    }

    addExamples(ringExamples, [
        { icon: "beginning", name: ["iniziale", "initial"], values: {} },
        {
            icon: "together", name: ["λ ≫ 1", "λ ≫ 1"], title: ["Stazionario, lunghezza d'onda ≫ 1", "Stationary, wavelength ≫ 1"],
            values: {
                a: 1, b: 1, c: 1, d: 1, mu: .25, nu: .25, numberOfCells: 200,
                noiseFactor: .02, eqX: .2, eqY: .8, deltaTime: .005, maxTime: 400, verticalScale: 5, startingPosition: .1
            }
        },
        {
            icon: "swinging", name: ["λ ≫ 1, oscillante", "λ ≫ 1, oscillating"], title: ["Oscillatorio, lunghezza d'onda ≫ 1", "Oscillatory, wavelength ≫ 1"],
            values: {
                a: 1, b: 1, c: -1, d: 1, mu: .25, nu: .25, numberOfCells: 200,
                eqX: -.3, eqY: .3, maxTime: 120, verticalScale: 5
            }
        },
        {
            icon: "jagged", name: ["λ breve", "short λ"], title: ["Stazionario, lunghezza d'onda breve", "Stationary, short wavelength"],
            values: { a: -.75, b: 1, c: -1, d: .25, mu: 1, nu: 0, numberOfCells: 20, noiseFactor: .005, maxTime: 2400, verticalScale: 300 }
        },
        {
            icon: "waves", name: ["λ finita", "finite λ"], title: ["Stazionario, lunghezza d'onda finita", "Stationary, finite wavelength"],
            values: { a: -1.9, b: 2.5, c: -1.25, d: 1.6, mu: 1, nu: .5, maxTime: 600, verticalScale: 300 }
        }
    ], (values) => {
        ringControls.setAll(values);
        changeRing();
        ringModel.play();
    });

    language.write(describeRing);

    /*_______________________________________
    |   Tissue
    */

    const tissueExamples = document.getElementById("tissue-examples");

    const tissueControls = modelControls(document.getElementById("tissue-controls"), [
        {
            icon: "reaction", name: ["reazione", "reaction"], sliders: [
                { id: "feed", name: "f", title: ["Feed: quanta X arriva", "Feed: how much X comes in"], min: 0, max: .1, step: .001, value: .055, least: 0 },
                { id: "kill", name: "k", title: ["Kill: quanta Y va via", "Kill: how much Y goes away"], min: .03, max: .08, step: .0005, value: .062, least: 0 }
            ]
        },
        {
            icon: "diffusion", name: ["diffusione", "diffusion"], sliders: [
                { id: "mu", name: "μ", title: ["Diffusione di X", "Diffusion of X"], min: 0, max: 1, step: .05, value: 1, least: 0 },
                { id: "nu", name: "ν", title: ["Diffusione di Y", "Diffusion of Y"], min: 0, max: 1, step: .05, value: .5, least: 0 },
                { id: "noiseFactor2", icon: "noise", title: ["Rumore continuo nel tempo", "Noise continuously in time"], min: 0, max: .2, step: .01, value: .05, least: 0 }
            ]
        },
        {
            icon: "start", name: ["partenza", "start"], sliders: [
                { id: "numberOfCells", icon: "cells", title: ["Cellule per lato", "Cells on each side"], min: 20, max: 200, step: 10, value: 100, least: 5, most: 400 },
                { id: "eqX", name: "X", title: ["Concentrazione iniziale di X", "Initial concentration of X"], min: 0, max: 1, step: .05, value: 1, least: 0, most: 1 },
                { id: "eqY", name: "Y", title: ["Concentrazione iniziale di Y", "Initial concentration of Y"], min: 0, max: 1, step: .05, value: 0, least: 0, most: 1 },
                { id: "noiseFactor", icon: "noise", title: ["Rumore nella configurazione iniziale", "Noise in the initial configuration"], min: 0, max: 1, step: .05, value: .25, least: 0, most: 1 }
            ]
        },
        {
            icon: "time", name: ["tempo", "time"], sliders: [
                { id: "reps", icon: "speed", title: ["Passi per ogni immagine", "Steps for each picture"], min: 1, max: 20, step: 1, value: 5, least: 1, most: 100 },
                { id: "deltaTime", name: "Δt", title: ["Durata di un passo", "Length of a step"], min: .1, max: 1, step: .05, value: 1, least: .01, most: 1.2 },
                { id: "maxTime", icon: "duration", title: ["Passi prima di ricominciare", "Steps before starting again"], min: 500, max: 20000, step: 500, value: Infinity, least: 1, endless: true }
            ]
        }
    ], changeTissue);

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
            const options = valuesOf(tissueControls, [...tissueStart, ...tissueModelValues]);
            options.numberOfCells = Math.round(options.numberOfCells);
            options.reps = Math.round(options.reps);
            tissueModel.updatePlot(new cellsTissue(options));
        }
        tissueModel.drawCells();
    }

    addExamples(tissueExamples, [
        { icon: "seed", name: ["iniziale", "initial"], values: {} },
        { icon: "labyrinth", name: ["labirinto", "labyrinth"], values: { feed: .029, kill: .057, noiseFactor: .05, noiseFactor2: .01, reps: 10 } },
        { icon: "spots", name: ["macchie", "spots"], values: { feed: .03, kill: .062, noiseFactor: .05, noiseFactor2: .01, reps: 10 } },
        { icon: "holes", name: ["buchi", "holes"], values: { feed: .039, kill: .058, noiseFactor: .05, noiseFactor2: .01, reps: 10 } }
    ], (values) => {
        tissueControls.setAll(values);
        changeTissue();
        tissueModel.play();
    });

    // On theme change
    window.addEventListener("themechange", () => plots.forEach(plot => plot.drawCells()));
}

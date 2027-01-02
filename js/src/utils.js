/**
 * Sets a variable to a default value if undefined.
 * @param {*} variable Variable to check.
 * @param {*} defaultValue Default value.
 * @returns Returns the default value if the variable is undefined, hte variable itself if not.
 */
const toDefaultIfUndefined = (variable, defaultValue) => {
    return (typeof variable === 'undefined' ? defaultValue : variable);
}

/**
 * Constrains a variable into a [min, max] interval.
 * @param {*} value Input value.
 * @param {*} min Min value.
 * @param {*} max Max value.
 * @returns 
 */
const constrain = (value, min, max) => {
    return value > max ? max : (value < min ? min : value);
}

/**
 * Cache of CSS custom property values for the active theme.
 */
let themeColorCache = {};
window.addEventListener("themechange", () => {
    themeColorCache = {};
});

/**
 * Returns the resolved value of a CSS custom property for the current theme.
 * @param {String} name Name of a color, in the css.
 * @returns {String} The color in the current theme.
 */
const themeColor = (name) => {
    if (!(name in themeColorCache)) {
        themeColorCache[name] = getComputedStyle(document.documentElement).getPropertyValue("--" + name).trim();
    }
    return themeColorCache[name];
};

/**
 * Adds the button that changes how a plot looks. Its icon is the view it goes to.
 * @param {*} container Controls of the plot.
 * @param {Array} views The two views, the first one is there at the beginning: { icon, title: [Italian, English] }.
 * @param {Function} onChange Called with the index of the new view.
 */
const addViewButton = (container, views, onChange) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "view";

    let current = 0;
    const label = () => {
        const next = views[1 - current];
        button.innerHTML = icon(next.icon);
        button.title = language.say(...next.title);
        button.setAttribute("aria-label", button.title);
    }
    language.write(label);

    button.onclick = () => {
        current = 1 - current;
        label();
        onChange(current);
    };
    container.append(button);
}

/**
 * Animation of a plot, with its buttons. It waits while the plot is out of the window, and goes on when it's back.
 * @param {Number} idNumber Id of the plot.
 * @param {*} canvas Canvas of the plot.
 * @param {Function} step Computes and draws the next picture.
 */
const plotAnimation = (idNumber, canvas, step) => {

    /**
     * True if the animation is playing, false if paused.
     */
    let isPlaying = false;

    /**
     * True if the plot can be seen.
     */
    let isInView = false;

    /**
     * True while the next picture is waiting for its turn.
     */
    let isWaiting = false;

    const playPause = document.getElementById("play-pause-" + idNumber);
    const skip = document.getElementById("skip-" + idNumber);

    const run = () => {
        if (!isPlaying || !isInView || isWaiting) return;
        isWaiting = true;
        requestAnimationFrame(() => {
            isWaiting = false;
            if (!isPlaying || !isInView) return;
            step();
            run();
        });
    }

    const toggle = () => {
        isPlaying = !isPlaying;
        // Turns play button into pause and viceversa
        playPause.innerHTML = isPlaying ? "pause" : "play_arrow";
        run();
    }

    new IntersectionObserver((entries) => {
        isInView = entries[entries.length - 1].isIntersecting;
        run();
    }).observe(canvas);

    playPause.onclick = toggle;
    skip.onclick = step;

    document.addEventListener('keydown', (e) => {
        if (document.activeElement !== canvas) return;
        if (e.code === "KeyN") step();
        if (e.code === "KeyP") toggle();
    });

    language.write(() => {
        playPause.title = language.say("Avvia o ferma (P)", "Play or pause (P)");
        skip.title = language.say("Un passo avanti (N)", "One step forward (N)");
        const refresh = document.getElementById("refresh-" + idNumber);
        if (refresh !== null) refresh.title = language.say("Da capo", "Start again");
    });

    return {
        /**
         * Starts the animation, if it is paused.
         */
        play: () => {
            if (!isPlaying) toggle();
        }
    };
}

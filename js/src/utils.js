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
 * @param {String} name Name of a color, in the css.
 * @returns {String} The color in the current theme.
 */
const themeColor = (name) => getComputedStyle(document.documentElement).getPropertyValue("--" + name).trim();

/**
 * Adds a button that changes the shape of a plot.
 * @param {*} container Controls of the plot.
 * @param {String} onTitle What it does when it's off.
 * @param {String} offTitle What it does when it's on.
 * @param {Function} onChange Called with true when it goes on, false when it goes off.
 */
const addShapeButton = (container, onTitle, offTitle, onChange) => {
    let isOn = false;
    const button = document.createElement("button");
    button.type = "button";
    button.className = "material-icons button shape";

    const update = () => {
        button.textContent = isOn ? "show_chart" : "radio_button_unchecked";
        button.title = isOn ? offTitle : onTitle;
        button.setAttribute("aria-label", button.title);
    }
    update();

    button.onclick = () => {
        isOn = !isOn;
        update();
        onChange(isOn);
    }
    container.append(button);
    return button;
}

/**
 * Sliders for the two models at the end of the page.
 * @param {*} container Element where the sliders go.
 * @param {Object} groups Name of each group, and its sliders: { id, name, title, min, max, step, value }.
 *                        With "endless" the last position of the slider is infinity.
 * @param {Function} onChange Called with the id of what has changed.
 */
let modelControls = function (container, groups, onChange) {

    /**
     * Public methods.
     */
    let publicAPIs = {};

    /**
     * Slider and box of each value.
     */
    let inputs = new Map();

    Object.entries(groups).forEach(([name, sliders]) => {
        const group = document.createElement("fieldset");
        group.innerHTML = "<legend>" + name + "</legend>";

        sliders.forEach((slider) => {
            const label = document.createElement("label");
            label.title = slider.title;
            label.innerHTML = "<span>" + slider.name + "</span>"
                + "<input type='range'>"
                + "<input class='input-box' type='text' inputmode='decimal' maxlength='6'>";

            const [range, box] = label.querySelectorAll("input");
            range.min = slider.min;
            range.max = slider.max;
            range.step = slider.step;
            box.setAttribute("aria-label", slider.title);

            inputs.set(slider.id, { ...slider, range: range, box: box });

            range.oninput = () => {
                set(slider.id, slider.endless && +range.value == slider.max ? Infinity : +range.value);
                onChange(slider.id);
            };

            box.onchange = () => {
                // What is not a number leaves things as they are
                const text = box.value.trim().replace(",", ".");
                const value = slider.endless && /^(inf|∞)/.test(text) ? Infinity : parseFloat(text);
                set(slider.id, isNaN(value) ? inputs.get(slider.id).value : value);
                onChange(slider.id);
            };

            group.append(label);
            set(slider.id, slider.value);
        });

        container.append(group);
    });

    /**
     * Changes a value. In the box it can go past the ends of the slider, never below "least".
     * @param {String} id Id of the slider.
     * @param {Number} value New value.
     */
    function set(id, value) {
        const input = inputs.get(id);
        if (input.least !== undefined) value = Math.max(input.least, value);
        if (input.most !== undefined) value = Math.min(input.most, value);
        input.value = value;
        input.range.value = value == Infinity ? input.max : value;
        input.box.value = value == Infinity ? "∞" : +value.toFixed(4);

        // The part of the line before the handle has the color of the page
        const part = (input.range.value - input.min) / (input.max - input.min);
        input.range.style.setProperty("--part", part * 100 + "%");
    }

    /**
     * @param {String} id Id of the slider.
     * @returns {Number} Its value.
     */
    publicAPIs.get = (id) => inputs.get(id).value;

    /**
     * Changes many values at once: those that are not there go back to the first ones.
     * @param {Object} values New values.
     */
    publicAPIs.setAll = (values) => {
        inputs.forEach((input, id) => set(id, id in values ? values[id] : groupsValue(id)));
    }

    const groupsValue = (id) => Object.values(groups).flat().find(slider => slider.id === id).value;

    // Returns public methods
    return publicAPIs;
}

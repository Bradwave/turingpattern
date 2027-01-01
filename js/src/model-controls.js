/**
 * Sliders for the two models at the end of the page.
 * @param {*} container Element where the sliders go.
 * @param {Array} groups Groups of sliders: { icon, name, sliders }. A slider is { id, name, title, min, max, step, value },
 *                        where "name" is a letter, or there is an "icon". Names and titles are [Italian, English].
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

    groups.forEach(({ icon: groupIcon, name, sliders }) => {
        const group = document.createElement("fieldset");
        const legend = document.createElement("legend");
        group.append(legend);
        language.write(() => legend.innerHTML = icon(groupIcon) + language.say(...name));

        sliders.forEach((slider) => {
            const label = document.createElement("label");
            label.innerHTML = "<span>" + (slider.icon ? icon(slider.icon) : "<i>" + slider.name + "</i>") + "</span>"
                + "<input type='range'>"
                + "<input class='input-box' type='text' inputmode='decimal' maxlength='6'>";

            const [range, box] = label.querySelectorAll("input");
            range.min = slider.min;
            range.max = slider.max;
            range.step = slider.step;

            // What it is, near its name: with the mouse on it, or while it changes
            language.write(() => {
                const title = language.say(...slider.title);
                label.firstElementChild.dataset.title = title;
                range.setAttribute("aria-label", title);
                box.setAttribute("aria-label", title);
            });

            inputs.set(slider.id, { ...slider, range: range, box: box });

            // A finger that scrolls the page over a slider does not move it: it has to go to the side
            let finger = null;
            range.addEventListener("touchstart", (e) => {
                finger = { x: e.touches[0].clientX, y: e.touches[0].clientY, isSideways: false };
            }, { passive: true });
            range.addEventListener("touchmove", (e) => {
                const dx = Math.abs(e.touches[0].clientX - finger.x), dy = Math.abs(e.touches[0].clientY - finger.y);
                if (dx > 6 && dx > dy) finger.isSideways = true;
            }, { passive: true });
            ["touchend", "touchcancel"].forEach(name => range.addEventListener(name, () => finger = null));

            range.oninput = () => {
                if (finger && !finger.isSideways) {
                    // Back to where it was
                    set(slider.id, publicAPIs.get(slider.id));
                    return;
                }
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

    const groupsValue = (id) => groups.flatMap(group => group.sliders).find(slider => slider.id === id).value;

    // Returns public methods
    return publicAPIs;
}

/**
 * Interactive slider and numeric input controls for the ring and tissue models.
 * @param {HTMLElement} container Element where the slider groups are appended.
 * @param {Array<Object>} groups Groups of sliders: { icon, name, sliders }.
 *                               A slider is { id, name, icon, title, min, max, step, value, least, most, endless },
 *                               where names and titles are [Italian, English].
 * @param {Function} onChange Callback invoked with the id of the parameter that changed.
 */
let modelControls = function (container, groups, onChange) {

    /*_______________________________________
    |   General variables
    */

    /**
     * Public methods.
     */
    let publicAPIs = {};

    /**
     * Map from parameter id to its configuration and DOM inputs.
     */
    let inputs = new Map();

    /**
     * Default initial values indexed by parameter id.
     */
    let defaultValues = new Map();

    /*_______________________________________
    |   Control setup
    */

    /**
     * Updates a parameter's value and syncs its range slider, text box, and track fill.
     * Text box entries may exceed slider bounds, but are still clamped to [least, most].
     * @param {String} id Id of the parameter.
     * @param {Number} value New value.
     */
    function setValue(id, value) {
        const input = inputs.get(id);
        if (input.least !== undefined) value = Math.max(input.least, value);
        if (input.most !== undefined) value = Math.min(input.most, value);

        input.value = value;
        input.range.value = value === Infinity ? input.max : value;
        input.box.value = value === Infinity ? "∞" : +value.toFixed(4);

        // Fill the slider track up to the thumb
        const part = (input.range.value - input.min) / (input.max - input.min);
        input.range.style.setProperty("--part", part * 100 + "%");
    }

    /**
     * Builds the DOM elements and event listeners for a single slider row.
     * @param {Object} slider Slider configuration object.
     * @returns {HTMLLabelElement} The constructed label element.
     */
    function createSliderRow(slider) {
        const label = document.createElement("label");
        label.innerHTML = "<span>" + (slider.icon ? icon(slider.icon) : "<i>" + slider.name + "</i>") + "</span>"
            + "<input type='range'>"
            + "<input class='input-box' type='text' inputmode='decimal' maxlength='6'>";

        const [range, box] = label.querySelectorAll("input");
        range.min = slider.min;
        range.max = slider.max;
        range.step = slider.step;

        // Localized tooltip and accessibility labels
        language.write(() => {
            const title = language.say(...slider.title);
            label.firstElementChild.dataset.title = title;
            range.setAttribute("aria-label", title);
            box.setAttribute("aria-label", title);
        });

        inputs.set(slider.id, { ...slider, range: range, box: box });
        defaultValues.set(slider.id, slider.value);

        // Prevent vertical page scrolling over a slider from accidentally dragging it,
        // while still allowing stationary tap-to-jump and horizontal drags.
        let finger = null;
        range.addEventListener("touchstart", (e) => {
            finger = {
                x: e.touches[0].clientX,
                y: e.touches[0].clientY,
                initialValue: publicAPIs.get(slider.id),
                isSideways: false,
                isScrolling: false
            };
        }, { passive: true });

        range.addEventListener("touchmove", (e) => {
            if (!finger) return;
            const dx = Math.abs(e.touches[0].clientX - finger.x);
            const dy = Math.abs(e.touches[0].clientY - finger.y);

            if (!finger.isSideways && !finger.isScrolling) {
                if (dx > 6 && dx > dy) {
                    finger.isSideways = true;
                } else if (dy > 6 && dy >= dx) {
                    finger.isScrolling = true;
                    if (publicAPIs.get(slider.id) !== finger.initialValue) {
                        setValue(slider.id, finger.initialValue);
                        onChange(slider.id);
                    }
                }
            }
        }, { passive: true });

        const clearFinger = () => {
            finger = null;
        };
        range.addEventListener("touchend", clearFinger);
        range.addEventListener("touchcancel", clearFinger);

        range.oninput = () => {
            if (finger && finger.isScrolling) {
                setValue(slider.id, finger.initialValue);
                return;
            }
            const nextValue = slider.endless && +range.value === slider.max ? Infinity : +range.value;
            setValue(slider.id, nextValue);
            onChange(slider.id);
        };

        box.onchange = () => {
            // Invalid input restores the previous value without triggering onChange
            const text = box.value.trim().replace(",", ".");
            const parsedValue = slider.endless && /^(inf|∞)/.test(text) ? Infinity : parseFloat(text);
            if (isNaN(parsedValue)) {
                setValue(slider.id, inputs.get(slider.id).value);
                return;
            }
            setValue(slider.id, parsedValue);
            onChange(slider.id);
        };

        setValue(slider.id, slider.value);
        return label;
    }

    groups.forEach(({ icon: groupIcon, name, sliders }) => {
        const group = document.createElement("fieldset");
        const legend = document.createElement("legend");
        group.append(legend);
        language.write(() => {
            legend.innerHTML = icon(groupIcon) + language.say(...name);
        });

        sliders.forEach((slider) => {
            group.append(createSliderRow(slider));
        });

        container.append(group);
    });

    /*_______________________________________
    |   Public methods
    */

    /**
     * Returns the current numeric value of a parameter.
     * @param {String} id Id of the parameter.
     * @returns {Number} Current value.
     */
    publicAPIs.get = (id) => {
        return inputs.get(id).value;
    };

    /**
     * Updates multiple parameters at once; omitted parameters reset to their initial defaults.
     * @param {Object} values Map of parameter ids to new values.
     */
    publicAPIs.setAll = (values) => {
        inputs.forEach((_, id) => {
            setValue(id, id in values ? values[id] : defaultValues.get(id));
        });
    };

    // Returns public methods
    return publicAPIs;
};

/**
 * SVG icons for the interactive controls and model presets.
 * All icons share a 24x24 viewBox and consistent stroke styling.
 */
let icons = new function () {

    /*_______________________________________
    |   General variables
    */

    /**
     * Public methods.
     */
    let publicAPIs = {};

    /**
     * Builds an SVG path string for a circle centered at (x, y) with radius r.
     * @param {Number} x Center x-coordinate.
     * @param {Number} y Center y-coordinate.
     * @param {Number} r Circle radius.
     * @returns {String} SVG path data for the circle.
     */
    function circlePath(x, y, r) {
        return `M${x - r} ${y}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0Z`;
    }

    /**
     * Map of icon names to SVG path data.
     */
    const iconPaths = {
        // Views
        graph: "M3.5 4v16H21M6.5 13c1.6-6.500 3.200-6.500 4.800 0s3.200 6.500 4.800 0S19 8 20.500 8",
        ring: circlePath(12, 12, 8.5) + circlePath(12, 12, 4.5),
        square: "M4 4h16v16H4ZM9.300 4v16M14.700 4v16M4 9.300h16M4 14.700h16",
        torus: "M12 5c5.500 0 9.500 3.100 9.500 7s-4 7-9.500 7S2.500 15.900 2.500 12 6.500 5 12 5ZM7 10.800c1.200 2 2.900 2.900 5 2.900s3.800-.9 5-2.900M8.300 12.400c.9-1.300 2.100-1.900 3.700-1.900s2.800.6 3.700 1.900",
        // Groups
        reaction: "M9 3.500h6M10.300 3.500v6L5 18.300A1.500 1.500 0 0 0 6.300 20.500h11.400a1.500 1.500 0 0 0 1.300-2.200L13.700 9.500v-6M7.700 14.500h8.600",
        diffusion: circlePath(12, 12, 1.5) + "M12 7V2.500M9.800 4.700 12 2.500l2.200 2.200M12 17v4.500M9.800 19.300l2.200 2.200 2.200-2.200M7 12H2.500M4.700 9.800 2.500 12l2.200 2.200M17 12h4.500M19.300 9.800l2.200 2.200-2.200 2.200",
        start: "M6 21V4h12l-3 4.200 3 4.300H6",
        time: circlePath(12, 12, 8.5) + "M12 7v5l3.300 2",
        // Values
        noise: "M2.500 12l2-4 2.300 9 2.400-12 2.600 14 2.400-10 2.300 6 2-5 1.500 3 1.500-1",
        cells: circlePath(12, 5, 2.2) + circlePath(18.1, 8.500, 2.2) + circlePath(18.1, 15.500, 2.2) + circlePath(12, 19, 2.2) + circlePath(5.900, 15.500, 2.2) + circlePath(5.900, 8.500, 2.2),
        height: "M12 3.500v17M8.500 7 12 3.500 15.500 7M8.500 17l3.500 3.500 3.500-3.500",
        zero: "M4 3.500v17M4 12h4M11 12h3.500M17.500 12H21",
        duration: "M6.500 3.500h11M6.500 20.500h11M8 3.500c0 5.500 8 5.500 8 17M16 3.500c0 5.500-8 5.500-8 17",
        speed: "M4 6l7.500 6L4 18ZM12.500 6l7.500 6-7.500 6Z",
        // Examples
        beginning: "M12 4v16" + circlePath(12, 12, 2.2) + "M4 12h3M17 12h3",
        together: "M3 17h18M12 13.500v-9M9 7.500l3-3 3 3",
        swinging: "M3 12h18M12 8.500v-6M9.800 4.700 12 2.500l2.200 2.200M12 15.500v6M9.800 19.300l2.200 2.200 2.200-2.200",
        jagged: "M3 16.500 5.300 7.500l2.200 9 2.300-9 2.200 9 2.300-9 2.200 9 2.300-9 2.200 9",
        waves: "M2.500 12c1.600-7 3.200-7 4.800 0s3.200 7 4.800 0 3.200-7 4.800 0 3.200 7 4.800 0",
        seed: "M4 4h16v16H4ZM10 10h4v4h-4Z",
        labyrinth: "M4 4h16v16H8v-4h8V8H4M4 12h8M4 16v4",
        spots: circlePath(7, 7, 2.300) + circlePath(16.500, 6, 1.700) + circlePath(12.500, 12.500, 2.300) + circlePath(5.500, 16.500, 1.700) + circlePath(18, 17.500, 2.300),
        holes: "M4 4h16v16H4Z" + circlePath(9, 9, 1.700) + circlePath(15.500, 10.500, 1.700) + circlePath(10.500, 15.500, 1.700)
    };

    /**
     * Returns the inline SVG markup for a named icon.
     * @param {String} name Name of the icon.
     * @returns {String} The icon as an HTML SVG string.
     */
    publicAPIs.get = (name) => {
        return `<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="${iconPaths[name]}"/></svg>`;
    };

    // Returns public methods
    return publicAPIs;
};

/**
 * Shorthand helper returning the inline SVG markup for a named icon.
 * @param {String} name Name of the icon.
 * @returns {String} The icon as an HTML SVG string.
 */
const icon = icons.get;

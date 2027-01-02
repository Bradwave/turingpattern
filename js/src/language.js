/**
 * Italian and English language controller.
 * In index.html, each Italian element is followed by its English counterpart with lang="en"
 * and formula placeholders such as {1}, which are populated from the Italian element.
 * The page defaults to Italian, or English when "?lang=en" is passed, and remembers the last choice.
 */
let language = new function () {

    /*_______________________________________
    |   General variables
    */

    /**
     * Public methods.
     */
    let publicAPIs = {};

    const STORAGE_KEY = "turingpattern-language";
    const root = document.documentElement;
    const FORMULA_PATTERN = /\\\[[^]*?\\\]|\\begin\{equation\}[^]*?\\end\{equation\}|\$[^$]+\$/g;

    /**
     * Words inside LaTeX formulas that need translation between Italian and English.
     */
    const formulaWords = {
        "\\text{reazione}": "\\text{reaction}",
        "\\text{diffusione}": "\\text{diffusion}",
        "\\text{distanza}": "\\text{distance}",
        "\\text{da'eq.}": "\\text{from eq.}"
    };

    /**
     * Page elements paired with their Italian and English HTML: { element, it, en }.
     */
    let texts = [];

    /**
     * Callbacks invoked whenever the active language changes.
     */
    let writers = [];

    /**
     * Serialized promise chain for in-flight language switches.
     */
    let changing = Promise.resolve();

    /**
     * Reads the saved language preference from localStorage.
     * @returns {String|null} Saved language code, or null if unavailable.
     */
    function getSavedLanguage() {
        try {
            return localStorage.getItem(STORAGE_KEY);
        } catch (err) {
            return null;
        }
    }

    const requestedLanguage = new URLSearchParams(location.search).get("lang");
    root.lang = (requestedLanguage || getSavedLanguage()) === "en" ? "en" : "it";

    /**
     * Returns the string matching the current language.
     * @param {String} it Italian text.
     * @param {String} en English text.
     * @returns {String} Text in the active language.
     */
    publicAPIs.say = (it, en) => {
        return root.lang === "en" ? en : it;
    };

    /**
     * Runs a writer callback immediately and again on every language switch.
     * @param {Function} writer Callback that updates localized UI elements.
     */
    publicAPIs.write = (writer) => {
        writers.push(writer);
        writer();
    };

    /**
     * Translates words inside a LaTeX formula from Italian to English.
     * @param {String} formula Raw LaTeX formula string.
     * @returns {String} Translated LaTeX formula string.
     */
    function translateFormula(formula) {
        return Object.entries(formulaWords).reduce(
            (translated, [italianWord, englishWord]) => translated.replaceAll(italianWord, englishWord),
            formula
        );
    }

    /**
     * Collects paired Italian/English elements and removes the duplicate English DOM nodes.
     */
    function findTexts() {
        texts = [...document.querySelectorAll("main [lang=en]")].map((translation) => {
            const element = translation.previousElementSibling;
            const it = element.innerHTML;
            const formulas = it.match(FORMULA_PATTERN) || [];
            const en = translation.innerHTML.replace(/\{(\d+)\}/g, (_, number) => {
                const formula = formulas[number - 1];
                return formula !== undefined ? translateFormula(formula) : "";
            });
            translation.remove();
            return { element, it, en };
        });
    }

    /**
     * Applies the current language HTML to all collected elements.
     */
    function showTexts() {
        texts.forEach((text) => {
            text.element.innerHTML = text[root.lang];
        });
    }

    /**
     * Toggles the active language, re-typesets only translated elements, and preserves scroll position.
     */
    async function changeLanguage() {
        const anchorEntry = texts.find((text) => text.element.getBoundingClientRect().bottom > 0) || texts[texts.length - 1];
        const anchorElement = anchorEntry ? anchorEntry.element : null;
        const anchorTop = anchorElement ? anchorElement.getBoundingClientRect().top : 0;

        root.lang = root.lang === "en" ? "it" : "en";
        try {
            localStorage.setItem(STORAGE_KEY, root.lang);
        } catch (err) {
            // Storage unavailable; keep language for this session only
        }

        const elements = texts.map((text) => text.element);
        const math = window.MathJax;
        if (math?.startup?.promise) {
            await math.startup.promise;
            math.typesetClear(elements);
            math.texReset();
        }

        showTexts();
        writers.forEach((writer) => writer());
        dispatchEvent(new Event("languagewritten"));

        if (math?.typesetPromise) {
            await math.typesetPromise(elements);
            fitFormulas();
        }

        if (anchorElement) {
            scrollBy({ top: anchorElement.getBoundingClientRect().top - anchorTop, behavior: "instant" });
        }
    }

    /**
     * Initializes language pairs and buttons. Called before MathJax typesets the page.
     */
    publicAPIs.start = () => {
        findTexts();
        if (root.lang === "en") {
            showTexts();
        }

        const languageButton = document.getElementById("language");
        languageButton.onclick = (event) => {
            changing = changing.then(changeLanguage).catch((err) => {
                console.error("Language switch failed:", err);
            });
            if (event.detail) languageButton.blur();
        };

        publicAPIs.write(() => {
            // Label shows the language the button switches to
            languageButton.textContent = publicAPIs.say("en", "it");
            languageButton.title = publicAPIs.say("English", "Italiano");
        });

        document.querySelectorAll("button[data-en]").forEach((button) => {
            const italianTitle = button.title;
            publicAPIs.write(() => {
                button.title = publicAPIs.say(italianTitle, button.dataset.en);
                button.setAttribute("aria-label", button.title);
            });
        });
    };

    // Returns public methods
    return publicAPIs;
};

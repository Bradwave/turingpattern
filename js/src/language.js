/**
 * Italian and English. In index.html every Italian paragraph is followed by the English one, with lang="en" and
 * the number of a formula, like {1}, instead of the formula: it's taken from the Italian paragraph.
 * The page starts in Italian, or in English with "?lang=en" in the address. Then it remembers the last choice.
 */
const language = new function () {

    /**
     * Public methods.
     */
    let publicAPIs = {};

    const KEY = "turingpattern-language";
    const root = document.documentElement;

    const FORMULA = /\\\[[^]*?\\\]|\\begin\{equation\}[^]*?\\end\{equation\}|\$[^$]+\$/g;

    /**
     * Words inside the formulas.
     */
    const formulaWords = {
        "\\text{reazione}": "\\text{reaction}",
        "\\text{diffusione}": "\\text{diffusion}",
        "\\text{distanza}": "\\text{distance}",
        "\\text{da'eq.}": "\\text{from eq.}"
    };

    /**
     * Elements of the page with their text in both languages: { element, it, en }.
     */
    let texts = [];

    /**
     * What has to be written again when the language changes.
     */
    let writers = [];

    /**
     * The change that is going on: the next one waits for it.
     */
    let changing = Promise.resolve();

    const asked = new URLSearchParams(location.search).get("lang");
    const saved = () => { try { return localStorage.getItem(KEY); } catch (e) { return null; } };
    root.lang = (asked || saved()) === "en" ? "en" : "it";

    /**
     * @returns {String} One of the two texts.
     */
    publicAPIs.say = (it, en) => root.lang === "en" ? en : it;

    /**
     * Writes something now, and again at every change of language.
     * @param {Function} writer
     */
    publicAPIs.write = (writer) => {
        writers.push(writer);
        writer();
    }

    /**
     * Finds the pairs of paragraphs, and takes the English ones out of the page.
     */
    function findTexts() {
        texts = [...document.querySelectorAll("main [lang=en]")].map(translation => {
            const element = translation.previousElementSibling;
            const it = element.innerHTML;
            const formulas = it.match(FORMULA) || [];
            const en = translation.innerHTML.replace(/\{(\d+)\}/g, (_, number) =>
                Object.entries(formulaWords).reduce((formula, [a, b]) => formula.replace(a, b), formulas[number - 1]));
            translation.remove();
            return { element, it, en };
        });
    }

    const showTexts = () => texts.forEach(text => text.element.innerHTML = text[root.lang]);

    /**
     * Changes the language, and keeps in view what was there.
     */
    async function change() {
        const inView = texts.find(text => text.element.getBoundingClientRect().bottom > 0).element;
        const top = inView.getBoundingClientRect().top;

        root.lang = root.lang === "en" ? "it" : "en";
        try { localStorage.setItem(KEY, root.lang); } catch (e) { /* only for now */ }

        // The formulas are written again from the first number
        const math = window.MathJax;
        if (math?.startup?.promise) {
            await math.startup.promise;
            math.typesetClear();
            math.texReset();
        }
        showTexts();
        writers.forEach(writer => writer());
        dispatchEvent(new Event("languagewritten"));
        if (math?.typesetPromise) {
            await math.typesetPromise();
            fitFormulas();
        }
        scrollBy({ top: inView.getBoundingClientRect().top - top, behavior: "instant" });
    }

    /**
     * To be called at the end of the page, before MathJax looks for the formulas.
     */
    publicAPIs.start = () => {
        findTexts();
        if (root.lang === "en") showTexts();

        const button = document.getElementById("language");
        button.onclick = (e) => {
            changing = changing.then(change);
            if (e.detail) button.blur();
        };
        publicAPIs.write(() => {
            // The language it goes to
            button.textContent = publicAPIs.say("en", "it");
            button.title = publicAPIs.say("English", "Italiano");
        });

        document.querySelectorAll("button[data-en]").forEach(button => {
            const it = button.title;
            publicAPIs.write(() => {
                button.title = publicAPIs.say(it, button.dataset.en);
                button.setAttribute("aria-label", button.title);
            });
        });
    }

    // Returns public methods
    return publicAPIs;
}

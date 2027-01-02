// patch all methods
seamless.polyfill();

/**
 * Presentation mode controller.
 */
let presentationController = new function () {

    /*_______________________________________
    |   Presentation config
    */

    /**
     * Index of the currently selected slide.
     */
    let currentSlideIndex = 0;

    /**
     * Ture if presentation mode is active, false otherwise.
     */
    let presentationMode = false;

    /*_______________________________________
    |   HTML elements
    */

    /**
     * Slides div elements.
     */
    let slides;

    /**
     * Play presentation button.
     */
    let presentationPlay;

    /**
     * Pause presentation button.
     */
    let presentationPause;

    /**
     * Presentation controls panel.
     */
    let presentationControls;

    /**
     * Progress bar div element.
     */
    let progressBar;

    document.addEventListener("DOMContentLoaded", function (e) {

        // Initializes HTML elements and listeners
        initHTMLComponents();

        // Get the location hash property
        let hash = location.hash;

        // Executes if the hash exists, meaning the presentation was ongoing
        if (hash) {
            // Sets the current slide to the hash value
            currentSlideIndex = parseInt(hash.substr(1));
            presentationMode = true;
        }
    });

    window.onload = () => {
        // Removes the spinning loader
        document.getElementById("loading-container").remove();
        // Makes page content visible 
        document.getElementById("page-container").style = "visibility: visible; opacity: 1;";

        if (presentationMode) {
            // Start the presentation
            togglePresentation(true);
        }
    }

    /**
     * Initializes the HTML elements and their listeners
     */
    function initHTMLComponents() {

        // Gets the slide div elements
        slides = [...document.getElementsByClassName("slide")];

        // Gets the presentation controls elements and the progress bar
        presentationPlay = document.getElementById("presentation-play");
        presentationPause = document.getElementById("presentation-pause");
        presentationControls = document.getElementById("presentation-controls");
        progressBar = document.getElementById("progress-bar");

        presentationPlay.onclick = () => {
            // Starts the presentation
            togglePresentation(true);
        };

        presentationPause.onclick = () => {
            // Pauses the presentation
            togglePresentation(false);
        };

        document.getElementById("next").onclick = () => {
            // Moves to next slide
            nextSlide();
        };

        document.getElementById("previous").onclick = () => {
            // Moves to previous slide
            previousSlide();
        };

        listenToSwipes();

        // Every slide is in the history of the browser: going back and forward shows it, with its place in the bar
        window.addEventListener("hashchange", () => {
            const index = parseInt(location.hash.substring(1));
            if (isNaN(index)) {
                // Back to before the presentation
                if (presentationMode) togglePresentation(false);
            } else if (!presentationMode || index != currentSlideIndex) {
                currentSlideIndex = Math.min(Math.max(index, 0), slides.length - 1);
                togglePresentation(true);
            }
        });

        document.addEventListener('keydown', (e) => {
            const target = e.target;
            if (target && (target.tagName === "INPUT" || target.tagName === "TEXTAREA" || target.tagName === "SELECT" || target.isContentEditable)) {
                return;
            }
            switch (e.code) {
                case "KeyS":
                    // Toggles the presentation on and off
                    togglePresentation(!presentationMode);
                    break;
                case "ArrowRight":
                    // Moves to next slide
                    nextSlide();
                    break;
                case "ArrowLeft":
                    // Moves to previous slide
                    previousSlide();
                    break;
                default:
                    break;
            }
        });
    }

    /**
     * What a finger uses in another way: a swipe that starts here does not change the slide.
     */
    const USED_BY_FINGERS = "button, a, .button, .tooltip, input, canvas.as-torus";

    /**
     * Changes the slide with a swipe to the side.
     */
    function listenToSwipes() {
        // Where the finger started, null if it can't be a swipe
        let start = null;

        document.addEventListener("touchstart", (e) => {
            const { clientX: x, clientY: y } = e.touches[0];
            // Two fingers zoom, and in a zoomed page one finger moves it. From the edges the browser goes back
            const canSwipe = presentationMode && e.touches.length == 1 && (window.visualViewport?.scale ?? 1) < 1.05
                && x > 20 && x < window.innerWidth - 20 && !e.target.closest(USED_BY_FINGERS);
            start = canSwipe ? { x, y, time: e.timeStamp } : null;
        }, { passive: true });

        document.addEventListener("touchend", (e) => {
            if (!start) return;
            const dx = e.changedTouches[0].clientX - start.x, dy = e.changedTouches[0].clientY - start.y;
            // Fast, long enough, and clearly to the side: everything else is scrolling
            if (e.timeStamp - start.time < 700 && Math.abs(dx) > 50 && Math.abs(dx) > 2 * Math.abs(dy)) {
                dx < 0 ? nextSlide() : previousSlide();
            }
            start = null;
        }, { passive: true });

        document.addEventListener("touchcancel", () => start = null);
    }

    /**
     * Starts or pauses the presentation.
     * @param {boolean} isActive Starts if true, pauses otherwise.
     */
    function togglePresentation(isActive) {
        presentationMode = isActive;

        // Shows or hides the controls for the presentation
        presentationControls.style.opacity = presentationMode ? "1" : "0";
        presentationPlay.hidden = presentationMode;
        presentationPause.hidden = !presentationMode;

        if (presentationMode) {
            // If presentation mode is active, updates the slides
            updateSlides();

            // Sets the hash as the currently selected slide index
            window.location.hash = currentSlideIndex;
        } else {
            // Shows all the slides
            slides.forEach(slide => {
                slide.style.opacity = "1";
            });

            // Deletes the hash
            history.replaceState("", "", location.pathname + location.search);
        }
    }

    /**
     * Moves to next slide.
     */
    function nextSlide() {
        // When presentation mode is active, increases the slide index
        if (presentationMode) {
            // Loops through to first slide if necessary
            if (++currentSlideIndex > slides.length - 1) {
                currentSlideIndex = 0;
            }
            updateSlides();
        }
    }

    /**
     * Moves to previous slide.
     */
    function previousSlide() {
        // When presentation mode is active, decreases the slide index
        if (presentationMode) {
            // Loops through to last slide if necessary
            if (--currentSlideIndex < 0) {
                currentSlideIndex = slides.length - 1;
            }
            updateSlides();
        }
    }

    /**
     * Updates the slides.
     */
    function updateSlides() {
        // Sets the hash to the currently selected slide index
        window.location.hash = currentSlideIndex;

        // Fades each slide, aside from the currently selected one
        for (let i = 0; i < slides.length; i++) {
            slides[i].style.opacity = i == currentSlideIndex ? "1" : ".075";
        }

        // Updates the progress bar
        progressBar.style.width = currentSlideIndex / (slides.length - 1) * 100 + "%";

        // Scrolls to the correct slide position
        setTimeout(() => {
            slides[currentSlideIndex].scrollIntoView({
                behavior: 'smooth',
                block: slides[currentSlideIndex].offsetHeight > window.innerHeight ? 'start' : 'center'
            });
        }, 0);
    }
}
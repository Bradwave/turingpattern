/**
 * Shared dark/light theme and fullscreen controller across Bradwave apps.
 *
 * Usage:
 *   <script src=".../theme.js"></script> in <head> (add data-default="dark" for dark-first apps)
 *   <button data-view="theme"></button> and <button data-view="full"></button>
 *
 * Canvases and scripts listen to the "themechange" event on window.
 */
let themeManager = new function () {

    const STORAGE_KEY = "bradwave-theme";
    const root = document.documentElement;
    const defaultTheme = document.currentScript ? document.currentScript.dataset.default : "";
    const darkMediaQuery = window.matchMedia("(prefers-color-scheme: dark)");

    const ICONS = {
        dark: "M20 14.5A8.5 8.5 0 0 1 9.5 4 8.5 8.5 0 1 0 20 14.5Z",
        light: "M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8ZM12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4",
        enter: "M4 9V4H9M15 4H20V9M20 15V20H15M9 20H4V15",
        leave: "M9 4V9H4M20 9H15V4M15 20V15H20M4 15H9V20"
    };

    function getSavedTheme() {
        try {
            return localStorage.getItem(STORAGE_KEY);
        } catch (err) {
            return null;
        }
    }

    function getPreferredTheme() {
        return getSavedTheme() || defaultTheme || (darkMediaQuery.matches ? "dark" : "light");
    }

    function getViewButtons(view) {
        return document.querySelectorAll('button[data-view="' + view + '"]');
    }

    function setButtonIcon(view, iconName, labelText) {
        let buttons = getViewButtons(view);
        let svgMarkup = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="' + ICONS[iconName] + '"/></svg>';
        for (let i = 0; i < buttons.length; i++) {
            buttons[i].innerHTML = svgMarkup;
            buttons[i].title = labelText;
            buttons[i].setAttribute("aria-label", labelText);
        }
    }

    function updateThemeButtons() {
        if (document.readyState === "loading") return;
        let isDark = root.dataset.theme === "dark";
        setButtonIcon("theme", isDark ? "light" : "dark", isDark ? "Light theme" : "Dark theme");
    }

    function updateFullscreenButtons() {
        if (document.readyState === "loading") return;
        let isFull = Boolean(document.fullscreenElement);
        setButtonIcon("full", isFull ? "leave" : "enter", isFull ? "Leave full screen" : "Full screen");
    }

    function applyTheme(theme) {
        if (root.dataset.theme === theme) return;
        root.dataset.theme = theme;
        updateThemeButtons();
        window.dispatchEvent(new Event("themechange"));
    }

    function bindButton(view, action) {
        let buttons = getViewButtons(view);
        for (let i = 0; i < buttons.length; i++) {
            let button = buttons[i];
            button.type = "button";
            button.addEventListener("click", function (event) {
                event.stopPropagation();
                action();
                if (event.detail) button.blur();
            });
        }
    }

    applyTheme(getPreferredTheme());

    darkMediaQuery.addEventListener("change", function () {
        applyTheme(getPreferredTheme());
    });

    window.addEventListener("storage", function (event) {
        if (event.key === STORAGE_KEY) {
            applyTheme(getPreferredTheme());
        }
    });

    document.addEventListener("fullscreenchange", updateFullscreenButtons);

    document.addEventListener("DOMContentLoaded", function () {
        updateThemeButtons();
        updateFullscreenButtons();

        bindButton("theme", function () {
            let nextTheme = root.dataset.theme === "dark" ? "light" : "dark";
            try {
                localStorage.setItem(STORAGE_KEY, nextTheme);
            } catch (err) {
                // Storage unavailable; keep theme for this session only
            }
            applyTheme(nextTheme);
        });

        bindButton("full", function () {
            if (document.fullscreenElement) {
                document.exitFullscreen();
            } else {
                root.requestFullscreen().catch(function () {
                    // Fullscreen request denied; nothing to do
                });
            }
        });

        if (!document.fullscreenEnabled) {
            let fullButtons = getViewButtons("full");
            for (let i = 0; i < fullButtons.length; i++) {
                fullButtons[i].hidden = true;
            }
        }
    });
};

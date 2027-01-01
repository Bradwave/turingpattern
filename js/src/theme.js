// The same file in all the older apps: dark and light theme, and full screen.
//   <script src="…/theme.js"></script> in the head, so the page never flashes in the wrong theme;
//       data-default="dark" for the apps born dark, otherwise the first visit follows the device
//   <button data-view="theme"></button> and <button data-view="full"></button> anywhere: they get icon and action here
// The look is in the CSS of each app, under :root[data-theme="dark"] (or "light"). The canvases redraw on "themechange".
{
    const KEY = 'bradwave-theme'; // same name as in bradwave.github.io
    const root = document.documentElement, born = document.currentScript.dataset.default;
    const device = matchMedia('(prefers-color-scheme: dark)');
    const ICONS = {
        dark: 'M20 14.5A8.5 8.5 0 0 1 9.5 4 8.5 8.5 0 1 0 20 14.5Z',
        light: 'M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8ZM12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4',
        enter: 'M4 9V4H9M15 4H20V9M20 15V20H15M9 20H4V15',
        leave: 'M9 4V9H4M20 9H15V4M15 20V15H20M4 15H9V20'
    };

    const saved = () => { try { return localStorage.getItem(KEY); } catch (e) { return null; } };
    const wanted = () => saved() || born || (device.matches ? 'dark' : 'light');
    const buttons = view => document.querySelectorAll(`button[data-view="${view}"]`);

    function label(view, icon, words) {
        for (const button of buttons(view)) {
            button.innerHTML = `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${ICONS[icon]}"/></svg>`;
            button.title = words;
            button.setAttribute('aria-label', words);
        }
    }
    const say = language.say; // here the page has two languages: see language.js
    const labels = () => {
        const dark = root.dataset.theme === 'dark', full = document.fullscreenElement;
        label('theme', dark ? 'light' : 'dark', dark ? say('Tema chiaro', 'Light theme') : say('Tema scuro', 'Dark theme'));
        label('full', full ? 'leave' : 'enter', full ? say('Esci da schermo intero', 'Leave full screen') : say('Schermo intero', 'Full screen'));
    };

    function apply(theme) {
        if (root.dataset.theme === theme) return;
        // At once: with "* { transition }" every element would wait for the one around it, one after the other
        const still = document.createElement('style');
        still.textContent = '*, *::before, *::after { transition: none !important; }';
        root.append(still);
        root.dataset.theme = theme;
        labels();
        dispatchEvent(new Event('themechange'));
        root.offsetWidth; // the new colors are in place
        requestAnimationFrame(() => still.remove());
    }

    apply(wanted());
    device.addEventListener('change', () => apply(wanted()));
    addEventListener('storage', e => { if (e.key === KEY) apply(wanted()); });
    document.addEventListener('fullscreenchange', labels);
    addEventListener('languagewritten', labels);

    document.addEventListener('DOMContentLoaded', () => {
        labels();
        const on = (view, action) => {
            for (const button of buttons(view)) {
                button.type = 'button';
                button.addEventListener('click', e => {
                    e.stopPropagation(); // in some apps a click anywhere does something
                    action();
                    if (e.detail) button.blur(); // with the mouse: or the space bar would press it again
                });
            }
        };
        on('theme', () => {
            const theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
            try { localStorage.setItem(KEY, theme); } catch (e) { /* only for now */ }
            apply(theme);
        });
        on('full', () => {
            if (document.fullscreenElement) document.exitFullscreen();
            else root.requestFullscreen().catch(() => { /* refused: nothing to do */ });
        });
        if (!document.fullscreenEnabled) for (const button of buttons('full')) button.hidden = true; // iPhone
    });
}

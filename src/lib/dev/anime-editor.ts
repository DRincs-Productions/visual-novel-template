/**
 * Helpers for the [Anime.js editor](https://animejs.com/editor) (`@animatorkit/editor`), loaded by
 * its Vite plugin during `vite dev` only.
 *
 * The editor exposes `showEditor()`, but neither a way to hide it nor its visibility: it renders
 * its own "Hide the editor" button only while it is visible, so these helpers rely on that button.
 */

declare global {
    interface Window {
        /** Shows the Anime.js editor, defined only while `vite dev` loads it. */
        showEditor?: () => void;
    }
}

const STARTED_HIDDEN_KEY = "anime-editor-started-hidden";

/** Whether `vite dev` loaded the Anime.js editor. */
export function isAnimeEditorAvailable(): boolean {
    return typeof window.showEditor === "function";
}

/**
 * The editor's own "Hide the editor" button, present only while the editor is visible. In docked
 * mode the editor lives in the top window and the game in an iframe, so look there.
 */
export function findHideAnimeEditorButton(): HTMLButtonElement | null {
    try {
        return (window.top ?? window).document.querySelector<HTMLButtonElement>(
            'button[title^="Hide the editor"]',
        );
    } catch {
        // The top window has another origin: the editor cannot be there.
        return null;
    }
}

/**
 * Hides the editor once per browser tab, as soon as it appears. The editor then remembers its own
 * visibility for the rest of the tab session, so a reload keeps what the developer chose.
 */
export function hideAnimeEditorAtStart(timeoutMs = 10_000) {
    if (sessionStorage.getItem(STARTED_HIDDEN_KEY)) return;
    const startedAt = Date.now();
    const id = window.setInterval(() => {
        const button = findHideAnimeEditorButton();
        if (button) {
            button.click();
            sessionStorage.setItem(STARTED_HIDDEN_KEY, "true");
        }
        if (button || Date.now() - startedAt > timeoutMs) window.clearInterval(id);
    }, 100);
}

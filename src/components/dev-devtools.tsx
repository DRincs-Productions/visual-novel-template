import { Button } from "@/components/ui/button";
import { findHideAnimeEditorButton, isAnimeEditorAvailable } from "@/lib/dev/anime-editor";
import { TanStackDevtools } from "@tanstack/react-devtools";
import { hotkeysDevtoolsPlugin } from "@tanstack/react-hotkeys-devtools";
import { ReactQueryDevtoolsPanel } from "@tanstack/react-query-devtools";
import { TanStackRouterDevtoolsPanel } from "@tanstack/react-router-devtools";
import { useEffect, useState } from "react";

const HIDDEN_HEADER_CONTROLS = `[data-testid="tsd-tab-marketplace"], [data-testid="tsd-tab-seo"], [data-testid="workbench-collapse-toggle"] { display: none; }`;

export default function DevDevtools() {
    return (
        <>
            {/* TanStack Devtools has no option to hide these header controls, which a game does not need:
                the Marketplace and SEO tabs, and the toggle that folds the plugin strip. */}
            <style>{HIDDEN_HEADER_CONTROLS}</style>
            <TanStackDevtools
                config={{
                    // First session only: start as a slim tab docked to the right edge, near the top.
                    // Once the trigger is moved, the position saved in local storage wins.
                    triggerEdge: "right",
                    triggerCoords: { x: 100, y: 15 },
                    customTrigger: (
                        <img
                            src="/icon.png"
                            alt="Open the devtools"
                            className="size-10 rounded-full bg-white p-1 shadow-md"
                            draggable={false}
                        />
                    ),
                }}
                plugins={[
                    {
                        name: "Anime.js editor",
                        render: <AnimeEditorPanel />,
                    },
                    {
                        name: "UI screens",
                        render: <TanStackRouterDevtoolsPanel />,
                    },
                    { ...hotkeysDevtoolsPlugin(), name: "Hotkeys" },
                    {
                        name: "UI cache",
                        render: <ReactQueryDevtoolsPanel />,
                    },
                ]}
            />
        </>
    );
}

/**
 * Devtools panel that shows or hides the [Anime.js editor](https://animejs.com/editor), loaded by
 * its Vite plugin during `vite dev`.
 */
function AnimeEditorPanel() {
    const available = isAnimeEditorAvailable();
    const [visible, setVisible] = useState(() => findHideAnimeEditorButton() !== null);

    useEffect(() => {
        if (!available) return;
        // Also follows Ctrl + ; and the editor's own buttons.
        const id = window.setInterval(() => setVisible(findHideAnimeEditorButton() !== null), 300);
        return () => window.clearInterval(id);
    }, [available]);

    const toggle = () => {
        if (visible) findHideAnimeEditorButton()?.click();
        else window.showEditor?.();
        setVisible(!visible);
    };

    return (
        <div className="flex flex-col items-start gap-3 p-4 text-sm">
            <p>
                Tune the timing, easing and keyframes of Anime.js animations while the game runs,
                then save them back to the source code.
            </p>
            {available ? (
                <Button onClick={toggle}>
                    {visible ? "Hide the Anime.js editor" : "Show the Anime.js editor"}
                </Button>
            ) : (
                <p>The Anime.js editor is not loaded. Start the game with `vite dev`.</p>
            )}
            <p className="opacity-70">
                Ctrl + ; shows or hides the editor. It lists only animations with a literal id, for
                example <code>canvas.animate("james", {'{ x: 300, id: "james x" }'})</code>.
            </p>
        </div>
    );
}

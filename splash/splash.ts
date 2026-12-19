/// <reference types="vite/client" />
// Custom startup screen of the desktop build (Roves): the Roves loading screen while the game
// loads, then the Pixi'VN icon and logo animate in, pulse gently while the game is
// still getting ready, and leave with an animation. Edit it or delete it freely: without
// the `splash` input of the release workflow the game starts with the plain Roves screen.
// Docs: https://roves.pixi-vn.com/docs/roves-api/splash
import { defineSplash } from "@drincs/roves-api/splash";
import iconUrl from "./icon.svg";
import logoUrl from "./logo.png";

/** Same colour as the Roves startup screen, so the hand-off does not flash. */
const BACKGROUND = "#141418";
/** How long the icon and logo stay at least, once fully shown. */
const MIN_SHOWN_MS = 1800;
/** While the game is still getting ready, a pulse every so often shows it is alive. */
const PULSE_EVERY_MS = 1600;

const SPRING = "cubic-bezier(0.34, 1.56, 0.64, 1)";
const EASE_OUT = "cubic-bezier(0.22, 1, 0.36, 1)";
const EASE_IN = "cubic-bezier(0.55, 0, 1, 0.45)";
const EASE_IN_OUT = "cubic-bezier(0.45, 0, 0.55, 1)";

export default defineSplash({
    // The usual Roves screen until the page is loaded; released by show().
    native: { mode: "roves" },
    holdNative: true,

    async show(ctx) {
        ctx.root.innerHTML = `
            <style>
                :host {
                    display: grid;
                    place-items: center;
                    background: ${BACKGROUND};
                }
                .stage {
                    display: flex;
                    flex-direction: column;
                    align-items: center;
                    gap: 4vmin;
                }
                img, canvas { display: block; opacity: 0; user-select: none; }
                .icon { width: 30vmin; height: 30vmin; }
                .logo { width: 52vmin; height: auto; }
            </style>
            <div class="stage"></div>`;
        const icon = Object.assign(document.createElement("canvas"), { className: "icon" });
        const logo = Object.assign(new Image(), { className: "logo", src: logoUrl, alt: "" });
        ctx.root.querySelector(".stage")?.append(icon, logo);
        const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;

        // While the Roves screen still covers the loading: draw the icon once into a canvas.
        // icon.svg holds ~150,000 paths; as an <img> Chromium rasterizes it again during the
        // animation, which blocks the frames. A canvas is a plain bitmap, cheap to animate.
        const size = Math.round(icon.getBoundingClientRect().width * devicePixelRatio);
        const source = Object.assign(new Image(), { src: iconUrl });
        await Promise.all([source.decode(), logo.decode()]).catch(() => undefined);
        icon.width = icon.height = size;
        icon.getContext("2d")?.drawImage(source, 0, 0, size, size);
        await ctx.gameLoaded;
        // Resolves once the native screen is gone: the animation is seen from its start.
        await ctx.native.release();

        // Enter: the icon pops in, the logo rises in just after it.
        const enter = [
            icon.animate(
                reduced
                    ? [{ opacity: 0 }, { opacity: 1 }]
                    : [
                          { opacity: 0, transform: "scale(0.6)" },
                          { opacity: 1, transform: "scale(1)" },
                      ],
                { duration: reduced ? 200 : 750, easing: SPRING, fill: "forwards" },
            ),
            logo.animate(
                reduced
                    ? [{ opacity: 0 }, { opacity: 1 }]
                    : [
                          { opacity: 0, transform: "translateY(3vmin)" },
                          { opacity: 1, transform: "translateY(0)" },
                      ],
                {
                    duration: reduced ? 200 : 650,
                    delay: reduced ? 0 : 250,
                    easing: EASE_OUT,
                    fill: "forwards",
                },
            ),
        ];
        await Promise.all(enter.map((a) => a.finished));

        // Stay until the game is ready, and at least MIN_SHOWN_MS; pulse meanwhile.
        let ready = false;
        const done = Promise.all([ctx.gameReady, ctx.wait(MIN_SHOWN_MS)]).then(() => {
            ready = true;
        });
        while (!ready) {
            await Promise.race([done, ctx.wait(PULSE_EVERY_MS)]);
            if (ready || reduced) {
                await done;
                break;
            }
            // A heartbeat: the icon swells a little, the logo follows softly.
            await Promise.all([
                icon.animate(
                    [
                        { transform: "scale(1)" },
                        { transform: "scale(1.08)" },
                        { transform: "scale(1)" },
                    ],
                    {
                        duration: 700,
                        easing: EASE_IN_OUT,
                    },
                ).finished,
                logo.animate(
                    [
                        { transform: "scale(1)" },
                        { transform: "scale(1.03)" },
                        { transform: "scale(1)" },
                    ],
                    {
                        duration: 700,
                        delay: 120,
                        easing: EASE_IN_OUT,
                    },
                ).finished,
            ]);
        }

        // Exit: icon and logo shrink away, then the whole screen fades to the game.
        const exit = [icon, logo].map((el, i) =>
            el.animate(
                reduced
                    ? [{ opacity: 1 }, { opacity: 0 }]
                    : [
                          { opacity: 1, transform: "scale(1)" },
                          { opacity: 0, transform: "scale(0.85)" },
                      ],
                {
                    duration: reduced ? 150 : 380,
                    delay: reduced ? 0 : i * 60,
                    easing: EASE_IN,
                    fill: "forwards",
                },
            ),
        );
        await Promise.all(exit.map((a) => a.finished));
        await ctx.finish({ fadeMs: reduced ? 150 : 450 });
    },
});

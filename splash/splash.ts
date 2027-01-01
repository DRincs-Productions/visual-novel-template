/// <reference types="vite/client" />
// Custom startup screen of the desktop build (Roves): the Roves loading screen while the game
// loads, then the Pixi'VN icon and logo animate in, pulse gently while the game is
// still getting ready, and leave with an animation. Edit it freely: it is declared as
// `roves.splash` in package.json (and by the `splash` inputs of the release workflow); without
// them the game starts with the plain Roves screen.
// Docs: https://roves.pixi-vn.com/docs/roves-api/splash
import { defineSplash } from "@drincs/roves-api/splash";
import iconUrl from "./icon.webp";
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
                img { display: block; opacity: 0; user-select: none; }
                .icon { width: 30vmin; height: 30vmin; }
                .logo { width: 52vmin; height: auto; }
            </style>
            <div class="stage"></div>`;
        const icon = Object.assign(new Image(), { className: "icon", src: iconUrl, alt: "" });
        const logo = Object.assign(new Image(), { className: "logo", src: logoUrl, alt: "" });
        ctx.root.querySelector(".stage")?.append(icon, logo);
        // Some players turn animations off in their system: the same entrance, pulse and exit
        // then play as slow fades, without movement.
        const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;

        // Decode the images while the Roves screen still covers the loading.
        await Promise.all([icon.decode(), logo.decode()]).catch(() => undefined);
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
                {
                    duration: 750,
                    easing: reduced ? EASE_IN_OUT : SPRING,
                    fill: "forwards",
                },
            ),
            logo.animate(
                reduced
                    ? [{ opacity: 0 }, { opacity: 1 }]
                    : [
                          { opacity: 0, transform: "translateY(3vmin)" },
                          { opacity: 1, transform: "translateY(0)" },
                      ],
                {
                    duration: reduced ? 750 : 650,
                    delay: reduced ? 400 : 250,
                    easing: reduced ? EASE_IN_OUT : EASE_OUT,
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
            if (ready) break;
            // A heartbeat: the icon swells a little, the logo follows softly.
            if (reduced) {
                await icon.animate([{ opacity: 1 }, { opacity: 0.55 }, { opacity: 1 }], {
                    duration: 1200,
                    easing: EASE_IN_OUT,
                }).finished;
                continue;
            }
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
                    duration: 380,
                    delay: i * 60,
                    easing: EASE_IN,
                    fill: "forwards",
                },
            ),
        );
        await Promise.all(exit.map((a) => a.finished));
        await ctx.finish({ fadeMs: 450 });
    },
});

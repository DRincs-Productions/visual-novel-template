import type { CharacterStyle, Part, PixelGrid, Point } from "@/lib/pixel-character";
import { swatch } from "../street/palettes";
import { layers } from "../street/skeleton";
import { held, slash } from "../street/weapons";
import { limbs, materials, on, pair, rig, scaleAnimations, scaleStances } from "./kit";

const FULL = { x: -4, y: 0, size: 40 };
const HEAD = { x: 4, y: 1, size: 24 };
const SCALE = [0.75, 0.6] as const;

const crown = (id: string, label: string, origin: Point, grid: PixelGrid): Part => ({
    id,
    label,
    pieces: [on("head", "hairFront", origin, grid)],
});

/** Relative to the head: the eyes are the only light in the figure. */
const glow = (id: string, label: string, open: PixelGrid): Part => ({
    id,
    label,
    pieces: [
        on("head", "eyes", [1, 6], open, {
            variantKey: "eyes",
            variants: { closed: { grid: [] } },
        }),
    ],
});

/** A dark shape that is read by its outline, with two lights for eyes. */
export const shadowStyle: CharacterStyle = {
    id: "shadow",
    label: "Shadow",
    frame: { width: 32, height: 40, anchor: [16, 39] },
    layers,
    skeleton: rig({
        pelvis: [16, 31],
        chest: [0, -7],
        head: [0, -1],
        shoulders: [
            [-2, 2],
            [3, 2],
        ],
        hands: [
            [-2, 7],
            [3, 7],
        ],
        hips: [
            [-2, 0],
            [2, 0],
        ],
        feet: [
            [14, 36],
            [18, 36],
        ],
        arm: 3.6,
        leg: 3.1,
    }),
    ...materials(
        {
            top: { slot: "cloak", label: "Shade", palette: "shade", default: "midnight" },
            glow: { slot: "eyes", label: "Light color", default: "cyan" },
        },
        {
            shade: [
                swatch("midnight", "Midnight", ["#05050c", "#0d0e1a", "#171a2c", "#454c74"]),
                swatch("plum", "Plum", ["#0a0410", "#170b22", "#271437", "#6a3f84"]),
                swatch("moss", "Moss", ["#040a08", "#0a1712", "#12261d", "#3f6b52"]),
                swatch("ember", "Ember", ["#0d0405", "#1d0a0b", "#301214", "#87393a"]),
                swatch("bone", "Bone", ["#2b2a3c", "#a5a6b8", "#dcdce4", "#ffffff"]),
            ],
        },
    ),
    body: [
        ...limbs("leg", "top", [0.8, 0.7]),
        ...pair("foot", [0, 0], ["TT", "TTT"]),
        ...limbs("arm", "top", [0.8, 0.7]),
        ...pair("hand", [0, 0], ["TT", "TT"]),
        on(
            "head",
            "head",
            [5, 10],
            [
                "...TTTUUU",
                ".TTTTTTTUU",
                ".TTTTTTTTTU",
                "TTTTTTTTTTU",
                "TTTTTTTTTTTU",
                "TTTTTTTTTTTU",
                "TTTTTTTTTTTT",
                "tTTTTTTTTTT",
                ".tTTTTTTTTT",
                "..ttTTTTT",
            ],
        ),
    ],
    slots: [
        {
            id: "crown",
            label: "Shape",
            default: "antlers",
            thumbnail: HEAD,
            parts: [
                crown(
                    "antlers",
                    "Antlers",
                    [8, 19],
                    [
                        ".U...........U.",
                        ".TU.U.....U..TU",
                        "..TTU.....TU.TU",
                        "U..TU.....TUTU.",
                        "TU.TU......TTU.",
                        ".TTTTU....TTU..",
                        "...TTTU..TTU...",
                        "....TTU..TTU...",
                        ".....TTTTTT....",
                        ".....TTTTTTT...",
                    ],
                ),
                crown(
                    "moon",
                    "Crescent",
                    [6, 20],
                    [
                        "..UU........UU",
                        ".TU..........TU",
                        ".TU...........TU",
                        "TTU...........TU",
                        "TTU...........TU",
                        "TTTU.........TTU",
                        "TTTTU.......TTTU",
                        ".TTTTU....UTTTU",
                        "..TTTTTTTTTTTU",
                        "...TTTTTTTTTU",
                        "....TTTTTTTT",
                    ],
                ),
                crown(
                    "hood",
                    "Long hood",
                    [14, 14],
                    [
                        "..............UUU",
                        "...........UUUTTTUU",
                        "........UUUTTTTTTTTU",
                        ".....UUUTTTTTTTTTTTTU",
                        "..UUUTTTTTTTTTTTTTTTU",
                        "UUTTTTTTTTTTTTTTTTTTT",
                        ".tTTttTTTTTTT",
                        "..tt..tTTTTT",
                    ],
                ),
                crown(
                    "rabbit",
                    "Tall ears",
                    [5, 20],
                    [
                        "..UU....UU",
                        ".TTU...TTU",
                        ".TTU...TTU",
                        ".TTU...TTU",
                        ".TTU...TTU",
                        ".TTTU.TTTU",
                        "..TTU.TTU",
                        "..TTU.TTU",
                        "..TTTTTTU",
                        "..TTTTTTTU",
                        "..TTTTTTT",
                    ],
                ),
            ],
        },
        {
            id: "eyes",
            label: "Eyes",
            default: "tall",
            thumbnail: HEAD,
            parts: [
                glow("tall", "Tall", ["77..77", "88..88", "88..88", "77..77"]),
                glow("slits", "Slits", ["7....7", "887788".replace("77", ".."), ".87.78"]),
                glow("pinpricks", "Pinpricks", ["", ".8..8"]),
                glow("single", "One light", ["..77", ".7887", ".7887", "..77"]),
            ],
        },
        {
            id: "cloak",
            label: "Cloak",
            default: "tattered",
            thumbnail: FULL,
            parts: [
                {
                    id: "tattered",
                    label: "Tattered",
                    pieces: [
                        on(
                            "chest",
                            "top",
                            [7, 1],
                            [
                                "....TTTTTT",
                                "...TTTTTTUU",
                                "...TTTTTTTU",
                                "..tTTTTTTTTU",
                                "..tTTTTTTTTU",
                                "..tTTTTtTTTTU",
                                ".tTTTTTtTTTTU",
                                ".tTTtTTtTTTTU",
                                ".tTTtTTTTTtTTU",
                                "tTTTtTTTTTtTTU",
                                "tTTTtTT.TTtTTU",
                                "tT.TT.T..T.TTU",
                                ".T..T......T.T",
                            ],
                            { flex: { from: 4, amount: 1.4 } },
                        ),
                    ],
                },
                {
                    id: "bell",
                    label: "Bell",
                    pieces: [
                        on(
                            "chest",
                            "top",
                            [6, 1],
                            [
                                "...TTTTTT",
                                "..TTTTTTUU",
                                "..TTTTTTTU",
                                ".tTTTTTTTTU",
                                ".tTTTTTTTTU",
                                ".tTTTTTTTTTU",
                                "tTTTTTTTTTTU",
                                "tTTTTTTTTTTU",
                                "tTTTTTTTTTTU",
                                "ttTTTTTTTTTU",
                                ".7777777777",
                            ],
                            { flex: { from: 6, amount: 0.8 } },
                        ),
                    ],
                },
            ],
        },
        {
            id: "weapon",
            label: "Weapon",
            default: "needle",
            armedOnly: true,
            thumbnail: FULL,
            parts: [
                {
                    id: "needle",
                    label: "Needle",
                    stance: "oneHand",
                    pieces: [
                        held(
                            "handNear",
                            [1, 15],
                            Array.from({ length: 17 }, (_, y) => {
                                const x = Math.round((16 - y) * 0.55);
                                return (
                                    ".".repeat(x) +
                                    (y < 13 ? "NM" : y === 13 ? "NMn" : "nn").padEnd(12 - x, ".")
                                );
                            }),
                        ),
                        slash("handNear", "w", "W"),
                    ],
                },
                {
                    id: "light",
                    label: "Blade of light",
                    stance: "oneHand",
                    pieces: [
                        held(
                            "handNear",
                            [1, 14],
                            Array.from({ length: 16 }, (_, y) => {
                                const x = Math.round((15 - y) * 0.55);
                                return ".".repeat(x) + (y < 13 ? "787" : "nn").padEnd(12 - x, ".");
                            }),
                        ),
                        slash("handNear", "6", "8"),
                    ],
                },
            ],
        },
    ],
    defaultStance: "guard",
    stances: scaleStances([0.8, 0.7], ["guard", "oneHand"]),
    animations: scaleAnimations(SCALE).map((animation) =>
        animation.margin ? { ...animation, margin: [8, 24] } : animation,
    ),
    outfits: [
        {
            id: "antlers",
            label: "Forest warden",
            parts: { crown: "antlers", eyes: "tall", cloak: "tattered", weapon: "needle" },
            colors: { top: "midnight", glow: "cyan" },
        },
        {
            id: "moon",
            label: "Moon herald",
            parts: { crown: "moon", eyes: "single", cloak: "bell", weapon: "light" },
            colors: { top: "plum", glow: "amber" },
        },
        {
            id: "wanderer",
            label: "Wanderer",
            parts: { crown: "hood", eyes: "pinpricks", cloak: "tattered", weapon: "needle" },
            colors: { top: "ember", glow: "crimson" },
        },
        {
            id: "hare",
            label: "Pale hare",
            parts: { crown: "rabbit", eyes: "slits", cloak: "bell", weapon: "light" },
            colors: { top: "moss", glow: "lime" },
        },
    ],
};

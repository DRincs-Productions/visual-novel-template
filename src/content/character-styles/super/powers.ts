import type { CharacterStyle, Part, PixelGrid, Point } from "@/lib/pixel-character";
import { art, on } from "../sketches/kit";
import { stances as streetStances } from "../street/skeleton";
import { effect, slash, weapons } from "../street/weapons";

const street = (id: string, label: string): Part => {
    const weapon = weapons.find((option) => option.id === id);
    if (!weapon) throw new Error(`Unknown street weapon "${id}"`);
    return { ...weapon, label };
};

const BURST: PixelGrid = [
    "....7....",
    ".7..8..7.",
    "..78887..",
    "..88888..",
    "788888887",
    "..88888..",
    "..78887..",
    ".7..8..7.",
    "....7....",
];
const SPARKS: PixelGrid = ["6...6", ".7.7.", ".....", ".7.7.", "6...6"];

/** Light around the fist, behind the hand. */
const aura = (point: "handNear" | "handFar") =>
    on(
        point,
        point === "handNear" ? "weapon" : "weaponBehind",
        [3, 2],
        ["...7..", ".6777.", "677777", "678877", ".67776", "..66.."],
    );

const SHIELD_ROWS: PixelGrid = [
    "...aAAa...",
    ".aAXAAAAa.",
    ".AXTTTTAA.",
    "aATTVVTTAa",
    "AATVKKVTAA",
    "AATVKVVTAA",
    "aATTVVTTAa",
    ".AATTTTAA.",
    ".aAAAAAAa.",
    "...aAAa...",
];

function hammer() {
    const sword = weapons.find(({ id }) => id === "energy-katana")?.pieces[0];
    if (sword?.kind !== "grid") throw new Error("The hammer needs a held weapon to copy");
    const upright: { grid: PixelGrid; origin: Point } = {
        origin: [4, 13],
        grid: art([
            ".MMMMMMMMM",
            "mNNNNNNNNM",
            "mMMM77MMMM",
            "mMM7887MMM",
            "mMMM77MMMM",
            ".mmmmmmmm",
            "....RQ",
            "....RQ",
            "....rR",
            "....RQ",
            "....RQ",
            "....rR",
            "....RQ",
            "....RQ",
            "....nn",
        ]),
    };
    /** Clockwise quarter turn, so that the head of the hammer points forward. */
    const forward = {
        origin: [upright.grid.length - 1 - upright.origin[1], upright.origin[0]] as Point,
        grid: Array.from({ length: upright.grid[0].length }, (_, x) =>
            [...upright.grid]
                .reverse()
                .map((row) => row[x])
                .join(""),
        ),
    };
    return { ...sword, ...upright, variants: { back: upright, forward, down: forward } };
}

export const powers: Part[] = [
    street("none", "Super punch"),
    {
        id: "energy-fists",
        label: "Energy fists",
        pieces: [
            aura("handFar"),
            aura("handNear"),
            effect("handNear", { origin: [-2, 4], grid: BURST }, { origin: [-5, 2], grid: SPARKS }),
        ],
    },
    {
        id: "blast",
        label: "Energy blast",
        stance: "cast",
        pieces: [
            on("handFar", "weapon", [0, 3], [".777.", "78887", "78887", "78887", ".777."]),
            effect(
                "handFar",
                {
                    origin: [-1, 5],
                    grid: art([
                        "...777",
                        ".778887777",
                        ".7888888887777",
                        "788888888888888777",
                        "7888888888888888888",
                        "788888888888888777",
                        ".7888888887777",
                        ".778887777",
                        "...777",
                    ]),
                },
                {
                    origin: [-10, 3],
                    grid: art(["...6777", ".67788877", "677888888", ".67788877", "...6777"]),
                },
            ),
        ],
    },
    {
        id: "eye-beams",
        label: "Eye beams",
        stance: "proud",
        pieces: [
            on("head", "beam", [2, 5], ["777.777", "888.888"]),
            effect(
                "head",
                {
                    origin: [-2, 6],
                    grid: art(["7".repeat(26), "8".repeat(30), "8".repeat(30), "7".repeat(26)]),
                },
                { origin: [-12, 5], grid: ["6.77.777.77.6.6"] },
            ),
        ],
    },
    {
        id: "lightning",
        label: "Lightning",
        stance: "cast",
        pieces: [
            on("handFar", "weapon", [0, 3], ["7...7", ".78..", "..87.", ".78.7", "7...."]),
            effect(
                "handFar",
                {
                    origin: [-1, 7],
                    grid: art([
                        "..........77",
                        "......7..788",
                        ".....787.8..7777",
                        "...77.7878.788",
                        "7788...88.78.....7",
                        "8887777..88...7788",
                        "..78888778877788",
                        "....7..88888877",
                        "..77....7..788",
                        "778.........7888",
                        "..............778",
                    ]),
                },
                {
                    origin: [-9, 4],
                    grid: art(["....7", ".77.87..7", "..887.878", "....88..", "...7"]),
                },
            ),
        ],
    },
    {
        id: "shield",
        label: "Round shield",
        stance: "shield",
        pieces: [
            on("handFar", "weapon", [5, 5], SHIELD_ROWS, { contact: "around" }),
            effect(
                "handFar",
                { origin: [-5, 4], grid: ["..W", "W..", ".WW", "WWW", "WWW", ".WW", "W..", "..W"] },
                { origin: [-7, 2], grid: ["w.w", "...", "w.w"] },
            ),
        ],
    },
    {
        id: "hammer",
        label: "Power hammer",
        stance: "oneHand",
        pieces: [hammer(), slash("handNear", "6", "8")],
    },
    street("energy-katana", "Energy katana"),
    street("staff", "Power staff"),
    street("bow", "Hero bow"),
    street("blaster", "Gadget blaster"),
];

const { guard, oneHand, pistol, polearm, archer, twoHand } = streetStances;
const FRONT = guard.layers;
const STEP = {
    footNear: [-4, 0] as Point,
    footFar: [4, 0] as Point,
    pelvis: [0, 2] as Point,
};

export const stances: CharacterStyle["stances"] = {
    guard,
    oneHand,
    pistol,
    polearm,
    archer,
    twoHand,
    /** Both palms forward. */
    cast: {
        points: { handNear: [2, 6], handFar: [8, 5] },
        layers: FRONT,
        actions: {
            strike: [
                { points: { handNear: [-3, 6], handFar: [3, 7] } },
                { points: { handNear: [3, 4], handFar: [8, 3] } },
                {
                    points: { handNear: [6, 3], handFar: [11, 2] },
                    move: STEP,
                    variants: { fx: "hit" },
                },
                {
                    points: { handNear: [6, 3], handFar: [11, 2] },
                    move: STEP,
                    variants: { fx: "fade" },
                },
                {},
            ],
        },
    },
    /** Fists on the hips: the power is in the eyes. */
    proud: {
        points: { handNear: [-5, 8], handFar: [6, 8] },
        actions: {
            strike: [
                { move: { chest: [-1, 0], head: [-1, 0] } },
                {},
                { move: { ...STEP, head: [1, 1] }, variants: { fx: "hit" } },
                { move: { ...STEP, head: [1, 1] }, variants: { fx: "fade" } },
                {},
            ],
        },
    },
    /** The far arm carries the shield and hits with it. */
    shield: {
        points: { handNear: [-3, 6], handFar: [8, 5] },
        layers: FRONT,
        actions: {
            strike: [
                { points: { handNear: [-3, 6], handFar: [3, 5] } },
                { points: { handNear: [-4, 6], handFar: [7, 4] } },
                {
                    points: { handNear: [-6, 6], handFar: [13, 3] },
                    move: STEP,
                    variants: { fx: "hit" },
                },
                {
                    points: { handNear: [-6, 6], handFar: [12, 3] },
                    move: STEP,
                    variants: { fx: "fade" },
                },
                {},
            ],
        },
    },
};

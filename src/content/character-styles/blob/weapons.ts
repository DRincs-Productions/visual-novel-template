import type { CharacterStyle, Part, StanceFrame } from "@/lib/pixel-character";
import { art, repaint } from "../sketches/kit";
import { effect, held, shot } from "../street/weapons";

/** Like the trail of the street style, at the size of a blob. */
const swing = (channel: "white" | "glow") => {
    const trail = (rows: string[]) => repaint(art(rows), "white", channel);
    return effect(
        "handFar",
        {
            origin: [5, 11],
            grid: trail([
                "wwww",
                "..wwWWw",
                "....wWWWw",
                "......wWWWw",
                ".......wWWWw",
                "........wWWWw",
                ".........wWWw",
                "..........wWw",
                "...........w",
            ]),
        },
        { origin: [-3, 9], grid: trail(["w", ".ww", "..Ww", "...Ww", "....w", "....w"]) },
    );
};

const melee = (
    id: string,
    label: string,
    origin: [number, number],
    grid: string[],
    trail: "white" | "glow" = "white",
): Part => ({
    id,
    label,
    stance: "melee",
    pieces: [held("handFar", origin, art(grid)), swing(trail)],
});

export const weapons: Part[] = [
    { id: "none", label: "Body slam", pieces: [] },
    melee(
        "wooden-sword",
        "Wooden sword",
        [1, 10],
        [
            "........R",
            ".......RQ",
            ".......RQ",
            "......RQ.",
            ".....RQ..",
            ".....RQ..",
            "....RQ...",
            "...VRQ...",
            "..VvV....",
            "..RVv....",
            ".RQ......",
            "RQ.......",
        ],
    ),
    melee(
        "saber",
        "Laser saber",
        [1, 9],
        [
            "........77",
            ".......787",
            "......787.",
            ".....787..",
            "....787...",
            "...787....",
            "..787.....",
            ".787......",
            ".nM.......",
            "nM........",
        ],
        "glow",
    ),
    melee(
        "spoon",
        "Big spoon",
        [1, 9],
        [
            "....MMMMM",
            "...MMNNMM",
            "...MNMMMM",
            "...MMMMM.",
            "...MMMM..",
            "...mMM...",
            "...mm....",
            "..rR.....",
            ".rR......",
            "rR.......",
        ],
    ),
    melee(
        "lollipop",
        "Lollipop hammer",
        [1, 11],
        [
            "....VVVV.",
            "...VWWVVV",
            "..VWVVWVV",
            "..VWVWWVV",
            "..VVWVVVV",
            "...VVVVV.",
            "....VVV..",
            "...W.....",
            "...W.....",
            "..W......",
            "..W......",
            ".W.......",
            ".W.......",
        ],
    ),
    melee(
        "fork",
        "Fork",
        [1, 11],
        [
            ".....M.M.M",
            ".....M.M.M",
            ".....NMMMM",
            "......NMM.",
            ".....NM...",
            ".....NM...",
            "....NM....",
            "....NM....",
            "...NM.....",
            "..NM......",
            "..NM......",
            ".NM.......",
            ".NM.......",
        ],
    ),
    {
        id: "blaster",
        label: "Ray gun",
        stance: "gun",
        pieces: [
            held(
                "handFar",
                [1, 4],
                art(["..MMM...", ".MNMM6..", "MNNMM677", ".MMMM6..", ".nn.....", ".nn....."]),
            ),
            shot("handFar", [8, -2]),
        ],
    },
    {
        id: "cannon",
        label: "Hand cannon",
        stance: "gun",
        pieces: [
            held(
                "handFar",
                [2, 4],
                art([".MMMMM.MM", "MNNNNMMNM", "MNMMMMMLL", "mMMMMMmLL", ".mmmmm.mm", "..rR....."]),
            ),
            shot("handFar", [8, -2]),
        ],
    },
];

const HAND_IN_FRONT = { back: "handNear" };

/** Four frames, as in the strike: wind up, hit, follow through, recover. */
const slash: StanceFrame[] = [
    { points: { handFar: [4, -9] }, variants: { weapon: "back" }, layers: { weapon: "back" } },
    { points: { handFar: [9, -7] }, variants: { weapon: "forward", fx: "hit" } },
    { points: { handFar: [9, -3] }, variants: { weapon: "down", fx: "fade" } },
    {},
];

/** The whole body takes the recoil. */
const recoil: StanceFrame[] = [
    { points: { handFar: [8, -4] } },
    {
        points: { handFar: [8, -5] },
        move: { body: [-2, 0], footNear: [-1, 0], footFar: [-1, 0] },
        variants: { fx: "hit" },
    },
    {
        points: { handFar: [8, -5] },
        move: { body: [-1, 0], footNear: [-1, 0], footFar: [-1, 0] },
        variants: { fx: "fade" },
    },
    {},
];

export const stances: CharacterStyle["stances"] = {
    /** Fists up. */
    bare: {
        points: { handFar: [7, -5] },
        layers: HAND_IN_FRONT,
        actions: {
            strike: [
                {},
                { points: { handNear: [-9, -4], handFar: [7, -6] } },
                { points: { handNear: [-9, -4], handFar: [7, -6] } },
                {},
            ],
        },
    },
    melee: {
        points: { handFar: [7, -4] },
        layers: HAND_IN_FRONT,
        actions: { strike: slash },
        travel: { strike: 14 },
    },
    gun: {
        points: { handFar: [7, -4] },
        layers: HAND_IN_FRONT,
        actions: { strike: recoil },
        travel: { strike: 0 },
    },
};

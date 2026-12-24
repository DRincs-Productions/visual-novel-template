import type { CharacterStyle } from "@/lib/pixel-character";
import { layers } from "../street/skeleton";
import { eyes, limbs, materials, NONE, on, pair, rig, scaleAnimations } from "./kit";

const FULL = { x: 0, y: 0, size: 24 };
const HEAD = { x: 3, y: 4, size: 15 };
const SCALE = [0.4, 0.4] as const;

/** A precision platformer hero: a few pixels, told apart by the hair and one bright color. */
export const tinyStyle: CharacterStyle = {
    id: "tiny",
    label: "Tiny",
    frame: { width: 24, height: 24, anchor: [12, 23] },
    layers,
    skeleton: rig({
        pelvis: [12, 18],
        chest: [0, -3],
        head: [0, -2],
        shoulders: [
            [-2, -0.5],
            [2, -0.5],
        ],
        hands: [
            [-3, 3],
            [3, 3],
        ],
        hips: [
            [-1, 0],
            [1, 0],
        ],
        feet: [
            [11, 21],
            [13, 21],
        ],
        arm: 1.9,
        leg: 1.7,
    }),
    ...materials({
        skin: { slot: "body", label: "Skin", default: "beige" },
        hair: { slot: "hair", label: "Hair color", default: "teal" },
        top: { slot: "body", label: "Jacket color", default: "orange" },
        bottom: { slot: "body", label: "Trouser color", default: "indigo" },
        accessory: { slot: "extra", label: "Extra color", default: "yellow" },
    }),
    body: [
        ...limbs("arm", "top", [0.6, 0.6]),
        ...pair("hand", [0, 0], ["S"]),
        ...limbs("leg", "bottom", [0.8, 0.7]),
        ...pair("foot", [0, 0], ["LL", "LLL"]),
        on("chest", "torso", [2, 2], ["TTTTT", "TTTUT", "tTTTT", "tTTTT", "cBBBB"]),
        on(
            "head",
            "head",
            [3, 6],
            [".SSSSS.", "SSSSSSS", "SSSSSSS", "sSSSSSS", "sSSSSSS", ".sSSSS."],
            { contact: "below" },
        ),
        eyes([0, 3], ["L.L", "L.L"], ["...", "k.k"]),
    ],
    slots: [
        {
            id: "body",
            label: "Body",
            default: "standard",
            thumbnail: FULL,
            parts: [{ id: "standard", label: "Standard", pieces: [] }],
        },
        {
            id: "hair",
            label: "Hair",
            default: "trail",
            thumbnail: HEAD,
            parts: [
                {
                    id: "trail",
                    label: "Trailing",
                    pieces: [
                        on(
                            "head",
                            "hairBack",
                            [7, 5],
                            ["...hHH", "..hHHH", ".hHHHH", "hHHHHH", "hHHHH.", "hHH...", ".hh..."],
                            { flex: { from: 1, amount: 1 } },
                        ),
                        on(
                            "head",
                            "hairFront",
                            [4, 8],
                            [
                                "..HHHHH..",
                                ".HHJJJHH.",
                                "HHJHHHHHH",
                                "HHHHHHhHH",
                                "HHHh.h..H",
                                "hHH......",
                                ".hH......",
                            ],
                        ),
                    ],
                },
                {
                    id: "bob",
                    label: "Bob",
                    pieces: [
                        on(
                            "head",
                            "hairFront",
                            [5, 8],
                            [
                                "...HHHHH...",
                                "..HHJJHHH..",
                                ".HHJHHHHHH.",
                                ".HHHHHHHHH.",
                                ".HHHHHHHHHH",
                                "hHHH....HHH",
                                "hHHH.....HH",
                                "hhHH.....Hh",
                                ".hh........",
                            ],
                        ),
                    ],
                },
                {
                    id: "spikes",
                    label: "Spikes",
                    pieces: [
                        on(
                            "head",
                            "hairFront",
                            [5, 9],
                            [
                                "...H..HH.H.",
                                ".H.HHHHHHH.",
                                ".HHHJJHHHHH",
                                "HHHJHHHHHH.",
                                ".HHHHHHhHhH",
                                "hHHHh.h....",
                                "..hh.......",
                            ],
                        ),
                    ],
                },
            ],
        },
        {
            id: "extra",
            label: "Extra",
            default: "scarf",
            thumbnail: FULL,
            parts: [
                NONE,
                {
                    id: "scarf",
                    label: "Scarf",
                    pieces: [
                        on("chest", "hairBack", [8, 1], ["...22333", ".2233...", "22......"], {
                            flex: { from: 0, amount: 0.6 },
                        }),
                        on("chest", "hairFront", [3, 2], ["333333"]),
                    ],
                },
                {
                    id: "backpack",
                    label: "Backpack",
                    pieces: [
                        on("chest", "hairBack", [6, 2], [".333", "3433", "3333", "2333", ".22."]),
                    ],
                },
            ],
        },
    ],
    defaultStance: "none",
    stances: { none: { points: {} } },
    animations: [
        ...scaleAnimations(SCALE, ["idle", "walk", "run", "jump", "duck"]).map((animation) => ({
            ...animation,
            armed: "never" as const,
        })),
        {
            id: "strike",
            label: "Dash",
            loop: false,
            armed: "never",
            travel: 55,
            frames: [
                { ms: 50, phase: "windup", move: { pelvis: [-1, 1], handNear: [-1, 0] } },
                ...[-4, -5, -5, -4].map((sway) => ({
                    ms: 50,
                    phase: "dash",
                    sway,
                    move: {
                        pelvis: [0, 0] as const,
                        chest: [1, 0] as const,
                        head: [1, 0] as const,
                        handNear: [-2, -2] as const,
                        handFar: [-3, -2] as const,
                        footNear: [-3, -2] as const,
                        footFar: [-3, -1] as const,
                    },
                })),
                { ms: 80, phase: "recover", sway: -1 },
            ],
        },
    ],
    outfits: [
        {
            id: "climber",
            label: "Climber",
            parts: { hair: "trail", extra: "scarf" },
            colors: { hair: "teal", top: "orange", bottom: "indigo", accessory: "yellow" },
        },
        {
            id: "courier",
            label: "Courier",
            parts: { hair: "bob", extra: "backpack" },
            colors: { hair: "honey", top: "forest", bottom: "chocolate", accessory: "red" },
        },
        {
            id: "neon",
            label: "Neon runner",
            parts: { hair: "spikes", extra: "scarf" },
            colors: { hair: "neon-violet", top: "black", bottom: "charcoal", accessory: "lime" },
        },
    ],
};

import type {
    Animation,
    CharacterStyle,
    ColorRamp,
    Part,
    PixelGrid,
    Point,
} from "@/lib/pixel-character";
import { swatch } from "../street/palettes";
import { layers } from "../street/skeleton";
import { held, shot, slash } from "../street/weapons";
import { eyes, limbs, materials, on, pair, rig, scaleAnimations, scaleStances } from "./kit";

const FULL = { x: -1, y: 7, size: 27 };
const HEAD = { x: 3, y: 8, size: 18 };
const SCALE = [0.6, 0.55] as const;

/** Two tones and a black outline: the hardware had no room for shading. */
const flat = (id: string, label: string, base: string, light: string) => {
    const ramp: ColorRamp = ["#000000", base, base, light];
    return swatch(id, label, ramp);
};

const suit = [
    flat("blue", "Blue", "#0058f8", "#3cbcfc"),
    flat("sky", "Sky", "#3cbcfc", "#a4e4fc"),
    flat("red", "Red", "#d82800", "#f87858"),
    flat("orange", "Orange", "#f87800", "#fcb458"),
    flat("yellow", "Yellow", "#f8b800", "#f8d878"),
    flat("green", "Green", "#00a800", "#58d854"),
    flat("teal", "Teal", "#008888", "#00e8d8"),
    flat("purple", "Purple", "#6844fc", "#b8a4fc"),
    flat("pink", "Pink", "#e40058", "#f878b8"),
    flat("gray", "Gray", "#7c7c7c", "#bcbcbc"),
    flat("white", "White", "#e8e8e8", "#fcfcfc"),
];

const helmet = (id: string, label: string, origin: Point, grid: PixelGrid): Part => ({
    id,
    label,
    pieces: [on("head", "hairFront", origin, grid)],
});

/** Consoles had few tiles: half the frames, twice as long. */
const fewerFrames = (animation: Animation): Animation =>
    animation.frames.length === 8
        ? {
              ...animation,
              frames: animation.frames
                  .filter((_, index) => index % 2 === 0)
                  .map((frame) => ({ ...frame, ms: frame.ms * 2, sway: 0 })),
          }
        : animation;

/** 8-bit console look: chunky limbs and three flat colors. */
export const retroStyle: CharacterStyle = {
    id: "retro",
    label: "8-bit",
    frame: { width: 26, height: 34, anchor: [12, 33] },
    layers,
    skeleton: rig({
        pelvis: [12, 26],
        chest: [0, -5],
        head: [0, 0],
        shoulders: [
            [-4, 1.5],
            [4, 1.5],
        ],
        hands: [
            [-5, 5],
            [5, 5],
        ],
        hips: [
            [-2, 0],
            [2, 0],
        ],
        feet: [
            [9, 30],
            [15, 30],
        ],
        arm: 2.6,
        leg: 2.4,
    }),
    ...materials(
        {
            skin: { slot: "helmet", label: "Skin", palette: "face", default: "light" },
            top: { slot: "helmet", label: "Suit color", palette: "suit", default: "red" },
            topAccent: {
                slot: "helmet",
                label: "Second color",
                palette: "suit",
                default: "yellow",
            },
            glow: { slot: "weapon", label: "Shot color", default: "amber" },
        },
        {
            suit,
            face: [
                flat("light", "Light", "#fcd8a8", "#fcd8a8"),
                flat("tan", "Tan", "#e09c5c", "#e09c5c"),
                flat("brown", "Brown", "#ac7c40", "#ac7c40"),
                flat("dark", "Dark", "#6b3c10", "#6b3c10"),
                flat("robot", "Robot", "#a4e4fc", "#a4e4fc"),
            ],
        },
    ),
    body: [
        ...limbs("leg", "topAccent", [1.7, 1.6]),
        ...pair("foot", [2, 0], [".TTT", "TTTTT", "TTTTT"]),
        ...limbs("arm", "topAccent", [1.3, 1.4]),
        ...pair("hand", [1, 1], ["TTT", "TTT", "TTT"]),
        on(
            "chest",
            "torso",
            [4, 0],
            [".TTTTTT.", "TTTTTTTT", "AATTTTAA", ".AAAAAA.", ".TTTTTT.", ".TTTTTT."],
        ),
        on(
            "head",
            "head",
            [5, 9],
            [
                ".SSSSSSSS",
                "SSSSSSSSSS",
                "SSSSSSSSSS",
                "SSSSSSSSSS",
                "SSSSSSSSSS",
                "SSSSSSSSSS",
                "SSSSSSkkkS",
                ".SSSSSSSS",
                "..SSSSSS",
            ],
            { contact: "below" },
        ),
        eyes([0, 6], ["WW.WW", "WL.WL", "WL.WL"], ["", "", "LL.LL"]),
    ],
    slots: [
        {
            id: "helmet",
            label: "Helmet",
            default: "crest",
            thumbnail: HEAD,
            parts: [
                helmet(
                    "crest",
                    "Crest",
                    [7, 12],
                    [
                        "..AA..AAA",
                        ".AAAAAAAAA",
                        "AATTTTTTTTT",
                        ".TTUUTTTTTTT",
                        ".TUTTTTTTTTT",
                        ".TTTTTTTTTTTT",
                        ".TTTT",
                        ".TAATT",
                        ".TAATT",
                        ".TTTT",
                        "..TTT",
                    ],
                ),
                helmet(
                    "antenna",
                    "Antenna bot",
                    [6, 13],
                    [
                        ".......A",
                        "......AAA",
                        ".......T",
                        "..TTTTTTTTT",
                        ".TTUUUTTTTTT",
                        ".TTTTTTTTTTT",
                        ".TT",
                        "ATT",
                        "ATT.........A",
                        "ATT.........A",
                        ".TTTTTTTTTTT",
                        ".TTTTTTTTTTT",
                    ],
                ),
                helmet(
                    "cap",
                    "Cap and hair",
                    [7, 12],
                    [
                        "....TTTTTT",
                        "...TUUTTTTTT",
                        "..TTTTTTTAATT",
                        "..TTTTTTTAATT",
                        "..TTTTTTTTTTTTT",
                        ".LLLLLL....TTTT",
                        "LLLLL",
                        ".LLLL",
                        "LLLL",
                        ".LL",
                    ],
                ),
            ],
        },
        {
            id: "weapon",
            label: "Weapon",
            default: "cannon",
            armedOnly: true,
            thumbnail: FULL,
            parts: [
                {
                    id: "cannon",
                    label: "Arm cannon",
                    stance: "pistol",
                    pieces: [
                        held(
                            "handNear",
                            [2, 2],
                            [".TTTTA.", "TUUTTAA", "TTTTTA7", "TTTTTAA", ".TTTTA."],
                        ),
                        shot("handNear", [6, 0]),
                    ],
                },
                {
                    id: "saber",
                    label: "Laser saber",
                    stance: "oneHand",
                    pieces: [
                        held(
                            "handNear",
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
                                "WW7.......",
                                "WW........",
                            ],
                        ),
                        slash("handNear", "6", "8"),
                    ],
                },
            ],
        },
    ],
    defaultStance: "guard",
    stances: scaleStances([0.8, 0.6], ["guard", "oneHand", "pistol"]),
    animations: scaleAnimations(SCALE)
        .map(fewerFrames)
        .map((animation) => (animation.margin ? { ...animation, margin: [8, 22] } : animation)),
    outfits: [
        {
            id: "crest",
            label: "Star guard",
            parts: { helmet: "crest", weapon: "cannon" },
            colors: { skin: "light", top: "red", topAccent: "yellow" },
        },
        {
            id: "bot",
            label: "Antenna bot",
            parts: { helmet: "antenna", weapon: "saber" },
            colors: { skin: "robot", top: "teal", topAccent: "white" },
        },
        {
            id: "kid",
            label: "Cap kid",
            parts: { helmet: "cap", weapon: "cannon" },
            colors: { skin: "brown", top: "purple", topAccent: "sky" },
        },
    ],
};

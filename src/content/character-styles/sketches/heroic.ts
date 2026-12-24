import type { CharacterStyle } from "@/lib/pixel-character";
import { layers } from "../street/skeleton";
import { held, slash } from "../street/weapons";
import { limbs, materials, NONE, on, pair, rig, scaleAnimations, scaleStances } from "./kit";

const FULL = { x: 2, y: 6, size: 58 };
const HEAD = { x: 19, y: 6, size: 24 };
const TORSO = { x: 15, y: 20, size: 28 };
const SCALE = [1.45, 1.5] as const;

/** Realistic proportions and long limbs. The clothes are layers of armor, cloth and a cape. */
export const heroicStyle: CharacterStyle = {
    id: "heroic",
    label: "Heroic",
    frame: { width: 60, height: 64, anchor: [31, 63] },
    layers,
    skeleton: rig({
        pelvis: [30, 41],
        chest: [0, -15],
        head: [1, -4],
        shoulders: [
            [-4, 1.5],
            [5, 1.5],
        ],
        hands: [
            [-6, 14],
            [8, 13],
        ],
        hips: [
            [-2, 0],
            [2.5, 0],
        ],
        feet: [
            [27, 60],
            [34, 60],
        ],
        arm: 7,
        leg: 9.8,
    }),
    ...materials({
        skin: { slot: "body", label: "Skin", default: "honey" },
        hair: { slot: "head", label: "Hair color", default: "silver" },
        top: { slot: "outfit", label: "Cloth color", default: "burgundy" },
        topAccent: { slot: "outfit", label: "Trim color", default: "yellow" },
        bottom: { slot: "outfit", label: "Trouser color", default: "charcoal" },
        shoes: { slot: "outfit", label: "Boot color", default: "chocolate" },
        accessory: { slot: "cape", label: "Cape color", default: "navy" },
        glow: { slot: "head", label: "Flame and rune color", default: "cyan" },
    }),
    body: [
        ...limbs("leg", "bottom", [2.7, 1.8], { shine: true }),
        ...limbs("leg", "shoes", [2.3, 2], { from: 0.55, shine: true }),
        ...pair("foot", [3, 1], [".fFFF", ".fFFFF", "fFFFFFZ", "zffffff"]),
        ...limbs("arm", "skin", [1.6, 1.4], { shine: true }),
        ...pair("hand", [1, 0], ["sSS", "sSS", ".sS"]),
        on("chest", "torso", [1, 5], ["sSS", "sSS", "sSS", "sSS", "sSS"]),
    ],
    slots: [
        {
            id: "body",
            label: "Skin",
            default: "standard",
            thumbnail: HEAD,
            parts: [{ id: "standard", label: "Standard", pieces: [] }],
        },
        {
            id: "head",
            label: "Head",
            default: "swept",
            thumbnail: HEAD,
            parts: [
                {
                    id: "swept",
                    label: "Swept hair",
                    pieces: [
                        on(
                            "head",
                            "head",
                            [4, 10],
                            [
                                ".SSSSSSS",
                                "SSSSSSSSS",
                                "SSSSSSSSS",
                                "sSSkkSkkS",
                                "ssSLISSLI".replaceAll("I", "W"),
                                "ssSSSSSSS",
                                "sSSSSSSSSS",
                                ".sSSSSSS",
                                ".ssSSkkS",
                                "..ssSSS",
                            ],
                            { contact: "below" },
                        ),
                        on(
                            "head",
                            "hairBack",
                            [9, 10],
                            [
                                "....HHHHH",
                                "...HHHHHH",
                                "..hHHHHHH",
                                "..hHHHHHH",
                                ".hHHHHHH",
                                ".hHHHHHH",
                                "hHHHHHH",
                                "hHHHHH",
                                "hHHhH",
                                ".hh.h",
                            ],
                            { flex: { from: 3, amount: 1.2 } },
                        ),
                        on(
                            "head",
                            "hairFront",
                            [6, 13],
                            [
                                "...HHHHHHH",
                                "..HHJJJHHHHH",
                                ".HHJJHHHHHHHH",
                                ".HHHHHHHHHhHH",
                                ".HHHHHHhHh.hH",
                                ".hHHHhh.....h",
                                ".hHHh",
                                ".hHh",
                                "..Hh",
                                "..h",
                            ],
                        ),
                    ],
                },
                {
                    id: "hood",
                    label: "Hood",
                    pieces: [
                        on(
                            "head",
                            "head",
                            [4, 9],
                            [
                                "LLLLLLLL",
                                "LLLLLLLLL",
                                "lLLL8LL8L",
                                "LLLL7LL7L",
                                "LLLLLLLLL",
                                "LLLLLLLL",
                                ".LLLLLL",
                                ".LLLLL",
                            ],
                            { contact: "below" },
                        ),
                        on(
                            "head",
                            "hairFront",
                            [6, 13],
                            [
                                "....TTTTTT",
                                "...TTTUUUTT",
                                "..tTTTUTTTTT",
                                ".tTTTTttttTTT",
                                ".tTTTt.....tT",
                                ".tTTT.......T",
                                ".tTTT",
                                ".ttTT",
                                ".ttTTt",
                                ".ttTTTt.....t",
                                "..ttTTTTttTT",
                                "...ttTTTTTT",
                            ],
                        ),
                    ],
                },
                {
                    id: "flame",
                    label: "Flame",
                    pieces: [
                        on(
                            "head",
                            "head",
                            [5, 14],
                            [
                                ".......7",
                                "....7..77",
                                "..7.77.77",
                                "..77777777",
                                ".7777887777",
                                ".777888877.",
                                "77788888777",
                                "77888888877",
                                "6788L88L87",
                                "6788L88L77",
                                ".677888877",
                                ".66777777",
                                "..666777",
                            ],
                            { flex: { from: 20, amount: 0 }, contact: "below" },
                        ),
                        on(
                            "head",
                            "hairBack",
                            [10, 11],
                            ["....6777", "..667777", ".6677777", "66.6777", "...667", "..66"],
                            { flex: { from: 0, amount: 1 } },
                        ),
                    ],
                },
            ],
        },
        {
            id: "outfit",
            label: "Outfit",
            default: "tabard",
            thumbnail: TORSO,
            parts: [
                {
                    id: "tabard",
                    label: "Plate and tabard",
                    pieces: [
                        on(
                            "chest",
                            "top",
                            [6, 2],
                            [
                                "....nMMMn",
                                "..mMMNNNMMM",
                                ".mMMTTUUTTNM",
                                ".mMTTTTUTTTNM",
                                ".mMTTTATTTTNM",
                                ".mMtTAAATTTNM",
                                ".mMtTTATTTTM",
                                "..mtTTATTTTM",
                                "..mtTTTTTTTM",
                                "..mtTTTTTTTm",
                                "...tTTTTTTt",
                                "...tTTTTTTt",
                                "..xaAAXXAAA",
                                "..ttTTTTTTT",
                                "..tTTTTTTTTT",
                                ".ttTTTtTTTTT",
                                ".tTTTTtTTTTT",
                                ".tTTTttTTTTT",
                                ".tTTTt.tTTTTT",
                                ".aAAAa.aAAAAA",
                            ],
                        ),
                        ...limbs("arm", "steel", [2.2, 1.9], { from: 0.5, to: 0.92, shine: true }),
                        ...limbs("arm", "top", [2, 1.8], { to: 0.5 }),
                        on(
                            "shoulderNear",
                            "handNear",
                            [3, 3],
                            ["..NNN", ".NNMMM", "mNMMMMM", "mMMMMMM", ".mmmmm"],
                            { contact: "around" },
                        ),
                    ],
                },
                {
                    id: "coat",
                    label: "Hunter coat",
                    pieces: [
                        on(
                            "chest",
                            "top",
                            [7, 3],
                            [
                                "...tTTTTTT",
                                "..tTTTaaTTT",
                                "..tTTTWaTTTT",
                                "..tTTTWWTTTTT",
                                "..tTTTWWTTTTT",
                                "..tTTTaATTTTT",
                                "..tTTTaATTTT",
                                "..tTTTaATTTT",
                                "...tTTaATTTT",
                                "...tTTaATTT",
                                "...tTTaATTT",
                                "...tTTaATTT",
                                "...llllQQlll",
                                "..tTTTTaTTTT",
                                "..tTTTTaTTTTT",
                                "..tTTTT.TTTTT",
                                ".tTTTTt..TTTTT",
                                ".tTTTTt..tTTTT",
                                ".tTTTT....TTTTT",
                                "tTTTTt....tTTTT",
                                "tTTTTt.....TTTT",
                                "tTTTT......tTTT",
                                "aAAAa.......AAA",
                            ],
                            { flex: { from: 14, amount: 0.8 } },
                        ),
                        ...limbs("arm", "top", [2.3, 2.1], { to: 0.88, shine: true }),
                        ...limbs("arm", "topAccent", [2.3, 2.2], { from: 0.8, to: 0.92 }),
                    ],
                },
            ],
        },
        {
            id: "cape",
            label: "Cape",
            default: "cape",
            thumbnail: FULL,
            parts: [
                NONE,
                {
                    id: "cape",
                    label: "Long cape",
                    pieces: [
                        on(
                            "chest",
                            "hairBack",
                            [13, 1],
                            Array.from({ length: 33 }, (_, y) => {
                                const left = Math.round(6 - Math.min(6, y * 0.3));
                                const width = 14 + Math.round(y * 0.12);
                                const row = [...Array(width).keys()]
                                    .map((x) => (x < 2 || (x + (y >> 3)) % 5 === 3 ? "2" : "3"))
                                    .join("");
                                const torn =
                                    y < 30
                                        ? row
                                        : [...row]
                                              .map((char, x) =>
                                                  (x + y * 2) % 4 < y - 29 ? "." : char,
                                              )
                                              .join("");
                                return ".".repeat(left) + torn;
                            }),
                            { flex: { from: 6, amount: 2.2 } },
                        ),
                        on(
                            "chest",
                            "hairFront",
                            [5, 3],
                            ["..33333333", ".3333433333", ".2333333332", "...2222222"],
                            { contact: "below" },
                        ),
                    ],
                },
                {
                    id: "scarf",
                    label: "Torn scarf",
                    pieces: [
                        on(
                            "chest",
                            "hairBack",
                            [20, 2],
                            [
                                "..........3333333",
                                ".....333333333333",
                                "..33333322222",
                                "333322222",
                                "22.2",
                            ],
                            { flex: { from: 0, amount: 1.2 } },
                        ),
                        on(
                            "chest",
                            "hairFront",
                            [5, 4],
                            ["...3333333", "..334433333", "..233333333", "...22222"],
                            { contact: "below" },
                        ),
                    ],
                },
            ],
        },
        {
            id: "weapon",
            label: "Weapon",
            default: "greatsword",
            armedOnly: true,
            thumbnail: FULL,
            parts: [
                {
                    id: "greatsword",
                    label: "Greatsword",
                    stance: "oneHand",
                    pieces: [
                        held(
                            "handNear",
                            [3, 22],
                            Array.from({ length: 27 }, (_, y) => {
                                const x = Math.round((26 - y) * 0.62);
                                const line =
                                    y === 0
                                        ? "..NN"
                                        : y < 20
                                          ? "NNMm"
                                          : y === 20
                                            ? "QRQQRQ"
                                            : y < 26
                                              ? "rR"
                                              : "QQ";
                                return (" ".repeat(Math.max(0, y === 20 ? x - 1 : x)) + line)
                                    .replaceAll(" ", ".")
                                    .padEnd(22, ".");
                            }),
                        ),
                        slash("handNear", "w", "W"),
                    ],
                },
                {
                    id: "rune-blade",
                    label: "Rune blade",
                    stance: "oneHand",
                    pieces: [
                        held(
                            "handNear",
                            [3, 20],
                            Array.from({ length: 24 }, (_, y) => {
                                const x = Math.round((23 - y) * 0.55);
                                const line =
                                    y === 0
                                        ? ".7"
                                        : y < 18
                                          ? y % 4 === 2
                                              ? "787"
                                              : "677"
                                          : y === 18
                                            ? "nMMn"
                                            : "nn";
                                return ".".repeat(x) + line.padEnd(19 - x, ".");
                            }),
                        ),
                        slash("handNear", "6", "8"),
                    ],
                },
            ],
        },
    ],
    defaultStance: "guard",
    stances: scaleStances([1.4, 1.4], ["guard", "oneHand"]),
    animations: scaleAnimations(SCALE).map((animation) =>
        animation.margin ? { ...animation, margin: [12, 32] } : animation,
    ),
    outfits: [
        {
            id: "knight",
            label: "Exiled knight",
            parts: { head: "swept", outfit: "tabard", cape: "cape", weapon: "greatsword" },
            colors: {
                hair: "silver",
                top: "burgundy",
                topAccent: "yellow",
                bottom: "charcoal",
                shoes: "chocolate",
                accessory: "navy",
            },
        },
        {
            id: "hunter",
            label: "Night hunter",
            parts: { head: "hood", outfit: "coat", cape: "scarf", weapon: "rune-blade" },
            colors: {
                top: "indigo",
                topAccent: "camel",
                bottom: "chocolate",
                shoes: "black",
                accessory: "red",
                glow: "amber",
            },
        },
        {
            id: "flame",
            label: "Flame revenant",
            parts: { head: "flame", outfit: "tabard", cape: "scarf", weapon: "rune-blade" },
            colors: {
                top: "forest",
                topAccent: "camel",
                bottom: "chocolate",
                shoes: "camel",
                accessory: "olive",
                glow: "cyan",
            },
        },
    ],
};

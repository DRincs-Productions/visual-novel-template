import type { CharacterStyle, Part, PixelGrid } from "@/lib/pixel-character";
import { layers } from "../street/skeleton";
import { held, slash } from "../street/weapons";
import { eyes, limbs, materials, NONE, on, pair, rig, scaleAnimations, scaleStances } from "./kit";

const FULL = { x: 1, y: 0, size: 36 };
const HEAD = { x: 6, y: 1, size: 26 };
const EYES = { x: 12, y: 11, size: 14 };
const SCALE = [0.5, 0.45] as const;

/** 12 columns: the eyes are in 1-4 and 8-11. */
const eyeShape = (id: string, label: string, grid: PixelGrid): Part => ({
    id,
    label,
    pieces: [eyes([4, 9], grid, ["", "", "", "L..L...L..L", ".LL.....LL."])],
});

const outfit = (
    id: string,
    label: string,
    grid: PixelGrid,
    sleeve: string,
    legs: string,
): Part => ({
    id,
    label,
    pieces: [
        on("chest", "top", [5, 1], grid),
        ...limbs("arm", sleeve, [1.1, 1.3], { to: 0.85 }),
        ...limbs("leg", legs, [1.4, 1.3]),
    ],
});

/** Half of the height is the head, so the face and the hair do the talking. */
export const chibiStyle: CharacterStyle = {
    id: "chibi",
    label: "Chibi",
    frame: { width: 38, height: 36, anchor: [19, 35] },
    layers,
    skeleton: rig({
        pelvis: [19, 29],
        chest: [0, -5],
        head: [0, -1],
        shoulders: [
            [-3, 1.5],
            [3, 1.5],
        ],
        hands: [
            [-5, 5],
            [5, 5],
        ],
        hips: [
            [-1.5, 0],
            [2, 0],
        ],
        feet: [
            [17, 32],
            [21, 32],
        ],
        arm: 2.5,
        leg: 1.8,
    }),
    ...materials({
        skin: { slot: "body", label: "Skin", default: "porcelain" },
        hair: { slot: "hair", label: "Hair color", default: "pink" },
        iris: { slot: "eyes", label: "Eye color", default: "violet" },
        top: { slot: "outfit", label: "Outfit color", default: "sky" },
        topAccent: { slot: "outfit", label: "Outfit accent", default: "white" },
        shoes: { slot: "outfit", label: "Shoe color", default: "chocolate" },
        accessory: { slot: "hat", label: "Hat color", default: "red" },
        glow: { slot: "weapon", label: "Magic color", default: "amber" },
    }),
    body: [
        ...pair("hand", [0, 0], ["SS", "sS"]),
        ...pair("foot", [2, 0], [".fF..", "fFFFF", "zffff"]),
        on(
            "head",
            "head",
            [8, 13],
            [
                "....SSSSSSSS",
                "..SSSSSSSSSSSS",
                ".SSSSSSSSSSSSSS",
                ".SSSSSSSSSSSSSS",
                "SSSSSSSSSSSSSSSS",
                "SSSSSSSSSSSSSSSS",
                "SSSSSSSSSSSSSSSS",
                "sSSSSSSSSSSSSSSS",
                "sSSSSSSSSSSSSSSS",
                "ssSSSSSSSSSSSSSS",
                ".sSsSSSSkkSSSsS.",
                "..ssSSSSSSSSSS..",
                "....ssSSSSSS....",
            ],
            { contact: "below" },
        ),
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
            id: "hair",
            label: "Hair",
            default: "twin-tails",
            thumbnail: FULL,
            parts: [
                {
                    id: "twin-tails",
                    label: "Twin tails",
                    pieces: [
                        on(
                            "head",
                            "hairBack",
                            [14, 12],
                            [
                                ".HHH.....................HHH",
                                "HHJHH...................HHHHH",
                                "HJHHH...................HHHHH",
                                "HHHHH...................HHHHH",
                                "HHHHH...................HHHHH",
                                "hHHHH...................hHHHH",
                                "hHHH.....................HHHh",
                                "hHHH.....................HHHh",
                                ".hHH.....................HHh",
                                ".hHh.....................hHh",
                                "..h.......................h",
                            ].map((row) => row.slice(0, 29)),
                            { flex: { from: 3, amount: 0.7 } },
                        ),
                        on(
                            "head",
                            "hairFront",
                            [10, 16],
                            [
                                "......HHHHHHHH",
                                "....HHHHHHHHHHHH",
                                "...HHHJJJJJJHHHHH",
                                "..HHHJHHHHHHJHHHHH",
                                "..HHHHHHHHHHHHHHHH",
                                ".HHHHHHHHHHHHHHHHHH",
                                ".HHHHHHHHHHhHHHHHHH",
                                ".HHHHHhHHHh.hHHhHHH",
                                ".HHHh.hHh....hh.hHH",
                                ".HHh.............HH",
                                ".hH..............Hh",
                                "..h..............h",
                            ],
                        ),
                    ],
                },
                {
                    id: "fluffy",
                    label: "Fluffy",
                    pieces: [
                        on(
                            "head",
                            "hairFront",
                            [10, 17],
                            [
                                "......HH..HHH",
                                "....HHHHHHHHHHH",
                                "..HHHHHJJJHHHHHHH",
                                "..HHHJJHHHHHJHHHHH",
                                ".HHHHHHHHHHHHHHHHHH",
                                "HHHHHHHHHHHHHHHHHHH",
                                ".HHHHHHHHHHHHHHHHHHH",
                                "HHHHHHhHHHhHHHHhHHH",
                                ".HHHHh.hHh..hHh.hHH",
                                "hHHHh............Hh",
                                ".hHHh............h",
                                "..hh",
                            ],
                        ),
                    ],
                },
                {
                    id: "cat-bob",
                    label: "Cat-ear bob",
                    pieces: [
                        on(
                            "head",
                            "hairFront",
                            [11, 19],
                            [
                                "....H.........H",
                                "...HHH.......HHH",
                                "...HSHH.....HHSHH",
                                "...HSSHHHHHHHSSHH",
                                "...HHHHHHHHHHHHHHH",
                                "...HHHJJJJJJJHHHHHH",
                                "..HHHJHHHHHHHJHHHHH",
                                "..HHHHHHHHHHHHHHHHHH",
                                "..HHHHHHHHHHHHHHHHHH",
                                "..HHHHHHHHHHHHHHHHHH",
                                "..HHHHhhhhhhhhhhhHHH",
                                "..HHHh............HH",
                                "..HHHh............HH",
                                ".hHHHh............HH",
                                ".hHHH.............HHH",
                                ".hHHH.............HHH",
                                "..hhH.............Hh",
                            ],
                        ),
                    ],
                },
            ],
        },
        {
            id: "eyes",
            label: "Eyes",
            default: "sparkle",
            thumbnail: EYES,
            parts: [
                eyeShape("sparkle", "Sparkle", [
                    "LLLL...LLLL",
                    "LWpI...LWpI",
                    ".Wpi....Wpi",
                    ".ipI....ipI",
                    ".IPW....IPW",
                ]),
                eyeShape("gentle", "Gentle", [
                    "",
                    "LLLL...LLLL",
                    ".WpI....WpI",
                    ".ipI....ipI",
                    ".PP.....PP",
                ]),
                eyeShape("star", "Starry", [
                    "LLLL...LLLL",
                    ".iPi....iPi",
                    ".P#P....P#P",
                    ".iPi....iPi",
                    ".iii....iii",
                ]),
                eyeShape("happy", "Happy", ["", "", ".LL.....LL", "L..L...L..L"]),
            ],
        },
        {
            id: "outfit",
            label: "Outfit",
            default: "sailor",
            thumbnail: { x: 10, y: 18, size: 18 },
            parts: [
                outfit(
                    "sailor",
                    "Sailor",
                    [
                        "..AAAAAA",
                        ".AATATAA",
                        ".tTAXATT",
                        ".tTTATTT",
                        ".xaAAAAA",
                        "tTTTTTTTT",
                        "tTtTTtTTtT",
                        ".t.t..t.t",
                    ],
                    "topAccent",
                    "skin",
                ),
                outfit(
                    "hoodie",
                    "Hoodie",
                    [
                        "..tTTTT",
                        ".tTTTTTT",
                        ".tTXTXTT",
                        ".tTTTTTT",
                        ".tTAAATT",
                        ".tTTTTTT",
                        "..aAAAA",
                    ],
                    "top",
                    "topAccent",
                ),
                outfit(
                    "knight",
                    "Little knight",
                    [
                        "..aAAAA",
                        ".NNMMMNN",
                        ".mMTTTMM",
                        ".mMTUTMM",
                        ".xaAAAAA",
                        ".tTTTTTT",
                        ".tTt.tTT",
                    ],
                    "steel",
                    "steel",
                ),
            ],
        },
        {
            id: "hat",
            label: "Hat",
            default: "bow",
            thumbnail: HEAD,
            parts: [
                NONE,
                {
                    id: "bow",
                    label: "Big bow",
                    pieces: [
                        on(
                            "head",
                            "accessory",
                            [8, 18],
                            ["33...33", "343.343", "3332333", "233.332", "22...22"],
                            { contact: "below" },
                        ),
                    ],
                },
                {
                    id: "witch",
                    label: "Witch hat",
                    pieces: [
                        on(
                            "head",
                            "accessory",
                            [11, 20],
                            [
                                "......333",
                                ".....3333",
                                "....33433",
                                "...334333",
                                "...33433333",
                                "..3343333333",
                                "..7777777777777".slice(0, 15),
                                ".33333333333333",
                                "333333333333333333",
                                ".22222222222222222222",
                            ].map((row, y) => (y < 8 ? `...${row}` : row)),
                            { contact: "below" },
                        ),
                    ],
                },
            ],
        },
        {
            id: "weapon",
            label: "Weapon",
            default: "wand",
            armedOnly: true,
            thumbnail: FULL,
            parts: [
                {
                    id: "wand",
                    label: "Star wand",
                    stance: "oneHand",
                    pieces: [
                        held(
                            "handNear",
                            [1, 9],
                            [
                                "......7..",
                                ".....787.",
                                "...7788877",
                                "....78887",
                                "....77.77",
                                "....R....",
                                "...R.....",
                                "..R......",
                                ".R.......",
                                "R........",
                            ].map((row) => row.padEnd(10, ".")),
                        ),
                        slash("handNear", "6", "8"),
                    ],
                },
                {
                    id: "short-sword",
                    label: "Short sword",
                    stance: "oneHand",
                    pieces: [
                        held(
                            "handNear",
                            [1, 9],
                            [
                                "........NN",
                                ".......NMm",
                                "......NMm.",
                                ".....NMm..",
                                "....NMm...",
                                "...NMm....",
                                "Q.NMm.....",
                                "RQMm......",
                                ".RQ.......",
                                "RrRQ......",
                            ],
                        ),
                        slash("handNear", "w", "W"),
                    ],
                },
            ],
        },
    ],
    defaultStance: "guard",
    stances: scaleStances(SCALE, ["guard", "oneHand"]),
    animations: scaleAnimations(SCALE).map((animation) =>
        animation.margin ? { ...animation, margin: [8, 20] } : animation,
    ),
    outfits: [
        {
            id: "sailor",
            label: "Magic sailor",
            parts: {
                hair: "twin-tails",
                eyes: "sparkle",
                outfit: "sailor",
                hat: "bow",
                weapon: "wand",
            },
            colors: {
                hair: "pink",
                iris: "violet",
                top: "sky",
                topAccent: "white",
                accessory: "red",
                shoes: "chocolate",
            },
        },
        {
            id: "witch",
            label: "Hoodie witch",
            parts: {
                hair: "fluffy",
                eyes: "gentle",
                outfit: "hoodie",
                hat: "witch",
                weapon: "wand",
            },
            colors: {
                hair: "lime",
                iris: "amber",
                top: "lilac",
                topAccent: "indigo",
                accessory: "royal-purple",
                shoes: "black",
            },
        },
        {
            id: "knight",
            label: "Cat knight",
            parts: {
                hair: "cat-bob",
                eyes: "star",
                outfit: "knight",
                hat: "none",
                weapon: "short-sword",
            },
            colors: {
                hair: "silver",
                iris: "teal",
                top: "red",
                topAccent: "yellow",
                shoes: "charcoal",
            },
        },
    ],
};

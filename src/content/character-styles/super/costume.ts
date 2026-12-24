import type { GridPiece, LimbPiece, Part, PixelGrid, Point } from "@/lib/pixel-character";
import { art, NONE, on } from "../sketches/kit";
import { legs, waist } from "../street/bottoms";
import { footwear, shoes } from "../street/shoes";
import { sleeves, torso } from "../street/tops";

/** Broad shoulders and a narrow waist, with the muscles as shadows. */
const MUSCLES: PixelGrid = [
    "....tTTt..",
    ".TTTTTTTT.",
    "tTUUTTTUUT",
    "tTUTTtTUTT",
    "tTTTTtTTTT",
    "ttttTttttt",
    ".tTTTtTTT.",
    ".tTtTtTtT.",
    ".tTTTtTTT.",
    ".ttTTtTTt.",
    ".tTTTTTTT.",
    ".tTTTTTTT.",
];

const HIPS: PixelGrid = [".tTTTTTTT.", ".tTTTTTTT.", ".tTTTTTTT."];

/** A one-piece suit from the neck to the ankles. */
const suit = (
    id: string,
    label: string,
    grid: PixelGrid,
    pieces: (GridPiece | LimbPiece)[] = [],
    { arms = "top", legs: legChannel = "top" } = {},
): Part => ({
    id,
    label,
    pieces: [
        waist(HIPS),
        ...legs({ to: 1, radius: [2, 1.4], channel: legChannel, shine: true }),
        torso(art(grid)),
        ...sleeves({ to: 0.95, radius: [1.8, 1.3], channel: arms, shine: true }),
        ...pieces,
    ],
});

export const suits: Part[] = [
    suit("classic", "Classic spandex", MUSCLES),
    suit(
        "two-tone",
        "Two-tone",
        [
            "....aAAa..",
            ".AAAAAAAA.",
            "aAXXAAAXXA",
            "aAXAAaAXAA",
            "aAAAAAAAAA",
            "ttAAAAAAtt",
            ".tTAAAATT.",
            ".tTtAAtTT.",
            ".tTTTtTTT.",
            ".ttTTtTTt.",
            ".tTTTTTTT.",
            ".tTTTTTTT.",
        ],
        [],
        { arms: "topAccent" },
    ),
    suit(
        "panel",
        "Side panels",
        [
            "....aAAa..",
            ".tTAAAATT.",
            "tTTAXXATTT",
            "tTUAAAATUT",
            "tTTAAAATTT",
            "ttTAAAATTt",
            ".tTTAATTT.",
            ".tTTAATTT.",
            ".tTAAAATT.",
            ".tTAAAATT.",
            ".tAAAAAAT.",
            ".tAAAAAAT.",
        ],
        [...legs({ from: 0.1, to: 0.95, radius: [0.9, 0.6], channel: "topAccent" })],
    ),
    suit(
        "speed",
        "Speed stripes",
        [
            "....tTTt..",
            ".TTTTTTTT.",
            "tTUUTTTUUT",
            "aAUTTTTTTT",
            "XAAATTTTTT",
            "ttXAAATTTt",
            ".tTTXAAAT.",
            ".tTTTTXAA.",
            ".tTTTtTTA.",
            ".ttTTtTTt.",
            ".tTTTTTTT.",
            ".tTTTTTTT.",
        ],
        [
            ...sleeves({ channel: "topAccent", from: 0.35, to: 0.5, radius: [1.9, 1.8] }),
            ...legs({ channel: "topAccent", from: 0.3, to: 0.4, radius: [2, 2] }),
            ...legs({ channel: "topAccent", from: 0.5, to: 0.58, radius: [1.9, 1.9] }),
        ],
    ),
    suit(
        "armor",
        "Powered armor",
        [
            "...nNNNn..",
            "tTUUTTTUUT",
            "tUUTTTTTUT",
            "tUTT77TTTT",
            "tTT7887TTT",
            "ttTT77TTTt",
            ".aAAAAAAa.",
            ".tTTAATTT.",
            ".tTTAATTT.",
            ".aAAAAAAa.",
            ".tTTTTTTT.",
            ".tTTTTTTT.",
        ],
        [
            ...sleeves({ to: 0.3, radius: [2.5, 2.2], shine: true }),
            ...sleeves({ channel: "topAccent", from: 0.42, to: 0.55, radius: [1.8, 1.8] }),
            ...legs({ from: 0, to: 0.38, radius: [2.4, 2.2], shine: true }),
            ...legs({ channel: "topAccent", from: 0.42, to: 0.56, radius: [2, 2] }),
        ],
    ),
    suit(
        "tactical",
        "Tactical vest",
        [
            "...lLLLl..",
            ".aAAAAAAA.",
            "aAXAAaAXAA",
            "aAAAAaAAAA",
            "aAaaAaAaaA",
            "aAAAAaAAAA",
            "aAaaAaAaaA",
            ".aAAAaAAA.",
            ".aaaaaaaa.",
            ".tTTTtTTT.",
            ".tTTTTTTT.",
            ".tTTTTTTT.",
        ],
        [
            ...legs({ channel: "topAccent", from: 0.42, to: 0.56, radius: [2.1, 2.1] }),
            ...sleeves({ channel: "topAccent", from: 0.42, to: 0.56, radius: [1.9, 1.9] }),
        ],
    ),
    suit(
        "jacket",
        "Hero jacket",
        [
            "..AAttAA..",
            ".aAATTAAA.",
            "aAXATTAXAA",
            "aAAATTAAAA",
            "aAAATtAAAA",
            "aAAATTAAAA",
            "aAAATtAAAA",
            "aAAATTAAAA",
            "aaaaTtaaaa",
            ".tTTTTTTT.",
            ".tTTTTTTT.",
            ".tTTTTTTT.",
        ],
        [...sleeves({ channel: "topAccent", to: 0.95, radius: [2, 1.7], shine: true })],
    ),
    suit("dress", "Battle dress", MUSCLES, [
        on(
            "pelvis",
            "skirt",
            [6, 1],
            [
                "..aAAAAAAA",
                "..tTTtTTTTT",
                ".tTTtTTTtTT",
                ".tTTtTTTtTTT",
                "tTTtTTTTtTTT",
                "aAAaAAAAaAAA",
            ],
            { flex: { from: 2, amount: 0.8 }, contact: "below" },
        ),
    ]),
    suit("cosmic", "Starfield", [
        "....tTTt..",
        ".TWTTTTTT.",
        "tTTTTTWTTT",
        "tTTTTtTTTW",
        "tWTTTtTTTT",
        "ttttTttWtt",
        ".tTTTtTTT.",
        ".tTWTtTTT.",
        ".tTTTtTTW.",
        ".ttTTtTTt.",
        ".tTTTWTTT.",
        ".tWTTTTTT.",
    ]),
    suit(
        "scales",
        "Sea scales",
        [
            "....aAAa..",
            ".UTtUTtUT.",
            "TtUTtUTtUT",
            "UTtUTtUTtU",
            "TtUTtUTtUT",
            "tTtTTtTTtT",
            ".tUTtUTtU.",
            ".UTtUTtUT.",
            ".tUTtUTtU.",
            ".UTtUTtUT.",
            ".tUTtUTtU.",
            ".UTtUTtUT.",
        ],
        [...sleeves({ channel: "topAccent", from: 0.55, to: 0.95, radius: [1.7, 1.4] })],
    ),
    {
        id: "sleeveless",
        label: "Sleeveless",
        pieces: [
            waist(HIPS),
            ...legs({ to: 1, radius: [2, 1.4], shine: true, channel: "top" }),
            torso([
                ...MUSCLES.slice(0, 1),
                "..TTTTTTT.",
                ".TUUTTTUU.",
                ".TUTTtTUT.",
                ".TTTTtTTT.",
                ".tttTtttt.",
                ...MUSCLES.slice(6),
            ]),
            ...sleeves({ channel: "skin", to: 0.9, radius: [1.9, 1.3], shine: true }),
        ],
    },
    {
        id: "brute",
        label: "Bare-chested brute",
        pieces: [
            waist([".aAAAAAAA.", "tTTTTTTTT.", "tTTTTTTTT."]),
            ...legs({ to: 0.62, radius: [2.4, 2.3], channel: "top" }),
            torso([
                "...ssSSs..",
                "SSSSSSSSSS",
                "sSqqSSSqqS",
                "sSqSSsSqSS",
                "sSSSSsSSSS",
                "sssssssssS",
                ".sSSSsSSS.",
                ".sSsSsSsS.",
                ".sSSSsSSS.",
                ".ssSSsSSs.",
            ]),
            ...sleeves({ channel: "skin", to: 0.95, radius: [2.6, 1.7], shine: true }),
        ],
    },
];

/** On the chest, over the suit. `v`, `V` and `K` are the emblem color. */
const emblem = (id: string, label: string, grid: PixelGrid): Part => ({
    id,
    label,
    pieces: [on("chest", "emblem", [Math.floor(grid[0].length / 2) - 1, -1], grid)],
});

export const emblems: Part[] = [
    NONE,
    emblem("star", "Star", ["..V..", "VVKVV", ".VVV.", "VV.VV"]),
    emblem("bolt", "Bolt", ["..VK", ".VV.", "VVVV", "..V.", ".V.."]),
    emblem("ring", "Ring", [".VVV.", "VV.VV", "V.K.V", "VV.VV", ".VVV."]),
    emblem("sun", "Sun", ["V.V.V", ".VKV.", "VKKKV", ".VKV.", "V.V.V"]),
    emblem("moon", "Crescent", [".VV..", "VV...", "VV..V", ".VVV."]),
    emblem("chevron", "Chevron", ["..V..", ".VVV.", "VV.VV", "V...V"]),
    emblem("diamond", "Diamond", ["..V..", ".VKV.", "VKVVV", ".VVV.", "..V.."]),
    emblem("flame", "Flame", ["..V..", ".VV..", "VVKV.", "VKKVV", ".VVV."]),
    emblem("wings", "Wings", ["V.....V", "VVVKVVV", ".VVVVV.", "...V..."]),
    emblem("paw", "Paw", ["V.V.V", ".....", ".VVV.", "VVVVV"]),
    emblem("heart", "Heart", ["VV.VV", "VKVVV", ".VVV.", "..V.."]),
    emblem("planet", "Planet", ["..VV.", ".VKVV", "vvvvv", ".VVV.", "..V.."]),
    emblem("drop", "Drop", ["..V..", ".VVV.", ".KVV.", ".VVV."]),
    emblem("exclaim", "Exclamation", ["VV", "VV", "VV", "..", "VV"]),
];

/** Trunks use `bottom`, belts use `bottomAccent`. They go over the suit. */
const belt = (id: string, label: string, grid: PixelGrid, pieces: LimbPiece[] = []): Part => ({
    id,
    label,
    pieces: [on("pelvis", "belt", [5, 2], grid, { contact: "below" }), ...pieces],
});

export const belts: Part[] = [
    NONE,
    belt("belt", "Belt", ["..eDDEDDDD"]),
    belt(
        "trunks",
        "Trunks and belt",
        ["..eDDEEDDD", "..bBBBBBBB", "..bBBBBBBB", "..bBBBBBBB"],
        legs({ to: 0.16, radius: [2.2, 2.1] }),
    ),
    belt(
        "shorts",
        "Fight shorts",
        ["..eDDDDDDD", "..bBBBBBBB", ".bBBBBBBBB", ".bBBBBBBBB"],
        legs({ to: 0.42, radius: [2.3, 2.5] }),
    ),
    belt("utility", "Utility belt", ["..dDDEEDDD", ".DD.DEEDDD", ".dd.....dd"]),
    belt("champion", "Champion belt", ["..dDDDEEDD", "..dDDEWWED", "....DDEED."]),
    belt("sash", "Sash", [
        "..dDDDDDDD",
        "..DD......",
        ".DDD......",
        ".DD.......",
        "dDD.......",
        "dD........",
    ]),
    belt(
        "holster",
        "Holster",
        ["..dDDDEDDD", "..dD......"],
        legs({ channel: "bottomAccent", from: 0.2, to: 0.3, radius: [2.2, 2.2] }),
    ),
];

/** From the wrist up the forearm, with the hand. */
const gloves = (
    id: string,
    label: string,
    from: number,
    radius: Point,
    hand: PixelGrid = ["34", "23"],
    pieces: LimbPiece[] = [],
): Part => ({
    id,
    label,
    pieces: [
        ...sleeves({ channel: "accessory", from, to: 0.98, radius, shine: true }),
        ...pieces,
        on("handFar", "armFar", [Math.floor(hand[0].length / 2) - 1, 0], hand),
        on("handNear", "handNear", [Math.floor(hand[0].length / 2), 0], hand),
    ],
});

export const gloveStyles: Part[] = [
    NONE,
    gloves("gloves", "Gloves", 0.72, [1.5, 1.4]),
    gloves("long", "Long gloves", 0.42, [1.8, 1.4]),
    gloves("gauntlets", "Gauntlets", 0.5, [2.6, 1.5]),
    gloves(
        "trimmed",
        "Trimmed gauntlets",
        0.52,
        [2.4, 1.5],
        undefined,
        sleeves({ channel: "topAccent", from: 0.48, to: 0.58, radius: [2.5, 2.4] }),
    ),
    gloves("fingerless", "Fingerless", 0.7, [1.5, 1.4], ["33", "sS"]),
    gloves("fists", "Power fists", 0.55, [2, 2.2], [".33.", "3443", "3333", ".22."]),
    {
        id: "bracers",
        label: "Steel bracers",
        pieces: sleeves({ channel: "steel", from: 0.55, to: 0.9, radius: [1.8, 1.6], shine: true }),
    },
];

const boot = (
    id: string,
    label: string,
    from: number,
    flat: PixelGrid,
    toe: PixelGrid,
    extra: LimbPiece[] = [],
): Part => {
    const part = shoes(id, label, { flat, toe, shaft: { from, channel: "shoes" } });
    return { ...part, pieces: [...part.pieces, ...extra] };
};
const PLAIN = {
    flat: [".fFF..", "fFFFFZ", "zffFFF"],
    toe: [".fFF.", "fFFF.", ".fFFF", "..fFF"],
};
const STREET_SHOES = ["chunky-sneakers", "high-tops", "doc-boots", "side-stripe"];

export const boots: Part[] = [
    boot("tall", "Tall boots", 0.45, PLAIN.flat, PLAIN.toe),
    boot("ankle", "Ankle boots", 0.78, PLAIN.flat, PLAIN.toe),
    boot(
        "cuffed",
        "Cuffed boots",
        0.5,
        PLAIN.flat,
        PLAIN.toe,
        legs({ channel: "sole", from: 0.44, to: 0.54, radius: [2.2, 2.2] }),
    ),
    boot(
        "armored",
        "Rocket boots",
        0.45,
        [".fGG..", "fFFFGF", "f77f77"],
        [".fGG.", "fFFG.", "7fFFF", ".7fFF"],
        legs({ channel: "sole", from: 0.45, to: 0.52, radius: [2.1, 2.1] }),
    ),
    boot(
        "winged",
        "Winged boots",
        0.6,
        ["WWFF..", ".WWFFF", "ffFFFF"],
        ["WfFF.", "WWFF.", ".fFFF", "..fFF"],
    ),
    ...footwear.filter(({ id }) => STREET_SHOES.includes(id)),
];

/**
 * A cloth from the shoulders down. It widens to the back, and `hem` cuts its last rows.
 * `<`, `{`, `}` and `>` are the cape color, from the darkest shade.
 */
function cloth(
    length: number,
    spread: number,
    hem: (x: number, left: number) => number,
): PixelGrid {
    return art(
        Array.from({ length }, (_, y) => {
            const start = Math.round(spread * (1 - (y / (length - 1)) ** 0.8));
            const width = 9 + spread - start;
            const row = Array.from({ length: width }, (_, x) => {
                const column = start + x;
                if (length - y <= hem(column, start)) return ".";
                return x === 0 || (column + (y >> 3)) % 4 === 0
                    ? "{"
                    : x === 1 && y > 2
                      ? ">"
                      : "}";
            });
            return ".".repeat(start) + row.join("");
        }),
    );
}

const COLLAR = on("chest", "collar", [5, 2], ["...}>>}}..", ".{}}}}}}}.", ".{}.....}."], {
    contact: "below",
});

const cape = (
    id: string,
    label: string,
    grid: PixelGrid,
    spread: number,
    front: GridPiece[] = [COLLAR],
): Part => ({
    id,
    label,
    pieces: [
        on("chest", "cape", [spread + 5, 0], grid, { flex: { from: 3, amount: 1.8 } }),
        ...front,
    ],
});

export const capes: Part[] = [
    NONE,
    cape(
        "long",
        "Long cape",
        cloth(20, 6, (x) => (x % 5 === 2 ? 1 : 0)),
        6,
    ),
    cape(
        "short",
        "Short cape",
        cloth(11, 4, () => 0),
        4,
    ),
    cape(
        "scalloped",
        "Scalloped cape",
        cloth(20, 7, (x) => [0, 1, 2, 2, 1][x % 5]),
        7,
    ),
    cape(
        "tattered",
        "Tattered cape",
        cloth(19, 6, (x) => [0, 3, 1, 5, 2, 0, 4][x % 7]),
        6,
    ),
    cape(
        "collar",
        "High collar",
        cloth(20, 6, () => 0),
        6,
        [
            on(
                "chest",
                "cape",
                [6, 7],
                [
                    "{}........",
                    "{}}.......",
                    "{}}}......",
                    ".{}}}.....",
                    ".{}}}}....",
                    "..{}}}}}}.",
                    "..{}}}}}}.",
                ],
            ),
            on("chest", "collar", [5, 2], ["{}}....}}.", ".{}}}}}}}.", "..{....{.."], {
                contact: "below",
            }),
        ],
    ),
    {
        id: "scarf",
        label: "Twin scarf",
        pieces: [
            on(
                "chest",
                "cape",
                [15, 1],
                [
                    "........}}}}}",
                    ".....}}}}}}}}",
                    "..}}}}}}{{{{",
                    "}}}}{{{.....",
                    "{{...}}}}}}",
                    "..}}}}}{{",
                    "}}}{{{",
                    "{{",
                ],
                { flex: { from: 0, amount: 1 } },
            ),
            on("chest", "collar", [4, 3], ["..}>>}}}.", ".{}}}}}}}", "..{{{{{{."], {
                contact: "below",
            }),
        ],
    },
    {
        id: "wings",
        label: "Light wings",
        pieces: [
            on(
                "chest",
                "cape",
                [16, 8],
                [
                    "77..........",
                    "6877........",
                    ".68877......",
                    "..688877....",
                    "77.6888877..",
                    "6887.6888877",
                    ".68887688888",
                    "..6688888888",
                    "....66888888",
                    ".....668888",
                    "......6688",
                    "........66",
                ],
                { flex: { from: 0, amount: 0.4 } },
            ),
        ],
    },
    {
        id: "jetpack",
        label: "Jetpack",
        pieces: [
            on(
                "chest",
                "cape",
                [8, -1],
                [
                    ".nNNn",
                    "nMNMM",
                    "nMNMM",
                    "nMMMM",
                    "nM}MM",
                    "nM}MM",
                    "nMMMM",
                    ".nMMn",
                    ".7887",
                    "..88",
                    "..7",
                ],
            ),
            on("chest", "collar", [3, 0], ["{......", ".{.....", "..{{{{{"]),
        ],
    },
];

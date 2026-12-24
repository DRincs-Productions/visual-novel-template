import type { GridPiece, Part, PixelGrid, Point } from "@/lib/pixel-character";

type Drawing = { grid: PixelGrid; origin: Point };

/** Quarter turns and mirrors keep every pixel, unlike other rotations. */
const TURNS = {
    /** Leaning back instead of forward. */
    back: ([x, y]: Point): Point => [-x, y],
    /** From upright to pointing forward. */
    forward: ([x, y]: Point): Point => [-y, -x],
    /** Forward and lower. */
    down: ([x, y]: Point): Point => [-y, x],
};

function turn({ grid, origin }: Drawing, map: (point: Point) => Point): Drawing {
    const pixels = grid.flatMap((row, y) =>
        [...row].map((char, x) => ({ char, at: map([x - origin[0], y - origin[1]]) })),
    );
    const left = Math.min(...pixels.map(({ at }) => at[0]));
    const top = Math.min(...pixels.map(({ at }) => at[1]));
    const width = Math.max(...pixels.map(({ at }) => at[0])) - left + 1;
    const height = Math.max(...pixels.map(({ at }) => at[1])) - top + 1;
    const rows = Array.from({ length: height }, () => Array<string>(width).fill("."));
    for (const { char, at } of pixels) rows[at[1] - top][at[0] - left] = char;
    return { grid: rows.map((row) => row.join("")), origin: [-left, -top] };
}

export const held = (point: "handNear" | "handFar", origin: Point, grid: PixelGrid): GridPiece => ({
    kind: "grid",
    layer: "weapon",
    point,
    origin,
    grid,
    contact: "around",
    variantKey: "weapon",
    variants: {
        back: turn({ grid, origin }, TURNS.back),
        forward: turn({ grid, origin }, TURNS.forward),
        down: turn({ grid, origin }, TURNS.down),
    },
});

/** What a strike leaves in the air: visible only in the frames that ask for it. */
export const effect = (point: "handNear" | "handFar", hit: Drawing, fade: Drawing): GridPiece => ({
    kind: "grid",
    layer: "handNear",
    point,
    origin: [0, 0],
    grid: [],
    variantKey: "fx",
    variants: { hit, fade },
});

/** A blade trail, from above the head to the front. `light` and `base` are legend characters. */
export const slash = (point: "handNear" | "handFar", base: string, light: string): GridPiece => {
    const paint = (rows: string[]) =>
        rows.map((row) => row.replaceAll("a", base).replaceAll("b", light));
    return effect(
        point,
        {
            origin: [2, 21],
            grid: paint([
                "aaa................",
                "..aabaa............",
                ".....abbaa.........",
                ".......abbba.......",
                ".........abbba.....",
                "..........abbbba...",
                "............abbba..",
                ".............abbba.",
                "..............abbba",
                "...............abba",
                "................aba",
                ".................a.",
            ]),
        },
        {
            origin: [-7, 14],
            grid: paint([
                "...a......",
                ".....aa...",
                "......ab..",
                ".......ab.",
                "........ab",
                ".........a",
                ".........a",
            ]),
        },
    );
};

/** A flash at the end of the barrel, then the shot flying away. `muzzle` is seen from the hand. */
export const shot = (point: "handNear" | "handFar", [x, y]: Point): GridPiece =>
    effect(
        point,
        { origin: [-x, 2 - y], grid: ["..7...", "78.7..", "888877", "78.7..", "..7..."] },
        { origin: [-x - 5, -y], grid: ["6778888"] },
    );

const BOW: Drawing = {
    origin: [7, 9],
    grid: [
        ".....RQ..",
        "....wRQ..",
        "....w.RQ.",
        "...w..RQ.",
        "...w...R.",
        "..w....RQ",
        "..w....RQ",
        ".w.....RQ",
        ".w.....rR",
        "wMMMMMMrRN",
        ".w.....rR",
        ".w.....RQ",
        "..w....RQ",
        "..w....RQ",
        "...w...R.",
        "...w..RQ.",
        "....w.RQ.",
        "....wRQ..",
        ".....RQ..",
    ].map((row) => row.padEnd(10, ".")),
};
/** The arrow is gone and the string is straight. */
const RELEASED_BOW: Drawing = {
    ...BOW,
    grid: BOW.grid.map((row, y) => {
        const wood = row.replace(/[wMN]/g, ".");
        return y > 0 && y < BOW.grid.length - 1 ? `${wood.slice(0, 4)}w${wood.slice(5)}` : wood;
    }),
};

export const weapons: Part[] = [
    {
        id: "none",
        label: "Bare hands",
        pieces: [
            effect(
                "handNear",
                { origin: [-3, 2], grid: ["W..W.", ".WW..", "WWWWW", ".WW..", "W..W."] },
                { origin: [-5, 1], grid: ["w.w", "...", "w.w"] },
            ),
        ],
    },
    {
        id: "sword",
        label: "Longsword",
        stance: "oneHand",
        pieces: [
            held(
                "handNear",
                [2, 14],
                [
                    "..........NN",
                    ".........NMm",
                    ".........NMm",
                    "........NMm.",
                    "........NMm.",
                    ".......NMm..",
                    ".......NMm..",
                    "......NMm...",
                    "......NMm...",
                    ".....NMm....",
                    ".Q...NMm....",
                    ".RQ.NMm.....",
                    "..RQMMm.....",
                    "...RRQ......",
                    "..rR.RQ.....",
                    ".rR...R.....",
                    "QR..........",
                ],
            ),
            slash("handNear", "w", "W"),
        ],
    },
    {
        id: "energy-katana",
        label: "Energy katana",
        stance: "oneHand",
        pieces: [
            held(
                "handNear",
                [2, 15],
                [
                    "...........7",
                    "..........78",
                    "..........86",
                    ".........786",
                    ".........86.",
                    "........786.",
                    "........86..",
                    ".......786..",
                    ".......86...",
                    "......786...",
                    "......86....",
                    ".....786....",
                    ".....86.....",
                    "...nnn......",
                    "....lnn.....",
                    "...lO.......",
                    "..lO........",
                    ".lO.........",
                ],
            ),
            slash("handNear", "6", "8"),
        ],
    },
    {
        id: "blaster",
        label: "Blaster",
        stance: "pistol",
        pieces: [
            held(
                "handNear",
                [1, 5],
                [
                    ".nnnnnnnn.",
                    "nMMMMMMMMn",
                    "nM777mMMN8",
                    "nmmmmmmmmn",
                    ".lOOn.n...",
                    ".lOO......",
                ],
            ),
            shot("handNear", [10, -3]),
        ],
    },
    {
        id: "pulse-rifle",
        label: "Pulse rifle",
        stance: "twoHand",
        pieces: [
            held(
                "handNear",
                [6, 6],
                [
                    ".......nOOOOn......",
                    "........n..n.......",
                    "nnn.nnnnnnnnnnn....",
                    "mMMnMMMMMMMMMMMnnnn",
                    "mMMMM777777MMMMNNN8",
                    "mMmnnmmmmmmOOOOnnnn",
                    "nnn..lO..nmm.......",
                    ".....lO..nmm.......",
                ],
            ),
            shot("handNear", [14, -2]),
        ],
    },
    {
        id: "bow",
        label: "Recurve bow",
        stance: "archer",
        pieces: [
            {
                ...held("handFar", BOW.origin, BOW.grid),
                variants: { released: RELEASED_BOW },
            },
            effect(
                "handFar",
                { origin: [-3, 1], grid: ["wW.......", "MMMMMMMNN", "wW......."] },
                { origin: [-9, 1], grid: ["wW.......", "MMMMMMMNN", "wW......."] },
            ),
        ],
    },
    {
        id: "staff",
        label: "Mage staff",
        stance: "polearm",
        pieces: [
            held(
                "handFar",
                [3, 19],
                [
                    "..77...",
                    ".7887..",
                    "R7877R.",
                    "R6776R.",
                    "rR66Rr.",
                    ".rRRr..",
                    "..rR...",
                    ...Array.from({ length: 26 }, (_, row) =>
                        row % 9 === 4 ? "..QQ..." : "..rR...",
                    ),
                ],
            ),
            effect(
                "handFar",
                {
                    origin: [-15, 5],
                    grid: [
                        "....7....",
                        ".7..8..7.",
                        "..78887..",
                        "..88888..",
                        "788888887",
                        "..88888..",
                        "..78887..",
                        ".7..8..7.",
                        "....7....",
                    ],
                },
                { origin: [-17, 3], grid: ["6...6", ".7.7.", "..8..", ".7.7.", "6...6"] },
            ),
        ],
    },
    {
        id: "battle-axe",
        label: "Battle axe",
        stance: "polearm",
        pieces: [
            held(
                "handFar",
                [1, 15],
                [
                    "Rr......",
                    "Rrnmm...",
                    "RrmMMMN.",
                    "RrMMMMMN",
                    "RrMMMMMN",
                    "RrmMMMMN",
                    "RrnmMMN.",
                    "Rr..mm..",
                    ...Array.from({ length: 18 }, (_, row) =>
                        row > 5 && row < 9 ? "Ol......" : "Rr......",
                    ),
                ],
            ),
            slash("handFar", "w", "W"),
        ],
    },
];

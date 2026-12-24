import type { GridPiece, Part, PixelGrid, Point } from "@/lib/pixel-character";
import { art, NONE, on } from "../sketches/kit";

/** The last row, or the row at the given origin, rests on the top of the body. */
const hat = (
    id: string,
    label: string,
    origin: Point,
    grid: PixelGrid,
    options?: Partial<GridPiece>,
): Part => ({
    id,
    label,
    pieces: [on("hat", "hat", origin, grid, options)],
});

export const hats: Part[] = [
    NONE,
    hat("sprout", "Sprout", [2, 4], [".33.33", "343334", "..32..", "..2..."]),
    hat("crown", "Crown", [4, 3], ["3..3..3", "33.3.33", "3433333", "2222222"]),
    hat("party", "Party hat", [3, 5], ["...W", "..33", "..WW", ".3333", ".WWWW", "333333"]),
    hat("band", "Headband", [9, -2], ["..3333333333333333", "33322222222222222.", "3.3"]),
    hat(
        "beanie",
        "Beanie",
        [6, 3],
        ["......WW", "...3334333", "..334333333", ".33333333333", ".22222222222"],
    ),
    hat(
        "cap",
        "Cap",
        [6, 3],
        ["....333333", "..334433333", ".33433333333", ".333333333333333", "........22222222"],
    ),
    hat(
        "bucket",
        "Bucket hat",
        [8, 2],
        ["....33333333", "...3433333333", "..222222222222", ".33333333333333", "3333333333333333"],
    ),
    hat(
        "top-hat",
        "Top hat",
        [6, 5],
        ["...3333333", "...3433333", "...3433333", "...WWWWWWW", "...3333333", ".33333333333"],
    ),
    hat(
        "wizard",
        "Wizard hat",
        [7, 6],
        [
            "........33",
            ".....3333",
            "....34333",
            "...3343333",
            "...33333433",
            "..WWWWWWWWW",
            "33333333333333",
        ],
    ),
    hat("halo", "Halo", [4, 4], ["..33333..", "33.....33", "..33333.."]),
    hat("horns", "Horns", [6, 3], ["3..........3", "33........33", ".333....333.", "..22....22.."]),
    hat(
        "antennae",
        "Antennae",
        [4, 5],
        ["33.....33", "33.....33", ".2.....2.", "..2...2..", "...2.2...", "...2.2..."],
    ),
    hat(
        "propeller",
        "Propeller cap",
        [6, 4],
        [".WWWWW.WWWWW", "......2.....", "....33WW33..", "..3333WW3333", ".33333WW33333"],
    ),
    hat("bow", "Bow", [6, 3], ["33...33", "343.343", "3332333", "33...33"]),
    hat(
        "headphones",
        "Headphones",
        [9, 1],
        [
            "....2222222222",
            "...2..........2",
            "..2............2",
            "..2",
            ".33",
            "3433",
            "3333",
            "3333",
            ".22",
        ],
    ),
    hat("cherry", "Cherry", [2, 5], ["....0", "...0.", ".33..", "3433.", "3333.", ".22.."]),
    hat("flower", "Flower", [2, 4], [".33.", "3WW3", "3WW3", ".33.", "..0."]),
];

const footwear = (id: string, label: string, origin: Point, grid: PixelGrid): Part => ({
    id,
    label,
    pieces: [
        { kind: "grid", point: "footFar", layer: "footFar", origin, grid: art(grid), dim: true },
        {
            kind: "grid",
            point: "footNear",
            layer: "footNear",
            origin,
            grid: art(grid),
            contact: "around",
        },
    ],
});

/** Two rows show under the body. The rows above show when the foot is in the air. */
export const feet: Part[] = [
    footwear("bare", "Bare feet", [1, 0], ["tTTT", "tttt"]),
    footwear("sneakers", "Sneakers", [2, 1], [".fGG.", "fFFGF", "wWWWW"]),
    footwear("doc-boots", "Doc-style boots", [2, 2], ["fFwF.", "fFwF.", "FFFZF", "GyGyG"]),
    footwear("slip-ons", "Checkerboard slip-ons", [2, 1], [".fFF.", "GFGFG", "wWWWW"]),
    footwear("side-stripe", "Side-stripe skate shoes", [2, 1], [".fFW.", "FGGFF", "wWWWW"]),
    footwear("rain-boots", "Rain boots", [2, 2], ["fZFF.", "fZFF.", "fFFFF", "ggggg"]),
    footwear("slippers", "Bunny slippers", [2, 1], ["FF.F.", "FFFLF", "fFFFF"]),
    footwear("bird", "Bird feet", [1, 1], [".R..", ".R..", "RRRR"]),
    footwear("skates", "Roller skates", [2, 2], ["fFFw.", "fFFw.", "FFFFF", "G.G.G"]),
];

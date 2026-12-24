import type { GridPiece, Part, PixelGrid, Point } from "@/lib/pixel-character";
import { art, NONE, on } from "../sketches/kit";

/**
 * Eyes hang from the lash line and fill 8 columns: the near eye is in 0-3 and the far eye, a
 * little narrower because the blob looks to the right, in 5-7.
 */
const EYES: Point = [4, 3];
const BLINK = ["", "", "", "LLLL.LLL"];

/** Expressions that are already closed do not blink. */
const eyes = (id: string, label: string, open: PixelGrid, closed: PixelGrid = BLINK): Part => ({
    id,
    label,
    pieces: [
        on("face", "eyes", EYES, open, {
            variantKey: "eyes",
            variants: { closed: { grid: art(closed) } },
        }),
    ],
});

const HAPPY = [".LL...L.", "L..L.L.L"];
const DIZZY = ["L.L..L.L", ".L....L.", "L.L..L.L"];

export const eyeShapes: Part[] = [
    eyes("big", "Big", [".WW...WW", "WWWW.WWW", "WWLL.WLL", "WWLL.WLL", ".WW...WW"]),
    eyes("iris", "Bright", [".WW...WW", "WIIW.WII", "WIpI.WIp", "WIII.WII", ".WW...WW"]),
    eyes("anime", "Anime", ["LLLL.LLL", "WppW.WpW", "WppI.WpI", "WIII.WII", ".PP...PP"]),
    eyes("kawaii", "Kawaii", [".LL...LL", "LWLL.LWL", "LLLL.LLL", ".LL...LL"]),
    eyes("dots", "Dots", ["", ".LL...LL", ".LL...LL"], ["", "", ".LL...LL"]),
    eyes("angry", "Angry", ["LL....LL", "WLLL.LLW", "WWLL.LLW", ".WLL.LLW"]),
    eyes("sleepy", "Sleepy", ["LLLL.LLL", "WWLL.WLL", ".WW...WW"]),
    eyes("side-eye", "Side-eye", ["LLLL.LLL", "LLWW.LLW", "LLWW.LLW", ".WW...WW"]),
    eyes("startled", "Startled", [".WW...WW", "WWWW.WWW", "WLWW.WLW", "WWWW.WWW", ".WW...WW"]),
    eyes("cat", "Cat slit", [".PI...PI", "PIpI.IpI", "IIpI.IpI", ".Ii...Ii"]),
    eyes("wink", "Wink", [".WW.....", "WWWW....", "WWLL.LLL", "WWLL....", ".WW....."]),
    eyes("mismatched", "One big, one small", [
        "WWWW....",
        "WWWWW.WW",
        "WWLLW.LW",
        "WWLLW...",
        ".WWW....",
    ]),
    eyes(
        "cyclops",
        "Cyclops",
        ["..WWWW", ".WWWWWW", ".WWWLLW", ".WWWLLW", "..WWWW"],
        ["", "", "", ".LLLLLL"],
    ),
    eyes(
        "cyclops-iris",
        "Bright cyclops",
        ["..WWWW", ".WWIIIW", ".WIIppI", ".WWIIIW", "..WWWW"],
        ["", "", "", ".LLLLLL"],
    ),
    eyes(
        "triple",
        "Three eyes",
        ["...WWW", "...WLW", "WWW..WWW", "WWL..WWL", "WWW..WWW"],
        ["", "...LLL", "", "LLL..LLL"],
    ),
    eyes(
        "robot",
        "Robot",
        ["LLLLLLLL", "LIPLLIPL", "LiILLiIL", "LLLLLLLL"],
        ["", "LLLLLLLL", "LIILLIIL", "LLLLLLLL"],
    ),
    eyes("star", "Stars", [".P....P.", "PIP..PIP", ".P....P."]),
    eyes("heart", "Hearts", ["I.I..I.I", "IPI..IPI", "III..III", ".I....I."]),
    eyes("happy", "Happy", HAPPY, HAPPY),
    eyes("dizzy", "Knocked out", DIZZY, DIZZY),
];

/** The second row covers the top of the eyes. When the eyes close, the lashes point down. */
const lashes = (id: string, label: string, open: PixelGrid, closed: PixelGrid): Part => ({
    id,
    label,
    pieces: [
        on("face", "lashes", [5, 4], open, {
            variantKey: "eyes",
            variants: { closed: { grid: art(["", "", "", "", ...closed]) } },
        }),
    ],
});

export const lashStyles: Part[] = [
    NONE,
    lashes("liner", "Liner", ["", ".%%%%.%%%"], [".%%%%.%%%"]),
    lashes("flick", "Flick", ["%.......%", ".%%%%.%%%"], [".%%%%.%%%", "%.......%"]),
    lashes("doll", "Doll", ["%.%.%.%.%", ".%%%%.%%%"], [".%%%%.%%%", "%.%.%.%.%"]),
    lashes("winged", "Winged", ["%........", "%%%%%.%%%"], ["%%%%%.%%%", "%........"]),
    lashes("brows", "Thick brows", ["%%%%..%%%", "%%%%..%%%"], ["", ""]),
];

const mouth = (id: string, label: string, origin: Point, grid: PixelGrid): Part => ({
    id,
    label,
    pieces: [on("face", "mouth", origin, grid)],
});

export const mouths: Part[] = [
    mouth("grin", "Grin", [3, -3], ["LWWWWWL", ".LLLLL."]),
    mouth("smile", "Smile", [1, -3], ["L..L", ".LL."]),
    mouth("fangs", "Fangs", [2, -3], ["LLLLLL", ".W..W."]),
    mouth("gasp", "Gasp", [0, -3], [".LL.", "LLLL", ".LL."]),
    mouth("laugh", "Laugh", [2, -2], ["LLLLLL", "LWWWWL", "LLvVVL", ".LVVL."]),
    mouth("tongue", "Tongue out", [1, -3], ["LLLLL", "..VV.", "..vV."]),
    mouth("flat", "Not amused", [1, -3], ["LLLL"]),
    mouth("frown", "Frown", [1, -3], [".LL.", "L..L"]),
    mouth("wobbly", "Wobbly", [2, -3], [".L.L.L", "L.L.L."]),
    mouth("cat", "Cat", [2, -3], ["L..L..L", ".LL.LL."]),
    mouth("tooth", "One tooth", [1, -3], ["LLLLL", "...W."]),
    mouth("teeth", "All teeth", [4, -2], ["LLLLLLLL", "LWLWLWLW", "WLWLWLWL", ".LLLLLL."]),
    mouth("lips", "Lips", [1, -3], [".V.V.", "VVVVV", ".vvv."]),
    mouth("stitched", "Stitched", [3, -2], ["L.L.L.L", "LLLLLLL", "L.L.L.L"]),
    mouth("none", "None", [0, 0], []),
];

const wear = (
    id: string,
    label: string,
    origin: Point,
    grid: PixelGrid,
    options?: Partial<GridPiece>,
): Part => ({
    id,
    label,
    pieces: [on("face", "wear", origin, grid, options)],
});

/** Glasses cover the eyes of every shape: columns 2-9 from the left, 5 rows. */
export const faceWear: Part[] = [
    NONE,
    wear("blush", "Blush", [5, -2], ["VV......VV", "VV......VV"], { onto: "top" }),
    wear("freckles", "Freckles", [5, -2], ["v.v....v.v", ".v......v."], { onto: "top" }),
    wear(
        "glasses",
        "Round glasses",
        [7, 3],
        ["...[[[[.[[[.", "[[[....[...[", "..[....[...[", "..[....[...[", "...[[[[.[[[."],
    ),
    wear(
        "sunglasses",
        "Sunglasses",
        [6, 3],
        ["[[[[[[[[[[[", "..~/;/[~/;[", "..~///[~//[", "..~~//[~~/[", "...[[[.[[[."],
    ),
    wear(
        "aviators",
        "Aviators",
        [6, 3],
        ["[[[[[[[[[[[", "..//;/.//;.", "..////.///.", "..~///.~//.", "...~~...~~."],
    ),
    wear(
        "heart-shades",
        "Heart shades",
        [6, 4],
        ["...//./../.", "[[/;///;//.", "..////.///.", "..////.///.", "..~//~.~//.", "...~~...~.."],
    ),
    wear(
        "visor",
        "Sci-fi visor",
        [9, 3],
        ["([[[[[[[[[[[[[", "(~//;;;;;////;", "(~///////////;", "(~~~//////////", "([[[[[[[[[[[[["],
    ),
    wear(
        "deal-with-it",
        "Pixel shades",
        [6, 3],
        ["[[[[[[[[[[[", "..[W[[.[W[.", "..[[W[.[[W.", "..[[[[.[[[.", "...[[...[[."],
    ),
    wear(
        "eyepatch",
        "Eyepatch",
        [9, 4],
        [
            "LL............",
            "..LLL.........",
            ".....LLLL.....",
            ".....LLLL.....",
            ".....LLLL.....",
            "......LL......",
        ],
    ),
    wear("moustache", "Moustache", [3, -2], ["L......L", "LLL..LLL", ".LLLLLL."]),
    wear("nose", "Clown nose", [0, -1], ["VVV", "vVV"]),
    wear("plaster", "Plaster", [5, 5], ["W...W", ".WWW.", "W...W"]),
];

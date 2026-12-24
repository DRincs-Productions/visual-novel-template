import type { Part, Piece, PixelGrid } from "@/lib/pixel-character";

/**
 * Eyes and lashes share a canvas of 9 pixels. The eyes are up to 3 pixels wide, in columns 1-3 and
 * 5-7, and hang from the lash line, so that every eye goes with every lash.
 */
const onFace = (grid: PixelGrid, top: number, closed: PixelGrid): Piece => ({
    kind: "grid",
    layer: "eyes",
    point: "head",
    origin: [3, 8 - top],
    grid,
    variantKey: "eyes",
    variants: { closed: { grid: closed, origin: [3, 8] } },
});

const EYE_ROW = 3;
const LASH_ROW = 1;

/** Part of the body: the brows have the color of the hair. */
export const brows: Piece = onFace(["..hh..hh."], 0, [".........", "..hh..hh."]);

/** The same drawing for both eyes, or one for each. The character looks to the right. */
const eyes = (id: string, label: string, near: PixelGrid, far = near, top = EYE_ROW): Part => ({
    id,
    label,
    pieces: [
        onFace(
            near.map((row, index) => `.${row}.${far[index]}.`),
            top,
            // Without lashes, the lid is a fold of the skin.
            [".........", ".........", ".........", ".........", "..kk..kk."],
        ),
    ],
});

export const eyeShapes: Part[] = [
    eyes("round", "Round", [".WI", ".Wp"]),
    eyes("almond", "Almond", [".WI"]),
    eyes("wide", "Tall", [".WI", ".Wp", ".Wi"]),
    eyes("big", "Big anime", ["WII", "WpI", "WiI"]),
    eyes("sparkle", "Sparkle", [".I#", ".pI", ".iP"]),
    eyes("sleepy", "Half-lidded", [".LL", ".Wi"]),
    eyes("side-eye", "Side-eye", [".IW", ".pW"]),
    eyes("sharp", "Sharp", ["..I"]),
    eyes("dot", "Dot", ["..p", "..I"]),
    eyes("pinpoint", "Pinpoint", ["WWW", "WpW", "WWW"]),
    eyes("cat", "Cat slit", ["IpI", "IpI", ".p."]),
    eyes("cyber", "Cyber ring", ["pIp", "I#I", "pIp"]),
    eyes("android", "Android", ["iPP", "pii"]),
    eyes("mismatched", "Pale left eye", [".Ww", ".wW"], [".WI", ".Wp"]),
    eyes("void", "Void", ["LLL", "LPL", "LLL"]),
    eyes("star", "Star", [".P.", "PIP", ".P."]),
    eyes("heart", "Heart", ["I.I", "III", ".I."]),
    eyes("happy", "Happy", [".L.", "L.L"], undefined, EYE_ROW - 1),
    eyes("wink", "Wink", [".WI", ".Wp"], ["...", "LLL"]),
    eyes("dizzy", "Knocked out", ["L.L", ".L.", "L.L"]),
];

/** The first row is above the lash line, the second is the lash line. */
const lashes = (id: string, label: string, open: PixelGrid, closed: PixelGrid): Part => ({
    id,
    label,
    pieces: [onFace(open, LASH_ROW, [".........", ".........", ".........", ...closed])],
});

export const lashStyles: Part[] = [
    { id: "none", label: "None", pieces: [] },
    lashes("natural", "Natural", [".........", "..%%..%%."], [".........", "..%%..%%."]),
    lashes("full", "Full line", [".........", ".%%%.%%%."], [".........", ".%%%.%%%."]),
    lashes("flick", "Outer flick", [".%.....%.", "..%%.%%.."], [".........", "..%%.%%.."]),
    lashes("long", "Long", ["%...%....", ".%%%.%%%."], [".........", ".%%%.%%%.", "%...%...."]),
    lashes("winged", "Winged liner", ["%.......%", "%%%%.%%%%"], ["%.......%", ".%%%.%%%."]),
    lashes("doll", "Doll", [".%.%.%.%.", ".%%%.%%%."], [".........", ".%%%.%%%.", ".%.%.%.%."]),
    lashes("spiky", "Spiky", ["%.%.%.%.%", ".%%%.%%%."], [".........", ".%%%.%%%.", "%.%.%.%.%"]),
    lashes(
        "lower",
        "Upper and lower",
        ["%.......%", ".%%%.%%%.", ".........", "%.......%"],
        [".........", ".%%%.%%%.", "%...%...%"],
    ),
    lashes(
        "heavy",
        "Heavy glam",
        [".%%%.%%%.", "%%%%.%%%%"],
        [".........", "%%%%.%%%%", "%.%.%.%.%"],
    ),
];

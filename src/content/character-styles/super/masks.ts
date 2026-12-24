import type { Part, PixelGrid } from "@/lib/pixel-character";
import { art, NONE } from "../sketches/kit";
import { onHead } from "../street/accessories";

/**
 * Same 18 pixel wide canvas as the hair. With `FACE` the first row is at the brows and the eyes
 * are in rows 2-4, columns 7-9 and 11-13. With `HEAD` the first row is on top of the head and the
 * eyes are in rows 7-9.
 */
const FACE = -8;
const HEAD = -3;

/** Masks leave the hair free. */
const mask = (id: string, label: string, grid: PixelGrid, top = FACE): Part => ({
    id,
    label,
    pieces: [{ ...onHead(art(grid), top), contact: undefined }],
});

/** Everything above this height, from the chin, is under the cowl. */
const ALL = 99;
const cowl = (
    id: string,
    label: string,
    grid: PixelGrid,
    above: PixelGrid = [],
    hideHair = ALL,
): Part => ({
    id,
    label,
    pieces: [onHead(art([...above, ...grid]), HEAD + above.length)],
    clip: { layers: ["hairFront", "hairBack"], point: "head", aboveY: hideHair },
});

const SKULL = [
    "......[[[[[[",
    "....)[[]][[[[[",
    "...)[]][[[[[[[[",
    "..)[[][[[[[[[[[[",
    "..)[[[[[[[[[[[[[",
    "..)[[[[[[[[[[[[[",
    "..)[[[[[[[[[[[[[",
];
/** The eyes of the character show through the holes. */
const HOLES = ["..)[[[[...[...[[", "..)[[[[...[...[[", "..)[[[[...[...["];
const LENSES = ["..)[[[[;;;[;;;[[", "..)[[[[[;;[[;;[[", "..))[[[[[[[[[[["];
const BIG_LENSES = ["..)[[[;;;;[;;;;[", "..)[[[/;;;[/;;;[", "..))[[[//;[[//;"];
const VISOR = ["..)[[[~//;;;;;/[", "..)[[[~~/////;;[", "..))[[[[[[[[[[["];
const OPEN_JAW = ["..))[[........[", "...))[", "....))"];
const CLOSED_JAW = ["..))[[[[[[[[[[[", "...))[[[[[[[[[", ".....)))[[[["];

export const masks: Part[] = [
    NONE,
    mask("domino", "Domino mask", [
        "",
        "...)[[[[[[[[[[[",
        "...)[[[...[...[",
        ".....[[...[...[",
        ".....[[...[...[",
        "......[[[[.[[[",
    ]),
    mask("lens-domino", "White-eye mask", [
        "",
        "...)[[[[[[[[[[[",
        "...)[[[;;;[;;;[",
        ".....[[[;;[[;;[",
        "......[[[[[[[[[",
        ".......[[[.[[",
    ]),
    mask("winged", "Winged mask", [
        "..[[",
        "...[[[[[[[[[[[[[[",
        "....[[[...[...[[",
        ".....[[...[...[",
        "......[...[...[",
        ".......[[[.[[[",
    ]),
    mask("goggles", "Goggles", [
        "",
        "...)[[[[[[[[[[[",
        "...)[[/;;/[/;;/[",
        "......[~//[~//[",
        "......[~~/[~~/[",
        ".......[[[.[[[",
    ]),
    mask("visor", "Beam visor", [
        "",
        "...)[[[[[[[[[[[[",
        "...)[~//;;;;;;/;",
        ".....~~~///////;",
        ".....)[[[[[[[[[",
    ]),
    mask("bandana", "Bandana", [
        "",
        "",
        "",
        "",
        "",
        "...)[[[[[[[[[[[",
        "...)[[]][[[[[[[",
        "[[.)[[[[[[[[[[",
        ".[[[.)[[[[[[[",
        "[[....))[[[[",
    ]),
    mask("tiara", "Tiara", ["..........;", ".........[;[", "...)[[[[[[[[[[["], -4),
    cowl("cowl", "Cowl", [...SKULL, ...HOLES, ...OPEN_JAW]),
    cowl(
        "cat-cowl",
        "Cat cowl",
        [...SKULL, ...HOLES, ...OPEN_JAW],
        ["...[.........[", "...[[.......[[", "...[)[.....[)["],
    ),
    cowl(
        "horned",
        "Horned cowl",
        [...SKULL, ...LENSES, ...OPEN_JAW],
        ["..;...........;", "..;;.........;;", "..~;;.......;;~", "...~;......;;~"],
    ),
    cowl(
        "fin",
        "Finned cowl",
        [...SKULL, ...LENSES, ...OPEN_JAW],
        ["...~~//;;", "...~//;;;;;", "....~//;;;;;"],
    ),
    cowl("full", "Full mask", [...SKULL, ...BIG_LENSES, ...CLOSED_JAW]),
    cowl(
        "bug",
        "Bug mask",
        [...SKULL, ...BIG_LENSES, ...CLOSED_JAW],
        ["..[[.....[[", "....[.....[", ".....[.....["],
    ),
    cowl("helmet", "Powered helmet", [
        "......[[[[[[",
        "....)[[]][[[[[",
        "...)[]][[[[[[[[",
        "..)[[][[[[[[[[[[",
        "..)[[[[[[[[[[[[[",
        "..)[[[MMMMMMMMMM",
        "..)[[MMMMMMMMMMM",
        "..)[[M;;;MM;;;MM",
        "..)[[MmMMMMmMMMM",
        "..))[MMMMMMMMMM",
        "..))[mMMMMMMMMM",
        "...))[mMlllMMM",
        ".....)))mMMM",
    ]),
    cowl(
        "racer",
        "Racing helmet",
        [...SKULL.slice(0, 6), "..)[[[[[[[[[[[[[", ...VISOR, ...CLOSED_JAW],
        ["....;;;;;;;;"],
    ),
    cowl("hood", "Hood", [
        ".....[[[[[[[[",
        "...)[[]]][[[[[",
        "..)[[]][[[[[[[[",
        ".)[[][[[[[[[[[[[",
        ".)[[[[[))))))[[[",
        ".)[[[[)LLLLLLL[[",
        ".)[[[)LLLLLLLLL[",
        ".)[[[)L;;;L;;;L[",
        ".)[[[)LL;;LL;;L[",
        ".)[[[)LLLLLLLLL",
        ".)[[[[)LLLLLLL[",
        "..)[[[[)LLLLL[",
        "...))[[[[[[[[",
        "....)))[[[[",
    ]),
    cowl(
        "flame",
        "Living flame",
        [
            "......777777",
            "....6777777777",
            "...677888887777",
            "..67788888888777",
            "..67788888888887",
            "..67788888888887",
            "..67788888888887",
            "..677888LL88LL87",
            "..677888LL88LL87",
            "..66778888888887",
            "..6677788LLLL87",
            "...66777888877",
            ".....66677777",
        ],
        ["....7....7", "7..77..7.77...7", ".7.777.777777.7", "..77777777777777"],
    ),
];

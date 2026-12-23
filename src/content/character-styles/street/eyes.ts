import type { Part, PixelGrid } from "@/lib/pixel-character";

const CLOSED: PixelGrid = ["........", ".hh..hh.", "........", ".LL..LL.", "........"];

/** The first rows are the brows, in the hair color. The character looks to the right. */
const eyes = (id: string, label: string, grid: PixelGrid): Part => ({
    id,
    label,
    pieces: [
        {
            kind: "grid",
            layer: "eyes",
            point: "head",
            origin: [2, 8],
            grid,
            variantKey: "eyes",
            variants: { closed: { grid: CLOSED } },
        },
    ],
});

export const eyeShapes: Part[] = [
    eyes("round", "Round", [".hh..hh.", "........", ".LL..LL.", ".WI..WI.", ".Wp..Wp."]),
    eyes("almond", "Almond", [".hh..hh.", "........", "LLL.LLL.", ".WI..WI.", "........"]),
    eyes("wide", "Wide", [".hh..hh.", ".LL..LL.", ".WI..WI.", ".Wp..Wp.", ".Wi..Wi."]),
    eyes("sparkle", "Sparkle", [".hh..hh.", ".LL..LL.", ".I#..I#.", ".pI..pI.", ".iP..iP."]),
    eyes("lashes", "Long lashes", ["..hh..hh", "L...L...", ".LL..LL.", ".WI..WI.", ".Wp..Wp."]),
    eyes("sleepy", "Sleepy", [".hh..hh.", "........", ".ss..ss.", ".LL..LL.", ".Wi..Wi."]),
    eyes("sharp", "Sharp", [".h...h..", "..h...h.", "LLL.LLL.", "..I...I.", "........"]),
    eyes("dot", "Dot", [".hh..hh.", "........", "..p...p.", "..I...I.", "........"]),
    eyes("happy", "Happy", [".h...h..", "........", ".L...L..", "L.L.L.L.", "........"]),
];

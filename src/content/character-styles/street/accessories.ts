import type { GridPiece, Part, PixelGrid } from "@/lib/pixel-character";

/** Same 18 pixel wide canvas as the hair, see `hair.ts`. */
const onHead = (grid: PixelGrid, top: number): GridPiece => ({
    kind: "grid",
    layer: "accessory",
    point: "head",
    origin: [9, 15 + top],
    grid,
    contact: "below",
});

/** Without a shadow, which would hide the eyes. */
const onFace = (grid: PixelGrid, top: number): GridPiece => ({
    ...onHead(grid, top),
    contact: undefined,
});

const underHat = (aboveY: number) => ({ layers: ["hairFront", "hairBack"], point: "head", aboveY });

export const accessories: Part[] = [
    { id: "none", label: "None", pieces: [] },
    {
        id: "beanie",
        label: "Ribbed beanie",
        pieces: [
            onHead(
                [
                    "......23333.......",
                    "....2333443333....",
                    "...233344333333...",
                    "..23334333333333..",
                    "..23333333333333..",
                    "..32323232323232..",
                    "..32323232323232..",
                ],
                1,
            ),
        ],
        clip: underHat(-11),
    },
    {
        id: "cap",
        label: "Baseball cap",
        pieces: [
            onHead(
                [
                    ".....2333333......",
                    "...233344333333...",
                    "..23334333333333..",
                    "..23333333333333..",
                    "..223333333333444.",
                    "........1122222333",
                ],
                0,
            ),
        ],
        clip: underHat(-11),
    },
    {
        id: "headphones",
        label: "Headphones",
        pieces: [
            onHead(
                [
                    "......333333......",
                    "...3332222223.....",
                    "..32..............",
                    "..3...............",
                    ".23...............",
                    ".23...............",
                    ".2333.............",
                    ".23443............",
                    ".23343............",
                    ".23333............",
                    ".2233.............",
                ],
                1,
            ),
        ],
    },
    {
        id: "glasses",
        label: "Round glasses",
        pieces: [
            onFace(
                [
                    "........33..33....",
                    ".....223..33..3...",
                    ".......3..33..3...",
                    ".......3..33..3...",
                    "........33..33....",
                ],
                -8,
            ),
        ],
    },
    {
        id: "shades",
        label: "Slim shades",
        pieces: [onFace([".....2222222222...", ".......1431.143...", "........22...22..."], -9)],
    },
    {
        id: "mask",
        label: "Tech mask",
        pieces: [
            onHead(
                [
                    "....2222333333....",
                    "....22333334333...",
                    ".....2333323333...",
                    "......23333333....",
                ],
                -11,
            ),
        ],
    },
];

import type { GridPiece, LimbPiece, Part, PixelGrid } from "@/lib/pixel-character";

/** Waist grids are 10 pixels wide and start one row above the hips. */
const waist = (grid: PixelGrid, options: Partial<GridPiece> = {}): GridPiece => ({
    kind: "grid",
    layer: "waist",
    point: "pelvis",
    origin: [4, 1],
    grid,
    ...options,
});

interface LegOptions {
    channel?: string;
    from?: number;
    to?: number;
    radius: readonly [number, number];
}

/** The same trouser leg on both legs. */
const legs = ({ channel = "bottom", ...options }: LegOptions) =>
    [
        { layer: "bottomFar", chain: "legFar", dim: true },
        { layer: "bottomNear", chain: "legNear", contact: "around" as const },
    ].map((side): LimbPiece => ({ kind: "limb", channel, ...options, ...side }));

const WAIST = [".bBBBBBBB.", ".bBBBBBBB.", ".bBBBBBBB."];

export const bottoms: Part[] = [
    {
        id: "baggy-jeans",
        label: "Baggy jeans",
        pieces: [
            waist([".bCBBBBCB.", "bBBBBBBBB.", "bBBBBBBBB."]),
            ...legs({ to: 0.97, radius: [2.2, 2.4] }),
        ],
    },
    {
        id: "straight-jeans",
        label: "Straight jeans",
        pieces: [
            waist([".bCBBBBCB.", ...WAIST.slice(1)]),
            ...legs({ to: 0.95, radius: [1.8, 1.6] }),
        ],
    },
    {
        id: "cargo",
        label: "Cargo pants",
        pieces: [
            waist([".dDDDDDDD.", "bBBBBBBBB.", "bBBBBBBBB."]),
            ...legs({ to: 0.95, radius: [2.2, 1.9] }),
            ...legs({ from: 0.42, to: 0.6, radius: [2.4, 2.4], channel: "bottomAccent" }),
        ],
    },
    {
        id: "wide-trousers",
        label: "Wide-leg trousers",
        pieces: [
            waist([".dDDDDDDD.", ".bBBBBBBB.", "bBBBBBBBB."]),
            ...legs({ to: 1, radius: [2, 2.7] }),
        ],
    },
    {
        id: "tech-joggers",
        label: "Techwear joggers",
        pieces: [
            waist([".bBBBBBBB.", ".bBBBBBBB.", ".bBBBBBBB."]),
            ...legs({ to: 0.86, radius: [2.1, 1.3] }),
            ...legs({ from: 0.36, to: 0.44, radius: [2, 2], channel: "bottomAccent" }),
            ...legs({ from: 0.62, to: 0.68, radius: [1.8, 1.8], channel: "bottomAccent" }),
        ],
    },
    {
        id: "shorts",
        label: "Skate shorts",
        pieces: [
            waist([".dDDDDDDD.", "bBBBBBBBB.", "bBBBBBBBB."]),
            ...legs({ to: 0.6, radius: [2.2, 2.5] }),
            ...legs({ from: 0.82, to: 0.95, radius: [1.2, 1.2], channel: "white" }),
        ],
    },
    {
        id: "tartan-skirt",
        label: "Tartan skirt",
        pieces: [
            ...legs({ from: 0.62, to: 0.95, radius: [1.3, 1.2], channel: "white" }),
            waist(
                [
                    ".bBBBBBBB.",
                    ".bBdBBBdB.",
                    "ddDEDDDEDD",
                    "bBBdBBBdBB",
                    "bBBdBBBdBB",
                    "ddDEDDDEDD",
                    "bbBdbBbdBb",
                ],
                { layer: "skirt", flex: { from: 3, amount: 0.5 }, contact: "below" },
            ),
        ],
    },
];

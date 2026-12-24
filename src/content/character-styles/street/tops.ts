import type { GridPiece, LimbPiece, Part, PixelGrid } from "@/lib/pixel-character";

/** Torso grids are 10 pixels wide and start at the neck. The body covers columns 1-8. */
export const torso = (grid: PixelGrid): GridPiece => ({
    kind: "grid",
    layer: "top",
    point: "chest",
    origin: [4, 2],
    grid,
    contact: "below",
});

interface SleeveOptions {
    channel?: string;
    from?: number;
    to?: number;
    radius?: readonly [number, number];
    shine?: boolean;
}

/** The same sleeve on both arms. */
export const sleeves = ({ channel = "top", radius = [1.5, 1.5], ...options }: SleeveOptions = {}) =>
    [
        { layer: "sleeveFar", chain: "armFar", dim: true, contact: "around" as const },
        { layer: "sleeveNear", chain: "armNear", contact: "around" as const },
    ].map((side): LimbPiece => ({ kind: "limb", channel, radius, ...options, ...side }));

export const tops: Part[] = [
    {
        id: "boxy-tee",
        label: "Boxy graphic tee",
        pieces: [
            torso([
                "..........",
                ".tTTuuTTT.",
                "tTTTTTTTT.",
                "tTTTTTTTT.",
                "tTTTTAATT.",
                "tTTTAXXAT.",
                "tTTTAXXAT.",
                "tTTTTAATT.",
                "tTTTTTTTT.",
                "tTTTTTTTT.",
                "tTTTTTTTT.",
                "ttTTTTTTt.",
            ]),
            ...sleeves({ to: 0.5, radius: [1.6, 1.9] }),
        ],
    },
    {
        id: "crop-top",
        label: "Baby tee",
        pieces: [
            torso([
                "..........",
                ".tTTssTTT.",
                ".tTTTTTTT.",
                ".tTTTATAT.",
                ".tTTTAAAT.",
                ".tTTTTATT.",
                ".aAAAAAAA.",
            ]),
            ...sleeves({ to: 0.28 }),
            ...sleeves({ channel: "topAccent", from: 0.28, to: 0.36 }),
        ],
    },
    {
        id: "hoodie",
        label: "Oversized hoodie",
        pieces: [
            torso([
                "tTTTttTTTT",
                "tTTTTTTTTU",
                "tTTTTATATT",
                "tTTTTATATT",
                "tTTTTATTTT",
                "tTTTTTTTTT",
                "tTTTTTTTTT",
                "tTTtttttTT",
                "tTtTTTTTtT",
                "tTtTTTTTtT",
                "tTTTTTTTTT",
                ".ttttttttt",
            ]),
            ...sleeves({ to: 0.95, radius: [1.8, 1.6] }),
        ],
    },
    {
        id: "varsity",
        label: "Varsity jacket",
        pieces: [
            torso([
                "...AaaA...",
                ".tTTAWWATT",
                "tTTTTWWTTT",
                "tTTTTWWAAT",
                "tTTTTWWATT",
                "tTTTTWwAAT",
                "tTTTTWwTTT",
                "tTTTTWwTTT",
                "tTTTTWwTTT",
                "tTTTTWwTTT",
                "aAAAAwwAAA",
                ".xaxa..xax",
            ]),
            ...sleeves({ channel: "topAccent", to: 0.95, radius: [1.8, 1.5] }),
            ...sleeves({ from: 0.82, to: 0.95 }),
        ],
    },
    {
        id: "puffer",
        label: "Puffer jacket",
        pieces: [
            torso([
                ".tTTUTTUT.",
                "tTTUUUuUUT",
                "tTTTTTuTTT",
                "ttttttuttt",
                "tTUUUUuUUT",
                "tTTTTTuTTT",
                "ttttttuttt",
                "tTUUUUuUUT",
                "tTTTTTuTTT",
                "aaAAAAxAAA",
                "..aaaa.aa.",
            ]),
            ...sleeves({ to: 0.95, radius: [2.1, 1.8], shine: true }),
            ...sleeves({ from: 0.38, to: 0.46, channel: "topAccent", radius: [2, 2] }),
        ],
    },
    {
        id: "tech-shell",
        label: "Techwear shell",
        pieces: [
            torso([
                "..tTTTTTT.",
                ".tTTTTTuT.",
                "taTTTTTuTT",
                "tTaTTTuTTT",
                "tTTaTTuTTT",
                "tTTTauTTTT",
                "tTTTuaTTTT",
                "tTTTuTattT",
                "taaaXXaaaa",
                "tTTTuTTTTT",
                ".tTuTTTTT.",
                ".ttuttttt.",
            ]),
            ...sleeves({ to: 0.95, radius: [1.6, 1.4] }),
            ...sleeves({ from: 0.3, to: 0.42, channel: "topAccent", radius: [1.6, 1.6] }),
        ],
    },
    {
        id: "shearling",
        label: "Shearling jacket",
        pieces: [
            torso([
                ".aAAXXAAA.",
                "tAAXAAXAAT",
                "tTAAWWAATT",
                "tTTAWWATTT",
                "tTTTAWATTT",
                "tTTTAWATTT",
                "tTTTAWATTT",
                "tTtTAWATtT",
                "tTTTAWATTT",
                "aAXAAwAXAA",
                ".aaaa.aaa.",
            ]),
            ...sleeves({ to: 0.95, radius: [1.9, 1.6] }),
            ...sleeves({ from: 0.8, to: 0.95, channel: "topAccent", radius: [1.9, 1.9] }),
        ],
    },
    {
        id: "blazer",
        label: "Oversized blazer",
        pieces: [
            torso([
                "..........",
                "tTUAAAAUTT",
                "tTTUAAAUTT",
                "tTTUAAUTTT",
                "tTTTUAUTTT",
                "tTTTTUTTTT",
                "tTTTTuTTTT",
                "tTTTTuUTTT",
                "tTuuTuTuuT",
                "tTTTTuTTTT",
                "tTTTTuTTTT",
                "tTTTTuTTTT",
                "ttTTt.tTTt",
            ]),
            ...sleeves({ to: 0.92, radius: [1.8, 1.5] }),
        ],
    },
    {
        id: "fair-isle",
        label: "Fair Isle knit",
        pieces: [
            torso([
                "...tTTTt..",
                ".tTTTTTTT.",
                "tAtAtAtAtA",
                "aAAAAAAAAA",
                "tAtAtAtAtA",
                "tTTTTTTTT.",
                "tTATTATTA.",
                "tAAATAAAT.",
                "tTATTATTA.",
                "tTTTTTTTT.",
                "tututututu",
            ]),
            ...sleeves({ to: 0.92, radius: [1.7, 1.5] }),
            ...sleeves({ from: 0.35, to: 0.5, channel: "topAccent", radius: [1.6, 1.6] }),
        ],
    },
    {
        id: "flannel",
        label: "Open flannel",
        pieces: [
            torso([
                "..T....T..",
                "tTATWWWTAT",
                "aAXAWWWAXA",
                "tTATWWWTAT",
                "tTATWWwTAT",
                "aAXAWWwAXA",
                "tTATWWwTAT",
                "tTATWWwTAT",
                "aAXAWWwAXA",
                "tTATWWwTAT",
                "tTATwwwTAT",
                "aAXa...AXA",
                ".tA.....A.",
            ]),
            ...sleeves({ to: 0.92, radius: [1.7, 1.5] }),
            ...sleeves({ from: 0.25, to: 0.35, channel: "topAccent" }),
            ...sleeves({ from: 0.6, to: 0.7, channel: "topAccent" }),
        ],
    },
];

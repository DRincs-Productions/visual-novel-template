import type { GridPiece, LimbPiece, Part, PixelGrid } from "@/lib/pixel-character";

interface ShoeOptions {
    /** Flat on the ground. The ankle is at column 2, two rows above the last one. */
    flat: PixelGrid;
    /** Pushing off or in the air, with the toe pointing down. The ankle is at column 2, row 1. */
    toe: PixelGrid;
    /** Covers the leg from this point of the chain to the ankle. */
    shaft?: { from: number; channel: string };
}

/** The same shoe with the toe up, when the heel touches the ground first. */
function getHeel(flat: PixelGrid): PixelGrid {
    const blank = ".".repeat(flat[0].length);
    return [blank, ...flat].map((row, y) => row.slice(0, 3) + (flat[y] ?? blank).slice(3));
}

export const shoes = (id: string, label: string, { flat, toe, shaft }: ShoeOptions): Part => ({
    id,
    label,
    pieces: [
        { layer: "shoeFar", side: "Far", dim: true },
        { layer: "shoeNear", side: "Near", contact: "around" as const },
    ].flatMap(({ side, ...options }): (GridPiece | LimbPiece)[] => [
        ...(shaft
            ? [
                  {
                      kind: "limb" as const,
                      chain: `leg${side}`,
                      radius: [1.6, 1.5] as const,
                      ...shaft,
                      ...options,
                  },
              ]
            : []),
        {
            kind: "grid",
            point: `foot${side}`,
            origin: [2, flat.length - 3],
            grid: flat,
            variantKey: `foot${side}`,
            variants: {
                toe: { grid: toe, origin: [2, 1] },
                heel: { grid: getHeel(flat), origin: [2, flat.length - 2] },
            },
            ...options,
        },
    ]),
});

export const footwear: Part[] = [
    shoes("chunky-sneakers", "Chunky sneakers", {
        flat: [".fFF..", "fFFGFF", "wWWWWW"],
        toe: [".fFF.", "wFFG.", "wWFFF", ".wWWF"],
    }),
    shoes("high-tops", "High-tops", {
        flat: [".gGG..", ".fFG..", "fFFFWW", "wWWWWW"],
        toe: [".fGG.", ".fFG.", "wFFF.", ".wFWW"],
    }),
    shoes("combat-boots", "Combat boots", {
        flat: [".fFF..", "fFFFFF", "gGgGgG"],
        toe: [".fFF.", "gFFF.", ".gFFF", "..gGF"],
        shaft: { from: 0.68, channel: "shoes" },
    }),
    shoes("trail", "Trail runners", {
        flat: [".fFF..", "fFGFGF", "gGgGgG"],
        toe: [".fFF.", "gFGF.", ".gFFF", "..gGF"],
    }),
    shoes("loafers", "Chunky loafers", {
        flat: ["......", "fFGGFF", "ggGGGG"],
        toe: [".....", "gFGG.", ".gFFF", "..gGG"],
    }),
    shoes("doc-boots", "Doc-style boots", {
        flat: ["fFwFF.", "fFFFFF", "GyGyGy", "LLLLLL"],
        toe: ["fFwF.", "GFFF.", "LGFFF", ".LGFF"],
        shaft: { from: 0.55, channel: "shoes" },
    }),
    shoes("doc-shoes", "Doc-style shoes", {
        flat: [".fwF..", "fFFFFF", "GyGyGy", "LLLLLL"],
        toe: [".fwF.", "GFFF.", "LGFFF", ".LGFF"],
    }),
    shoes("check-slip-ons", "Checkerboard slip-ons", {
        flat: [".fFF..", "fGFGFG", "WWWWWW"],
        toe: [".fFF.", "WGFG.", "WWGFG", "..WWW"],
    }),
    shoes("side-stripe", "Side-stripe skate shoes", {
        flat: [".fFFW.", "fGGFFF", "WWWWWW"],
        toe: [".fFF.", "WGFW.", "WWGFF", "..WWW"],
    }),
    shoes("skate-high", "High-top skate shoes", {
        flat: [".fFW..", ".fFW..", "fGGFFF", "WWWWWW"],
        toe: [".fFW.", "WFGF.", "WWGFF", "..WWW"],
        shaft: { from: 0.8, channel: "shoes" },
    }),
];

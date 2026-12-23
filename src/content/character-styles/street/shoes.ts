import type { GridPiece, LimbPiece, Part, PixelGrid } from "@/lib/pixel-character";

interface ShoeOptions {
    /** Flat on the ground. The ankle is at column 2, two rows above the last one. */
    flat: PixelGrid;
    /** Pushing off or in the air, with the toe pointing down. The ankle is at column 2, row 1. */
    toe: PixelGrid;
    /** Covers the leg from this point of the chain to the ankle. */
    shaft?: { from: number; channel: string };
}

const shoes = (id: string, label: string, { flat, toe, shaft }: ShoeOptions): Part => ({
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
            variants: { toe: { grid: toe, origin: [2, 1] } },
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
];

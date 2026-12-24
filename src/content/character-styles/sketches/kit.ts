import type {
    Animation,
    CharacterStyle,
    ColorChannel,
    Frame,
    GridPiece,
    LimbPiece,
    PixelGrid,
    Point,
    Stance,
    Swatch,
} from "@/lib/pixel-character";
import { animations } from "../street/animations";
import { channels, LEGEND_CHARACTERS, legend, palettes } from "../street/palettes";
import { stances } from "../street/skeleton";

/**
 * Shortcuts for sketching a new style quickly: the materials, the layers and the movements come
 * from the street style, scaled to other proportions.
 */

/** Makes all rows as long as the longest one. */
export function art(rows: PixelGrid): PixelGrid {
    const width = Math.max(...rows.map((row) => row.length));
    return rows.map((row) => row.padEnd(width, "."));
}

type Material = { slot: string; label: string; palette?: string; default: string };

/** Channels, legend and palettes of the materials in use. The keys are channels of `street`. */
export function materials(
    chosen: Record<string, Material>,
    extraPalettes: Record<string, readonly Swatch[]> = {},
): Pick<CharacterStyle, "channels" | "legend" | "palettes"> {
    const available = { ...palettes, ...extraPalettes };
    const used: ColorChannel[] = channels.flatMap((channel): ColorChannel[] => {
        if ("fixed" in channel) return [channel];
        const material = chosen[channel.id];
        return material ? [{ ...channel, ...material }] : [];
    });
    const ids = new Set(used.map(({ id }) => id));
    return {
        channels: used,
        legend: Object.fromEntries(
            Object.entries(legend).filter(
                ([char, { channel }]) => ids.has(channel) && char in legend,
            ),
        ),
        palettes: Object.fromEntries(
            used.flatMap((channel) =>
                "palette" in channel ? [[channel.palette, available[channel.palette]]] : [],
            ),
        ),
    };
}

/** Repaints a grid of the street style with another material. */
export const repaint = (grid: PixelGrid, from: string, to: string): PixelGrid =>
    grid.map((row) =>
        [...row]
            .map((char) => {
                const shade = LEGEND_CHARACTERS[from].indexOf(char);
                return shade < 0 ? char : LEGEND_CHARACTERS[to][shade];
            })
            .join(""),
    );

interface Rig {
    pelvis: Point;
    /** From the pelvis. */
    chest: Point;
    /** From the chest. */
    head: Point;
    /** Near and far, from the chest. */
    shoulders: [Point, Point];
    hands: [Point, Point];
    /** Near and far, from the pelvis. */
    hips: [Point, Point];
    /** Near and far, in the frame. */
    feet: [Point, Point];
    /** Length of each of the two bones. */
    arm: number;
    leg: number;
}

export function rig({ pelvis, chest, head, shoulders, hands, hips, feet, arm, leg }: Rig) {
    const both = (id: string, parent: string | undefined, [near, far]: [Point, Point]) => [
        { id: `${id}Near`, parent, at: near },
        { id: `${id}Far`, parent, at: far },
    ];
    const chain = (id: string, root: string, end: string, length: number, bend: 1 | -1) =>
        ["Near", "Far"].map((side) => ({
            id: id + side,
            root: root + side,
            end: end + side,
            lengths: [length, length] as Point,
            bend,
        }));
    return {
        points: [
            { id: "pelvis", at: pelvis },
            { id: "chest", parent: "pelvis", at: chest },
            { id: "head", parent: "chest", at: head },
            ...both("shoulder", "chest", shoulders),
            ...both("hand", "chest", hands),
            ...both("hip", "pelvis", hips),
            ...both("foot", undefined, feet),
        ],
        chains: [
            ...chain("arm", "shoulder", "hand", arm, -1),
            ...chain("leg", "hip", "foot", leg, 1),
        ],
        feet: ["footNear", "footFar"],
    } satisfies CharacterStyle["skeleton"];
}

type Points = Readonly<Record<string, Point>>;

const scalePoints = (points: Points | undefined, [x, y]: Point): Points =>
    Object.fromEntries(
        Object.entries(points ?? {}).map(([id, at]) => [
            id,
            // Rounded feet would not follow the ground.
            [id.startsWith("foot") ? at[0] * x : Math.round(at[0] * x), Math.round(at[1] * y)],
        ]),
    );

/** The street animations for a body of another size. `ids` keeps only some of them. */
export function scaleAnimations(scale: Point, ids?: readonly string[]): Animation[] {
    return animations
        .filter(({ id }) => !ids || ids.includes(id))
        .map((animation) => ({
            ...animation,
            ...(animation.margin && {
                margin: [
                    Math.ceil(animation.margin[0] * scale[0]),
                    Math.ceil(animation.margin[1] * scale[0]),
                ] as Point,
            }),
            frames: animation.frames.map(
                (frame): Frame => ({
                    ...frame,
                    move: scalePoints(frame.move, scale),
                    lift: Math.round((frame.lift ?? 0) * scale[1]),
                }),
            ),
        }));
}

export function scaleStances(scale: Point, ids: readonly string[]): Record<string, Stance> {
    return Object.fromEntries(
        ids.map((id) => {
            const { points, actions = {}, ...stance } = stances[id];
            return [
                id,
                {
                    ...stance,
                    points: scalePoints(points, scale),
                    actions: Object.fromEntries(
                        Object.entries(actions).map(([animation, frames]) => [
                            animation,
                            frames.map((frame) => ({
                                ...frame,
                                ...(frame.points && { points: scalePoints(frame.points, scale) }),
                                ...(frame.move && { move: scalePoints(frame.move, scale) }),
                            })),
                        ]),
                    ),
                },
            ];
        }),
    );
}

const LIMB_LAYERS = {
    arm: { near: "sleeveNear", far: "sleeveFar" },
    leg: { near: "bottomNear", far: "bottomFar" },
};

/** Both arms or both legs. */
export function limbs(
    limb: "arm" | "leg",
    channel: string,
    radius: Point,
    range: Pick<LimbPiece, "from" | "to" | "shine"> = {},
): LimbPiece[] {
    const { near, far } = LIMB_LAYERS[limb];
    const base = { kind: "limb" as const, channel, radius, ...range };
    return [
        { ...base, chain: `${limb}Far`, layer: far, dim: true },
        { ...base, chain: `${limb}Near`, layer: near, contact: "around" },
    ];
}

/** The same drawing on both hands or both feet. */
export function pair(limb: "hand" | "foot", origin: Point, grid: PixelGrid): GridPiece[] {
    const [near, far] = limb === "hand" ? ["handNear", "armFar"] : ["shoeNear", "shoeFar"];
    const base = { kind: "grid" as const, origin, grid: art(grid) };
    return [
        { ...base, point: `${limb}Far`, layer: far, dim: true },
        { ...base, point: `${limb}Near`, layer: near, contact: "around" },
    ];
}

/** A drawing on the head or on the body. */
export const on = (
    point: string,
    layer: string,
    origin: Point,
    grid: PixelGrid,
    options: Partial<GridPiece> = {},
): GridPiece => ({ kind: "grid", point, layer, origin, grid: art(grid), ...options });

/** Eyes with their blink. */
export const eyes = (origin: Point, open: PixelGrid, closed: PixelGrid): GridPiece =>
    on("head", "eyes", origin, open, {
        variantKey: "eyes",
        variants: { closed: { grid: art(closed) } },
    });

export const NONE = { id: "none", label: "None", pieces: [] };

/**
 * Data model of the pixel art character system.
 *
 * A {@link CharacterStyle} is plain data: frame size, skeleton, palettes, parts and animations.
 * The renderer knows nothing about a specific style, so a new look (other proportions, other
 * frame size, other parts) is a new data object, not new code.
 */

/** `[x, y]` in pixels. */
export type Point = readonly [number, number];

/** Hex colors from darkest to lightest: `[line, shadow, base, light]`. */
export type ColorRamp = readonly [string, string, string, string];

export interface Swatch {
    id: string;
    /** English label. The UI looks for a translation first, see `docs/character-creator`. */
    label: string;
    ramp: ColorRamp;
}

/** A recolorable material, such as `skin` or `top`. */
export type ColorChannel = {
    id: string;
    label: string;
} & (
    | {
          /** Id of the palette the player chooses from. */
          palette: string;
          /** Id of the default swatch. */
          default: string;
          /** Slot whose options show this color. Channels without a slot of their own are listed first. */
          slot: string;
      }
    | {
          /** Colors the player cannot change, such as the white of the eyes. */
          fixed: ColorRamp;
      }
);

/** Maps one grid character to a channel and a shade (index in the {@link ColorRamp}). */
export type Legend = Readonly<Record<string, { channel: string; shade: 0 | 1 | 2 | 3 }>>;

/** Rows of legend characters. `.` is transparent. */
export type PixelGrid = readonly string[];

interface PieceBase {
    /** One of {@link CharacterStyle.layers}. */
    layer: string;
    /** Darkens the whole piece by one shade, unless a stance or a frame changes its layer. */
    dim?: boolean;
    /** Darkens what is already drawn next to this piece, to separate it from what is behind. */
    contact?: "around" | "below";
    /** Draws only over pixels of this channel, for example spots that stay inside the body. */
    onto?: string;
}

/** Hand-drawn pixels that follow one point of the skeleton. */
export interface GridPiece extends PieceBase {
    kind: "grid";
    /** Skeleton point the piece follows. */
    point: string;
    /** Cell of the grid that sits on the point. */
    origin: Point;
    grid: PixelGrid;
    /** Alternative drawings with their own origin, chosen by `frame.variants[variantKey]`. */
    variantKey?: string;
    variants?: Readonly<Record<string, { grid: PixelGrid; origin?: Point }>>;
    /** Rows from `from` down swing with `frame.sway`, up to `amount` times at the last row. */
    flex?: { from: number; amount: number };
}

/** Pixels drawn along a chain of the skeleton, such as a leg or a sleeve. */
export interface LimbPiece extends PieceBase {
    kind: "limb";
    chain: string;
    channel: string;
    /** Part of the chain that is covered, `0` = root and `1` = end. Defaults to the whole chain. */
    from?: number;
    to?: number;
    /** Radius in pixels at `from` and at `to`. */
    radius: Point;
    /** Adds a light edge. */
    shine?: boolean;
}

export type Piece = GridPiece | LimbPiece;

/** One option of a slot, such as a hairstyle. */
export interface Part {
    id: string;
    label: string;
    pieces: readonly Piece[];
    /** How the character stands when this part is held. One of {@link CharacterStyle.stances}. */
    stance?: string;
    /** Hides pixels of some layers above a height, for example the hair under a hat. */
    clip?: { layers: readonly string[]; point: string; aboveY: number };
}

export interface PartSlot {
    id: string;
    label: string;
    parts: readonly Part[];
    /** Id of the default part. */
    default: string;
    /** The slot is drawn only in armed animations. */
    armedOnly?: boolean;
    /** Area of the frame shown in the option thumbnails. */
    thumbnail: { x: number; y: number; size: number };
}

export interface SkeletonPoint {
    id: string;
    /** The parent must come earlier in the list. Without a parent, `at` is a frame position. */
    parent?: string;
    at: Point;
}

/** Two bones between two points. The joint in the middle is computed. */
export interface SkeletonChain {
    id: string;
    root: string;
    end: string;
    lengths: Point;
    /** Side the joint bends to when the chain points down: `1` = forward (right), `-1` = backward. */
    bend: 1 | -1;
}

export interface Frame {
    /** Duration in milliseconds. */
    ms: number;
    /** Offsets from the rest position. */
    move?: Readonly<Record<string, Point>>;
    /** Chooses a drawing of the pieces with that `variantKey`. */
    variants?: Readonly<Record<string, string>>;
    /** Replaces the layer of pieces in this frame, for example a leg in front of the body. */
    layers?: Readonly<Record<string, string>>;
    /** Horizontal swing of hair and cloth, in pixels. */
    sway?: number;
    /** Phase name exported with the frame, so that a game can pick it (for example `apex`). */
    phase?: string;
    /** Height in pixels used only by the preview. The exported frame does not include it. */
    lift?: number;
}

export interface Animation {
    id: string;
    label: string;
    loop: boolean;
    /** First frame of the loop. Earlier frames play once. */
    loopFrom?: number;
    /**
     * - `never`: no weapon.
     * - `always`: weapon in hand.
     * - `both`: exported twice, the second time as `<id>_armed`.
     */
    armed: "never" | "always" | "both";
    /** Extra columns on the left and on the right, for moves that do not fit the frame. */
    margin?: Point;
    /** Pixels the character advances while the animation plays. The game applies them. */
    travel?: number;
    frames: readonly Frame[];
}

/** What a stance changes in one frame of an animation. */
export interface StanceFrame extends Partial<Pick<Frame, "move" | "variants" | "layers">> {
    points?: Readonly<Record<string, Point>>;
}

export interface Stance {
    /** Replaces the rest position of these points and ignores their frame offsets. */
    points: Readonly<Record<string, Point>>;
    /** Replaces the layer of pieces, for example to bring the far hand to the front. */
    layers?: Readonly<Record<string, string>>;
    /** Animation id → changes per frame. A sword and a rifle strike in different ways. */
    actions?: Readonly<Record<string, readonly StanceFrame[]>>;
    /** Animation id → replaces its `travel`: a gun does not lunge. */
    travel?: Readonly<Record<string, number>>;
}

/** A ready-made combination of parts and colors. */
export interface Outfit {
    id: string;
    label: string;
    parts: Readonly<Record<string, string>>;
    colors: Readonly<Record<string, string>>;
}

export interface CharacterStyle {
    id: string;
    label: string;
    frame: {
        width: number;
        height: number;
        /** Point between the feet, exported as the sprite anchor. */
        anchor: Point;
    };
    /** Drawing order, from back to front. */
    layers: readonly string[];
    skeleton: {
        points: readonly SkeletonPoint[];
        chains: readonly SkeletonChain[];
        /** Points that stand on the ground at rest, to match the steps to the speed. */
        feet?: readonly string[];
    };
    palettes: Readonly<Record<string, readonly Swatch[]>>;
    channels: readonly ColorChannel[];
    legend: Legend;
    /** Always drawn, below the slots in the same layer. */
    body: readonly Piece[];
    slots: readonly PartSlot[];
    /** Stance used in armed animations when no selected part has one. */
    defaultStance: string;
    stances: Readonly<Record<string, Stance>>;
    animations: readonly Animation[];
    outfits: readonly Outfit[];
    /** `<slot>/<part>` that no longer exists → the parts that replace it in old saves. */
    replacedParts?: Readonly<Record<string, Readonly<Record<string, string>>>>;
}

/** The choices of the player. This is what gets saved and exported. */
export interface CharacterConfig {
    version: 1;
    style: string;
    /** Slot id → part id. */
    parts: Record<string, string>;
    /** Channel id → swatch id. */
    colors: Record<string, string>;
}

import { hexToRgb } from "./color";
import type {
    Animation,
    CharacterConfig,
    CharacterStyle,
    ColorRamp,
    Frame,
    GridPiece,
    LimbPiece,
    Part,
    Piece,
    PixelGrid,
    Point,
    Stance,
} from "./types";

/** Radius of the direction change from which a limb pixel counts as shadow or light. */
const LIMB_EDGE = 0.6;

export interface PixelImage {
    width: number;
    height: number;
    /** RGBA, 4 bytes per pixel. */
    data: Uint8ClampedArray<ArrayBuffer>;
}

/** Channel index + 1 (`0` = empty) and shade of every pixel. Colors are applied at the end. */
interface IndexedBuffer {
    width: number;
    height: number;
    channel: Uint8Array;
    shade: Uint8Array;
}

type Pixel = [x: number, y: number, channel: number, shade: number];

export function getSelectedParts(
    style: CharacterStyle,
    config: CharacterConfig,
    armed: boolean,
): Part[] {
    return style.slots.flatMap((slot) => {
        if (slot.armedOnly && !armed) return [];
        const part = slot.parts.find(({ id }) => id === config.parts[slot.id]);
        return part ? [part] : [];
    });
}

/** Position of every skeleton point and, for every chain, of its three joints. */
export function solvePose(style: CharacterStyle, frame: Frame, stance?: Stance) {
    const points: Record<string, Point> = {};
    for (const { id, parent, at } of style.skeleton.points) {
        const fixed = stance?.points[id];
        const [dx, dy] = (!fixed && frame.move?.[id]) || [0, 0];
        const [ox, oy] = fixed ?? at;
        const [px, py] = parent ? points[parent] : [0, 0];
        points[id] = [px + ox + dx, py + oy + dy];
    }

    const chains: Record<string, [Point, Point, Point]> = {};
    for (const { id, root, end, lengths, bend } of style.skeleton.chains) {
        chains[id] = [
            points[root],
            solveJoint(points[root], points[end], lengths, bend),
            points[end],
        ];
    }
    return { points, chains };
}

/** Two-bone inverse kinematics. A chain that is too short stretches, so that the end stays put. */
function solveJoint(root: Point, end: Point, [upper, lower]: Point, bend: number): Point {
    const dx = end[0] - root[0];
    const dy = end[1] - root[1];
    const distance = Math.hypot(dx, dy) || 0.001;
    if (distance >= upper + lower) {
        const ratio = upper / (upper + lower);
        return [root[0] + dx * ratio, root[1] + dy * ratio];
    }
    const along = (upper ** 2 - lower ** 2 + distance ** 2) / (2 * distance);
    const side = Math.sqrt(Math.max(0, upper ** 2 - along ** 2)) * bend;
    const ux = dx / distance;
    const uy = dy / distance;
    return [root[0] + ux * along + uy * side, root[1] + uy * along - ux * side];
}

function gridPixels(
    style: CharacterStyle,
    channels: Map<string, number>,
    piece: GridPiece,
    points: Record<string, Point>,
    frame: Frame,
): Pixel[] {
    const variant = piece.variantKey && piece.variants?.[frame.variants?.[piece.variantKey] ?? ""];
    const grid: PixelGrid = variant ? variant.grid : piece.grid;
    const [ox, oy] = (variant || piece).origin ?? piece.origin;
    const [px, py] = points[piece.point];
    const left = Math.round(px) - ox;
    const top = Math.round(py) - oy;

    return grid.flatMap((row, y) => {
        const { from, amount } = piece.flex ?? { from: grid.length, amount: 0 };
        const swing = y < from ? 0 : ((y - from + 1) / (grid.length - from)) * amount;
        const shift = Math.round((frame.sway ?? 0) * swing);
        return [...row].flatMap((char, x): Pixel[] => {
            const entry = style.legend[char];
            if (!entry) return [];
            return [[left + x + shift, top + y, channels.get(entry.channel) ?? 0, entry.shade]];
        });
    });
}

function limbPixels(
    channels: Map<string, number>,
    piece: LimbPiece,
    joints: [Point, Point, Point],
): Pixel[] {
    const { from = 0, to = 1, radius } = piece;
    const lengths = [0, 1].map((i) =>
        Math.hypot(joints[i + 1][0] - joints[i][0], joints[i + 1][1] - joints[i][1]),
    );
    const total = lengths[0] + lengths[1] || 1;
    const reach = Math.ceil(Math.max(...radius));
    const xs = joints.map(([x]) => x);
    const ys = joints.map(([, y]) => y);
    const channel = channels.get(piece.channel) ?? 0;
    const pixels: Pixel[] = [];

    for (let y = Math.floor(Math.min(...ys)) - reach; y <= Math.max(...ys) + reach; y++) {
        for (let x = Math.floor(Math.min(...xs)) - reach; x <= Math.max(...xs) + reach; x++) {
            let nearest = { distance: Number.POSITIVE_INFINITY, t: 0, ox: 0, oy: 0 };
            for (const i of [0, 1]) {
                const [ax, ay] = joints[i];
                const [bx, by] = joints[i + 1];
                const length = lengths[i] || 0.001;
                const along = ((x - ax) * (bx - ax) + (y - ay) * (by - ay)) / length;
                const clamped = Math.min(length, Math.max(0, along));
                const ox = x - (ax + ((bx - ax) * clamped) / length);
                const oy = y - (ay + ((by - ay) * clamped) / length);
                const distance = Math.hypot(ox, oy);
                if (distance < nearest.distance) {
                    nearest = { distance, t: ((i ? lengths[0] : 0) + clamped) / total, ox, oy };
                }
            }
            const { distance, t, ox, oy } = nearest;
            if (t < from || t > to) continue;
            const progress = to > from ? (t - from) / (to - from) : 0;
            if (distance > radius[0] + (radius[1] - radius[0]) * progress) continue;
            // The light comes from the front and from above.
            const light = ox * 0.8 - oy * 0.6;
            const shade = light < -LIMB_EDGE ? 1 : piece.shine && light > LIMB_EDGE ? 3 : 2;
            pixels.push([x, y, channel, shade]);
        }
    }
    return pixels;
}

const AROUND: readonly Point[] = [
    [0, 1],
    [1, 0],
    [-1, 0],
    [0, -1],
];
const BELOW: readonly Point[] = [[0, 1]];

function draw(buffer: IndexedBuffer, pixels: Pixel[], piece: Piece, dim: boolean) {
    const { width, height, channel, shade } = buffer;
    const inside = pixels.filter(([x, y]) => x >= 0 && y >= 0 && x < width && y < height);
    if (piece.contact) {
        const own = new Set(inside.map(([x, y]) => y * width + x));
        const darkened = new Set<number>();
        for (const [x, y] of inside) {
            for (const [dx, dy] of piece.contact === "around" ? AROUND : BELOW) {
                if (x + dx < 0 || x + dx >= width || y + dy < 0 || y + dy >= height) continue;
                const index = (y + dy) * width + x + dx;
                if (channel[index] && !own.has(index)) darkened.add(index);
            }
        }
        for (const index of darkened) shade[index] = Math.max(0, shade[index] - 1);
    }
    for (const [x, y, pixelChannel, pixelShade] of inside) {
        const index = y * width + x;
        channel[index] = pixelChannel + 1;
        shade[index] = Math.max(0, pixelShade - (dim ? 1 : 0));
    }
}

/** Surrounds the silhouette with the darkest shade of the material it touches. */
function outline({ width, height, channel, shade }: IndexedBuffer) {
    const source = channel.slice();
    for (let y = 0; y < height; y++) {
        for (let x = 0; x < width; x++) {
            const index = y * width + x;
            if (source[index]) continue;
            for (const [dx, dy] of AROUND) {
                const nx = x + dx;
                const ny = y + dy;
                if (nx < 0 || ny < 0 || nx >= width || ny >= height) continue;
                const neighbor = source[ny * width + nx];
                if (!neighbor) continue;
                channel[index] = neighbor;
                shade[index] = 0;
                break;
            }
        }
    }
}

function getRamps(style: CharacterStyle, config: CharacterConfig): ColorRamp[] {
    return style.channels.map((channel) => {
        if ("fixed" in channel) return channel.fixed;
        const palette = style.palettes[channel.palette];
        const swatch =
            palette.find(({ id }) => id === config.colors[channel.id]) ??
            palette.find(({ id }) => id === channel.default) ??
            palette[0];
        return swatch.ramp;
    });
}

/** Pixels the character advances during the animation, with what it holds. */
export function getTravel(style: CharacterStyle, config: CharacterConfig, animation: Animation) {
    const armed = animation.armed === "always";
    const stance = style.stances[getStanceId(style, getSelectedParts(style, config, armed))];
    return (armed ? stance?.travel?.[animation.id] : undefined) ?? animation.travel ?? 0;
}

function getStanceId(style: CharacterStyle, parts: Part[]) {
    return parts.find((part) => part.stance)?.stance ?? style.defaultStance;
}

/** Size and anchor of the frames of an animation, with its margins. */
export function getFrameSize({ frame }: CharacterStyle, { margin = [0, 0] }: Animation) {
    const width = frame.width + margin[0] + margin[1];
    return {
        width,
        height: frame.height,
        anchor: {
            x: (frame.anchor[0] + margin[0]) / width,
            y: frame.anchor[1] / frame.height,
        },
    };
}

/** Draws one frame at the native size of the animation. */
export function renderFrame(
    style: CharacterStyle,
    config: CharacterConfig,
    animation: Animation,
    frameIndex: number,
    armed = animation.armed === "always",
): PixelImage {
    const parts = getSelectedParts(style, config, armed);
    const stanceId = getStanceId(style, parts);
    const baseStance = armed ? style.stances[stanceId] : undefined;
    const action = baseStance?.actions?.[animation.id]?.[frameIndex];
    const stance = baseStance && {
        points: { ...baseStance.points, ...action?.points },
        layers: { ...baseStance.layers, ...action?.layers },
    };
    const baseFrame = animation.frames[frameIndex];
    const frame: Frame = {
        ...baseFrame,
        move: { ...baseFrame.move, ...action?.move },
        variants: { ...baseFrame.variants, ...action?.variants },
    };
    const { points, chains } = solvePose(style, frame, stance);
    const [marginLeft] = animation.margin ?? [0, 0];
    const channels = new Map(style.channels.map(({ id }, index) => [id, index]));
    const layers = new Map(style.layers.map((id, index) => [id, index]));
    const { width, height } = getFrameSize(style, animation);
    const buffer: IndexedBuffer = {
        width,
        height,
        channel: new Uint8Array(width * height),
        shade: new Uint8Array(width * height),
    };

    const clips = parts.flatMap(({ clip }) => (clip ? [clip] : []));
    const movedLayers: Record<string, string> = { ...stance?.layers, ...frame.layers };
    const items = [...style.body, ...parts.flatMap(({ pieces }) => pieces)].map((piece) => {
        const movedLayer = movedLayers[piece.layer];
        return {
            piece,
            layer: layers.get(movedLayer ?? piece.layer) ?? 0,
            dim: !!piece.dim && !movedLayer,
        };
    });
    // Array.prototype.sort is stable: in the same layer, the order of the slots is kept.
    for (const { piece, dim } of items.sort((a, b) => a.layer - b.layer)) {
        let pixels =
            piece.kind === "grid"
                ? gridPixels(style, channels, piece, points, frame)
                : limbPixels(channels, piece, chains[piece.chain]);
        for (const { layers: clipped, point, aboveY } of clips) {
            if (!clipped.includes(piece.layer)) continue;
            const limit = Math.round(points[point][1]) + aboveY;
            pixels = pixels.filter(([, y]) => y >= limit);
        }
        if (marginLeft) {
            pixels = pixels.map(([x, y, channel, shade]) => [x + marginLeft, y, channel, shade]);
        }
        const onto = piece.onto === undefined ? undefined : channels.get(piece.onto);
        if (onto !== undefined) {
            pixels = pixels.filter(([x, y]) => buffer.channel[y * width + x] === onto + 1);
        }
        draw(buffer, pixels, piece, dim);
    }
    outline(buffer);

    const ramps = getRamps(style, config).map((colors) => colors.map(hexToRgb));
    const data = new Uint8ClampedArray(width * height * 4);
    buffer.channel.forEach((channel, index) => {
        if (channel) data.set([...ramps[channel - 1][buffer.shade[index]], 255], index * 4);
    });
    return { width, height, data };
}

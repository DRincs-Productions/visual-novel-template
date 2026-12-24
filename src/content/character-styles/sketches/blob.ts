import type {
    CharacterStyle,
    Frame,
    GridPiece,
    Part,
    PixelGrid,
    Point,
} from "@/lib/pixel-character";
import { swatch } from "../street/palettes";
import { art, materials, NONE, on } from "./kit";

const FULL = { x: 2, y: 0, size: 28 };
const FACE = { x: 8, y: 7, size: 17 };

/** Columns and rows added to the body: soft things keep their volume. */
const SHAPES: Record<string, Point> = {
    squash: [2, -2],
    flat: [6, -4],
    tall: [-2, 2],
};

/** Stretches a drawing without smoothing. */
function resize(grid: PixelGrid, [dx, dy]: Point): PixelGrid {
    const width = grid[0].length + dx;
    const height = grid.length + dy;
    return Array.from({ length: height }, (_, y) => {
        const row = grid[Math.floor(((y + 0.5) * grid.length) / height)];
        return Array.from(
            { length: width },
            (_, x) => row[Math.floor(((x + 0.5) * row.length) / width)],
        ).join("");
    });
}

/** The body stands on its point, in every shape. */
function blob(id: string, label: string, rows: PixelGrid): Part {
    const grid = art(rows);
    const stand = (drawing: PixelGrid) => ({
        grid: drawing,
        origin: [Math.floor(drawing[0].length / 2), drawing.length - 1] as Point,
    });
    const piece: GridPiece = {
        kind: "grid",
        layer: "body",
        point: "body",
        contact: "below",
        ...stand(grid),
        variantKey: "shape",
        variants: Object.fromEntries(
            Object.entries(SHAPES).map(([shape, size]) => [shape, stand(resize(grid, size))]),
        ),
    };
    return { id, label, pieces: [piece] };
}

const face = (id: string, label: string, layer: string, origin: Point, grid: PixelGrid): Part => ({
    id,
    label,
    pieces: [on("face", layer, origin, grid)],
});

const eyes = (id: string, label: string, open: PixelGrid): Part => ({
    id,
    label,
    pieces: [
        on("face", "face", [4, 3], open, {
            variantKey: "eyes",
            variants: { closed: { grid: art(["", "", "", "LLL..LLL"]) } },
        }),
    ],
});

const hat = (id: string, label: string, origin: Point, grid: PixelGrid): Part => ({
    id,
    label,
    pieces: [on("hat", "hat", origin, grid)],
});

/** What follows the body when it changes shape. */
const AS_SHAPE: Record<string, Frame["move"]> = {
    normal: {},
    squash: { face: [0, 1], hat: [0, 2], handNear: [-1, 1], handFar: [1, 1] },
    flat: { face: [1, 3], hat: [0, 4], handNear: [-2, 3], handFar: [2, 3] },
    tall: { face: [0, -1], hat: [0, -2], handNear: [1, -2], handFar: [-1, -2] },
};

const pose = (ms: number, shape: string, frame: Partial<Frame> = {}): Frame => ({
    ms,
    ...frame,
    move: { ...AS_SHAPE[shape], ...frame.move },
    variants: { shape, ...frame.variants },
});

const STEP: Point[] = [
    [3, 0],
    [1, 0],
    [-1, 0],
    [-3, 0],
    [-2, -2],
    [1, -2],
];

const steps = (ms: number, reach: number, shapes: string[]): Frame[] =>
    STEP.map(([x, y], index) => {
        const far = STEP[(index + 3) % STEP.length];
        const shape = shapes[index % 3];
        return pose(ms, shape, {
            move: {
                footNear: [x * reach, y],
                footFar: [far[0] * reach, far[1]],
                handNear: [-x, -1],
                handFar: [Math.min(0, x), -1],
                body: [0, shape === "tall" ? -1 : 0],
            },
        });
    });

const TUCKED = { footNear: [1, -1] as Point, footFar: [-1, -1] as Point };

/** A lump with stubby limbs. Material, face and hat make the character. */
export const blobStyle: CharacterStyle = {
    id: "blob",
    label: "Blob",
    frame: { width: 32, height: 28, anchor: [16, 27] },
    layers: ["back", "footFar", "footNear", "body", "mouth", "face", "hat", "hand"],
    skeleton: {
        points: [
            { id: "body", at: [16, 24] },
            { id: "face", parent: "body", at: [2, -7] },
            { id: "hat", parent: "body", at: [0, -13] },
            { id: "handNear", parent: "body", at: [-8, -4] },
            { id: "handFar", parent: "body", at: [7, -4] },
            { id: "footNear", at: [13, 25] },
            { id: "footFar", at: [19, 25] },
        ],
        chains: [],
    },
    ...materials(
        {
            top: { slot: "body", label: "Material", palette: "goo", default: "jam" },
            accessory: { slot: "hat", label: "Hat color", default: "yellow" },
        },
        {
            goo: [
                swatch("jam", "Jam", ["#3d0a1c", "#a01c34", "#dc3244", "#ff8a80"]),
                swatch("slime", "Slime", ["#12402c", "#2f9a4a", "#66d356", "#ccf890"]),
                swatch("tofu", "Tofu", ["#5b4450", "#d6bd98", "#f7ead0", "#ffffff"]),
                swatch("jelly", "Blueberry jelly", ["#1c1a5c", "#3f56cf", "#6f92f7", "#c4dcff"]),
                swatch("gum", "Bubblegum", ["#6b1f52", "#dc5aa0", "#ff93c4", "#ffd6ea"]),
                swatch("tar", "Tar", ["#0a0912", "#1d1b2b", "#33314a", "#6d6a92"]),
                swatch("cheese", "Cheese", ["#5a3410", "#dc9422", "#ffc93f", "#fff0a0"]),
            ],
        },
    ),
    body: [
        on("footFar", "footFar", [1, 0], ["tTT", "ttt"], { dim: true }),
        on("footNear", "footNear", [1, 0], ["tTTT", "tttt"]),
        on("handFar", "back", [0, 0], ["TT", "Tt"], { dim: true }),
        on("handNear", "hand", [0, 0], ["TT.", "tTT", ".tt"], { contact: "around" }),
    ],
    slots: [
        {
            id: "body",
            label: "Body",
            default: "cube",
            thumbnail: FULL,
            parts: [
                blob("cube", "Cube", [
                    ".TTTTTTTTTTTT.",
                    "TUUUUUUTTTTTTT",
                    "TUUTTTTTTTTTTT",
                    "TUTTTTTTTTTTTT",
                    "TTTTTTTTTTTTTT",
                    "TTTTTTTTTTTTTT",
                    "tTTTTTTTTTTTTT",
                    "tTTTTTTTTTTTTT",
                    "tTTTTTTTTTTTTT",
                    "tTTTTTTTTTTTTT",
                    "ttTTTTTTTTTTTT",
                    "tttTTTTTTTTTTt",
                    ".tttttttttttt.",
                ]),
                blob("drop", "Drop", [
                    ".....TTTT.....",
                    "...TTTTTTTT...",
                    "..TUUUTTTTTT..",
                    ".TUUTTTTTTTTT.",
                    ".TUTTTTTTTTTT.",
                    "TTUTTTTTTTTTTT",
                    "TTTTTTTTTTTTTT",
                    "tTTTTTTTTTTTTT",
                    "tTTTTTTTTTTTTT",
                    "tTTTTTTTTTTTTT",
                    "ttTTTTTTTTTTTT",
                    "tttTTTTTTTTTTt",
                    ".tttttttttttt.",
                ]),
                blob("melted", "Melted", [
                    "....TTTTTT....",
                    "..TUUUTTTTTT..",
                    "..UUTTTTTTTT..",
                    "..UTTTTTTTTT..",
                    "..TTTTTTTTTT..",
                    "..TTTTTTTTTTT.",
                    ".tTTTTTTTTTTT.",
                    ".tTTTTTTTTTTT.",
                    ".tTTTTTTTTTTTT",
                    "tTTTTTTTTTTTTT",
                    "tTTTTTTTTTTTTT",
                    "ttTTtTTTTtTTTT",
                    "ttt.ttt.tt.ttt",
                ]),
            ],
        },
        {
            id: "eyes",
            label: "Eyes",
            default: "big",
            thumbnail: FACE,
            parts: [
                eyes("big", "Big", [".WW...WW", "WWWW.WWW", "WWLL.WLL", "WWLL.WLL", ".WW...WW"]),
                eyes("angry", "Angry", ["LL....LL", "WLLL.LLW", "WWLL.LLW", ".WLL.LLW"]),
                eyes("sleepy", "Sleepy", ["", "LLLL.LLL", "WWLL.WLL", ".WW...WW"]),
                eyes("cyclops", "Cyclops", ["..WWWW", ".WWWWWW", ".WWWLLW", ".WWWLLW", "..WWWW"]),
            ],
        },
        {
            id: "mouth",
            label: "Mouth",
            default: "grin",
            thumbnail: FACE,
            parts: [
                face("grin", "Grin", "mouth", [3, -3], ["LWWWWWL", ".LLLLL."]),
                face("smile", "Smile", "mouth", [1, -3], ["L..L", ".LL."]),
                face("fangs", "Fangs", "mouth", [2, -3], ["LLLLLL", ".W..W."]),
                face("gasp", "Gasp", "mouth", [0, -3], [".LL.", "LLLL", ".LL."]),
            ],
        },
        {
            id: "hat",
            label: "Hat",
            default: "none",
            thumbnail: FULL,
            parts: [
                NONE,
                hat("sprout", "Sprout", [2, 4], [".33.33", "343334", "..32..", "..2..."]),
                hat("crown", "Crown", [4, 3], ["3..3..3", "33.3.33", "3433333", "2222222"]),
                hat(
                    "party",
                    "Party hat",
                    [3, 5],
                    ["...W", "..33", "..WW", ".3333", ".WWWW", "333333"],
                ),
                hat(
                    "band",
                    "Headband",
                    [9, -2],
                    ["..3333333333333333", "33322222222222222.", "3.3"],
                ),
            ],
        },
    ],
    defaultStance: "none",
    stances: { none: { points: {} } },
    animations: [
        {
            id: "idle",
            label: "Idle",
            loop: true,
            armed: "never",
            frames: [
                pose(420, "normal"),
                pose(320, "squash"),
                pose(420, "normal"),
                pose(110, "squash", { variants: { eyes: "closed" } }),
            ],
        },
        {
            id: "walk",
            label: "Walk",
            loop: true,
            armed: "never",
            frames: steps(100, 1, ["normal", "squash", "normal"]),
        },
        {
            id: "run",
            label: "Run",
            loop: true,
            armed: "never",
            frames: steps(65, 1.7, ["squash", "tall", "tall"]),
        },
        {
            id: "jump",
            label: "Jump",
            loop: false,
            armed: "never",
            frames: [
                pose(90, "flat", { phase: "anticipate" }),
                pose(80, "tall", { phase: "launch", lift: 4, move: { body: [0, -1] } }),
                pose(130, "tall", {
                    phase: "rise",
                    lift: 11,
                    move: { body: [0, -1], footNear: [1, 0] },
                }),
                pose(130, "normal", { phase: "apex", lift: 14, move: TUCKED }),
                pose(130, "tall", {
                    phase: "fall",
                    lift: 7,
                    move: { body: [0, -1], handNear: [-1, -6], handFar: [1, -6] },
                }),
                pose(130, "flat", { phase: "land" }),
            ],
        },
        {
            id: "duck",
            label: "Splat",
            loop: true,
            loopFrom: 1,
            armed: "never",
            frames: [pose(60, "squash", { phase: "enter" }), pose(600, "flat", { phase: "hold" })],
        },
        {
            id: "strike",
            label: "Lunge",
            loop: false,
            armed: "never",
            travel: 30,
            frames: [
                pose(130, "flat", { phase: "windup" }),
                pose(70, "squash", {
                    phase: "hit",
                    move: {
                        body: [2, -2],
                        face: [2, 1],
                        handNear: [4, 0],
                        footNear: [-3, -1],
                        footFar: [-3, -1],
                    },
                }),
                pose(110, "squash", {
                    phase: "hit",
                    move: {
                        body: [2, -1],
                        face: [2, 1],
                        handNear: [4, 0],
                        footNear: [-2, 0],
                        footFar: [-2, 0],
                    },
                }),
                pose(120, "normal", { phase: "recover" }),
            ],
        },
    ],
    outfits: [
        {
            id: "jam-cube",
            label: "Jam cube",
            parts: { body: "cube", eyes: "big", mouth: "grin", hat: "none" },
            colors: { top: "jam" },
        },
        {
            id: "slime-sprout",
            label: "Slime sprout",
            parts: { body: "drop", eyes: "sleepy", mouth: "smile", hat: "sprout" },
            colors: { top: "slime", accessory: "forest" },
        },
        {
            id: "tofu-ninja",
            label: "Tofu ninja",
            parts: { body: "cube", eyes: "angry", mouth: "smile", hat: "band" },
            colors: { top: "tofu", accessory: "red" },
        },
        {
            id: "tar-king",
            label: "Tar king",
            parts: { body: "melted", eyes: "cyclops", mouth: "fangs", hat: "crown" },
            colors: { top: "tar", accessory: "yellow" },
        },
    ],
};

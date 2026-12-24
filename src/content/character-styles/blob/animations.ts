import type { Animation, Frame, Point } from "@/lib/pixel-character";

/** What follows the body when it changes shape, see `SHAPES`. */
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

/** Foot positions of one cycle. Negative `y` = lifted. */
const STEP: Point[] = [
    [3, 0],
    [1, 0],
    [-1, 0],
    [-3, 0],
    [-2, -2],
    [1, -2],
];

/** One shape for each half step: the body bounces twice per cycle. */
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

export const animations: Animation[] = [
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
            pose(420, "normal"),
            // It gets bored and hops.
            pose(130, "squash"),
            pose(130, "tall", { move: { body: [0, -1] } }),
            pose(130, "squash"),
        ],
    },
    {
        id: "walk",
        label: "Walk",
        loop: true,
        armed: "both",
        frames: steps(100, 1, ["normal", "squash", "normal"]),
    },
    {
        id: "run",
        label: "Run",
        loop: true,
        armed: "both",
        frames: steps(65, 1.7, ["squash", "tall", "tall"]),
    },
    {
        id: "jump",
        label: "Jump",
        loop: false,
        armed: "both",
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
        armed: "both",
        frames: [
            pose(60, "squash", { phase: "enter" }),
            pose(500, "flat", { phase: "hold" }),
            pose(120, "flat", { phase: "hold", variants: { eyes: "closed" } }),
        ],
    },
    {
        id: "hold",
        label: "Hold weapon",
        loop: true,
        armed: "always",
        frames: [pose(260, "normal"), pose(260, "squash"), pose(260, "normal"), pose(200, "tall")],
    },
    {
        id: "strike",
        label: "Strike",
        loop: false,
        armed: "always",
        margin: [6, 22],
        travel: 30,
        frames: [
            pose(130, "flat", { phase: "windup" }),
            pose(70, "squash", {
                phase: "hit",
                move: { body: [2, -2], face: [2, 1], footNear: [-3, -1], footFar: [-3, -1] },
            }),
            pose(110, "squash", {
                phase: "hit",
                move: { body: [2, -1], face: [2, 1], footNear: [-2, 0], footFar: [-2, 0] },
            }),
            pose(120, "normal", { phase: "recover" }),
        ],
    },
];

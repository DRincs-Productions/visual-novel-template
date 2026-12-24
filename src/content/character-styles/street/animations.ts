import type { Animation, Frame, Point } from "@/lib/pixel-character";

const TOE = "toe";

/** Foot positions around the hip, for one step cycle. Negative `y` = lifted. */
const WALK_STEP: Point[] = [
    [5, 0],
    [3, 0],
    [0, 0],
    [-3, 0],
    [-5, -1],
    [-4, -3],
    [0, -3],
    [4, -2],
];
const WALK_TOES = [4, 5];

const RUN_STEP: Point[] = [
    [5, 0],
    [1, 0],
    [-4, 0],
    [-7, -2],
    [-8, -5],
    [-3, -6],
    [4, -5],
    [8, -2],
];
const RUN_TOES = [3, 4, 5];

/** Both feet follow the same step, half a cycle apart. */
function stepFrames(
    step: Point[],
    toes: number[],
    getFrame: (index: number, near: Point, far: Point) => Frame,
): Frame[] {
    return step.map((near, index) => {
        const farIndex = (index + step.length / 2) % step.length;
        const far = step[farIndex];
        const frame = getFrame(index, near, far);
        return {
            ...frame,
            move: {
                // At rest the feet stand apart: bring them to the middle first.
                footNear: [near[0] + 1, near[1]],
                footFar: [far[0] - 1, far[1]],
                ...frame.move,
            },
            variants: {
                ...(toes.includes(index) && { footNear: TOE }),
                ...(toes.includes(farIndex) && { footFar: TOE }),
            },
        };
    });
}

const BREATH_OUT = { chest: [0, 1] as Point };

const idle: Frame[] = [
    { ms: 260 },
    { ms: 260, move: { handNear: [0, -1], handFar: [0, -1] } },
    { ms: 260, move: BREATH_OUT, sway: 0.5 },
    { ms: 260, move: BREATH_OUT },
    { ms: 180, move: { handNear: [0, 0] } },
    { ms: 110, variants: { eyes: "closed" } },
];

const walk = stepFrames(WALK_STEP, WALK_TOES, (index, near, far) => ({
    ms: 100,
    sway: [-1, -1, 0, 0, -1, -1, 0, 0][index],
    move: {
        pelvis: [0, [1, 1, 0, 0, 1, 1, 0, 0][index]],
        handNear: [1 - near[0], -Math.abs(near[0]) / 3],
        handFar: [-1 - far[0], -Math.abs(far[0]) / 3],
    },
}));

const run = stepFrames(RUN_STEP, RUN_TOES, (index, near, far) => ({
    ms: 70,
    sway: [-2, -2, -3, -3, -2, -2, -3, -3][index],
    move: {
        pelvis: [-1, [1, 1, 0, -1, 1, 1, 0, -1][index]],
        chest: [1, 0],
        handNear: [2 - near[0], near[0] < 0 ? -5 : -3],
        handFar: [-2 - far[0], far[0] < 0 ? -5 : -3],
    },
}));

const jump: Frame[] = [
    {
        ms: 80,
        phase: "anticipate",
        move: { pelvis: [-1, 4], chest: [1, 1], handNear: [-4, -2], handFar: [-3, -1] },
    },
    {
        ms: 80,
        phase: "launch",
        lift: 5,
        sway: -1,
        move: { pelvis: [0, -1], handNear: [6, -9], handFar: [4, -9], footNear: [-2, -1] },
        variants: { footNear: TOE, footFar: TOE },
    },
    {
        ms: 130,
        phase: "rise",
        lift: 14,
        sway: -1,
        move: {
            pelvis: [0, -1],
            handNear: [-4, -4],
            handFar: [3, -9],
            footNear: [-4, -4],
            footFar: [2, -6],
        },
        variants: { footNear: TOE },
    },
    {
        ms: 130,
        phase: "apex",
        lift: 18,
        move: {
            pelvis: [0, -1],
            handNear: [-5, -6],
            handFar: [4, -7],
            footNear: [-2, -5],
            footFar: [2, -6],
        },
    },
    {
        ms: 130,
        phase: "fall",
        lift: 9,
        sway: 1,
        move: {
            pelvis: [0, -1],
            handNear: [-5, -10],
            handFar: [4, -11],
            footNear: [-2, -2],
            footFar: [2, -3],
        },
    },
    {
        ms: 120,
        phase: "land",
        move: { pelvis: [-1, 5], chest: [1, 1], handNear: [-3, -3], handFar: [2, -4] },
    },
];

const DUCK = {
    pelvis: [-2, 8] as Point,
    chest: [2, 2] as Point,
    head: [1, 1] as Point,
    handNear: [5, -4] as Point,
    handFar: [2, -3] as Point,
    footNear: [-2, 0] as Point,
    footFar: [2, 0] as Point,
};

/** The near thigh covers the body, and a skirt covers the thigh. */
const DUCK_LAYERS = {
    legNear: "legNearFront",
    bottomNear: "bottomNearFront",
    shoeNear: "shoeNearFront",
    skirt: "skirtFront",
};

const duck: Frame[] = [
    { ms: 70, phase: "enter", move: { pelvis: [-1, 4], chest: [1, 1] } },
    { ms: 320, phase: "hold", move: DUCK, layers: DUCK_LAYERS },
    {
        ms: 320,
        phase: "hold",
        move: { ...DUCK, chest: [2, 3], handNear: [5, -5] },
        layers: DUCK_LAYERS,
    },
];

/** Feet apart, ready to fight. The hands come from the stance of the weapon. */
const READY = { footNear: [-2, 0] as Point, footFar: [2, 0] as Point };

const hold: Frame[] = [
    { ms: 220, move: { ...READY, pelvis: [0, 1] } },
    { ms: 220, move: { ...READY, pelvis: [0, 1], chest: [0, 1] }, sway: 0.5 },
    { ms: 220, move: { ...READY, pelvis: [0, 2], chest: [0, 0] } },
    { ms: 220, move: { ...READY, pelvis: [0, 1], chest: [0, 1] } },
];

/** One attack. The weapon decides what the hands do, see `stances` in `skeleton.ts`. */
const strike: Frame[] = [
    { ms: 110, phase: "windup", sway: 1, move: { ...READY, pelvis: [-1, 1], chest: [-1, 0] } },
    { ms: 50, phase: "windup", move: { ...READY, pelvis: [0, 1] } },
    {
        ms: 90,
        phase: "hit",
        sway: -1,
        move: { footNear: [-4, 0], footFar: [4, 0], pelvis: [1, 2], chest: [1, 0] },
    },
    {
        ms: 100,
        phase: "recover",
        sway: -1,
        move: { footNear: [-4, 0], footFar: [4, 0], pelvis: [1, 2], chest: [1, 1] },
    },
    { ms: 120, phase: "recover", move: { ...READY, pelvis: [0, 1] } },
];

export const animations: Animation[] = [
    { id: "idle", label: "Idle", loop: true, armed: "never", frames: idle },
    { id: "walk", label: "Walk", loop: true, armed: "both", frames: walk },
    { id: "run", label: "Run", loop: true, armed: "both", frames: run },
    { id: "jump", label: "Jump", loop: false, armed: "both", frames: jump },
    { id: "duck", label: "Duck", loop: true, loopFrom: 1, armed: "both", frames: duck },
    { id: "hold", label: "Hold weapon", loop: true, armed: "always", frames: hold },
    {
        id: "strike",
        label: "Strike",
        loop: false,
        armed: "always",
        margin: [8, 24],
        frames: strike,
    },
];

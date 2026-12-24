import type { CharacterStyle, StanceFrame } from "@/lib/pixel-character";

/**
 * The character looks to the right in a three-quarter view. The "near" arm and leg are the ones
 * closer to the viewer, the "far" ones are partly behind the body.
 */
export const skeleton: CharacterStyle["skeleton"] = {
    points: [
        { id: "pelvis", at: [15, 32] },
        { id: "chest", parent: "pelvis", at: [0, -9] },
        { id: "head", parent: "chest", at: [1, -4] },
        { id: "shoulderNear", parent: "chest", at: [-3, 1.5] },
        { id: "shoulderFar", parent: "chest", at: [4, 1.5] },
        { id: "handNear", parent: "chest", at: [-4, 10] },
        { id: "handFar", parent: "chest", at: [6, 9] },
        { id: "hipNear", parent: "pelvis", at: [-1.5, 0] },
        { id: "hipFar", parent: "pelvis", at: [2, 0] },
        { id: "footNear", at: [13, 44] },
        { id: "footFar", at: [18, 44] },
    ],
    chains: [
        { id: "armNear", root: "shoulderNear", end: "handNear", lengths: [5, 5], bend: -1 },
        { id: "armFar", root: "shoulderFar", end: "handFar", lengths: [5, 5], bend: -1 },
        { id: "legNear", root: "hipNear", end: "footNear", lengths: [6.1, 6.1], bend: 1 },
        { id: "legFar", root: "hipFar", end: "footFar", lengths: [6.1, 6.1], bend: 1 },
    ],
    feet: ["footNear", "footFar"],
};

export const layers: CharacterStyle["layers"] = [
    "hairBack",
    "armFar",
    "sleeveFar",
    "legFar",
    "bottomFar",
    "shoeFar",
    "legNear",
    "bottomNear",
    "shoeNear",
    "torso",
    "waist",
    "skirt",
    "top",
    "head",
    "eyes",
    "hairFront",
    "accessory",
    "legNearFront",
    "bottomNearFront",
    "shoeNearFront",
    "skirtFront",
    "weaponBehind",
    "armFarFront",
    "sleeveFarFront",
    "weapon",
    "armNear",
    "sleeveNear",
    "handNear",
];

const FAR_ARM_IN_FRONT = { armFar: "armFarFront", sleeveFar: "sleeveFarFront" };

const SHOT_EFFECTS: StanceFrame["variants"][] = [{}, {}, { fx: "hit" }, { fx: "fade" }, {}];

/** Guns stay in place and kick back, instead of stepping into the strike. */
const shot = (hands: (kick: number) => StanceFrame["points"]): StanceFrame[] =>
    [0, 0, 2, 1, 0].map(
        (kick, index): StanceFrame => ({
            points: hands(kick),
            move: {
                pelvis: [index === 2 ? -1 : 0, 1],
                chest: [0, 0],
                footNear: [-2, 0],
                footFar: [2, 0],
            },
            variants: SHOT_EFFECTS[index],
        }),
    );

export const stances: CharacterStyle["stances"] = {
    /** Bare hands. */
    guard: {
        points: { handNear: [2, 5], handFar: [9, 3] },
        layers: FAR_ARM_IN_FRONT,
        actions: {
            strike: [
                { points: { handNear: [-6, 5], handFar: [8, 3] } },
                { points: { handNear: [2, 4], handFar: [7, 4] } },
                { points: { handNear: [10, 2], handFar: [4, 5] }, variants: { fx: "hit" } },
                { points: { handNear: [9, 3], handFar: [4, 5] }, variants: { fx: "fade" } },
                {},
            ],
        },
    },
    /** Weapon in the near hand, far arm free. */
    oneHand: {
        points: { handNear: [4, 7] },
        actions: {
            strike: [
                {
                    points: { handNear: [-6, -1], handFar: [8, 5] },
                    variants: { weapon: "back" },
                    layers: { weapon: "hairBack" },
                },
                { points: { handNear: [4, 0], handFar: [6, 7] } },
                {
                    points: { handNear: [8, 4], handFar: [3, 8] },
                    variants: { weapon: "forward", fx: "hit" },
                },
                {
                    points: { handNear: [7, 7], handFar: [1, 8] },
                    variants: { weapon: "down", fx: "fade" },
                },
                {},
            ],
        },
    },
    /** Small gun in the near hand. */
    pistol: {
        points: { handNear: [4, 7] },
        actions: { strike: shot((kick) => ({ handNear: [7 - kick, 5 - kick / 2] })) },
    },
    /** Long weapon held upright in the far hand, near arm free. */
    polearm: {
        points: { handFar: [9, 6] },
        layers: { ...FAR_ARM_IN_FRONT, weapon: "weaponBehind" },
        actions: {
            strike: [
                { points: { handFar: [5, -1], handNear: [0, 4] } },
                { points: { handFar: [9, 0], handNear: [3, 4] } },
                {
                    points: { handFar: [9, 4], handNear: [0, 5] },
                    variants: { weapon: "down", fx: "hit" },
                },
                {
                    points: { handFar: [8, 6], handNear: [-1, 7] },
                    variants: { weapon: "down", fx: "fade" },
                },
                {},
            ],
        },
    },
    /** Near hand on the grip, far hand under the barrel. */
    twoHand: {
        points: { handNear: [1, 7], handFar: [8, 6] },
        layers: FAR_ARM_IN_FRONT,
        actions: {
            strike: shot((kick) => ({ handNear: [2 - kick, 5], handFar: [9 - kick, 4] })),
        },
    },
    /** Far hand on the bow, near hand on the string. */
    archer: {
        points: { handNear: [3, 4], handFar: [10, 4] },
        layers: FAR_ARM_IN_FRONT,
        actions: {
            strike: shot((kick) => ({ handNear: [3 - kick, 4], handFar: [10, 4] })).map(
                (frame, index) =>
                    index > 1
                        ? { ...frame, variants: { ...frame.variants, weapon: "released" } }
                        : frame,
            ),
        },
    },
};

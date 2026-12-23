import type { CharacterStyle } from "@/lib/pixel-character";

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

export const stances: CharacterStyle["stances"] = {
    /** Bare hands. */
    guard: { points: { handNear: [2, 5], handFar: [9, 3] }, layers: FAR_ARM_IN_FRONT },
    /** Weapon in the near hand, far arm free. */
    oneHand: { points: { handNear: [4, 7] } },
    /** Long weapon held upright in the far hand, near arm free. */
    polearm: {
        points: { handFar: [9, 6] },
        layers: { ...FAR_ARM_IN_FRONT, weapon: "weaponBehind" },
    },
    /** Near hand on the grip, far hand under the barrel. */
    twoHand: { points: { handNear: [1, 7], handFar: [8, 6] }, layers: FAR_ARM_IN_FRONT },
    /** Far hand on the bow, near hand on the string. */
    archer: { points: { handNear: [3, 4], handFar: [10, 4] }, layers: FAR_ARM_IN_FRONT },
};

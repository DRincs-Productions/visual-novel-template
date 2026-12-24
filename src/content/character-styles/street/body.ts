import type { Part, Piece } from "@/lib/pixel-character";
import { brows } from "./eyes";

const HAND = ["Sq", "sS"];

export const body: Piece[] = [
    brows,
    {
        kind: "limb",
        layer: "armFar",
        chain: "armFar",
        channel: "skin",
        radius: [1, 1],
        dim: true,
        contact: "around",
    },
    { kind: "grid", layer: "armFar", point: "handFar", origin: [0, 0], grid: HAND },
    {
        kind: "limb",
        layer: "legFar",
        chain: "legFar",
        channel: "skin",
        radius: [1.5, 1],
        dim: true,
    },
    {
        kind: "limb",
        layer: "legNear",
        chain: "legNear",
        channel: "skin",
        radius: [1.5, 1],
        contact: "around",
    },
    {
        kind: "grid",
        layer: "torso",
        point: "chest",
        origin: [4, 2],
        grid: [
            "....sSSs..",
            ".sSSSSSSS.",
            ".sSSSSSSS.",
            ".sSSSSSSS.",
            ".sSSSSSSS.",
            ".sSSSSSSS.",
            ".ssSSSSSs.",
            "..sSSSSS..",
            "..sSSSSS..",
            "..sSSSSS..",
            ".sSSSSSSS.",
            ".sSSSSSSS.",
        ],
    },
    {
        kind: "grid",
        layer: "head",
        point: "head",
        origin: [6, 11],
        contact: "below",
        grid: [
            "...SSSSSS...",
            "..SSSSSSSS..",
            ".SSSSSSSSSS.",
            "sSSSSSSSSSSS",
            "sSSSSSSSSSSS",
            "sSSSSSSSSSSS",
            "ssSsSSSSSSSS",
            "ssSsSSSSSSSS",
            "ssSSSSSSsSSS",
            ".sSSSSSSSSS.",
            ".ssSSSSkkSs.",
            "...ssSSSS...",
        ],
    },
    {
        kind: "limb",
        layer: "armNear",
        chain: "armNear",
        channel: "skin",
        radius: [1, 1],
        contact: "around",
    },
    { kind: "grid", layer: "handNear", point: "handNear", origin: [1, 0], grid: HAND },
];

/** Placeholder slot that gives the skin color its own tab. */
export const bodies: Part[] = [{ id: "standard", label: "Standard", pieces: [] }];

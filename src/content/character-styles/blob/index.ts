import type { CharacterStyle, Outfit } from "@/lib/pixel-character";
import { materials, on } from "../sketches/kit";
import { swatch } from "../street/palettes";
import { animations } from "./animations";
import { eyeShapes, faceWear, lashStyles, mouths } from "./face";
import { bodies, patterns } from "./shapes";
import { feet, hats } from "./wardrobe";
import { stances, weapons } from "./weapons";

const FULL = { x: 3, y: 4, size: 28 };
const FACE = { x: 8, y: 11, size: 17 };

const goo = [
    swatch("jam", "Jam", ["#3d0a1c", "#a01c34", "#dc3244", "#ff8a80"]),
    swatch("lava", "Lava", ["#4a0f0a", "#c43c14", "#ff7a24", "#ffd75e"]),
    swatch("cheese", "Cheese", ["#5a3410", "#dc9422", "#ffc93f", "#fff0a0"]),
    swatch("slime", "Slime", ["#12402c", "#2f9a4a", "#66d356", "#ccf890"]),
    swatch("mint", "Mint", ["#15504e", "#45b89a", "#8ff0c8", "#e4fff0"]),
    swatch("jelly", "Blueberry jelly", ["#1c1a5c", "#3f56cf", "#6f92f7", "#c4dcff"]),
    swatch("water", "Water", ["#0f3a66", "#2b8fd4", "#62ccf7", "#ddf8ff"]),
    swatch("grape", "Grape", ["#2a0f4a", "#6a2fb0", "#9d58e8", "#dcb8ff"]),
    swatch("neon", "Neon violet", ["#2a0f5e", "#7a1fd8", "#c23cff", "#ffb8ff"]),
    swatch("gum", "Bubblegum", ["#6b1f52", "#dc5aa0", "#ff93c4", "#ffd6ea"]),
    swatch("peach", "Peach", ["#6d3430", "#e88a6c", "#ffbd98", "#ffe6d0"]),
    swatch("tofu", "Tofu", ["#5b4450", "#d6bd98", "#f7ead0", "#ffffff"]),
    swatch("caramel", "Caramel", ["#47221d", "#a05c2c", "#d08a44", "#f6c884"]),
    swatch("chocolate", "Chocolate", ["#24110f", "#54302a", "#7c4a38", "#b07c5e"]),
    swatch("snow", "Snow", ["#4b4d6b", "#bcc6e0", "#f2f6ff", "#ffffff"]),
    swatch("stone", "Stone", ["#2a2c3c", "#6c7288", "#9aa2b8", "#cfd6e6"]),
    swatch("tar", "Tar", ["#0a0912", "#1d1b2b", "#33314a", "#6d6a92"]),
];

const base = materials(
    {
        top: { slot: "body", label: "Material", palette: "goo", default: "jam" },
        topAccent: { slot: "pattern", label: "Pattern color", palette: "goo", default: "tofu" },
        iris: { slot: "eyes", label: "Eye color", default: "blue" },
        lash: { slot: "lashes", label: "Lash color", default: "black" },
        frames: { slot: "wear", label: "Frame color", default: "black" },
        lens: { slot: "wear", label: "Lens color", default: "violet" },
        accessory: { slot: "hat", label: "Hat color", default: "yellow" },
        shoes: { slot: "feet", label: "Shoe color", default: "black" },
        sole: { slot: "feet", label: "Sole color", default: "yellow" },
        glow: { slot: "weapon", label: "Energy color", default: "cyan" },
    },
    { goo },
);

const look = (
    id: string,
    label: string,
    parts: Partial<Record<string, string>>,
    colors: Record<string, string>,
): Outfit => ({
    id,
    label,
    parts: {
        body: "cube",
        pattern: "none",
        eyes: "big",
        lashes: "none",
        mouth: "grin",
        wear: "none",
        hat: "none",
        feet: "bare",
        weapon: "none",
        ...parts,
    } as Record<string, string>,
    colors,
});

const outfits: Outfit[] = [
    look("jam-cube", "Jam cube", {}, { top: "jam" }),
    look(
        "slime-sprout",
        "Slime sprout",
        { body: "drop", eyes: "sleepy", mouth: "smile", hat: "sprout", weapon: "fork" },
        { top: "slime", accessory: "forest" },
    ),
    look(
        "tofu-ninja",
        "Tofu ninja",
        { eyes: "angry", mouth: "flat", hat: "band", weapon: "wooden-sword" },
        { top: "tofu", accessory: "red" },
    ),
    look(
        "tar-king",
        "Tar king",
        { body: "melted", eyes: "cyclops", mouth: "fangs", hat: "crown", weapon: "spoon" },
        { top: "tar", accessory: "yellow" },
    ),
    look(
        "skater",
        "Skater",
        {
            body: "ball",
            eyes: "side-eye",
            mouth: "tooth",
            hat: "cap",
            feet: "slip-ons",
            weapon: "lollipop",
        },
        { top: "water", accessory: "red", shoes: "black", sole: "white" },
    ),
    look(
        "diva",
        "Pop star",
        {
            body: "heart",
            pattern: "sprinkles",
            eyes: "iris",
            lashes: "doll",
            mouth: "lips",
            wear: "none",
            hat: "bow",
            feet: "rain-boots",
            weapon: "lollipop",
        },
        {
            top: "gum",
            topAccent: "snow",
            iris: "violet",
            accessory: "red",
            shoes: "yellow",
            sole: "white",
        },
    ),
    look(
        "cyber",
        "Cyber slime",
        {
            body: "spiky",
            pattern: "stripes",
            eyes: "robot",
            mouth: "stitched",
            wear: "visor",
            feet: "doc-boots",
            weapon: "saber",
        },
        {
            top: "neon",
            topAccent: "grape",
            lens: "cyan",
            shoes: "black",
            sole: "yellow",
            glow: "cyan",
        },
    ),
    look(
        "donut",
        "Donut",
        {
            body: "ball",
            pattern: "icing",
            eyes: "kawaii",
            mouth: "smile",
            wear: "blush",
            hat: "cherry",
        },
        { top: "caramel", topAccent: "gum", accessory: "red" },
    ),
    look(
        "ghost",
        "Friendly ghost",
        {
            body: "ghost",
            eyes: "dots",
            mouth: "gasp",
            wear: "blush",
            hat: "halo",
            feet: "slippers",
        },
        { top: "snow", accessory: "yellow", shoes: "pink" },
    ),
    look(
        "tiger",
        "Tiger cub",
        { body: "cat", pattern: "tiger", eyes: "cat", mouth: "cat", feet: "bare", weapon: "none" },
        { top: "lava", topAccent: "tar", iris: "green" },
    ),
    look(
        "agent",
        "Secret agent",
        {
            body: "pudding",
            pattern: "dipped",
            eyes: "big",
            mouth: "flat",
            wear: "sunglasses",
            hat: "top-hat",
            feet: "doc-boots",
            weapon: "blaster",
        },
        {
            top: "peach",
            topAccent: "tar",
            lens: "amber",
            accessory: "black",
            shoes: "black",
            sole: "yellow",
        },
    ),
    look(
        "specimen",
        "Specimen",
        {
            body: "melted",
            pattern: "bones",
            eyes: "triple",
            mouth: "wobbly",
            hat: "antennae",
            weapon: "cannon",
        },
        { top: "mint", accessory: "lime", glow: "lime" },
    ),
    look(
        "bear",
        "Gummy captain",
        {
            body: "bear",
            pattern: "belly",
            eyes: "happy",
            mouth: "laugh",
            wear: "none",
            hat: "none",
            feet: "sneakers",
            weapon: "fork",
        },
        { top: "cheese", topAccent: "tofu", shoes: "red", sole: "white" },
    ),
    look(
        "toadstool",
        "Toadstool wizard",
        {
            body: "mushroom",
            pattern: "spots",
            eyes: "sleepy",
            mouth: "smile",
            wear: "moustache",
            hat: "wizard",
            weapon: "saber",
        },
        { top: "jam", topAccent: "snow", accessory: "indigo", glow: "amber" },
    ),
];

/** A lump with stubby limbs that squashes and stretches, dressed as you like. */
export const blobStyle: CharacterStyle = {
    id: "blob",
    label: "Blob",
    frame: { width: 38, height: 34, anchor: [17, 33] },
    layers: [
        "back",
        "footFar",
        "footNear",
        "body",
        "pattern",
        "mouth",
        "eyes",
        "lashes",
        "wear",
        "hat",
        "weapon",
        "handNear",
    ],
    skeleton: {
        points: [
            { id: "body", at: [17, 30] },
            { id: "face", parent: "body", at: [1, -7] },
            { id: "hat", parent: "body", at: [0, -13] },
            { id: "handNear", parent: "body", at: [-8, -4] },
            { id: "handFar", parent: "body", at: [7, -4] },
            { id: "footNear", at: [14, 31] },
            { id: "footFar", at: [20, 31] },
        ],
        chains: [],
        feet: ["footNear", "footFar"],
    },
    ...base,
    channels: [
        ...base.channels,
        { id: "tongue", label: "Tongue", fixed: ["#5c1430", "#c43a5c", "#f8708c", "#ffb0bc"] },
    ],
    legend: {
        ...base.legend,
        v: { channel: "tongue", shade: 1 },
        V: { channel: "tongue", shade: 2 },
    },
    body: [
        on("handFar", "back", [0, 0], ["TT", "Tt"], { dim: true }),
        on("handNear", "handNear", [0, 0], ["TT.", "tTT", ".tt"], { contact: "around" }),
    ],
    slots: [
        { id: "body", label: "Body", default: "cube", thumbnail: FULL, parts: bodies },
        { id: "pattern", label: "Pattern", default: "none", thumbnail: FULL, parts: patterns },
        { id: "eyes", label: "Eyes", default: "big", thumbnail: FACE, parts: eyeShapes },
        { id: "lashes", label: "Eyelashes", default: "none", thumbnail: FACE, parts: lashStyles },
        { id: "mouth", label: "Mouth", default: "grin", thumbnail: FACE, parts: mouths },
        { id: "wear", label: "Face", default: "none", thumbnail: FULL, parts: faceWear },
        { id: "hat", label: "Hat", default: "none", thumbnail: FULL, parts: hats },
        {
            id: "feet",
            label: "Shoes",
            default: "bare",
            thumbnail: { x: 8, y: 18, size: 17 },
            parts: feet,
        },
        {
            id: "weapon",
            label: "Weapon",
            default: "wooden-sword",
            armedOnly: true,
            thumbnail: { x: 4, y: 0, size: 34 },
            parts: weapons,
        },
    ],
    defaultStance: "bare",
    stances,
    animations,
    outfits,
};

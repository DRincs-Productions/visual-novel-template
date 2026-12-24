import type { Animation, CharacterStyle, Point, Swatch } from "@/lib/pixel-character";
import { materials } from "../sketches/kit";
import { animations as streetAnimations } from "../street/animations";
import { bodies, body } from "../street/body";
import { eyeShapes, lashStyles } from "../street/eyes";
import { hairstyles } from "../street/hair";
import { palettes, swatch } from "../street/palettes";
import { skeleton, layers as streetLayers } from "../street/skeleton";
import { belts, boots, capes, emblems, gloveStyles, suits } from "./costume";
import { masks } from "./masks";
import { outfits } from "./outfits";
import { powers, stances } from "./powers";

/** Room for the cape, on the left of the street frame. */
const CAPE = 10;
const HEAD = { x: 5 + CAPE, y: 2, size: 22 };
const EYES = { x: 9 + CAPE, y: 8, size: 14 };
const FULL = { x: 0, y: 1, size: 47 };

/** The street fabrics and the brighter inks of the comics. */
const costume: Swatch[] = [
    swatch("crimson", "Crimson", ["#3d0a1c", "#a0162c", "#dc2438", "#ff7a70"]),
    swatch("cobalt", "Cobalt", ["#0f1a56", "#2344b0", "#3468ee", "#86b0ff"]),
    swatch("gold", "Gold", ["#5a3410", "#c8861c", "#f7c438", "#fff0a0"]),
    swatch("emerald", "Emerald", ["#0c3a2c", "#148a52", "#24c46c", "#98f4b0"]),
    swatch("turquoise", "Turquoise", ["#0c3f4c", "#148c94", "#28c8c0", "#a0f6e4"]),
    swatch("violet", "Violet", ["#26104e", "#5a24a8", "#8a44e4", "#cca0ff"]),
    swatch("hot-pink", "Hot pink", ["#5a0f3c", "#c82478", "#fc4ca4", "#ffb0d8"]),
    ...palettes.fabric,
];

const base = materials(
    {
        skin: { slot: "body", label: "Skin", default: "honey" },
        hair: { slot: "hair", label: "Hair color", default: "black" },
        hairAccent: { slot: "hair", label: "Hair streaks", default: "neon-cyan" },
        iris: { slot: "eyes", label: "Eye color", default: "blue" },
        lash: { slot: "lashes", label: "Lash color", default: "black" },
        top: { slot: "suit", label: "Suit color", palette: "costume", default: "white" },
        topAccent: { slot: "suit", label: "Second color", palette: "costume", default: "orange" },
        bottom: { slot: "belt", label: "Trunks color", palette: "costume", default: "gold" },
        bottomAccent: { slot: "belt", label: "Belt color", palette: "costume", default: "gold" },
        accessory: { slot: "gloves", label: "Glove color", palette: "costume", default: "orange" },
        shoes: { slot: "boots", label: "Boot color", palette: "costume", default: "orange" },
        sole: { slot: "boots", label: "Boot trim", palette: "costume", default: "gold" },
        frames: { slot: "mask", label: "Mask color", palette: "costume", default: "crimson" },
        lens: { slot: "mask", label: "Lens color", default: "cyan" },
        glow: { slot: "weapon", label: "Energy color", default: "amber" },
    },
    { costume },
);

const shift = (points: CharacterStyle["skeleton"]["points"]) =>
    points.map((point) =>
        point.parent ? point : { ...point, at: [point.at[0] + CAPE, point.at[1]] as Point },
    );

const FLUTTER = [0, -0.5, -1, -1, -0.5, 0];

/** Hands on the hips, chest out, and a breeze for the cape. */
const heroic = (animation: Animation): Animation =>
    animation.id !== "idle"
        ? animation
        : {
              ...animation,
              frames: animation.frames.map((frame, index) => ({
                  ...frame,
                  sway: FLUTTER[index],
                  move: { ...frame.move, handNear: [-2, -3], handFar: [1, -2] },
              })),
          };

const fly: Animation = {
    id: "fly",
    label: "Fly",
    loop: true,
    armed: "never",
    frames: [0, 1, 1, 0].map((bob, index) => ({
        ms: 120,
        phase: "fly",
        lift: 12 + bob,
        sway: [-3, -2, -3, -2.5][index],
        move: {
            pelvis: [-1, -1],
            chest: [2, 0],
            head: [1, 0],
            handNear: [-2, -3],
            handFar: [8, -15],
            footNear: [-6, -4 - bob],
            footFar: [-6, -2 + bob],
        },
        variants: { footNear: "toe", footFar: "toe" },
    })),
};

const jump = streetAnimations.findIndex(({ id }) => id === "jump") + 1;
const animations = [...streetAnimations.slice(0, jump), fly, ...streetAnimations.slice(jump)].map(
    heroic,
);

/** `street` in costume: the same person, animations and hair, with suits, masks, capes and powers. */
export const superStyle: CharacterStyle = {
    id: "super",
    label: "Super",
    frame: { width: 32 + CAPE + 5, height: 48, anchor: [16 + CAPE, 47] },
    layers: [
        "cape",
        ...streetLayers.flatMap((layer) =>
            layer === "top"
                ? ["top", "emblem", "belt", "collar"]
                : layer === "accessory"
                  ? ["accessory", "beam"]
                  : [layer],
        ),
    ],
    skeleton: { ...skeleton, points: shift(skeleton.points) },
    ...base,
    channels: [
        ...base.channels,
        { id: "cape", label: "Cape color", palette: "costume", default: "orange", slot: "cape" },
        {
            id: "emblem",
            label: "Emblem color",
            palette: "costume",
            default: "gold",
            slot: "emblem",
        },
    ],
    legend: {
        ...base.legend,
        "<": { channel: "cape", shade: 0 },
        "{": { channel: "cape", shade: 1 },
        "}": { channel: "cape", shade: 2 },
        ">": { channel: "cape", shade: 3 },
        v: { channel: "emblem", shade: 1 },
        V: { channel: "emblem", shade: 2 },
        K: { channel: "emblem", shade: 3 },
    },
    body,
    slots: [
        { id: "body", label: "Skin", parts: bodies, default: "standard", thumbnail: HEAD },
        { id: "hair", label: "Hair", parts: hairstyles, default: "side-part", thumbnail: HEAD },
        { id: "eyes", label: "Eyes", parts: eyeShapes, default: "round", thumbnail: EYES },
        {
            id: "lashes",
            label: "Eyelashes",
            parts: lashStyles,
            default: "natural",
            thumbnail: EYES,
        },
        { id: "mask", label: "Mask", parts: masks, default: "none", thumbnail: { ...HEAD, y: 0 } },
        {
            id: "suit",
            label: "Suit",
            parts: suits,
            default: "panel",
            thumbnail: { x: 9, y: 17, size: 31 },
        },
        {
            id: "emblem",
            label: "Emblem",
            parts: emblems,
            default: "sun",
            thumbnail: { x: 7 + CAPE, y: 19, size: 16 },
        },
        {
            id: "belt",
            label: "Belt",
            parts: belts,
            default: "belt",
            thumbnail: { x: 5 + CAPE, y: 26, size: 20 },
        },
        {
            id: "gloves",
            label: "Gloves",
            parts: gloveStyles,
            default: "trimmed",
            thumbnail: { x: 4 + CAPE, y: 18, size: 22 },
        },
        {
            id: "boots",
            label: "Boots",
            parts: boots,
            default: "cuffed",
            thumbnail: { x: 7 + CAPE, y: 30, size: 18 },
        },
        { id: "cape", label: "Cape", parts: capes, default: "long", thumbnail: FULL },
        {
            id: "weapon",
            label: "Power",
            parts: powers,
            default: "eye-beams",
            armedOnly: true,
            thumbnail: FULL,
        },
    ],
    defaultStance: "guard",
    stances,
    animations,
    outfits,
};

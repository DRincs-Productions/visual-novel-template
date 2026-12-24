import { type CharacterStyle, RegisteredCharacterStyles } from "@/lib/pixel-character";
import { accessories } from "./accessories";
import { animations } from "./animations";
import { bodies, body } from "./body";
import { bottoms } from "./bottoms";
import { eyeShapes, lashStyles } from "./eyes";
import { eyewearStyles } from "./eyewear";
import { hairstyles } from "./hair";
import { outfits } from "./outfits";
import { channels, legend, palettes } from "./palettes";
import { footwear } from "./shoes";
import { layers, skeleton, stances } from "./skeleton";
import { tops } from "./tops";
import { weapons } from "./weapons";

const HEAD = { x: 5, y: 2, size: 22 };

/** 32x48, slightly large head, dressed in the trends of 2026. */
export const streetStyle: CharacterStyle = {
    id: "street",
    label: "Street 32×48",
    frame: { width: 32, height: 48, anchor: [16, 47] },
    layers,
    skeleton,
    palettes,
    channels,
    legend,
    body,
    slots: [
        { id: "body", label: "Skin", parts: bodies, default: "standard", thumbnail: HEAD },
        { id: "hair", label: "Hair", parts: hairstyles, default: "wolf-cut", thumbnail: HEAD },
        {
            id: "eyes",
            label: "Eyes",
            parts: eyeShapes,
            default: "round",
            thumbnail: { x: 9, y: 8, size: 14 },
        },
        {
            id: "lashes",
            label: "Eyelashes",
            parts: lashStyles,
            default: "natural",
            thumbnail: { x: 9, y: 8, size: 14 },
        },
        {
            id: "top",
            label: "Top",
            parts: tops,
            default: "varsity",
            thumbnail: { x: 6, y: 18, size: 18 },
        },
        {
            id: "bottom",
            label: "Bottom",
            parts: bottoms,
            default: "baggy-jeans",
            thumbnail: { x: 6, y: 28, size: 20 },
        },
        {
            id: "shoes",
            label: "Shoes",
            parts: footwear,
            default: "chunky-sneakers",
            thumbnail: { x: 9, y: 34, size: 14 },
        },
        {
            id: "eyewear",
            label: "Eyewear",
            parts: eyewearStyles,
            default: "none",
            thumbnail: { x: 7, y: 5, size: 18 },
        },
        {
            id: "accessory",
            label: "Accessory",
            parts: accessories,
            default: "none",
            thumbnail: HEAD,
        },
        {
            id: "weapon",
            label: "Weapon",
            parts: weapons,
            default: "sword",
            armedOnly: true,
            thumbnail: { x: 0, y: 8, size: 32 },
        },
    ],
    defaultStance: "guard",
    stances,
    animations,
    outfits,
    replacedParts: {
        "eyes/lashes": { eyes: "round", lashes: "long" },
        "accessory/glasses": { accessory: "none", eyewear: "glasses" },
        "accessory/shades": { accessory: "none", eyewear: "shades" },
    },
};

RegisteredCharacterStyles.add(streetStyle);

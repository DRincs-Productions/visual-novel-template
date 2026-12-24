import type { Part, PixelGrid } from "@/lib/pixel-character";
import { onHead } from "./accessories";

/** Rows from the brows down. The eyes are in rows 2-4, columns 7-9 and 11-13. */
const eyewear = (id: string, label: string, grid: PixelGrid): Part => ({
    id,
    label,
    // Without a contact shadow, which would darken the eyes behind clear lenses.
    pieces: [{ ...onHead(grid, -8), contact: undefined }],
});

export const eyewearStyles: Part[] = [
    { id: "none", label: "None", pieces: [] },
    eyewear("glasses", "Round glasses", [
        "........[[..[[....",
        ".....))[..[[..[...",
        ".......[..[[..[...",
        ".......[..[[..[...",
        "........[[..[[....",
    ]),
    eyewear("shades", "Slim shades", [
        "..................",
        "...)))[[[[[[[[[...",
        ".......~/;.~/;....",
        "........~~..~~....",
    ]),
    eyewear("classic", "Classic sunglasses", [
        "..................",
        "...))[[[[[[[[[[...",
        "......[~/;[~/;[...",
        "......[~//[~//[...",
        ".......[[[.[[[....",
    ]),
    eyewear("aviators", "Aviators", [
        "..................",
        "...))[[[[[[[[[[...",
        "......[/;/[/;/[...",
        "......[///[///[...",
        ".......~//.~//....",
        "........~...~.....",
    ]),
    eyewear("round-tint", "Round tinted", [
        "..................",
        "...))).[[[.[[[....",
        "......[/;/[/;/[...",
        "......[~//[~//[...",
        ".......[[[.[[[....",
    ]),
    eyewear("oversized", "Oversized", [
        "......[[[[[[[[[...",
        "...)))/;//[/;//...",
        "......~///[~///...",
        "......~///[~///...",
        "......~~//[~~//...",
        ".......[[[.[[[....",
    ]),
    eyewear("heart-shades", "Heart shades", [
        "..................",
        ".....//.//.//.//..",
        "...))/;///[/;///..",
        ".....~////.~////..",
        ".....~~///.~~///..",
        "......~~/...~~/...",
        ".......~.....~....",
    ]),
    eyewear("sport-wrap", "Sport wraparound", [
        "..................",
        "...))[[[[[[[[[[[..",
        "....)~~//;;//;;/..",
        "......~~//~~~//...",
        ".......~~~.~~~....",
    ]),
    eyewear("visor", "Sci-fi visor", [
        "..................",
        "..([[[[[[[[[[[[[..",
        "..(~//;;;;;////;..",
        "..(~~//////////;..",
        "..([[[[[[[[[[[[...",
    ]),
];

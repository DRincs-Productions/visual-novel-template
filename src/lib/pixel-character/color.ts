import type { ColorRamp } from "./types";

type RGB = [number, number, number];

export function hexToRgb(hex: string): RGB {
    const value = Number.parseInt(hex.slice(1), 16);
    return [(value >> 16) & 255, (value >> 8) & 255, value & 255];
}

function mix(from: RGB, to: RGB, amount: number): string {
    const channel = (i: number) => Math.round(from[i] + (to[i] - from[i]) * amount);
    return `#${[0, 1, 2].map((i) => channel(i).toString(16).padStart(2, "0")).join("")}`;
}

/** Shadows lean to a cold violet and lights to a warm white, as usual in pixel art. */
const SHADOW_TINT: RGB = [26, 16, 48];
const LIGHT_TINT: RGB = [255, 246, 224];

/** Builds a ramp from its base color. */
export function ramp(base: string): ColorRamp {
    const rgb = hexToRgb(base);
    return [
        mix(rgb, SHADOW_TINT, 0.72),
        mix(rgb, SHADOW_TINT, 0.33),
        base,
        mix(rgb, LIGHT_TINT, 0.3),
    ];
}

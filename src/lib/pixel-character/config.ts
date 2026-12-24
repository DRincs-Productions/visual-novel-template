import { getSelectedParts } from "./render";
import type { CharacterConfig, CharacterStyle, ColorChannel, Outfit, Piece } from "./types";

type SelectableChannel = Extract<ColorChannel, { palette: string }>;

export function createDefaultConfig(style: CharacterStyle): CharacterConfig {
    return normalizeConfig(style, { parts: {}, colors: {} });
}

/** Replaces missing or unknown choices, so that old saves survive changes in the style. */
export function normalizeConfig(
    style: CharacterStyle,
    { parts: savedParts, colors }: Pick<CharacterConfig, "parts" | "colors">,
): CharacterConfig {
    const parts = { ...savedParts };
    for (const [slot, part] of Object.entries(savedParts)) {
        Object.assign(parts, style.replacedParts?.[`${slot}/${part}`]);
    }
    return {
        version: 1,
        style: style.id,
        parts: Object.fromEntries(
            style.slots.map((slot) => [
                slot.id,
                slot.parts.some(({ id }) => id === parts[slot.id]) ? parts[slot.id] : slot.default,
            ]),
        ),
        colors: Object.fromEntries(
            getSelectableChannels(style).map((channel) => [
                channel.id,
                style.palettes[channel.palette].some(({ id }) => id === colors[channel.id])
                    ? colors[channel.id]
                    : channel.default,
            ]),
        ),
    };
}

export function getSelectableChannels(style: CharacterStyle): SelectableChannel[] {
    return style.channels.filter((channel) => "palette" in channel);
}

/** Channels of a slot that the selected part really uses. */
export function getSlotChannels(
    style: CharacterStyle,
    config: CharacterConfig,
    slotId: string,
): SelectableChannel[] {
    const usesChannel = (piece: Piece, channel: string) => {
        if (piece.kind === "limb") return piece.channel === channel;
        return piece.grid.some((row) =>
            [...row].some((char) => style.legend[char]?.channel === channel),
        );
    };
    const pieces = [
        ...style.body,
        ...getSelectedParts(style, config, true).flatMap((part) => part.pieces),
    ];
    return getSelectableChannels(style).filter(
        ({ id, slot }) => slot === slotId && pieces.some((piece) => usesChannel(piece, id)),
    );
}

export function applyOutfit(config: CharacterConfig, outfit: Outfit): CharacterConfig {
    return {
        ...config,
        parts: { ...config.parts, ...outfit.parts },
        colors: { ...config.colors, ...outfit.colors },
    };
}

export function isOutfitSelected(config: CharacterConfig, outfit: Outfit): boolean {
    return (
        Object.entries(outfit.parts).every(([slot, part]) => config.parts[slot] === part) &&
        Object.entries(outfit.colors).every(([channel, color]) => config.colors[channel] === color)
    );
}

function pick<T>(items: readonly T[]): T {
    return items[Math.floor(Math.random() * items.length)];
}

/** A random character in a ready-made outfit, so that the clothes match each other. */
export function createRandomConfig(style: CharacterStyle): CharacterConfig {
    const config: CharacterConfig = {
        version: 1,
        style: style.id,
        parts: Object.fromEntries(style.slots.map(({ id, parts }) => [id, pick(parts).id])),
        colors: Object.fromEntries(
            getSelectableChannels(style).map(({ id, palette }) => [
                id,
                pick(style.palettes[palette]).id,
            ]),
        ),
    };
    return style.outfits.length ? applyOutfit(config, pick(style.outfits)) : config;
}

import { ScrollArea } from "@/components/ui/scroll-area";
import {
    applyOutfit,
    type CharacterConfig,
    type CharacterStyle,
    getSlotChannels,
    isOutfitSelected,
} from "@/lib/pixel-character";
import { cn } from "@/lib/utils";
import { getThumbnail } from "@/lib/utils/pixel-character-utility";
import { useMemo } from "react";
import { useTranslation } from "react-i18next";

export interface OptionsProps {
    style: CharacterStyle;
    config: CharacterConfig;
    onChange: (config: CharacterConfig) => void;
}

/**
 * Text of a style. The style data carries the English text, so that a new style works right away.
 * A key such as `character_hair_bob` in the locales translates it.
 */
export function useStyleText() {
    const { t } = useTranslation(["ui"]);
    return (kind: string, { id, label }: { id: string; label: string }) =>
        t(`character_${kind}_${id}`, { defaultValue: label });
}

/** Parts and colors of one slot. */
export function SlotOptions({
    slotId,
    style,
    config,
    onChange,
}: OptionsProps & { slotId: string }) {
    const getText = useStyleText();
    const slot = style.slots.find(({ id }) => id === slotId);
    const thumbnails = useMemo(
        () =>
            slot?.parts.map((part) =>
                getThumbnail(
                    style,
                    { ...config, parts: { ...config.parts, [slot.id]: part.id } },
                    slot.thumbnail,
                    slot.armedOnly,
                ),
            ),
        [slot, style, config],
    );
    if (!slot) return null;

    return (
        <OptionsScroll>
            {getSlotChannels(style, config, slotId).map((channel) => (
                <fieldset key={channel.id}>
                    <legend className="mb-2 text-sm font-medium">
                        {getText("channel", channel)}
                    </legend>
                    <div className="flex flex-wrap gap-1.5">
                        {style.palettes[channel.palette].map((swatch) => (
                            <button
                                key={swatch.id}
                                type="button"
                                aria-label={getText(`color_${channel.palette}`, swatch)}
                                title={getText(`color_${channel.palette}`, swatch)}
                                aria-pressed={config.colors[channel.id] === swatch.id}
                                onClick={() =>
                                    onChange({
                                        ...config,
                                        colors: { ...config.colors, [channel.id]: swatch.id },
                                    })
                                }
                                className="size-8 rounded-md border border-foreground/20 outline-none transition-transform duration-150 ease-out active:scale-95 focus-visible:ring-3 focus-visible:ring-ring aria-pressed:ring-2 aria-pressed:ring-foreground aria-pressed:ring-offset-2 aria-pressed:ring-offset-card"
                                style={{
                                    background: `linear-gradient(${swatch.ramp[2]} 65%, ${swatch.ramp[1]} 65%)`,
                                }}
                            />
                        ))}
                    </div>
                </fieldset>
            ))}
            {slot.parts.length > 1 && (
                <TileGrid>
                    {slot.parts.map((part, index) => (
                        <Tile
                            key={part.id}
                            label={getText(slot.id, part)}
                            image={thumbnails?.[index]}
                            selected={config.parts[slot.id] === part.id}
                            onClick={() =>
                                onChange({
                                    ...config,
                                    parts: { ...config.parts, [slot.id]: part.id },
                                })
                            }
                        />
                    ))}
                </TileGrid>
            )}
        </OptionsScroll>
    );
}

/** Complete looks: they change the clothes and keep the person. */
export function OutfitOptions({ style, config, onChange }: OptionsProps) {
    const getText = useStyleText();
    const thumbnails = useMemo(
        () =>
            style.outfits.map((outfit) =>
                getThumbnail(style, applyOutfit(config, outfit), getFullBody(style)),
            ),
        [style, config],
    );
    return (
        <OptionsScroll>
            <TileGrid>
                {style.outfits.map((outfit, index) => (
                    <Tile
                        key={outfit.id}
                        label={getText("outfit", outfit)}
                        image={thumbnails[index]}
                        selected={isOutfitSelected(config, outfit)}
                        onClick={() => onChange(applyOutfit(config, outfit))}
                    />
                ))}
            </TileGrid>
        </OptionsScroll>
    );
}

/** The smallest centered square that contains the whole frame. */
export function getFullBody({ frame: { width, height } }: CharacterStyle) {
    const size = Math.max(width, height);
    return { x: (width - size) / 2, y: height - size, size };
}

export function OptionsScroll({ children }: { children: React.ReactNode }) {
    return (
        <ScrollArea className="min-h-0 flex-1">
            <div className="flex flex-col gap-5 p-3 pr-4">{children}</div>
        </ScrollArea>
    );
}

function TileGrid({ children }: { children: React.ReactNode }) {
    return (
        <div className="grid grid-cols-[repeat(auto-fill,minmax(5.5rem,1fr))] gap-2">
            {children}
        </div>
    );
}

export function PixelImage({ src, className }: { src?: string; className?: string }) {
    return (
        <img
            src={src}
            alt=""
            draggable={false}
            className={cn("aspect-square w-full [image-rendering:pixelated]", className)}
        />
    );
}

function Tile({
    label,
    image,
    selected,
    onClick,
}: {
    label: string;
    image?: string;
    selected: boolean;
    onClick: () => void;
}) {
    return (
        <button
            type="button"
            aria-pressed={selected}
            onClick={onClick}
            className="flex flex-col overflow-hidden rounded-lg border bg-muted text-xs outline-none transition-transform duration-150 ease-out active:scale-[0.97] focus-visible:ring-3 focus-visible:ring-ring aria-pressed:border-foreground aria-pressed:ring-1 aria-pressed:ring-foreground"
        >
            <PixelImage src={image} className="bg-[#7f88b5]" />
            <span className="flex w-full flex-1 items-center justify-center px-1 py-1.5 text-center leading-tight">
                {label}
            </span>
        </button>
    );
}

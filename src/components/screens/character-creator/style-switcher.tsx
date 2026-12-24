import { getFullBody, useStyleText } from "@/components/screens/character-creator/options-panel";
import { type CharacterStyle, createDefaultConfig } from "@/lib/pixel-character";
import { getThumbnail } from "@/lib/utils/pixel-character-utility";
import { useMemo } from "react";
import { useTranslation } from "react-i18next";

interface StyleSwitcherProps {
    styles: CharacterStyle[];
    current: CharacterStyle;
    onChange: (style: CharacterStyle) => void;
}

/** One button per art style, with its default character. */
export function StyleSwitcher({ styles, current, onChange }: StyleSwitcherProps) {
    const { t } = useTranslation(["ui"]);
    const getText = useStyleText();
    const thumbnails = useMemo(
        () =>
            styles.map((style) =>
                getThumbnail(style, createDefaultConfig(style), getFullBody(style)),
            ),
        [styles],
    );

    return (
        <fieldset
            aria-label={t("character_creator_style")}
            className="grid min-w-0 shrink-0 grid-cols-4 gap-1 overflow-x-auto rounded-lg bg-muted p-1 sm:flex"
        >
            {styles.map((style, index) => (
                <button
                    key={style.id}
                    type="button"
                    aria-pressed={style === current}
                    title={`${getText("style", style)} ${style.frame.width}×${style.frame.height}`}
                    onClick={() => onChange(style)}
                    className="flex min-w-12 flex-1 flex-col items-center gap-0.5 rounded-md px-0.5 py-1 text-xs outline-none transition-[background-color,transform] duration-150 ease-out active:scale-95 focus-visible:ring-3 focus-visible:ring-ring aria-pressed:bg-primary aria-pressed:text-primary-foreground"
                >
                    <img
                        src={thumbnails[index]}
                        alt=""
                        className="hidden size-10 [image-rendering:pixelated] sm:block"
                    />
                    {getText("style", style)}
                </button>
            ))}
        </fieldset>
    );
}

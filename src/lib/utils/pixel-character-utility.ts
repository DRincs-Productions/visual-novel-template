import {
    buildAtlas,
    type CharacterConfig,
    type CharacterStyle,
    type PixelImage,
    RegisteredCharacterStyles,
    renderFrame,
} from "@/lib/pixel-character";
import { gameDB, INDEXED_DB_PIXEL_CHARACTER_TABLE } from "@/lib/utils/db-utility";
import type PixelCharacter from "@/models/PixelCharacter";

/** Characters saved by the character creator, stored in IndexedDB. */
export namespace pixelCharacters {
    export async function save(character: Omit<PixelCharacter, "date">): Promise<PixelCharacter> {
        return await gameDB.putRow(INDEXED_DB_PIXEL_CHARACTER_TABLE, {
            ...character,
            date: new Date(),
        });
    }

    export async function get(id: string): Promise<PixelCharacter | null> {
        return (await gameDB.getRow<PixelCharacter>(INDEXED_DB_PIXEL_CHARACTER_TABLE, id)) ?? null;
    }

    /** From the most recent to the oldest. */
    export async function getAll(): Promise<PixelCharacter[]> {
        return await gameDB.getList<PixelCharacter>(INDEXED_DB_PIXEL_CHARACTER_TABLE, {
            order: { field: "date", direction: "prev" },
        });
    }

    export async function remove(id: string): Promise<void> {
        await gameDB.deleteRow(INDEXED_DB_PIXEL_CHARACTER_TABLE, id);
    }
}

export function getCharacterStyle(config: CharacterConfig): CharacterStyle {
    const style = RegisteredCharacterStyles.get(config.style);
    if (!style) throw new Error(`Character style "${config.style}" is not registered`);
    return style;
}

export function imageToCanvas({ width, height, data }: PixelImage): HTMLCanvasElement {
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    canvas.getContext("2d")?.putImageData(new ImageData(data, width, height), 0, 0);
    return canvas;
}

/** The character standing still, cropped to a square. */
export function getThumbnail(
    style: CharacterStyle,
    config: CharacterConfig,
    { x, y, size }: { x: number; y: number; size: number },
    armed = false,
): string {
    const animation =
        (armed && style.animations.find((option) => option.armed === "always")) ||
        style.animations[0];
    const canvas = document.createElement("canvas");
    canvas.width = size;
    canvas.height = size;
    canvas
        .getContext("2d")
        ?.drawImage(imageToCanvas(renderFrame(style, config, animation, 0)), -x, -y);
    return canvas.toDataURL();
}

function download(blob: Blob, fileName: string) {
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = fileName;
    link.click();
    // Revoking right away can cancel the download in some browsers.
    setTimeout(() => URL.revokeObjectURL(url), 10_000);
}

export function toFileName(name: string): string {
    return (
        name
            .trim()
            .toLowerCase()
            .replace(/[^\p{L}\p{N}]+/gu, "-")
            .replace(/^-|-$/g, "") || "character"
    );
}

/** Downloads `<name>.png` and `<name>.json`. */
export async function downloadSpriteSheet(config: CharacterConfig, name: string) {
    const { image, atlas } = buildAtlas(getCharacterStyle(config), config, `${name}.png`);
    const png = await new Promise<Blob | null>((resolve) => {
        imageToCanvas(image).toBlob(resolve, "image/png");
    });
    if (!png) throw new Error("The browser could not create the PNG");
    download(png, `${name}.png`);
    download(
        new Blob([JSON.stringify(atlas, null, 2)], { type: "application/json" }),
        `${name}.json`,
    );
}

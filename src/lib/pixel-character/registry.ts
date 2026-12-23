import type { CharacterStyle } from "./types";
import { validateStyle } from "./validate";

/** The styles offered by the character creator, in the order they are added. */
export namespace RegisteredCharacterStyles {
    const styles = new Map<string, CharacterStyle>();

    /** Adds a style, or replaces the one with the same id. Throws if its data has mistakes. */
    export function add(style: CharacterStyle) {
        const errors = validateStyle(style);
        if (errors.length) {
            throw new Error(`Character style "${style.id}" is not valid:\n${errors.join("\n")}`);
        }
        styles.set(style.id, style);
    }

    export function get(id: string): CharacterStyle | undefined {
        return styles.get(id);
    }

    export function values(): CharacterStyle[] {
        return [...styles.values()];
    }
}

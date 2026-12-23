import type { CharacterConfig } from "@/lib/pixel-character";

/** A character made in the character creator and saved in the game. */
export default interface PixelCharacter {
    id: string;
    name: string;
    date: Date;
    config: CharacterConfig;
}

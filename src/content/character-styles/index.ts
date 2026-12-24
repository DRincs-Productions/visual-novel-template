import { RegisteredCharacterStyles } from "@/lib/pixel-character";
import { blobStyle } from "./blob";
import { chibiStyle } from "./sketches/chibi";
import { heroicStyle } from "./sketches/heroic";
import { retroStyle } from "./sketches/retro";
import { shadowStyle } from "./sketches/shadow";
import { tinyStyle } from "./sketches/tiny";
import { streetStyle } from "./street";
import { superStyle } from "./super";

/** In the order of the style switcher. The first one is the default. */
const styles = [
    streetStyle,
    superStyle,
    tinyStyle,
    blobStyle,
    chibiStyle,
    heroicStyle,
    shadowStyle,
    retroStyle,
];

for (const style of styles) RegisteredCharacterStyles.add(style);

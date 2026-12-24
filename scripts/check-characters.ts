/** Checks how the styles of the character creator move. Run it with `bun run check:characters`. */
import "@/content/character-styles";
import { checkMotion, getGroundSpeed, RegisteredCharacterStyles } from "@/lib/pixel-character";

let failed = false;
for (const style of RegisteredCharacterStyles.values()) {
    const problems = checkMotion(style);
    const speeds = style.animations
        .map((animation) => ({ id: animation.id, speed: getGroundSpeed(style, animation) }))
        .filter(({ speed }) => speed)
        .map(({ id, speed }) => `${id} ${Math.round(speed)} px/s`);
    console.log(`${problems.length ? "✗" : "✓"} ${style.id}: ${speeds.join(", ")}`);
    for (const problem of problems) console.log(`    ${problem}`);
    failed ||= problems.length > 0;
}
if (failed) process.exitCode = 1;

import { solvePose } from "./render";
import type { Animation, CharacterStyle, Frame } from "./types";

/** How far, in pixels, a planted foot may be from where the ground takes it. */
const SLIDE = 1;
/** How much longer than its bones a leg may be before the foot comes off. */
const STRETCH = 1.5;

/** Pixels each planted foot moves back between a frame and the next. Empty in the air. */
function getPlantedSteps(style: CharacterStyle, frames: readonly Frame[]): number[][] {
    const { feet = [], points } = style.skeleton;
    const poses = frames.map((frame) => solvePose(style, frame).points);
    const isPlanted = (foot: string, index: number) => {
        const ground = points.find(({ id }) => id === foot)?.at[1] ?? 0;
        return poses[index][foot][1] >= ground;
    };
    return frames.map((_, index) => {
        const next = (index + 1) % frames.length;
        return feet
            .filter((foot) => isPlanted(foot, index) && isPlanted(foot, next))
            .map((foot) => poses[index][foot][0] - poses[next][foot][0]);
    });
}

/**
 * Speed of the ground under the feet, in pixels of the art per second. `0` if the feet stay in
 * place. A character that moves at another speed looks like it slides on ice: change the speed of
 * the playback by `speed / getGroundSpeed(style, animation)`.
 */
export function getGroundSpeed(style: CharacterStyle, { loop, frames }: Animation): number {
    if (!loop) return 0;
    let distance = 0;
    let time = 0;
    getPlantedSteps(style, frames).forEach((steps, index) => {
        if (!steps.length) return;
        distance += steps.reduce((total, step) => total + step, 0) / steps.length;
        time += frames[index].ms;
    });
    // Breathing or shifting the weight is not walking.
    return distance >= 2 ? (distance / time) * 1000 : 0;
}

/** Mistakes that are hard to see in single frames but not in motion. */
export function checkMotion(style: CharacterStyle): string[] {
    const { chains, feet = [] } = style.skeleton;
    const problems: string[] = [];
    for (const animation of style.animations) {
        const { id, frames } = animation;
        const speed = getGroundSpeed(style, animation);
        if (speed) {
            getPlantedSteps(style, frames).forEach((steps, index) => {
                const ground = (speed * frames[index].ms) / 1000;
                for (const step of steps) {
                    if (Math.abs(step - ground) <= SLIDE) continue;
                    problems.push(
                        `${id} ${index}: a foot slides, it moves ${step} pixels and the ground ${ground.toFixed(1)}`,
                    );
                }
            });
        }
        frames.forEach((frame, index) => {
            const { points } = solvePose(style, frame);
            for (const { id: chain, root, end, lengths } of chains) {
                if (!feet.includes(end)) continue;
                const [[x1, y1], [x2, y2]] = [points[root], points[end]];
                const extra = Math.hypot(x2 - x1, y2 - y1) - lengths[0] - lengths[1];
                if (extra > STRETCH) {
                    problems.push(`${id} ${index}: ${chain} is ${extra.toFixed(1)} pixels short`);
                }
            }
        });
    }
    return problems;
}

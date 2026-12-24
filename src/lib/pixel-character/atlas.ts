import { normalizeConfig } from "./config";
import { getGroundSpeed } from "./motion";
import { getFrameSize, type PixelImage, renderFrame } from "./render";
import type { Animation, CharacterConfig, CharacterStyle } from "./types";

/** An animation as it is exported: `both` animations become two clips. */
export interface AnimationClip {
    /** `walk` or `walk_armed`. */
    name: string;
    animation: Animation;
    armed: boolean;
}

export function getClipName(animation: Animation, armed: boolean): string {
    return armed && animation.armed === "both" ? `${animation.id}_armed` : animation.id;
}

export function getClips(style: CharacterStyle): AnimationClip[] {
    const clips = style.animations.map((animation) => ({
        name: animation.id,
        animation,
        armed: animation.armed === "always",
    }));
    const armedClips = style.animations
        .filter(({ armed }) => armed === "both")
        .map((animation) => ({ name: getClipName(animation, true), animation, armed: true }));
    return [...clips, ...armedClips];
}

interface AtlasFrame {
    frame: { x: number; y: number; w: number; h: number };
    rotated: false;
    trimmed: false;
    spriteSourceSize: { x: number; y: number; w: number; h: number };
    sourceSize: { w: number; h: number };
    anchor: { x: number; y: number };
    duration: number;
    phase?: string;
}

/**
 * TexturePacker "JSON hash" with the Aseprite additions (`duration`, `frameTags`). PixiJS reads
 * `animations`, Phaser reads it as an atlas.
 */
export interface CharacterAtlas {
    frames: Record<string, AtlasFrame>;
    animations: Record<string, string[]>;
    meta: {
        app: string;
        image: string;
        format: "RGBA8888";
        size: { w: number; h: number };
        scale: "1";
        frameTags: {
            name: string;
            from: number;
            to: number;
            direction: "forward";
            loop: boolean;
            loopFrom: number;
            /** Pixels per second at which the feet do not slide, `0` if they stay in place. */
            groundSpeed: number;
        }[];
        /** The choices that produced the sheet. */
        character: CharacterConfig;
    };
}

/** Draws every animation in one image, a clip per row. */
export function buildAtlas(
    style: CharacterStyle,
    config: CharacterConfig,
    imageName: string,
): { image: PixelImage; atlas: CharacterAtlas } {
    const clips = getClips(style);
    const h = style.frame.height;
    const width = Math.max(
        ...clips.map(
            ({ animation }) => getFrameSize(style, animation).width * animation.frames.length,
        ),
    );
    const height = h * clips.length;
    const image: PixelImage = {
        width,
        height,
        data: new Uint8ClampedArray(width * height * 4),
    };
    const atlas: CharacterAtlas = {
        frames: {},
        animations: {},
        meta: {
            app: "pixel-character-creator",
            image: imageName,
            format: "RGBA8888",
            size: { w: width, h: height },
            scale: "1",
            frameTags: [],
            character: normalizeConfig(style, config),
        },
    };

    let frameCount = 0;
    clips.forEach(({ name, animation, armed }, row) => {
        const { width: w, anchor } = getFrameSize(style, animation);
        atlas.meta.frameTags.push({
            name,
            from: frameCount,
            to: frameCount + animation.frames.length - 1,
            direction: "forward",
            loop: animation.loop,
            loopFrom: animation.loopFrom ?? 0,
            groundSpeed: Math.round(getGroundSpeed(style, animation)),
        });
        atlas.animations[name] = animation.frames.map(({ ms, phase }, column) => {
            const frame = renderFrame(style, config, animation, column, armed);
            for (let y = 0; y < h; y++) {
                const line = frame.data.subarray(y * w * 4, (y + 1) * w * 4);
                image.data.set(line, ((row * h + y) * width + column * w) * 4);
            }
            const frameName = `${name}_${column}`;
            atlas.frames[frameName] = {
                frame: { x: column * w, y: row * h, w, h },
                rotated: false,
                trimmed: false,
                spriteSourceSize: { x: 0, y: 0, w, h },
                sourceSize: { w, h },
                anchor,
                duration: ms,
                ...(phase && { phase }),
            };
            return frameName;
        });
        frameCount += animation.frames.length;
    });
    return { image, atlas };
}

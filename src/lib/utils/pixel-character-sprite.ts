import {
    buildAtlas,
    type CharacterConfig,
    type CharacterStyle,
    getClipName,
    normalizeConfig,
} from "@/lib/pixel-character";
import { getCharacterStyle, imageToCanvas } from "@/lib/utils/pixel-character-utility";
import { AnimatedSprite, type FrameObject, Rectangle, Texture } from "pixi.js";

export interface CharacterState {
    /** Animation id, such as `run`. */
    animation: string;
    /** Weapon in hand, in the animations that allow it. */
    armed?: boolean;
    /** Shows only the frame of this phase, such as `apex`. */
    phase?: string;
}

/**
 * A character of the character creator, ready for a PixiJS scene.
 *
 * ```ts
 * const saved = await pixelCharacters.get(id);
 * const player = new PixelCharacterSprite(saved.config);
 * player.setState({ animation: "run", armed: true });
 * ```
 */
export class PixelCharacterSprite extends AnimatedSprite {
    private characterStyle: CharacterStyle;
    private sheet: Texture;
    private clips: Record<string, FrameObject[]>;
    private state: CharacterState;

    constructor(config: CharacterConfig) {
        super([Texture.EMPTY]);
        this.characterStyle = getCharacterStyle(config);
        this.state = { animation: this.characterStyle.animations[0].id };
        ({ sheet: this.sheet, clips: this.clips } = this.createClips(config));
        this.applyState();
    }

    /** Changes the look and keeps the current animation. */
    setConfig(config: CharacterConfig) {
        const oldSheet = this.sheet;
        const oldClips = this.clips;
        const frame = this.currentFrame;
        this.characterStyle = getCharacterStyle(config);
        ({ sheet: this.sheet, clips: this.clips } = this.createClips(config));
        this.applyState();
        if (!this.state.phase && frame < this.totalFrames) this.gotoAndPlay(frame);
        destroySheet(oldSheet, oldClips);
    }

    /** Starts an animation. Does nothing if it is already the current one. */
    setState(state: CharacterState) {
        const { animation, armed = false, phase } = this.state;
        if (
            state.animation === animation &&
            (state.armed ?? false) === armed &&
            state.phase === phase
        ) {
            return;
        }
        this.state = state;
        this.applyState();
    }

    override destroy(options?: Parameters<AnimatedSprite["destroy"]>[0]) {
        super.destroy(options);
        destroySheet(this.sheet, this.clips);
    }

    private applyState() {
        const { animation: id, armed = false, phase } = this.state;
        const animation =
            this.characterStyle.animations.find((option) => option.id === id) ??
            this.characterStyle.animations[0];
        const frames = this.clips[getClipName(animation, armed)];
        const [anchorX, anchorY] = this.characterStyle.frame.anchor;

        this.onComplete = undefined;
        this.loop = animation.loop;
        this.textures = frames;
        this.anchor.set(
            anchorX / this.characterStyle.frame.width,
            anchorY / this.characterStyle.frame.height,
        );
        if (phase) {
            const index = animation.frames.findIndex((frame) => frame.phase === phase);
            this.gotoAndStop(Math.max(0, index));
            return;
        }
        const { loopFrom = 0 } = animation;
        if (animation.loop && loopFrom > 0) {
            this.loop = false;
            this.onComplete = () => {
                this.onComplete = undefined;
                this.loop = true;
                this.textures = frames.slice(loopFrom);
                this.play();
            };
        }
        this.gotoAndPlay(0);
    }

    private createClips(config: CharacterConfig) {
        const { image, atlas } = buildAtlas(
            this.characterStyle,
            normalizeConfig(this.characterStyle, config),
            "",
        );
        const sheet = Texture.from({ resource: imageToCanvas(image), scaleMode: "nearest" }, true);
        const clips = Object.fromEntries(
            Object.entries(atlas.animations).map(([name, frameNames]) => [
                name,
                frameNames.map((frameName): FrameObject => {
                    const { frame, duration } = atlas.frames[frameName];
                    return {
                        texture: new Texture({
                            source: sheet.source,
                            frame: new Rectangle(frame.x, frame.y, frame.w, frame.h),
                        }),
                        time: duration,
                    };
                }),
            ]),
        );
        return { sheet, clips };
    }
}

function destroySheet(sheet: Texture, clips: Record<string, FrameObject[]>) {
    for (const { texture } of Object.values(clips).flat()) texture.destroy();
    sheet.destroy(true);
}

import { type CharacterConfig, getGroundSpeed, getTravel } from "@/lib/pixel-character";
import { getCharacterStyle } from "@/lib/utils/pixel-character-utility";
import { type CharacterState, PixelCharacterSprite } from "@/lib/utils/pixel-character-sprite";
import { Container, Graphics, type Ticker } from "pixi.js";

/** Size of the Pixi'VN canvas, see `main.tsx`. */
const STAGE = { width: 1920, height: 1080 };
const COLORS = {
    wall: "#8993c0",
    tile: "#929cc9",
    floor: "#454a6b",
    floorEdge: "#c9d0f0",
};
const TILE = 80;

/** Heights in pixels of the character on the stage. */
const PREVIEW_HEIGHT = 720;
const PLAY_HEIGHT = 240;
const PREVIEW = { x: 560, floor: 900 };
/** Pause before an animation that does not loop starts again. */
const REPLAY_DELAY = 600;

/** The right part of the stage is behind the options panel. */
const LEVEL = { left: 60, right: 1160, floor: 900 };
const PLATFORMS = [
    { x: 160, y: 690, width: 280 },
    { x: 560, y: 520, width: 280 },
    { x: 880, y: 700, width: 240 },
];
/** Pixels per second. */
const SPEED = { walk: 190, run: 430, jump: 1080, gravity: 2700, fly: 260 };
const MAX_STEP = 1 / 30;
/** Limits of the playback speed of the steps, so that no style looks frantic or sleepy. */
const PACE = { min: 0.6, max: 2 };
/** Seconds of the squash after a fall. */
const LANDING = 0.09;

const KEYS: Record<string, "left" | "right" | "duck" | "jump" | "run"> = {
    ArrowLeft: "left",
    KeyA: "left",
    ArrowRight: "right",
    KeyD: "right",
    ArrowDown: "duck",
    KeyS: "duck",
    ArrowUp: "jump",
    KeyW: "jump",
    Space: "jump",
    ShiftLeft: "run",
    ShiftRight: "run",
};
const ARMED_KEY = "KeyE";
const STRIKE_KEYS = ["KeyJ", "KeyF"];
const STRIKE = "strike";
/** Styles with this animation fly while the jump key is held. */
const FLY = "fly";
/** Highest position of the feet. */
const CEILING = 330;

/** The Pixi part of the character creator: a preview of the character and a small level to try it. */
export class CharacterStage extends Container {
    private readonly level = new Graphics();
    private readonly sprite: PixelCharacterSprite;
    private config: CharacterConfig;
    private preview: CharacterState;
    private playing = false;
    private replayIn: number | null = null;
    /** Seconds until the current strike of the playtest ends. */
    private strikeLeft = 0;
    /** Seconds until the squash of the current landing ends. */
    private landingLeft = 0;

    private readonly held = new Set<string>();
    private body = { x: 0, y: 0, speedY: 0, grounded: true };

    /** @param onToggleArmed Called when the player presses the weapon key during the playtest. */
    constructor(
        config: CharacterConfig,
        preview: CharacterState,
        private readonly onToggleArmed: () => void,
    ) {
        super();
        this.config = config;
        this.preview = preview;
        this.sprite = new PixelCharacterSprite(config);
        this.addChild(this.level, this.sprite);
        this.setPlaying(false);
        window.addEventListener("keydown", this.handleKeyDown);
        window.addEventListener("keyup", this.handleKeyUp);
        window.addEventListener("blur", this.releaseKeys);
    }

    override destroy(options?: Parameters<Container["destroy"]>[0]) {
        window.removeEventListener("keydown", this.handleKeyDown);
        window.removeEventListener("keyup", this.handleKeyUp);
        window.removeEventListener("blur", this.releaseKeys);
        super.destroy(options ?? { children: true });
    }

    setConfig(config: CharacterConfig) {
        if (config === this.config) return;
        this.config = config;
        this.sprite.setConfig(config);
        this.scaleSprite(Math.sign(this.sprite.scale.x));
    }

    setPreview(preview: CharacterState) {
        this.preview = preview;
        if (!this.playing) this.showPreview();
    }

    flip() {
        this.scaleSprite(-Math.sign(this.sprite.scale.x));
    }

    setPlaying(playing: boolean) {
        this.playing = playing;
        this.releaseKeys();
        this.strikeLeft = 0;
        this.landingLeft = 0;
        this.sprite.animationSpeed = 1;
        this.drawLevel();
        this.scaleSprite(1);
        if (playing) {
            this.body = { x: PREVIEW.x, y: LEVEL.floor, speedY: 0, grounded: true };
            this.sprite.setState({ animation: "idle" });
        } else {
            this.showPreview();
        }
    }

    readonly update = ({ deltaMS }: Ticker) => {
        if (this.playing) this.updatePlay(Math.min(deltaMS / 1000, MAX_STEP));
        else this.updatePreview(deltaMS);
    };

    private getScale() {
        const height = this.playing ? PLAY_HEIGHT : PREVIEW_HEIGHT;
        // A whole number keeps every pixel of the art the same size.
        return Math.max(1, Math.round(height / getCharacterStyle(this.config).frame.height));
    }

    private scaleSprite(direction: number) {
        const scale = this.getScale();
        this.sprite.scale.set(scale * direction, scale);
    }

    private showPreview() {
        this.replayIn = null;
        this.sprite.position.set(PREVIEW.x, PREVIEW.floor);
        this.sprite.setState(this.preview);
    }

    private updatePreview(deltaMS: number) {
        const animation = getCharacterStyle(this.config).animations.find(
            ({ id }) => id === this.preview.animation,
        );
        if (!animation) return;
        const { lift = 0 } = animation.frames[this.sprite.currentFrame] ?? {};
        this.sprite.y = PREVIEW.floor - lift * this.getScale();
        if (animation.loop || this.sprite.playing) return;
        this.replayIn = (this.replayIn ?? REPLAY_DELAY) - deltaMS;
        if (this.replayIn > 0) return;
        this.replayIn = null;
        this.sprite.gotoAndPlay(0);
    }

    private updatePlay(seconds: number) {
        const { held, body, sprite } = this;
        const armed = this.preview.armed;
        const direction = Number(held.has("right")) - Number(held.has("left"));
        const running = held.has("run");
        this.strikeLeft = Math.max(0, this.strikeLeft - seconds);
        const striking = this.strikeLeft > 0;
        const ducking = held.has("duck") && body.grounded && !striking;

        if (direction && !striking) this.scaleSprite(direction);
        // On the ground a strike stops the character, in the air it does not.
        if (direction && !ducking && !(striking && body.grounded)) {
            const x = body.x + direction * (running ? SPEED.run : SPEED.walk) * seconds;
            body.x = Math.min(LEVEL.right, Math.max(LEVEL.left, x));
        }
        if (striking) {
            const { travel = 0, duration = 1 } = this.getStrike() ?? {};
            const x = body.x + ((sprite.scale.x * travel) / duration) * seconds;
            body.x = Math.min(LEVEL.right, Math.max(LEVEL.left, x));
        }
        if (held.has("jump") && body.grounded && !ducking && !striking) {
            body.speedY = -SPEED.jump;
            body.grounded = false;
        }

        const previousY = body.y;
        const wasInAir = !body.grounded;
        body.speedY += SPEED.gravity * seconds;
        // The jump comes first: flying starts when it slows down.
        const flying =
            !body.grounded &&
            held.has("jump") &&
            body.speedY > -SPEED.fly &&
            getCharacterStyle(this.config).animations.some(({ id }) => id === FLY);
        if (flying) body.speedY = body.y > CEILING ? -SPEED.fly : 0;
        body.y += body.speedY * seconds;
        const grounds = [
            LEVEL.floor,
            ...PLATFORMS.filter(({ x, width }) => body.x >= x && body.x <= x + width).map(
                ({ y }) => y,
            ),
        ];
        // Platforms are solid only from above.
        const landing = Math.min(...grounds.filter((y) => previousY <= y && body.y >= y));
        body.grounded = Number.isFinite(landing);
        if (body.grounded) {
            if (wasInAir) this.landingLeft = LANDING;
            body.y = landing;
            body.speedY = 0;
        }

        this.landingLeft = body.grounded ? Math.max(0, this.landingLeft - seconds) : 0;

        sprite.position.set(Math.round(body.x), Math.round(body.y));
        sprite.animationSpeed = 1;
        if (striking) {
            sprite.setState({ animation: STRIKE });
        } else if (flying) {
            sprite.setState({ animation: FLY });
        } else if (!body.grounded) {
            const phase =
                body.speedY < -SPEED.jump * 0.85 && this.hasPhase("launch")
                    ? "launch"
                    : body.speedY < -SPEED.jump / 3
                      ? "rise"
                      : body.speedY < SPEED.jump / 4
                        ? "apex"
                        : "fall";
            sprite.setState({ animation: "jump", armed, phase });
        } else if (ducking) {
            sprite.setState({ animation: "duck", armed });
        } else if (direction) {
            const id = running ? "run" : "walk";
            sprite.setState({ animation: id, armed });
            sprite.animationSpeed = this.getPace(id);
        } else if (this.landingLeft > 0 && this.hasPhase("land")) {
            sprite.setState({ animation: "jump", armed, phase: "land" });
        } else {
            sprite.setState(armed ? { animation: "hold" } : { animation: "idle" });
        }
    }

    /** Playback speed at which the feet move as fast as the ground. */
    private getPace(id: "walk" | "run") {
        const style = getCharacterStyle(this.config);
        const animation = style.animations.find((option) => option.id === id);
        const speed = animation ? getGroundSpeed(style, animation) * this.getScale() : 0;
        if (!speed) return 1;
        return Math.min(PACE.max, Math.max(PACE.min, SPEED[id] / speed));
    }

    private hasPhase(phase: string) {
        const { animations } = getCharacterStyle(this.config);
        return animations.some(
            ({ id, frames }) => id === "jump" && frames.some((frame) => frame.phase === phase),
        );
    }

    /** Seconds and pixels of the strike of the current style, if it has one. */
    private getStrike() {
        const style = getCharacterStyle(this.config);
        const animation = style.animations.find(({ id }) => id === STRIKE);
        if (!animation) return null;
        const duration = animation.frames.reduce((total, { ms }) => total + ms, 0) / 1000;
        return { duration, travel: getTravel(style, this.config, animation) };
    }

    private strike() {
        if (this.strikeLeft > 0) return;
        this.strikeLeft = this.getStrike()?.duration ?? 0;
    }

    private drawLevel() {
        const { width, height } = STAGE;
        this.level.clear().rect(0, 0, width, height).fill(COLORS.wall);
        for (let row = 0; row * TILE < LEVEL.floor; row++) {
            for (let column = row % 2; column * TILE < width; column += 2) {
                this.level.rect(column * TILE, row * TILE, TILE, TILE);
            }
        }
        this.level.fill(COLORS.tile);
        const grounds = [
            { x: 0, y: LEVEL.floor, width, height: height - LEVEL.floor },
            ...(this.playing ? PLATFORMS.map((platform) => ({ ...platform, height: 30 })) : []),
        ];
        for (const ground of grounds) {
            this.level.rect(ground.x, ground.y, ground.width, ground.height).fill(COLORS.floor);
            this.level.rect(ground.x, ground.y, ground.width, 10).fill(COLORS.floorEdge);
        }
    }

    private readonly handleKeyDown = (event: KeyboardEvent) => {
        if (!this.playing || event.ctrlKey || event.metaKey || event.altKey) return;
        if (event.target instanceof HTMLInputElement) return;
        const action = KEYS[event.code];
        if (action) {
            event.preventDefault();
            this.held.add(action);
        } else if (STRIKE_KEYS.includes(event.code) && !event.repeat) {
            this.strike();
        } else if (event.code === ARMED_KEY && !event.repeat) {
            this.onToggleArmed();
        }
    };

    private readonly handleKeyUp = (event: KeyboardEvent) => {
        const action = KEYS[event.code];
        if (action) this.held.delete(action);
    };

    private readonly releaseKeys = () => this.held.clear();
}

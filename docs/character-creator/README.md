# Pixel art character creator

The screen at `/character-creator` (main menu → Character Creator) makes side-view characters for platformer games. The player picks a look, skin, hair, eyes, clothes, accessory and weapon, tries the character in a small level, saves it in the game, or exports a sprite sheet.

## Where things are

| Path                                        | Content                                                                               |
| ------------------------------------------- | ------------------------------------------------------------------------------------- |
| `src/lib/pixel-character/`                  | Engine: data types, pose solver, renderer, atlas, validation. No React and no PixiJS. |
| `src/content/character-styles/<style>/`     | A style: skeleton, animations, palettes and pixel art, as data.                       |
| `src/lib/utils/pixel-character-utility.ts`  | Saved characters, thumbnails and downloads.                                           |
| `src/lib/utils/pixel-character-sprite.ts`   | `PixelCharacterSprite`, the character as a PixiJS sprite.                             |
| `src/components/screens/character-creator/` | The screen. It lists whatever the style contains.                                     |

## How a character is drawn

A `CharacterStyle` (see `types.ts`, where every field is documented) contains:

- **skeleton**: points with a parent, and chains (arms, legs) whose middle joint is computed from the two ends.
- **animations**: for each frame, how far points move from their rest position. Moving a hand or a foot is enough: elbows and knees follow.
- **slots** and **parts**: a slot is a choice (hair), a part is an option (bob). A part is a list of pieces:
    - `grid`: rows of characters, one per pixel, that follow a point;
    - `limb`: a sleeve or trouser leg drawn along a chain, so it fits every pose without drawing it again.
- **legend**: what each character means: a color channel and a shade (line, shadow, base, light).
- **channels** and **palettes**: colors are applied last, so every part can be recolored.
- **stances**: where the hands go for a kind of weapon, in every animation.
- **actions** of a stance: what the hands and the weapon do in each frame of `strike`, so a sword slashes, a gun shoots and a staff thrusts in the same animation.
- **margin** of an animation: extra columns for moves that do not fit the frame.
- **outfits**: ready-made combinations of parts and colors.

Outlines and the shadows between pieces are added by the renderer. Do not draw outlines in the grids.

## Add a part

Add an entry to the list of the slot, for example a hairstyle in `street/hair.ts`. It appears in the creator with its thumbnail and works in all animations. To draw it, copy a similar part and change the characters; the legend is in `street/palettes.ts`.

Keep ids stable: saved characters refer to them. If an id disappears, those characters get the default part, unless `replacedParts` in the style says which parts take its place.

## Add a style

Create `src/content/character-styles/<style>/index.ts` and register the style. The content directory is loaded automatically, and the creator shows a style selector as soon as there are two styles. The frame size, skeleton, slots and animations can all be different.

```ts
import { type CharacterStyle, ramp, RegisteredCharacterStyles } from "@/lib/pixel-character";

export const blobStyle: CharacterStyle = {
    id: "blob",
    label: "Blob 16×16",
    frame: { width: 16, height: 16, anchor: [8, 15] },
    layers: ["body"],
    skeleton: { points: [{ id: "body", at: [8, 14] }], chains: [] },
    palettes: { slime: [{ id: "green", label: "Green", ramp: ramp("#5fbf4a") }] },
    channels: [{ id: "slime", label: "Slime", palette: "slime", default: "green", slot: "shape" }],
    legend: { s: { channel: "slime", shade: 1 }, S: { channel: "slime", shade: 2 } },
    body: [],
    slots: [
        {
            id: "shape",
            label: "Shape",
            default: "round",
            thumbnail: { x: 0, y: 0, size: 16 },
            parts: [
                {
                    id: "round",
                    label: "Round",
                    pieces: [
                        {
                            kind: "grid",
                            layer: "body",
                            point: "body",
                            origin: [3, 3],
                            grid: ["..SSS..", ".SSSSS.", "sSSSSSS", "ssSSSSS"],
                        },
                    ],
                },
            ],
        },
    ],
    defaultStance: "none",
    stances: { none: { points: {} } },
    animations: [
        {
            id: "idle",
            label: "Idle",
            loop: true,
            armed: "never",
            frames: [{ ms: 300 }, { ms: 300, move: { body: [0, -1] } }],
        },
    ],
    outfits: [],
};

RegisteredCharacterStyles.add(blobStyle);
```

`add` checks the data and lists every mistake with its position, such as a row with the wrong length or an unknown layer. The playtest uses the animation ids `idle`, `walk`, `run`, `jump` (phases `rise`, `apex`, `fall`), `duck`, `hold` and `strike`; a style without one of them shows its first animation instead.

## Text and translations

Style data has English labels, so a new style works right away. To translate one, add a key to `src/locales/`: `character_<slot>_<part>` (`character_hair_bob`), `character_outfit_<id>`, `character_animation_<id>`, `character_slot_<id>`, `character_channel_<id>`, `character_style_<id>` or `character_color_<palette>_<swatch>`.

## Use a saved character in the game

```ts
import { PixelCharacterSprite } from "@/lib/utils/pixel-character-sprite";
import { pixelCharacters } from "@/lib/utils/pixel-character-utility";

const [latest] = await pixelCharacters.getAll();
const player = new PixelCharacterSprite(latest.config);
player.scale.set(5); // Whole numbers keep the pixels even.
player.setState({ animation: "run", armed: true });
player.setState({ animation: "jump", phase: "apex" }); // One frame, chosen by the physics.
```

Characters are stored in IndexedDB on the player's device, separately from the game saves.

## Exported files

- `<name>.png`: one row per animation, at the original size. Frames are 32×48, except `strike` (64×48), which has room for the weapon. Use the anchor in the JSON, which is always the point between the feet, to keep the character in place.
- `<name>.json`: frames, durations and animations in the TexturePacker "JSON hash" format, with `frameTags` as in Aseprite. PixiJS loads it with `Assets.load`. `meta.character` records the choices that made the character.

Walk, run, jump and duck are exported twice: `walk` and `walk_armed`.

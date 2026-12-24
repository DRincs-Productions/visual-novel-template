import type { CharacterStyle, Piece } from "./types";

/** Returns the mistakes found in the data of a style, in a form that is easy to locate. */
export function validateStyle(style: CharacterStyle): string[] {
    const errors: string[] = [];
    const check = (valid: boolean, message: string) => {
        if (!valid) errors.push(message);
    };
    const layers = new Set(style.layers);
    const points = new Set<string>();
    const chains = new Set(style.skeleton.chains.map(({ id }) => id));
    const channels = new Set(style.channels.map(({ id }) => id));
    const slots = new Map(style.slots.map((slot) => [slot.id, slot]));

    for (const { id, parent } of style.skeleton.points) {
        check(!parent || points.has(parent), `point "${id}": parent "${parent}" must come first`);
        points.add(id);
    }
    for (const foot of style.skeleton.feet ?? []) {
        if (!points.has(foot)) errors.push(`feet: unknown point "${foot}"`);
    }
    for (const { id, root, end } of style.skeleton.chains) {
        check(points.has(root) && points.has(end), `chain "${id}": unknown point`);
    }
    for (const channel of style.channels) {
        if (!("palette" in channel)) continue;
        const swatches = style.palettes[channel.palette] ?? [];
        check(
            swatches.some(({ id }) => id === channel.default),
            `channel "${channel.id}": no color "${channel.default}" in palette "${channel.palette}"`,
        );
        check(slots.has(channel.slot), `channel "${channel.id}": unknown slot "${channel.slot}"`);
    }
    for (const [char, { channel }] of Object.entries(style.legend)) {
        check(
            [...char].length === 1 && char !== ".",
            `legend "${char}": use one character, not "."`,
        );
        check(channels.has(channel), `legend "${char}": unknown channel "${channel}"`);
    }

    const checkPiece = (piece: Piece, name: string) => {
        check(!piece.onto || channels.has(piece.onto), `${name}: unknown channel "${piece.onto}"`);
        check(layers.has(piece.layer), `${name}: unknown layer "${piece.layer}"`);
        if (piece.kind === "limb") {
            check(chains.has(piece.chain), `${name}: unknown chain "${piece.chain}"`);
            check(channels.has(piece.channel), `${name}: unknown channel "${piece.channel}"`);
            return;
        }
        check(points.has(piece.point), `${name}: unknown point "${piece.point}"`);
        const grids = [piece.grid, ...Object.values(piece.variants ?? {}).map(({ grid }) => grid)];
        for (const grid of grids) {
            grid.forEach((row, y) => {
                check(
                    row.length === grid[0].length,
                    `${name}, row ${y}: ${row.length} characters instead of ${grid[0].length}`,
                );
                for (const char of row) {
                    check(
                        char === "." || char in style.legend,
                        `${name}, row ${y}: "${char}" is not in the legend`,
                    );
                }
            });
        }
    };
    style.body.forEach((piece, index) => {
        checkPiece(piece, `body piece ${index}`);
    });
    for (const slot of style.slots) {
        const ids = slot.parts.map(({ id }) => id);
        check(ids.includes(slot.default), `slot "${slot.id}": no part "${slot.default}"`);
        check(new Set(ids).size === ids.length, `slot "${slot.id}": repeated part id`);
        for (const part of slot.parts) {
            const name = `${slot.id} "${part.id}"`;
            check(!part.stance || part.stance in style.stances, `${name}: unknown stance`);
            check(!part.clip || points.has(part.clip.point), `${name}: unknown clip point`);
            part.pieces.forEach((piece, index) => {
                checkPiece(piece, `${name} piece ${index}`);
            });
        }
    }

    check(style.defaultStance in style.stances, `unknown stance "${style.defaultStance}"`);
    for (const [id, stance] of Object.entries(style.stances)) {
        for (const point of Object.keys(stance.points)) {
            check(points.has(point), `stance "${id}": unknown point "${point}"`);
        }
        for (const layer of Object.entries(stance.layers ?? {}).flat()) {
            check(layers.has(layer), `stance "${id}": unknown layer "${layer}"`);
        }
        for (const [animationId, frames] of Object.entries(stance.actions ?? {})) {
            const name = `stance "${id}", action "${animationId}"`;
            const animation = style.animations.find((option) => option.id === animationId);
            check(animation?.frames.length === frames.length, `${name}: wrong number of frames`);
            for (const { points: hands, move, layers: moved } of frames) {
                for (const point of Object.keys({ ...hands, ...move })) {
                    check(points.has(point), `${name}: unknown point "${point}"`);
                }
                for (const layer of Object.entries(moved ?? {}).flat()) {
                    check(layers.has(layer), `${name}: unknown layer "${layer}"`);
                }
            }
        }
    }
    for (const { id, frames, loopFrom = 0 } of style.animations) {
        check(frames.length > loopFrom, `animation "${id}": no frames to loop`);
        frames.forEach(({ move, layers: moved }, index) => {
            for (const layer of Object.entries(moved ?? {}).flat()) {
                check(
                    layers.has(layer),
                    `animation "${id}" frame ${index}: unknown layer "${layer}"`,
                );
            }
            for (const point of Object.keys(move ?? {})) {
                check(
                    points.has(point),
                    `animation "${id}" frame ${index}: unknown point "${point}"`,
                );
            }
        });
    }
    for (const [old, parts] of Object.entries(style.replacedParts ?? {})) {
        for (const [slot, part] of Object.entries(parts)) {
            check(
                !!slots.get(slot)?.parts.some((option) => option.id === part),
                `replaced part "${old}": no ${slot} "${part}"`,
            );
        }
    }
    for (const { id, parts, colors } of style.outfits) {
        for (const [slot, part] of Object.entries(parts)) {
            check(
                !!slots.get(slot)?.parts.some((option) => option.id === part),
                `outfit "${id}": no ${slot} "${part}"`,
            );
        }
        for (const [channelId, color] of Object.entries(colors)) {
            const channel = style.channels.find((option) => option.id === channelId);
            const palette = channel && "palette" in channel ? style.palettes[channel.palette] : [];
            check(
                palette.some((swatch) => swatch.id === color),
                `outfit "${id}": no ${channelId} color "${color}"`,
            );
        }
    }
    return errors;
}

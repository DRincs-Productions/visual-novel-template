import type { HotkeyRegistrationView } from "@tanstack/react-hotkeys";

/**
 * The keys to show for a registration, one entry per key: `Ctrl+S` gives `["Ctrl", "S"]`, and a
 * sequence such as `["G", "G"]` gives one entry per step.
 */
export function getHotkeyParts(registration: HotkeyRegistrationView): string[] {
    if (registration.kind === "sequence") {
        return [...registration.hotkey];
    }
    return registration.hotkey.split("+").filter(Boolean);
}

/** The hotkey of a registration as text: `Ctrl+S`, or `G G` for a sequence. */
export function getHotkeyText(registration: HotkeyRegistrationView): string {
    return registration.kind === "sequence" ? registration.hotkey.join(" ") : registration.hotkey;
}

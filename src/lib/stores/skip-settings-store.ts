import { Store } from "@tanstack/store";

type SkipSettingsStorage = {
    /**
     * Whether the skip is enabled
     */
    enabled: boolean;
    /**
     * Whether skip only advances through labels already completed in the past
     */
    onlyCompleted: boolean;
};

export namespace SkipSettings {
    export const store = new Store<SkipSettingsStorage>({
        enabled: false,
        onlyCompleted: localStorage.getItem("skip_only_completed") !== "false",
    });

    /**
     * Toggle the skip state
     */
    export function toggleEnabled() {
        store.setState((state) => ({ ...state, enabled: !state.enabled }));
    }

    /**
     * Set the skip state
     */
    export function setEnabled(value: boolean) {
        store.setState((state) => ({ ...state, enabled: value }));
    }

    /**
     * Set whether skip is limited to already completed labels
     */
    export function setOnlyCompleted(value: boolean) {
        localStorage.setItem("skip_only_completed", value.toString());
        store.setState((state) => ({ ...state, onlyCompleted: value }));
    }
}

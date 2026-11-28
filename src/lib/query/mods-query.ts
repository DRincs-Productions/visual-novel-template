import { mods } from "@drincs/roves-api/mods";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

export const MODS_AVAILABLE_USE_QUERY_KEY = "mods_available_use_query_key";
export const MODS_LIST_USE_QUERY_KEY = "mods_list_use_query_key";

/** `true` only inside a Roves player that handles DLC and mods (never on the web). */
export function useQueryModsAvailable() {
    return useQuery({
        queryKey: [MODS_AVAILABLE_USE_QUERY_KEY],
        queryFn: () => mods.isAvailable(),
        staleTime: Number.POSITIVE_INFINITY,
    });
}

/** Every DLC and mod found, whether third-party mods are allowed, and whether a restart is pending. */
export function useQueryModsList() {
    return useQuery({
        queryKey: [MODS_LIST_USE_QUERY_KEY],
        queryFn: async () => {
            const [list, supported, restartRequired] = await Promise.all([
                mods.list(),
                mods.isSupported(),
                mods.restartRequired(),
            ]);
            return {
                dlc: list.filter((item) => item.kind === "dlc"),
                mods: list.filter((item) => item.kind === "mod"),
                supported,
                restartRequired,
            };
        },
    });
}

/** Turns a mod on or off. The choice is saved by the player and applies at the next launch. */
export function useSetModEnabled() {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: ({ id, enabled }: { id: string; enabled: boolean }) =>
            mods.setEnabled(id, enabled),
        onSettled: () => queryClient.invalidateQueries({ queryKey: [MODS_LIST_USE_QUERY_KEY] }),
    });
}

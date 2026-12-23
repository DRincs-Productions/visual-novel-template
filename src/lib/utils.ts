import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

/** Whether a route belongs to a running game, unlike the main menu or the character creator. */
export function isGameRoute(pathname: string): boolean {
    return pathname.startsWith("/game");
}

export function cn(...inputs: ClassValue[]) {
    return twMerge(clsx(inputs));
}

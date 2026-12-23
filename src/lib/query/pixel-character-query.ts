import { pixelCharacters } from "@/lib/utils/pixel-character-utility";
import { useQuery } from "@tanstack/react-query";

export const PIXEL_CHARACTERS_USE_QUERY_KEY = "pixel_characters_use_query_key";
export function useQueryPixelCharacters() {
    return useQuery({
        queryKey: [PIXEL_CHARACTERS_USE_QUERY_KEY],
        queryFn: () => pixelCharacters.getAll(),
    });
}

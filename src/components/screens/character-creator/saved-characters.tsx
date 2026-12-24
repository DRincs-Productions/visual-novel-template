import { useAlertDialog } from "@/components/providers/alert-dialog-provider";
import {
    getFullBody,
    OptionsScroll,
    PixelImage,
} from "@/components/screens/character-creator/options-panel";
import { Button } from "@/components/ui/button";
import {
    PIXEL_CHARACTERS_USE_QUERY_KEY,
    useQueryPixelCharacters,
} from "@/lib/query/pixel-character-query";
import { normalizeConfig, RegisteredCharacterStyles } from "@/lib/pixel-character";
import { getThumbnail, pixelCharacters } from "@/lib/utils/pixel-character-utility";
import type PixelCharacter from "@/models/PixelCharacter";
import { useQueryClient } from "@tanstack/react-query";
import { Plus, Trash2 } from "lucide-react";
import { useTranslation } from "react-i18next";
import { toast } from "sonner";

interface SavedCharactersProps {
    currentId?: string;
    onOpen: (character: PixelCharacter) => void;
    onNew: () => void;
    onDeleted: (id: string) => void;
}

export function SavedCharacters({ currentId, onOpen, onNew, onDeleted }: SavedCharactersProps) {
    const { t } = useTranslation(["ui"]);
    const queryClient = useQueryClient();
    const { openAlertDialog } = useAlertDialog();
    const { data: characters = [], isLoading } = useQueryPixelCharacters();

    const handleDelete = ({ id, name }: PixelCharacter) =>
        openAlertDialog({
            head: t("delete"),
            content: t("character_creator_delete_confirm", { name }),
            onConfirm: async () => {
                try {
                    await pixelCharacters.remove(id);
                } catch (error) {
                    console.error(error);
                    toast.error(t("fail_delete"));
                    return false;
                }
                onDeleted(id);
                await queryClient.invalidateQueries({ queryKey: [PIXEL_CHARACTERS_USE_QUERY_KEY] });
                return true;
            },
        });

    return (
        <OptionsScroll>
            <Button variant="outline" onClick={onNew}>
                <Plus />
                {t("character_creator_new")}
            </Button>
            {!isLoading && !characters.length && (
                <p className="text-sm text-muted-foreground">{t("character_creator_no_saved")}</p>
            )}
            <ul className="flex flex-col gap-2">
                {characters.map((character) => {
                    const style = RegisteredCharacterStyles.get(character.config.style);
                    return (
                        <li key={character.id} className="flex items-center gap-2">
                            <button
                                type="button"
                                // A character of a style that was removed can only be deleted.
                                disabled={!style}
                                aria-pressed={character.id === currentId}
                                onClick={() => onOpen(character)}
                                className="flex min-w-0 flex-1 items-center gap-3 overflow-hidden rounded-lg border bg-muted pr-3 text-left outline-none focus-visible:ring-3 focus-visible:ring-ring disabled:opacity-50 aria-pressed:border-foreground aria-pressed:ring-1 aria-pressed:ring-foreground"
                            >
                                <PixelImage
                                    src={
                                        style &&
                                        getThumbnail(
                                            style,
                                            normalizeConfig(style, character.config),
                                            getFullBody(style),
                                        )
                                    }
                                    className="size-16 shrink-0 bg-[#7f88b5]"
                                />
                                <span className="truncate text-sm font-medium">
                                    {character.name}
                                </span>
                            </button>
                            <Button
                                variant="destructive"
                                size="icon"
                                aria-label={`${t("delete")} ${character.name}`}
                                onClick={() => handleDelete(character)}
                            >
                                <Trash2 />
                            </Button>
                        </li>
                    );
                })}
            </ul>
        </OptionsScroll>
    );
}

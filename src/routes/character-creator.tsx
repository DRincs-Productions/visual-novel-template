import { CharacterCreator } from "@/components/screens/character-creator";
import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/character-creator")({
    component: CharacterCreator,
});

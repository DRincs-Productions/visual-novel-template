import {
    OutfitOptions,
    SlotOptions,
    useStyleText,
} from "@/components/screens/character-creator/options-panel";
import { SavedCharacters } from "@/components/screens/character-creator/saved-characters";
import { StyleSwitcher } from "@/components/screens/character-creator/style-switcher";
import { CharacterStage } from "@/components/screens/character-creator/stage";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { CANVAS_UI_LAYER_NAME } from "@/constants";
import {
    type CharacterConfig,
    type CharacterStyle,
    createDefaultConfig,
    createRandomConfig,
    normalizeConfig,
    RegisteredCharacterStyles,
} from "@/lib/pixel-character";
import { PIXEL_CHARACTERS_USE_QUERY_KEY } from "@/lib/query/pixel-character-query";
import { cn } from "@/lib/utils";
import {
    downloadSpriteSheet,
    getCharacterStyle,
    pixelCharacters,
    toFileName,
} from "@/lib/utils/pixel-character-utility";
import type PixelCharacter from "@/models/PixelCharacter";
import { canvas } from "@drincs/pixi-vn";
import { useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "@tanstack/react-router";
import { ArrowLeft, Dices, Download, FlipHorizontal2, Gamepad2, Save, Square } from "lucide-react";
import { Ticker } from "pixi.js";
import { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { toast } from "sonner";

const OUTFITS_TAB = "outfits";
const SAVED_TAB = "saved";

export function CharacterCreator() {
    const { t } = useTranslation(["ui"]);
    const getText = useStyleText();
    const navigate = useNavigate();
    const queryClient = useQueryClient();
    const [styles] = useState(() => RegisteredCharacterStyles.values());

    const [config, setConfig] = useState<CharacterConfig>(() => createDefaultConfig(styles[0]));
    const [name, setName] = useState(() => t("character_creator_name_default"));
    /** The saved character being edited. */
    const [savedId, setSavedId] = useState<string>();
    const [saving, setSaving] = useState(false);
    const [tab, setTab] = useState(OUTFITS_TAB);
    const [animation, setAnimation] = useState("idle");
    const [armed, setArmed] = useState(false);
    const [playing, setPlaying] = useState(false);
    const drafts = useRef(
        new Map<string, { config: CharacterConfig; savedId?: string; name: string }>(),
    );

    const style = getCharacterStyle(config);
    const currentAnimation = style.animations.find(({ id }) => id === animation);
    const displayName = name.trim() || t("character_creator_name_default");
    const stageRef = useStage({ config, animation, armed, playing, setArmed });

    const tabs = [
        { id: OUTFITS_TAB, label: t("character_creator_outfits") },
        ...style.slots.map((slot) => ({ id: slot.id, label: getText("slot", slot) })),
        { id: SAVED_TAB, label: t("character_creator_saved") },
    ];

    const selectTab = (id: string) => {
        setTab(id);
        // The weapon is visible only in some animations: show one of them.
        const slot = style.slots.find((option) => option.id === id);
        const weaponAnimation = style.animations.find((option) => option.armed === "always");
        if (slot?.armedOnly && weaponAnimation && !playing) setAnimation(weaponAnimation.id);
    };

    /** Every style keeps its own character, so that switching back and forth loses nothing. */
    const switchStyle = (nextStyle: CharacterStyle) => {
        if (nextStyle === style) return;
        drafts.current.set(style.id, { config, savedId, name });
        const draft = drafts.current.get(nextStyle.id);
        setConfig(draft?.config ?? createDefaultConfig(nextStyle));
        setSavedId(draft?.savedId);
        // The name of a saved character belongs to it.
        if (draft?.savedId) setName(draft.name);
        else if (savedId) setName(t("character_creator_name_default"));
        if (tab !== SAVED_TAB && !nextStyle.slots.some(({ id }) => id === tab)) {
            setTab(OUTFITS_TAB);
        }
        if (!nextStyle.animations.some(({ id }) => id === animation)) {
            setAnimation(nextStyle.animations[0].id);
        }
    };

    const startNew = (newConfig: CharacterConfig) => {
        setConfig(newConfig);
        setSavedId(undefined);
        setName(t("character_creator_name_default"));
    };

    const open = (character: PixelCharacter) => {
        const nextStyle = getCharacterStyle(character.config);
        if (nextStyle !== style) drafts.current.set(style.id, { config, savedId, name });
        if (!nextStyle.animations.some(({ id }) => id === animation)) {
            setAnimation(nextStyle.animations[0].id);
        }
        setConfig(normalizeConfig(nextStyle, character.config));
        setSavedId(character.id);
        setName(character.name);
    };

    const forgetSaved = (id: string) => {
        if (id === savedId) setSavedId(undefined);
        for (const draft of drafts.current.values()) {
            if (draft.savedId === id) draft.savedId = undefined;
        }
    };

    const save = async () => {
        setSaving(true);
        try {
            const saved = await pixelCharacters.save({
                id: savedId ?? crypto.randomUUID(),
                name: displayName,
                config,
            });
            setSavedId(saved.id);
            await queryClient.invalidateQueries({ queryKey: [PIXEL_CHARACTERS_USE_QUERY_KEY] });
            toast.success(t("character_creator_save_success", { name: saved.name }));
        } catch (error) {
            console.error(error);
            toast.error(t("fail_save"));
        } finally {
            setSaving(false);
        }
    };

    const exportSheet = async () => {
        const fileName = toFileName(displayName);
        try {
            await downloadSpriteSheet(config, fileName);
            toast.success(t("character_creator_export_success", { name: fileName }));
        } catch (error) {
            console.error(error);
            toast.error(t("allert_error_occurred"));
        }
    };

    return (
        <div className="flex h-full w-full justify-between gap-2 p-2 lg:gap-3 lg:p-5">
            <div className="flex min-h-0 min-w-0 flex-1 flex-col justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2">
                    <Button variant="outline" onClick={() => navigate({ to: "/" })}>
                        <ArrowLeft />
                        {t("back")}
                    </Button>
                    <Button variant="outline" onClick={() => setConfig(createRandomConfig(style))}>
                        <Dices />
                        {t("character_creator_random")}
                    </Button>
                    <Button
                        variant={playing ? "default" : "outline"}
                        onClick={(event) => {
                            // Otherwise the jump key would press the button again.
                            event.currentTarget.blur();
                            setPlaying(!playing);
                        }}
                    >
                        {playing ? <Square /> : <Gamepad2 />}
                        {t(playing ? "character_creator_play_stop" : "character_creator_play")}
                    </Button>
                </div>

                <Card className="flex-row flex-wrap items-center gap-x-4 gap-y-0 max-w-full self-start bg-card/90 px-2 py-0.5 lg:gap-y-2 lg:px-3 lg:py-2">
                    {playing ? (
                        <p className="text-sm">
                            {t("character_creator_play_help")}
                            {style.animations.some(({ id }) => id === "fly") &&
                                ` · ${t("character_creator_play_fly")}`}
                        </p>
                    ) : (
                        <fieldset
                            className="flex min-w-0 max-w-full overflow-x-auto lg:gap-1"
                            aria-label={t("character_creator_animations")}
                        >
                            {style.animations.map((option) => (
                                <Button
                                    key={option.id}
                                    size="sm"
                                    variant={option.id === animation ? "default" : "ghost"}
                                    aria-pressed={option.id === animation}
                                    onClick={() => setAnimation(option.id)}
                                >
                                    {getText("animation", option)}
                                </Button>
                            ))}
                        </fieldset>
                    )}
                    {style.animations.some((option) => option.armed !== "never") && (
                        <Label className="pointer-events-auto">
                            <Switch
                                checked={
                                    armed || (!playing && currentAnimation?.armed === "always")
                                }
                                disabled={!playing && currentAnimation?.armed !== "both"}
                                onCheckedChange={setArmed}
                            />
                            {t("character_creator_drawn")}
                        </Label>
                    )}
                    {!playing && (
                        <Button
                            size="icon-sm"
                            variant="ghost"
                            aria-label={t("character_creator_flip")}
                            title={t("character_creator_flip")}
                            onClick={() => stageRef.current?.flip()}
                        >
                            <FlipHorizontal2 />
                        </Button>
                    )}
                </Card>
            </div>

            <Card
                className={cn(
                    "h-full w-[54%] shrink-0 gap-0 overflow-hidden py-0 lg:w-[38%] lg:max-w-xl",
                    // On small screens it would cover the level.
                    playing && "hidden lg:flex",
                )}
            >
                <div className="flex flex-col gap-2 border-b p-2 lg:p-3">
                    <h1 className="sr-only text-base font-semibold lg:not-sr-only">
                        {t("character_creator")}
                    </h1>
                    <div className="flex gap-2">
                        <Input
                            aria-label={t("character_creator_name")}
                            value={name}
                            maxLength={40}
                            onChange={(event) => setName(event.target.value)}
                            className="min-w-0 flex-1"
                        />
                    </div>
                    {styles.length > 1 && (
                        <StyleSwitcher styles={styles} current={style} onChange={switchStyle} />
                    )}
                </div>

                <div className="flex min-h-0 flex-1">
                    <nav
                        aria-label={t("character_creator_categories")}
                        className="flex w-24 shrink-0 flex-col gap-0.5 overflow-y-auto border-r p-1 lg:w-28 lg:p-2"
                    >
                        {tabs.map(({ id, label }) => (
                            <Button
                                key={id}
                                variant="ghost"
                                aria-current={id === tab ? "true" : undefined}
                                onClick={() => selectTab(id)}
                                className={cn("justify-start", id === tab && "bg-muted")}
                            >
                                {label}
                            </Button>
                        ))}
                    </nav>
                    {tab === OUTFITS_TAB ? (
                        <OutfitOptions style={style} config={config} onChange={setConfig} />
                    ) : tab === SAVED_TAB ? (
                        <SavedCharacters
                            currentId={savedId}
                            onOpen={open}
                            onNew={() => startNew(createDefaultConfig(style))}
                            onDeleted={forgetSaved}
                        />
                    ) : (
                        <SlotOptions
                            key={tab}
                            slotId={tab}
                            style={style}
                            config={config}
                            onChange={setConfig}
                        />
                    )}
                </div>

                <div className="flex flex-wrap gap-2 border-t p-2 lg:p-3">
                    <Button className="flex-1" onClick={save} disabled={saving}>
                        <Save />
                        {t(savedId ? "character_creator_save_changes" : "character_creator_save")}
                    </Button>
                    <Button className="flex-1" variant="outline" onClick={exportSheet}>
                        <Download />
                        {t("character_creator_export")}
                    </Button>
                </div>
            </Card>
        </div>
    );
}

interface StageOptions {
    config: CharacterConfig;
    animation: string;
    armed: boolean;
    playing: boolean;
    setArmed: (update: (armed: boolean) => boolean) => void;
}

/** Keeps the Pixi stage, drawn behind the interface, in step with the React state. */
function useStage({ config, animation, armed, playing, setArmed }: StageOptions) {
    const stageRef = useRef<CharacterStage | null>(null);
    const initial = useRef({ config, animation, armed });

    useEffect(() => {
        const { config, animation, armed } = initial.current;
        const stage = new CharacterStage(config, { animation, armed }, () =>
            setArmed((value) => !value),
        );
        stageRef.current = stage;
        canvas.layers.get(CANVAS_UI_LAYER_NAME)?.addChild(stage);
        Ticker.shared.add(stage.update);
        return () => {
            Ticker.shared.remove(stage.update);
            stage.removeFromParent();
            stage.destroy({ children: true });
            stageRef.current = null;
        };
    }, [setArmed]);

    useEffect(() => stageRef.current?.setConfig(config), [config]);
    useEffect(() => stageRef.current?.setPreview({ animation, armed }), [animation, armed]);
    useEffect(() => stageRef.current?.setPlaying(playing), [playing]);

    return stageRef;
}

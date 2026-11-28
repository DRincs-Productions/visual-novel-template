import { useAlertDialog } from "@/components/providers/alert-dialog-provider";
import { Button, buttonVariants } from "@/components/ui/button";
import {
    Item,
    ItemActions,
    ItemContent,
    ItemDescription,
    ItemFooter,
    ItemGroup,
    ItemMedia,
    ItemTitle,
} from "@/components/ui/item";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Spinner } from "@/components/ui/spinner";
import { Switch } from "@/components/ui/switch";
import { useQueryModsList, useSetModEnabled } from "@/lib/query/mods-query";
import { cn } from "@/lib/utils";
import type { ModInfo } from "@drincs/roves-api/mods";
import { relaunch } from "@drincs/roves-api/process";
import { CircleHelpIcon, PackageIcon, PuzzleIcon, RotateCwIcon } from "lucide-react";
import type { ReactNode } from "react";
import { useTranslation } from "react-i18next";

/** The Roves guide on making DLC and mods, linked from this page. */
const MODS_GUIDE_URL = "https://roves.pixi-vn.com/docs/integrations/mods-dlc";

/**
 * DLC & Mods settings page: official DLC first (always on), then mods, which the player can
 * turn on and off. Choices are saved by the Roves player and apply at the next launch.
 * Only reachable inside a Roves player (see `useQueryModsAvailable`).
 */
export function ModsSettingsPage() {
    const { t } = useTranslation(["ui"]);
    const { data, isLoading } = useQueryModsList();
    const { openAlertDialog } = useAlertDialog();

    const restart = () =>
        openAlertDialog({
            head: t("restart_now"),
            content: t("mods_restart_confirm"),
            onConfirm: async () => {
                await relaunch();
                return true;
            },
        });

    return (
        <>
            <div className="flex flex-col gap-3 border-b p-4 sm:flex-row sm:items-center sm:justify-between">
                <p className="text-sm text-muted-foreground">
                    {data?.supported === false ? t("mods_dlc_only_hint") : t("mods_install_hint")}
                </p>
                <a
                    href={MODS_GUIDE_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={buttonVariants({ variant: "outline", size: "sm" })}
                >
                    <CircleHelpIcon />
                    {t("mods_guide")}
                </a>
            </div>
            {data?.restartRequired && (
                <div className="flex flex-col gap-3 border-b bg-primary/10 p-4 sm:flex-row sm:items-center sm:justify-between">
                    <p className="text-sm font-medium">{t("mods_restart_required")}</p>
                    <Button size="sm" onClick={restart}>
                        <RotateCwIcon />
                        {t("restart_now")}
                    </Button>
                </div>
            )}
            <ScrollArea className="flex-1 min-h-0">
                {isLoading || !data ? (
                    <div className="flex justify-center p-8">
                        <Spinner />
                    </div>
                ) : (
                    <div className="space-y-6 p-4">
                        <ModsSection title={t("dlc")}>
                            {data.dlc.length === 0 ? (
                                <EmptyText>{t("no_dlc")}</EmptyText>
                            ) : (
                                data.dlc.map((item) => <AddonItem key={item.id} item={item} />)
                            )}
                        </ModsSection>
                        <ModsSection title={t("mods")}>
                            {!data.supported ? (
                                <EmptyText>{t("mods_not_supported")}</EmptyText>
                            ) : data.mods.length === 0 ? (
                                <EmptyText>{t("no_mods")}</EmptyText>
                            ) : (
                                data.mods.map((item) => <AddonItem key={item.id} item={item} />)
                            )}
                        </ModsSection>
                    </div>
                )}
            </ScrollArea>
        </>
    );
}

function ModsSection({ title, children }: { title: string; children: ReactNode }) {
    return (
        <section>
            <h3 className="mb-3 text-sm font-semibold uppercase tracking-wide text-muted-foreground">
                {title}
            </h3>
            <ItemGroup className="gap-2">{children}</ItemGroup>
        </section>
    );
}

function EmptyText({ children }: { children: ReactNode }) {
    return <p className="text-sm text-muted-foreground">{children}</p>;
}

function AddonItem({ item }: { item: ModInfo }) {
    const { t } = useTranslation(["ui"]);
    const setEnabled = useSetModEnabled();
    const isDlc = item.kind === "dlc";
    const pending = !isDlc && item.enabled !== item.active;

    return (
        <Item variant="outline" className="bg-card/80">
            <ItemMedia variant="image" className="size-14">
                {item.cover_url ? (
                    <img src={item.cover_url} alt="" />
                ) : isDlc ? (
                    <PackageIcon className="size-6 text-muted-foreground" />
                ) : (
                    <PuzzleIcon className="size-6 text-muted-foreground" />
                )}
            </ItemMedia>
            <ItemContent>
                <ItemTitle>
                    {item.name}
                    <span className="text-xs font-normal text-muted-foreground">
                        v{item.version}
                        {item.author ? ` · ${item.author}` : ""}
                    </span>
                </ItemTitle>
                {item.description && <ItemDescription>{item.description}</ItemDescription>}
            </ItemContent>
            <ItemActions>
                {isDlc ? (
                    <Badge tone="success">{t("included")}</Badge>
                ) : (
                    <Switch
                        aria-label={item.name}
                        checked={item.enabled}
                        disabled={!item.compatible || setEnabled.isPending}
                        onCheckedChange={(enabled) => setEnabled.mutate({ id: item.id, enabled })}
                    />
                )}
            </ItemActions>
            {(!item.compatible || pending) && (
                <ItemFooter className="flex-col items-start gap-1">
                    {!item.compatible && (
                        <>
                            <Badge tone="destructive">{t("mods_incompatible")}</Badge>
                            <ul className="list-disc pl-5 text-xs text-muted-foreground">
                                {item.problems.map((problem) => (
                                    <li key={problem}>{problem}</li>
                                ))}
                            </ul>
                        </>
                    )}
                    {pending && (
                        <Badge tone="muted">
                            {item.enabled
                                ? t("mods_enabled_next_launch")
                                : t("mods_disabled_next_launch")}
                        </Badge>
                    )}
                </ItemFooter>
            )}
        </Item>
    );
}

function Badge({
    tone,
    children,
}: {
    tone: "success" | "destructive" | "muted";
    children: ReactNode;
}) {
    return (
        <span
            className={cn(
                "rounded-full border px-2 py-0.5 text-xs font-medium",
                tone === "success" &&
                    "border-green-500/30 bg-green-500/10 text-green-700 dark:text-green-400",
                tone === "destructive" &&
                    "border-destructive/30 bg-destructive/10 text-destructive",
                tone === "muted" && "border-muted-foreground/30 bg-muted text-muted-foreground",
            )}
        >
            {children}
        </span>
    );
}

import { readJson, writeJson } from "./storage.js";

export type ThemeKey = "game" | "it" | "da" | "food";
export type PlayerKey = "Blue" | "Orange";

export type GameSettings = {
    theme: ThemeKey;
    player: PlayerKey;
    boardSize: number;
};

export type SettingsDraft = {
    themeValue: string | null;
    player: PlayerKey | null;
    boardSize: number | null;
};

type ThemeChoice = {
    value: string;
    key: ThemeKey;
    label: string;
    preview: string;
};

export const SETTINGS_STORAGE_KEY = "gameSettings";

const THEME_CHOICES: ThemeChoice[] = [
    {
        value: "CodeVibesTheme",
        key: "it",
        label: "Code Vibes Theme",
        preview: new URL("../../assets/themeIT.svg", import.meta.url).href
    },
    {
        value: "GamingTheme",
        key: "game",
        label: "Gaming Theme",
        preview: new URL("../../assets/themeGaming.svg", import.meta.url).href
    },
    {
        value: "DAProjectsTheme",
        key: "da",
        label: "DA Projects Theme",
        preview: new URL("../../assets/themeDA.svg", import.meta.url).href
    },
    {
        value: "FoodsTheme",
        key: "food",
        label: "Foods Theme",
        preview: new URL("../../assets/themeFood.svg", import.meta.url).href
    }
];

const DEFAULT_SETTINGS: GameSettings = {
    theme: "game",
    player: "Blue",
    boardSize: 16
};

export function readStoredSettings(): GameSettings {
    const stored = readJson<Partial<GameSettings>>(SETTINGS_STORAGE_KEY);
    return normalizeSettings(stored);
}

export function writeStoredSettings(settings: GameSettings): void {
    writeJson(SETTINGS_STORAGE_KEY, settings);
}

export function normalizeSettings(input?: Partial<GameSettings> | null): GameSettings {
    const theme = normalizeTheme(input?.theme);
    const player = normalizePlayer(input?.player);
    const boardSize = normalizeBoardSize(input?.boardSize);
    return { theme, player, boardSize };
}

export function normalizeTheme(theme: string | undefined): ThemeKey {
    const allowed = new Set<ThemeKey>(["game", "it", "da", "food"]);
    if (theme && allowed.has(theme as ThemeKey)) return theme as ThemeKey;
    return DEFAULT_SETTINGS.theme;
}

export function normalizePlayer(player: string | undefined): PlayerKey {
    return player === "Orange" ? "Orange" : "Blue";
}

export function normalizeBoardSize(size: number | undefined): number {
    if (size === 24 || size === 36) return size;
    return DEFAULT_SETTINGS.boardSize;
}

export function resolveThemeChoice(value: string | null): ThemeChoice | null {
    if (!value) return null;
    return THEME_CHOICES.find(choice => choice.value === value) || null;
}

export function getThemeKey(value: string | null): ThemeKey | null {
    const choice = resolveThemeChoice(value);
    return choice ? choice.key : null;
}

export function getThemePreview(value: string | null): string {
    const choice = resolveThemeChoice(value);
    return choice ? choice.preview : "";
}

export function getThemeLabel(value: string | null): string {
    const choice = resolveThemeChoice(value);
    return choice ? choice.label : "Theme";
}

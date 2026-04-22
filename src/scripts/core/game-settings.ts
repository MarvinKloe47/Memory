import { readJson, writeJson } from "./storage.js";

/**
 * Supported visual theme keys used throughout the game.
 */
export type ThemeKey = "game" | "it" | "da" | "food";

/**
 * Supported player colors.
 */
export type PlayerKey = "Blue" | "Orange";

/**
 * Fully resolved game configuration persisted between pages.
 */
export type GameSettings = {
    theme: ThemeKey;
    player: PlayerKey;
    boardSize: number;
};

/**
 * In-progress settings state used by the settings form.
 */
export type SettingsDraft = {
    themeValue: string | null;
    player: PlayerKey | null;
    boardSize: number | null;
};

/**
 * Metadata behind each selectable theme option.
 */
type ThemeChoice = {
    value: string;
    key: ThemeKey;
    label: string;
    preview: string;
};

/**
 * Shared session storage key for persisted game settings.
 */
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

/**
 * Reads the persisted settings and normalizes incomplete values.
 *
 * @returns Safe game settings object.
 */
export function readStoredSettings(): GameSettings {
    const stored = readJson<Partial<GameSettings>>(SETTINGS_STORAGE_KEY);
    return normalizeSettings(stored);
}

/**
 * Persists the selected game settings in session storage.
 *
 * @param settings Complete settings object to persist.
 */
export function writeStoredSettings(settings: GameSettings): void {
    writeJson(SETTINGS_STORAGE_KEY, settings);
}

/**
 * Converts partial or invalid settings into a complete safe object.
 *
 * @param input Raw settings payload.
 * @returns Normalized settings object.
 */
export function normalizeSettings(input?: Partial<GameSettings> | null): GameSettings {
    const theme = normalizeTheme(input?.theme);
    const player = normalizePlayer(input?.player);
    const boardSize = normalizeBoardSize(input?.boardSize);
    return { theme, player, boardSize };
}

/**
 * Validates a theme key and falls back to the default theme.
 *
 * @param theme Raw theme value.
 * @returns Supported theme key.
 */
export function normalizeTheme(theme: string | undefined): ThemeKey {
    const allowed = new Set<ThemeKey>(["game", "it", "da", "food"]);
    if (theme && allowed.has(theme as ThemeKey)) return theme as ThemeKey;
    return DEFAULT_SETTINGS.theme;
}

/**
 * Validates a player key and falls back to Blue.
 *
 * @param player Raw player value.
 * @returns Supported player key.
 */
export function normalizePlayer(player: string | undefined): PlayerKey {
    return player === "Orange" ? "Orange" : "Blue";
}

/**
 * Validates the board size and falls back to the default size.
 *
 * @param size Raw board size.
 * @returns Supported board size.
 */
export function normalizeBoardSize(size: number | undefined): number {
    if (size === 24 || size === 36) return size;
    return DEFAULT_SETTINGS.boardSize;
}

/**
 * Resolves a form radio value to its theme metadata.
 *
 * @param value Raw theme value from the settings form.
 * @returns Matching theme choice or null.
 */
export function resolveThemeChoice(value: string | null): ThemeChoice | null {
    if (!value) return null;
    return THEME_CHOICES.find(choice => choice.value === value) || null;
}

/**
 * Returns the internal theme key for a form selection.
 *
 * @param value Raw theme value from the settings form.
 * @returns Theme key or null when no match exists.
 */
export function getThemeKey(value: string | null): ThemeKey | null {
    const choice = resolveThemeChoice(value);
    return choice ? choice.key : null;
}

/**
 * Returns the preview image URL for a form selection.
 *
 * @param value Raw theme value from the settings form.
 * @returns Preview URL or an empty string.
 */
export function getThemePreview(value: string | null): string {
    const choice = resolveThemeChoice(value);
    return choice ? choice.preview : "";
}

/**
 * Returns the display label for a form selection.
 *
 * @param value Raw theme value from the settings form.
 * @returns Human-readable label or a fallback string.
 */
export function getThemeLabel(value: string | null): string {
    const choice = resolveThemeChoice(value);
    return choice ? choice.label : "Theme";
}

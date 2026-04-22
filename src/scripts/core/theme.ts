import { readJson } from "./storage.js";

/**
 * Minimal persisted theme payload.
 */
type ThemeSettings = {
    theme?: string;
};

/**
 * Reads the saved theme key from the shared settings payload.
 *
 * @param storageKey Session storage key containing the settings object.
 * @returns Theme key or null when nothing valid is stored.
 */
export function readTheme(storageKey: string): string | null {
    const settings = readJson<ThemeSettings>(storageKey);
    if (!settings?.theme) return null;
    return settings.theme;
}

/**
 * Applies the saved theme class to the given root element.
 *
 * @param storageKey Session storage key containing the theme setting.
 * @param root Element that receives the theme modifier class.
 */
export function applyTheme(storageKey: string, root: HTMLElement = document.body): void {
    const theme = readTheme(storageKey);
    if (!theme) return;
    root.classList.add(`theme--${theme}`);
}

import { readJson } from "./storage.js";

type ThemeSettings = {
    theme?: string;
};

export function readTheme(storageKey: string): string | null {
    const settings = readJson<ThemeSettings>(storageKey);
    if (!settings?.theme) return null;
    return settings.theme;
}

export function applyTheme(storageKey: string, root: HTMLElement = document.body): void {
    const theme = readTheme(storageKey);
    if (!theme) return;
    root.classList.add(`theme--${theme}`);
}

import { readString } from "./core/storage.js";
import { applyTheme } from "./core/theme.js";

export {};

/**
 * Supported winner values stored after the game ends.
 */
type WinnerValue = "Blue" | "Orange" | "Draw";

/**
 * Session storage keys required by the winner screen.
 */
const STORAGE_KEYS = {
    settings: "gameSettings",
    winner: "winner"
} as const;

/**
 * DOM ids used on the winner screen.
 */
const DOM_IDS = {
    title: "winner-title",
    home: "winner-home"
} as const;

/**
 * Modifier classes applied to the winner headline.
 */
const TITLE_CLASSES = {
    Blue: "winner-view__title--blue",
    Orange: "winner-view__title--orange"
} as const;

/**
 * Text and modifier class used for winner announcements.
 */
type WinnerPresentation = {
    text: string;
    className?: string;
};

/**
 * Boots the winner screen.
 */
function initWinner(): void {
    applyTheme(STORAGE_KEYS.settings);
    updateTitle();
    wireHome();
}

/**
 * Updates the winner headline based on the stored result.
 */
function updateTitle(): void {
    const title = document.getElementById(DOM_IDS.title);
    if (!title) return;
    const presentation = getWinnerPresentation(readWinner());
    title.classList.remove(...Object.values(TITLE_CLASSES));
    title.textContent = presentation.text;
    if (presentation.className) title.classList.add(presentation.className);
}

/**
 * Resolves the final title copy and optional color class.
 *
 * @param winner Winner value stored after the game.
 * @returns Presentation data for the winner title.
 */
function getWinnerPresentation(winner: WinnerValue): WinnerPresentation {
    if (winner === "Blue") return buildWinnerPresentation("Blue Player", TITLE_CLASSES.Blue);
    if (winner === "Orange") return buildWinnerPresentation("Orange Player", TITLE_CLASSES.Orange);
    return { text: "It's a Draw!" };
}

/**
 * Builds a winner presentation object with title text and modifier class.
 *
 * @param text Title text shown on the winner screen.
 * @param className Modifier class for the winner color.
 * @returns Winner presentation object.
 */
function buildWinnerPresentation(text: string, className: string): WinnerPresentation {
    return { text, className };
}

/**
 * Wires the home button back to the landing page.
 */
function wireHome(): void {
    const button = document.getElementById(DOM_IDS.home);
    if (!button) return;
    button.addEventListener("click", redirectToHome);
}

/**
 * Returns from the winner screen to the landing page.
 */
function redirectToHome(): void {
    window.location.href = "../index.html";
}

/**
 * Reads the stored winner value and falls back to a draw.
 *
 * @returns Winner value persisted by the game page.
 */
function readWinner(): WinnerValue {
    const value = readString(STORAGE_KEYS.winner, "Draw");
    if (value === "Blue" || value === "Orange") return value;
    return "Draw";
}

document.addEventListener("DOMContentLoaded", initWinner, { once: true });

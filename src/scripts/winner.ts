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
    const winner = readWinner();
    title.classList.remove(...Object.values(TITLE_CLASSES));

    if (winner === "Blue") {
        title.textContent = "Blue Player";
        title.classList.add(TITLE_CLASSES.Blue);
        return;
    }

    if (winner === "Orange") {
        title.textContent = "Orange Player";
        title.classList.add(TITLE_CLASSES.Orange);
        return;
    }

    title.textContent = "It's a Draw!";
}

/**
 * Wires the home button back to the landing page.
 */
function wireHome(): void {
    const button = document.getElementById(DOM_IDS.home);
    if (!button) return;
    button.addEventListener("click", () => {
        window.location.href = "../index.html";
    });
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

initWinner();

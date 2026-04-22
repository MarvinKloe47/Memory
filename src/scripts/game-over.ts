import { readNumber } from "./core/storage.js";
import { applyTheme } from "./core/theme.js";

export {};

/**
 * Session storage keys required by the game-over screen.
 */
const STORAGE_KEYS = {
    settings: "gameSettings",
    blue: "blueScore",
    orange: "orangeScore"
} as const;

/**
 * DOM ids used on the game-over screen.
 */
const DOM_IDS = {
    blue: "score-blue-final",
    orange: "score-orange-final"
} as const;

/**
 * Delay before the game-over screen redirects to the winner screen.
 */
const REDIRECT_MS = 1500;

/**
 * Boots the game-over screen.
 */
function initGameOver(): void {
    applyTheme(STORAGE_KEYS.settings);
    renderScores();
    scheduleRedirect();
}

/**
 * Renders the persisted final scores.
 */
function renderScores(): void {
    const blue = document.getElementById(DOM_IDS.blue);
    const orange = document.getElementById(DOM_IDS.orange);
    if (blue) blue.textContent = String(readNumber(STORAGE_KEYS.blue));
    if (orange) orange.textContent = String(readNumber(STORAGE_KEYS.orange));
}

/**
 * Redirects to the winner page after a short pause.
 */
function scheduleRedirect(): void {
    window.setTimeout(() => {
        window.location.href = "./winner.html";
    }, REDIRECT_MS);
}

document.addEventListener("DOMContentLoaded", initGameOver, { once: true });

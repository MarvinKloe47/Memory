import { readNumber } from "./core/storage.js";
import { applyTheme } from "./core/theme.js";

export {};

const STORAGE_KEYS = {
    settings: "gameSettings",
    blue: "blueScore",
    orange: "orangeScore"
} as const;

const DOM_IDS = {
    blue: "score-blue-final",
    orange: "score-orange-final"
} as const;

const REDIRECT_MS = 1500;

function initGameOver(): void {
    applyTheme(STORAGE_KEYS.settings);
    renderScores();
    scheduleRedirect();
}

function renderScores(): void {
    const blue = document.getElementById(DOM_IDS.blue);
    const orange = document.getElementById(DOM_IDS.orange);
    if (blue) blue.textContent = String(readNumber(STORAGE_KEYS.blue));
    if (orange) orange.textContent = String(readNumber(STORAGE_KEYS.orange));
}

function scheduleRedirect(): void {
    window.setTimeout(() => {
        window.location.href = "./winner.html";
    }, REDIRECT_MS);
}

initGameOver();

import { readString } from "./core/storage.js";
import { applyTheme } from "./core/theme.js";

export {};

type WinnerValue = "Blue" | "Orange" | "Draw";

const STORAGE_KEYS = {
    settings: "gameSettings",
    winner: "winner"
} as const;

const DOM_IDS = {
    title: "winner-title",
    home: "winner-home"
} as const;

const TITLE_CLASSES = {
    Blue: "winner-view__title--blue",
    Orange: "winner-view__title--orange"
} as const;

function initWinner(): void {
    applyTheme(STORAGE_KEYS.settings);
    updateTitle();
    wireHome();
}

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

function wireHome(): void {
    const button = document.getElementById(DOM_IDS.home);
    if (!button) return;
    button.addEventListener("click", () => {
        window.location.href = "../index.html";
    });
}

function readWinner(): WinnerValue {
    const value = readString(STORAGE_KEYS.winner, "Draw");
    if (value === "Blue" || value === "Orange") return value;
    return "Draw";
}

initWinner();

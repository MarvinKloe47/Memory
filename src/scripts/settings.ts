import "../styles/style.scss";

import type { SettingsDraft } from "./core/game-settings.js";
import {
    getThemeKey,
    getThemeLabel,
    getThemePreview,
    normalizeBoardSize,
    normalizePlayer,
    writeStoredSettings
} from "./core/game-settings.js";

export {};

const DOM = {
    launch: "btn-launch",
    preview: ".prefs__preview",
    summary: ".prefs__summary ul",
    themeInputs: 'input[name="theme"]',
    playerInputs: 'input[name="player"]',
    boardInputs: 'input[name="board"]'
} as const;

const draft: SettingsDraft = {
    themeValue: null,
    player: null,
    boardSize: null
};

const ui = {
    launchButton: document.getElementById(DOM.launch) as HTMLButtonElement | null,
    previewImage: document.querySelector<HTMLImageElement>(DOM.preview),
    summaryList: document.querySelector(DOM.summary),
    form: document.querySelector<HTMLFormElement>(".prefs__form"),
    themeRadios: document.querySelectorAll<HTMLInputElement>(DOM.themeInputs),
    playerRadios: document.querySelectorAll<HTMLInputElement>(DOM.playerInputs),
    boardRadios: document.querySelectorAll<HTMLInputElement>(DOM.boardInputs)
};

function initSettings(): void {
    wireFormChange();
    wireLaunch();
    wireThemePreview();
    wireSelectionHighlight();
    refreshUI();
    syncSelectionHighlights();
}

function wireFormChange(): void {
    ui.form?.addEventListener("change", () => {
        refreshUI();
    });
}

function wireLaunch(): void {
    ui.launchButton?.addEventListener("click", () => {
        persistSettings();
        window.location.href = "./game.html";
    });
}

function persistSettings(): void {
    if (!isComplete()) return;
    const theme = getThemeKey(draft.themeValue);
    if (!theme || !draft.player || !draft.boardSize) return;
    writeStoredSettings({
        theme,
        player: draft.player,
        boardSize: draft.boardSize
    });
}

function refreshUI(): void {
    syncDraftFromForm();
    updatePreview();
    updateSummary();
    updateLaunchState();
}

function syncDraftFromForm(): void {
    draft.themeValue = getCheckedValue(DOM.themeInputs);
    const playerValue = getCheckedValue(DOM.playerInputs);
    const boardValue = getCheckedValue(DOM.boardInputs);
    draft.player = playerValue ? normalizePlayer(playerValue) : null;
    draft.boardSize = boardValue ? normalizeBoardSize(Number(boardValue)) : null;
}

function getCheckedValue(selector: string): string | null {
    const input = document.querySelector<HTMLInputElement>(`${selector}:checked`);
    return input?.value ?? null;
}

function updateLaunchState(): void {
    if (!ui.launchButton) return;
    ui.launchButton.disabled = !isComplete();
}

function isComplete(): boolean {
    return Boolean(draft.themeValue && draft.player && draft.boardSize);
}

function updatePreview(): void {
    if (!ui.previewImage) return;
    ui.previewImage.src = getThemePreview(draft.themeValue);
}

function updateSummary(): void {
    if (!ui.summaryList) return;
    const themeText = getThemeLabel(draft.themeValue);
    const playerText = draft.player ? `${draft.player} Player` : "Player";
    const boardText = draft.boardSize ? `Board-${draft.boardSize} Cards` : "Board size";

    ui.summaryList.innerHTML = `
        <li>${themeText}</li>
        <li>${playerText}</li>
        <li>${boardText}</li>
    `;
}

function wireThemePreview(): void {
    ui.themeRadios.forEach(input => {
        const label = input.parentElement as HTMLLabelElement | null;
        if (!label) return;
        label.addEventListener("mouseenter", () => showPreview(input.value));
        label.addEventListener("mouseleave", updatePreview);
    });
}

function showPreview(themeValue: string): void {
    if (!ui.previewImage) return;
    ui.previewImage.src = getThemePreview(themeValue);
}

function wireSelectionHighlight(): void {
    document.querySelectorAll<HTMLInputElement>('input[type="radio"]').forEach(radio => {
        radio.addEventListener("change", () => highlightSelected(radio));
    });
}

function highlightSelected(radio: HTMLInputElement): void {
    const fieldset = radio.closest("fieldset");
    if (!fieldset) return;
    fieldset.querySelectorAll("label").forEach(label => label.classList.remove("selected"));
    radio.closest("label")?.classList.add("selected");
}

function syncSelectionHighlights(): void {
    document.querySelectorAll("fieldset").forEach(fieldset => {
        fieldset.querySelectorAll("label").forEach(label => label.classList.remove("selected"));
        const checked = fieldset.querySelector<HTMLInputElement>('input[type="radio"]:checked');
        checked?.closest("label")?.classList.add("selected");
    });
}

initSettings();

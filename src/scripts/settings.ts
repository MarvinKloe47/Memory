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

/**
 * Centralized selectors and element ids used on the settings page.
 */
const DOM = {
    launch: "btn-launch",
    preview: ".prefs__preview",
    summary: ".prefs__summary ul",
    themeInputs: 'input[name="theme"]',
    playerInputs: 'input[name="player"]',
    boardInputs: 'input[name="board"]'
} as const;

/**
 * Mutable draft of the settings form state.
 */
const draft: SettingsDraft = {
    themeValue: null,
    player: null,
    boardSize: null
};

/**
 * Cached DOM references used by the settings page logic.
 */
const ui = {
    launchButton: document.getElementById(DOM.launch) as HTMLButtonElement | null,
    previewImage: document.querySelector<HTMLImageElement>(DOM.preview),
    summaryList: document.querySelector(DOM.summary),
    form: document.querySelector<HTMLFormElement>(".prefs__form"),
    themeRadios: document.querySelectorAll<HTMLInputElement>(DOM.themeInputs),
    playerRadios: document.querySelectorAll<HTMLInputElement>(DOM.playerInputs),
    boardRadios: document.querySelectorAll<HTMLInputElement>(DOM.boardInputs)
};

/**
 * Boots the settings page and wires all interactions.
 */
function initSettings(): void {
    wireFormChange();
    wireLaunch();
    wireThemePreview();
    wireSelectionHighlight();
    refreshUI();
    syncSelectionHighlights();
}

/**
 * Refreshes the settings summary whenever a form control changes.
 */
function wireFormChange(): void {
    ui.form?.addEventListener("change", () => {
        refreshUI();
    });
}

/**
 * Persists the selection and opens the game page.
 */
function wireLaunch(): void {
    ui.launchButton?.addEventListener("click", () => {
        persistSettings();
        window.location.href = "./game.html";
    });
}

/**
 * Stores the selected settings when the form is complete.
 */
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

/**
 * Rebuilds the derived UI from the current form selection.
 */
function refreshUI(): void {
    syncDraftFromForm();
    updatePreview();
    updateSummary();
    updateLaunchState();
}

/**
 * Copies the currently checked form values into the local draft.
 */
function syncDraftFromForm(): void {
    draft.themeValue = getCheckedValue(DOM.themeInputs);
    const playerValue = getCheckedValue(DOM.playerInputs);
    const boardValue = getCheckedValue(DOM.boardInputs);
    draft.player = playerValue ? normalizePlayer(playerValue) : null;
    draft.boardSize = boardValue ? normalizeBoardSize(Number(boardValue)) : null;
}

/**
 * Returns the checked value for a radio-group selector.
 *
 * @param selector Base selector for the radio group.
 * @returns Selected value or null.
 */
function getCheckedValue(selector: string): string | null {
    const input = document.querySelector<HTMLInputElement>(`${selector}:checked`);
    return input?.value ?? null;
}

/**
 * Enables or disables the launch button based on the form state.
 */
function updateLaunchState(): void {
    if (!ui.launchButton) return;
    ui.launchButton.disabled = !isComplete();
}

/**
 * Checks whether all required settings have been selected.
 *
 * @returns True when theme, player and board size are set.
 */
function isComplete(): boolean {
    return Boolean(draft.themeValue && draft.player && draft.boardSize);
}

/**
 * Updates the large preview image for the currently active theme.
 */
function updatePreview(): void {
    if (!ui.previewImage) return;
    ui.previewImage.src = getThemePreview(draft.themeValue);
}

/**
 * Re-renders the summary list on the right side of the settings page.
 */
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

/**
 * Shows a temporary theme preview while the user hovers theme options.
 */
function wireThemePreview(): void {
    ui.themeRadios.forEach(input => {
        const label = input.parentElement as HTMLLabelElement | null;
        if (!label) return;
        label.addEventListener("mouseenter", () => showPreview(input.value));
        label.addEventListener("mouseleave", updatePreview);
    });
}

/**
 * Displays the preview image for a specific theme option.
 *
 * @param themeValue Raw value of the hovered theme option.
 */
function showPreview(themeValue: string): void {
    if (!ui.previewImage) return;
    ui.previewImage.src = getThemePreview(themeValue);
}

/**
 * Adds visual highlight handling to all radio inputs.
 */
function wireSelectionHighlight(): void {
    document.querySelectorAll<HTMLInputElement>('input[type="radio"]').forEach(radio => {
        radio.addEventListener("change", () => highlightSelected(radio));
    });
}

/**
 * Marks the selected label inside the radio's fieldset.
 *
 * @param radio Selected radio input.
 */
function highlightSelected(radio: HTMLInputElement): void {
    const fieldset = radio.closest("fieldset");
    if (!fieldset) return;
    fieldset.querySelectorAll("label").forEach(label => label.classList.remove("selected"));
    radio.closest("label")?.classList.add("selected");
}

/**
 * Rebuilds all selected label states from the current form values.
 */
function syncSelectionHighlights(): void {
    document.querySelectorAll("fieldset").forEach(fieldset => {
        fieldset.querySelectorAll("label").forEach(label => label.classList.remove("selected"));
        const checked = fieldset.querySelector<HTMLInputElement>('input[type="radio"]:checked');
        checked?.closest("label")?.classList.add("selected");
    });
}

document.addEventListener("DOMContentLoaded", initSettings, { once: true });

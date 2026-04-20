import "../styles/style.scss";

import {
    SettingsDraft,
    getThemeKey,
    getThemeLabel,
    getThemePreview,
    normalizeBoardSize,
    normalizePlayer,
    writeStoredSettings
} from "./core/game-settings";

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
    themeRadios: document.querySelectorAll<HTMLInputElement>(DOM.themeInputs),
    playerRadios: document.querySelectorAll<HTMLInputElement>(DOM.playerInputs),
    boardRadios: document.querySelectorAll<HTMLInputElement>(DOM.boardInputs)
};

function initSettings(): void {
    bindRadios(ui.themeRadios, value => {
        draft.themeValue = value;
        refreshUI();
    });
    bindRadios(ui.playerRadios, value => {
        draft.player = normalizePlayer(value);
        refreshUI();
    });
    bindRadios(ui.boardRadios, value => {
        draft.boardSize = normalizeBoardSize(Number(value));
        refreshUI();
    });
    wireLaunch();
    wireThemePreview();
    wireSelectionHighlight();
    refreshUI();
}

function bindRadios(inputs: NodeListOf<HTMLInputElement>, onPick: (value: string) => void): void {
    inputs.forEach(input => {
        input.addEventListener("change", () => onPick(input.value));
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
    updatePreview();
    updateSummary();
    updateLaunchState();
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

initSettings();

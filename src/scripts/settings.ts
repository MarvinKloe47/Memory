import "../styles/style.scss";

export {};

interface GameSettings {
    theme: string | null;
    player: string | null;
    boardSize: number | null;
}

const state: GameSettings = {
    theme: null,
    player: null,
    boardSize: null
};

const refs = {
    launchButton: document.getElementById("btn-launch") as HTMLButtonElement | null,
    previewImage: document.querySelector<HTMLImageElement>(".prefs__preview"),
    summaryList: document.querySelector(".prefs__summary ul"),
    themeRadios: document.querySelectorAll<HTMLInputElement>('input[name="theme"]'),
    playerRadios: document.querySelectorAll<HTMLInputElement>('input[name="player"]'),
    boardRadios: document.querySelectorAll<HTMLInputElement>('input[name="board"]')
};

const themeMeta: Record<string, { preview: string; key: string }> = {
    CodeVibesTheme: { preview: new URL("../assets/themeIT.svg", import.meta.url).href, key: "it" },
    GamingTheme: { preview: new URL("../assets/themeGaming.svg", import.meta.url).href, key: "game" },
    DAProjectsTheme: { preview: new URL("../assets/themeDA.svg", import.meta.url).href, key: "da" },
    FoodsTheme: { preview: new URL("../assets/themeFood.svg", import.meta.url).href, key: "food" }
};

function boot(): void {
    bindRadioGroup(refs.themeRadios, value => {
        state.theme = value;
        refresh();
    });
    bindRadioGroup(refs.playerRadios, value => {
        state.player = value;
        refresh();
    });
    bindRadioGroup(refs.boardRadios, value => {
        state.boardSize = Number(value);
        refresh();
    });
    wireLaunchButton();
    wireRadioHighlights();
    wireThemeHover();
    refresh();
}

function bindRadioGroup(
    inputs: NodeListOf<HTMLInputElement>,
    onPick: (value: string) => void
): void {
    inputs.forEach(input => {
        input.addEventListener("change", () => onPick(input.value));
    });
}

function wireLaunchButton(): void {
    refs.launchButton?.addEventListener("click", () => {
        persistSettings();
        window.location.href = "./game.html";
    });
}

function persistSettings(): void {
    if (!state.theme || !state.player || !state.boardSize) return;
    const meta = themeMeta[state.theme];
    if (!meta) return;
    sessionStorage.setItem(
        "gameSettings",
        JSON.stringify({ ...state, theme: meta.key })
    );
}

function refresh(): void {
    renderPreview();
    renderSummary();
    toggleLaunch();
}

function toggleLaunch(): void {
    if (!refs.launchButton) return;
    refs.launchButton.disabled = !isReady();
}

function isReady(): boolean {
    return Boolean(state.theme && state.player && state.boardSize);
}

function renderPreview(): void {
    if (!refs.previewImage) return;
    const themeKey = state.theme;
    const meta = themeKey ? themeMeta[themeKey] : undefined;
    refs.previewImage.src = meta ? meta.preview : "";
}

function renderSummary(): void {
    if (!refs.summaryList) return;
    const themeText = state.theme ? prettifyTheme(state.theme) : "Theme";
    const playerText = state.player ? `${state.player} Player` : "Player";
    const boardText = state.boardSize ? `Board-${state.boardSize} Cards` : "Board size";

    refs.summaryList.innerHTML = `
        <li>${themeText}</li>
        <li>${playerText}</li>
        <li>${boardText}</li>
    `;
}

function prettifyTheme(name: string): string {
    return name.replace(/([A-Z])/g, " $1").trim();
}

function wireThemeHover(): void {
    refs.themeRadios.forEach(input => {
        const label = input.parentElement as HTMLLabelElement | null;
        if (!label) return;
        label.addEventListener("mouseenter", () => showHoverPreview(input.value));
        label.addEventListener("mouseleave", restorePreview);
    });
}

function showHoverPreview(themeKey: string): void {
    if (!refs.previewImage) return;
    const meta = themeMeta[themeKey];
    if (!meta) return;
    refs.previewImage.src = meta.preview;
}

function restorePreview(): void {
    renderPreview();
}

function wireRadioHighlights(): void {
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

export function startSettings(): void {
    boot();
}

startSettings();

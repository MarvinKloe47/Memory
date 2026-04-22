import type { GameSettings } from "./core/game-settings.js";
import {
    normalizeBoardSize,
    readStoredSettings
} from "./core/game-settings.js";

export {};

/**
 * Mutable runtime state for a single game session.
 */
interface GameState {
    deck: number[];
    pickA: HTMLButtonElement | null;
    pickB: HTMLButtonElement | null;
    locked: boolean;
    matches: number;
    activePlayer: "Blue" | "Orange";
    scoreBlue: number;
    scoreOrange: number;
}

let config: GameSettings;
let round: GameState;
let board: HTMLElement | null = null;
let peekMode = false;

/**
 * Cached DOM references used by the game page.
 */
const dom = {
    modal: document.getElementById("exit-modal") as HTMLDialogElement,
    exitTrigger: document.getElementById("exit-trigger") as HTMLButtonElement,
    cancelExit: document.getElementById("dialog-cancel") as HTMLButtonElement,
    confirmExit: document.getElementById("dialog-confirm") as HTMLButtonElement,
    blueScore: document.getElementById("tally-blue") as HTMLSpanElement,
    orangeScore: document.getElementById("tally-orange") as HTMLSpanElement,
    turnIcon: document.getElementById("turn-icon") as HTMLImageElement
};

/**
 * Resolves the game board element used for rendering cards.
 */
function initBoard(): void {
    board = document.getElementById("board");
    if (!board) throw new Error("Board not found");
}

/**
 * Applies the correct grid class for the selected board size.
 */
function applyGridClass(): void {
    if (!board) return;
    board.classList.remove("arena__grid--16", "arena__grid--24", "arena__grid--36");
    const safeSize = normalizeBoardSize(config.boardSize);
    board.classList.add(`arena__grid--${safeSize}`);
}

/**
 * Creates a shuffled deck with pairs for the requested board size.
 *
 * @param size Total number of cards that should be rendered.
 * @returns Shuffled deck containing matching pairs.
 */
function createDeck(size: number): number[] {
    const ids = Array.from({ length: size / 2 }, (_, i) => i + 1);
    const deck = [...ids, ...ids];
    return deck.sort(() => Math.random() - 0.5);
}

/**
 * Creates the initial round state from the current settings.
 */
function initState(): void {
    round = {
        deck: createDeck(config.boardSize),
        pickA: null,
        pickB: null,
        locked: false,
        matches: 0,
        activePlayer: config.player as "Blue" | "Orange",
        scoreBlue: 0,
        scoreOrange: 0
    };
}

/**
 * Renders the current deck into clickable card buttons.
 */
function renderBoard(): void {
    if (!board) return;
    const cards = round.deck.map(createCardElement);
    board.replaceChildren(...cards);
}

/**
 * Creates a single card button for the board.
 *
 * @param id Card image identifier.
 * @returns Fully prepared tile button.
 */
function createCardElement(id: number): HTMLButtonElement {
    const card = document.createElement("button");
    card.type = "button";
    card.className = `tile tile--${config.theme}-${id}`;
    card.dataset.image = String(id);
    card.append(createCardCore());
    return card;
}

/**
 * Creates the inner wrapper containing both tile faces.
 *
 * @returns Tile core wrapper.
 */
function createCardCore(): HTMLDivElement {
    const inner = document.createElement("div");
    inner.className = "tile__core";
    inner.append(createCardFace("front"), createCardFace("back"));
    return inner;
}

/**
 * Creates one face for a memory tile.
 *
 * @param side Visual side that should be rendered.
 * @returns Tile face element.
 */
function createCardFace(side: "front" | "back"): HTMLDivElement {
    const face = document.createElement("div");
    face.className = `tile__face tile__face--${side}`;
    return face;
}

/**
 * Attaches a single delegated click handler to the board.
 */
function addCardEvents(): void {
    board?.addEventListener("click", handleBoardClick);
}

/**
 * Handles delegated clicks on memory tiles.
 *
 * @param event Click event bubbling from the board.
 */
function handleBoardClick(event: Event): void {
    const target = event.target as HTMLElement;
    const card = target.closest(".tile") as HTMLButtonElement | null;
    if (!canFlipCard(card)) return;
    flipCard(card);
}

/**
 * Checks whether a card is allowed to flip.
 *
 * @param card Candidate tile button.
 * @returns True when the click should be processed.
 */
function canFlipCard(card: HTMLButtonElement | null): card is HTMLButtonElement {
    return Boolean(card && !round.locked && card !== round.pickA);
}

/**
 * Flips the card and advances the pick state.
 *
 * @param card Tile button selected by the player.
 */
function flipCard(card: HTMLButtonElement): void {
    card.classList.add("is-flipped");
    if (!round.pickA) {
        round.pickA = card;
        return;
    }
    round.pickB = card;
    checkMatch();
}

/**
 * Updates the current player icon shown in the header.
 */
function updatePlayerDisplay(): void {
    if (!dom.turnIcon) return;
    const blueIcon = new URL("../assets/currentBlue.svg", import.meta.url).href;
    const orangeIcon = new URL("../assets/currentOrange.svg", import.meta.url).href;
    if (round.activePlayer === "Blue") {
        dom.turnIcon.src = blueIcon;
        dom.turnIcon.alt = "Blue Player";
    } else {
        dom.turnIcon.src = orangeIcon;
        dom.turnIcon.alt = "Orange Player";
    }
}

/**
 * Compares the two selected cards and dispatches the result.
 */
function checkMatch(): void {
    const match = round.pickA!.dataset.image === round.pickB!.dataset.image;
    match ? disableCards() : unflipCards();
}

/**
 * Writes the live score values into the header.
 */
function updateScore(): void {
    if (dom.blueScore) dom.blueScore.textContent = round.scoreBlue.toString();
    if (dom.orangeScore) dom.orangeScore.textContent = round.scoreOrange.toString();
}

/**
 * Locks matched cards in place and awards a point to the active player.
 */
function disableCards(): void {
    round.pickA!.style.pointerEvents = "none";
    round.pickB!.style.pointerEvents = "none";
    if (round.activePlayer === "Blue") round.scoreBlue++;
    else round.scoreOrange++;
    updateScore();
    round.matches++;
    if (round.matches === config.boardSize / 2) endGame();
    resetTurn();
}

/**
 * Flips unmatched cards back and hands the turn to the other player.
 */
function unflipCards(): void {
    round.locked = true;
    setTimeout(() => {
        round.pickA!.classList.remove("is-flipped");
        round.pickB!.classList.remove("is-flipped");
        round.activePlayer = round.activePlayer === "Blue" ? "Orange" : "Blue";
        updatePlayerDisplay();
        resetTurn();
    }, 1000);
}

/**
 * Clears the temporary selection state for the next turn.
 */
function resetTurn(): void {
    round.pickA = null;
    round.pickB = null;
    round.locked = false;
}

/**
 * Finalizes the round, stores the result and opens the game-over screen.
 */
function endGame(): void {
    const winner =
        round.scoreBlue > round.scoreOrange
            ? "Blue"
            : round.scoreOrange > round.scoreBlue
            ? "Orange"
            : "Draw";
    sessionStorage.setItem("winner", winner);
    sessionStorage.setItem("blueScore", round.scoreBlue.toString());
    sessionStorage.setItem("orangeScore", round.scoreOrange.toString());
    window.location.href = "./game-over.html";
}

/**
 * Toggles a reveal mode when the user presses the C key.
 */
function initCheatMode(): void {
    document.addEventListener("keydown", e => {
        if (e.key === "c") {
            peekMode = !peekMode;

            document.querySelectorAll<HTMLButtonElement>(".tile").forEach(card => {
                card.classList.toggle("cheat-reveal", peekMode);
            });
        }
    });
}

/**
 * Wires the exit dialog controls in the sticky header.
 */
function initDialogEvents(): void {
    dom.exitTrigger?.addEventListener("click", () => dom.modal.showModal());
    dom.cancelExit?.addEventListener("click", () => dom.modal.close());
    dom.confirmExit?.addEventListener("click", () => {
        window.location.href = "./settings.html";
    });
}

/**
 * Boots the complete game page using the stored settings.
 */
function initGame(): void {
    config = readStoredSettings();
    document.body.classList.add(`theme--${config.theme}`);
    initBoard();
    applyGridClass();
    initState();
    updatePlayerDisplay();
    renderBoard();
    addCardEvents();
    initDialogEvents();
    initCheatMode();
}

/**
 * Public entry point for the game page.
 */
export function startGame(): void {
    initGame();
}

document.addEventListener("DOMContentLoaded", startGame, { once: true });

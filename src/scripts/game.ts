import type { GameSettings } from "./core/game-settings.js";
import {
    normalizeBoardSize,
    readStoredSettings
} from "./core/game-settings.js";

export {};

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
 * Initializes the game field container.
 */
function initBoard(): void {
    board = document.getElementById("board");
    if (!board) throw new Error("Board not found");
}

/**
 * Applies the correct grid layout class.
 */
function applyGridClass(): void {
    if (!board) return;
    board.classList.remove("arena__grid--16", "arena__grid--24", "arena__grid--36");
    const safeSize = normalizeBoardSize(config.boardSize);
    board.classList.add(`arena__grid--${safeSize}`);
}

/**
 * Creates a shuffled deck of card IDs.
 */
function createDeck(size: number): number[] {
    const ids = Array.from({ length: size / 2 }, (_, i) => i + 1);
    const deck = [...ids, ...ids];
    return deck.sort(() => Math.random() - 0.5);
}

/**
 * Initializes the game state.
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
 * Renders the game board.
 */
function renderBoard(): void {
    if (!board) return;
    const fragment = document.createDocumentFragment();
    round.deck.forEach(id => {
        const card = document.createElement("button");
        card.type = "button";
        card.className = `tile tile--${config.theme}-${id}`;
        card.dataset.image = String(id);

        const inner = document.createElement("div");
        inner.className = "tile__core";

        const front = document.createElement("div");
        front.className = "tile__face tile__face--front";

        const back = document.createElement("div");
        back.className = "tile__face tile__face--back";

        inner.append(front, back);
        card.append(inner);
        fragment.append(card);
    });
    board.replaceChildren(fragment);
}

/**
 * Adds card click handling.
 */
function addCardEvents(): void {
    if (!board) return;
    board.addEventListener("click", e => {
        const card = (e.target as HTMLElement).closest(".tile") as HTMLButtonElement;
        if (!card || round.locked || card === round.pickA) return;
        card.classList.add("is-flipped");
        if (!round.pickA) {
            round.pickA = card;
            return;
        }
        round.pickB = card;
        checkMatch();
    });
}

/**
 * Updates the current player icon.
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
 * Checks if the selected cards match.
 */
function checkMatch(): void {
    const match = round.pickA!.dataset.image === round.pickB!.dataset.image;
    match ? disableCards() : unflipCards();
}

/**
 * Updates the score display.
 */
function updateScore(): void {
    if (dom.blueScore) dom.blueScore.textContent = round.scoreBlue.toString();
    if (dom.orangeScore) dom.orangeScore.textContent = round.scoreOrange.toString();
}

/**
 * Handles a successful match.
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
 * Handles a failed match.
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
 * Resets temporary card selection.
 */
function resetTurn(): void {
    round.pickA = null;
    round.pickB = null;
    round.locked = false;
}

/**
 * Ends the game and stores results.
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
 * Enables cheat mode.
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
 * Initializes dialog events.
 */
function initDialogEvents(): void {
    dom.exitTrigger?.addEventListener("click", () => dom.modal.showModal());
    dom.cancelExit?.addEventListener("click", () => dom.modal.close());
    dom.confirmExit?.addEventListener("click", () => {
        window.location.href = "./settings.html";
    });
}

/**
 * Private initializer for the game page.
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

startGame();

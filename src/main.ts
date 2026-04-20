import "./styles/style.scss";

const SETTINGS_URL = "./settings.html";
const BUTTON_ID = "btn-settings";

function initHome(): void {
    const button = document.getElementById(BUTTON_ID);
    if (!button) return;
    button.addEventListener("click", () => {
        window.location.href = SETTINGS_URL;
    });
}

initHome();
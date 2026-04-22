import "./styles/style.scss";

/**
 * Primary settings button shown on the landing page.
 */
const settingsButton = document.getElementById("btn-settings");

settingsButton?.addEventListener("click", () => {
	window.location.href = "./pages/settings.html";
});


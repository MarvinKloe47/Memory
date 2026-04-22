import "./styles/style.scss";

const settingsButton = document.getElementById("btn-settings");

settingsButton?.addEventListener("click", () => {
	window.location.href = "./pages/settings.html";
});


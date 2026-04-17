import "./styles/style.scss";

const app = document.querySelector<HTMLDivElement>("#app");

if (!app) {
	throw new Error("App root #app was not found.");
}

app.innerHTML = `
	<main class="home">
		<img
			class="home__controller"
			src="/src/assets/stadia_controller.png"
			alt=""
			aria-hidden="true"
		/>

		<section class="hero" aria-label="Memory game start section">
			<p class="hero__eyebrow">It's play time.</p>
			<h1 class="hero__title">Ready to play?</h1>

			<button class="hero__play" type="button" aria-label="Start game">
				<span class="hero__playLabel">Play</span>
			</button>
		</section>
	</main>
`;
// Warhammer 40.000 (Imperium Maledictum, Wrath & Glory): Rot, Zahnrad
import { zacken } from "./zacken.mjs";

export default {
	name: "warhammer", bezeichnung: "Warhammer 40k", systeme: ["impmal", "wrath-and-glory"], css: true,
	titel: "Warhammer 40.000", untertitel: "Im grimmen Dunkel der fernen Zukunft", farbe: "#e0482f", dunkel: "#2a0f0b",
	// Zahnrad mit zwölf Zähnen
	symbol: `<svg viewBox="-50 -50 100 100" aria-hidden="true">
		<defs><rect id="splash-zahn" x="-6" y="-48" width="12" height="14" rx="1.5"/></defs>
		<circle r="30" fill="none" stroke="currentColor" stroke-width="16"/>${zacken(12, "splash-zahn")}</svg>`,
	ende: "⚙️ Der Maschinengeist ist besänftigt. Für den Imperator!",
	// Banner "Spielleiter lädt" (scripts/spielleiter-laedt.js), beim Einschalten zufällig einer
	spielleiter: ["Spielleiter lädt den Maschinengeist …", "Spielleiter lädt den Bolter nach …", "Spielleiter lädt die Litanei des Ladens …", "Spielleiter lädt Formulare des Administratums …", "Spielleiter lädt Weihrauch-Treiber …", "Spielleiter lädt Häresie-Filter …", "Spielleiter lädt Servoschädel …", "Spielleiter lädt Purity Seals …"],
	texte: [
		"📜 Die Litanei der Ladezeit wird rezitiert.",
		"⚙️ Maschinengeist wird mit heiligen Ölen besänftigt.",
		"🕯️ Ein Servoschädel sucht die Szene.",
		"☠️ Ketzerei im Chatverlauf entdeckt. Inquisition informiert.",
		"🎲 Der Imperator beschützt. Die Würfel nicht.",
		"🌀 Warp-Sturm: Der Navigator meldet Verzögerung.",
		"🛡️ Formular in dreifacher Ausfertigung eingereicht.",
		"📡 Astropath bestätigt den Ladevorgang. Irgendwann."
	]
};

// Shadowrun 5e: Neon-Cyan, Matrix-Leiterbahnen
import { zacken } from "./zacken.mjs";

export default {
	name: "shadowrun", bezeichnung: "Shadowrun", systeme: ["shadowrun5e"], css: true,
	titel: "Shadowrun", untertitel: "Verbindung zur Matrix", farbe: "#19e6ff", dunkel: "#0b1f2a",
	// Matrix: gestrichelter Ring, sechs Leiterbahnen mit Lötpunkt
	symbol: `<svg viewBox="-50 -50 100 100" aria-hidden="true">
		<defs><g id="splash-bahn"><path d="M0 -21 V-31 L9 -40 V-42" fill="none" stroke="currentColor" stroke-width="3" stroke-linejoin="round"/><circle cx="9" cy="-45" r="3.5"/></g></defs>
		<circle r="27" fill="none" stroke="currentColor" stroke-width="2.5" stroke-dasharray="9 5"/>${zacken(6, "splash-bahn")}</svg>`,
	ende: "🕶️ Der Run läuft. Pass auf dich auf, Chummer!",
	// Banner "Spielleiter lädt" (scripts/spielleiter-laedt.js), beim Einschalten zufällig einer
	spielleiter: ["Spielleiter lädt Matrix-Daten …", "Spielleiter lädt Kommlink-Firmware …", "Spielleiter lädt Herrn Schmidt …", "Spielleiter lädt Würfelpools …", "Spielleiter lädt Edge nach …", "Spielleiter lädt Nuyen.gif …", "Spielleiter lädt Drachenpolitik …", "Spielleiter lädt Spinnen-Overwatch …"],
	texte: [
		"💻 Decker im Host … Overwatch steigt.",
		"🕶️ Mr. Johnson lächelt. Das ist nie gut.",
		"💴 Nuyen werden gezählt. Der Schieber zählt mit.",
		"🧪 Essenz wird geprüft: 0,8. Noch Mensch? Geht so.",
		"🎲 Würfelpool 14: zwei Erfolge, fünf Einsen.",
		"🔥 Der Magier hat Entzug. Schon wieder.",
		"🐉 Lofwyr hat ein Auge auf diesen Run.",
		"🚗 GridGuide umgangen. Kurzzeitig legal."
	]
};

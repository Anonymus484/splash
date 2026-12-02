// Neutral: für alle Systeme ohne eigenes Thema und Rückfall bei unbekanntem System
import { zacken } from "./zacken.mjs";

export default {
	name: "neutral", bezeichnung: "Neutral", systeme: [],
	titel: "Foundry VTT", untertitel: "Die Welt wird geladen", farbe: "#ff8c3a", dunkel: "#2a1a10",
	// Kompassrose: vier lange, vier kurze Strahlen
	symbol: `<svg viewBox="-50 -50 100 100" aria-hidden="true">
		<defs><path id="splash-lang" d="M0 -47 L7 -21 A22 22 0 0 0 -7 -21 Z"/><path id="splash-kurz" d="M0 -34 L5 -21 A22 22 0 0 0 -5 -21 Z" transform="rotate(45)"/></defs>
		${zacken(4, "splash-lang")}${zacken(4, "splash-kurz")}</svg>`,
	ende: "🎲 Alles geladen. Viel Spaß!",
	// Banner "Spielleiter lädt" (scripts/spielleiter-laedt.js), beim Einschalten zufällig einer
	spielleiter: ["Spielleiter lädt …", "Spielleiter lädt Notizen …", "Spielleiter lädt Snacks …", "Spielleiter lädt Improvisation …", "Spielleiter lädt Zufallsbegegnungen …", "Spielleiter lädt NSC-Namen … Bob, Bob, Bob …", "Spielleiter lädt die Karte, die er vergessen hat …", "Spielleiter lädt Konsequenzen …"],
	texte: [
		"📜 Validiere Items. Einzeln. Mit Stempel.",
		"🐉 Weckt die Gegner. Leise, sie beißen.",
		"🎲 Würfel werden gezinkt … äh, kalibriert.",
		"⚰️ Exhumiere alte Chatnachrichten …",
		"🧙 Der Spielleiter hat alles im Griff. Angeblich.",
		"🗺️ Karten werden entrollt …"
	]
};

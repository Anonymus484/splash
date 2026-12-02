// Dungeons & Dragons 5e: Drachenrot, Wappenschild
export default {
	name: "dnd5e", bezeichnung: "D&D 5e", systeme: ["dnd5e"],
	titel: "Dungeons & Dragons", untertitel: "Das Abenteuer beginnt", farbe: "#d1342f", dunkel: "#2a0e0d",
	// Wappenschild; die Aussparung in der Mitte bleibt dem Auge
	symbol: `<svg viewBox="-50 -50 100 100" aria-hidden="true">
		<path fill-rule="evenodd" d="M-32 -40 H32 V-2 C32 22 16 37 0 46 C-16 37 -32 22 -32 -2 Z M0 -20 A20 20 0 1 0 0 20 A20 20 0 1 0 0 -20 Z"/></svg>`,
	ende: "🐉 Würfelt Initiative. Viel Spaß!",
	// Banner "Spielleiter lädt" (scripts/spielleiter-laedt.js), beim Einschalten zufällig einer
	spielleiter: ["Spielleiter lädt das Monster Manual …", "Spielleiter lädt Vergessene Reiche nach …", "Spielleiter lädt den Spielleiterschirm …", "Spielleiter lädt Inspiration …", "Spielleiter lädt Todesrettungswürfe …", "Spielleiter lädt Zauberplätze …", "Spielleiter lädt den kritischen Treffer …", "Spielleiter lädt eine Taverne, in der alles beginnt …"],
	texte: [
		"🎲 Würfle Initiative … mit Geschicklichkeit.",
		"🐉 Der Drache zählt seinen Hort. Zweimal.",
		"🧙 Zauberplätze werden aufgefüllt. Rastet lieber lang.",
		"🍺 Die Gruppe trifft sich in einer Taverne. Natürlich.",
		"💀 Todesrettungswurf … eins … zwei … Hat jemand Heilung?",
		"🗡️ Hinterhältiger Angriff wird berechnet. Mit Vorteil.",
		"📜 Validiere Gegenstände. Einzeln. Mit Stempel.",
		"🗺️ Die Vergessenen Reiche sind groß. Wir laden noch."
	]
};

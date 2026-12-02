// Pathfinder 2e: Gold, W20

export default {
	name: "pathfinder", bezeichnung: "Pathfinder", systeme: ["pf2e"], css: true,
	titel: "Pathfinder", untertitel: "Golarion erwacht", farbe: "#e8b84a", dunkel: "#2a2110",
	// W20: Sechseck in Akzentfarbe, Facetten unterschiedlich abgedunkelt (Licht von oben links),
	// helle Kanten. Das Auge sitzt auf der Frontfläche. fill="none" nur an Kindern: am <svg> würde
	// es von der CSS-Regel .zeichen svg { fill } überschrieben.
	symbol: `<svg viewBox="-50 -50 100 100" aria-hidden="true" stroke-linejoin="round">
		<path d="M0 -46 L39.8 -23 L39.8 23 L0 46 L-39.8 23 L-39.8 -23 Z"/>
		<g fill="#000">
			<path d="M0 -28 L24.2 14 L39.8 -23 Z" fill-opacity="0.2"/>
			<path d="M24.2 14 L-24.2 14 L0 46 Z" fill-opacity="0.38"/>
			<path d="M-24.2 14 L0 -28 L-39.8 -23 Z" fill-opacity="0.08"/>
			<path d="M0 -28 L-39.8 -23 L0 -46 Z" fill-opacity="0.12"/>
			<path d="M0 -28 L0 -46 L39.8 -23 Z" fill-opacity="0.24"/>
			<path d="M24.2 14 L39.8 -23 L39.8 23 Z" fill-opacity="0.45"/>
			<path d="M24.2 14 L39.8 23 L0 46 Z" fill-opacity="0.55"/>
			<path d="M-24.2 14 L0 46 L-39.8 23 Z" fill-opacity="0.48"/>
			<path d="M-24.2 14 L-39.8 23 L-39.8 -23 Z" fill-opacity="0.3"/>
		</g>
		<g fill="none" stroke="#fff" stroke-opacity="0.35" stroke-width="1.2">
			<path d="M0 -28 L24.2 14 L-24.2 14 Z"/>
			<path d="M0 -28 L0 -46 M0 -28 L39.8 -23 M0 -28 L-39.8 -23 M24.2 14 L39.8 -23 M24.2 14 L39.8 23 M24.2 14 L0 46 M-24.2 14 L0 46 M-24.2 14 L-39.8 23 M-24.2 14 L-39.8 -23"/>
		</g>
		<path d="M0 -46 L39.8 -23 L39.8 23 L0 46 L-39.8 23 L-39.8 -23 Z" fill="none" stroke="#fff" stroke-opacity="0.5" stroke-width="2"/></svg>`,
	ende: "⚔️ Würfelt Initiative. Viel Spaß!",
	// Banner "Spielleiter lädt" (scripts/spielleiter-laedt.js), beim Einschalten zufällig einer
	spielleiter: ["Spielleiter lädt das Bestiarium …", "Spielleiter lädt Golarion nach …", "Spielleiter lädt die Regel fürs Ringen …", "Spielleiter lädt Erfahrungspunkte …", "Spielleiter lädt drei Aktionen …", "Spielleiter lädt Errata …", "Spielleiter lädt den kritischen Fehlschlag …", "Spielleiter lädt Goblin-Lieder …"],
	texte: [
		"🎲 Würfle Initiative … mit Wahrnehmung, natürlich.",
		"⚔️ Drei Aktionen, ein Plan, keine Reaktion übrig.",
		"📜 Validiere Merkmale. Einzeln. Mit Stempel.",
		"🐉 Der Drache zählt seinen Hort. Zweimal.",
		"🧙 Der Zauberer hat vorbereitet. Die falschen Zauber, wie immer.",
		"🎯 Mehrfachangriff wird berechnet: −5, −10, Ausreden.",
		"💀 Sterbend 1 … Sterbend 2 … Hat jemand Heilung?",
		"🗺️ Absalom ist groß. Sehr groß. Wir laden noch."
	]
};

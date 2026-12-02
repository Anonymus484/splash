const ALT = "foundry-splash.";
const NEU = "splash.";

try {
	for (const schluessel of Object.keys(localStorage)) {
		if (!schluessel.startsWith(ALT)) continue;
		const neu = NEU + schluessel.slice(ALT.length);
		if (localStorage.getItem(neu) === null) localStorage.setItem(neu, localStorage.getItem(schluessel));
	}
} catch {}

Hooks.once("ready", async () => {
	if (!game.users.activeGM?.isSelf) return;
	const welt = game.settings.storage.get("world");
	const vorhanden = new Set(welt.map((s) => s.key));
	const daten = welt.filter((s) => s.key.startsWith(ALT))
		.map((s) => ({ key: NEU + s.key.slice(ALT.length), value: s._source.value }))
		.filter((d) => !vorhanden.has(d.key));
	if (!daten.length) return;
	try {
		await foundry.documents.Setting.createDocuments(daten);
		console.log(`splash | ${daten.length} Einstellungen von foundry-splash übernommen: ${daten.map((d) => d.key).join(", ")}`);
	} catch (err) {
		console.error("splash | Übernahme der Einstellungen von foundry-splash fehlgeschlagen", err);
	}
});

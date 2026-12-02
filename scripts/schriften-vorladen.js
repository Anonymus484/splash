const MODUL = "splash";
const SPIEGEL = `${MODUL}.schriftenVorladen`;
const FC = foundry.applications.settings.menus.FontConfig;

const vorrat = new Map();
const zugeteilt = new WeakMap();
let aktiv = true;
let uebergeben = 0;

const schluessel = (family, font) => `${family}|${JSON.stringify(font)}`;

function vorladen(definitionen) {
	if (!aktiv) return;
	for (const [family, def] of Object.entries(definitionen ?? {})) {
		for (const font of def?.fonts ?? []) {
			const k = schluessel(family, font);
			if (vorrat.has(k) || !Array.isArray(font.urls)) continue;
			const face = FC._createFontFace(family, font);
			vorrat.set(k, face);
			face.load().catch(() => {});
		}
	}
}

const originalLoadFont = FC.loadFont;
FC.loadFont = function(family, definition, options={}) {
	if (aktiv && ((options.document ?? window.document) === window.document)) {
		for (const font of definition?.fonts ?? []) {
			const k = schluessel(family, font);
			const face = vorrat.get(k);
			if (!face) continue;
			vorrat.delete(k);
			zugeteilt.set(font, face);
		}
	}
	return originalLoadFont.call(this, family, definition, options);
};

const originalCreateFontFace = FC._createFontFace;
FC._createFontFace = function(family, definition) {
	const face = zugeteilt.get(definition);
	if (!face) return originalCreateFontFace.call(this, family, definition);
	zugeteilt.delete(definition);
	uebergeben++;
	return face;
};

try { aktiv = localStorage.getItem(SPIEGEL) !== "false"; } catch {}
vorladen(CONFIG.fontDefinitions);

Hooks.once("init", () => {
	game.settings.register(MODUL, "schriftenVorladen", {
		name: "Schriften vorladen",
		hint: "Fordert alle Schriftdateien gleichzeitig und schon beim Seitenaufruf an, statt nacheinander kurz vor dem Spielfeld. " +
			"Gilt pro Browser und wirkt ab dem nächsten Laden der Welt.",
		scope: "world", config: true, type: Boolean, default: true
	});
	const ein = game.settings.get(MODUL, "schriftenVorladen");
	try { localStorage.setItem(SPIEGEL, String(ein)); } catch {}
	if (!ein) { aktiv = false; vorrat.clear(); return; }
	aktiv = true;
	vorladen(CONFIG.fontDefinitions);
});

Hooks.once("i18nInit", () => vorladen(game.settings.get("core", FC.SETTING)));

Hooks.once("ready", () => {
	if (aktiv) console.log(`${MODUL} | Schriften vorgeladen: ${uebergeben} an Foundry übergeben, ${vorrat.size} nicht abgerufen.`);
});

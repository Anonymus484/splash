import { istGesperrt, sperre } from "./fenster-sperre.js";

const MODUL = "splash";
const schluessel = () => `${MODUL}.fenster.${game.world.id}.${game.user.id}`;

const lies = (s) => { try { return JSON.parse(localStorage.getItem(s)); } catch { return null; } };
const schreibe = (s, wert) => { try { localStorage.setItem(s, JSON.stringify(wert)); } catch {} };
const entferne = (s) => { try { localStorage.removeItem(s); } catch {} };

const aktiv = () => { try { return game.settings.get(MODUL, "fensterBehalten"); } catch { return false; } };

function erfasse(app) {
	const doc = app.document;
	if (!doc?.uuid || (doc.sheet !== app)) return null;
	if (!app.rendered) return null;
	const v2 = app instanceof foundry.applications.api.ApplicationV2;
	const { left, top, width, height } = app.position;
	const z = Number(app.element instanceof HTMLElement ? app.element.style.zIndex : app.element?.[0]?.style.zIndex) || 0;
	const eintrag = { uuid: doc.uuid, v2, position: { left, top, width, height }, z, minimiert: v2 ? app.minimized : !!app._minimized, gesperrt: istGesperrt(app) };
	if (v2 && (doc.documentName === "JournalEntry") && app.pageId) Object.assign(eintrag, { pageId: app.pageId, mode: app.mode });
	return eintrag;
}

function merken() {
	if (!game.ready || !aktiv()) return;
	const apps = [...foundry.applications.instances.values(), ...Object.values(ui.windows ?? {})];
	const liste = apps.map((app) => { try { return erfasse(app); } catch { return null; } }).filter(Boolean);
	if (liste.length) schreibe(schluessel(), liste.sort((a, b) => a.z - b.z));
	else entferne(schluessel());
}

async function oeffnen() {
	const liste = lies(schluessel());
	entferne(schluessel());
	if (!aktiv() || !Array.isArray(liste)) return;
	for (const e of liste) {
		try {
			const doc = await fromUuid(e.uuid);
			const sheet = doc?.sheet;
			if (!sheet || (sheet.isVisible === false)) continue;
			if (sheet instanceof foundry.applications.api.ApplicationV2) {
				const optionen = { force: true, position: e.position };
				if (e.pageId && doc.pages?.has(e.pageId)) Object.assign(optionen, { pageId: e.pageId, mode: e.mode });
				await sheet.render(optionen);
			} else {
				await sheet._render(true, e.position).catch((err) => { sheet._state = Application.RENDER_STATES.ERROR; throw err; });
			}
			if (e.gesperrt) sperre(sheet, true);
			if (e.minimiert) await sheet.minimize();
		} catch (err) { console.warn(`🌀 [Fenster behalten] ${e.uuid} nicht geöffnet:`, err); }
	}
}

Hooks.once("init", () => {
	game.settings.register(MODUL, "fensterBehalten", {
		name: "Fenster beim Neuladen behalten",
		hint: "Öffnet nach dem Neuladen die Dokumentfenster (Charakterbögen, Gegenstände, Journale …) wieder, " +
			"die vorher offen waren, mit Position und Größe. Gemerkt wird je Browser.",
		scope: "client", config: true, type: Boolean, default: true
	});
});

window.addEventListener("pagehide", merken);
Hooks.once("foundrySplashBericht", () => { if (game.ready) oeffnen(); else Hooks.once("ready", oeffnen); });

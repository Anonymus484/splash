const MODUL = "splash";
const FLAG = "ladeberichte";
const BEHALTEN = 5;
const PUFFER = `${MODUL}.ladeberichtePuffer`;
const FENSTER = "splash-ladeberichte";

const lies = () => { try { return JSON.parse(localStorage.getItem(PUFFER)) ?? []; } catch { return []; } };
const schreibe = (liste) => {
	try { liste.length ? localStorage.setItem(PUFFER, JSON.stringify(liste)) : localStorage.removeItem(PUFFER); } catch {}
};
const gespeichert = (user) => user.getFlag(MODUL, FLAG) ?? [];

let lauf = Promise.resolve();
const hochladen = () => lauf = lauf.then(async () => {
	const puffer = lies();
	const user = game.user;
	if (!puffer.length || !user) return;
	const alt = gespeichert(user).filter((b) => !puffer.some((p) => p.zeit === b.zeit));
	const neu = [...puffer, ...alt].sort((a, b) => b.zeit - a.zeit).slice(0, BEHALTEN);
	await user.setFlag(MODUL, FLAG, neu);
	schreibe(lies().filter((b) => !puffer.some((p) => p.zeit === b.zeit)));
}).catch((err) => console.warn("🌀 [Ladebericht] Speichern fehlgeschlagen, nächster Versuch beim nächsten Laden:", err));

const merke = (bericht) => {
	schreibe([bericht, ...lies()].slice(0, BEHALTEN));
	hochladen();
};

const s = (msek) => `${(msek / 1000).toFixed(1)} s`;
const zelle = (text, titel) => {
	const td = document.createElement("td");
	td.textContent = text;
	if (titel) td.title = titel;
	return td;
};

class Ladeberichte extends foundry.applications.api.ApplicationV2 {
	static DEFAULT_OPTIONS = {
		id: FENSTER, classes: ["ladeberichte"],
		window: { title: "Ladeberichte", icon: "fa-solid fa-table-list", resizable: true },
		position: { width: 980, height: "auto" }
	};

	async _renderHTML() {
		const zeilen = game.users.filter((u) => u.active || gespeichert(u).length)
			.sort((a, b) => a.name.localeCompare(b.name))
			.map((user) => ({ user, berichte: gespeichert(user) }));

		const hinweis = document.createElement("p");
		hinweis.className = "hint";
		hinweis.textContent = `Die letzten ${BEHALTEN} Ladevorgänge je Spieler, neuester oben. Details zu Ende, Ladezeit und Fehlern: Maus darüber halten. ` +
			`Summe der Ladezeit addiert parallele Downloads, ist also größer als die echte Wartezeit.`;

		const tabelle = document.createElement("table");
		const kopf = tabelle.createTHead().insertRow();
		for (const t of ["Spieler", "Geladen", "Dauer", "Ende", "Langsamste Phase", "Ruckler", "Meiste Ladezeit", "Fehler"]) {
			const th = document.createElement("th");
			th.textContent = t;
			kopf.append(th);
		}
		const rumpf = tabelle.createTBody();
		for (const { user, berichte } of zeilen) {
			const name = user.name + (user.active ? "" : " (offline)");
			if (!berichte.length) {
				const tr = rumpf.insertRow();
				const td = zelle("Kein Bericht – lädt noch");
				td.colSpan = 7;
				td.className = "leer";
				tr.append(zelle(name), td);
				continue;
			}
			for (const [i, b] of berichte.entries()) {
				const tr = rumpf.insertRow();
				tr.append(zelle(i ? "" : name));
				const ok = b.ende === "Welt und Szene geladen";
				tr.classList.toggle("auffaellig", !ok || b.fehler.length > 0);
				tr.append(
					zelle(new Date(b.zeit).toLocaleString("de-DE", { day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" })),
					zelle(s(b.dauer)),
					zelle(ok ? "ok" : b.ende, b.haengt && !ok ? `Hing bei: ${b.haengt}` : ""),
					zelle(`${b.langsam.name} (${s(b.langsam.dauer)})`),
					zelle(b.ruckler.anzahl ? `${b.ruckler.anzahl} (${s(b.ruckler.summe)})` : "–"),
					zelle(b.herkunft[0] ? `${b.herkunft[0].name} (${s(b.herkunft[0].summe)})` : "–",
						b.herkunft.map((h) => `${h.name}: ${h.dateien} Dateien, ${s(h.summe)}`).join("\n")),
					zelle(b.fehler.length ? String(b.fehler.length) : "–", b.fehler.map((f) => `${f.quelle} – ${f.text}`).join("\n"))
				);
			}
		}
		return [hinweis, tabelle];
	}

	_replaceHTML(result, content) {
		content.replaceChildren(...result);
	}
}

Hooks.once("init", () => {
	game.settings.registerMenu(MODUL, "ladeberichte", {
		name: "Ladeberichte der Spieler",
		label: "Ladeberichte anzeigen", icon: "fa-solid fa-table-list", type: Ladeberichte, restricted: true,
		hint: "Wie lange jeder Spieler bei den letzten Ladevorgängen gebraucht hat, wo es hakte und welche Fehler auftraten."
	});
});

Hooks.on("foundrySplashBericht", merke);
Hooks.once("ready", hochladen);
Hooks.on("updateUser", (user, aenderung) => {
	if (foundry.utils.hasProperty(aenderung, `flags.${MODUL}`)) foundry.applications.instances.get(FENSTER)?.render();
});

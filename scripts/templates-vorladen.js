const MODUL = "splash";
const SPIEGEL = `${MODUL}.templatesVorladen`;
const LISTE = `${MODUL}.templateListe`;
const MERKEN_NACH_READY_MS = 5000;

const PAKETE = [...new Set([...document.querySelectorAll("script[src], link[href]")]
	.map((e) => (e.src || e.href).match(/\/(systems|modules|worlds)\/[^/]+\//)?.[0]).filter(Boolean))].sort().join(",");

const lies = (schluessel) => { try { return localStorage.getItem(schluessel); } catch { return null; } };
const schreibe = (schluessel, wert) => { try { localStorage.setItem(schluessel, wert); } catch {} };

function anfordern(socket, path, id) {
	if ((id in Handlebars.partials) || Handlebars.promises[id]) return;
	const versprechen = Handlebars.promises[id] = new Promise((resolve, reject) => {
		socket.emit("template", path, (resp) => {
			delete Handlebars.promises[id];
			if (resp.error) {
				const err = new Error(resp.error);
				if (resp.path !== undefined) err.path = resp.path;
				if (resp.stack) err.stack = resp.stack;
				return reject(new Error(`Failed to load template "${path}":\n${err.message}`, { cause: err }));
			}
			const compiled = Handlebars.compile(resp.html, { preventIndent: true });
			Handlebars.registerPartial(id, compiled);
			Handlebars.templateIds[path] ??= new Set();
			Handlebars.templateIds[path].add(id);
			console.log(`Foundry VTT | Retrieved and compiled template ${path}`);
			return resolve(compiled);
		});
	});
	versprechen.catch(() => {});
}

let liste = [];
try {
	const gemerkt = JSON.parse(lies(LISTE));
	if (gemerkt?.pakete === PAKETE) liste = gemerkt.liste ?? [];
} catch {}
if ((lies(SPIEGEL) !== "false") && liste.length) {
	const connect = io.connect;
	io.connect = function(...args) {
		io.connect = connect;
		const socket = connect.apply(this, args);
		socket.once("session", (antwort) => {
			if (!antwort?.sessionId) return;
			for (const [path, id] of liste) anfordern(socket, path, id);
		});
		return socket;
	};
}

Hooks.once("init", () => {
	game.settings.register(MODUL, "templatesVorladen", {
		name: "Templates vorladen",
		hint: "Fordert die Oberflächen-Templates schon beim Verbindungsaufbau an, statt einzeln, wenn sie gebraucht werden. " +
			"Die Liste merkt sich jeder Browser beim Laden. Wirkt ab dem nächsten Laden der Welt.",
		scope: "world", config: true, type: Boolean, default: true
	});
	schreibe(SPIEGEL, String(game.settings.get(MODUL, "templatesVorladen")));
});

Hooks.once("ready", () => setTimeout(() => {
	if (!game.settings.get(MODUL, "templatesVorladen")) return;
	const paare = Object.entries(Handlebars.templateIds).flatMap(([path, ids]) => [...ids].map((id) => [path, id]));
	schreibe(LISTE, JSON.stringify({ pakete: PAKETE, liste: paare }));
}, MERKEN_NACH_READY_MS));

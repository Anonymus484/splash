import { aktuellesThema } from "./splash.js";

const MODUL = "splash";
const KANAL = `module.${MODUL}`;

const banner = document.createElement("figure");
banner.id = "spielleiter-laedt";
const symbol = document.createElement("div");
symbol.className = "symbol fa-spin";
const unterschrift = document.createElement("figcaption");
const fortschritt = document.createElement("div");
fortschritt.className = "fortschritt";
const balken = document.createElement("div");
balken.className = "balken";
balken.dataset.tooltip = "Klicken setzt den Balken";
const fuellung = document.createElement("div");
fuellung.className = "fuellung";
const zahl = document.createElement("span");
zahl.className = "zahl";
balken.append(fuellung);
fortschritt.append(balken, zahl);
banner.append(symbol, unterschrift, fortschritt);

const HALTEN_MS = 1000;
let lauf = null;
let abschluss = null;

const setzeStand = (p) => {
	fuellung.style.width = `${p}%`;
	zahl.textContent = `${Math.round(p)} %`;
};

const RUHE = { von: 0, ziel: 0, beginn: 0, dauer: 0, pendelt: false };
let teil = RUHE;
let aktiv = false;
let takt = null;
let taktet = false;
let warteAufStand = null;
const STAND_WARTEN_MS = 1000;
const KLIENT = Math.random().toString(36).slice(2);
const STILL_MS = 10000;

const standJetzt = () => {
	const { von, ziel, beginn, dauer, pendelt } = teil;
	const t = dauer ? Math.min(1, Math.max(0, (game.time.serverTime - beginn) / dauer)) : 1;
	const k = pendelt ? t * t * (3 - 2 * t) : 1 - (1 - t) ** 3;
	return von + (ziel - von) * k;
};

const zeichne = () => {
	setzeStand(standJetzt());
	lauf = requestAnimationFrame(zeichne);
};

const uebernimm = (neu) => {
	if (aktiv && neu) teil = neu;
};

const anlaufPause = () => 2000 + Math.random() * 5000;
const starteTakt = (start = 0, warte = 0) => {
	taktet = true;
	const grenze = Math.max(87 + Math.floor(Math.random() * 13), Math.min(99, start));
	let ziel = start, anGrenze = false;
	const weiter = () => {
		const von = ziel;
		const pendelt = anGrenze;
		if (!anGrenze) ziel = Math.min(grenze, ziel + 1 + Math.random() * 4);
		else if (ziel < grenze) ziel = grenze;
		else ziel = ziel < 99 && Math.random() < 0.25 ? 99 : grenze - 1 - Math.random() * 5;
		anGrenze ||= ziel === grenze;
		const dauer = pendelt ? 1500 + Math.random() * 1500 : 1500;
		teil = { von, ziel, beginn: game.time.serverTime, dauer, pendelt };
		game.socket.emit(KANAL, { aktion: "balken", teil, klient: KLIENT });
		takt = setTimeout(weiter, dauer + (pendelt ? 200 + Math.random() * 600 : anlaufPause()));
	};
	takt = setTimeout(weiter, warte + anlaufPause());
};

const stoppeTakt = () => {
	clearTimeout(takt);
	clearTimeout(warteAufStand);
	taktet = false;
	warteAufStand = null;
};
const uebernimmTakt = () => starteTakt(teil.ziel, Math.max(0, teil.beginn + teil.dauer - game.time.serverTime));

const SPRUNG_MS = 600;
const springe = (wert) => {
	if (!aktiv) return;
	wert = Math.min(100, Math.max(0, Number(wert) || 0));
	clearTimeout(takt);
	teil = { von: standJetzt(), ziel: wert, beginn: game.time.serverTime, dauer: SPRUNG_MS, pendelt: false };
	game.socket.emit(KANAL, { aktion: "balken", teil, klient: KLIENT });
	starteTakt(wert, SPRUNG_MS);
};

const ALLGEMEIN = [
	"Spielleiter lädt … 99 %", "Spielleiter lädt … 99 % … immer noch 99 %", "Spielleiter lädt … 147 %",
	"Spielleiter lädt … Geschätzte Restzeit: 3 Sitzungen", "Spielleiter lädt … Restzeit wird berechnet",
	"Spielleiter lädt … Fast fertig. Wirklich.", "Spielleiter lädt … Bitte nicht ausschalten",
	"Spielleiter lädt … Nicht den Stecker ziehen", "Spielleiter lädt … Drücken Sie keine Taste",
	"Spielleiter lädt Updates (1 von 47) …", "Spielleiter lädt … Neustart erforderlich", "Spielleiter lädt Treiber für Improvisation …",
	"Spielleiter lädt Shader neu …", "Spielleiter lädt Texturen in Kartoffelqualität …", "Spielleiter lädt im abgesicherten Modus …",
	"Spielleiter lädt … Puffern", "Spielleiter lädt … Verbindung zum Gehirn wird hergestellt", "Spielleiter lädt … Paketverlust beim Kaffee",
	"Spielleiter lädt … Kaffee.exe reagiert nicht", "Spielleiter lädt … Bitte Diskette 2 einlegen", "Spielleiter lädt per 56k-Modem …",
	"Spielleiter lädt Lizenzbedingungen … Akzeptieren?", "Spielleiter lädt … Cache wird geleert", "Spielleiter lädt Patch 1.0.3b …",
	"Spielleiter lädt … Tipp: Würfel nicht anlecken", "Spielleiter lädt … Tipp: Der Spielleiter hat immer recht",
	"Spielleiter lädt … Tipp: Fallen gibt es nicht. Bestimmt nicht.", "Spielleiter lädt … Tipp: Nett zum Barden sein",
	"Spielleiter lädt … Tipp: Nicht die Tür aufmachen", "Spielleiter lädt … Tipp: Snacks erhöhen die Ladegeschwindigkeit",
	"Spielleiter lädt den Plot-Twist …", "Spielleiter lädt Konsequenzen eurer Entscheidungen …", "Spielleiter lädt den Endgegner …",
	"Spielleiter lädt Ausreden für Regellücken …", "Spielleiter lädt die Stimme für den NSC …", "Spielleiter lädt Lore, die niemand liest …",
	"Spielleiter lädt Rätsel, die niemand löst …", "Spielleiter lädt Loot … Ergebnis: ein Löffel", "Spielleiter lädt Zufallstabellen …",
	"Spielleiter lädt Plan B … und C … und D …", "Spielleiter lädt Geduld …", "Spielleiter lädt Ideen für Sitzung 2 …",
	"Spielleiter lädt Kartenmaterial … erst die linke Hälfte", "Spielleiter lädt Hintergrundmusik … in Dauerschleife"
];

const istAn = (wert) => typeof wert?.spruch === "string";
const zeige = (wert, takten = true) => {
	if (aktiv && istAn(wert)) {
		unterschrift.textContent = wert.spruch;
		return;
	}
	clearTimeout(abschluss);
	stoppeTakt();
	cancelAnimationFrame(lauf);
	const an = aktiv = istAn(wert);
	if (an) {
		const thema = aktuellesThema();
		banner.style.setProperty("--akzent", thema.farbe);
		symbol.innerHTML = thema.symbol;
		unterschrift.textContent = wert.spruch;
		banner.classList.toggle("klickbar", darf(game.user));
		teil = RUHE;
		zeichne();
		if (takten && game.user.isActiveGM) starteTakt();
	} else if (document.body.classList.contains("spielleiter-laedt")) {
		setzeStand(100);
		abschluss = setTimeout(() => document.body.classList.remove("spielleiter-laedt"), HALTEN_MS);
		return;
	}
	document.body.classList.toggle("spielleiter-laedt", an);
};

const darf = (user) => user?.isGM || user?.role >= game.settings.get(MODUL, "spielleiterLaedtRolle")
	|| game.settings.get(MODUL, "spielleiterLaedtFreigabe").includes(user?.id);

class Freigabe extends foundry.applications.api.ApplicationV2 {
	static DEFAULT_OPTIONS = {
		id: "spielleiter-laedt-freigabe", tag: "form", classes: ["standard-form"],
		window: { title: "„Spielleiter lädt“: Spieler freigeben", icon: "fa-solid fa-user-check" },
		position: { width: 380 },
		form: { handler: Freigabe.#speichern, closeOnSubmit: true }
	};

	async _renderHTML() {
		const frei = game.settings.get(MODUL, "spielleiterLaedtFreigabe");
		const hinweis = document.createElement("p");
		hinweis.className = "hint";
		hinweis.textContent = "Zusätzlich zur Mindestrolle: Diese Spieler dürfen das Banner ebenfalls schalten.";
		const feld = document.createElement("fieldset");
		const spieler = game.users.filter((u) => !u.isGM).sort((a, b) => a.name.localeCompare(b.name));
		for (const u of spieler) {
			const zeile = document.createElement("label");
			zeile.className = "checkbox";
			const box = document.createElement("input");
			box.type = "checkbox";
			box.name = u.id;
			box.checked = frei.includes(u.id);
			zeile.append(box, u.name);
			feld.append(zeile);
		}
		if (!spieler.length) feld.append("Keine Spieler in dieser Welt.");
		const fuss = document.createElement("footer");
		fuss.className = "form-footer";
		const knopf = document.createElement("button");
		knopf.type = "submit";
		knopf.innerHTML = '<i class="fa-solid fa-floppy-disk"></i> Speichern';
		fuss.append(knopf);
		return [hinweis, feld, fuss];
	}

	_replaceHTML(result, content) {
		content.replaceChildren(...result);
	}

	static async #speichern(event, form, formData) {
		const ids = Object.entries(formData.object).filter(([, an]) => an).map(([id]) => id);
		await game.settings.set(MODUL, "spielleiterLaedtFreigabe", ids);
	}
}

balken.addEventListener("click", (event) => {
	if (!aktiv || !darf(game.user)) return;
	const rand = balken.getBoundingClientRect();
	const wert = Math.round(Math.min(100, Math.max(0, (event.clientX - rand.left) / rand.width * 100)));
	if (game.user.isActiveGM) springe(wert);
	else if (game.users.activeGM) game.socket.emit(KANAL, { aktion: "balkenSetzen", wert });
	else ui.notifications.warn("„Spielleiter lädt“ braucht einen Spielleiter online.");
});

const zufallsSpruch = () => {
	const saetze = [...ALLGEMEIN, ...aktuellesThema().spielleiter];
	return saetze[Math.floor(Math.random() * saetze.length)];
};
const schalte = (user) => {
	if (!darf(user)) return;
	if (istAn(game.settings.get(MODUL, "spielleiterLaedt"))) return game.settings.set(MODUL, "spielleiterLaedt", null);
	game.settings.set(MODUL, "spielleiterLaedt", { spruch: zufallsSpruch() });
};

const setzeSpruch = (user, spruch) => {
	if (!darf(user)) return;
	game.settings.set(MODUL, "spielleiterLaedt", { spruch: String(spruch ?? "").trim().slice(0, 200) || zufallsSpruch() });
};

const waehleSpruch = async () => {
	const inhalt = document.createElement("div");
	const feld = document.createElement("input");
	feld.type = "text";
	feld.name = "spruch";
	feld.autofocus = true;
	feld.placeholder = "Leer lassen für Zufallsspruch";
	feld.setAttribute("list", "spielleiter-laedt-sprueche");
	const liste = document.createElement("datalist");
	liste.id = "spielleiter-laedt-sprueche";
	for (const satz of [...ALLGEMEIN, ...aktuellesThema().spielleiter]) liste.append(new Option(satz));
	inhalt.append(feld, liste);
	const daten = await foundry.applications.api.DialogV2.input({
		window: { title: "„Spielleiter lädt“: Spruch", icon: "fa-solid fa-comment" },
		content: inhalt,
		ok: { label: "Anzeigen", icon: "fa-solid fa-check" }
	});
	if (!daten) return;
	if (game.user.isGM) setzeSpruch(game.user, daten.spruch);
	else game.socket.emit(KANAL, { aktion: "spielleiterLaedtSpruch", spruch: daten.spruch });
};

Hooks.once("init", () => {
	game.settings.register(MODUL, "spielleiterLaedt", {
		scope: "world", config: false, type: Object, default: null, onChange: (wert) => zeige(wert)
	});
	const R = CONST.USER_ROLES;
	game.settings.register(MODUL, "spielleiterLaedtRolle", {
		name: "„Spielleiter lädt“ schalten ab Rolle",
		hint: "Wer das Banner per Taste (Standard: Umschalt + L) ein- und ausschalten darf. Spieler brauchen dafür einen Spielleiter online.",
		scope: "world", config: true, type: Number, default: R.GAMEMASTER,
		choices: { [R.PLAYER]: "Spieler", [R.TRUSTED]: "Vertrauenswürdiger Spieler", [R.ASSISTANT]: "Assistent", [R.GAMEMASTER]: "Spielleiter" }
	});
	game.settings.register(MODUL, "spielleiterLaedtFreigabe", { scope: "world", config: false, type: Array, default: [] });
	game.settings.registerMenu(MODUL, "spielleiterLaedtFreigabe", {
		name: "„Spielleiter lädt“: einzelne Spieler",
		label: "Spieler freigeben", icon: "fa-solid fa-user-check", type: Freigabe, restricted: true,
		hint: "Gibt einzelnen Spielern das Schalten frei, auch unterhalb der Mindestrolle."
	});
	game.keybindings.register(MODUL, "spielleiterLaedt", {
		name: "„Spielleiter lädt“ ein/aus",
		hint: "Zeigt allen ein Banner in Pause-Optik. Wer es darf, legen Mindestrolle und Spieler-Freigabe in den Moduleinstellungen fest.",
		editable: [{ key: "KeyL", modifiers: ["Shift"] }],
		onDown: () => {
			if (!darf(game.user)) return false;
			if (game.user.isGM) schalte(game.user);
			else if (game.users.activeGM) game.socket.emit(KANAL, { aktion: "spielleiterLaedt" });
			else ui.notifications.warn("„Spielleiter lädt“ braucht einen Spielleiter online.");
			return true;
		}
	});
	game.keybindings.register(MODUL, "spielleiterLaedtSpruch", {
		name: "„Spielleiter lädt“ mit eigenem Spruch",
		hint: "Öffnet ein Fenster: Spruch aus der Liste wählen oder selbst eingeben, leer bleibt Zufall. Läuft das Banner schon, wird nur der Spruch getauscht.",
		editable: [{ key: "KeyL", modifiers: ["Control", "Shift"] }],
		onDown: () => {
			if (!darf(game.user)) return false;
			if (game.user.isGM || game.users.activeGM) waehleSpruch();
			else ui.notifications.warn("„Spielleiter lädt“ braucht einen Spielleiter online.");
			return true;
		}
	});
});

Hooks.once("ready", () => {
	document.body.append(banner);
	zeige(game.settings.get(MODUL, "spielleiterLaedt"), false);
	if (aktiv) game.socket.emit(KANAL, { aktion: "balkenStand" });
	if (aktiv && game.user.isActiveGM) warteAufStand = setTimeout(() => {
		warteAufStand = null;
		if (aktiv && game.user.isActiveGM && !taktet) starteTakt();
	}, STAND_WARTEN_MS);
	let gmVorher = game.users.activeGM?.id;
	Hooks.on("userConnected", () => {
		const wechsel = game.users.activeGM?.id !== gmVorher;
		gmVorher = game.users.activeGM?.id;
		if (!aktiv) return;
		if (wechsel && game.user.isActiveGM && !taktet && !warteAufStand) uebernimmTakt();
		else if (!game.user.isActiveGM && (taktet || warteAufStand)) stoppeTakt();
	});
	setInterval(() => {
		if (aktiv && game.user.isActiveGM && !taktet && !warteAufStand
			&& (game.time.serverTime > teil.beginn + teil.dauer + STILL_MS)) uebernimmTakt();
	}, 2000);
	game.socket.on(KANAL, (daten, absender) => {
		if (daten?.aktion === "balken") {
			if (absender !== game.users.activeGM?.id) return;
			if (taktet && !(daten.klient < KLIENT)) return;
			if (taktet || warteAufStand) stoppeTakt();
			return uebernimm(daten.teil);
		}
		if ((daten?.aktion === "balkenStand") && (absender === game.users.activeGM?.id)) {
			if (aktiv && (teil !== RUHE)) game.socket.emit(KANAL, { aktion: "balkenAntwort", teil }, { recipients: [absender] });
			return;
		}
		if (!game.user.isActiveGM) return;
		if (daten?.aktion === "balkenStand") {
			if (aktiv && taktet) game.socket.emit(KANAL, { aktion: "balken", teil, klient: KLIENT });
		} else if (daten?.aktion === "balkenAntwort") {
			if (!warteAufStand || !daten.teil) return;
			clearTimeout(warteAufStand);
			warteAufStand = null;
			teil = daten.teil;
			uebernimmTakt();
		} else if (daten?.aktion === "balkenSetzen") {
			if (darf(game.users.get(absender))) springe(daten.wert);
		} else if (daten?.aktion === "spielleiterLaedt") schalte(game.users.get(absender));
		else if (daten?.aktion === "spielleiterLaedtSpruch") setzeSpruch(game.users.get(absender), daten.spruch);
	});
});

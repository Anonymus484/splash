import "./alte-id.js";

const NOTFALL = {
	name: "neutral", bezeichnung: "Neutral", systeme: [],
	titel: "Foundry VTT", untertitel: "Die Welt wird geladen", farbe: "#ff8c3a", dunkel: "#2a1a10",
	symbol: `<svg viewBox="-50 -50 100 100" aria-hidden="true"><circle r="30" fill="none" stroke="currentColor" stroke-width="6"/></svg>`,
	ende: "🎲 Alles geladen. Viel Spaß!", spielleiter: ["Spielleiter lädt …"], texte: ["🗺️ Karten werden entrollt …"]
};
const geladen = await Promise.allSettled(["pathfinder", "dnd5e", "shadowrun", "warhammer", "neutral"].map((n) => import(`../themes/${n}.mjs`)));
for (const r of geladen) if (r.status === "rejected") console.warn("🌀 [Splash] Thema nicht geladen, es fehlt:", r.reason);
const THEMEN = Object.fromEntries(geladen.filter((r) => r.status === "fulfilled").map((r) => [r.value.default.name, r.value.default]));
THEMEN.neutral ??= NOTFALL;
const SYSTEM_THEMA = Object.fromEntries(Object.values(THEMEN).flatMap((t) => t.systeme.map((id) => [id, t.name])));
const systemAusSeite = () => {
	for (const e of document.querySelectorAll("script[src], link[href]")) {
		const m = (e.src || e.href).match(/\/systems\/([^/]+)\//);
		if (m) return m[1];
	}
};
const aktive = () => game.modules?.filter((m) => m.active).length;
const PHASEN = [
	{ hook: "init", label: "Foundry initialisieren", detail: () => `System ${game.system?.id ?? "?"}, ${aktive() ?? "?"} Module aktiv` },
	{ hook: "i18nInit", label: "Übersetzungen laden", detail: () => game.i18n?.lang ?? "" },
	{ hook: "setup", label: "Welt vorbereiten", detail: () => game.world?.title ?? "" },
	{ hook: "canvasInit", label: "Szene vorbereiten", detail: () => canvas?.scene?.name ?? "keine aktive Szene" },
	{ hook: "canvasReady", label: "Szene zeichnen (Texturen)", detail: () => canvas?.scene?.name ?? "übersprungen" },
	{ hook: "ready", label: "Welt laden", detail: () => `${game.actors?.size ?? 0} Akteure, ${game.items?.size ?? 0} Items, ${game.messages?.size ?? 0} Chatnachrichten` }
];
const NOTBREMSE_MS = 60000;
const CANVAS_WARTEN_MS = 10000;

const link = document.createElement("link");
link.rel = "stylesheet";
link.href = new URL("../styles/splash.css", import.meta.url).href;
document.head.append(link);
const themaLink = document.createElement("link");
themaLink.rel = "stylesheet";

const el = (tag, klasse, text) => {
	const e = document.createElement(tag);
	if (klasse) e.className = klasse;
	if (text) e.textContent = text;
	return e;
};

const splash = el("div");
splash.id = "splash";
splash.style.visibility = "hidden";
const zeigeSplash = () => splash.style.removeProperty("visibility");
if (link.sheet) zeigeSplash();
link.addEventListener("load", zeigeSplash, { once: true });
link.addEventListener("error", zeigeSplash, { once: true });

const staub = el("div", "staub");
for (let i = 0; i < 28; i++) {
	const p = document.createElement("i");
	p.style.cssText = `left:${Math.random() * 100}%;--s:${1 + Math.random() * 3}px;--x:${(Math.random() - 0.5) * 120}px;--d:${8 + Math.random() * 10}s;--v:${-Math.random() * 18}s`;
	staub.append(p);
}

const zeichen = el("div", "zeichen");
const auge = el("div", "auge");
const maske = el("div", "maske");
const kegel = el("canvas", "kegel");
const wirbel = el("canvas", "wirbel");
const deckel = el("canvas", "deckel");
maske.append(kegel, wirbel);
auge.append(maske, deckel);
zeichen.append(auge);
const balken = el("div", "balken");
const fuellung = document.createElement("b");
balken.append(fuellung);
const prozent = el("div", "prozent", "0 %");
const text = el("div", "text");
const titel = el("h1", "titel");
const untertitel = el("div", "untertitel");
const protokoll = el("div", "protokoll");
const aktuell = el("div", "aktuell", "Warte auf Server …");
const hinweis = el("div", "hinweis", "Hier wäre sonst nur ein schwarzer Bildschirm – dafür ist dieser Ladebildschirm da.\nFoundry lädt im Hintergrund noch.");

splash.append(staub, zeichen, titel, untertitel, balken, prozent, text, hinweis, protokoll);
protokoll.append(aktuell);

let thema;
const eigene = { titel: "", untertitel: "", ende: "", saetze: [], ersetzen: false };
let saetze = [];
const zeigeTexte = () => {
	titel.textContent = eigene.titel || thema.titel;
	untertitel.textContent = eigene.untertitel || thema.untertitel;
	saetze = eigene.ersetzen && eigene.saetze.length ? eigene.saetze : [...thema.texte, ...eigene.saetze];
	if (!eigene.ersetzen && eigene.saetze.length) {
		for (let i = saetze.length - 1; i > 0; i--) {
			const j = Math.floor(Math.random() * (i + 1));
			[saetze[i], saetze[j]] = [saetze[j], saetze[i]];
		}
	}
	text.textContent = saetze[0];
};
const wendeThemaAn = (name) => {
	const neu = THEMEN[name] ?? THEMEN.neutral;
	if (neu === thema) return;
	thema = neu;
	splash.style.setProperty("--akzent", thema.farbe);
	splash.style.setProperty("--akzent-dunkel", thema.dunkel);
	if (thema.css) {
		themaLink.href = new URL(`../themes/${thema.name}.css`, import.meta.url).href;
		if (!themaLink.isConnected) link.after(themaLink);
	} else themaLink.remove();
	zeichen.querySelector("svg")?.remove();
	zeichen.insertAdjacentHTML("afterbegin", thema.symbol);
	zeigeTexte();
};
wendeThemaAn(SYSTEM_THEMA[systemAusSeite()]);
export const aktuellesThema = () => thema;

const WIRKUNG = " Wirkt beim nächsten Laden der Welt.";
Hooks.once("init", () => {
	wendeThemaAn(SYSTEM_THEMA[game.system?.id]);
	const reg = (key, daten) => game.settings.register("splash", key, { scope: "world", config: true, ...daten });
	reg("thema", {
		name: "Thema", hint: "Texte, Farbe und Symbol des Ladebildschirms. Automatisch: passend zum Spielsystem." + WIRKUNG, type: String, default: "auto",
		choices: { auto: "Automatisch", ...Object.fromEntries(Object.values(THEMEN).map((t) => [t.name, t.bezeichnung])) }
	});
	reg("hintergrund", {
		name: "Hintergrund", hint: "Bild der Welt: das Hintergrundbild aus den Welt-Einstellungen, ohne eines der Farbverlauf. " +
			"Eigenes Bild: Pfad im Feld darunter. Kein Bild: nur Farbverlauf." + WIRKUNG, type: String, default: "welt",
		choices: { welt: "Bild der Welt", eigenes: "Eigenes Bild", keins: "Kein Bild" }
	});
	reg("bild", { name: "Eigenes Hintergrundbild", hint: "Nur bei Hintergrund \"Eigenes Bild\"." + WIRKUNG, type: String, default: "", filePicker: "image" });
	reg("crt", { name: "Röhren-Effekt", hint: "Scanlines und Flackern." + WIRKUNG, type: Boolean, default: true });
	reg("saetze", { name: "Wechselnde Ladesätze", hint: "Die lustigen Sätze unter dem Balken." + WIRKUNG, type: Boolean, default: true });
	const LEER = " Leer: Text des Themas.";
	reg("titel", { name: "Eigener Titel", hint: "Ersetzt den Titel des Themas." + LEER + WIRKUNG, type: String, default: "" });
	reg("untertitel", { name: "Eigener Untertitel", hint: "Ersetzt den Untertitel des Themas." + LEER + WIRKUNG, type: String, default: "" });
	reg("ende", { name: "Eigener Schlusstext", hint: "Erscheint, wenn alles geladen ist." + LEER + WIRKUNG, type: String, default: "" });
	reg("eigeneSaetze", {
		name: "Eigene Ladesätze", hint: "Ein Satz pro Zeile, Emojis erlaubt. Werden mit den Sätzen des Themas gemischt." + WIRKUNG,
		type: new foundry.data.fields.StringField({ required: false, blank: true, initial: "" }), input: foundry.applications.fields.createTextareaInput, default: ""
	});
	reg("saetzeErsetzen", { name: "Eigene Ladesätze ersetzen die des Themas", hint: "Aus: beide werden gemischt. Ohne eigene Sätze ohne Wirkung." + WIRKUNG, type: Boolean, default: false });

	const wert = (key, ersatz) => { try { return game.settings.get("splash", key); } catch (err) { return ersatz; } };
	Object.assign(eigene, {
		titel: wert("titel", "").trim(), untertitel: wert("untertitel", "").trim(), ende: wert("ende", "").trim(),
		saetze: wert("eigeneSaetze", "").split("\n").map((z) => z.trim()).filter(Boolean), ersetzen: wert("saetzeErsetzen", false)
	});
	const wahl = wert("thema", "auto");
	wendeThemaAn(wahl === "auto" ? SYSTEM_THEMA[game.system?.id] : wahl);
	zeigeTexte();
	const quelle = { welt: game.world?.background, eigenes: wert("bild", "") }[wert("hintergrund", "welt")];
	if (quelle) {
		splash.style.setProperty("--bild", `url(${JSON.stringify(new URL(quelle, document.baseURI).href)})`);
		splash.classList.add("mit-bild");
	}
	splash.classList.toggle("ohne-crt", !wert("crt", true));
	if (!wert("saetze", true)) {
		clearInterval(wechsler);
		splash.classList.add("ohne-saetze");
	}
});
(document.body ?? document.documentElement).append(splash);

const zeilen = PHASEN.map((ph) => {
	const zeile = el("div", "zeile wartet");
	zeile.append(el("span", "marke"), el("span", "name", ph.label), el("span", "detail"));
	protokoll.insertBefore(zeile, aktuell);
	return zeile;
});
const MARKEN = { fertig: "[ok]", laeuft: "[>>]", wartet: "[..]" };
const erledigt = new Set();
const zeiten = new Map([["scriptstart", performance.now()]]);
export const phasenZeiten = () => Object.fromEntries(zeiten);
const zeichne = () => {
	const laeuftIdx = PHASEN.findIndex((ph) => !erledigt.has(ph.hook));
	zeilen.forEach((zeile, i) => {
		const zustand = erledigt.has(PHASEN[i].hook) ? "fertig" : i === laeuftIdx ? "laeuft" : "wartet";
		zeile.className = `zeile ${zustand}`;
		zeile.firstChild.textContent = MARKEN[zustand];
	});
};
zeichne();

let fortschritt = 0;
const setze = (wert) => {
	fortschritt = Math.max(fortschritt, Math.min(100, wert));
	splash.style.setProperty("--fortschritt", `${fortschritt}%`);
	prozent.textContent = `${Math.round(fortschritt)} %`;
};
const ziel = () => (erledigt.size / PHASEN.length) * 95;
const kriechen = setInterval(() => {
	const limit = Math.min(ziel() + 95 / PHASEN.length * 0.7, 97);
	setze(fortschritt < ziel() ? ziel() : fortschritt + (limit - fortschritt) * 0.06 + 0.05);
}, 400);
setze(4);

const augeCtx = deckel.getContext("2d");
const ruhig = matchMedia("(prefers-reduced-motion: reduce)").matches;
let augeLauf = !!augeCtx;
let augeS = 0;
let offen = 0;
let blinzelIn = 2.5 + Math.random() * 5;
let blinzelRest = 0;
let maskePfad = "";
let augeZuletzt = performance.now();
const leinwand = (cv, groesse) => {
	const dpr = devicePixelRatio || 1;
	cv.width = cv.height = Math.max(1, Math.round(groesse * dpr));
	const c = cv.getContext("2d");
	c.setTransform(dpr, 0, 0, dpr, 0, 0);
	return c;
};
const zeichneIris = () => {
	const d = augeS * 0.432;
	const r = d / 2;
	const k = leinwand(kegel, d);
	if (k.createConicGradient) {
		const verlauf = k.createConicGradient(0, r, r);
		verlauf.addColorStop(0, "rgb(255, 70, 70)");
		verlauf.addColorStop(0.33, "rgb(70, 235, 120)");
		verlauf.addColorStop(0.66, "rgb(80, 130, 255)");
		verlauf.addColorStop(1, "rgb(255, 70, 70)");
		k.fillStyle = verlauf;
	} else {
		k.fillStyle = thema.farbe;
	}
	k.beginPath();
	k.arc(r, r, r, 0, Math.PI * 2);
	k.fill();
	const w = leinwand(wirbel, d);
	w.lineCap = "round";
	w.lineWidth = 1;
	w.strokeStyle = "rgba(255, 255, 255, 0.32)";
	for (let n = 0; n < 4; n++) {
		const a0 = (n * Math.PI) / 2;
		w.beginPath();
		for (let j = 0; j <= 14; j++) {
			const f = j / 14;
			const rr = r * (0.42 + 0.55 * f);
			const aa = a0 + f * 1.7;
			if (j === 0) w.moveTo(r + rr * Math.cos(aa), r + rr * Math.sin(aa));
			else w.lineTo(r + rr * Math.cos(aa), r + rr * Math.sin(aa));
		}
		w.stroke();
	}
};
if (augeCtx) new ResizeObserver(() => {
	augeS = auge.getBoundingClientRect().width;
	leinwand(deckel, augeS);
	zeichneIris();
}).observe(auge);

const mandel = (c, m, half, rise) => {
	c.beginPath();
	c.moveTo(m - half, m);
	c.quadraticCurveTo(m, m - rise * 2, m + half, m);
	c.quadraticCurveTo(m, m + rise * 2, m - half, m);
	c.closePath();
};
const zeichneAuge = (jetzt) => {
	const dt = Math.min(0.1, (jetzt - augeZuletzt) / 1000);
	augeZuletzt = jetzt;
	const sollOffen = fortschritt / 100;
	offen = ruhig ? sollOffen : offen + (sollOffen - offen) * Math.min(1, dt * 5);
	if (!ruhig) {
		if (blinzelRest > 0) blinzelRest -= dt;
		else if ((blinzelIn -= dt) <= 0) { blinzelRest = 0.16; blinzelIn = 2.5 + Math.random() * 5; }
	}
	const c = augeCtx;
	const s = augeS;
	c.clearRect(0, 0, s, s);
	if (!s) return;
	const m = s / 2;
	const half = s * 0.47;
	const u = s * 0.6;
	const lid = blinzelRest > 0 ? 0 : offen;
	const rise = u * (0.1 + 0.32 * lid);
	const ir = u * 0.36;

	const r = (v) => v.toFixed(1);
	const pfad = `path("M${r(m - half)} ${r(m)}Q${r(m)} ${r(m - rise * 2)} ${r(m + half)} ${r(m)}Q${r(m)} ${r(m + rise * 2)} ${r(m - half)} ${r(m)}Z")`;
	if (pfad !== maskePfad) maske.style.clipPath = maskePfad = pfad;

	c.save();
	mandel(c, m, half, rise);
	c.clip();
	const tiefe = c.createRadialGradient(m, m, ir * 0.4, m, m, ir);
	tiefe.addColorStop(0, "rgba(0, 0, 0, 0)");
	tiefe.addColorStop(0.75, "rgba(0, 0, 0, 0.1)");
	tiefe.addColorStop(1, "rgba(0, 0, 0, 0.65)");
	c.fillStyle = tiefe;
	c.beginPath();
	c.arc(m, m, ir, 0, Math.PI * 2);
	c.fill();
	c.fillStyle = "#000";
	c.beginPath();
	c.arc(m, m, ir * 0.42, 0, Math.PI * 2);
	c.fill();
	c.fillStyle = "rgba(255, 255, 255, 0.7)";
	c.beginPath();
	c.arc(m - ir * 0.28, m - ir * 0.3, ir * 0.1, 0, Math.PI * 2);
	c.fill();
	c.restore();

	c.strokeStyle = thema.farbe;
	c.globalAlpha = 0.55 + 0.45 * lid;
	c.lineWidth = Math.max(1.5, s * 0.04);
	c.lineCap = "round";
	mandel(c, m, half, rise);
	c.stroke();
	c.globalAlpha = 1;
};
const augeSchleife = (jetzt) => {
	if (!augeLauf) return;
	zeichneAuge(jetzt);
	requestAnimationFrame(augeSchleife);
};
if (augeLauf) requestAnimationFrame(augeSchleife);

let dateien = 0;
let letzte = "";
let ausgabeAlt = "";
const ressourcen = [];
const dekodiere = (s) => { try { return decodeURIComponent(s); } catch { return s; } };
try {
	new PerformanceObserver((liste) => {
		for (const e of liste.getEntries()) {
			dateien++;
			ressourcen.push(e);
			letzte = dekodiere(e.name.split("?")[0].split("/").pop() || e.name);
		}
	}).observe({ type: "resource", buffered: true });
} catch (err) {  }
export const templates = [];
try {
	const emit = io.Socket.prototype.emit;
	io.Socket.prototype.emit = function(ereignis, pfad, ...rest) {
		const cb = rest.at(-1);
		if ((ereignis !== "template") || (typeof cb !== "function")) return emit.call(this, ereignis, pfad, ...rest);
		const eintrag = { pfad, start: performance.now(), ende: null };
		templates.push(eintrag);
		rest[rest.length - 1] = (...antwort) => { eintrag.ende = performance.now(); return cb(...antwort); };
		return emit.call(this, ereignis, pfad, ...rest);
	};
} catch (err) {  }
export const oberflaeche = {};
for (const hook of ["renderSidebar", "renderChatLog"]) Hooks.once(hook, () => { oberflaeche[hook] = performance.now(); });
const anzeige = setInterval(() => {
	const wartetAufSzene = erledigt.has("ready") && !erledigt.has("canvasReady");
	const ausgabe = (wartetAufSzene ? "Warte auf die Szene – " : "") + (dateien ? `${dateien} Dateien geladen, zuletzt: ${letzte}` : "Warte auf Server …");
	if (ausgabe !== ausgabeAlt) aktuell.textContent = ausgabeAlt = ausgabe;
}, 250);

const phaseErledigt = (ph) => {
	if (erledigt.has(ph.hook)) return;
	erledigt.add(ph.hook);
	zeiten.set(ph.hook, performance.now());
	const detail = (() => { try { return ph.detail(); } catch (err) { return ""; } })();
	zeilen[PHASEN.indexOf(ph)].lastChild.textContent = detail;
	setze(ziel());
	zeichne();
	if (splash.classList.contains("hakt") && erledigt.has("ready") && erledigt.has("canvasReady")) ausblenden();
};
for (const ph of PHASEN) Hooks.once(ph.hook, () => phaseErledigt(ph));

const LANGSAM_PHASE_MS = 3000;
const LANGSAM_DATEI_MS = 1000;
const RUCKLER_MS = 120;
const ruckler = [];
let rafLauf = true;
let letzterFrame = performance.now();
const frameWaechter = (jetzt) => {
	if (jetzt - letzterFrame > RUCKLER_MS) {
		const offen = PHASEN.find((ph) => !erledigt.has(ph.hook));
		ruckler.push({ bei: jetzt, dauer: jetzt - letzterFrame, phase: offen?.label ?? "nach dem Laden" });
	}
	letzterFrame = jetzt;
	if (rafLauf) requestAnimationFrame(frameWaechter);
};
requestAnimationFrame(frameWaechter);

const kategorie = (url) => {
	const pfad = new URL(url, location.href).pathname;
	let m;
	if ((m = pfad.match(/\/modules\/([^/]+)\//))) return `Modul: ${m[1]}`;
	if ((m = pfad.match(/\/systems\/([^/]+)\//))) return `System: ${m[1]}`;
	if (pfad.includes("/worlds/")) return "Welt-Dateien";
	if (pfad.includes("/socket.io")) return "Socket";
	if (/\/(scripts|ui|icons|fonts|lang|css)\//.test(pfad)) return "Foundry-Core";
	return "Sonstiges";
};
const ms = (n) => `${Math.round(n)} ms`;
const kurz = (url) => dekodiere(new URL(url, location.href).pathname).replace(/^\/(modules|systems)\//, "$1/");

const phasenFolge = () => {
	const folge = [...zeiten.entries()].sort((a, b) => a[1] - b[1]);
	return folge.map(([hook, t], i) => ({
		hook, t, dauer: i ? t - folge[i - 1][1] : t,
		name: PHASEN.find((ph) => ph.hook === hook)?.label ?? "Script gestartet (Seite + Modulscripts geladen)"
	}));
};
const nachHerkunft = () => {
	const gruppen = {};
	for (const e of ressourcen) {
		const name = kategorie(e.name);
		const g = (gruppen[name] ??= { name, dateien: 0, summe: 0, laengste: 0, kb: 0 });
		g.dateien++;
		g.summe += e.duration;
		g.laengste = Math.max(g.laengste, e.duration);
		g.kb += (e.transferSize || 0) / 1024;
	}
	return Object.values(gruppen).sort((a, b) => b.summe - a.summe);
};

Hooks.once("init", () => {
	game.settings.register("splash", "ladeanalyse", {
		name: "Ladeanalyse in der Konsole",
		hint: "Diagnose-Werkzeug für die Browser-Konsole (F12), nur für dich (Client-Einstellung). Nach dem Start erscheint eine Timing-Auswertung: " +
			"Dauer der Ladephasen, langsamste Dateien je Modul, Ruckler. Später jederzeit mit <code>splashLadeanalyse()</code> in der Konsole abrufbar.",
		scope: "client",
		config: true,
		type: Boolean,
		default: false
	});
});
const analyseAktiv = () => {
	try { return game.settings.get("splash", "ladeanalyse"); } catch (err) { return false; }
};

function ladeanalyse() {
	if (!analyseAktiv()) return console.log("🌀 [Ladeanalyse] aus - Einstellung \"Ladeanalyse in der Konsole\" in den Moduleinstellungen aktivieren.");
	const jetzt = performance.now();
	console.group(`🌀 [Ladeanalyse] Foundry-Start: ${ms(jetzt)} bis jetzt`);

	const phasen = {};
	for (const { hook, name, t, dauer } of phasenFolge()) {
		phasen[hook] = { Schritt: name, "Zeitpunkt": ms(t), "Dauer": ms(dauer), Urteil: dauer > LANGSAM_PHASE_MS ? "LANGSAM" : "ok" };
	}
	for (const ph of PHASEN) if (!zeiten.has(ph.hook)) phasen[ph.hook] = { Schritt: ph.label, "Zeitpunkt": "-", "Dauer": "-", Urteil: "NIE ERREICHT" };
	console.log("Phasen (Dauer = Zeit seit der vorherigen Phase):");
	console.table(phasen);

	const nav = performance.getEntriesByType("navigation")[0];
	if (nav) {
		console.log(`Seitenaufruf: Server-Antwort (TTFB) ${ms(nav.responseStart - nav.requestStart)}, HTML ${ms(nav.responseEnd - nav.responseStart)}, DOM bereit nach ${ms(nav.domContentLoadedEventEnd)}`);
	}

	if (ressourcen.length) {
		const tabelle = Object.fromEntries(nachHerkunft()
			.map((g) => [g.name, { Dateien: g.dateien, "Summe (parallel!)": ms(g.summe), "Längste": ms(g.laengste), "Übertragen (KB)": Math.round(g.kb) }]));
		console.log(`Geladene Dateien nach Herkunft (${ressourcen.length} insgesamt; Summe addiert parallele Ladevorgänge, ist also größer als die echte Wartezeit):`);
		console.table(tabelle);

		const langsam = [...ressourcen].sort((a, b) => b.duration - a.duration).slice(0, 12)
			.map((e) => ({ Datei: kurz(e.name), Start: ms(e.startTime), Dauer: ms(e.duration), "KB": Math.round((e.transferSize || 0) / 1024), Typ: e.initiatorType, Urteil: e.duration > LANGSAM_DATEI_MS ? "LANGSAM" : "ok" }));
		console.log("Die 12 langsamsten Dateien:");
		console.table(langsam);

		const spaet = ressourcen.filter((e) => e.responseEnd > (zeiten.get("ready") ?? Infinity));
		if (spaet.length) console.log(`Nach "ready" noch ${spaet.length} Dateien geladen (Szene/Texturen), letzte fertig bei ${ms(Math.max(...spaet.map((e) => e.responseEnd)))}`);
	} else {
		console.log("Keine Ressourcen-Timings verfügbar (Browser ohne Resource-Timing?).");
	}

	if (templates.length) {
		const fertig = templates.filter((t) => t.ende !== null);
		const ready = zeiten.get("ready") ?? Infinity;
		console.log(`Templates per Socket: ${templates.length} angefordert (${ms(Math.min(...templates.map((t) => t.start)))} bis ${ms(Math.max(...templates.map((t) => t.start)))}), ` +
			`letzte Antwort bei ${fertig.length ? ms(Math.max(...fertig.map((t) => t.ende))) : "-"}, nach "ready" fertig: ${fertig.filter((t) => t.ende > ready).length}, offen: ${templates.length - fertig.length}`);
	}
	if (Object.keys(oberflaeche).length) console.log("Oberfläche gerendert: " + Object.entries(oberflaeche).map(([hook, t]) => `${hook} ${ms(t)}`).join(", "));

	if (ruckler.length) {
		const gesamt = ruckler.reduce((n, r) => n + r.dauer, 0);
		console.log(`Ruckler (Frames > ${RUCKLER_MS} ms): ${ruckler.length}, zusammen ${ms(gesamt)} blockiert. Die schlimmsten:`);
		console.table([...ruckler].sort((a, b) => b.dauer - a.dauer).slice(0, 8)
			.map((r) => ({ Zeitpunkt: ms(r.bei), Blockiert: ms(r.dauer), "Während": r.phase })));
	} else {
		console.log(`Keine Ruckler über ${RUCKLER_MS} ms festgestellt.`);
	}
	console.groupEnd();
}
globalThis.splashLadeanalyse = ladeanalyse;

let textIndex = 0;
const wechsler = setInterval(() => {
	text.classList.add("aus");
	setTimeout(() => {
		textIndex = (textIndex + 1) % saetze.length;
		text.textContent = saetze[textIndex];
		text.classList.remove("aus");
	}, 400);
}, 3200);

const fehler = [];
const FEHLER_ANZEIGE = 5;
const merkeFehler = (err) => {
	if (beendet) return;
	const ursache = err?.cause ?? err;
	const m = String(ursache?.stack ?? "").match(/\/(modules|systems)\/([^/]+)\//);
	const quelle = m ? `${m[1] === "modules" ? "Modul" : "System"}: ${m[2]}` : "Foundry";
	const meldung = String(ursache?.message ?? ursache).replace(/\s+\[(No packages detected|Detected \d+ packages?:[^\]]*)\]$/, "");
	if (/^ResizeObserver loop/.test(meldung)) return;
	fehler.push({ quelle, text: meldung.slice(0, 300) });
};
Hooks.on("error", (ort, err) => merkeFehler(err));
addEventListener("error", (e) => merkeFehler(e.error ?? { message: e.message, stack: e.filename }));
addEventListener("unhandledrejection", (e) => merkeFehler(e.reason));

const NEU_LADEN_MAX = 2;
const HART_WARTEN_MS = 10000;
const TEST = "splash.neuLadenTest";
globalThis.splashNeuladenTest = (n = 1) => {
	sessionStorage.setItem(TEST, String(n));
	location.reload();
};
const VERSUCHE = "splash.neuLaden";
const versuche = (() => {
	try { return JSON.parse(sessionStorage.getItem(VERSUCHE)) ?? { anzahl: 0, dateien: [] }; } catch { return { anzahl: 0, dateien: [] }; }
})();
const frueher = versuche.dateien.map(({ url, versuch, ursache }) => ({ quelle: kategorie(url), text: `Nicht geladen, deshalb Neuladen ${versuch}: ${kurz(url)}${ursache ? ` – Ursache: ${ursache}` : ""}` }));
let platz = hinweis;
const zeigeKasten = (kopf, urls, zusatz) => {
	const kasten = el("div", "fehler");
	const liste = el("ul");
	for (const quelle of new Set(urls.map(kategorie))) liste.append(el("li", "", quelle));
	kasten.append(el("strong", "", kopf), liste, el("p", "", zusatz));
	platz.replaceWith(kasten);
	platz = kasten;
};
if (versuche.anzahl) {
	zeigeKasten(`Module fehlten – Neuladen ${versuche.anzahl} von ${NEU_LADEN_MAX + 1} läuft`,
		versuche.dateien.filter((d) => d.versuch === versuche.anzahl).map((d) => d.url),
		"Die Seite hat sich deshalb selbst neu geladen. Bitte kurz warten.");
}
const gleicheHerkunft = (url) => { try { return new URL(url).origin === location.origin; } catch { return false; } };
const kaputt = globalThis.splashFrueh?.kaputt ?? new Set();
addEventListener("error", (e) => {
	const t = e.target;
	const url = (t instanceof HTMLScriptElement) ? t.src : ((t instanceof HTMLLinkElement) && (t.rel === "stylesheet")) ? t.href : "";
	if (url && gleicheHerkunft(url)) kaputt.add(url);
}, true);
let dateienFehlen = false;
addEventListener("load", async () => {
	const eintraege = [...performance.getEntriesByType("resource"), ...ressourcen];
	const fehlend = [];
	const pruefungen = [];
	for (const tag of document.querySelectorAll('script[src], link[rel="stylesheet"][href]')) {
		const url = tag.src || tag.href;
		if (!gleicheHerkunft(url) || tag.disabled) continue;
		const e = eintraege.find((x) => x.name === url);
		const status = e?.responseStatus;
		const esModul = (tag.tagName === "SCRIPT") && (tag.type === "module");
		const fehlt = kaputt.has(url) || ((tag.tagName === "LINK") && !tag.sheet) || (status === 0) || (status >= 400);
		if (fehlt) fehlend.push({ url, status, esModul });
		else if (esModul) pruefungen.push(import(url).then(() => null, (err) => ({ url, status, esModul, fehler: String(err?.message ?? err).slice(0, 120) })));
	}
	for (const f of await Promise.all(pruefungen)) if (f) fehlend.push(f);
	const heilbar = fehlend.filter((f) => f.esModul);
	if (heilbar.length) {
		try {
			const lader = await import("./modul-lader.js");
			await Promise.all(heilbar.slice(0, 6).map(async (f) => { f.ursache = (await lader.diagnose(f.url)).text; }));
			const geheilt = [];
			const systemNeuLaden = (versuche.anzahl <= NEU_LADEN_MAX) && fehlend.some((f) => lader.istSystem(f.url) && !(f.status >= 400 && f.status < 500));
			for (const h of systemNeuLaden ? [] : await lader.heile(heilbar)) {
				const f = fehlend.find((x) => x.url === h.url);
				if (!h.geheilt) { f.heilung = h.hinweis; continue; }
				fehlend.splice(fehlend.indexOf(f), 1);
				geheilt.push(kategorie(h.url));
				const hooks = h.nachgespielt.length ? `, Hooks nachgespielt: ${h.nachgespielt.join("/")}` : "";
				const dabei = h.fehler.length ? `, Fehler dabei: ${h.fehler.join("; ")}` : "";
				fehler.push({ quelle: kategorie(h.url), text: `Nachgeladen (Versuch ${h.versuch}${hooks}${dabei}): ${kurz(h.url)}${f.ursache ? ` – Ursache: ${f.ursache}` : ""}` });
			}
			if (geheilt.length) {
				const melde = () => ui.notifications?.warn(`Nachgeladen, weil sie anfangs nicht ankamen: ${[...new Set(geheilt)].join(", ")}`);
				game?.ready ? melde() : Hooks.once("ready", melde);
			}
		} catch (err) { console.warn("🌀 [Splash] Modul-Lader nicht verfügbar:", err); }
	}
	try {
		const test = Number(sessionStorage.getItem(TEST)) || 0;
		if (test > 0) {
			test > 1 ? sessionStorage.setItem(TEST, String(test - 1)) : sessionStorage.removeItem(TEST);
			fehlend.push({ url: `${location.origin}/modules/test-modul/main.js` });
		}
	} catch {}
	if (!fehlend.length) {
		try { sessionStorage.removeItem(VERSUCHE); } catch {}
		if (!versuche.anzahl) return;
		const module = [...new Set(versuche.dateien.map(({ url }) => kategorie(url)))].join(", ");
		const melde = () => ui.notifications?.warn(`Erst nach ${versuche.anzahl}× Neuladen vollständig geladen: ${module}`);
		return game?.ready ? melde() : Hooks.once("ready", melde);
	}
	console.warn("🌀 [Splash] Dateien nicht geladen:", fehlend.map((f) => kurz(f.url)));
	fehler.unshift(...fehlend.map((f) => ({ quelle: kategorie(f.url), text: `Datei nicht geladen${f.status ? ` (HTTP ${f.status})` : ""}: ${kurz(f.url)}${f.fehler ? ` – ${f.fehler}` : ""}${f.ursache ? ` – Ursache: ${f.ursache}` : ""}${f.heilung ? ` – Nachladen scheiterte: ${f.heilung}` : ""}` })));
	const hilftNeuladen = fehlend.some((f) => !(f.status >= 400 && f.status < 500));
	if (hilftNeuladen && (versuche.anzahl <= NEU_LADEN_MAX)) {
		const versuch = versuche.anzahl + 1;
		const hart = versuch > NEU_LADEN_MAX;
		try {
			sessionStorage.setItem(VERSUCHE, JSON.stringify({ anzahl: versuch, dateien: [...versuche.dateien, ...fehlend.map(({ url, ursache }) => ({ url, versuch, ursache: ursache?.slice(0, 300) }))] }));
		} catch { return zeigeLuecke(); }
		clearInterval(anzeige);
		aktuell.textContent = hart ? `Dateien fehlen weiter, hole sie frisch vom Server (Versuch ${versuch} von ${versuch}) …`
			: `Dateien fehlen, lade neu (Versuch ${versuch} von ${NEU_LADEN_MAX + 1}) …`;
		zeigeKasten(`Module nicht geladen – Neuladen ${versuch} von ${NEU_LADEN_MAX + 1}`, fehlend.map((f) => f.url),
			hart ? "Hole die Dateien frisch vom Server, dann lädt die Seite neu …" : "Die Seite lädt gleich selbst neu.");
		if (!hart) return location.reload();
		const frisch = Promise.allSettled(fehlend.map(({ url }) => fetch(url, { cache: "reload" })));
		return Promise.race([frisch, new Promise((r) => setTimeout(r, HART_WARTEN_MS))]).then(() => location.reload());
	}
	try { sessionStorage.removeItem(VERSUCHE); } catch {}
	zeigeLuecke();
});
const zeigeLuecke = () => {
	dateienFehlen = true;
	if (!beendet) return;
	if (!splash.classList.contains("weg")) return zeigeFehler("Dateien fehlen");
	ui.notifications?.error("Nicht alle Moduldateien wurden geladen. Details in der Konsole (F12); Neuladen (F5) kann helfen.", { permanent: true });
};

const zeigeFehler = (grund) => {
	const offen = PHASEN.find((ph) => !erledigt.has(ph.hook));
	const kasten = el("div", "fehler");
	const kopf = (grund === "Dateien fehlen") ? "Nicht alle Moduldateien geladen" : offen ? `Laden hängt bei: ${offen.label}` : `Laden abgebrochen (${grund})`;
	kasten.append(el("strong", "", kopf));
	if (fehler.length) {
		const liste = el("ul");
		for (const f of fehler.slice(0, FEHLER_ANZEIGE)) liste.append(el("li", "", `${f.quelle} – ${f.text}`));
		if (fehler.length > FEHLER_ANZEIGE) liste.append(el("li", "mehr", `… und ${fehler.length - FEHLER_ANZEIGE} weitere`));
		kasten.append(liste);
	} else kasten.append(el("p", "", "Keine Fehlermeldungen – vermutlich lädt etwas sehr langsam."));
	kasten.append(el("p", "", "Details in der Konsole (F12)."));
	const knopf = el("button", "", "Trotzdem weiter");
	knopf.type = "button";
	knopf.addEventListener("click", () => ausblenden(true));
	kasten.append(knopf);
	platz.replaceWith(kasten);
	platz = kasten;
	aktuell.textContent = `Abgebrochen (${grund})`;
	splash.classList.add("hakt");
};

let bericht = null;
export const ladebericht = () => bericht;
const baueBericht = (grund) => {
	const langsam = phasenFolge().reduce((a, b) => (b.dauer > a.dauer ? b : a));
	return {
		zeit: Date.now(), dauer: performance.now(), ende: grund,
		haengt: PHASEN.find((ph) => !erledigt.has(ph.hook))?.label ?? null,
		langsam: { name: langsam.name, dauer: langsam.dauer },
		herkunft: nachHerkunft().slice(0, 3).map(({ name, dateien, summe }) => ({ name, dateien, summe })),
		ruckler: { anzahl: ruckler.length, summe: ruckler.reduce((n, r) => n + r.dauer, 0) },
		fehler: [...frueher, ...fehler].slice(0, 20)
	};
};

let beendet = false;
const ausblenden = (vomKnopf = false) => {
	if (splash.classList.contains("weg")) return;
	if (dateienFehlen && !vomKnopf) return;
	splash.classList.add("weg");
	setTimeout(() => { augeLauf = false; splash.remove(); }, 1000);
};
const fertig = (grund) => {
	if (beendet) return;
	beendet = true;
	clearInterval(kriechen);
	clearInterval(wechsler);
	clearInterval(anzeige);
	rafLauf = false;
	try { if (analyseAktiv()) ladeanalyse(); } catch (err) { console.warn("🌀 [Ladeanalyse] fehlgeschlagen:", err); }
	try {
		bericht = baueBericht(grund);
		Hooks.callAll("foundrySplashBericht", bericht);
	} catch (err) { console.warn("🌀 [Ladebericht] fehlgeschlagen:", err); }
	if (grund === "Notbremse" || (grund === "Szene-Timeout" && fehler.length)) return zeigeFehler(grund);
	if (dateienFehlen) return zeigeFehler("Dateien fehlen");
	setze(100);
	aktuell.textContent = `Fertig (${grund})`;
	text.textContent = eigene.ende || thema.ende;
	setTimeout(ausblenden, 500);
};
Hooks.once("ready", () => {
	const szenenPhasen = PHASEN.filter((ph) => ph.hook.startsWith("canvas"));
	if (canvas?.ready) szenenPhasen.forEach(phaseErledigt);
	if (erledigt.has("canvasReady")) return fertig("Welt und Szene geladen");
	if (game.settings.get("core", "noCanvas") || !game.scenes?.current) {
		szenenPhasen.forEach(phaseErledigt);
		return fertig("Welt ohne Szene");
	}
	const warten = setInterval(() => {
		if (erledigt.has("canvasReady")) { clearInterval(warten); fertig("Welt und Szene geladen"); }
	}, 200);
	setTimeout(() => { clearInterval(warten); fertig("Szene-Timeout"); }, CANVAS_WARTEN_MS);
});
setTimeout(() => fertig("Notbremse"), NOTBREMSE_MS);

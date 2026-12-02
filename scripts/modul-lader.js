const LEBEN = ["init", "i18nInit", "setup", "ready", "canvasReady"];
const VERSUCHE = 3;
const warte = (ms) => new Promise((r) => setTimeout(r, ms));
const gefeuert = () => globalThis.splashFrueh?.gefeuert ?? new Map();
const dateiname = (url) => decodeURIComponent(new URL(url, location.href).pathname.split("/").pop());

const IMPORT = /(?:^|[\s;}])(?:import|export)\s+(?:[^"'`;]*?\sfrom\s*)?["']([^"']+)["']/g;

export const diagnose = async (url, { max = 80, parallel = 6 } = {}) => {
	const gesehen = new Set([url]);
	const warten = [url];
	const probleme = [];
	let geholt = 0;
	const arbeiter = async () => {
		while (warten.length && geholt < max) {
			const u = warten.shift();
			geholt++;
			try {
				const antwort = await fetch(u, { cache: "no-store" });
				if (!antwort.ok) { probleme.push({ url: u, grund: `HTTP ${antwort.status}` }); continue; }
				const text = await antwort.text();
				for (const m of text.matchAll(IMPORT)) {
					if (!m[1].startsWith(".") && !m[1].startsWith("/")) continue;
					const ziel = new URL(m[1], u);
					if (ziel.origin === location.origin && !gesehen.has(ziel.href)) { gesehen.add(ziel.href); warten.push(ziel.href); }
				}
			} catch (err) { probleme.push({ url: u, grund: String(err?.message ?? err).slice(0, 60) }); }
		}
	};
	await Promise.all(Array.from({ length: parallel }, arbeiter));
	return {
		geprueft: geholt, probleme,
		text: probleme.length ? probleme.map((p) => `${dateiname(p.url)}: ${p.grund}`).join(", ") : `alle ${geholt} Dateien einzeln abrufbar`
	};
};

const mitNachspielen = async (aufgabe) => {
	const H = globalThis.Hooks;
	const warteschlange = [];
	const alt = { on: H.on, once: H.once };
	const fang = (original, einmal) => function (hook, fn, ...rest) {
		if (gefeuert().has(hook) && typeof fn === "function" && (hook !== "canvasReady" || globalThis.canvas?.ready)) {
			warteschlange.push({ hook, fn });
			if (einmal) return -1;
		}
		return original.call(this, hook, fn, ...rest);
	};
	H.on = fang(alt.on, false);
	H.once = fang(alt.once, true);
	const nachgespielt = new Set();
	const fehler = [];
	try {
		await aufgabe();
		while (warteschlange.length) {
			warteschlange.sort((a, b) => LEBEN.indexOf(a.hook) - LEBEN.indexOf(b.hook));
			const { hook, fn } = warteschlange.shift();
			nachgespielt.add(hook);
			try { await fn(...(gefeuert().get(hook) ?? [])); } catch (err) {
				console.error(`🌀 [Splash] Nachgespielter Hook "${hook}" warf:`, err);
				fehler.push(`${hook}: ${String(err?.message ?? err).slice(0, 80)}`);
			}
		}
	} finally {
		H.on = alt.on;
		H.once = alt.once;
	}
	return { nachgespielt: LEBEN.filter((h) => nachgespielt.has(h)), fehler };
};

const istAbrufFehler = (err) => err instanceof TypeError && /import|fetch|load/i.test(err.message);

export const istSystem = (url) => new URL(url, location.href).pathname.startsWith("/systems/");

export const heile = async (liste) => {
	if (!globalThis.splashFrueh?.verfolgt) return liste.map(({ url }) => ({ url, geheilt: false, hinweis: "Hooks nicht verfolgt" }));
	const ergebnisse = [];
	for (const { url } of liste) {
		if (istSystem(url)) {
			ergebnisse.push({ url, geheilt: false, hinweis: "System wird nicht nachgeladen" });
			continue;
		}
		let hinweis = "";
		let geheilt = null;
		for (let versuch = 1; versuch <= VERSUCHE && !geheilt; versuch++) {
			try {
				await fetch(url, { cache: "reload" }).catch(() => {});
				const ziel = versuch === 1 ? url : `${url}${url.includes("?") ? "&" : "?"}splash-heilen=${versuch}`;
				const lauf = await mitNachspielen(() => import(ziel));
				geheilt = { versuch, ...lauf };
			} catch (err) {
				hinweis = String(err?.message ?? err).slice(0, 100);
				if (!istAbrufFehler(err)) break;
				await warte(500 * versuch);
			}
		}
		ergebnisse.push(geheilt ? { url, geheilt: true, ...geheilt } : { url, geheilt: false, hinweis });
	}
	return ergebnisse;
};

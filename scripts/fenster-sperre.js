const MODUL = "splash";
const gesperrte = new WeakSet();

const aktiv = () => { try { return game.settings.get(MODUL, "escSperre"); } catch { return false; } };
export const istGesperrt = (app) => gesperrte.has(app);

const kopf = (app) => {
	const el = app.element instanceof HTMLElement ? app.element : app.element?.[0];
	return el?.querySelector(":scope > .window-header");
};

function zeige(app) {
	const knopf = kopf(app)?.querySelector(":scope > .splash-esc-sperre");
	if (!knopf) return;
	const zu = gesperrte.has(app);
	knopf.classList.toggle("fa-lock", zu);
	knopf.classList.toggle("fa-lock-open", !zu);
	knopf.classList.toggle("aktiv", zu);
	const text = zu ? "Esc-Sperre an: Esc schließt dieses Fenster nicht" : "Esc-Sperre aus";
	knopf.dataset.tooltip = text;
	knopf.setAttribute("aria-label", text);
	knopf.setAttribute("aria-pressed", String(zu));
}

export function sperre(app, zu) {
	if (zu) gesperrte.add(app); else gesperrte.delete(app);
	zeige(app);
}

function knopfEinbauen(app) {
	if (!aktiv()) return;
	const header = kopf(app);
	if (!header || header.querySelector(":scope > .splash-esc-sperre")) return zeige(app);
	const knopf = document.createElement(app instanceof foundry.applications.api.ApplicationV2 ? "button" : "a");
	knopf.className = "splash-esc-sperre fa-solid fa-lock-open";
	if (knopf.tagName === "BUTTON") { knopf.type = "button"; knopf.classList.add("header-control", "icon"); }
	else knopf.classList.add("header-button", "control");
	knopf.addEventListener("pointerdown", (ev) => ev.stopPropagation());
	knopf.addEventListener("click", (ev) => {
		ev.preventDefault();
		ev.stopPropagation();
		sperre(app, !gesperrte.has(app));
	});
	const schliessen = header.querySelector(':scope > [data-action="close"], :scope > .header-button.close');
	header.insertBefore(knopf, schliessen ?? null);
	zeige(app);
}

Hooks.once("init", () => {
	game.settings.register(MODUL, "escSperre", {
		name: "Esc-Sperre für Fenster",
		hint: "Zeigt in jeder Fenster-Titelleiste ein Schloss. Gesperrte Fenster schließt Esc nicht, das X schon. " +
			"Wirkt ab dem nächsten Öffnen eines Fensters.",
		scope: "client", config: true, type: Boolean, default: true
	});
});

Hooks.on("renderApplicationV2", (app) => { if (app.hasFrame) knopfEinbauen(app); });
const V1 = foundry.appv1?.api?.Application;
if (V1) {
	const callHooks = V1.prototype._callHooks;
	V1.prototype._callHooks = function(hookName, ...args) {
		const ergebnis = callHooks.call(this, hookName, ...args);
		if ((hookName === "render") && this.popOut) {
			try { knopfEinbauen(this); } catch (err) { console.warn("🌀 [Esc-Sperre] Knopf nicht eingebaut:", err); }
		}
		return ergebnis;
	};
}

Hooks.once("ready", () => {
	const aktion = game.keybindings.actions.get("core.dismiss");
	if (!aktion?.onDown) return console.warn("🌀 [Esc-Sperre] core.dismiss nicht gefunden, Sperre wirkungslos");
	const original = aktion.onDown;
	const umhuellt = aktion.onDown = function(context) {
		if (!aktiv()) return original.call(this, context);
		const v2 = [...foundry.applications.instances].filter(([, app]) => gesperrte.has(app));
		const v1 = Object.entries(ui.windows).filter(([, app]) => gesperrte.has(app));
		for (const [id] of v2) foundry.applications.instances.delete(id);
		for (const [id] of v1) delete ui.windows[id];
		try { return original.call(this, context); } finally {
			for (const [id, app] of v2) if (!foundry.applications.instances.has(id)) foundry.applications.instances.set(id, app);
			for (const [id, app] of v1) ui.windows[id] ??= app;
		}
	};
	for (const liste of game.keybindings.activeKeys.values()) {
		for (const b of liste) if ((b.action === "core.dismiss") && (b.onDown === original)) b.onDown = umhuellt;
	}
});

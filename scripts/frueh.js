(() => {
	const PUFFER = 2000;
	try {
		performance.setResourceTimingBufferSize(PUFFER);
		performance.addEventListener("resourcetimingbufferfull", () => {
			performance.setResourceTimingBufferSize(performance.getEntriesByType("resource").length * 2);
		});
	} catch (err) {  }

	const kaputt = new Set();
	addEventListener("error", (e) => {
		const t = e.target;
		const url = (t instanceof HTMLScriptElement) ? t.src : ((t instanceof HTMLLinkElement) && (t.rel === "stylesheet")) ? t.href : "";
		if (url) kaputt.add(url);
	}, true);
	const gefeuert = new Map();
	let verfolgt = false;
	try {
		const LEBEN = ["init", "i18nInit", "setup", "ready", "canvasReady"];
		for (const name of ["callAll", "call"]) {
			const original = Hooks[name];
			Hooks[name] = function (hook, ...args) {
				if (LEBEN.includes(hook)) gefeuert.set(hook, args);
				return original.call(this, hook, ...args);
			};
		}
		verfolgt = true;
	} catch (err) {  }
	globalThis.splashFrueh = { kaputt, gefeuert, verfolgt };
})();

const MODUL = "splash";
const SCHWELLE = 200;
const CC = foundry.documents.collections.CompendiumCollection;
const FELDER = { depth: undefined, children: undefined, displayed: false };

const veraltet = new WeakSet();
const VORHER = Symbol("vorher");
let aktiv = false;

const originalInitializeTree = CC.prototype.initializeTree;
let besitzer = CC.prototype;
while (besitzer && !Object.getOwnPropertyDescriptor(besitzer, "tree")) besitzer = Object.getPrototypeOf(besitzer);
const originalTree = Object.getOwnPropertyDescriptor(besitzer, "tree").get;

const baue = (pack) => {
	if (!veraltet.has(pack)) return;
	veraltet.delete(pack);
	originalInitializeTree.call(pack);
};
const datenfeld = (obj, feld, value) => Object.defineProperty(obj, feld, { value, writable: true, enumerable: true, configurable: true });

CC.prototype.initializeTree = function() {
	if (!aktiv || (this.folders.size <= SCHWELLE)) {
		veraltet.delete(this);
		return originalInitializeTree.call(this);
	}
	veraltet.add(this);
	const pack = this;
	for (const folder of this.folders) {
		for (const [feld, start] of Object.entries(FELDER)) {
			const alt = Object.getOwnPropertyDescriptor(folder, feld);
			const vorher = !alt ? start : ("value" in alt) ? alt.value : (alt.get && (VORHER in alt.get)) ? alt.get[VORHER] : start;
			const get = function() {
				baue(pack);
				const jetzt = Object.getOwnPropertyDescriptor(this, feld);
				if ("value" in jetzt) return jetzt.value;
				datenfeld(this, feld, vorher);
				return vorher;
			};
			get[VORHER] = vorher;
			Object.defineProperty(folder, feld, {
				configurable: true, enumerable: true, get,
				set(value) { datenfeld(this, feld, value); }
			});
		}
	}
};

Object.defineProperty(CC.prototype, "tree", {
	configurable: true,
	get() {
		baue(this);
		return originalTree.call(this);
	}
});

Hooks.once("init", () => {
	game.settings.register(MODUL, "baumBeiBedarf", {
		name: "Ordnerbaum großer Compendien bei Bedarf",
		hint: `Baut den Ordnerbaum von Compendium-Packs mit mehr als ${SCHWELLE} Ordnern erst beim ersten Öffnen statt beim Laden der Welt. ` +
			"Spart beim Laden je nach System einige hundert Millisekunden. Wirkt beim nächsten Laden der Welt.",
		scope: "world", config: true, type: Boolean, default: true
	});
	aktiv = game.settings.get(MODUL, "baumBeiBedarf");
});

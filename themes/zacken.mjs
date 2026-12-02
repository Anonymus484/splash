// Symbol-Baustein: n Kopien einer <defs>-Form, gleichmäßig um den Mittelpunkt gedreht.
// Symbole liegen in viewBox -50..50; der Kreis mit Radius ~17 in der Mitte bleibt dem Auge.
export const zacken = (n, def) => Array.from({ length: n }, (_, i) => `<use href="#${def}" transform="rotate(${(i * 360) / n})"/>`).join("");

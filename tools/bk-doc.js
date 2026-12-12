// Fabrique docs/bk-cartes.md (tableau lisible de la BK des cartes) à partir de lang/bk-cartes.js.
// Lancer : node tools/bk-doc.js
global.window = {}; global.document = { getElementById: () => ({ value: "fr" }) };
const fs = require("fs"), path = require("path"), root = path.join(__dirname, "..");
require(path.join(root, "lang/bk-cartes.js")); require(path.join(root, "lang/personnages.js"));
const M = eval(fs.readFileSync(path.join(root, "js/mentaliste.js"), "utf8") + "; Mentaliste");
const BK = window.BK_CARTES, C = BK.concepts, B = BK.base;
const nm = k => ((window.KIBOO_CHARACTERS.fr[k] || "").match(/^Je suis (.+?) ?!/) || [, k])[1];
const lab = f => C[f].say.fr;
let out = "# BK des cartes pour « ZeMowg le mentaliste »\n\n" +
  "Fabriqué par `node tools/bk-doc.js` à partir de `lang/bk-cartes.js` (ne pas corriger ici : corriger `lang/bk-cartes.js`).\n" +
  "Colonnes 3 à 6 : la BK de l'auteure (bkKiboomGenerale.pl). Colonne « est » : les abstractions directes (premier jet de Claude, à corriger). " +
  "Dernière colonne : tout ce que ZeMowg peut en déduire (avec les parents des concepts).\n\n" +
  "| Carte | Nom | Personnage | Famille | Couleur | Pattes | est | ZeMowg en déduit |\n|---|---|---|---|---|---|---|---|\n";
M.DECK.forEach(k => {
  const ch = B.character[k];
  const all = [...M.feats()[k]].filter(f => (C[f].kind || "concept") !== "surface").map(lab).join(", ");
  out += `| ${k} | ${nm(k)} | ${ch} | ${B.family[k.split("-")[0]]} | ${B.color[ch] || "—"} | ${B.legs[ch] || "—"} | ${(BK.is[ch] || []).join(", ")} | ${all} |\n`;
});
out += "\n## Les concepts et leurs parents\n\n| Concept | Sorte | Parents | ZeMowg dit |\n|---|---|---|---|\n";
Object.entries(C).filter(([, c]) => (c.kind || "concept") !== "surface").forEach(([id, c]) => { out += `| ${id} | ${c.kind || "concept"} | ${(c.is || []).join(", ") || "—"} | ${c.say.fr} |\n`; });
fs.writeFileSync(path.join(root, "docs/bk-cartes.md"), out);
console.log("docs/bk-cartes.md écrit");

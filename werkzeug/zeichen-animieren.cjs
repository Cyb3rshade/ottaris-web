// Erzeugt aus img/zeichen.svg zwei animierte Kopien: img/zeichen-animiert.svg (Startseite) und img/zeichen-404.svg (Fehlerseite, der Otter sucht den Stern).
// zeichen-animiert.svg: gleiches Zeichen, dazu ein <style>-Block, der den Leitstern
// pulsieren lässt, die kleinen Sterne funkeln lässt und die Wellen sanft wiegt. Das Original bleibt unverändert.
// Aufruf im Repo: node werkzeug/zeichen-animieren.cjs   (nach jedem neuen Logo noch einmal ausführen)
// Kennungen aus dem Logo-Master: stern-gross, sterne-klein, punkte, form-19347 und form-19349 (die zwei Wellen), 2. Kreis in #himmel (Schimmer).
const fs = require("fs"), path = require("path");
const dir = path.join(__dirname, "../img"), src = fs.readFileSync(path.join(dir, "zeichen.svg"), "utf8");
const css = `
  /* nur wenn das Gerät Bewegung erlaubt (prefers-reduced-motion) */
  @media (prefers-reduced-motion: no-preference) {
    #stern-gross { transform-box: fill-box; transform-origin: center; animation: puls 4.5s ease-in-out infinite; }
    #himmel circle:last-child { animation: schimmer 4.5s ease-in-out infinite; }
    #sterne-klein, #punkte { animation: funkeln 6s ease-in-out infinite; }
    #form-19347 { animation: welle-a 6s ease-in-out infinite; }
    #form-19349 { animation: welle-b 7.5s ease-in-out -2s infinite; }
  }
  @keyframes puls { 0%, 100% { transform: scale(1); opacity: 1; } 50% { transform: scale(1.18); opacity: .8; } }
  @keyframes schimmer { 0%, 100% { opacity: 1; } 50% { opacity: .5; } }
  @keyframes funkeln { 0%, 100% { opacity: 1; } 50% { opacity: .5; } }
  @keyframes welle-a { 0%, 100% { transform: translate(0, 0); } 50% { transform: translate(-5px, 2px); } }
  @keyframes welle-b { 0%, 100% { transform: translate(0, 0); } 50% { transform: translate(6px, -2px); } }
`;
if (!src.includes("</title>")) throw new Error("zeichen.svg hat keinen <title>");
fs.writeFileSync(path.join(dir, "zeichen-animiert.svg"), src.replace("</title>", `</title>\n  <style>${css}  </style>`));
console.log("img/zeichen-animiert.svg geschrieben");

// Fehlerseite: Der Stern wandert in kleinen Bögen, der Otter dreht den Kopf mit (starrer Dreh um den Halsansatz).
// Die Wellen und ihre hellen Kämme (form-19347 bis form-19352) bleiben im Wasser. Drehung und Wandern nutzen die einzelnen
// Eigenschaften rotate und translate, damit Puls und Schimmer aus dem Startseiten-Zeichen unverändert weiterlaufen.
const otter = "#otter-und-wellen path:not(#form-19347):not(#form-19348):not(#form-19349):not(#form-19350):not(#form-19351):not(#form-19352)";
const css404 = css + `
  @media (prefers-reduced-motion: no-preference) {
    #stern-gross { animation: puls 4.5s ease-in-out infinite, stern-wandert 9s ease-in-out infinite; }
    #himmel circle:last-child { animation: schimmer 4.5s ease-in-out infinite, stern-wandert 9s ease-in-out infinite; }
    ${otter} { transform-origin: 330px 320px; animation: otter-schaut 9s ease-in-out infinite; }
  }
  @keyframes stern-wandert { 0%, 100% { translate: 0 0; } 22% { translate: -46px 18px; } 48% { translate: -12px 42px; } 72% { translate: 30px 24px; } }
  @keyframes otter-schaut { 0%, 100% { rotate: 0deg; } 22% { rotate: -4.3deg; } 48% { rotate: 1.7deg; } 72% { rotate: 4.5deg; } }
`;
fs.writeFileSync(path.join(dir, "zeichen-404.svg"), src.replace("</title>", `</title>\n  <style>${css404}  </style>`));
console.log("img/zeichen-404.svg geschrieben");

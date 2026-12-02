// Erzeugt img/zeichen-animiert.svg aus img/zeichen.svg: gleiches Zeichen, dazu ein <style>-Block, der den Leitstern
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

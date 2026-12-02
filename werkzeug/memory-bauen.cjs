// Otter-Memory für die 404-Seite, ganz ohne Skripte: erzeugt memory.css und setzt das Spielfeld in 404.html
// (zwischen <!-- MEMORY:START --> und <!-- MEMORY:END -->). Aufruf im Repo: node werkzeug/memory-bauen.cjs
//
// So funktioniert es (nur HTML und CSS):
// - Acht Karten, vier Paare, höchstens ZUEGE Züge. Jeder Zug hat zwei Häkchen-Gruppen: erste Karte (a) und zweite Karte (b).
// - Die Eingaben a<Zug>-<Karte> und b<Zug>-<Karte> stehen als Geschwister im Formular. Ein Paar ist gefunden, wenn in irgendeinem Zug
//   beide Karten angehakt sind: #a3-1:checked ~ #b3-6:checked (a steht im Dokument vor b, deshalb funktioniert "~").
// - Nur die Gruppe des aktuellen Schritts ist sichtbar und anklickbar (Regeln mit :has() und :not(:has())).
// - Falsche Paare bleiben offen, bis die erste Karte des nächsten Zugs gewählt wird. Dadurch braucht es keine Zeitsteuerung.
// - Zähler (Züge, Paare) sind CSS-Zähler an Markern, Gewonnen und Verloren sind Regeln über :has(). "Nochmal" ist ein Formular-Reset.
// - Drei Anordnungen der Karten über :target (#d1 bis #d3), die Links laden die Seite neu und setzen damit alles zurück.
const fs = require("fs"), path = require("path");
const ROOT = path.join(__dirname, ".."), ZUEGE = 10, KARTEN = [1, 2, 3, 4, 5, 6, 7, 8];
// Karten-Nummer = Platz in der ersten Anordnung (von links oben nach rechts unten)
const SYMBOL = { 1: "stern", 2: "muschel", 3: "fisch", 4: "welle", 5: "fisch", 6: "stern", 7: "welle", 8: "muschel" };
const PAARE = [[1, 6], [2, 8], [3, 5], [4, 7]];
const ANORDNUNG = { 2: { 1: 5, 2: 1, 3: 7, 4: 3, 5: 2, 6: 8, 7: 6, 8: 4 }, 3: { 1: 8, 2: 4, 3: 2, 4: 6, 5: 7, 6: 1, 7: 3, 8: 5 } };
const NAME = { stern: "Stern", welle: "Welle", muschel: "Muschel", fisch: "Fisch" };
const ICON = { // 24er Raster, Linien, currentColor (Regel aus dem Styleguide)
  stern: '<path d="M12 4c.6 4.2 2.2 5.8 6.4 6.4C14.2 11 12.6 12.6 12 16.8 11.4 12.6 9.8 11 5.6 10.4 9.8 9.8 11.4 8.2 12 4z"/><path d="M18.5 16.5c.3 1.7.8 2.2 2.5 2.5-1.7.3-2.2.8-2.5 2.5-.3-1.7-.8-2.2-2.5-2.5 1.7-.3 2.2-.8 2.5-2.5z"/>',
  welle: '<path d="M3 9.5c2-3 4-3 6 0s4 3 6 0 4-3 6 0"/><path d="M3 15.5c2-3 4-3 6 0s4 3 6 0 4-3 6 0"/>',
  muschel: '<path d="M12 20 4.5 11a8 8 0 0 1 15 0z"/><path d="M12 20V5.5M8.3 18.3 7.4 7.2M15.7 18.3l.9-11.1"/>',
  fisch: '<path d="M3 12c3-5 8-6 13-3l5-2v10l-5-2c-5 3-10 2-13-3z"/><circle cx="8.5" cy="11" r=".7"/>',
};
const partner = k => PAARE.find(p => p.includes(k)).find(x => x !== k);
const paarVon = k => PAARE.findIndex(p => p.includes(k)) + 1;
const ids = { a: (t, k) => `a${t}-${k}`, b: (t, k) => `b${t}-${k}` };
const T = Array.from({ length: ZUEGE }, (_, i) => i + 1);

// Ein Paar (x, y) gilt als gefunden, wenn es in irgendeinem Zug in beiden Reihenfolgen angehakt wurde
const gefunden = ([x, y]) => `:has(${T.flatMap(t => [`#${ids.a(t, x)}:checked ~ #${ids.b(t, y)}:checked`, `#${ids.a(t, y)}:checked ~ #${ids.b(t, x)}:checked`]).join(", ")})`;
const P = PAARE.map(gefunden);
const GEWONNEN = P.join("");            // alle vier Paare
const FERTIG = `:has(.gb${ZUEGE}:checked)`; // letzter Zug gespielt

// ---------- HTML ----------
let eingaben = "", brett = "";
for (const t of T) {
  for (const k of KARTEN) eingaben += `<input type="checkbox" class="i ga${t} c${k}" id="${ids.a(t, k)}" aria-label="Zug ${t}, erste Karte, Karte ${k}">`;
  for (const k of KARTEN) eingaben += `<input type="checkbox" class="i gb${t} c${k}" id="${ids.b(t, k)}" aria-label="Zug ${t}, zweite Karte, Karte ${k}">`;
}
for (const k of KARTEN) {
  let labels = "";
  for (const t of T) labels += `<label class="l la${t} c${k}" for="${ids.a(t, k)}" aria-hidden="true"></label><label class="l lb${t} c${k}" for="${ids.b(t, k)}" aria-hidden="true"></label>`;
  brett += `<div class="k k${k}"><span class="rueck"></span><span class="vorn"><svg class="sym" width="28" height="28" viewBox="0 0 24 24" aria-hidden="true">${ICON[SYMBOL[k]]}</svg></span>${labels}</div>`;
}
const marker = T.map(t => `<i class="zm zm${t}"></i>`).join("") + PAARE.map((_, i) => `<i class="pm pm${i + 1}"></i>`).join("");
const html = `<!-- MEMORY:START (erzeugt mit werkzeug/memory-bauen.cjs, nicht von Hand ändern) -->
<section class="spiel-wrap" aria-labelledby="memory-titel">
  <h2 id="memory-titel">Otter-Memory</h2>
  <p class="spiel-text">Finde die vier Paare in höchstens ${ZUEGE} Zügen. Tippe zwei Karten an. Passen sie nicht, bleiben sie offen, bis du die nächste Karte antippst. Das Spiel ist rein visuell.</p>
  <form class="spiel" autocomplete="off">
    ${eingaben}
    <i class="d" id="d1"></i><i class="d" id="d2"></i><i class="d" id="d3"></i>
    ${marker}
    <p class="stand">Züge <span class="cz"></span> von ${ZUEGE} · Paare <span class="cp"></span> von ${PAARE.length}</p>
    <div class="brett">${brett}</div>
    <p class="ende win" role="status">Geschafft! Alle vier Paare in <span class="cz"></span> Zügen. Der Otter ist stolz.</p>
    <p class="ende lose" role="status">Die ${ZUEGE} Züge sind um. Der Otter übt gern noch eine Runde mit dir.</p>
    <div class="aktionen">
      <button type="reset" class="btn ghost">Nochmal spielen</button>
      <span class="anord">Karten neu mischen: <a href="/404.html?karten=1#d1">1</a> <a href="/404.html?karten=2#d2">2</a> <a href="/404.html?karten=3#d3">3</a></span>
    </div>
  </form>
</section>
<p class="spiel-nein">Für das Otter-Memory braucht dein Browser eine neuere Version. Die Seite funktioniert sonst ganz normal.</p>
<!-- MEMORY:END -->`;

// ---------- CSS ----------
const alle = (t) => [["a", t], ["b", t]];
// Bedingung, unter der Schritt (a|b, Zug t) aktiv ist
const bedingung = (p, t) => p === "a"
  ? (t === 1 ? `:not(:has(.ga1:checked))` : `:has(.gb${t - 1}:checked):not(:has(.ga${t}:checked))`)
  : `:has(.ga${t}:checked):not(:has(.gb${t}:checked))`;
let css = `/* Otter-Memory (404-Seite). Erzeugt mit werkzeug/memory-bauen.cjs, nicht von Hand ändern. */
.spiel-wrap { display: none; width: min(100%, 440px); margin-top: 32px; text-align: center; }
.spiel-nein { margin-top: 24px; font-size: 14px; color: var(--muted); }
@supports selector(:has(a)) { .spiel-wrap { display: block; } .spiel-nein { display: none; } }
.spiel-wrap h2 { font-size: 26px; }
.spiel-text { margin: 8px auto 16px; max-width: 40ch; font-size: 15px; line-height: 1.5; color: var(--muted); }
.spiel { position: relative; counter-reset: zug paare; }
.stand { margin: 0 0 12px; font-size: 14px; font-weight: 700; letter-spacing: .04em; color: var(--accent); }
.cz::before { content: counter(zug); } .cp::before { content: counter(paare); }
.i { position: absolute; width: 1px; height: 1px; margin: 0; opacity: 0; display: none; }
.l { display: none; position: absolute; inset: 0; z-index: 2; cursor: pointer; border-radius: 14px; -webkit-tap-highlight-color: transparent; }
.d { display: none; }
/* Zähler-Marker müssen ein Kästchen haben (ausgeblendete Elemente zählen nicht), sind aber unsichtbar */
.zm, .pm { position: absolute; width: 0; height: 0; overflow: hidden; }
.brett { display: grid; grid-template-columns: repeat(4, 1fr); gap: 10px; margin: 0 auto; }
.k { position: relative; aspect-ratio: 3 / 4; border-radius: 14px; min-height: 64px; }
.rueck, .vorn { position: absolute; inset: 0; display: grid; place-items: center; border-radius: 14px; }
.rueck { background: url("/img/zeichen.svg") center / 70% no-repeat, linear-gradient(160deg, #1E2E52, #091226); box-shadow: inset 0 0 0 1.5px var(--rule), 0 6px 14px rgba(0, 0, 0, .28); }
.vorn { opacity: 0; transition: opacity .2s; background: var(--himmel); color: var(--hellgold); box-shadow: inset 0 0 0 1.5px var(--rule); }
@media (prefers-color-scheme: light) { .vorn { background: #FFFFFF; color: var(--dunkelgold); } }
.sym { width: 56%; height: auto; fill: none; stroke: currentColor; stroke-width: 1.8; stroke-linecap: round; stroke-linejoin: round; }
.ende { display: none; margin: 16px auto 0; max-width: 36ch; padding: 12px 16px; border-radius: 14px; font-weight: 600; line-height: 1.4; background: var(--pill-bg); box-shadow: inset 0 0 0 1px var(--pill-line); }
.aktionen .btn { background: transparent; border: 0; cursor: pointer; color: var(--ink); font: inherit; font-weight: 700; }
.aktionen { display: flex; flex-wrap: wrap; gap: 12px 20px; justify-content: center; align-items: center; margin-top: 18px; }
.anord { font-size: 14px; color: var(--muted); }
.anord a { display: inline-grid; place-items: center; min-width: 32px; min-height: 32px; margin-left: 4px; border-radius: 999px; font-weight: 700; text-decoration: none; color: var(--accent); box-shadow: inset 0 0 0 1px var(--pill-line); }
.anord a:hover { background: var(--pill-bg); }
`;
// Karten-Reihenfolge: Anordnung 1 = Reihenfolge im Dokument, 2 und 3 über :target
for (const k of KARTEN) css += `.k${k} { order: ${k}; }\n`;
for (const [n, m] of Object.entries(ANORDNUNG)) for (const k of KARTEN) css += `.spiel:has(#d${n}:target) .k${k} { order: ${m[k]}; }\n`;
// Der aktive Schritt: Eingaben (Tastatur) und Beschriftungen (Mausklick/Tippen) der Gruppe sichtbar
for (const t of T) for (const p of ["a", "b"]) css += `.spiel${bedingung(p, t)} :is(.g${p}${t}, .l${p}${t}) { display: block; }\n`;
// Dieselbe Karte nicht zweimal im selben Zug
for (const t of T) for (const k of KARTEN) css += `.spiel:has(#${ids.a(t, k)}:checked) :is(#${ids.b(t, k)}, .lb${t}.c${k}) { display: none !important; }\n`;
// Karte ist aufgedeckt: gefunden (bleibt offen), oder in einem Zug gewählt, bis die erste Karte des nächsten Zugs gewählt wird
for (const k of KARTEN) {
  const pk = paarVon(k) - 1, sel = [];
  for (const t of T) for (const p of ["a", "b"]) sel.push(`.spiel:has(#${ids[p](t, k)}:checked)${t < ZUEGE ? `:not(:has(.ga${t + 1}:checked))` : ""} .k${k} .vorn`);
  css += sel.join(",\n") + " { opacity: 1; }\n";
  css += `.spiel${P[pk]} .k${k} .vorn { opacity: 1 !important; box-shadow: inset 0 0 0 2px var(--rule), 0 0 18px var(--glow); }\n`;
  css += `.spiel${P[pk]} .k${k} { pointer-events: none; }\n`;
  css += `.spiel${P[pk]} .i.c${k} { display: none !important; }\n`;
  css += `.spiel:has(.c${k}:focus-visible) .k${k} .rueck { outline: 2px solid var(--focus); outline-offset: 3px; }\n`;
}
// Zähler
for (const t of T) css += `.spiel:has(.gb${t}:checked) .zm${t} { counter-increment: zug; }\n`;
PAARE.forEach((_, i) => css += `.spiel${P[i]} .pm${i + 1} { counter-increment: paare; }\n`);
// Ende: Gewonnen oder Verloren, das Spielfeld wird gesperrt
css += `.spiel${GEWONNEN} .win { display: block; }\n`;
css += `.spiel${FERTIG}:not(${GEWONNEN}) .lose { display: block; }\n`;
css += `.spiel${GEWONNEN} .brett, .spiel${FERTIG} .brett { pointer-events: none; }\n`;
css += `.spiel${GEWONNEN} .i, .spiel${FERTIG} .i { display: none !important; }\n`;

fs.writeFileSync(path.join(ROOT, "memory.css"), css);
const p404 = path.join(ROOT, "404.html"), s = fs.readFileSync(p404, "utf8");
const a = s.indexOf("<!-- MEMORY:START"), b = s.indexOf("<!-- MEMORY:END -->");
if (a < 0 || b < 0) throw new Error("404.html: Marker MEMORY:START/END fehlen");
fs.writeFileSync(p404, s.slice(0, a) + html + s.slice(b + "<!-- MEMORY:END -->".length));
console.log(`memory.css: ${(css.length / 1024).toFixed(1)} KB, Spielfeld: ${(html.length / 1024).toFixed(1)} KB`);

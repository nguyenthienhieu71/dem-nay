// Packs stars, constellation figures and their centres into src/sky.json.
//   node tools/build-sky.mjs <hygdata_v41.csv> <constellations.lines.json> <constellations.json>
// Sources and licences are listed in README.md.
import { readFileSync, writeFileSync } from 'node:fs';
const [csv, lines, centres] = process.argv.slice(2);
if (!centres) { console.error('usage: build-sky.mjs <hyg.csv> <constellations.lines.json> <constellations.json>'); process.exit(1); }
const cells = (l) => { const o = []; let c = '', q = false; for (const ch of l) { if (ch === '"') q = !q; else if (ch === ',' && !q) { o.push(c); c = ''; } else c += ch; } o.push(c); return o; };
const [head, ...rows] = readFileSync(csv, 'utf8').split(/\r?\n/).filter(Boolean).map(cells);
const at = Object.fromEntries(head.map((n, i) => [n, i])), r = (v, d) => +(+v).toFixed(d), turn = (x) => (x + 360) % 360;
const stars = rows.filter((c) => +c[at.id] && +c[at.mag] <= 5.3).sort((a, b) => a[at.mag] - b[at.mag]).map((c) => [r(c[at.ra] * 15, 2), r(c[at.dec], 2), r(c[at.mag], 1), r(c[at.ci] || 0.6, 1), ...(c[at.proper] && +c[at.mag] < 2.1 ? [c[at.proper]] : [])]);
const figures = JSON.parse(readFileSync(lines, 'utf8')).features.map((f) => f.geometry.coordinates.map((l) => l.flatMap(([a, d]) => [r(turn(a), 1), r(d, 1)])));
const names = JSON.parse(readFileSync(centres, 'utf8')).features.map((f) => { const [a, d] = f.properties.display ?? f.geometry.coordinates; return [f.id, r(turn(a), 0), r(d, 0), +f.properties.rank]; });
writeFileSync(new URL('../src/sky.json', import.meta.url), JSON.stringify({ stars, figures: figures.flat(), names }));
console.log(stars.length, 'stars', figures.length, 'figures', names.length, 'names');

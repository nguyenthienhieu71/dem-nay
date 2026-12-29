import SKY from './sky.json';
import { HOUR, PLANETS, horizon, look, position, precess, see, type BodyId, type Place, type Seen } from './astro';
import { ABOUT, DEEP, FIGURES } from './data';
import { where } from './night';
import { current, of, way } from './words';

type Star = [number, number, number, number, string?];
const RAD = Math.PI / 180, TAU = Math.PI * 2;
const mix = (a: number[], b: number[], k: number) => a.map((v, i) => Math.round(v + (b[i] - v) * k));
// what the sky looks like for a given height of the Sun: zenith, horizon
const AIR: [number, number[], number[]][] = [[-18, [7, 9, 24], [13, 17, 42]], [-12, [10, 15, 42], [28, 38, 84]], [-6, [24, 42, 96], [120, 98, 128]], [-1, [58, 98, 168], [244, 158, 108]], [6, [74, 136, 212], [170, 206, 236]]];
export function air(sun: number): [number[], number[]] {
  if (sun <= AIR[0][0]) return [AIR[0][1], AIR[0][2]];
  for (let i = 1; i < AIR.length; i++) if (sun <= AIR[i][0]) { const k = (sun - AIR[i - 1][0]) / (AIR[i][0] - AIR[i - 1][0]); return [mix(AIR[i - 1][1], AIR[i][1], k), mix(AIR[i - 1][2], AIR[i][2], k)]; }
  return [AIR[4][1], AIR[4][2]];
}
const tone = (ci: number) => (ci < 0 ? '#b9ceff' : ci < 0.4 ? '#e6edff' : ci < 0.9 ? '#fff6e2' : ci < 1.4 ? '#ffdcae' : '#ffbe8c');

export function moonFace(g: CanvasRenderingContext2D, x: number, y: number, r: number, lit: number, toSun: number) {
  g.save(); g.translate(x, y); g.rotate(toSun);
  g.fillStyle = '#3a3d55'; g.beginPath(); g.arc(0, 0, r, 0, TAU); g.fill();
  g.fillStyle = '#fbf1d8'; g.beginPath(); g.arc(0, 0, r, -Math.PI / 2, Math.PI / 2); g.ellipse(0, 0, Math.abs(1 - 2 * lit) * r, r, 0, Math.PI / 2, -Math.PI / 2, lit < 0.5); g.fill();
  g.restore();
}

export class Dome {
  facing = 180; chosen = ''; private hits: { id: string; x: number; y: number }[] = [];
  private g: CanvasRenderingContext2D; private w = 1; private d = 1; private queued = false; private t = 0; private p: Place = { lat: 0, lon: 0 };
  constructor(private c: HTMLCanvasElement, private pick: (id: string) => void, private turned: () => void) {
    this.g = c.getContext('2d')!;
    let from: { x: number; y: number; a: number; f: number; moved: boolean } | null = null;
    const angle = (e: PointerEvent) => { const b = c.getBoundingClientRect(); return Math.atan2(e.clientY - b.top - b.height / 2, e.clientX - b.left - b.width / 2) / RAD; };
    c.onpointerdown = (e) => { from = { x: e.clientX, y: e.clientY, a: angle(e), f: this.facing, moved: false }; c.setPointerCapture(e.pointerId); };
    c.onpointermove = (e) => { if (!from) return; if (Math.hypot(e.clientX - from.x, e.clientY - from.y) > 5) from.moved = true; if (from.moved) this.turn(from.f + angle(e) - from.a); };
    c.onpointerup = (e) => {
      if (from && !from.moved) { const b = c.getBoundingClientRect(), x = e.clientX - b.left, y = e.clientY - b.top; let best = 26, id = ''; for (const h of this.hits) { const q = Math.hypot(h.x - x, h.y - y); if (q < best) { best = q; id = h.id; } } this.pick(id); }
      from = null;
    };
    c.onpointercancel = () => { from = null; };
    c.onkeydown = (e) => { const k = e.key === 'ArrowLeft' ? -10 : e.key === 'ArrowRight' ? 10 : 0; if (k) { e.preventDefault(); this.turn(this.facing + k); } };
    new ResizeObserver(() => this.draw()).observe(c);
    void document.fonts.ready.then(() => this.draw());
  }
  turn(f: number) { this.facing = ((f % 360) + 360) % 360; this.turned(); this.draw(); }
  show(t: number, p: Place) { this.t = t; this.p = p; this.draw(); }
  draw() { if (!this.queued) { this.queued = true; requestAnimationFrame(() => { this.queued = false; this.paint(); }); } }
  /** looking up: with south at your feet, east is on the left */
  private at(s: Seen): [number, number] { const r = Math.tan((90 - s.alt) / 2 * RAD) * this.R, a = (s.az - this.facing) * RAD; return [this.w / 2 + r * Math.sin(a), this.w / 2 + r * Math.cos(a)]; }
  private get R() { return this.w / 2 - 26; }

  private paint() {
    const { c, g, t, p } = this;
    this.w = c.clientWidth; this.d = Math.min(devicePixelRatio || 1, 2);
    if (this.w < 20 || !t) return;
    if (c.width !== Math.round(this.w * this.d)) c.width = c.height = Math.round(this.w * this.d);
    g.setTransform(this.d, 0, 0, this.d, 0, 0); g.clearRect(0, 0, this.w, this.w);
    const { w, R } = this, m = w / 2, sun = see('sun', t, p), [top, low] = air(sun.alt), night = Math.max(0, Math.min(1, (-sun.alt - 3) / 11)), small = w < 420;
    this.hits = [];
    const back = g.createRadialGradient(m, m, 0, m, m, R);
    back.addColorStop(0, `rgb(${top})`); back.addColorStop(0.72, `rgb(${mix(top, low, 0.35)})`); back.addColorStop(1, `rgb(${low})`);
    g.save(); g.beginPath(); g.arc(m, m, R, 0, TAU); g.fillStyle = back; g.fill(); g.clip();
    if (sun.alt < 8 && sun.alt > -17) { const [x, y] = this.at({ alt: 0, az: sun.az }), q = g.createRadialGradient(x, y, 0, x, y, R * 0.9); q.addColorStop(0, `rgba(255,150,80,${0.6 * Math.min(1, (sun.alt + 17) / 14)})`); q.addColorStop(1, 'transparent'); g.fillStyle = q; g.fillRect(0, 0, w, w); }

    // the Milky Way: a soft band along the galactic equator, wider and brighter toward its heart
    if (night > 0.2) {
      g.lineCap = 'round';
      for (let l = 0; l < 360; l += 6) {
        const a = l * RAD, eq = (b: number) => { const x = Math.cos(b * RAD) * Math.cos(a), y = Math.cos(b * RAD) * Math.sin(a), z = Math.sin(b * RAD); return [-0.0548756 * x + 0.4941094 * y - 0.8676661 * z, -0.8734371 * x - 0.4448296 * y - 0.1980764 * z, -0.483835 * x + 0.7469822 * y + 0.4559838 * z]; };
        const [x, y, z] = eq(0), s = horizon(Math.atan2(y, x) / RAD, Math.asin(z) / RAD, t, p);
        if (s.alt < -12) continue;
        const [px, py] = this.at(s), heart = Math.exp(-((Math.min(l, 360 - l) / 42) ** 2)), r = R * (0.13 + 0.09 * heart), q = g.createRadialGradient(px, py, 0, px, py, r);
        q.addColorStop(0, `rgba(190,196,235,${(0.05 + 0.08 * heart) * night})`); q.addColorStop(1, 'transparent'); g.fillStyle = q; g.beginPath(); g.arc(px, py, r, 0, TAU); g.fill();
      }
    }
    g.strokeStyle = 'rgba(200,212,255,.13)'; g.lineWidth = 1;
    for (const alt of [30, 60]) { g.beginPath(); g.arc(m, m, Math.tan((90 - alt) / 2 * RAD) * R, 0, TAU); g.stroke(); }
    const put = (ra: number, dec: number) => { const [a, d] = precess(ra, dec, t); return horizon(a, d, t, p); };
    if (night > 0) {
      g.strokeStyle = `rgba(150,178,255,${0.34 * night})`; g.lineWidth = 1.1; g.beginPath();
      for (const f of SKY.figures) { let was: Seen | null = null; for (let i = 0; i < f.length; i += 2) { const s = put(f[i], f[i + 1]); if (was && (s.alt > 0 || was.alt > 0) && s.alt > -30 && was.alt > -30) { const a = this.at(was), b = this.at(s); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); } was = s; } }
      g.stroke();
      for (const [ra, dec, mag, ci] of SKY.stars as Star[]) {
        if (mag > 5.6 * night + 0.2) break;                          // brightest first, so the rest are fainter still
        const s = put(ra, dec); if (s.alt < 0) continue;
        const [x, y] = this.at(s), k = R / 340, r = Math.max(0.5, 3.6 * 10 ** (-0.115 * (mag + 0.8))) * (0.75 + 0.25 * k);
        g.globalAlpha = Math.min(1, (0.4 + (5.6 - mag) * 0.16) * night) * Math.min(1, 0.45 + s.alt / 25); g.fillStyle = tone(ci); g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill();
      }
      g.globalAlpha = 1;
    }
    const boxes: number[][] = [];
    const label = (text: string, x: number, y: number, font: string, colour: string, dx = 0, must = false) => {
      g.font = font;
      // to the right if there is room, otherwise left, below or above; planets are always named, the rest only if they fit
      const q = g.measureText(text).width, tries = dx ? [[x + dx, y], [x - dx - q, y], [x - q / 2, y + dx + 6], [x - q / 2, y - dx - 6]] : [[x - q / 2, y]];
      const fits = ([l, v]: number[]) => [l, l + q].every((e) => Math.hypot(e - m, v - m) < R - 3) && !boxes.some((o) => l - 2 < o[2] && l + q + 2 > o[0] && v - 9 < o[3] && v + 9 > o[1]);
      const spot = tries.find(fits) ?? (must ? tries.find(([l]) => [l, l + q].every((e) => Math.hypot(e - m, y - m) < R)) ?? tries[1] : null);
      if (!spot) return;
      const l = spot[0]; y = spot[1]; boxes.push([l - 2, y - 9, l + q + 2, y + 9]); g.textAlign = 'left'; g.lineWidth = 3; g.strokeStyle = `rgba(${top},.75)`; g.strokeText(text, l, y + 4.5); g.fillStyle = colour; g.fillText(text, l, y + 4.5);
    };
    const sans = '"Be Vietnam Pro",sans-serif', drawn: (() => void)[] = [];

    // the path of whatever has been chosen, an hour to a dot
    if (this.chosen) {
      g.setLineDash([2, 6]); g.lineCap = 'round'; g.lineWidth = 2; g.strokeStyle = '#ffb27a'; g.beginPath(); let pen = false;
      for (let q = -7; q <= 7; q += 0.25) { const s = where(this.chosen, t + q * HOUR, p); if (s.alt < 0) { pen = false; continue; } const [x, y] = this.at(s); if (pen) g.lineTo(x, y); else g.moveTo(x, y); pen = true; }
      g.stroke(); g.setLineDash([]);
    }
    for (const id of ['sun', ...PLANETS, 'moon'] as BodyId[]) {
      const s = see(id, t, p); if (s.alt < -0.5) continue;
      const l = look(id, t), [x, y] = this.at(s);
      if (id !== 'sun' && id !== 'moon' && l.mag > (this.chosen === id ? 99 : 6 * night - 4 * (1 - night))) continue;
      if (id !== 'sun') this.hits.push({ id, x, y });
      if (id === 'sun') { g.fillStyle = '#fff3cf'; g.beginPath(); g.arc(x, y, 13, 0, TAU); g.fill(); continue; }
      if (id === 'moon') {
        const q = g.createRadialGradient(x, y, 8, x, y, 60); q.addColorStop(0, `rgba(250,236,200,${0.4 * l.lit * night})`); q.addColorStop(1, 'transparent'); g.fillStyle = q; g.beginPath(); g.arc(x, y, 60, 0, TAU); g.fill();
        const o = position('sun', t), h = horizon(o.ra, o.dec, t, p), dA = (h.az - s.az) * RAD, bearing = Math.atan2(Math.sin(dA) * Math.cos(h.alt * RAD), Math.cos(s.alt * RAD) * Math.sin(h.alt * RAD) - Math.sin(s.alt * RAD) * Math.cos(h.alt * RAD) * Math.cos(dA));
        // on the chart "up" is toward the middle
        moonFace(g, x, y, 11, l.lit, Math.atan2(m - y, m - x) + bearing);
      } else { g.fillStyle = 'rgba(5,6,20,.55)'; g.beginPath(); g.arc(x, y, 8, 0, TAU); g.fill(); g.fillStyle = ABOUT[id].colour; g.beginPath(); g.arc(x, y, Math.max(3, 5.4 - l.mag * 0.55), 0, TAU); g.fill(); }
      drawn.push(() => label(of(ABOUT[id].name), x, y, `600 ${small ? 13 : 15}px ${sans}`, id === 'moon' ? '#fbf1d8' : ABOUT[id].colour, 15, true));
    }
    for (const b of this.hits) boxes.push([b.x - 8, b.y - 8, b.x + 8, b.y + 8]);           // no name may cover another planet
    drawn.forEach((f) => f());
    if (night > 0.5) for (const o of DEEP) {
      const s = put(o.ra, o.dec); if (s.alt < 3) continue;
      const [x, y] = this.at(s), on = o.id === this.chosen;
      this.hits.push({ id: o.id, x, y });
      g.strokeStyle = on ? '#ffb27a' : 'rgba(255,190,140,.75)'; g.lineWidth = 1.4; g.beginPath(); g.arc(x, y, 4.5, 0, TAU); g.stroke();
      if (on || (o.tool === 'eye' && !small)) label(of(o.name), x, y, `400 13px ${sans}`, '#ffc59b', 10, on);
    }
    if (this.chosen) { const s = where(this.chosen, t, p); if (s.alt > -0.5) { const [x, y] = this.at(s); g.strokeStyle = '#ffb27a'; g.lineWidth = 2.5; g.beginPath(); g.arc(x, y, 18, 0, TAU); g.stroke(); } }
    if (night > 0.45) {
      for (const [ra, dec, mag, , name] of SKY.stars as Star[]) { if (!name || mag > (small ? 0.9 : 1.4)) continue; const s = put(ra, dec); if (s.alt > 4) { const [x, y] = this.at(s); label(name, x, y, `400 12px ${sans}`, 'rgba(226,232,255,.85)', 8); } }
      for (const [id, ra, dec, rank] of SKY.names as [string, number, number, number][]) { if (!FIGURES[id] || rank > (small ? 1 : 2)) continue; const s = put(ra, dec); if (s.alt > 10) { const [x, y] = this.at(s); label(of(FIGURES[id]), x, y, `400 ${small ? 11 : 12.5}px ${sans}`, `rgba(150,178,255,${0.85 * night})`); } }
    }
    g.restore();
    g.strokeStyle = 'rgba(214,222,255,.6)'; g.lineWidth = 2; g.beginPath(); g.arc(m, m, R, 0, TAU); g.stroke();
    g.textAlign = 'center'; g.textBaseline = 'middle';
    for (let a = 0; a < 360; a += 15) {
      const q = (a - this.facing) * RAD, sx = Math.sin(q), sy = Math.cos(q), main = a % 90 === 0;
      if (a % 45) { g.lineWidth = 1; g.beginPath(); g.moveTo(m + sx * R, m + sy * R); g.lineTo(m + sx * (R + 5), m + sy * (R + 5)); g.stroke(); continue; }
      const word = main ? way(a)[0].toUpperCase() + way(a).slice(1) : current() === 'vi' ? way(a).split(' ').map((x) => x[0].toUpperCase()).join('') : way(a).split('-').map((x) => x[0].toUpperCase()).join('');
      g.save(); g.translate(m + sx * (R + 14), m + sy * (R + 14)); let r = -q; if (Math.cos(r) < -0.01) r += Math.PI; g.rotate(r); g.font = `${main ? 600 : 400} ${main ? 14 : 12}px ${sans}`; g.fillStyle = main ? '#f6efe6' : '#a9b0cc'; g.fillText(word, 0, 0); g.restore();
    }
    g.textBaseline = 'alphabetic';
  }
}

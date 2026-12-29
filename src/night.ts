// Turns positions into advice: when it is dark, what is up, and when to look.
import { DAY, EDGE, HOUR, PLANETS, between, crossings, eclipses, gap, horizon, look, peak, phases, precess, see, sunLongitude2000, type BodyId, type Eclipse, type Place, type Seen } from './astro';
import { DEEP, SHOWERS, type Tool } from './data';

const MIN = 60e3;
export type Span = [number, number];
export interface Night {
  sunset: number | null; sunrise: number | null; from: number; to: number;
  dusk: Record<6 | 12 | 18, number | null>; dawn: Record<6 | 12 | 18, number | null>;
  moonrise: number | null; moonset: number | null; lit: number; dark: Span[];
}
export interface Target { id: string; kind: 'body' | 'deep'; tool: Tool; mag: number; best: number; spot: Seen; spans: Span[]; washed: boolean }

/** `noon` is midday local time on the day whose evening you ask about. */
export function night(noon: number, p: Place): Night {
  const sun = (h: number) => crossings((t) => see('sun', t, p).alt - h, noon, noon + DAY, 20 * MIN);
  const down = (h: number) => sun(h).find((c) => !c.up)?.t ?? null, up = (h: number) => sun(h).filter((c) => c.up).pop()?.t ?? null;
  const sunset = down(EDGE.sun), sunrise = up(EDGE.sun), from = (sunset ?? noon + 6 * HOUR) - 30 * MIN, to = (sunrise ?? noon + 18 * HOUR) + 30 * MIN;
  const moon = crossings((t) => see('moon', t, p).alt - EDGE.moon, from, to, 20 * MIN);
  const lit = look('moon', (from + to) / 2).lit;
  const dark = spans(from, to, (t) => see('sun', t, p).alt < -18 && (lit < 0.04 || see('moon', t, p).alt < EDGE.moon));
  return { sunset, sunrise, from, to, dusk: { 6: down(-6), 12: down(-12), 18: down(-18) }, dawn: { 6: up(-6), 12: up(-12), 18: up(-18) }, moonrise: moon.find((c) => c.up)?.t ?? null, moonset: moon.find((c) => !c.up)?.t ?? null, lit, dark };
}
export function spans(from: number, to: number, ok: (t: number) => boolean, stride = 5 * MIN): Span[] {
  const out: Span[] = [];
  let open: number | null = null, t = from;
  for (; t <= to; t += stride) { const y = ok(t); if (y && open === null) open = t; if (!y && open !== null) { out.push([open, t - stride]); open = null; } }
  if (open !== null) out.push([open, t - stride]);
  return out.filter(([a, b]) => b - a >= 10 * MIN);
}
export function where(id: string, t: number, p: Place): Seen {
  const d = DEEP.find((x) => x.id === id);
  if (!d) return see(id as BodyId, t, p);
  const [ra, dec] = precess(d.ra, d.dec, t);
  return horizon(ra, dec, t, p);
}
/** What can really be seen tonight, best first within each kind of equipment. */
export function targets(n: Night, p: Place): Target[] {
  const mid = (n.from + n.to) / 2, out: Target[] = [];
  const sunAlt = new Map<number, number>(), moonAt = new Map<number, Seen>();
  for (let t = n.from; t <= n.to; t += 10 * MIN) { sunAlt.set(t, see('sun', t, p).alt); moonAt.set(t, see('moon', t, p)); }
  const consider = (id: string, kind: Target['kind'], tool: Tool, mag: number, sky: number, floor: number) => {
    let best = 0, score = -1, spot: Seen = { alt: 0, az: 0 }, washed = true;
    for (const [t, sun] of sunAlt) {
      if (sun > sky) continue;
      const s = where(id, t, p);
      if (s.alt < floor) continue;
      // moonlight drowns faint things, more so when the Moon is close to them
      const m = moonAt.get(t)!, glare = kind === 'deep' && m.alt > 0 ? n.lit * (between(s, m) < 40 ? 1 : 0.65) : 0;
      const q = Math.sin(s.alt * Math.PI / 180) * (1 - 0.8 * glare);
      if (q > score) { score = q; best = t; spot = s; washed = glare > 0.35 && !['m45', 'hyades', 'crux', 'albireo'].includes(id); }
    }
    const open = score < 0 ? [] : spans(n.from, n.to, (t) => see('sun', t, p).alt <= sky && where(id, t, p).alt >= floor, 5 * MIN);
    if (open.length) out.push({ id, kind, tool, mag, best, spot, washed, spans: open });       // up for less than ten minutes is not worth the walk
  };
  if (n.lit > 0.015) consider('moon', 'body', 'eye', look('moon', mid).mag, -2, 5);
  for (const id of PLANETS) {
    const mag = look(id, mid).mag, faint = mag > 4.5;
    consider(id, 'body', id === 'neptune' ? 'scope' : faint ? 'bino' : 'eye', mag, faint ? -14 : mag < -1.5 ? -4 : -7, faint ? 20 : 6);
  }
  for (const d of DEEP) consider(d.id, 'deep', d.tool, d.mag, -15, d.dec < -40 ? 6 : 18);
  const rank = (t: Target) => (t.kind === 'body' ? 0 : t.washed ? 200 : 100) - t.spot.alt / 90 * 40 + t.mag * 2;
  return out.sort((a, b) => rank(a) - rank(b));
}

export type Coming =
  | { kind: 'phase'; t: number; quarter: number }
  | { kind: 'shower'; t: number; id: string; rate: number; lit: number }
  | { kind: 'pair'; t: number; a: BodyId; b: BodyId; sep: number; spot: Seen }
  | ({ is: Eclipse['kind']; kind: 'eclipse' } & Omit<Eclipse, 'kind'>);
/** The next months, as seen from here. */
export function coming(now: number, p: Place): Coming[] {
  const out: Coming[] = [];
  for (const x of phases(now, now + 32 * DAY)) out.push({ kind: 'phase', ...x });
  for (const e of eclipses(now, now + 3 * 366 * DAY, p).slice(0, 4)) { const { kind, ...rest } = e; out.push({ kind: 'eclipse', is: kind, ...rest }); }
  for (const s of SHOWERS) {
    const c = crossings((t) => gap(sunLongitude2000(t), s.at), now - DAY, now + 170 * DAY, DAY).find((x) => x.up);
    if (!c) continue;
    // the best dark hour in the night nearest the peak
    const high = (t: number) => (see('sun', t, p).alt < -15 ? horizon(s.ra, s.dec, t, p).alt : -90), t = peak(high, c.t - 12 * HOUR, c.t + 12 * HOUR), alt = high(t);
    if (alt < 10 || t < now) continue;
    const lit = see('moon', t, p).alt > 0 ? look('moon', t).lit : 0;
    out.push({ kind: 'shower', t, id: s.id, rate: Math.round(s.zhr * Math.sin(alt * Math.PI / 180) * (1 - 0.75 * lit) * 0.7), lit });
  }
  const bright = ['mercury', 'venus', 'mars', 'jupiter', 'saturn'] as const;
  const meet = (a: BodyId, b: BodyId, days: number, stride: number, close: number) => {
    const sep = (t: number) => between(see(a, t, p), see(b, t, p));
    let p2 = sep(now), p1 = sep(now + stride);
    for (let t = now + 2 * stride; t < now + days * DAY; t += stride) {
      const v = sep(t);
      if (p1 <= p2 && p1 < v && p1 < close + 6) {
        // the closest view is the one you can actually have: dark enough, high enough
        const good = (x: number) => (see('sun', x, p).alt < -5 && see(b, x, p).alt > 8 && see(a, x, p).alt > 5 ? -sep(x) : -99), at = peak(good, t - stride - 14 * HOUR, t - stride + 14 * HOUR);
        if (at > now && -good(at) < close) out.push({ kind: 'pair', t: at, a, b, sep: -good(at), spot: see(b, at, p) });
      }
      p2 = p1; p1 = v;
    }
  };
  for (const b of bright) meet('moon', b, 45, 3 * HOUR, 5);
  bright.forEach((a, i) => bright.slice(i + 1).forEach((b) => meet(a, b, 300, DAY, 2)));
  return out.sort((x, y) => x.t - y.t);
}

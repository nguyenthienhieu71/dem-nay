// Where things are in the sky. Sun and Moon after Meeus, "Astronomical Algorithms"; planets from JPL's
// approximate Keplerian elements (Standish, valid 1800 to 2050). Checked against JPL Horizons in astro.test.ts.
// Angles are degrees unless a name says otherwise; times are milliseconds since 1970, as in Date.

const RAD = Math.PI / 180;
const sin = (d: number) => Math.sin(d * RAD), cos = (d: number) => Math.cos(d * RAD), tan = (d: number) => Math.tan(d * RAD);
const atan2 = (y: number, x: number) => Math.atan2(y, x) / RAD, asin = (v: number) => Math.asin(Math.max(-1, Math.min(1, v))) / RAD, acos = (v: number) => Math.acos(Math.max(-1, Math.min(1, v))) / RAD;
export const turn = (d: number) => ((d % 360) + 360) % 360;
/** signed difference, -180 to 180 */
export const gap = (a: number, b: number) => turn(a - b + 180) - 180;
export const HOUR = 3600e3, DAY = 24 * HOUR;

export interface Place { lat: number; lon: number }
export interface Spot { ra: number; dec: number; dist: number }                 // AU, except the Moon: Earth radii are derived from AU too
export interface Seen { alt: number; az: number }
export type BodyId = 'sun' | 'moon' | 'mercury' | 'venus' | 'mars' | 'jupiter' | 'saturn' | 'uranus' | 'neptune';
export const PLANETS = ['mercury', 'venus', 'mars', 'jupiter', 'saturn', 'uranus', 'neptune'] as const;

const AU_KM = 149597870.7;
const jd = (t: number) => t / DAY + 2440587.5;
/** centuries since J2000, in the uniform time the planets keep (Delta T is about 70 s now) */
const century = (t: number) => (jd(t) + 70 / 86400 - 2451545) / 36525;

function nutation(T: number) {
  const O = 125.04452 - 1934.136261 * T, L = 280.4665 + 36000.7698 * T, M = 218.3165 + 481267.8813 * T;
  return { psi: (-17.2 * sin(O) - 1.32 * sin(2 * L) - 0.23 * sin(2 * M) + 0.21 * sin(2 * O)) / 3600, eps: (9.2 * cos(O) + 0.57 * cos(2 * L) + 0.1 * cos(2 * M) - 0.09 * cos(2 * O)) / 3600 };
}
const tilt = (T: number) => 23.4392911 - 0.0130042 * T + nutation(T).eps;
function equatorial(lon: number, lat: number, dist: number, T: number): Spot {
  const e = tilt(T);
  return { ra: turn(atan2(sin(lon) * cos(e) - tan(lat) * sin(e), cos(lon))), dec: asin(sin(lat) * cos(e) + cos(lat) * sin(e) * sin(lon)), dist };
}

/* ---------- the Sun ---------- */
function sunEcliptic(T: number) {
  const L = 280.46646 + 36000.76983 * T + 0.0003032 * T * T, M = 357.52911 + 35999.05029 * T - 0.0001537 * T * T, e = 0.016708634 - 0.000042037 * T;
  const C = (1.914602 - 0.004817 * T) * sin(M) + (0.019993 - 0.000101 * T) * sin(2 * M) + 0.000289 * sin(3 * M);
  const dist = 1.000001018 * (1 - e * e) / (1 + e * cos(M + C));
  return { lon: L + C + nutation(T).psi - 0.005693 / dist, dist };
}
/** Longitude for the equinox of J2000, which is how meteor showers are dated. */
export const sunLongitude2000 = (t: number) => { const T = century(t); return turn(sunEcliptic(T).lon - nutation(T).psi - 1.396971 * T); };

/* ---------- the Moon: the largest terms of Meeus, tables 47.A and 47.B ---------- */
// D, M, M', F, longitude (1e-6 deg), distance (1e-3 km)
const LR = [0,0,1,0,6288774,-20905355, 2,0,-1,0,1274027,-3699111, 2,0,0,0,658314,-2955968, 0,0,2,0,213618,-569925, 0,1,0,0,-185116,48888, 0,0,0,2,-114332,-3149,
  2,0,-2,0,58793,246158, 2,-1,-1,0,57066,-152138, 2,0,1,0,53322,-170733, 2,-1,0,0,45758,-204586, 0,1,-1,0,-40923,-129620, 1,0,0,0,-34720,108743, 0,1,1,0,-30383,104755,
  2,0,0,-2,15327,10321, 0,0,1,2,-12528,0, 0,0,1,-2,10980,79661, 4,0,-1,0,10675,-34782, 0,0,3,0,10034,-23210, 4,0,-2,0,8548,-21636, 2,1,-1,0,-7888,24208, 2,1,0,0,-6766,30824,
  1,0,-1,0,-5163,-8379, 1,1,0,0,4987,-16675, 2,-1,1,0,4036,-12831, 2,0,2,0,3994,-10445, 4,0,0,0,3861,-11650, 2,0,-3,0,3665,14403, 0,1,-2,0,-2689,-7003, 2,0,-1,2,-2602,0,
  2,-1,-2,0,2390,10056, 1,0,1,0,-2348,6322, 2,-2,0,0,2236,-9884, 0,1,2,0,-2120,5751, 0,2,0,0,-2069,0, 2,-2,-1,0,2048,-4950, 2,0,1,-2,-1773,4130, 2,0,0,2,-1595,0, 4,-1,-1,0,1215,-3958];
const B = [0,0,0,1,5128122, 0,0,1,1,280602, 0,0,1,-1,277693, 2,0,0,-1,173237, 2,0,-1,1,55413, 2,0,-1,-1,46271, 2,0,0,1,32573, 0,0,2,1,17198, 2,0,1,-1,9266, 0,0,2,-1,8822,
  2,-1,0,-1,8216, 2,0,-2,-1,4324, 2,0,1,1,4200, 2,1,0,-1,-3359, 2,-1,-1,1,2463, 2,-1,0,1,2211, 2,-1,-1,-1,2065, 0,1,-1,-1,-1870, 4,0,-1,-1,1828, 0,1,0,1,-1794, 0,0,0,3,-1749,
  0,1,-1,1,-1565, 1,0,0,1,-1491, 0,1,1,1,-1475, 0,1,1,-1,-1410, 0,1,0,-1,-1344, 1,0,0,-1,-1335, 0,0,3,1,1107, 4,0,0,-1,1021];
export function moonEcliptic(t: number) {
  const T = century(t), L = 218.3164477 + 481267.88123421 * T - 0.0015786 * T * T, D = 297.8501921 + 445267.1114034 * T - 0.0018819 * T * T, M = 357.5291092 + 35999.0502909 * T - 0.0001536 * T * T, m = 134.9633964 + 477198.8675055 * T + 0.0087414 * T * T, F = 93.272095 + 483202.0175233 * T - 0.0036539 * T * T;
  const E = 1 - 0.002516 * T, A1 = 119.75 + 131.849 * T, A2 = 53.09 + 479264.29 * T, A3 = 313.45 + 481266.484 * T;
  let l = 3958 * sin(A1) + 1962 * sin(L - F) + 318 * sin(A2), r = 0, b = -2235 * sin(L) + 382 * sin(A3) + 175 * sin(A1 - F) + 175 * sin(A1 + F) + 127 * sin(L - m) - 115 * sin(L + m);
  for (let i = 0; i < LR.length; i += 6) { const a = LR[i] * D + LR[i + 1] * M + LR[i + 2] * m + LR[i + 3] * F, k = E ** Math.abs(LR[i + 1]); l += LR[i + 4] * k * sin(a); r += LR[i + 5] * k * cos(a); }
  for (let i = 0; i < B.length; i += 5) b += B[i + 4] * E ** Math.abs(B[i + 1]) * sin(B[i] * D + B[i + 1] * M + B[i + 2] * m + B[i + 3] * F);
  return { lon: L + l / 1e6 + nutation(T).psi, lat: b / 1e6, km: 385000.56 + r / 1000 };
}

/* ---------- the planets ---------- */
// a, e, inclination, mean longitude, longitude of perihelion, node: value at J2000 and change per century
const ORBITS: Record<string, number[]> = {
  mercury: [0.38709927, 0.00000037, 0.20563593, 0.00001906, 7.00497902, -0.00594749, 252.2503235, 149472.67411175, 77.45779628, 0.16047689, 48.33076593, -0.12534081],
  venus: [0.72333566, 0.0000039, 0.00677672, -0.00004107, 3.39467605, -0.0007889, 181.9790995, 58517.81538729, 131.60246718, 0.00268329, 76.67984255, -0.27769418],
  earth: [1.00000261, 0.00000562, 0.01671123, -0.00004392, -0.00001531, -0.01294668, 100.46457166, 35999.37244981, 102.93768193, 0.32327364, 0, 0],
  mars: [1.52371034, 0.00001847, 0.0933941, 0.00007882, 1.84969142, -0.00813131, -4.55343205, 19140.30268499, -23.94362959, 0.44441088, 49.55953891, -0.29257343],
  jupiter: [5.202887, -0.00011607, 0.04838624, -0.00013253, 1.30439695, -0.00183714, 34.39644051, 3034.74612775, 14.72847983, 0.21252668, 100.47390909, 0.20469106],
  saturn: [9.53667594, -0.0012506, 0.05386179, -0.00050991, 2.48599187, 0.00193609, 49.95424423, 1222.49362201, 92.59887831, -0.41897216, 113.66242448, -0.28867794],
  uranus: [19.18916464, -0.00196176, 0.04725744, -0.00004397, 0.77263783, -0.00242939, 313.23810451, 428.48202785, 170.9542763, 0.40805281, 74.01692503, 0.04240589],
  neptune: [30.06992276, 0.00026291, 0.00859048, 0.00005105, 1.77004347, 0.00035372, -55.12002969, 218.45945325, 44.96476227, -0.32241464, 131.78422574, -0.00508664],
};
/** heliocentric ecliptic J2000, AU */
function orbit(id: string, T: number): [number, number, number] {
  const o = ORBITS[id], at = (i: number) => o[i * 2] + o[i * 2 + 1] * T, a = at(0), e = at(1), I = at(2), w = at(4) - at(5), N = at(5), M = gap(at(3), at(4)) * RAD;
  let E = M + e * Math.sin(M);
  for (let i = 0; i < 8; i++) E -= (E - e * Math.sin(E) - M) / (1 - e * Math.cos(E));
  const x = a * (Math.cos(E) - e), y = a * Math.sqrt(1 - e * e) * Math.sin(E), cw = cos(w), sw = sin(w), cN = cos(N), sN = sin(N), cI = cos(I), sI = sin(I);
  return [(cw * cN - sw * sN * cI) * x + (-sw * cN - cw * sN * cI) * y, (cw * sN + sw * cN * cI) * x + (-sw * sN + cw * cN * cI) * y, sw * sI * x + cw * sI * y];
}
export interface Look { mag: number; lit: number; size: number }                // magnitude, lit fraction, diameter in arcseconds
function planet(id: string, t: number) {
  const T = century(t), e = orbit('earth', T);
  let d = 0, p: [number, number, number] = [0, 0, 0], x = 0, y = 0, z = 0;
  for (let i = 0; i < 3; i++) { p = orbit(id, T - d * 0.0057755183 / 36525); x = p[0] - e[0]; y = p[1] - e[1]; z = p[2] - e[2]; d = Math.hypot(x, y, z); }   // light takes time
  const lon = atan2(y, x), lat = asin(z / d), r = Math.hypot(...p), R = Math.hypot(...e);
  // equinox of date, and the tilt of starlight caused by our own motion
  const sun = turn(atan2(-e[1], -e[0])), aberration = -0.005693 * cos(sun - lon);
  return { lon: lon + 1.396971 * T + nutation(T).psi + aberration, lat, d, r, i: acos((r * r + d * d - R * R) / (2 * r * d)), T, lon0: lon };
}
export function look(id: BodyId, t: number): Look {
  if (id === 'sun') return { mag: -26.7, lit: 1, size: 1919 };
  if (id === 'moon') { const lit = moonLit(t), i = acos(2 * lit - 1); return { mag: -12.73 + 0.026 * i + 4e-9 * i ** 4, lit, size: 2 * asin(1737.4 / moonEcliptic(t).km) * 3600 }; }
  const { d, r, i, lat, lon0 } = planet(id, t), far = 5 * Math.log10(r * d);
  let mag = 0;
  if (id === 'mercury') mag = -0.42 + 0.038 * i - 0.000273 * i * i + 2e-6 * i ** 3;
  else if (id === 'venus') mag = -4.4 + 0.0009 * i + 0.000239 * i * i - 6.5e-7 * i ** 3;
  else if (id === 'mars') mag = -1.52 + 0.016 * i;
  else if (id === 'jupiter') mag = -9.4 + 0.005 * i;
  else if (id === 'saturn') { const s = Math.abs(sin(28.08) * cos(lat) * sin(lon0 - 169.51) - cos(28.08) * sin(lat)); mag = -8.88 + 0.044 * i * 0.5 - 2.6 * s + 1.25 * s * s; }
  else mag = id === 'uranus' ? -7.19 : -6.87;
  const wide = { mercury: 6.74, venus: 16.92, mars: 9.36, jupiter: 196.88, saturn: 165.46, uranus: 70.04, neptune: 67 }[id];
  return { mag: mag + far, lit: (1 + cos(i)) / 2, size: wide / d };
}

/* ---------- from the centre of the Earth to where you stand ---------- */
export function position(id: BodyId, t: number): Spot {
  const T = century(t);
  if (id === 'sun') { const s = sunEcliptic(T); return equatorial(s.lon, 0, s.dist, T); }
  if (id === 'moon') { const m = moonEcliptic(t); return equatorial(m.lon, m.lat, m.km / AU_KM, T); }
  const p = planet(id, t);
  return equatorial(p.lon, p.lat, p.d, T);
}
/** local sidereal time in degrees */
export function sidereal(t: number, lon: number) {
  const d = jd(t) - 2451545, T = d / 36525;
  return turn(280.46061837 + 360.98564736629 * d + 0.000387933 * T * T + nutation(T).psi * cos(23.44) + lon);
}
/** `dist` in AU moves nearby things to where an observer on the surface sees them; leave it out for stars. */
export function horizon(ra: number, dec: number, t: number, p: Place, dist = Infinity): Seen {
  let H = sidereal(t, p.lon) - ra, d = dec;
  if (dist < 1) {
    const s = 6378.14 / AU_KM / dist, u = Math.atan(0.99664719 * Math.tan(p.lat * RAD)) / RAD, rc = cos(u), rs = 0.99664719 * sin(u);
    const x = cos(d) * cos(H) - s * rc, y = cos(d) * sin(H), z = sin(d) - s * rs;
    H = atan2(y, x); d = atan2(z, Math.hypot(x, y));
  }
  return { alt: asin(sin(p.lat) * sin(d) + cos(p.lat) * cos(d) * cos(H)), az: turn(atan2(-cos(d) * sin(H), sin(d) * cos(p.lat) - cos(d) * cos(H) * sin(p.lat))) };
}
export const see = (id: BodyId, t: number, p: Place) => { const s = position(id, t); return horizon(s.ra, s.dec, t, p, s.dist); };
/** precession from J2000 to now, good enough for a chart */
export function precess(ra: number, dec: number, t: number): [number, number] {
  const y = century(t) * 100;
  return [turn(ra + y * (0.0128123 + 0.0055675 * sin(ra) * tan(Math.max(-88, Math.min(88, dec))))), dec + y * 0.0055675 * cos(ra)];
}
export const between = (a: Seen, b: Seen) => acos(sin(a.alt) * sin(b.alt) + cos(a.alt) * cos(b.alt) * cos(a.az - b.az));

/* ---------- when things happen ---------- */
/** Every moment `f` passes through zero between a and b, to about a second. */
export function crossings(f: (t: number) => number, a: number, b: number, stride: number): { t: number; up: boolean }[] {
  const out: { t: number; up: boolean }[] = [];
  let t0 = a, v0 = f(a);
  for (let t1 = a + stride; t0 < b; t1 += stride) {
    const e = Math.min(t1, b), v1 = f(e);
    if (v0 < 0 !== v1 < 0 && Math.abs(v0 - v1) < 180) { let lo = t0, hi = e; while (hi - lo > 1000) { const m = (lo + hi) / 2; if (f(m) < 0 === v0 < 0) lo = m; else hi = m; } out.push({ t: (lo + hi) / 2, up: v1 >= 0 }); }
    t0 = e; v0 = v1;
  }
  return out;
}
/** altitude of the centre when the edge touches a sea horizon, air bending included */
export const EDGE = { sun: -0.833, moon: -0.833, other: -0.567 };
export const elongation = (t: number) => turn(moonEcliptic(t).lon - sunEcliptic(century(t)).lon);
export function moonLit(t: number) { const m = moonEcliptic(t), s = sunEcliptic(century(t)), psi = acos(cos(m.lat) * cos(m.lon - s.lon)), i = atan2(s.dist * AU_KM * sin(psi), m.km - s.dist * AU_KM * cos(psi)); return (1 + cos(i)) / 2; }
/** new, first quarter, full, last quarter */
export function phases(from: number, to: number) {
  return [0, 90, 180, 270].flatMap((q) => crossings((t) => gap(elongation(t), q), from, to, DAY).filter((c) => c.up).map((c) => ({ t: c.t, quarter: q / 90 }))).sort((a, b) => a.t - b.t);
}

export interface Eclipse { t: number; kind: 'moon-total' | 'moon-partial' | 'sun-total' | 'sun-annular' | 'sun-partial'; amount: number; start: number; end: number }
/** Lunar eclipses that reach the umbra, and solar eclipses, that can be seen from one place. */
export function eclipses(from: number, to: number, p: Place): Eclipse[] {
  const out: Eclipse[] = [];
  for (const { t, quarter } of phases(from, to)) {
    if (quarter === 2 && Math.abs(moonEcliptic(t).lat) < 1.2) {
      // how deep the Moon sits in the Earth's shadow, in lunar diameters
      const depth = (x: number) => { const m = moonEcliptic(x), s = sunEcliptic(century(x)), par = asin(6378.14 / m.km), rs = 0.2666 / s.dist, rm = asin(1737.4 / m.km), umbra = 1.02 * (0.99834 * par + 0.0024 - rs), sep = Math.hypot(gap(m.lon, s.lon + 180) * cos(m.lat), m.lat); return (umbra + rm - sep) / (2 * rm); };
      const top = peak(depth, t - 3 * HOUR, t + 3 * HOUR), amount = depth(top);
      if (amount <= 0.01) continue;
      const c = crossings(depth, top - 4 * HOUR, top + 4 * HOUR, 10 * 60e3), start = c[0]?.t ?? top, end = c.at(-1)?.t ?? top;
      if (![start, (start + top) / 2, top, (top + end) / 2, end].some((x) => see('moon', x, p).alt > 0)) continue;
      out.push({ t: top, kind: amount >= 1 ? 'moon-total' : 'moon-partial', amount, start, end });
    }
    if (quarter === 0 && Math.abs(moonEcliptic(t).lat) < 1.6) {
      const cover = (x: number) => { const s = see('sun', x, p), m = see('moon', x, p), rs = 0.2666 / sunEcliptic(century(x)).dist, rm = asin(1737.4 / (moonEcliptic(x).km - 6378 * sin(m.alt))); return s.alt < -0.5 ? -1 : (rs + rm - between(s, m)) / (2 * rs); };
      const top = peak(cover, t - 4 * HOUR, t + 4 * HOUR), amount = cover(top);
      if (amount <= 0.01) continue;
      const c = crossings(cover, top - 3 * HOUR, top + 3 * HOUR, 5 * 60e3);
      const rs = 0.2666 / sunEcliptic(century(top)).dist, rm = asin(1737.4 / (moonEcliptic(top).km - 6378 * sin(see('moon', top, p).alt))), inside = between(see('sun', top, p), see('moon', top, p)) < Math.abs(rm - rs);
      out.push({ t: top, kind: inside ? (rm > rs ? 'sun-total' : 'sun-annular') : 'sun-partial', amount, start: c[0]?.t ?? top, end: c.at(-1)?.t ?? top });
    }
  }
  return out;
}
export function peak(f: (t: number) => number, a: number, b: number) {
  let best = a, top = -Infinity;
  for (let t = a; t <= b; t += (b - a) / 60) { const v = f(t); if (v > top) { top = v; best = t; } }
  for (let s = (b - a) / 60; s > 1000; s /= 2) for (const t of [best - s, best + s]) if (t >= a && t <= b) { const v = f(t); if (v > top) { top = v; best = t; } }
  return best;
}

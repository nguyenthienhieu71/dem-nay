import { describe, expect, it } from 'vitest';
import { DAY, HOUR, crossings, eclipses, gap, horizon, look, phases, position, see, sunLongitude2000, type BodyId } from './astro';

const HANOI = { lat: 21.03, lon: 105.85 };
const TIMES = ['2025-12-31T12:00Z', '2026-12-31T14:24Z', '2027-04-04T18:00Z', '2027-10-22T04:48Z', '2028-08-17T09:36Z'].map((s) => Date.parse(s));
// JPL Horizons, observer at 105.85 E 21.03 N 20 m, airless: apparent RA, dec, azimuth, elevation, magnitude, lit %, distance (AU)
const JPL: Record<BodyId, number[][]> = {
  sun: [[280.94032, -23.05729, 252.526843, -21.344597, -26.779, 100.0, 0.9833519326831], [280.78232, -23.06758, 259.3377, -53.989555, -26.779, 100.0, 0.983382011818], [13.57272, 5.80797, 30.557333, -59.339154, -26.742, 100.0, 1.0001781205283], [206.53704, -10.9627, 183.174595, 57.962952, -26.752, 100.0, 0.9953339014457], [147.28719, 13.18374, 275.463517, 24.182426, -26.715, 100.0, 1.01234542538685]],
  moon: [[56.37651, 24.83929, 76.384557, 61.842829, -11.854, 88.02021, 0.00238194966677], [196.96282, -11.90179, 85.35331, -46.117351, -9.701, 41.24243, 0.00263357056358], [348.4557, -2.83308, 70.568167, -46.848636, -6.449, 5.29006, 0.00265670752235], [112.66431, 22.72067, 293.161964, 3.140078, -10.49, 56.8536, 0.00248048836006], [103.43836, 23.21129, 300.28727, -10.934943, -7.786, 13.29325, 0.00248257862692]],
  mercury: [[267.68942, -23.93617, 254.504669, -33.397553, -0.588, 94.66603, 1.37372932397849], [280.20593, -24.80237, 256.418599, -54.610856, -1.285, 99.88508, 1.44121996058448], [354.66623, -4.96773, 68.856367, -53.309623, -0.221, 77.26597, 1.17010872506769], [201.1282, -9.37838, 193.660183, 58.796338, 4.223, 2.33688, 0.68690742096932], [166.75132, 6.15485, 260.069723, 39.977624, -0.257, 79.92951, 1.21258541705329]],
  venus: [[279.36847, -23.64629, 252.294519, -22.888323, -3.911, 99.96598, 1.70982579331795], [231.57865, -15.27158, 61.221607, -78.64889, -4.569, 48.50702, 0.65036109238525], [343.21004, -8.31619, 80.817823, -44.395911, -3.928, 82.68878, 1.31083841752383], [224.99667, -16.95321, 155.361475, 48.619172, -3.888, 94.81345, 1.59234802258719], [100.05512, 20.20605, 299.171329, -15.145253, -4.342, 53.61143, 0.76032973775901]],
  mars: [[283.46167, -23.75319, 251.176038, -19.287019, 1.141, 99.97908, 2.41110355959419], [162.62261, 10.90108, 75.9071, -5.910637, -0.208, 92.79573, 0.91700098712012], [144.40402, 17.41719, 278.649919, 29.603219, -0.254, 93.70083, 0.86169646420542], [242.33591, -21.79859, 140.111417, 35.768619, 1.367, 95.83401, 2.14490554682008], [109.92894, 22.92656, 297.271465, -5.754445, 1.528, 96.06828, 2.24645471403452]],
  jupiter: [[113.19411, 21.96753, 70.239346, 10.189993, -2.669, 99.96539, 4.24400872476916], [149.02328, 13.56594, 78.272145, 7.434713, -2.406, 99.55009, 4.61141298590519], [139.8852, 16.70363, 279.157334, 25.248051, -2.313, 99.37578, 4.7605181009018], [169.81217, 5.47593, 252.871091, 49.640961, -1.764, 99.6477, 6.13348653229905], [179.20423, 1.57285, 246.50969, 49.077541, -1.71, 99.73456, 6.2633679339233]],
  saturn: [[357.35496, -3.60952, 232.075282, 52.634554, 1.006, 99.74814, 9.70716358749945], [8.60803, 1.0391, 256.145434, 34.374567, 0.731, 99.72643, 9.38282925554396], [16.79801, 4.72602, 25.670034, -61.730191, 0.676, 99.99901, 10.3769530061388], [23.32553, 6.75096, 10.397009, -61.801031, 0.116, 99.9976, 8.32871201263962], [39.65641, 12.81858, 353.871763, -55.975984, 0.262, 99.71569, 8.9458675956741]],
  uranus: [[55.75155, 19.51259, 87.789042, 62.10795, 5.645, 99.97142, 18.7495095757231], [60.26567, 20.48468, 250.425553, 88.394975, 5.621, 99.97617, 18.6363218598313], [60.93313, 20.63372, 320.824968, -37.753155, 5.779, 99.96311, 20.0595576468697], [67.74042, 21.76628, 315.611252, -32.406106, 5.608, 99.97173, 18.606387650729], [72.42536, 22.41062, 318.726575, -33.97228, 5.715, 99.93834, 19.6165171935984]],
  neptune: [[0.07214, -1.42138, 231.6768, 56.113359, 7.766, 99.97386, 30.0493646852855], [2.12027, -0.5827, 257.582446, 27.801366, 7.762, 99.97349, 30.0002883402249], [4.65771, 0.5458, 50.406909, -58.114221, 7.823, 99.99909, 30.8571353661993], [4.80789, 0.48875, 49.717267, -58.566847, 7.685, 99.99542, 28.9574072748976], [8.43988, 2.02337, 52.971875, -54.409888, 7.697, 99.98634, 29.1217703890829]],
};
const LIMIT: Record<string, number> = { sun: 0.02, moon: 0.03, mercury: 0.05, venus: 0.05, mars: 0.1, jupiter: 0.15, saturn: 0.25, uranus: 0.1, neptune: 0.1 };
const apart = (a1: number, d1: number, a2: number, d2: number) => Math.hypot(gap(a1, a2) * Math.cos(d1 * Math.PI / 180), d1 - d2);

describe.each(Object.keys(JPL) as BodyId[])('%s against JPL Horizons', (id) => {
  it.each(TIMES.map((t, i) => [new Date(t).toISOString().slice(0, 10), i] as const))('%s', (_, i) => {
    const t = TIMES[i], [ra, dec, az, alt, mag, lit, dist] = JPL[id][i], s = see(id, t, HANOI), p = position(id, t), l = look(id, t);
    expect(apart(az, alt, s.az, s.alt)).toBeLessThan(LIMIT[id]);
    if (id !== 'moon') expect(apart(ra, dec, p.ra, p.dec)).toBeLessThan(LIMIT[id]);
    expect(Math.abs(p.dist / dist - 1)).toBeLessThan(id === 'moon' ? 0.02 : 0.003);
    // ours is the phase from the centre of the Earth, theirs from Hanoi: for the Moon that alone is worth up to 1 %
    expect(Math.abs(l.lit * 100 - lit)).toBeLessThan(id === 'moon' ? 1 : 0.7);
    // thin crescents are hard to pin down, and nobody can see them anyway
    if (lit > 10) expect(Math.abs(l.mag - mag)).toBeLessThan(0.45);
  });
});

describe('the calendar of the sky', () => {
  it('puts the full moon of 3 January 2026 at 10:03 UT', () => {
    const full = phases(Date.parse('2026-01-01T00:00Z'), Date.parse('2026-01-10T00:00Z')).find((p) => p.quarter === 2)!;
    expect(Math.abs(full.t - Date.parse('2026-01-03T10:03Z'))).toBeLessThan(5 * 60e3);
  });
  it('finds a little over twelve of each phase in a year', () => {
    const y = phases(Date.parse('2027-01-01T00:00Z'), Date.parse('2028-01-01T00:00Z'));
    for (const q of [0, 1, 2, 3]) { const n = y.filter((p) => p.quarter === q).length; expect(n === 12 || n === 13).toBe(true); }
  });
  it('knows the lunar eclipses of 2025 and 2026 that Hanoi can see', () => {
    const e = eclipses(Date.parse('2025-01-01T00:00Z'), Date.parse('2027-01-01T00:00Z'), HANOI).filter((x) => x.kind.startsWith('moon'));
    expect(e.map((x) => [new Date(x.t).toISOString().slice(0, 10), x.kind])).toEqual([['2025-09-07', 'moon-total'], ['2026-03-03', 'moon-total']]);
    expect(Math.abs(e[0].t - Date.parse('2025-09-07T18:12Z'))).toBeLessThan(6 * 60e3);
    expect(e[0].amount).toBeCloseTo(1.36, 1);
  });
  it('sees totality at Luxor on 2 August 2027, and nothing from Hanoi in August 2026', () => {
    const luxor = eclipses(Date.parse('2027-07-20T00:00Z'), Date.parse('2027-08-10T00:00Z'), { lat: 25.69, lon: 32.64 });
    expect(luxor.map((x) => x.kind)).toEqual(['sun-total']);
    expect(Math.abs(luxor[0].t - Date.parse('2027-08-02T10:02Z'))).toBeLessThan(6 * 60e3);
    expect(eclipses(Date.parse('2026-08-01T00:00Z'), Date.parse('2026-08-20T00:00Z'), HANOI).filter((x) => x.kind.startsWith('sun'))).toEqual([]);
  });
  it('puts the Sun at 0 degrees at the equinox', () => expect(Math.abs(gap(sunLongitude2000(Date.parse('2000-03-20T07:35Z')), 0))).toBeLessThan(0.02));
  it('gives Hanoi about ten hours fifty of daylight in late December', () => {
    const d = Date.parse('2026-12-21T17:00Z'), c = crossings((t) => see('sun', t, HANOI).alt + 0.833, d, d + DAY, 10 * 60e3);
    expect(c.map((x) => x.up)).toEqual([true, false]);
    expect((c[1].t - c[0].t) / HOUR).toBeCloseTo(10.85, 0);
  });
  it('keeps Polaris at the height of your latitude', () => { for (const h of [0, 6, 12, 18]) expect(Math.abs(horizon(37.95, 89.26, TIMES[0] + h * HOUR, HANOI).alt - 21.03)).toBeLessThan(0.8); });
});

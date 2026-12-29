import { describe, expect, it } from 'vitest';
import { DAY, HOUR, see } from './astro';
import { coming, night, targets } from './night';

const HANOI = { lat: 21.03, lon: 105.85 }, noon = (d: string) => Date.parse(`${d}T05:00Z`);
describe('one night in Hanoi', () => {
  const n = night(noon('2026-12-30'), HANOI);
  it('orders dusk and dawn correctly', () => {
    const a = [n.sunset!, n.dusk[6]!, n.dusk[12]!, n.dusk[18]!, n.dawn[18]!, n.dawn[12]!, n.dawn[6]!, n.sunrise!];
    expect([...a].sort((x, y) => x - y)).toEqual(a);
    // almanac: sunset 17:25, sunrise 06:34, Indochina time
    expect(Math.abs(n.sunset! - Date.parse('2026-12-30T10:25Z'))).toBeLessThan(4 * 60e3);
    expect(Math.abs(n.sunrise! - Date.parse('2026-12-30T23:34Z'))).toBeLessThan(4 * 60e3);
  });
  it('only calls it dark when Sun and Moon are both gone', () => {
    expect(n.dark.length).toBeGreaterThan(0);
    for (const [a, b] of n.dark) for (const t of [a, (a + b) / 2, b]) { expect(see('sun', t, HANOI).alt).toBeLessThan(-17.9); expect(see('moon', t, HANOI).alt).toBeLessThan(0); }
  });
  it('never sends you to something below the horizon', () => {
    const l = targets(n, HANOI);
    expect(l.length).toBeGreaterThan(8);
    for (const x of l) { expect(x.spot.alt).toBeGreaterThan(5); expect(x.best).toBeGreaterThan(n.from); expect(x.best).toBeLessThan(n.to); expect(x.spans.length).toBeGreaterThan(0); }
    expect(l.map((x) => x.id)).toContain('m42');
    expect(l.map((x) => x.id)).not.toContain('mw');            // the galactic centre is behind the Sun in December
  });
});
it('finds a moonless night at new moon and none at full moon', () => {
  const total = (d: string) => night(noon(d), HANOI).dark.reduce((s, [a, b]) => s + b - a, 0) / HOUR;
  expect(total('2027-01-07')).toBeGreaterThan(9); expect(total('2027-01-22')).toBeLessThan(1.5);
});
it('copes with the midnight sun', () => { const n = night(Date.parse('2026-06-21T11:00Z'), { lat: 69.65, lon: 18.96 }); expect(n.sunset).toBeNull(); expect(n.dark).toEqual([]); expect(targets(n, { lat: 69.65, lon: 18.96 }).filter((x) => x.kind === 'deep')).toEqual([]); });
describe('what is coming', () => {
  const now = noon('2026-12-30'), c = coming(now, HANOI);
  it('is in order and in the future', () => { for (let i = 1; i < c.length; i++) expect(c[i].t).toBeGreaterThanOrEqual(c[i - 1].t); expect(c[0].t).toBeGreaterThan(now); });
  it('includes the Quadrantids and the New Year’s Eve eclipse of 2028', () => {
    expect(c.some((x) => x.kind === 'shower' && x.id === 'qua')).toBe(true);
    const e = c.find((x) => x.kind === 'eclipse' && x.is === 'moon-total');
    expect(e && new Date(e.t).toISOString().slice(0, 10)).toBe('2028-12-31');
  });
  it('dates the Geminids to the middle of December', () => {
    const g = coming(noon('2027-11-20'), HANOI).find((x) => x.kind === 'shower' && x.id === 'gem')!;
    expect(Math.abs(g.t - Date.parse('2027-12-14T17:00Z'))).toBeLessThan(1.2 * DAY);
  });
});

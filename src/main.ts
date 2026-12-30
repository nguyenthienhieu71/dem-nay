import './style.css';
import { DAY, HOUR, look, see, type BodyId } from './astro';
import { ABOUT, CITIES, DEEP, SHOWERS, type Tool } from './data';
import { Dome, air, moonFace } from './dome';
import { coming, night, targets, where, type Coming, type Night, type Target } from './night';
import { current, heading, locale, num, of, pct, setLang, t, way, type Key } from './words';

const $ = <T extends HTMLElement>(s: string) => document.querySelector(s) as T;
const el = <K extends keyof HTMLElementTagNameMap>(tag: K, props: Partial<HTMLElementTagNameMap[K]> = {}, ...kids: (Node | string)[]) => { const e = Object.assign(document.createElement(tag), props); e.append(...kids); return e; };

/* ---------- where and when ---------- */
interface Home { name: string; lat: number; lon: number; tz: string }
const zone = Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC';
const city = ([name, lat, lon, tz]: (typeof CITIES)[number]): Home => ({ name, lat, lon, tz });
/** the list keeps Vietnamese spellings; English readers know these places without the marks */
const cityName = (n: string) => (current() === 'vi' ? n : ({ 'Hà Nội': 'Hanoi', 'TP. Hồ Chí Minh': 'Ho Chi Minh City' }[n] ?? n.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D')));
let home = city(CITIES.find((c) => c[3] === zone) ?? CITIES[0]);
try { const h = JSON.parse(localStorage.getItem('dem-nay') ?? 'null') as Home | null; if (h && Number.isFinite(h.lat) && Number.isFinite(h.lon) && h.tz) home = h; } catch { /* start in the first city */ }
let off = 0, n: Night, list: Target[] = [], soon: Coming[] = [], time = Date.now(), clouds: Map<number, number> | null = null, asking: '' | 'wait' | 'fail' = '', consent = false;
try { consent = localStorage.getItem('clouds') === '1'; } catch { /* ask again */ }

const fmt = (o: Intl.DateTimeFormatOptions) => (x: number) => new Intl.DateTimeFormat(locale(), { timeZone: home.tz, ...o }).format(x);
const hm = (x: number) => fmt({ hour: '2-digit', minute: '2-digit', hourCycle: 'h23' })(x);
const dm = (x: number) => { const p = Object.fromEntries(new Intl.DateTimeFormat('en-GB', { timeZone: home.tz, day: 'numeric', month: 'numeric' }).formatToParts(x).map((q) => [q.type, q.value])); return `${p.day}/${p.month}`; };
/** midday, by the clocks there, on the day whose evening is meant */
function noon(shift: number) {
  const read = (x: number) => { const p = Object.fromEntries(new Intl.DateTimeFormat('en-GB', { timeZone: home.tz, year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric', hourCycle: 'h23' }).formatToParts(x).map((q) => [q.type, +q.value])); return Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute); };
  const now = Date.now(), wall = read(now), day = Math.floor((wall - 8 * HOUR) / DAY) * DAY + 12 * HOUR + shift * DAY;     // before 8 in the morning it is still last night
  let x = day - (wall - now);
  x -= read(x) - day;                                                                                                       // in case the clocks change in between
  return x;
}
const name = (id: string) => of(id in ABOUT ? ABOUT[id as keyof typeof ABOUT].name : DEEP.find((d) => d.id === id)!.name);
/** "21:40, hướng nam, cao 63°"; straight up there is no direction worth giving */
const look4 = (x: number, s: { alt: number; az: number }) => (s.alt > 78 ? t('top', { t: hm(x) }) : t('best', { t: hm(x), d: way(s.az), a: Math.round(s.alt) }));
const about = (id: string) => of(id in ABOUT ? ABOUT[id as keyof typeof ABOUT].about : DEEP.find((d) => d.id === id)!.about);

/* ---------- the pieces ---------- */
const dome = new Dome($<HTMLCanvasElement>('#dome'), (id) => choose(id === dome.chosen ? '' : id), () => { $('#facing').textContent = t('facing', { d: way(dome.facing) }); });
const strip = $<HTMLCanvasElement>('#strip'), slider = $<HTMLInputElement>('#time');

function choose(id: string, go = false) {
  dome.chosen = id;
  document.querySelectorAll<HTMLElement>('.item').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.id === id)));
  const x = list.find((q) => q.id === id);
  if (id && go && x) { setTime(x.best); dome.turn(Math.round(x.spot.az / 5) * 5); if (innerWidth <= 900) $('.sky').scrollIntoView({ behavior: 'smooth', block: 'center' }); }
  tell(); dome.draw(); draw();
}
function tell() {
  const box = $('#about'), id = dome.chosen;
  if (!id) { box.textContent = ''; return; }
  const s = where(id, time, home);
  box.replaceChildren(el('b', {}, name(id)), `, ${s.alt > 0 ? look4(time, s) : '—'}. ${about(id)}`);
}
function setTime(x: number) {
  time = Math.min(n.to, Math.max(n.from, x)); slider.value = String(time);
  slider.setAttribute('aria-valuetext', hm(time)); $('#clock').textContent = hm(time);
  dome.show(time, home); tell(); draw();
}

/** The whole night in one picture: the colour of the sky, and the height of everything in it. */
let queued = false;
function draw() { if (!queued) { queued = true; requestAnimationFrame(() => { queued = false; band(); }); } }
function band() {
  const w = strip.clientWidth, h = strip.clientHeight, d = Math.min(devicePixelRatio || 1, 2), g = strip.getContext('2d')!;
  if (!w) return;
  strip.width = Math.round(w * d); strip.height = Math.round(h * d); g.setTransform(d, 0, 0, d, 0, 0);
  const X = (x: number) => (x - n.from) / (n.to - n.from) * w, foot = h - 26, Y = (alt: number) => foot - Math.max(0, alt) / 90 * (foot - 14), moonUp = (x: number) => see('moon', x, home).alt;
  for (let x = 0; x < w; x += 3) {
    const at = n.from + (n.to - n.from) * x / w, [top, low] = air(see('sun', at, home).alt), q = g.createLinearGradient(0, 0, 0, foot);
    const wash = Math.max(0, Math.min(1, (moonUp(at) + 1) / 25)) * n.lit * 0.2;
    q.addColorStop(0, `rgb(${top})`); q.addColorStop(1, `rgb(${low})`); g.fillStyle = q; g.fillRect(x, 0, 3.5, foot);
    if (wash) { g.fillStyle = `rgba(251,241,216,${wash})`; g.fillRect(x, 0, 3.5, foot); }
    const c = clouds?.get(Math.round(at / HOUR) * HOUR);
    if (c !== undefined) { g.fillStyle = `rgba(206,212,232,${c / 100 * 0.8})`; g.fillRect(x, 0, 3.5, 14); }
  }
  g.fillStyle = '#0a0c1c'; g.fillRect(0, foot, w, h - foot);
  g.font = '400 12.5px "Be Vietnam Pro",sans-serif'; g.fillStyle = '#b9bfd6'; g.textAlign = 'center';
  const hour = Math.ceil(n.from / HOUR) * HOUR, every = w < 460 ? 3 : 2;
  for (let x = hour; x < n.to; x += HOUR) { const k = +hm(x).slice(0, 2); g.strokeStyle = 'rgba(200,212,255,.13)'; g.lineWidth = 1; g.beginPath(); g.moveTo(X(x), 14); g.lineTo(X(x), foot); g.stroke(); if (k % every === 0 && X(x) > 16 && X(x) < w - 16) g.fillText(`${k}h`, X(x), h - 8); }
  if (clouds && [...clouds.keys()].some((k) => k > n.from && k < n.to)) { g.textAlign = 'left'; g.fillStyle = '#0a0c1c'; g.font = '600 11px "Be Vietnam Pro",sans-serif'; g.fillText(t('strip.cloud'), 6, 11); }

  const shown = list.filter((x) => x.kind === 'body' && x.tool === 'eye').map((x) => x.id), pick = dome.chosen && !shown.includes(dome.chosen) ? [...shown, dome.chosen] : shown, used: number[][] = [];
  g.lineCap = g.lineJoin = 'round';
  for (const id of pick) {
    const on = id === dome.chosen, colour = id in ABOUT ? ABOUT[id as keyof typeof ABOUT].colour : '#ffb27a';
    g.strokeStyle = colour; g.globalAlpha = dome.chosen && !on ? 0.35 : 1; g.lineWidth = on ? 4 : id === 'moon' ? 3 : 2;
    let pen = false, top = [0, -1]; g.beginPath();
    for (let x = n.from; x <= n.to; x += 10 * 60e3) { const a = where(id, x, home).alt; if (a < 0) { pen = false; continue; } if (pen) g.lineTo(X(x), Y(a)); else g.moveTo(X(x), Y(a)); pen = true; const px = X(x); if (a > top[1] && px > 40 && px < w - 40) top = [px, a]; }
    g.stroke();
    if (top[1] > 0) {
      const text = name(id), q = (g.font = `600 13px "Be Vietnam Pro",sans-serif`, g.measureText(text).width);
      let lx = Math.min(w - q / 2 - 6, Math.max(q / 2 + 6, top[0])), ly = Math.max(28, Y(top[1]) - 8);
      for (let i = 0; i < 6 && used.some((u) => Math.abs(u[0] - lx) < (u[2] + q) / 2 + 8 && Math.abs(u[1] - ly) < 16); i++) ly += 17;
      used.push([lx, ly, q]); g.textAlign = 'center'; g.lineWidth = 3.5; g.strokeStyle = 'rgba(8,10,26,.7)'; g.strokeText(text, lx, ly); g.fillStyle = colour; g.fillText(text, lx, ly);
    }
  }
  g.globalAlpha = 1; g.strokeStyle = '#fff'; g.lineWidth = 2; g.beginPath(); g.moveTo(X(time), 0); g.lineTo(X(time), foot); g.stroke();
  g.fillStyle = '#fff'; g.beginPath(); g.moveTo(X(time) - 7, foot + 7); g.lineTo(X(time) + 7, foot + 7); g.lineTo(X(time), foot - 2); g.fill();
}

function verdict() {
  const big = n.dark.filter(([a, b]) => b - a > 25 * 60e3), p = pct(n.lit), v = $('#verdict');
  v.textContent = big.length > 1 ? t('v.dark2', { a: hm(big[0][0]), b: hm(big[0][1]), c: hm(big[1][0]), d: hm(big[1][1]) }) : big.length ? t('v.dark1', { a: hm(big[0][0]), b: hm(big[0][1]) }) : t(n.dusk[18] ? 'v.bright' : 'v.never');
  const moon = n.lit < 0.03 ? t('m.new') : n.moonrise ? t('m.rise', { p, t: hm(n.moonrise) }) : n.moonset ? t('m.set', { p, t: hm(n.moonset) }) : t(see('moon', (n.from + n.to) / 2, home).alt > 0 ? 'm.all' : 'm.none', { p });
  // people go out in the evening: prefer what is at its best before eleven
  const eye = list.filter((x) => x.tool === 'eye' && x.id !== 'mercury'), best = eye.find((x) => x.best < noon(off) + 11 * HOUR) ?? eye[0], box = $('#moon');
  box.replaceChildren(n.sunset && n.sunrise ? `${moon} ${t('sun', { a: hm(n.sunset), b: hm(n.sunrise) })}` : moon);
  if (best) box.append(el('b', {}, t('first', { n: name(best.id), w: look4(best.best, best.spot) })));
}

/** a thumbnail of what you will see: the phase, the disc, or a soft patch of light */
function icon(x: Target) {
  const c = el('canvas', { width: 88, height: 88 }), g = c.getContext('2d')!; g.scale(2, 2); g.translate(22, 22);
  if (x.id === 'moon') { const l = look('moon', x.best); moonFace(g, 0, 0, 16, l.lit, see('sun', x.best, home).az > 180 ? 0.5 : Math.PI + 0.5); return c; }
  if (x.kind === 'body') {
    const id = x.id as keyof typeof ABOUT, r = ({ jupiter: 14, saturn: 9, venus: 11, mars: 8, uranus: 6, neptune: 6, mercury: 6 } as Record<string, number>)[id], col = ABOUT[id].colour;
    if (id === 'venus' || id === 'mercury') { moonFace(g, 0, 0, r, look(id as BodyId, x.best).lit, 0.4); return c; }
    g.fillStyle = col; g.beginPath(); g.arc(0, 0, r, 0, 7); g.fill();
    if (id === 'jupiter') { g.save(); g.clip(); g.fillStyle = '#b06f4a'; [-6, -1.5, 4, 8].forEach((y, i) => g.fillRect(-15, y, 30, [2, 3, 2.4, 1.5][i])); g.restore(); }
    if (id === 'saturn') { g.strokeStyle = '#d9c08a'; g.lineWidth = 3; g.beginPath(); g.ellipse(0, 0, 18, 4.5, -0.3, -0.5, Math.PI + 0.5); g.stroke(); }
    g.fillStyle = 'rgba(10,12,28,.5)'; g.beginPath(); g.arc(0, 0, r, 0, 7); g.arc(-r * 0.4, -r * 0.3, r * 1.05, 0, 7, true); g.fill('evenodd');
    return c;
  }
  const gal = /^(m31|m81|m104|m51|lmc|mw)$/.test(x.id), neb = /^(m42|m8|carina|m57|m27)$/.test(x.id);
  if (gal || neb) { g.save(); g.rotate(-0.6); g.scale(1, x.id === 'm57' ? 0.85 : gal ? 0.42 : 0.75); const q = g.createRadialGradient(0, 0, x.id === 'm57' ? 6 : 0, 0, 0, 18); q.addColorStop(0, x.id === 'm57' ? 'rgba(120,200,255,.15)' : gal ? '#fff1d6' : '#ff9fc0'); q.addColorStop(0.35, gal ? 'rgba(170,190,255,.6)' : 'rgba(170,130,255,.65)'); q.addColorStop(1, 'transparent'); g.fillStyle = q; g.beginPath(); g.arc(0, 0, 18, 0, 7); g.fill(); g.restore(); if (gal) return c; }
  const ball = /^(ocen|m13|m22)$/.test(x.id), k = x.id === 'albireo' ? 0 : x.id === 'crux' ? 0 : ball ? 90 : neb ? 9 : 22;
  let s = [...x.id].reduce((a, b) => a * 31 + b.charCodeAt(0) >>> 0, 7); const rnd = () => (s = Math.imul(s, 1664525) + 1013904223 >>> 0) / 4294967296;
  const dot = (px: number, py: number, r: number, col: string) => { g.fillStyle = col; g.beginPath(); g.arc(px, py, r, 0, 7); g.fill(); };
  for (let i = 0; i < k; i++) { const a = rnd() * 6.283, q = (ball ? rnd() ** 1.8 : Math.sqrt(rnd())) * 17; dot(Math.cos(a) * q, Math.sin(a) * q, ball ? 0.8 : 0.8 + rnd() ** 3 * 1.6, ['#fff', '#cfe0ff', '#ffe6c4'][i % 3]); }
  if (x.id === 'albireo') { dot(-4, 3, 5, '#ffc46b'); dot(7, -5, 3, '#8fb8ff'); }
  if (x.id === 'crux') { dot(0, -14, 2.2, '#ffc59b'); dot(1, 14, 3, '#dfe9ff'); dot(-10, 0, 2.7, '#cfe0ff'); dot(9, -3, 2, '#dfe9ff'); dot(4, 5, 1.1, '#ffdcae'); }
  return c;
}
function lists() {
  $('#list').replaceChildren(...(['eye', 'bino', 'scope'] as Tool[]).map((tool) => {
    const mine = list.filter((x) => x.tool === tool), ul = el('ul');
    for (const x of mine) {
      const l = x.kind === 'body' ? look(x.id as BodyId, x.best) : null;
      const at = el('span', { className: 'at' }, look4(x.best, x.spot), x.washed ? el('em', { className: 'dim' }, t('washed')) : el('em', {}, x.id === 'moon' ? t('lit', { p: pct(l!.lit) }) : t('mag', { m: num(x.mag, 1) })));
      const b = el('button', { type: 'button', className: 'item' }, icon(x), el('span', {}, el('b', {}, name(x.id)), el('small', {}, about(x.id))), at);
      b.dataset.id = x.id; b.setAttribute('aria-pressed', String(x.id === dome.chosen)); b.onclick = () => choose(x.id === dome.chosen ? '' : x.id, true);
      ul.append(el('li', {}, b));
    }
    return el('div', {}, el('h2', {}, t(tool)), mine.length ? ul : el('p', {}, t('none')));
  }));
}

/* ---------- what is coming ---------- */
function describe(x: Coming): { title: string; text: string; big: boolean; from: number; to: number } {
  if (x.kind === 'phase') return { title: t(`q.${x.quarter}` as Key), text: t(`q.${x.quarter}.p` as Key), big: false, from: x.t, to: x.t + HOUR };
  if (x.kind === 'shower') return { title: t('shower', { n: of(SHOWERS.find((s) => s.id === x.id)!.name) }), text: t('shower.p', { r: Math.max(1, x.rate) }) + (x.lit > 0.3 ? t('shower.moon', { p: pct(x.lit) }) : ''), big: x.rate >= 40, from: x.t - 2 * HOUR, to: x.t + 2 * HOUR };
  if (x.kind === 'pair') return { title: t('pair', { a: name(x.a), b: name(x.b) }), text: t('pair.p', { s: `${num(x.sep, 1)}°`, d: way(x.spot.az) }), big: x.sep < 1, from: x.t - HOUR / 2, to: x.t + HOUR / 2 };
  const v = { a: hm(x.start), b: hm(x.end), t: hm(x.t), p: pct(Math.min(1, x.amount)) };
  return { title: t(`e.${x.is}` as Key), text: t(x.is === 'moon-total' ? 'e.total' : 'e.p', v) + (x.is.startsWith('sun') ? t('e.sun') : ''), big: true, from: x.start, to: x.end };
}
function calendar(x: Coming) {
  const d = describe(x), at = (y: number) => new Date(y).toISOString().replace(/[-:]|\.\d+/g, ''), safe = (s: string) => s.replace(/[\\;,]/g, '\\$&');
  const ics = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//tonight//EN', 'BEGIN:VEVENT', `UID:${x.kind}-${Math.round(x.t / 6e4)}@tonight`, `DTSTAMP:${at(Date.now())}`, `DTSTART:${at(d.from)}`, `DTEND:${at(d.to)}`, `SUMMARY:${safe(d.title)}`, `DESCRIPTION:${safe(d.text)}`, 'BEGIN:VALARM', 'TRIGGER:-PT1H', 'ACTION:DISPLAY', `DESCRIPTION:${safe(d.title)}`, 'END:VALARM', 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
  const a = el('a', { href: URL.createObjectURL(new Blob([ics], { type: 'text/calendar' })), download: `${x.kind}-${dm(x.t).replace('/', '-')}.ics` });
  a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000);
}
function events() {
  const year = new Date().getFullYear();
  $('#soon').replaceChildren(...soon.map((x) => {
    const d = describe(x), y = +fmt({ year: 'numeric' })(x.t).replace(/\D/g, ''), b = el('button', { type: 'button', title: t('add') });
    b.setAttribute('aria-label', `${t('add')}: ${d.title}`); b.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 6h16v14H4zM4 10h16M8 3v4M16 3v4M12 12.5v5M9.5 15h5"/></svg>'; b.onclick = () => calendar(x);
    return el('li', { className: d.big ? 'big' : '' }, el('time', { dateTime: new Date(x.t).toISOString() }, y === year ? dm(x.t) : `${dm(x.t)}/${y}`, el('small', {}, `${fmt({ weekday: 'short' })(x.t)} ${hm(x.t)}`)), el('div', {}, el('h3', {}, d.title), el('p', {}, d.text)), b);
  }));
}

/* ---------- clouds, only if asked ---------- */
function cloudButton() {
  const b = $<HTMLButtonElement>('#cloud'), mine = clouds ? [...clouds].filter(([k]) => k >= n.from && k <= n.to).map(([, v]) => v) : [];
  b.disabled = asking === 'wait' || !!clouds;
  b.title = clouds ? '' : t('cloud.why');
  b.textContent = asking === 'wait' ? t('cloud.wait') : asking === 'fail' ? t('cloud.fail') : clouds ? (mine.length ? t('cloud.is', { p: pct(mine.reduce((a, c) => a + c, 0) / mine.length / 100) }) : t('cloud.far')) : t('cloud');
}
async function askClouds() {
  const h = home; asking = 'wait'; cloudButton();
  try {
    const r = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${h.lat.toFixed(1)}&longitude=${h.lon.toFixed(1)}&hourly=cloud_cover&forecast_days=10&timeformat=unixtime&timezone=UTC`, { signal: AbortSignal.timeout(12000) });
    if (!r.ok) throw new Error(String(r.status));
    const j = await r.json() as { hourly: { time: number[]; cloud_cover: (number | null)[] } };
    if (h !== home) return;
    clouds = new Map(j.hourly.time.flatMap((x, i) => (j.hourly.cloud_cover[i] === null ? [] : [[x * 1000, j.hourly.cloud_cover[i]!]])));
    asking = ''; consent = true; try { localStorage.setItem('clouds', '1'); } catch { /* fine */ }
  } catch { if (h !== home) return; asking = 'fail'; }
  cloudButton(); draw();
}
$('#cloud').onclick = () => void askClouds();

/* ---------- putting it together ---------- */
function plan(keep = false) {
  const x = noon(off);
  n = night(x, home); list = targets(n, home);
  if (dome.chosen && !list.some((q) => q.id === dome.chosen)) dome.chosen = '';
  slider.min = String(n.from); slider.max = String(n.to); slider.step = String(5 * 60e3);
  const now = Date.now(), first = list.find((q) => q.tool === 'eye');
  setTime(keep ? time : off === 0 && now > n.from && now < n.to ? now : first ? Math.max(first.best, n.dusk[12] ?? 0) : (n.from + n.to) / 2);
  words();
}
function words() {
  document.documentElement.lang = current(); document.title = t('title'); { const [a, b] = heading(), h = $('#title'); h.firstChild!.textContent = a; h.lastElementChild!.textContent = b; }
  document.querySelectorAll<HTMLElement>('[data-t]').forEach((e) => { e.textContent = t(e.dataset.t as Key); });
  document.querySelectorAll<HTMLElement>('[data-ta]').forEach((e) => e.setAttribute('aria-label', t(e.dataset.ta as Key)));
  $('#lang').setAttribute('aria-label', t('lang')); $('#red').title = t('red.why'); $('#prev').setAttribute('aria-label', t('prev')); $('#next').setAttribute('aria-label', t('next'));
  $('#place span').textContent = home.name ? cityName(home.name) : t('mine');
  $('#date').textContent = off === 0 ? `${t('tonight')}, ${dm(noon(0))}` : t('night', { d: `${dm(noon(off))}` });
  $('#now').hidden = !(off === 0 && Date.now() > n.from && Date.now() < n.to);
  dome.turn(dome.facing); verdict(); lists(); events(); cloudButton(); tell(); draw();
}
let later = 0;
function move(h: Home) {
  home = h; clouds = null; asking = ''; try { localStorage.setItem('dem-nay', JSON.stringify(h)); } catch { /* fine */ }
  dome.facing = h.lat < 0 ? 0 : 180; plan(); fillCities();
  // three years of eclipses can wait until the page is up
  clearTimeout(later); later = window.setTimeout(() => { soon = coming(Date.now(), home); events(); }, 60);
  if (consent) void askClouds();
}
const pick = $<HTMLDialogElement>('#pick');
function fillCities() { $('#cities').replaceChildren(...CITIES.map((c) => { const b = el('button', { type: 'button' }, cityName(c[0])); if (c[0] === home.name) b.setAttribute('aria-current', 'true'); b.onclick = () => { pick.close(); move(city(c)); }; return el('li', {}, b); })); }
$('#place').onclick = () => { $('#here-say').textContent = ''; pick.showModal(); };
pick.onclick = (e) => { if (e.target === pick) pick.close(); };
$('#here').onclick = () => {
  const no = () => { $('#here-say').textContent = t('here.no'); };
  if (!navigator.geolocation) { no(); return; }
  navigator.geolocation.getCurrentPosition((p) => { pick.close(); move({ name: '', lat: +p.coords.latitude.toFixed(3), lon: +p.coords.longitude.toFixed(3), tz: zone }); }, no, { timeout: 12000, maximumAge: 600000 });
};
$<HTMLFormElement>('#own').onsubmit = (e) => { e.preventDefault(); const f = new FormData(e.target as HTMLFormElement), lat = Number(f.get('lat')), lon = Number(f.get('lon')); pick.close(); move({ name: `${num(lat, 2)}°, ${num(lon, 2)}°`, lat, lon, tz: zone }); };
$('#prev').onclick = () => { off--; plan(); }; $('#next').onclick = () => { off++; plan(); };
$('#now').onclick = () => setTime(Date.now());
slider.oninput = () => setTime(+slider.value);
$('#lang').onclick = () => { setLang(current() === 'vi' ? 'en' : 'vi'); words(); };
const lamp = (on: boolean) => { document.documentElement.classList.toggle('red', on); $('#red').setAttribute('aria-pressed', String(on)); try { localStorage.setItem('red', on ? '1' : '0'); } catch { /* fine */ } };
$('#red').onclick = () => lamp(!document.documentElement.classList.contains('red'));
try { if (localStorage.getItem('red') === '1') lamp(true); } catch { /* fine */ }

/* ---------- turning the chart with a phone ---------- */
type Motion = typeof DeviceOrientationEvent & { requestPermission?: () => Promise<string> };
if ('DeviceOrientationEvent' in window && matchMedia('(pointer: coarse)').matches) {
  const b = $('#compass'); b.hidden = false;
  const feel = (e: DeviceOrientationEvent & { webkitCompassHeading?: number }) => { const h = e.webkitCompassHeading ?? (e.absolute && e.alpha !== null ? 360 - e.alpha : null); if (h !== null) dome.turn(h); };
  const kind = 'ondeviceorientationabsolute' in window ? 'deviceorientationabsolute' : 'deviceorientation';
  b.onclick = async () => {
    const on = b.getAttribute('aria-pressed') !== 'true';
    if (on) { const ask = (DeviceOrientationEvent as Motion).requestPermission; if (ask && await ask.call(DeviceOrientationEvent).catch(() => '') !== 'granted') return; addEventListener(kind as 'deviceorientation', feel); } else removeEventListener(kind as 'deviceorientation', feel);
    b.setAttribute('aria-pressed', String(on));
  };
}
new ResizeObserver(draw).observe(strip);
void document.fonts.ready.then(draw);
move(home);
if ('serviceWorker' in navigator && import.meta.env.PROD) void navigator.serviceWorker.register('./sw.js').catch(() => { /* works online all the same */ });

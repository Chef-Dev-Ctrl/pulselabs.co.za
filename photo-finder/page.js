(() => {
'use strict';
const $ = id => document.getElementById(id);
const calm = matchMedia('(prefers-reduced-motion:reduce)');
const TAU = Math.PI * 2, GREEN = '#00ff85';
const clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v;
const mix = (a, b, t) => a + (b - a) * t;
const ease = t => t * t * (3 - 2 * t);
const out = t => 1 - Math.pow(1 - t, 3);
const back = t => 1 + 2.3 * Math.pow(t - 1, 3) + 1.3 * Math.pow(t - 1, 2);
const seeded = n => () => { n = n + 0x6D2B79F5 | 0; let t = Math.imul(n ^ n >>> 15, 1 | n); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };

/* ---------- The people. Everything is drawn: one unit is the radius of a head, 0,0 the base of the neck. ---------- */
const CAST = [
  { name: 'Big curls', hair: 'afro', hc: '#ff7a2b', skin: '#7d4a2e', top: '#ff7a2b', rings: '#ffe08a' },
  { name: 'Bucket hat', hair: 'bucket', hc: '#ffd426', skin: '#7c4f35', top: '#ffd426', under: '#1b1210' },
  { name: 'Space buns', hair: 'buns', hc: '#ff5cab', skin: '#e9b391', top: '#ff5cab' },
  { name: 'Long braids', hair: 'braids', hc: '#a984ff', skin: '#6b412a', top: '#a984ff', rings: '#ffffff' },
  { name: 'Beanie', hair: 'beanie', hc: '#38a1ff', skin: '#c58d66', top: '#38a1ff', beard: '#3b241a', under: '#3b241a' }
];
const LIKE = [ // somebody who looks like you: same outline, other colours
  { hair: 'afro', hc: '#6d2f22', skin: '#8f5a3a', top: '#c9c2b4' }, { hair: 'bucket', hc: '#c9b98a', skin: '#6d4630', top: '#53606b', under: '#1b1210' },
  { hair: 'buns', hc: '#8a3d2c', skin: '#dba582', top: '#4d5a55' }, { hair: 'braids', hc: '#3a2a4d', skin: '#7a4c33', top: '#b9b3c4' },
  { hair: 'beanie', hc: '#5b6570', skin: '#b67f5a', top: '#8b5d43', beard: '#26150e', under: '#26150e' }
];
const SKINS = ['#4a2c1e', '#6b412a', '#8a5636', '#b07a54', '#d9a17c', '#efc2a2'];
const HAIRS = ['#15100f', '#241612', '#3d241a', '#5b3622', '#8a6239'];
const TOPS = ['#5d2338', '#2f3a52', '#3c3432', '#6a6a72', '#a89c8c', '#49304f', '#7a4030', '#22282b', '#d8d2c6'];
const STYLES = ['short', 'bob', 'bald', 'flat', 'pony', 'wrap', 'locs', 'long', 'short', 'cap'];
const POSES = {
  up: [[-1.95, -.75, -1.65, -2.75], [1.95, -.85, 1.75, -2.9]], one: [[-1.85, 1.9, -.9, 2.7], [2.05, -.7, 1.75, -2.8]],
  cheers: [[-1.8, 1.9, -1.2, 3.2], [2, 1, 1.95, -.8]], peace: [[-1.8, 1.9, -1.2, 3.2], [1.95, 1.25, 1.75, -.75]],
  heart: [[-1.9, -1.2, -.32, -3.05], [1.9, -1.2, .32, -3.05]], hug: [[-2.1, .8, -3.1, .75], [2.1, .8, 3.1, .75]],
  down: [[-1.75, 2, -1.5, 3.6], [1.75, 2, 1.5, 3.6]], selfie: [[-1.8, 1.9, -1.2, 3.2], [2.3, 1.7, 2.6, 4.4]]
};
function dot(c, x, y, r, f) { c.fillStyle = f; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); }
function oval(c, x, y, a, b, f, r = 0) { c.fillStyle = f; c.beginPath(); c.ellipse(x, y, a, b, r, 0, TAU); c.fill(); }
function strand(c, w, col, pts) { c.strokeStyle = col; c.lineWidth = w; c.lineCap = c.lineJoin = 'round'; c.beginPath(); c.moveTo(pts[0], pts[1]); for (let i = 2; i < pts.length; i += 2) c.lineTo(pts[i], pts[i + 1]); c.stroke(); }
function shade(hex, k) { const n = parseInt(hex.slice(1), 16); return '#' + [n >> 16, n >> 8 & 255, n & 255].map(v => Math.round(clamp(v * k, 0, 255)).toString(16).padStart(2, '0')).join(''); }

function hairBehind(c, s) {
  const h = s.hc, u = s.under || h;
  switch (s.hair) {
    case 'afro': for (let i = 0; i < 13; i++) { const a = i / 13 * TAU; dot(c, Math.cos(a) * 1.05, Math.sin(a) * .98 - .32, .72, h); } dot(c, 0, -.35, 1.35, h); break;
    case 'buns': dot(c, -.92, -1.02, .58, h); dot(c, .92, -1.02, .58, h); oval(c, 0, -.12, 1.02, 1.05, h); break;
    case 'braids': oval(c, 0, -.12, 1.08, 1.1, h); for (const sd of [-1, 1]) for (let i = 0; i < 9; i++) oval(c, sd * (1 + Math.sin(i * .5) * .22), .35 + i * .42, .33, .29, i % 2 ? h : shade(h, .8)); break;
    case 'bob': oval(c, 0, 0, 1.2, 1.2, h); c.fillRect(-1.2, 0, 2.4, .85); break;
    case 'long': oval(c, 0, -.05, 1.15, 1.18, h); c.fillStyle = h; c.beginPath(); c.moveTo(-1.15, 0); c.lineTo(-1.4, 2.7); c.lineTo(1.4, 2.7); c.lineTo(1.15, 0); c.fill(); break;
    case 'locs': for (let i = -4; i < 5; i++) strand(c, .3, i % 2 ? h : shade(h, 1.35), [i * .24, -.6, i * .32, 1.3 + (i & 1) * .3]); break;
    case 'pony': oval(c, .95, -.75, .5, .62, h, -.5); strand(c, .5, h, [1.1, -.7, 1.5, .1, 1.35, 1]); break;
    case 'beanie': oval(c, 0, -.1, .98, .9, u); break;
    case 'bucket': oval(c, 0, -.1, 1.02, .95, u); break;
  }
}
function hairFront(c, s) {
  const h = s.hc, capTop = (r, low) => { c.fillStyle = h; c.beginPath(); c.ellipse(0, -.12, r, r * 1.03, 0, Math.PI - low, TAU + low); c.fill(); };
  switch (s.hair) {
    case 'afro': for (let i = -3; i < 4; i++) dot(c, i * .27, -.86 + Math.abs(i) * .06, .3, h); break;
    case 'buns': c.fillStyle = h; c.beginPath(); c.moveTo(-.95, -.15); c.quadraticCurveTo(-.9, -1.18, 0, -1.18); c.quadraticCurveTo(.9, -1.18, .95, -.15); c.quadraticCurveTo(.6, -.72, 0, -.86); c.quadraticCurveTo(-.6, -.72, -.95, -.15); c.fill(); break;
    case 'braids': case 'long': c.fillStyle = h; c.beginPath(); c.moveTo(-1, .1); c.quadraticCurveTo(-1, -1.22, 0, -1.22); c.quadraticCurveTo(1, -1.22, 1, .1); c.quadraticCurveTo(.72, -.5, 0, -.92); c.quadraticCurveTo(-.72, -.5, -1, .1); c.fill(); break;
    case 'bob': c.fillStyle = h; c.beginPath(); c.moveTo(-1.02, .2); c.quadraticCurveTo(-1.05, -1.2, 0, -1.2); c.quadraticCurveTo(1.05, -1.2, 1.02, .2); c.lineTo(.8, -.42); c.lineTo(-.8, -.42); c.fill(); break;
    case 'bucket': c.translate(0, -.3); c.fillStyle = shade(h, .72); c.beginPath(); c.ellipse(0, -.42, 1.55, .5, 0, 0, TAU); c.fill(); c.fillStyle = h; c.beginPath(); c.moveTo(-.98, -.5); c.lineTo(-.76, -1.42); c.quadraticCurveTo(0, -1.62, .76, -1.42); c.lineTo(.98, -.5); c.quadraticCurveTo(1.5, -.4, 1.55, -.3); c.quadraticCurveTo(0, -.78, -1.55, -.3); c.quadraticCurveTo(-1.5, -.4, -.98, -.5); c.fill(); break;
    case 'beanie': capTop(1, -.28); dot(c, 0, -1.32, .34, '#ffffff'); c.fillStyle = shade(h, .72); c.beginPath(); c.roundRect(-1.04, -.72, 2.08, .42, .18); c.fill(); break;
    case 'short': case 'pony': case 'locs': c.fillStyle = h; c.beginPath(); c.moveTo(-.92, -.2); c.quadraticCurveTo(-1, -1.2, 0, -1.2); c.quadraticCurveTo(1, -1.2, .92, -.2); c.quadraticCurveTo(.7, -.68, 0, -.7); c.quadraticCurveTo(-.7, -.68, -.92, -.2); c.fill(); break;
    case 'flat': c.fillStyle = h; c.beginPath(); c.moveTo(-.9, -.25); c.lineTo(-.98, -1.5); c.lineTo(.98, -1.6); c.lineTo(.9, -.25); c.quadraticCurveTo(.6, -.68, -.6, -.66); c.fill(); break;
    case 'wrap': c.fillStyle = h; c.beginPath(); c.moveTo(-.95, -.3); c.quadraticCurveTo(-1.35, -1.6, 0, -1.72); c.quadraticCurveTo(1.35, -1.6, .95, -.3); c.quadraticCurveTo(0, -.85, -.95, -.3); c.fill(); strand(c, .1, shade(h, 1.5), [-.8, -.75, .5, -1.5]); strand(c, .1, shade(h, 1.5), [-.3, -.72, .95, -1.05]); break;
    case 'cap': c.fillStyle = h; c.beginPath(); c.ellipse(0, -.45, .95, .82, 0, Math.PI, TAU); c.fill(); c.beginPath(); c.roundRect(-.2, -.58, 1.65, .24, .12); c.fill(); break;
  }
}
function person(c, s, x, y, u, pose, o = {}) {
  const P = POSES[pose], dark = shade(s.skin, .74), tilt = o.tilt || 0;
  c.save(); c.translate(x, y); c.scale(u * (o.flip ? -1 : 1), u); c.rotate(o.lean || 0);
  const hx = Math.sin(tilt) * .5;
  c.save(); c.translate(hx, -1.3); c.rotate(tilt); hairBehind(c, s); c.restore();
  c.fillStyle = s.top; c.beginPath(); c.moveTo(-.62, .02); c.quadraticCurveTo(-1.5, .16, -1.52, 1); c.lineTo(-1.36, 6); c.lineTo(1.36, 6); c.lineTo(1.52, 1); c.quadraticCurveTo(1.5, .16, .62, .02); c.fill();
  c.fillStyle = 'rgba(0,0,0,.16)'; c.beginPath(); c.moveTo(.35, .3); c.lineTo(1.5, .7); c.lineTo(1.36, 6); c.lineTo(.6, 6); c.fill();
  c.fillStyle = dark; c.beginPath(); c.roundRect(-.34, -.8, .68, 1.1, .3); c.fill(); oval(c, 0, .08, .5, .28, dark);
  P.forEach((a, i) => {
    const sx = i ? 1.16 : -1.16, sy = .56;
    strand(c, .5, i ? shade(s.skin, .88) : s.skin, [sx, sy, a[0], a[1], a[2], a[3]]);
    strand(c, .72, i ? shade(s.top, .84) : s.top, [sx, sy, mix(sx, a[0], .62), mix(sy, a[1], .62)]);
    dot(c, a[2], a[3], .33, s.skin);
    if (i && pose === 'peace') { strand(c, .17, s.skin, [a[2], a[3], a[2] - .22, a[3] - .72]); strand(c, .17, s.skin, [a[2], a[3], a[2] + .2, a[3] - .72]); }
    if (i && pose === 'cheers') { c.fillStyle = '#f2efe6'; c.beginPath(); c.moveTo(a[2] - .36, a[3] - .75); c.lineTo(a[2] + .36, a[3] - .75); c.lineTo(a[2] + .25, a[3] + .25); c.lineTo(a[2] - .25, a[3] + .25); c.fill(); strand(c, .3, s.skin, [a[2] - .28, a[3] - .1, a[2] + .28, a[3] - .1]); }
  });
  c.translate(hx, -1.3); c.rotate(tilt);
  dot(c, -.88, .08, .2, dark); dot(c, .88, .08, .2, dark);
  oval(c, 0, 0, .87, 1.02, s.skin);
  if (s.beard) { c.fillStyle = s.beard; c.beginPath(); c.moveTo(-.87, .05); c.quadraticCurveTo(-.85, 1.18, 0, 1.18); c.quadraticCurveTo(.85, 1.18, .87, .05); c.quadraticCurveTo(.6, .36, 0, .3); c.quadraticCurveTo(-.6, .36, -.87, .05); c.fill(); }
  c.fillStyle = 'rgba(255,90,80,.2)'; c.beginPath(); c.arc(-.52, .24, .2, 0, TAU); c.arc(.52, .24, .2, 0, TAU); c.fill();
  const ink = '#1a0f0c';
  if (o.eyes === 'shades') { c.fillStyle = '#0c0c10'; c.beginPath(); c.roundRect(-.76, -.3, .66, .42, .16); c.roundRect(.1, -.3, .66, .42, .16); c.fill(); strand(c, .09, '#0c0c10', [-.8, -.18, .8, -.18]); strand(c, .07, 'rgba(255,255,255,.55)', [-.6, -.18, -.42, -.18]); }
  else if (o.eyes === 'shut') { c.strokeStyle = ink; c.lineWidth = .11; c.lineCap = 'round'; for (const e of [-.36, .36]) { c.beginPath(); c.arc(e, -.02, .17, Math.PI * 1.1, Math.PI * 1.9); c.stroke(); } }
  else { oval(c, -.35, -.1, .1, .13, ink); oval(c, .35, -.1, .1, .13, ink); }
  if (o.mouth === 'big') { c.fillStyle = '#8c1626'; c.beginPath(); c.arc(0, .3, .42, 0, Math.PI); c.closePath(); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.moveTo(-.4, .3); c.lineTo(.4, .3); c.lineTo(.34, .44); c.lineTo(-.34, .44); c.fill(); }
  else if (o.mouth === 'sing') oval(c, 0, .5, .17, .23, '#3a0d10');
  else { c.strokeStyle = s.beard ? '#f3d3c2' : ink; c.lineWidth = .1; c.lineCap = 'round'; c.beginPath(); c.arc(0, .26, .34, .35, Math.PI - .35); c.stroke(); }
  hairFront(c, s);
  if (s.rings) { c.strokeStyle = s.rings; c.lineWidth = .09; for (const e of [-.93, .93]) { c.beginPath(); c.arc(e, .46, .2, 0, TAU); c.stroke(); } }
  c.restore();
  return { x: x + hx * u * (o.flip ? -1 : 1), y: y - 1.3 * u, r: 1.75 * u };
}

/* ---------- The photos ---------- */
const PW = 288, PH = 360;
const LIGHTS = [['#2a0a4a', '#c2246f', '#ff9ad0'], ['#07194d', '#1f5fc4', '#8fd0ff'], ['#3d0c12', '#d2532a', '#ffd08a'], ['#0a2a33', '#167a80', '#a9fff2'], ['#1d0b3b', '#5a34b8', '#cbb4ff'], ['#33112b', '#8b2f5b', '#ffc0a0']];
const layer = document.createElement('canvas');
function photo(def, w = PW, h = PH) {
  const cv = document.createElement('canvas'); cv.width = w; cv.height = h;
  const c = cv.getContext('2d'), r = seeded(def.seed), L = LIGHTS[def.light % LIGHTS.length];
  let g = c.createLinearGradient(0, 0, w * .3, h); g.addColorStop(0, L[0]); g.addColorStop(1, L[1]); c.fillStyle = g; c.fillRect(0, 0, w, h);
  c.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 3; i++) { const ax = r() * w, bx = r() * w * 1.4 - w * .2; g = c.createLinearGradient(0, 0, 0, h * .95); g.addColorStop(0, L[2] + '8c'); g.addColorStop(1, L[2] + '00'); c.fillStyle = g; c.beginPath(); c.moveTo(ax - 5, -5); c.lineTo(ax + 5, -5); c.lineTo(bx + w * .17, h); c.lineTo(bx - w * .17, h); c.fill(); }
  for (let i = 0; i < 9; i++) dot(c, r() * w, r() * h * .5, w * (.012 + r() * .035), L[2] + '55');
  c.globalCompositeOperation = 'source-over';
  for (let i = 0; i < 7; i++) { const x = (i + r() * .7) * w / 6.5, y = h * (.56 + r() * .1); c.fillStyle = L[0] + 'd9'; c.beginPath(); c.arc(x, y, w * .066, 0, TAU); c.roundRect(x - w * .12, y + w * .055, w * .24, h * .5, w * .08); c.fill(); if (r() > .5) strand(c, w * .035, L[0] + 'd9', [x + w * .08, y + w * .1, x + w * .13, y - h * .14]); }
  layer.width = w; layer.height = h;
  const l = layer.getContext('2d'), heads = {};
  def.who.forEach(p => { const at = person(l, p.s, p.x * w, p.y * h, p.u * w, p.pose, p); if (p.id != null) heads[p.id] = at; });
  l.globalCompositeOperation = 'source-atop';
  const side = def.seed % 2 ? 0 : w; g = l.createLinearGradient(side, 0, w - side, h * .5); g.addColorStop(0, L[2] + '5c'); g.addColorStop(.42, L[2] + '00'); l.fillStyle = g; l.fillRect(0, 0, w, h);
  g = l.createLinearGradient(0, h * .55, 0, h); g.addColorStop(0, L[0] + '00'); g.addColorStop(1, L[0] + 'b8'); l.fillStyle = g; l.fillRect(0, 0, w, h);
  c.drawImage(layer, 0, 0);
  if (def.confetti) for (let i = 0; i < 26; i++) { c.save(); c.translate(r() * w, r() * h); c.rotate(r() * 3); c.fillStyle = ['#fff', '#ffd426', '#ff5cab', '#38a1ff'][i % 4]; c.fillRect(0, 0, w * .024, w * .011); c.restore(); }
  return { cv, heads };
}
const rnd = seeded(77), any = a => a[rnd() * a.length | 0];
const EYES = ['open', 'shut', 'open', 'shades'], MOUTHS = ['smile', 'big', 'sing', 'big'];
const stranger = () => ({ hair: any(STYLES), hc: any(HAIRS), skin: any(SKINS), top: any(TOPS) });
const look = (i) => ({ eyes: EYES[i % 4], mouth: MOUTHS[(i * 3 + 1) % 4], tilt: (rnd() - .5) * .42, lean: (rnd() - .5) * .12 });
const defs = [];
CAST.forEach((s, id) => ['up', 'peace', 'cheers'].forEach((pose, k) => {
  const who = [{ s, id, x: k === 2 ? .4 : .5, y: k === 0 ? .66 : .6, u: k === 0 ? .15 : k === 1 ? .19 : .16, pose, ...look(id + k) }];
  if (k === 2) who.unshift({ s: stranger(), x: .8, y: .66, u: .14, pose: 'down', ...look(id + 2) });
  defs.push({ who, light: id + k * 2 + 1, confetti: k === 0 });
}));
CAST.forEach((s, id) => { const o = (id + 1) % 5; defs.push({ light: id + 3, confetti: id % 2, who: [{ s: CAST[o], id: o, x: .71, y: .58, u: .145, pose: 'one', ...look(id + 1), tilt: -.2 }, { s, id, x: .32, y: .63, u: .15, pose: 'hug', ...look(id), tilt: .2 }] }); });
defs.push({ light: 2, confetti: 1, who: [[3, .27, .46, 'up'], [4, .73, .47, 'one'], [0, .18, .8, 'hug'], [2, .52, .77, 'heart'], [1, .84, .82, 'hug']].map(([id, x, y, pose], i) => ({ s: CAST[id], id, x, y, u: .098, pose, ...look(i), eyes: i % 2 ? 'shut' : 'open' })) });
const CASTN = defs.length;
for (let i = 0; i < 24; i++) {
  const n = i % 3, who = [];
  if (n === 0) who.push({ s: stranger(), x: .5, y: .62, u: .175, pose: any(['up', 'one', 'peace', 'cheers', 'heart']), ...look(i) });
  else if (n === 1) who.push({ s: stranger(), x: .7, y: .59, u: .145, pose: any(['one', 'down', 'cheers']), ...look(i) }, { s: stranger(), x: .32, y: .64, u: .15, pose: any(['hug', 'peace', 'down']), ...look(i + 1) });
  else who.push({ s: stranger(), x: .5, y: .5, u: .115, pose: 'up', ...look(i) }, { s: stranger(), x: .23, y: .66, u: .125, pose: 'hug', ...look(i + 1) }, { s: stranger(), x: .77, y: .67, u: .125, pose: any(['down', 'cheers']), ...look(i + 2) });
  if (rnd() > .5) who.forEach(p => { p.x = 1 - p.x; p.flip = true; });
  defs.push({ who, light: i * 5 + 1, confetti: i % 7 === 0 });
}
defs.forEach((d, i) => { d.seed = i * 31 + 5; });
const pics = new Array(defs.length);
const pic = i => pics[i] || (pics[i] = photo(defs[i]));
const mine = id => defs.slice(0, CASTN).map((d, i) => i).filter(i => defs[i].who.some(p => p.id === id));

function paint(cv, w, h, fn) { cv.width = w; cv.height = h; const c = cv.getContext('2d'); c.clearRect(0, 0, w, h); fn(c, w, h); }
function ring(c, h, t, w) { // a loose loop of marker pen, the way you circle yourself on a print
  if (t <= 0) return;
  c.strokeStyle = GREEN; c.lineWidth = w; c.lineCap = c.lineJoin = 'round'; c.beginPath();
  const n = Math.max(2, Math.ceil(44 * t));
  for (let i = 0; i <= n; i++) { const k = i / 44, a = -2.2 + k * TAU * 1.13, q = 1 + .09 * Math.sin(a * 2 + .6) + k * .1; const x = h.x + Math.cos(a) * h.r * q * .95, y = h.y - h.r * .06 + Math.sin(a) * h.r * q * 1.02; i ? c.lineTo(x, y) : c.moveTo(x, y); }
  c.stroke();
}

/* ---------- The crowd ---------- */
const stage = $('stage'), scene = $('scene'), hero = $('hero'), phone = $('phone'), capA = $('capA'), capB = $('capB');
const cBack = $('crowd'), cFront = $('found'), B = cBack.getContext('2d'), F = cFront.getContext('2d');
let W = 0, H = 0, dpr = 1, wide = false, geo = {}, tiles = [], me = 1, found = [];
let moving = false, prog = 0, now = 0, last = 0, lively = -9, sweepAt = -1, drawn = 0, raf = 0, visible = true, px = 0, tx = 0, lit = false;

function box(el) { let x = 0, y = 0, e = el; while (e && e !== stage) { x += e.offsetLeft; y += e.offsetTop; e = e.offsetParent; } return { x, y, w: el.offsetWidth, h: el.offsetHeight }; }
function measure() {
  document.documentElement.classList.toggle('run', moving = !calm.matches);
  const first = $('first'); W = first.clientWidth; H = first.clientHeight; wide = W >= 1000; dpr = Math.min(devicePixelRatio || 1, 2);
  for (const cv of [cBack, cFront]) { cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); cv.style.height = H + 'px'; }
  const acts = box(hero.querySelector('.acts')), whoH = $('who').offsetHeight - 40, h1 = box(hero.querySelector('h1')), p = box(hero.querySelector('p'));
  const w = wide ? Math.min(230, W * .135) : W * .35, farY = wide ? H * .2 : acts.y + acts.h + 34, nearY = H - whoH * .55;
  const A = (nearY - farY) / (1 - .27);
  geo = { w, A, hy: nearY - A, whoTop: H - whoH, textBottom: acts.y + acts.h, text: wide ? { r: Math.max(p.x + p.w, acts.x + 380, h1.x + Math.min(h1.w, W * .54)) + 10, b: acts.y + acts.h + 20 } : null };
  const col = box($('collage')), see = box($('see')), cw = (col.w - 3) / 2;
  geo.slots = [0, 1, 2, 3].map(i => ({ x: col.x + cw / 2 + (i % 2) * (cw + 3), y: col.y + cw / 2 + (i >> 1) * (cw + 3), w: cw })).concat([-1, 1].map(s => ({ x: see.x + see.w / 2 + s * 14, y: see.y + see.h / 2, w: 22, tuck: true })));
  build(); found.length && place();
}
function build() {
  const r = seeded(9); tiles = [];
  for (let k = 8; k >= 0; k--) {
    const z = 1 + k * .34, s = 1 / z, step = geo.w * .84, n = Math.ceil(W / (step * s) / 2) + 1;
    for (let i = -n; i <= n; i++) tiles.push({ k, z: z + (r() - .5) * .08, X: (i + (k % 2 ? .5 : 0) + (r() - .5) * .16) * step, up: (r() - .5) * .22, rot: (r() - .5) * .13, ph: r() * TAU, sp: .8 + r() * .5, e: 0, ring: 0, on: false, j: 0, pic: -1 });
  }
  // The cast stands where it can be seen; everybody else fills the rest.
  const ok = tiles.filter(t => { const q = spot(t, 0, 0); return q.x > q.w * .45 && q.x < W - q.w * .45 && q.y < geo.whoTop - q.w * .2 && !hid(q) && t.k < 7; });
  const order = Array.from({ length: CASTN }, (_, i) => i), gap = ok.length / CASTN;
  for (let i = order.length - 1; i > 0; i--) { const j = r() * (i + 1) | 0;[order[i], order[j]] = [order[j], order[i]]; }
  order.forEach((p, i) => { const t = ok[Math.floor(i * gap)]; if (t) t.pic = p; });
  let e = 0; tiles.forEach(t => { if (t.pic < 0) t.pic = CASTN + (e = (e + 7) % (defs.length - CASTN)); });
}
const hid = q => geo.text && q.x - q.w * .5 < geo.text.r && q.y - q.w * .62 < geo.text.b;
function spot(t, cam, amp) {
  const d = t.z - cam; if (d < .3) return null;
  const s = 1 / d, bob = amp ? Math.abs(Math.sin(now * 3.1 * t.sp + t.ph)) * amp : 0;
  return { x: W / 2 + (t.X + px * 26) * s, y: geo.hy + geo.A * s + (t.up - bob * .13) * geo.w * s, w: geo.w * s, r: t.rot + (amp ? Math.sin(now * 1.55 * t.sp + t.ph) * .05 * amp : 0), s };
}
function place() { // where your photos pop up on the first screen, moved apart so none hides another
  const m = wide ? 132 : Math.max(76, W * .215), lo = (geo.text ? H * .12 : geo.textBottom) + m * .7 + 8, hi = Math.max(lo + 4, geo.whoTop - m * .62);
  const ps = found.map(t => { const q = spot(t, 0, 0); return { x: q.x, y: q.y - q.w * .1, w: Math.max(m, Math.min(q.w * 1.12, m * 1.25)) }; });
  for (let n = 0; n < 260; n++) {
    ps.forEach((a, i) => ps.forEach((b, j) => { if (j <= i) return; const dx = b.x - a.x || .1, dy = b.y - a.y || .1, ox = (a.w + b.w) / 2 * 1.04 - Math.abs(dx), oy = (a.w + b.w) / 2 * 1.3 - Math.abs(dy); if (ox > 0 && oy > 0) { if (ox < oy) { const v = ox / 2 * Math.sign(dx) * .6; a.x -= v; b.x += v; } else { const v = oy / 2 * Math.sign(dy) * .6; a.y -= v; b.y += v; } } }));
    ps.forEach(a => { a.x = clamp(a.x, geo.text ? geo.text.r + a.w * .56 : a.w * .56, W - a.w * .56); a.y = clamp(a.y, lo, hi); });
  }
  if (geo.text) { // beside the words there is room for a loose grid, each photo near where it was found
    const L = geo.text.r + 8, cols = W - L > 420 ? 3 : 2, rows = 6 / cols, top = H * .13, cw = (W - L - 8) / cols, ch = (geo.whoTop + 14 - top) / rows, w = Math.min(cw * .94, ch * .74, 210);
    ps.map((a, i) => i).sort((a, b) => ps[a].x - ps[b].x).forEach((i, n, all) => { const c = n / rows | 0, mates = all.slice(c * rows, c * rows + rows).sort((a, b) => ps[a].y - ps[b].y), r = mates.indexOf(i); ps[i].tx = L + cw * (c + .5); ps[i].ty = top + ch * (r + .5) + [-14, 12, -6][c] * (r % 2 ? -.6 : 1); });
    ps.forEach(a => { a.x = a.tx; a.y = a.ty; a.w = w; });
  }
  found.forEach((t, i) => { t.pop = ps[i]; });
}
function fan(j) { // your photos held up like prints, while everybody else falls back
  const cx = wide ? W * .7 : W / 2, top = wide ? H * .14 : 176, bot = geo.whoTop - 6, w = Math.min(wide ? 190 : W * .3, (bot - top) / 2.66), c = j % 3, row = j / 3 | 0;
  return { x: cx + (c - 1) * w * 1.09, y: (wide ? (top + bot) / 2 : top + w * 1.33 + 12) + (row - .5) * w * 1.33 + (c === 1 ? -9 : 7), w, r: [-.06, .02, .05, .045, -.035, -.05][j] };
}
function windows(p) { return { a: ease(clamp((p - .05) / .28)), b: clamp((p - .46) / .36), t1: 1 - clamp((p - .02) / .11), ca: clamp((p - .15) / .1) * (1 - clamp((p - .44) / .07)), cb: clamp((p - .5) / .09) }; }

function choose(id, first) {
  me = id; found.forEach(t => { t.on = false; }); 
  const list = mine(id); found = tiles.filter(t => list.includes(t.pic)); 
  found.sort((a, b) => list.indexOf(a.pic) - list.indexOf(b.pic));
  const inp = $('faces').querySelectorAll('input')[id]; if (inp) inp.checked = true;
  $('count').textContent = moving && !first ? 'Looking…' : ''; lit = false;
  place(); toys();
  if (!moving) { tiles.forEach(t => { t.on = t.e = t.ring = 0; }); found.forEach((t, i) => { t.on = true; t.e = t.ring = 1; t.j = i; }); say(); draw(); return; }
  sweepAt = now + (first ? .25 : .38); wake();
}
const say = () => { lit = true; $('count').textContent = found.length + ' photos of you'; };

function beam(t) { // a stage light swinging over the crowd
  const k = clamp(t / 1.25), ang = mix(-1.05, 1.05, ease(k)), ox = W / 2, oy = -H * .22, half = wide ? .13 : .16, len = H * 1.7;
  const g = B.createRadialGradient(ox, oy, H * .2, ox, oy, len), a = Math.min(1, Math.min(k, 1 - k) * 9);
  g.addColorStop(0, `rgba(214,255,232,${.13 * a})`); g.addColorStop(1, 'rgba(120,255,190,0)');
  B.globalCompositeOperation = 'lighter'; B.fillStyle = g;
  for (let i = 1; i < 6; i++) { const f = half * i / 5, L = len * 1.4; B.beginPath(); B.moveTo(ox, oy); B.lineTo(ox + Math.sin(ang - f) * L, oy + Math.cos(ang - f) * L); B.lineTo(ox + Math.sin(ang + f) * L, oy + Math.cos(ang + f) * L); B.fill(); }
  B.globalCompositeOperation = 'source-over';
}
function draw() {
  const p = moving ? prog : 0, v = windows(p), amp = moving ? clamp(1 - (now - lively - 4) / 1.2) : 0, cam = v.a * 1.35;
  const sw = now - sweepAt, sweeping = moving && sw > 0 && sw < 1.25;
  B.setTransform(dpr, 0, 0, dpr, 0, 0); B.clearRect(0, 0, W, H); F.setTransform(dpr, 0, 0, dpr, 0, 0); F.clearRect(0, 0, W, H);
  let bm = null; if (sweeping) { const k = ease(clamp(sw / 1.25)); bm = { ang: mix(-1.05, 1.05, k), ox: W / 2, oy: -H * .22, half: wide ? .13 : .16 }; }
  const base = mix(mix(lit || sweeping ? .58 : .85, .26, v.a), .1, ease(v.b)), sink = ease(v.b) * H * .22;
  for (const t of tiles) {
    if (!pics[t.pic]) continue;
    const q = spot(t, cam, amp); if (!q) continue;
    q.y += sink; t.q = q;
    if (bm) { const a = Math.atan2(q.x - bm.ox, q.y - bm.oy); if (t.want !== sweepAt && a < bm.ang) { t.want = sweepAt; const j = found.indexOf(t); if (j >= 0) { t.on = true; t.j = j; } } t.glow = Math.max(t.glow || 0, 1 - Math.abs(a - bm.ang) / (bm.half * 1.25)); }
    if (q.x + q.w < 0 || q.x - q.w > W || q.y - q.w * .7 > H) continue;
    let al = Math.min(1, (t.z - cam - .3) * 5); const behind = hid(q) ? v.t1 : 0; if (al < .02 || t.e > .98) continue;
    const w = q.w, h = w * 1.25, br = clamp(base * mix(1, .5, clamp((t.z - cam - 1) / 2.7)) + (t.glow || 0) * .6) * (1 - behind * .8);
    B.save(); B.globalAlpha = al * (1 - t.e); B.translate(q.x, q.y); B.rotate(q.r); B.drawImage(pics[t.pic].cv, -w / 2, -h / 2, w, h); B.fillStyle = `rgba(10,10,10,${1 - br})`; B.fillRect(-w / 2 - .5, -h / 2 - .5, w + 1, h + 1); B.restore();
  }
  if (sweeping) beam(sw);
  const py = moving ? (1 - out(clamp((p - .42) / .2))) * H * 1.05 : 0;
  for (const t of tiles.filter(t => t.e > 0 && t.q && pics[t.pic]).sort((a, b) => a.j - b.j)) {
    const q = t.q, pop = t.pop || q, f = fan(t.j), s = geo.slots[t.j], ea = t.on ? back(t.e) : ease(t.e);
    const b = ease(clamp(v.b * 1.7 - t.j * .12)), a = v.a;
    let x = mix(pop.x, f.x, a), y = mix(pop.y, f.y, a), w = mix(pop.w, f.w, a), r = mix(q.r * .8, f.r, a);
    if (amp) y -= Math.abs(Math.sin(now * 3.1 + t.ph)) * 5 * amp * (1 - b);
    x = mix(x, s.x, b); y = mix(y, s.y + py, b) - Math.sin(b * Math.PI) * 46; w = mix(w, s.w, b); r = mix(r, 0, b) + Math.sin(b * Math.PI) * .22 * (t.j % 2 ? 1 : -1);
    x = mix(q.x, x, ea); y = mix(q.y, y, ea); w = Math.max(2, mix(q.w, w, ea)); r = mix(q.r, r, ea);
    const im = pics[t.pic], hr = mix(1.25, 1, b), h = w * hr, sh = PW * hr;
    F.save(); F.globalAlpha = clamp(t.e * 3) * (s.tuck ? 1 - clamp((b - .82) / .18) : 1); F.translate(x, y); F.rotate(r);
    if (b < .9) { F.fillStyle = 'rgba(0,0,0,.4)'; F.fillRect(-w / 2 + 3, -h / 2 + 6, w, h); }
    F.drawImage(im.cv, 0, (PH - sh) * .3, PW, sh, -w / 2, -h / 2, w, h);
    const rg = t.ring; if (rg > 0 && b < 1) { F.globalAlpha *= 1 - b; F.translate(-w / 2, -h / 2); F.scale(w / PW, w / PW); F.translate(0, -(PH - sh) * .3); const hd = im.heads[me]; if (hd) ring(F, hd, rg, Math.max(8, 3 * PW / w)); }
    F.restore();
  }
  if (!moving) { hero.style.opacity = phone.style.transform = capA.style.opacity = capB.style.opacity = capA.style.transform = capB.style.transform = hero.style.transform = hero.style.visibility = ''; return; }
  hero.style.opacity = v.t1; hero.style.transform = `translateY(${(1 - v.t1) * -40}px)`; hero.style.visibility = v.t1 < .02 ? 'hidden' : '';
  capA.style.opacity = v.ca; capB.style.opacity = v.cb; capB.style.transform = `translateY(${(1 - out(v.cb)) * 24}px)`; capA.style.transform = `translateY(${(1 - out(clamp((p - .15) / .1))) * 24}px)`;
  phone.style.transform = `translateY(${py}px)`;
}
function target() { const r = scene.getBoundingClientRect(); return clamp(-r.top / Math.max(1, r.height - H)); }
function frame(ms) {
  raf = 0; const dt = Math.min(.05, (ms - last) / 1000 || .016); last = ms; now += dt;
  for (let n = 0; drawn < defs.length && n < 5; n++) pic(drawn++);
  const goal = target(); prog += (goal - prog) * (1 - Math.exp(-dt * 14)); if (Math.abs(goal - prog) < .0004) prog = goal;
  px += (tx - px) * (1 - Math.exp(-dt * 5));
  let busy = drawn < defs.length || prog !== goal || Math.abs(tx - px) > .004 || now - lively < 5.3 || now < sweepAt + 1.3;
  for (const t of tiles) {
    if (t.glow) { t.glow -= dt * 3.2; t.glow > 0 ? busy = true : t.glow = 0; }
    if (t.on ? t.e < 1 : t.e > 0) { t.e = clamp(t.e + (t.on ? dt * 1.9 : -dt * 3.2)); busy = true; }
    if (t.on) { if (t.e > .55 && t.ring < 1) { t.ring = clamp(t.ring + dt * 2.1); busy = true; } } else if (t.ring) t.ring = Math.max(0, t.ring - dt * 5);
  }
  if (!lit && sweepAt > 0 && now > sweepAt + 1.25) { found.forEach((t, j) => { if (!t.on) { t.on = true; t.j = j; t.q = t.q || t.pop; } }); say(); busy = true; }
  draw();
  if (busy && visible && !document.hidden) raf = requestAnimationFrame(frame);
}
function stir() { if (raf || !moving || !visible || document.hidden) return; last = performance.now(); raf = requestAnimationFrame(frame); }
function wake() { lively = now; stir(); }

/* ---------- Things to touch ---------- */
const COLOURS = [['#ff5a36', '#170502', '#170502', '#ffffff', 'Orange and black'], ['#1c1470', '#ffffff', '#ffd426', '#141005', 'Night blue and yellow'], ['#f3e9d8', '#4a0d2b', '#4a0d2b', '#fff6e6', 'Cream and plum']];
function avatar(cv, s, back) { paint(cv, 144, 144, (c, w) => { c.fillStyle = back; c.fillRect(0, 0, w, w); person(c, s, w / 2, w * .83, w * .235, 'down', { mouth: 'big' }); }); }
function toys() {
  const s = CAST[me];
  // The four in the message
  const list = mine(me), col = $('collage'); while (col.children.length < 4) col.append(document.createElement('canvas'));
  [...col.children].forEach((cv, i) => paint(cv, 220, 220, c => c.drawImage(pic(list[i]).cv, 0, (PH - PW) * .3, PW, PW, 0, 0, 220, 220)));
  album(); selfie(0);
  paint($('posterpic'), 600, 400, (c, w, h) => { const P = photo({ seed: 41, light: 4, confetti: 1, who: [{ s: CAST[3], x: .22, y: .72, u: .085, pose: 'up', tilt: .1, mouth: 'big' }, { s: CAST[4], x: .8, y: .74, u: .085, pose: 'one', mouth: 'big', eyes: 'shut' }, { s: CAST[2], x: .5, y: .8, u: .095, pose: 'heart', mouth: 'big' }] }, w, h); c.drawImage(P.cv, 0, 0); });
  function album() {
    const box = $('album'), odd = (me * 3 + 1) % 4; box.textContent = '';
    const poses = ['peace', 'up', 'one', 'cheers'];
    for (let i = 0; i < 4; i++) {
      const no = i === odd, el = document.createElement('div'), cv = document.createElement('canvas'), sayEl = document.createElement('div'), bt = document.createElement('button');
      el.className = 'pic' + (no ? ' right' : ''); sayEl.className = 'say'; bt.className = 'line'; bt.type = 'button'; bt.textContent = 'Not me'; bt.setAttribute('aria-label', `Not me, photo ${i + 1}`);
      cv.setAttribute('role', 'img'); cv.setAttribute('aria-label', no ? 'A drawing of somebody who looks a bit like you, in other colours' : `A drawing of you at a party: ${s.name.toLowerCase()}`); sayEl.setAttribute('aria-live', 'polite');
      paint(cv, PW, PH, c => c.drawImage(photo({ seed: 200 + i * 7 + me, light: i + me + 2, confetti: i === 1, who: [{ s: no ? LIKE[me] : s, x: i === 3 ? .45 : .5, y: poses[i] === 'up' ? .66 : .62, u: poses[i] === 'up' ? .15 : .175, pose: poses[i], tilt: [-.14, .1, -.08, .16][i], eyes: ['open', 'shut', 'open', 'shades'][i], mouth: i % 2 ? 'big' : 'smile' }] }).cv, 0, 0));
      bt.onclick = () => { const g = el.classList.toggle('gone'); bt.textContent = g ? 'Put it back' : 'Not me'; bt.setAttribute('aria-label', `${bt.textContent}, photo ${i + 1}`); sayEl.textContent = g ? (no ? 'Gone. That was the lookalike.' : 'That one was you.') : ''; };
      el.append(cv, sayEl, bt); box.append(el);
    }
  }
}
let selfiePic = null, gone = false, cut = 0;
function selfie(t) { // t: 0 whole, 1 shredded away
  const s = CAST[me]; if (!t) { gone = false; cut++; $('shred').textContent = 'Take me out'; $('shredsay').textContent = 'This one is a drawing. Try it.'; }
  if (!t || !selfiePic) { selfiePic = photo({ seed: 300 + me, light: me + 1, who: [{ s, x: .47, y: .84, u: .29, pose: 'selfie', tilt: -.1, mouth: 'big' }] }, 560, 700).cv; }
  paint($('selfie'), 560, 700, (c, w, h) => {
    if (t) { c.setLineDash([14, 12]); c.strokeStyle = '#59615c'; c.lineWidth = 4; c.strokeRect(2, 2, w - 4, h - 4); }
    const n = t ? 11 : 1; for (let i = 0; i < n; i++) { const k = clamp(t * 1.5 - (i * 5 % n) / n * .5), sw = w / n; c.save(); c.globalAlpha = 1 - clamp((k - .7) / .3); c.translate(i * sw + sw / 2, h / 2 + k * k * h * 1.05); c.rotate((i % 2 ? 1 : -1) * k * .28); c.drawImage(selfiePic, i * sw, 0, sw, h, -sw / 2, -h / 2, sw, h); c.restore(); }
  });
}
$('shred').onclick = () => {
  if (gone) { selfie(0); return; }
  gone = true; const id = ++cut; $('shred').textContent = 'Put the drawing back'; $('shredsay').textContent = 'On your own page the button says “Take me out and delete my selfie”.';
  if (!moving) return selfie(1);
  const t0 = performance.now(); (function go(ms) { if (id !== cut) return; const t = clamp((ms - t0) / 950, .001); selfie(t); if (t < 1) requestAnimationFrame(go); })(t0 + 1);
};
CAST.forEach((s, i) => { const l = document.createElement('label'), r = document.createElement('input'), cv = document.createElement('canvas'); r.type = 'radio'; r.name = 'who'; r.setAttribute('aria-label', s.name); r.onchange = () => choose(i); avatar(cv, s, ['#26324d', '#3a2350', '#1d3b40', '#30303c', '#472a22'][i]); l.append(r, cv); $('faces').append(l); });
COLOURS.forEach((k, i) => { const b = document.createElement('button'); b.type = 'button'; b.setAttribute('aria-label', k[4]); b.setAttribute('aria-pressed', i === 0); b.style.setProperty('--a', k[0]); b.style.setProperty('--b', k[2]); b.onclick = () => { const e = $('organisers').style; ['--field', '--ink', '--btn', '--btnink'].forEach((n, j) => e.setProperty(n, k[j])); [...$('swatches').children].forEach(x => x.setAttribute('aria-pressed', x === b)); }; $('swatches').append(b); });
for (const id of ['who', 'toyhint', 'album', 'print', 'swatches']) $(id).hidden = false;

$('first').addEventListener('click', e => { // tap somebody in the crowd to be them
  if (e.target.closest('a,fieldset')) return;
  const r = $('first').getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
  const hit = tiles.filter(t => t.q && Math.abs(x - t.q.x) < t.q.w / 2 && Math.abs(y - t.q.y) < t.q.w * .62).pop();
  if (!hit) return;
  const im = pics[hit.pic], u = (x - hit.q.x) / hit.q.w * PW + PW / 2, w = (y - hit.q.y) / hit.q.w * PW + PH / 2;
  const near = Object.entries(im ? im.heads : {}).sort((a, b) => Math.hypot(a[1].x - u, a[1].y - w) - Math.hypot(b[1].x - u, b[1].y - w))[0];
  if (near && +near[0] !== me) choose(+near[0]); else { hit.glow = 1; wake(); }
});
stage.addEventListener('pointermove', e => { if (e.pointerType === 'mouse' && moving) { tx = .5 - e.clientX / W; stir(); } });
addEventListener('scroll', stir, { passive: true });
document.addEventListener('visibilitychange', stir);
new IntersectionObserver(es => { visible = es[0].isIntersecting; stir(); }).observe(scene);

let lastW = 0, lastH = 0;
function relayout() { const f = $('first'); if (f.clientWidth === lastW && f.clientHeight === lastH && moving === !calm.matches) return; measure(); lastW = W; lastH = H; const was = me; found = []; choose(was, true); }
if (calm.matches) { while (drawn < defs.length) pic(drawn++); }
relayout();
addEventListener('resize', relayout);
calm.addEventListener('change', () => { while (drawn < defs.length) pic(drawn++); relayout(); });
document.fonts && document.fonts.ready.then(() => { lastW = 0; relayout(); });
})();

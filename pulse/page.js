// One line runs through the page. Each section draws its own stretch of it on a canvas,
// and the ends meet in the page margins (the .turn elements carry it across).
(() => {
'use strict';
const STILL = document.documentElement.classList.contains('still');
const GREEN = '#5cc853', GROUND = '#0a0a0a', AHEAD = '#465049';
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v;
const smooth = v => { v = clamp(v); return v * v * (3 - 2 * v); };
const margin = W => Math.max(7.5, (W - 1180) / 2 + 8.5);

function fit(canvas) {
  const W = canvas.clientWidth, H = canvas.clientHeight, d = Math.min(2, devicePixelRatio || 1);
  if (canvas.width !== Math.round(W * d) || canvas.height !== Math.round(H * d)) { canvas.width = Math.round(W * d); canvas.height = Math.round(H * d); }
  const c = canvas.getContext('2d');
  c.setTransform(d, 0, 0, d, 0, 0); c.lineCap = c.lineJoin = 'round';
  return { c, W, H };
}
// Points spaced evenly along an SVG path.
function sample(d, step) {
  const p = document.createElementNS('http://www.w3.org/2000/svg', 'path'); p.setAttribute('d', d);
  const L = p.getTotalLength(), n = Math.max(2, Math.round(L / step)), out = [];
  for (let i = 0; i <= n; i++) { const q = p.getPointAtLength(L * i / n); out.push([q.x, q.y]); }
  return out;
}
// The wave from the Pulse Labs logo, in a box w wide, standing on baseline y.
const wave = (x, y, w, h) => {
  const a = w / 218.8, X = v => (x + v * a).toFixed(2), Y = v => (y + v * h / 68.9).toFixed(2);
  return `C${X(19.9)} ${Y(0)} ${X(32)} ${Y(-68.9)} ${X(59.7)} ${Y(-68.9)} C${X(85.3)} ${Y(-68.9)} ${X(98.1)} ${Y(-35.3)} ${X(109.4)} ${Y(0)} ` +
    `C${X(120.7)} ${Y(35.3)} ${X(133.5)} ${Y(68.9)} ${X(159.1)} ${Y(68.9)} C${X(186.8)} ${Y(68.9)} ${X(198.9)} ${Y(0)} ${X(218.8)} ${Y(0)}`;
};
function stroke(c, pts, from, to, color, width) {
  if (to - from < 1) return;
  c.beginPath(); c.moveTo(pts[from][0], pts[from][1]);
  for (let i = from + 1; i <= to; i++) c.lineTo(pts[i][0], pts[i][1]);
  c.strokeStyle = color; c.lineWidth = width; c.stroke();
}

/* ---------- First screen: loose scraps become one wave ---------- */
const hero = (() => {
  const el = $('#hero'), cv = $('canvas', el), field = $('.field', el), btn = $('.toggle', el), items = $$('.scraps li', el);
  let g, pts, frag, tail, box, spots, loose, u, v, k = STILL ? 1 : 0, want = k, age = 0, touched = false, finger = null;
  const rnd = i => { const s = Math.sin(i * 91.7 + 4.1) * 43758.5; return s - Math.floor(s); };
  function layout() {
    g = fit(cv);
    const { W, H } = g, m = margin(W), top = field.offsetTop, fh = field.offsetHeight - 56, xr = W - m;
    const w = Math.min(W * .84, 980), h = Math.min(fh * .4, w * .3), x = (W - w) / 2, y = top + fh * .52;
    box = { x, y, w, h, top, fh };
    pts = sample(`M-6 ${y}H${x}${wave(x, y, w, h)}H${STILL ? W + 6 : xr - 30 > x + w ? xr - 30 : x + w}`, 5);
    const ex = pts[pts.length - 1][0];
    tail = STILL ? [] : sample(`M${ex} ${y}Q${xr} ${y} ${xr} ${y + 34}V${H + 4}`, 6);
    const n = 13, per = pts.length / n; frag = [];
    for (let i = 0; i < n; i++) {
      const a = Math.floor(i * per), b = Math.floor((i + 1) * per), mid = pts[(a + b) >> 1];
      frag.push({ a, b, mx: mid[0], my: mid[1], tx: W * (.04 + .92 * rnd(i + 3)), ty: top + fh * (.06 + .94 * rnd(i + 40)), r: (rnd(i + 80) - .5) * 5 });
    }
    u = new Float32Array(pts.length); v = new Float32Array(pts.length);
    spots = [[x + w * .06, y + 26], [x + w * .275, y - h * .42], [x + w * .6, y - h * .55], [x + w * .727, y + h * .44], [x + w * .93, y - 24]];
    loose = [[.3, .14, -5], [.74, .3, 6], [.36, .5, 3], [.7, .7, -4], [.27, .86, 5]].map(q => [W * q[0], top + fh * q[1], q[2]]);
    if (W < 760) loose = loose.map(q => [clamp(q[0], 104, W - 108), q[1], q[2]]);
  }
  function link(on) {
    want = on ? 1 : 0; btn.textContent = on ? 'Scatter it' : 'Connect it'; el.classList.toggle('linked', on);
    if (STILL && g) { k = want; tick(0, 0); }
  }
  function tick(t, dt) {
    const { c, W, H } = g; c.clearRect(0, 0, W, H);
    if (!STILL) {
      age += dt; if (!touched && !want && age > 2.3) { touched = true; link(true); }
      k += clamp(want - k, -dt * 1.5, dt * 1.25);
    }
    // a light string: pull it, let go, it settles
    for (let s = 0; s < 3; s++) for (let i = 1; i < u.length - 1; i++) v[i] = (v[i] + (u[i - 1] + u[i + 1] - 2 * u[i]) * .32 - u[i] * .006) * .985;
    for (let i = 1; i < u.length - 1; i++) u[i] = clamp(u[i] + v[i], -90, 90);
    if (finger && k > .95) for (let i = 1; i < pts.length - 1; i++) {
      const dx = pts[i][0] - finger.x, near = Math.exp(-dx * dx / 900), pull = finger.y - pts[i][1];
      if (near > .05 && Math.abs(pull) < 110) { u[i] += (clamp(pull, -60, 60) * near - u[i]) * .4 * near; v[i] *= .7; }
    }
    const full = smooth((k - .8) / .2);
    const P = [];
    for (const f of frag) {
      const e = smooth(clamp(k * 1.35 - .35 * f.mx / W)), z = 1 - e;
      const jx = Math.sin(t * 13 + f.a) * 5, jy = Math.sin(t * 17 + f.b * 2) * 6, r = f.r * z + Math.sin(t * 9 + f.a) * .12 * z, cs = Math.cos(r), sn = Math.sin(r);
      const seg = [];
      for (let i = f.a; i <= Math.min(f.b, pts.length - 1); i++) {
        const jag = z * (((i * 7) % 5) - 2) * 4 * Math.sin(t * 11 + i), lx = (pts[i][0] - f.mx) * (1 + (W < 760 ? .5 : -.35) * z), ly = pts[i][1] + u[i] - f.my + jag;
        seg.push([f.mx * e + (f.tx + jx) * z + lx * cs - ly * sn, f.my * e + (f.ty + jy) * z + lx * sn + ly * cs]);
      }
      P.push(seg);
    }
    if (full > 0) {
      c.beginPath(); let first = true;
      for (const s of P) for (const q of s) { if (q[0] < box.x || q[0] > box.x + box.w) continue; first ? c.moveTo(box.x, box.y) : 0; first = false; c.lineTo(q[0], q[1]); }
      c.lineTo(box.x + box.w, box.y); c.closePath(); c.globalAlpha = full; c.fillStyle = GREEN; c.fill(); c.globalAlpha = 1;
    }
    for (const s of P) stroke(c, s, 0, s.length - 1, k > .6 ? GREEN : '#a9bfae', 3);
    if (tail.length) stroke(c, tail, 0, Math.floor((tail.length - 1) * full), GREEN, 3);
    items.forEach((li, i) => {
      const e = smooth(clamp(k * 1.3 - i * .06)), z = 1 - e, L = loose[i], S = spots[i];
      const x = L[0] * z + S[0] * e + Math.sin(t * 7 + i * 2) * 3 * z, y = L[1] * z + S[1] * e + Math.sin(t * 8 + i) * 3 * z - box.top;
      li.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) rotate(${(L[2] * z + Math.sin(t * 6 + i) * 1.5 * z).toFixed(2)}deg)`;
    });
  }
  btn.hidden = false; btn.onclick = () => { touched = true; link(!want); }; link(!!want);
  if (!STILL) {
    const at = e => { const r = cv.getBoundingClientRect(); finger = { x: e.clientX - r.left, y: e.clientY - r.top }; };
    field.addEventListener('pointerdown', e => { if (e.target === btn) return; if (!want) { touched = true; link(true); } at(e); });
    field.addEventListener('pointermove', at);
    for (const n of ['pointerup', 'pointerleave', 'pointercancel']) field.addEventListener(n, () => { finger = null; });
  }
  return { el, layout, tick };
})();

/* ---------- The ride: the line draws each thing the job becomes ---------- */
const ride = (() => {
  const el = $('#ride'), stage = $('.stage', el), cv = $(':scope>canvas', stage), pick = $('.pick', el), form = $('form', el), own = $('.own', el), text = $('input', own);
  const lis = $$('.steps>li', el), things = lis.map(l => $('.thing', l)), rider = $('.rider', el), icon = $('path', rider), count = $('.count', el);
  const JOBS = {
    geyser: { ask: 'The geyser is leaking. Can someone come today?', owner: 'Plumber on duty', due: 'Due today, 16:00', a: 'Quoted', b: 'On site', c: 'Fixed', item: 'geyser valves', l1: 'Labour', r1: 'R1 450', l2: 'Valve', r2: 'R680', sum: 'R2 130', icon: 'M12 3s6.5 6.8 6.5 11.3a6.5 6.5 0 0 1-13 0C5.500 9.800 12 3 12 3z' },
    sign: { ask: 'We need a sign for the new shop by Friday.', owner: 'Sign maker', due: 'Due Friday, 12:00', a: 'Agreed', b: 'Printed', c: 'Put up', item: 'sign boards', l1: 'Printing', r1: 'R2 400', l2: 'Board', r2: 'R850', sum: 'R3 250', icon: 'M4 4h16v10H4zM12 14v7M8 9h8' },
    lodge: { ask: 'Twelve guests on Friday. Please get the rooms ready.', owner: 'Housekeeping', due: 'Due Thursday, 14:00', a: 'Agreed', b: 'Cleaned', c: 'Ready', item: 'linen packs', l1: 'Rooms', r1: 'R4 800', l2: 'Linen', r2: 'R950', sum: 'R5 750', icon: 'M3 19V6M3 15h18v4M21 15v-2a3 3 0 0 0-3-3h-7v5M7 11.500v.010' },
    own: { ask: 'Fix the gate motor', owner: 'One of your team', due: 'Due Friday, 12:00', a: 'Agreed', b: 'Started', c: 'Done', item: 'parts', l1: 'Labour', r1: 'R1 200', l2: 'Part', r2: 'R400', sum: 'R1 600', icon: 'M4 20l1-4.500L16.500 4l3.500 3.500L8.500 19z' }
  };
  const SHAPES = [
    'M0 0H42V-172Q42 -200 70 -200H248Q276 -200 276 -172V-62Q276 -34 248 -34H88L60 0H300',
    'M0 0H46V-26Q46 -96 116 -104C132 -106 134 -116 126 -124C96 -150 108 -212 150 -212C192 -212 204 -150 174 -124C166 -116 168 -106 184 -104Q254 -96 254 -26V0H300',
    'M0 0H24V-60H108V-120H192V-180H276V0H300',
    'M0 0H22V-76H80V0H88V-76H146V0H154V-76H212V0H220V-76H278V0H300',
    'M0 0H48V-216H206V-168H252L206 -216L252 -168V0H300',
    'M0 0H54L112 58L258 -196V0H300'
  ].map(d => sample(d, 4));
  let g, U, sp, base, X, beats, P = 0, T = 0, play = null, hold = 0, lastTop = 0, ring = null, thump = 0, fall = 170, on = -1, drawn = -1, flood = 0, drop = 1, sink = 0;

  function fill(name) {
    const j = JOBS[name]; for (const n of $$('[data-f]', el)) n.textContent = j[n.dataset.f];
    icon.setAttribute('d', j.icon);
  }
  // Points of beat i in world space, with its flat stretch either side.
  function build() {
    const { W, H } = g, m = margin(W);
    beats = SHAPES.map((s, i) => {
      const x0 = X(i) - 150 * U, shape = s.map(q => [x0 + q[0] * U, base + q[1] * U]);
      const right = x0 + 300 * U, half = X(i) + sp / 2, xl = X(0) - W / 2 + m, xr = X(5) + W / 2 - m;
      const lead = i ? sample(`M${X(i) - sp / 2} ${base}H${x0}`, 8) : sample(`M${xl} -8V${base - 34}Q${xl} ${base} ${Math.min(xl + 34, x0)} ${base}H${x0}`, 8);
      const out = i < 5 ? sample(`M${right} ${base}H${half}`, 8) : sample(`M${right} ${base}H${Math.max(right, xr - 34)}Q${xr} ${base} ${xr} ${base + 34}V${H + 8}`, 8);
      return { pts: [...lead, ...shape, ...out], a: lead.length, b: lead.length + shape.length - 1 };
    });
  }
  function layout() {
    if (STILL) return still();
    g = fit(cv); const { W } = g, sr = stage.getBoundingClientRect();
    const y0 = pick.getBoundingClientRect().bottom - sr.top + 24, y1 = $('.say', el).getBoundingClientRect().top - sr.top - 10, room = Math.max(160, y1 - y0);
    U = Math.min(Math.min(W * .86, 470) / 300, room / 280);
    base = y0 + (room - 280 * U) / 2 + 216 * U;
    sp = W < 760 ? W : Math.max(300 * U * 1.45, 560); X = i => i * sp;
    fall = base - y0 + 24;
    build();
  }
  // Reduced motion: every step finished, one under the other.
  function still() {
    lis.forEach((li, i) => {
      let b = $('.box', li); if (!b) { b = document.createElement('div'); b.className = 'box'; b.append(document.createElement('canvas'), things[i]); li.prepend(b); }
      const f = fit($('canvas', b)), { c, W } = f, s = Math.min(W * .86 / 300, 1.05), x0 = W < 760 ? (W - 300 * s) / 2 : (W - Math.min(W, 1180)) / 2 + 32, y = 232;
      c.clearRect(0, 0, W, 400);
      const pts = SHAPES[i].map(q => [x0 + q[0] * s, y + (i === 3 && q[0] > 219 && q[0] < 279 ? 0 : q[1]) * s]);
      stroke(c, [[-6, y], ...pts, [W + 6, y]], 0, pts.length + 1, GREEN, 3);
      if (i === 5) stroke(c, pts, 14, 107, GREEN, 13 * s);
      things[i].style.transform = `translate(${x0}px,${y - 220 * s}px) scale(${s})`;
    });
  }
  const bump = (x, a = 1) => { ring = { x, t: 0, a }; thump = 1; };
  const ripple = x => { if (!ring) return 0; const d = Math.abs(x - ring.x); return d > ring.t * 1100 ? 0 : 15 * ring.a * Math.exp(-ring.t * 2.8 - d / 300) * Math.sin(d * .05 - ring.t * 16); };

  function start() { play = 0; hold = 0; P = 0; T = 0; drop = 0; drawn = -1; ring = null; flood = 0; sink = 0; }
  function tick(t, dt) {
    const { c, W, H } = g, r = el.getBoundingClientRect(), vh = stage.offsetHeight;
    // Scrolling moves the job along. A tapped job runs by itself, and scrolling back takes over again.
    const byScroll = clamp((vh * .2 - r.top) / (r.height - vh + vh * .2) * 1.06);
    if (r.top > lastTop + 1.5 && play === null) hold = 0;
    if (r.top > lastTop + 6 && play !== null && play > .02) { play = null; hold = 0; }
    lastTop = r.top;
    if (drop < 1) { drop = Math.min(1, drop + dt * 2.6); if (drop === 1) bump(X(0) - 150 * U, 1.2); }
    else if (play !== null) { play += dt / 10.5; if (play >= 1) { play = null; hold = 1; } }
    T = play !== null ? play : Math.max(byScroll, hold);
    P += (T - P) * (1 - Math.exp(-dt * 11)); if (Math.abs(T - P) < .0004) P = T;

    const f = P * 6, i = Math.min(5, Math.floor(f)), q = f - i, B = beats[i], n = B.pts.length - 1;
    let s = q < .08 ? B.a * q / .08 : q < .6 ? B.a + (B.b - B.a) * (q - .08) / .52 : q < .72 ? B.b : B.b + (n - B.b) * (q - .72) / .28;
    if (!i && q < .08) s = B.a;
    s = Math.min(n, s);
    const cam = X(i) + (i < 5 ? smooth((q - .7) / .3) * sp : 0), ox = W / 2 - cam;
    const done = q >= .6 ? i : i - 1;
    if (done > drawn) bump(X(done), done === 5 ? 2 : 1); drawn = done;
    if (ring && (ring.t += dt) > 1.6) ring = null;
    thump = Math.max(0, thump - dt * 2.4);
    const paid = done === 5; flood = clamp(flood + (paid ? dt * 2 : -dt * 3)); stage.classList.toggle('paid', flood > .32);
    sink += ((done >= 3 ? 1 : 0) - sink) * (1 - Math.exp(-dt * 7));
    count.textContent = sink > .5 ? '3' : '4';

    c.clearRect(0, 0, W, H);
    if (flood > 0) { const e = 1 - Math.pow(1 - flood, 3), cx = X(5) + 108 * U + ox, cy = base - 196 * U; c.fillStyle = GREEN; c.beginPath(); c.arc(cx, cy, e * Math.hypot(W, H) * 1.05, 0, 7); c.fill(); }
    const ink = flood > .32 ? '#000' : GREEN;
    if (done < 5) {
      c.beginPath(); const from = X(i) - 150 * U + ox; let x = i ? Math.max(-10, X(i) - sp / 2 + ox) : from; c.moveTo(x, base + ripple(x - ox));
      for (; x < W + 10; x += 6) c.lineTo(x, base + ripple(x - ox)); c.strokeStyle = AHEAD; c.lineWidth = 3; c.stroke();
    }
    let hx = 0, hy = 0;
    for (let b = 0; b <= i; b++) {
      if (X(b) + sp + ox < -40 && b < 5) continue;
      const pts = beats[b].pts, end = b < i ? pts.length - 1 : s, whole = Math.floor(end);
      const at = k => { const p = pts[k]; let y = p[1]; if (b === 3 && p[0] > X(3) + 69 * U && p[0] < X(3) + 129 * U) y = base + (y - base) * (1 - sink); return [p[0] + ox, y + ripple(p[0])]; };
      const out = []; for (let k = 0; k <= whole; k++) out.push(at(k));
      if (whole < end && whole + 1 < pts.length) { const z = at(whole + 1), o = out[out.length - 1], w = end - whole; out.push([o[0] + (z[0] - o[0]) * w, o[1] + (z[1] - o[1]) * w]); }
      stroke(c, out, 0, out.length - 1, ink, 3 + (b === i ? thump * 4 : 0));
      if (b === 5) { const S = beats[5], lo = S.a + Math.round(54 / 4), hi = S.a + Math.round((54 + 82 + 293) / 4); stroke(c, out, lo, Math.min(hi, out.length - 1), ink, 13 * U); }
      if (b === i) [hx, hy] = out[out.length - 1];
    }
    if (drop < 1) hy -= (1 - drop * drop) * fall;
    const vis = paid ? clamp(1 - (q - .6) * 10) : 1;
    rider.style.transform = `translate(${hx.toFixed(1)}px,${hy.toFixed(1)}px) scale(${(.0001 + vis * (1 + thump * .25)).toFixed(3)})`;
    things.forEach((th, j) => {
      const o = j < i ? 1 : j > i ? 0 : clamp((q - (j === 3 ? .2 : .34)) / .2);
      th.style.opacity = o; if (o) th.style.transform = `translate(${(X(j) - 150 * U + ox).toFixed(1)}px,${(base - 220 * U + ripple(X(j)) * .6).toFixed(1)}px) scale(${U.toFixed(4)})`;
    });
    const now = i < 5 && q > .86 ? i + 1 : i;
    if (now !== on) { on = now; lis.forEach((l, j) => l.classList.toggle('on', j === now)); }
  }

  form.hidden = false; rider.hidden = STILL; fill('geyser');
  const go = name => { fill(name); if (!STILL) start(); };
  $$('input[type=radio]', form).forEach(r => r.addEventListener('click', () => {
    const mine = r.value === 'own'; own.hidden = !mine; layout(); fill(r.value);
    if (mine && text.value.trim()) JOBS.own.ask = text.value.trim();
    go(r.value);
  }));
  form.addEventListener('submit', e => { e.preventDefault(); if (own.hidden) return; JOBS.own.ask = text.value.trim() || text.placeholder; text.blur(); go('own'); });
  return { el, layout, tick: STILL ? () => {} : tick };
})();

/* ---------- Rows: one line snaking through a list ---------- */
function rows(id, yOf) {
  const el = $(id), cv = $('canvas', el), tr = $$('.trace', el); let g, R, ends;
  function layout() {
    g = fit(cv); const top = el.getBoundingClientRect().top, { W, H } = g, m = margin(W), xl = m, xr = W - m, r = 26;
    R = tr.map(t => { const b = t.getBoundingClientRect(); return { y: b.top - top + b.height / 2, t }; });
    ends = { W, H, xl, xr, r };
  }
  function tick(t) {
    const { c } = g, { W, H, xl, xr, r } = ends; c.clearRect(0, 0, W, H);
    const flush = STILL && id === '#health';
    const pts = flush ? [[-6, R[0].y]] : [[xl, -4], [xl, R[0].y - r]];
    const bend = (x, y, s) => { for (let a = 0; a <= 8; a++) { const th = a / 8 * Math.PI / 2; pts.push([x + s * r * (1 - Math.cos(th)), y - r + r * Math.sin(th)]); } };
    const over = (x, y, s) => { for (let a = 0; a <= 8; a++) { const th = a / 8 * Math.PI / 2; pts.push([x - s * r * (1 - Math.sin(th)), y + r - r * Math.cos(th)]); } };
    if (!flush) bend(xl, R[0].y, 1);
    R.forEach((row, i) => {
      const right = i % 2 === 0, a = xl + r, b = xr - r;
      for (let k = 0, n = Math.round((b - a) / 3); k <= n; k++) {
        const z = k / n, x = right ? a + (b - a) * z : b - (b - a) * z, edge = row.t.dataset.health ? smooth(Math.min(z, 1 - z) * 9) : 1;
        pts.push([x, row.y + yOf(row.t.dataset, z, x, t, b - a) * edge]);
      }
      if (right) over(xr, row.y, 1); else over(xl, row.y, -1);
      if (i < R.length - 1) bend(right ? xr : xl, R[i + 1].y, right ? -1 : 1);
    });
    pts.push([xr, H + 4]);
    stroke(c, pts, 0, pts.length - 1, GREEN, 3);
    if (!STILL) { // the beat travelling down the line
      const n = pts.length + 40, h = Math.floor(t * 170 % n), a = clamp(h - 22, 0, pts.length - 1), b = clamp(h, 0, pts.length - 1);
      stroke(c, pts, a, b, '#fff', 5);
    }
  }
  return { el, layout, tick };
}
const hump = z => z <= 0 || z >= 1 ? 0 : -Math.sin(z * Math.PI * 2) * Math.sin(z * Math.PI) ** .5;
const health = rows('#health', (d, z, x, t) => {
  const bad = (100 - d.health) / 36, w = 120, f = x / w - t * (.35 + bad * .5);
  if (bad < .3) return -Math.sin(f * Math.PI * 2) * 20;
  return -Math.sin(f * 6.283) * (16 + 14 * Math.sin(f * 1.7)) * (1 - bad * .35) - bad * bad * (Math.sin(x * .31 + t * 9) * 11 + Math.sin(x * .73 - t * 13) * 9) * (.5 + .5 * Math.sin(f * 2.3));
});
const price = rows('#price', (d, z, x, t, w) => {
  const n = +d.beats, share = Math.max(1 / n, .001), one = Math.min(110, w * share * .9) / w;
  const k = Math.min(n - 1, Math.floor(z * n)), mid = (k + .5) * share;
  return hump((z - mid) / one + .5) * (n === 20 ? 26 : 34) * (STILL ? 1 : 1 + .22 * Math.sin(t * 4 - k * .7));
});

/* ---------- The end: the line comes to rest as the logo's wave ---------- */
const close = (() => {
  const el = $('#close'), cv = $('canvas', el), field = $('.field', el); let g, pts, box, k = STILL ? 1 : 0;
  function layout() {
    g = fit(cv); const { W } = g, m = margin(W), fh = field.offsetHeight, y = field.offsetTop + fh * .5, w = Math.min(W * .8, 860), h = Math.min(fh * .36, w * .3), x = (W - w) / 2;
    box = { x, y, w }; const bx = Math.min(m + 34, x);
    pts = sample(`M${m} -4V${y - 34}Q${m} ${y} ${bx} ${y}H${x}${wave(x, y, w, h)}`, 4);
  }
  function tick(t, dt) {
    const { c, W, H } = g; c.clearRect(0, 0, W, H);
    const r = field.getBoundingClientRect(); if (!STILL) k = clamp(k + (r.top < innerHeight * .72 ? dt * .75 : -dt * 2));
    const first = pts.findIndex(p => p[0] >= box.x), n = pts.length - 1, e = smooth(k), end = Math.floor(first + (n - first) * e), beat = STILL ? 1 : 1 + .05 * Math.max(0, Math.sin(t * 3)) ** 6;
    const q = pts.map(p => p[0] < box.x ? p : [p[0], box.y + (p[1] - box.y) * beat]);
    c.beginPath(); c.moveTo(box.x, box.y); for (let i = first; i <= end; i++) c.lineTo(q[i][0], q[i][1]); c.lineTo(q[end][0], box.y); c.closePath(); c.fillStyle = GREEN; c.fill();
    stroke(c, q, 0, end, GREEN, 3);
  }
  return { el, layout, tick };
})();

/* ---------- One loop, only for what is on screen ---------- */
const parts = [hero, ride, health, price, close], seen = new Set();
let last = 0, raf = 0;
const layoutAll = () => { parts.forEach(p => p.layout()); if (STILL) parts.forEach(p => p.tick(1, 0)); };
function frame(ms) {
  raf = 0; const dt = Math.min(.05, (ms - last) / 1000); last = ms;
  for (const p of seen) p.tick(ms / 1000, dt);
  wake();
}
function wake() { if (!raf && !STILL && seen.size && !document.hidden) raf = requestAnimationFrame(frame); }
layoutAll();
if (!STILL) {
  const io = new IntersectionObserver(es => { for (const e of es) { const p = parts.find(p => p.el === e.target); e.isIntersecting ? seen.add(p) : seen.delete(p); } wake(); }, { rootMargin: '80px' });
  parts.forEach(p => io.observe(p.el));
  document.addEventListener('visibilitychange', wake);
}
let w0 = innerWidth, wait;
new ResizeObserver(() => { clearTimeout(wait); wait = setTimeout(layoutAll, 60); }).observe($('main'));
addEventListener('resize', () => { if (innerWidth !== w0 || !matchMedia('(pointer:coarse)').matches) { w0 = innerWidth; layoutAll(); } });
document.fonts && document.fonts.ready.then(layoutAll);
})();

/* The photo is drawn: a stage with a sun behind the singer. World is 480 x 320. */
const TAU = Math.PI * 2, clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v, mix = (a, b, t) => a + (b - a) * t;
const smooth = (a, b, v) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };
const sheet = (w, h) => Object.assign(document.createElement('canvas'), { width: w, height: h });
const PAL = [['#ffb23e', '#ff4b33', '#ff8a5c'], ['#ff7aa8', '#c42bd0', '#7f7bff'], ['#ffe07a', '#ff7a1f', '#ffd9a0'], ['#8fe6ff', '#3b63ff', '#c08bff']];
let layers;

function people(c) {
  const limb = (col, w, ...p) => { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); c.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]); c.stroke(); };
  const blob = (col, x, y, rx, ry, r = 0) => { c.fillStyle = col; c.beginPath(); c.ellipse(x, y, rx, ry, r, 0, TAU); c.fill(); };
  const poly = (col, ...p) => { c.fillStyle = col; c.beginPath(); for (let i = 0; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]); c.fill(); };
  c.lineCap = c.lineJoin = 'round';
  // drummer, on a riser
  poly('#54465e', 318, 196, 432, 196, 440, 222, 310, 222);
  blob('#8a5a3f', 374, 126, 7, 9); blob('#241a1c', 374, 121, 8, 7); poly('#3f7f86', 361, 138, 387, 138, 391, 176, 357, 176);
  limb('#8a5a3f', 5, 361, 142, 349, 156, 344, 146); limb('#8a5a3f', 5, 387, 142, 400, 152, 408, 136);
  limb('#d9c9a8', 1.6, 344, 146, 338, 126); limb('#d9c9a8', 1.6, 408, 136, 416, 117);
  blob('#b23a35', 374, 180, 22, 21); blob('#e8d8c0', 374, 180, 17, 16.500); blob('#b23a35', 345, 170, 12, 8); blob('#b23a35', 404, 170, 12, 8);
  limb('#a9a0a8', 1.500, 330, 197, 332, 142); limb('#a9a0a8', 1.500, 420, 197, 418, 138); blob('#e3b65a', 332, 141, 18, 2.800, -.2); blob('#e3b65a', 418, 137, 18, 2.800, .22);
  // guitarist, leaning back
  limb('#3a4570', 11, 134, 172, 124, 200, 120, 228); limb('#3a4570', 11, 141, 172, 152, 198, 158, 228);
  poly('#6d8a4a', 122, 126, 146, 122, 149, 174, 126, 176); blob('#a56f4c', 128, 110, 7.500, 9.500, -.3); blob('#3a2418', 125, 106, 10, 9, -.4); limb('#3a2418', 6, 119, 108, 113, 124);
  limb('#d8b98a', 3.500, 140, 160, 192, 134); limb('#e8dcc0', 7, 189, 136, 198, 131);
  blob('#c2502c', 128, 164, 15, 11, -.45); blob('#c2502c', 142, 158, 10, 8.500, -.45); blob('#40180f', 133, 162, 4, 4);
  limb('#6d8a4a', 7, 124, 131, 112, 148, 130, 163); limb('#a56f4c', 6, 146, 128, 163, 143, 170, 145);
  // singer, one arm up
  limb('#33406c', 12, 237, 166, 226, 196, 219, 230); limb('#33406c', 12, 246, 166, 257, 196, 266, 229); limb('#171520', 8, 215, 231, 222, 231); limb('#171520', 8, 263, 230, 272, 231);
  poly('#d23f36', 224, 112, 259, 110, 262, 146, 256, 175, 229, 176, 224, 146); poly('#f1ddc0', 238, 112, 247, 112, 246, 172, 239, 172);
  limb('#d23f36', 9.500, 257, 115, 275, 98, 281, 72); limb('#9b6243', 7, 281, 72, 283, 58); limb('#9b6243', 2.600, 283, 58, 280, 48); limb('#9b6243', 2.600, 284, 58, 287, 48);
  limb('#d23f36', 9.500, 227, 117, 212, 130, 225, 112); blob('#9b6243', 229, 107, 5, 5); limb('#cfd6d6', 3.500, 228, 107, 235, 99); blob('#30363a', 236, 98, 4, 4);
  limb('#9b6243', 8, 242, 108, 243, 100); blob('#9b6243', 242, 92, 9, 11.500); blob('#2a1712', 246, 87, 13, 11, .3); limb('#2a1712', 10, 254, 88, 265, 100, 264, 116); limb('#2a1712', 7, 257, 92, 272, 104, 276, 120);
}
function makeLayers() {
  const make = (dark, paint) => { const c = sheet(960, 640), x = c.getContext('2d'); x.scale(2, 2); paint(x); x.globalCompositeOperation = 'source-atop'; x.fillStyle = `rgba(9,5,20,${dark})`; x.fillRect(0, 0, 480, 320); return c; };
  let s = 7; const rnd = () => (s = s * 16807 % 2147483647) / 2147483647;
  const back = make(.8, (c) => {
    const g = c.createLinearGradient(0, 0, 0, 230); g.addColorStop(0, '#2d2140'); g.addColorStop(1, '#7a4260'); c.fillStyle = g; c.fillRect(0, 0, 480, 320);
    c.strokeStyle = 'rgba(255,205,190,.16)'; c.lineWidth = 5; for (let x = 8; x < 480; x += 17) { c.beginPath(); c.moveTo(x, 34); c.quadraticCurveTo(x + rnd() * 8 - 4, 130, x, 226); c.stroke(); }
    c.fillStyle = '#6d5568'; c.fillRect(0, 222, 480, 98); c.fillStyle = '#43324a'; c.fillRect(0, 236, 480, 84);
    c.strokeStyle = '#8d8794'; c.lineWidth = 2; c.strokeRect(-4, 14, 488, 16); c.lineWidth = 1.300; c.beginPath(); for (let x = -8; x < 480; x += 16) { c.moveTo(x, 30); c.lineTo(x + 8, 14); c.lineTo(x + 16, 30); } c.stroke();
    for (const x of [18, 446]) { c.fillStyle = '#3c3543'; c.fillRect(x - 14, 118, 46, 106); c.fillStyle = '#5c5265'; for (let i = 0; i < 3; i++) { c.beginPath(); c.arc(x + 9, 138 + i * 33, 13, 0, TAU); c.fill(); } }
  });
  const band = make(.79, people);
  const crowd = make(.83, (c) => {
    const cloth = ['#5a7d8c', '#a5524a', '#8c7a4a', '#6b5a92', '#4f8069', '#b98a5e'], skin = ['#8a5a3f', '#b57f5c', '#6b432e', '#c99a78'], hair = ['#1f1513', '#3b2418', '#5b3a20', '#19161c'];
    c.lineCap = 'round';
    for (const [y, r, n] of [[262, 8.500, 21], [292, 13, 14]]) for (let i = 0; i < n; i++) {
      const x = (i + .5 + (rnd() - .5) * .5) * 480 / n, h = y + (rnd() - .5) * 13, a = cloth[rnd() * 6 | 0], k = skin[rnd() * 4 | 0];
      c.fillStyle = a; c.beginPath(); c.ellipse(x, h + r * 2.700, r * 1.900, r * 1.700, 0, 0, TAU); c.fill(); c.fillRect(x - r * 1.900, h + r * 2.700, r * 3.800, 60);
      if (rnd() > .5) { const d = rnd() > .5 ? 1 : -1, up = r * (2.300 + rnd() * 1.300); c.strokeStyle = k; c.lineWidth = r * .6; c.beginPath(); c.moveTo(x + d * r * 1.500, h + r * 1.700); c.lineTo(x + d * r * 1.900, h - r * .6); c.lineTo(x + d * r * (1.200 + rnd() * .9), h - up); c.stroke(); c.beginPath(); c.arc(x + d * r * 1.600, h - up, r * .1, 0, TAU); }
      c.fillStyle = k; c.fillRect(x - r * .4, h + r * .5, r * .8, r); c.fillStyle = hair[rnd() * 4 | 0]; c.beginPath(); c.ellipse(x, h, r * .88, r * 1.050, 0, 0, TAU); c.fill();
      if (rnd() > .6) { c.beginPath(); c.ellipse(x, h + r * .8, r, r * 1.250, 0, 0, TAU); c.fill(); }
    }
  });
  return { back, band, crowd };
}
/** What the camera sees at a moment t: the framing drifts from one composition to the next. */
const VIEWS = [[1, 240, 160, 0], [1.850, 246, 118, 0], [1.500, 160, 146, 1], [1.250, 252, 178, 2], [1.700, 345, 150, 3], [2.300, 250, 106, 1]];
function viewAt(t) {
  const n = t / 2.600, i = Math.floor(n), f = smooth(.55, 1, n - i), a = VIEWS[i % 6], b = VIEWS[(i + 1) % 6];
  return { z: mix(a[0], b[0], f) + .02 * Math.sin(t), x: mix(a[1], b[1], f) + 2 * Math.sin(t * .9), y: mix(a[2], b[2], f), pal: f < .5 ? a[3] : b[3], t };
}
/** The scene as the camera takes it: lights bright, everything else dark. */
function drawScene(c, w, h, v) {
  layers ||= makeLayers();
  const [hot, deep, beam] = PAL[v.pal], z = Math.max(1, v.z), hw = 240 / z, hh = 160 / z, cx = clamp(v.x, hw, 480 - hw), cy = clamp(v.y, hh, 320 - hh), k = w / 480 * z, t = v.t;
  c.setTransform(k, 0, 0, k, w / 2 - cx * k, h / 2 - cy * k);
  c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1;
  c.drawImage(layers.back, 0, 0, 480, 320);
  c.globalCompositeOperation = 'lighter';
  let g = c.createRadialGradient(243, 124, 60, 243, 124, 190); g.addColorStop(0, deep + '4a'); g.addColorStop(1, deep + '00'); c.fillStyle = g; c.fillRect(0, 0, 480, 320);
  c.globalCompositeOperation = 'source-over';
  g = c.createLinearGradient(0, 56, 0, 196); g.addColorStop(0, hot); g.addColorStop(1, deep); c.fillStyle = g; c.beginPath(); c.arc(243, 126, 70, 0, TAU); c.fill();
  c.fillStyle = 'rgba(40,12,40,.55)'; for (let i = 0; i < 5; i++) c.fillRect(170, 142 + i * 11.500, 146, 1.800 + i * 1.300);
  c.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 6; i++) {
    const x = 40 + i * 80, a = Math.sin(t * .8 + i * 1.300) * .4 + (240 - x) / 520, l = 300, s = 20, ex = x + Math.sin(a) * l, ey = 28 + Math.cos(a) * l;
    g = c.createLinearGradient(x, 28, ex, ey); g.addColorStop(0, (i % 2 ? beam : hot) + '74'); g.addColorStop(.75, beam + '00'); c.fillStyle = g;
    c.beginPath(); c.moveTo(x - 2.500, 28); c.lineTo(x + 2.500, 28); c.lineTo(ex + s, ey); c.lineTo(ex - s, ey); c.fill();
    c.fillStyle = '#fff6e0'; c.beginPath(); c.arc(x, 30, 3.400, 0, TAU); c.fill();
  }
  c.globalCompositeOperation = 'source-over';
  const bob = Math.abs(Math.sin(t * 4)) * 1.600;
  c.drawImage(layers.band, 0, -bob * .6, 480, 320);
  c.drawImage(layers.crowd, Math.sin(t * 1.500) * 1.500 - 3, 1 + bob, 486, 324);
  c.setTransform(1, 0, 0, 1, 0, 0);
}

/* The app's own light adjustment, step for step from its Develop.java, in floats instead of tables. */
const LIN = Float32Array.from({ length: 256 }, (_, i) => { const s = i / 255; return s <= .04045 ? s / 12.92 : ((s + .055) / 1.055) ** 2.4; });
const toScreen = (l) => l <= .0031308 ? l * 12.92 : l >= 1 ? 1 : 1.055 * l ** (1 / 2.4) - .055;
const SCR = Float32Array.from({ length: 4097 }, (_, i) => toScreen((i / 4096) ** 2)), onScreen = (l) => SCR[l >= 1 ? 4096 : Math.sqrt(l) * 4096 + .5 | 0];
function blurBox(a, w, h, r) {
  const m = new Float32Array(a.length), o = new Float32Array(a.length);
  const line = (src, dst, from, step, n) => { let sum = 0, k = 0; for (let i = 0; i < Math.min(r, n); i++) { sum += src[from + i * step]; k++; } for (let i = 0; i < n; i++) { if (i + r < n) { sum += src[from + (i + r) * step]; k++; } if (i - r - 1 >= 0) { sum -= src[from + (i - r - 1) * step]; k--; } dst[from + i * step] = sum / k; } };
  for (let y = 0; y < h; y++) line(a, m, y * w, 1, w);
  for (let x = 0; x < w; x++) line(m, o, x, w, h);
  return o;
}
function develop(raw) {
  const W = raw.width, H = raw.height, w = Math.min(240, W), h = Math.round(w * H / W), small = sheet(w, h), sx = small.getContext('2d', { willReadFrequently: true });
  sx.drawImage(raw, 0, 0, w, h);
  const look = sx.getImageData(0, 0, w, h).data, n = w * h, y = new Float32Array(n);
  const bright = (r, g, b) => (.5 * (.299 * r + .587 * g + .114 * b) + .5 * Math.max(r, g, b)) / 255;
  for (let i = 0; i < n; i++) y[i] = bright(look[i * 4], look[i * 4 + 1], look[i * 4 + 2]);
  const so = y.slice().sort(), at = (p) => so[p * (n - 1) | 0], linear = (s) => s <= .04045 ? s / 12.92 : ((s + .055) / 1.055) ** 2.4, between = (a, b) => Math.log2(linear(b) / linear(a));
  const want = .32 * between(Math.max(at(.5), .04), .45), room = Math.max(0, between(Math.max(at(.92), .04), .86));
  const exposure = want > 0 ? Math.min(want, 1.6, room) : Math.max(want * .5, -.25), shadows = clamp((.34 - at(.25)) / .28), black = Math.min(.022, at(.01) * .6 + .006);
  const gains = new Float32Array(1025);
  for (let i = 0; i <= 1024; i++) { const b = i / 1024, all = exposure * (exposure > 0 ? 1 - .75 * smooth(.45, 1, b) : smooth(.15, .7, b) * (1 - smooth(.85, 1, b))); gains[i] = 2 ** (all * (.45 + .55 * smooth(0, .05, b)) + shadows * smooth(0, .06, b) * (1 - smooth(.08, .5, b))); }
  const r = Math.max(2, Math.max(w, h) / 24 | 0), mean = blurBox(y, w, h, r), sq = blurBox(y.map((v) => v * v), w, h, r), a = new Float32Array(n), c = new Float32Array(n);
  for (let i = 0; i < n; i++) { const s = Math.max(0, sq[i] - mean[i] * mean[i]); a[i] = s / (s + .004); c[i] = mean[i] * (1 - a[i]); }
  const slope = blurBox(a, w, h, r), base = blurBox(c, w, h, r), out = sheet(W, H), ox = out.getContext('2d', { willReadFrequently: true });
  ox.drawImage(raw, 0, 0);
  const img = ox.getImageData(0, 0, W, H), px = img.data, K = .5;
  for (let Y = 0, i = 0; Y < H; Y++) {
    const fy = clamp((Y + .5) * h / H - .5, 0, h - 1.001), y0 = fy | 0, v = fy - y0;
    for (let X = 0; X < W; X++, i += 4) {
      const fx = clamp((X + .5) * w / W - .5, 0, w - 1.001), x0 = fx | 0, u = fx - x0, q = y0 * w + x0, A = (1 - u) * (1 - v), B = u * (1 - v), C = (1 - u) * v, D = u * v;
      const s = slope[q] * A + slope[q + 1] * B + slope[q + w] * C + slope[q + w + 1] * D, o = base[q] * A + base[q + 1] * B + base[q + w] * C + base[q + w + 1] * D;
      let R = px[i], G = px[i + 1], L = px[i + 2];
      const gain = gains[clamp(s * bright(R, G, L) + o) * 1024 | 0], top = LIN[Math.max(R, G, L)] * gain;
      let to = gain;
      if (gain > 1 && top > K) { const over = top - K, bend = 1 / (1 - K) - 1 / (gain - K); to = (K + over / (1 + bend * over)) / top * gain; }
      R = onScreen(LIN[R] * to); G = onScreen(LIN[G] * to); L = onScreen(LIN[L] * to);
      const most = Math.max(R, G, L), least = Math.min(R, G, L), grey = .299 * R + .587 * G + .114 * L, more = most ? 1 + .16 * least / most * (1 - most * most * .5) : 1, f = 255 / (1 - black);
      px[i] = (grey + (R - grey) * more - black) * f; px[i + 1] = (grey + (G - grey) * more - black) * f; px[i + 2] = (grey + (L - grey) * more - black) * f;
    }
  }
  ox.putImageData(img, 0, 0);
  return out;
}
function takeShot(v, w = 240) { const raw = sheet(w, w / 1.5); drawScene(raw.getContext('2d', { willReadFrequently: true }), w, w / 1.5, v); return { raw, adj: develop(raw) }; }

/* ------------------------------------------------------------------ the page */
if (document.getElementById('take')) (() => {
  const $ = (id) => document.getElementById(id), root = document.documentElement, take = $('take');
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!still) root.classList.add('moving');
  const ACCENT = '79,227,207';
  let signal = true, clock = 0, last = 0;

  /* The gallery wall. Your own shots replace the ones that were there. */
  const wall = $('wall'), tiles = [];
  for (let i = 0; i < 14; i++) { const d = document.createElement('div'); d.className = 'tile'; d.style.setProperty('--n', i % 7); d.style.setProperty('--r', i / 7 | 0); wall.append(d); tiles.push(d); }
  let nextTile = 0;
  const hang = (adj) => { const c = sheet(240, 160); c.getContext('2d').drawImage(adj, 0, 0, 240, 160); tiles[nextTile++ % 14].replaceChildren(c); };

  /* A photo in the air: drawn with the light it leaves behind. */
  const ease = (t) => t * t * (3 - 2 * t);
  function flying(c, f, img, x, y, w, rot, stretch, dir) {
    f.past.unshift([x, y]); f.past.length = Math.min(f.past.length, 9);
    if (stretch > .04) {
      const p = f.past, n = p.length;
      c.fillStyle = `rgba(${ACCENT},.42)`; c.beginPath(); c.moveTo(p[n - 1][0], p[n - 1][1]);
      const side = (i, s) => { const a = p[Math.max(0, i - 1)], b = p[Math.min(n - 1, i + 1)], dx = a[0] - b[0], dy = a[1] - b[1], l = Math.hypot(dx, dy) || 1, q = w * .3 * (1 - i / n) ** 1.500 * s; c.lineTo(p[i][0] - dy / l * q, p[i][1] + dx / l * q); };
      for (let i = n - 2; i >= 0; i--) side(i, 1); for (let i = 0; i < n - 1; i++) side(i, -1); c.fill();
    }
    c.save(); c.translate(x, y); c.rotate(dir); c.scale(1 + stretch, 1 - stretch * .45); c.rotate(rot - dir); c.drawImage(img, -w / 2, -w / 3, w, w / 1.5); c.restore();
  }
  function fit(canvas) { const w = canvas.clientWidth, h = canvas.clientHeight, d = Math.min(2, devicePixelRatio || 1); if (canvas.width !== Math.round(w * d)) { canvas.width = Math.round(w * d); canvas.height = Math.round(h * d); } return canvas.width / 360; }
  const drawSlots = (box, list, w) => { box.querySelector('.slots').innerHTML = list.map(([x, y]) => `<rect x="${x - w / 2}" y="${y - w / 3}" width="${w}" height="${w / 1.5}" rx="2.500"/>`).join(''); };
  const seen = new Map(), watch = new IntersectionObserver((es) => { for (const e of es) seen.set(e.target, e.isIntersecting); wake(); }, { rootMargin: '40px' });

  /* First screen: camera, pocket, gallery. */
  const machine = $('machine'), air = $('air'), lcd = $('lcd'), homes = [];
  for (let r = 0; r < 4; r++) for (let k = 0; k < 3; k++) homes.push([252 + k * 43.500, 319 + r * 33]);
  drawSlots(machine, homes, 40);
  const inAir = [], hung = Array(12), lits = [...document.querySelectorAll('.lit,.through')], heroLit = lits.filter((e) => machine.contains(e)), closeLit = lits.filter((e) => !machine.contains(e)), handset = $('handset1');
  let home = 0, sceneTime = .6, blink = 0, glow = 0, bump = 0, bumpV = 0, busyUntil = 0, dirty = true, renew;
  function shootHero() {
    const v = viewAt(sceneTime), s = takeShot(v); blink = 1; hang(s.adj); mine = v;
    clearTimeout(renew); renew = setTimeout(() => setPhoto(mine), 450);
    if (still) { hung[home++ % 12] = s.adj; sceneTime += 1.300; dirty = true; drawHero(0); return; }
    inAir.push({ ...s, t: 0, phase: 0, past: [], tilt: (Math.random() - .5) * .7, home: -1 }); wake();
  }
  function drawHero(dt) {
    if (still || seen.get(machine)) {
      if (!still) sceneTime += dt;
      fit(lcd); const c = lcd.getContext('2d'); drawScene(c, lcd.width, lcd.height, viewAt(sceneTime));
      blink = Math.max(0, blink - dt * 7); if (blink > 0 && !still) { c.fillStyle = `rgba(0,0,0,${blink})`; c.fillRect(0, 0, lcd.width, lcd.height); }
      c.strokeStyle = 'rgba(255,255,255,.75)'; c.lineWidth = lcd.width / 220; const W = lcd.width, H = lcd.height, m = W * .05, l = W * .07; c.beginPath();
      for (const [x, y, a, b] of [[m, m, 1, 1], [W - m, m, -1, 1], [m, H - m, 1, -1], [W - m, H - m, -1, -1]]) { c.moveTo(x + a * l, y); c.lineTo(x, y); c.lineTo(x, y + b * l); } c.stroke();
    }
    if (!inAir.length && !dirty) return;
    dirty = false;
    const k = fit(air), c = air.getContext('2d'); c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, air.width, air.height); c.setTransform(k, 0, 0, k, 0, 0);
    hung.forEach((im, i) => im && c.drawImage(im, homes[i][0] - 20, homes[i][1] - 13.330, 40, 26.660));
    glow = Math.max(0, glow - dt * 2.200);
    for (const f of inAir) {
      f.t += dt;
      if (f.phase === 0) { // falls out of the camera, faster and faster
        const t = clamp(f.t / .52), g = t * t, y = mix(110.600, 300, g), x = mix(129, 108, ease(t)), w = mix(230, 66, 1 - (1 - t) ** 2.200);
        flying(c, f, f.raw, x, y, w, f.tilt * Math.sin(t * Math.PI), .28 * g, Math.PI / 2);
        if (t >= 1) { f.phase = 1; f.t = 0; f.past = []; bumpV = 190; }
      } else if (f.phase === 1) { // into the pocket, where its light opens
        const t = clamp(f.t / .2), y = mix(300, 392, 1 - (1 - t) ** 3); c.drawImage(f.raw, 75, y - 22, 66, 44);
        glow = Math.max(glow, clamp(f.t / .25));
        if (f.t > .42 && clock >= busyUntil) { f.phase = 2; f.t = 0; f.home = home++ % 12; busyUntil = clock + .11; bumpV = -120; }
      } else { // and out, in one leap
        const t = clamp(f.t / .5), e = 1 - (1 - t) ** 1.900, [hx, hy] = homes[f.home], q = 1 - e;
        const x = q * q * 108 + 2 * q * e * 170 + e * e * hx, y = q * q * 372 + 2 * q * e * 130 + e * e * hy, dx = 2 * q * 62 + 2 * e * (hx - 170), dy = -2 * q * 242 + 2 * e * (hy - 130);
        flying(c, f, f.adj, x, y, mix(66, 40, e), .5 * Math.sin(t * Math.PI), .34 * (1 - t), Math.atan2(dy, dx));
        if (t >= 1) { hung[f.home] = f.adj; f.phase = 3; dirty = true; }
      }
    }
    for (let i = inAir.length; i--;) if (inAir[i].phase === 3) inAir.splice(i, 1);
    if (glow > 0 || Math.abs(bump) > .1 || Math.abs(bumpV) > 1) dirty = true;
    bumpV += (-420 * bump - 17 * bumpV) * dt; bump += bumpV * dt; if (!still) handset.setAttribute('transform', `translate(0 ${bump.toFixed(2)})`);
    heroLit[0].style.opacity = glow * .75; heroLit[1].style.opacity = glow * .6;
  }

  /* Signal: photos keep coming in; without signal they pile up, the newest on top, and the newest leaves first. */
  const pipe = $('pipe'), queue = $('queue'), ends = [], line = [], coming = [], going = [], stored = Array(10);
  for (let r = 0; r < 5; r++) for (let k = 0; k < 2; k++) ends.push([240 + k * 74, 28 + r * 50.500]);
  drawSlots(pipe, ends, 68);
  let end = 0, nextOut = 0, nextIn = 0, qDirty = true, pipeTime = 3, kick = 0, touched = 0;
  const say = () => { const n = line.length + (signal ? 0 : coming.length); $('count').textContent = n; $('count').style.fontStretch = Math.max(62, 125 - n * 3) + '%'; $('countword').textContent = n === 1 ? 'photo waiting' : 'photos waiting'; };
  const seat = (i) => 286 - Math.min(i, 60) * Math.min(9, 125 / Math.max(1, line.length));
  function shootPipe() {
    pipeTime += .83; const s = takeShot(viewAt(pipeTime)); hang(s.adj);
    const f = { ...s, t: 0, past: [], rot: (Math.random() - .5) * .2, dx: (Math.random() - .5) * 14 };
    if (still) { signal ? stored[end++ % 10] = s.adj : line.push(f); qDirty = true; say(); drawPipe(0); return; }
    coming.push(f); say(); wake();
  }
  function drawPipe(dt) {
    if (!still && seen.get(pipe) && clock > nextIn && clock - touched > 1.500 && line.length < 14) { nextIn = clock + 1.250; shootPipe(); }
    if (signal && line.length && clock > nextOut && !still) { const f = line.pop(); f.y0 = seat(line.length); f.t = 0; f.done = 0; f.past = []; f.end = end++ % 10; going.push(f); nextOut = clock + .1; say(); }
    if (still && signal && line.length) { while (line.length) stored[end++ % 10] = line.pop().adj; say(); }
    if (!coming.length && !going.length && !qDirty) return;
    qDirty = kick > .01; kick *= .86;
    const k = fit(queue), c = queue.getContext('2d'); c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, queue.width, queue.height); c.setTransform(k, 0, 0, k, 0, 0);
    c.globalAlpha = signal ? 1 : .4; stored.forEach((im, i) => im && c.drawImage(im, ends[i][0] - 34, ends[i][1] - 22.670, 68, 45.330)); c.globalAlpha = 1;
    line.forEach((f, i) => { const y = seat(i) + kick * (i / 4); c.save(); c.translate(94 + f.dx * .8, y); c.rotate(f.rot); c.shadowColor = 'rgba(0,0,0,.7)'; c.shadowBlur = 5 * k; c.drawImage(f.adj, -56, -37, 112, 74.700); c.restore(); });
    for (const f of coming) { // drops in from above; the phone catches it
      f.t += dt; const t = clamp(f.t / .5), y = mix(-60, seat(line.length), t * t);
      flying(c, f, t > .8 ? f.adj : f.raw, 94 + f.dx * t, y, 112, f.rot * t, .16 * t, Math.PI / 2);
      if (t >= 1) { f.done = 1; line.push(f); kick = 9; qDirty = true; nextOut = Math.max(nextOut, clock + .22); say(); }
    }
    for (const f of going) {
      f.t += dt; const t = clamp(f.t / .56), e = 1 - (1 - t) ** 1.800, q = 1 - e, [hx, hy] = ends[f.end], mx = 186, my = Math.min(f.y0, hy) - 90;
      flying(c, f, f.adj, q * q * 94 + 2 * q * e * mx + e * e * hx, q * q * f.y0 + 2 * q * e * my + e * e * hy, mix(112, 68, e), f.rot * q + .3 * Math.sin(t * Math.PI), .3 * (1 - t), Math.atan2(2 * q * (my - f.y0) + 2 * e * (hy - my), 2 * q * (mx - 94) + 2 * e * (hx - mx)));
      if (t >= 1) { stored[f.end] = f.adj; f.done = 1; qDirty = true; }
    }
    for (const l of [coming, going]) for (let i = l.length; i--;) if (l[i].done) l.splice(i, 1);
  }
  function setSignal(on) { signal = on; root.classList.toggle('nosignal', !on); $('switch').setAttribute('aria-checked', on); $('onoff').textContent = on ? 'on' : 'off'; qDirty = true; say(); if (still) drawPipe(0); wake(); }
  $('switch').onclick = () => setSignal(!signal);
  $('release').onclick = () => { setSignal(true); $('switch').focus({ preventScroll: true }); };

  /* A shutter: press for one, hold for a burst. */
  function shutter(b, shoot) {
    let timer, n;
    const stop = () => { clearInterval(timer); b.classList.remove('down'); };
    b.onpointerdown = (e) => { if (e.button) return; stop(); n = 1; b.classList.add('down'); shoot(); timer = setInterval(() => ++n > 24 ? stop() : shoot(), 150); };
    for (const e of ['pointerup', 'pointercancel', 'pointerleave', 'blur']) b.addEventListener(e, stop);
    b.oncontextmenu = (e) => e.preventDefault();
    let lastKey = 0;
    b.onkeydown = (e) => { if (e.key !== ' ' && e.key !== 'Enter') return; e.preventDefault(); if (e.repeat && e.timeStamp - lastKey < 140) return; lastKey = e.timeStamp; b.classList.add('down'); shoot(); };
    b.onkeyup = stop;
    // A screen reader's own click comes without a pointer.
    b.onclick = (e) => { if (e.detail === 0) shoot(); };
  }
  let played = false;
  shutter($('shutter'), () => { played = true; shootHero(); });
  shutter($('shutter2'), () => { touched = clock; if (line.length < 60) shootPipe(); });

  /* The slider that opens the light. */
  const wipe = $('wipe'), slotLight = document.querySelector('.s2');
  wipe.oninput = () => { slotLight.style.setProperty('--w', wipe.value + '%'); moveNow = true; wake(); };

  /* The one photo. It lives in the page, so it scrolls with it; between two places it flies. */
  let mine = viewAt(.6), moveNow = true, photo, rawC, adjC, ghosts = [], prints = [], trail, trailSvg, places = [], u = 0, uv = 0, wide = 0, size = 0, past = [], shown = -1;
  function setPhoto(v) {
    if (still) return;
    const s = takeShot(v, 720); rawC.getContext('2d').drawImage(s.raw, 0, 0); adjC.getContext('2d').drawImage(s.adj, 0, 0);
    prints.forEach((g) => g.getContext('2d').drawImage(s.adj, 0, 0, 360, 240)); ghosts.forEach((g) => g.getContext('2d').drawImage(s.adj, 0, 0, 180, 120));
  }
  function at(p) {
    const i = Math.min(places.length - 2, Math.max(0, Math.floor(p))), t = p - i, a = places[i], b = places[i + 1], e = t > 0 && t < 1 ? ease(t) : t, away = smooth(0, .32, t) * (1 - smooth(.68, 1, t));
    let x = mix(a.x, b.x, wide ? smooth(.12, .88, t) : e);
    if (!wide) x = mix(x, size - 34, away);
    else if (i === 3) x = mix(mix(a.x, size / 2 + 330, smooth(.3, .56, t)), b.x, smooth(.76, 1, t)); // around the words
    return { x, y: mix(a.y, b.y, e), w: mix(mix(a.w, b.w, e), wide ? 210 : 84, away), away };
  }
  function measure() {
    size = take.clientWidth; wide = innerWidth >= 900;
    const o = take.getBoundingClientRect();
    places = [...document.querySelectorAll('[data-slot]')].map((s) => { const r = s.getBoundingClientRect(); return { x: r.left - o.left + r.width / 2, y: r.top - o.top + r.height / 2, w: r.width, top: o.top + scrollY }; });
    if (still) return;
    const W = Math.max(...places.map((p) => p.w)); photo.style.width = W + 'px'; photo.style.height = W / 1.5 + 'px'; photo.base = W;
    // The trail: strands of light that spread in flight and come together where the photo lands.
    let d = '';
    for (const [off, op, sw] of [[-13, .3, 1], [-6, .55, 1.500], [0, 1, 3], [7, .5, 1.500], [16, .28, 1]]) {
      let s = ''; for (let n = 0; n <= (places.length - 1) * 120; n++) { const p = at(Math.min(n / 120, places.length - 1.0001)), h = Math.sin(n / 120 * 9 + off) * 3; s += (n ? 'L' : 'M') + (p.x + (off + h * (off ? 1 : 0)) * p.away * (wide ? 1.800 : 1)).toFixed(1) + ' ' + p.y.toFixed(1); }
      d += `<path d="${s}" fill="none" stroke="rgb(${ACCENT})" stroke-width="${sw}" stroke-opacity="${op}" stroke-linejoin="round"/>`;
    }
    const h = Math.ceil(places.at(-1).y); trailSvg.setAttribute('width', size); trailSvg.setAttribute('height', h); trailSvg.setAttribute('viewBox', `0 0 ${size} ${h}`); trailSvg.innerHTML = d;
    moveNow = true;
  }
  function target() {
    const vh = innerHeight, f = scrollY + vh * .55 - places[0].top, a = vh * .16; let g = 0;
    for (let i = 0; i < places.length - 1; i++) { let from = places[i].y + (i === 2 ? vh * (wide ? .2 : .3) : a); if (!i) from = Math.max(from, vh * .55 - places[0].top + 12); const to = Math.max(from + 60, places[i + 1].y - a); if (f > from) g = i + clamp((f - from) / (to - from)); }
    return signal ? g : Math.min(g, 3);
  }
  function drawPhoto(dt) {
    const goal = target(), far = goal - u;
    if (Math.abs(far) < .0004 && Math.abs(uv) < .002 && !moveNow) return false;
    if (Math.abs(far) > 1.600) { u = goal; uv = 0; past = []; }
    // A spring, so the photo has weight: it lags, catches up and settles.
    for (let i = 0; i < 2; i++) { uv += (130 * (goal - u) - 19 * uv) * dt / 2; uv = clamp(uv, -3.200, 3.200); u += uv * dt / 2; }
    if (Math.abs(goal - u) < .0004 && Math.abs(uv) < .002) { u = goal; uv = 0; }
    u = clamp(u, 0, places.length - 1); moveNow = false;
    const p = at(u), q = at(clamp(u + .01, 0, places.length - 1)), dx = q.x - p.x, dy = q.y - p.y, sp = clamp(Math.abs(uv) / 2.200) * p.away, dir = Math.atan2(dy, dx) || 0, lean = p.away * clamp(dx * .02 + .13, -.3, .3) + sp * .12 * Math.sign(uv);
    const pose = `translate(${(p.x - photo.base / 2).toFixed(2)}px,${(p.y - photo.base / 3).toFixed(2)}px) rotate(${dir.toFixed(3)}rad) scale(${(1 + sp * .3).toFixed(3)},${(1 - sp * .14).toFixed(3)}) rotate(${(lean - dir).toFixed(3)}rad) scale(${(p.w / photo.base).toFixed(4)})`;
    photo.style.transform = pose; photo.style.visibility = u > .002 ? 'visible' : 'hidden';
    if (u > .002 && shown <= .002) blink = 1; shown = u;
    past.unshift([p.x, p.y, p.w]); past.length = Math.min(past.length, 16);
    ghosts.forEach((g, i) => { const h = past[Math.min(past.length - 1, (i + 1) * 3)], on = sp * (.4 - i * .09); g.style.visibility = on > .02 && u > .02 ? 'visible' : 'hidden'; g.style.opacity = on; g.style.transform = `translate(${h[0] - 90}px,${h[1] - 60}px) rotate(${lean}rad) scale(${h[2] / 180 * (1 - i * .08)})`; });
    // Dark until it reaches the light, then as far open as you pull it, then all the way.
    const w = +wipe.value, open = u < 2 ? smooth(1.600, 2, u) * w : mix(w, 100, smooth(2, 2.250, u));
    photo.style.setProperty('--w', open + '%'); photo.querySelector('.edge').style.opacity = 1 - clamp(Math.abs(u - 2) * 9);
    const lit = 1 - clamp(Math.abs(u - 1) * 5); closeLit[0].style.opacity = lit * .5; closeLit[1].style.opacity = lit * .6;
    trail.style.height = places.at(-1).y + 'px'; const cut = p.y - places.at(-1).y; trail.style.transform = `translateY(${cut}px)`; trailSvg.style.transform = `translateY(${-cut}px)`;
    return true;
  }

  let raf = 0;
  function frame(now) {
    raf = 0; const dt = Math.min(.034, (now - last) / 1000 || .016); last = now; clock += dt;
    drawHero(dt); drawPipe(dt); const moving = drawPhoto(dt);
    if (moving || inAir.length || coming.length || going.length || seen.get(machine) || seen.get(pipe)) wake();
  }
  function wake() { if (!still && !raf && !document.hidden) raf = requestAnimationFrame(frame); }

  if (still) { drawHero(0); say(); slotLight.style.setProperty('--w', '56%'); addEventListener('resize', () => { dirty = qDirty = true; drawHero(0); drawPipe(0); }); return; }
  trail = document.createElement('div'); trail.id = 'trail'; trail.setAttribute('aria-hidden', 'true'); trailSvg = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); trail.append(trailSvg);
  photo = document.createElement('div'); photo.id = 'photo'; photo.setAttribute('aria-hidden', 'true'); rawC = sheet(720, 480); adjC = sheet(720, 480); adjC.className = 'after'; photo.append(rawC, adjC, Object.assign(document.createElement('b'), { className: 'edge' }));
  for (let i = 0; i < 4; i++) { const g = sheet(180, 120); g.className = 'ghost'; g.setAttribute('aria-hidden', 'true'); ghosts.push(g); }
  // Where the photo has been, or will be, it leaves a faint print.
  for (const s of document.querySelectorAll('.s2,.s4')) { const g = sheet(360, 240); g.className = 'print'; g.setAttribute('aria-hidden', 'true'); s.prepend(g); prints.push(g); }
  take.append(trail, ...ghosts, photo);
  measure(); setPhoto(mine); u = target(); say();
  new ResizeObserver(() => { measure(); dirty = qDirty = true; wake(); }).observe(take);
  addEventListener('scroll', wake, { passive: true }); document.addEventListener('visibilitychange', () => { last = performance.now(); wake(); });
  watch.observe(machine); watch.observe(pipe);
  // It takes the first photos itself, until you do.
  let auto = 0; const press = () => { if (played || auto >= 3) return; if (!document.hidden && seen.get(machine) && u < .01) { auto++; const b = $('shutter'); b.classList.add('down'); setTimeout(() => b.classList.remove('down'), 130); shootHero(); } setTimeout(press, 2600); };
  setTimeout(press, 350);
  wake();
})();

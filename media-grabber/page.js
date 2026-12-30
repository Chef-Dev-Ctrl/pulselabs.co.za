/* One idea: a link is a string of characters. Every character is a cell, and the same cells
   become slices of film, bars of sound or slices of photographs. */
(() => {
'use strict';
const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
const $ = s => document.querySelector(s);
const TAU = Math.PI * 2, N = 56, LOOP = 6.4;
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const mixv = (a, b, t) => a + (b - a) * t;
const ease = t => t * t * (3 - 2 * t);
const out3 = t => 1 - Math.pow(1 - t, 3);
const dprNow = () => Math.min(2, window.devicePixelRatio || 1);
const ACCENT = '#6f7cff';

function rr(c, x, y, w, h, r) {
  r = Math.max(0, Math.min(r, w / 2, h / 2));
  c.beginPath(); c.moveTo(x + r, y);
  c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r);
  c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath();
}
function sheet(w, h, scale) {
  const el = document.createElement('canvas');
  el.width = Math.max(1, Math.round(w * scale)); el.height = Math.max(1, Math.round(h * scale));
  const c = el.getContext('2d'); c.scale(el.width / w, el.height / h);
  return { el, c, w, h };
}

/* ---------------------------------------------------------------- drawn scenes, ph runs 0..1 */
const poly = (c, col, pts) => { c.fillStyle = col; c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.closePath(); c.fill(); };
const disc = (c, col, x, y, r) => { c.fillStyle = col; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); };
function sky(c, w, h, cols) {
  const g = c.createLinearGradient(0, 0, 0, h);
  cols.forEach((k, i) => g.addColorStop(i / (cols.length - 1), k)); c.fillStyle = g; c.fillRect(0, 0, w, h);
}
function hill(c, col, w, h, base, amp, f, o) {
  c.fillStyle = col; c.beginPath(); c.moveTo(0, h);
  for (let i = 0; i <= 24; i++) { const u = i / 24; c.lineTo(u * w, h * (base - amp * (Math.sin(u * f + o) * .7 + Math.sin(u * f * 2.3 + o * 2) * .3))); }
  c.lineTo(w, h); c.closePath(); c.fill();
}
const SCENES = [
  (c, w, h, p) => {                                  // a boat at first light
    sky(c, w, h * .62, ['#27406f', '#d9725c', '#ffc37a']);
    const sy = h * (.6 - .3 * Math.sin(p * Math.PI));
    disc(c, '#fff0c4', w * .66, sy, h * .11);
    hill(c, '#6a4a6b', w, h * .66, .93, .07, 7, 1);
    c.fillStyle = '#1d5066'; c.fillRect(0, h * .6, w, h * .4);
    c.fillStyle = '#ffd796';
    for (let i = 0; i < 6; i++) { const l = w * (.16 - i * .014); c.fillRect(w * .66 - l / 2 + Math.sin(p * TAU * 3 + i * 1.7) * w * .02, h * (.64 + i * .055), l, h * .016); }
    const x = w * (-.12 + p * 1.24), y = h * (.7 + Math.sin(p * TAU * 4) * .008);
    poly(c, '#fff', [[x, y - h * .34], [x, y - h * .035], [x + h * .2, y - h * .035]]);
    poly(c, '#ff8a5c', [[x - h * .02, y - h * .27], [x - h * .02, y - h * .035], [x - h * .13, y - h * .035]]);
    poly(c, '#12202e', [[x - h * .17, y], [x + h * .23, y], [x + h * .14, y + h * .075], [x - h * .11, y + h * .075]]);
  },
  (c, w, h, p) => {                                  // a lighthouse, its beam going round
    sky(c, w, h, ['#0f1740', '#2b3a80', '#6a6fb0']);
    for (let i = 0; i < 16; i++) disc(c, '#dfe4ff', w * ((i * .618) % 1), h * ((i * .377) % .5), h * .006);
    const lx = w * .64, ly = h * .3, a = p * TAU;
    for (const k of [0, Math.PI]) { const d = Math.cos(a + k), s = Math.sin(a + k) * .12, L = w * 1.1;
      c.globalAlpha = .22 + .5 * Math.abs(d); poly(c, '#ffe9a6', [[lx, ly], [lx + d * L, ly + (s - .13) * L], [lx + d * L, ly + (s + .13) * L]]); }
    c.globalAlpha = 1;
    poly(c, '#f4f1ea', [[lx - h * .05, ly + h * .04], [lx + h * .05, ly + h * .04], [lx + h * .085, h * .82], [lx - h * .085, h * .82]]);
    poly(c, '#d64f45', [[lx - h * .061, h * .46], [lx + h * .061, h * .46], [lx + h * .071, h * .6], [lx - h * .071, h * .6]]);
    c.fillStyle = '#161b36'; c.fillRect(lx - h * .06, ly - h * .09, h * .12, h * .035); c.fillRect(lx - h * .07, ly + h * .03, h * .14, h * .025);
    c.fillStyle = '#fff3c0'; c.fillRect(lx - h * .038, ly - h * .055, h * .076, h * .085);
    c.fillStyle = '#17306a'; c.fillRect(0, h * .84, w, h * .16);
    hill(c, '#0b1230', w, h, .9, .07, 4.4, 4.3);
  },
  (c, w, h, p) => {                                  // dunes
    sky(c, w, h, ['#3d8f9a', '#a7d3c4', '#ffe3ac']);
    disc(c, '#fff6d8', w * (.16 + p * .6), h * (.34 - .16 * Math.sin(p * Math.PI)), h * .08);
    hill(c, '#d98d4e', w, h, .62, .07, 4, .4);
    poly(c, '#e8a65c', [[-w * .1, h], [w * .4, h * .42], [w * 1.1, h]]);
    c.fillStyle = '#a9562f'; c.beginPath(); c.moveTo(w * .4, h * .42); c.quadraticCurveTo(w * .46, h * .7, w * .3, h); c.lineTo(w * 1.1, h); c.closePath(); c.fill();
    hill(c, '#743522', w, h, .92, .06, 3.6, 2.5);
  },
  (c, w, h, p) => {                                  // a flat mountain with a cloud on it
    sky(c, w, h, ['#4d84c9', '#a9cdea', '#f5e6cf']);
    poly(c, '#52607c', [[0, h * .74], [w * .1, h * .6], [w * .2, h * .32], [w * .74, h * .3], [w * .84, h * .5], [w * .93, h * .56], [w, h * .68], [w, h], [0, h]]);
    poly(c, '#3e4a66', [[w * .34, h * .315], [w * .4, h * .55], [w * .3, h * .8], [w * .62, h * .8], [w * .54, h * .5], [w * .58, h * .305]]);
    c.fillStyle = '#fff';
    for (let i = 0; i < 9; i++) { c.beginPath(); c.ellipse(w * (.2 + i * .068) + Math.sin(p * TAU + i) * w * .02, h * (.3 + (i % 3) * .012), w * .062, h * .035, 0, 0, TAU); c.fill(); }
    hill(c, '#4f7a4a', w, h, .78, .05, 5, 1.2); hill(c, '#2c5138', w, h, .92, .05, 6, 3.4);
  },
  (c, w, h, p) => {                                  // a hut at night
    sky(c, w, h, ['#1a1440', '#51347a', '#c1607d']);
    disc(c, '#fbeccb', w * .24, h * .24, h * .085); disc(c, '#30215a', w * .24 + h * .042, h * .22, h * .075);
    for (let i = 0; i < 14; i++) { c.globalAlpha = .5 + .5 * Math.sin(p * TAU * 2 + i * 2); disc(c, '#fff', w * ((i * .618 + .3) % 1), h * ((i * .29) % .42), h * .007); }
    c.globalAlpha = 1;
    poly(c, '#3a2857', [[0, h * .72], [w * .3, h * .42], [w * .52, h * .64], [w * .78, h * .36], [w, h * .6], [w, h], [0, h]]);
    hill(c, '#1c1636', w, h, .83, .04, 4, 1.4);
    c.fillStyle = '#0f0c20'; c.fillRect(w * .5, h * .62, h * .3, h * .19);
    poly(c, '#0f0c20', [[w * .5 - h * .05, h * .63], [w * .5 + h * .15, h * .49], [w * .5 + h * .35, h * .63]]);
    c.fillStyle = '#ffc861'; c.fillRect(w * .5 + h * .05, h * .67, h * .08, h * .07); c.fillRect(w * .5 + h * .18, h * .67, h * .06, h * .14);
  }
];
function scene(c, id, x, y, w, h, ph) {
  c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip(); c.translate(x, y); SCENES[id](c, w, h, ((ph % 1) + 1) % 1); c.restore();
}

/* ---------------------------------------------------------------- the tune: the wave is drawn from its notes */
const TUNE = [[0, 220, 1], [.8, 329.6, .7], [1.2, 440, .85], [1.6, 392, .6], [2.4, 329.6, .8], [2.8, 293.7, .55], [3.2, 246.9, 1], [4, 293.7, .7], [4.4, 392, .9], [4.8, 329.6, .65], [5.6, 293.7, .5], [6, 246.9, .4]];
const AMP = Array.from({ length: N }, (_, i) => {
  const t = (i + .5) / N * LOOP; let a = .07;
  for (const [s, , v] of TUNE) if (t >= s) a += v * Math.exp(-(t - s) * 2.6);
  return clamp(a * (.72 + .28 * Math.abs(Math.sin(i * 12.9))), .07, 1);
});
const audio = {
  ctx: null, src: null, t0: 0, on: false,
  async start() {
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return false;
    this.on = true;
    const ctx = this.ctx = this.ctx || new AC();
    const ready = ctx.resume();
    if (!this.buf) {
      const sr = 44100, buf = ctx.createBuffer(1, Math.round(LOOP * sr), sr), d = buf.getChannelData(0);
      for (const [s, f, v] of TUNE) {
        const o = Math.round(s * sr);
        for (let k = 0; k < sr * 2.4; k++) {           // tails wrap round, so the loop has no seam
          const t = k / sr, e = Math.min(1, t / .008) * Math.exp(-t * 2.6) * v * .15;
          d[(o + k) % d.length] += e * (Math.sin(TAU * f * t) + .35 * Math.sin(TAU * f * 2 * t) * Math.exp(-t * 4) + .12 * Math.sin(TAU * f * 3 * t) * Math.exp(-t * 8) + .4 * Math.sin(TAU * f / 2 * t));
        }
      }
      this.buf = buf;
    }
    await ready; if (!this.on) return false;
    if (this.src) this.src.stop();
    this.src = ctx.createBufferSource(); this.src.buffer = this.buf; this.src.loop = true;
    this.src.connect(ctx.destination); this.src.start(); this.t0 = ctx.currentTime;
    return true;
  },
  stop() { this.on = false; if (this.src) { this.src.stop(); this.src = null; } if (this.ctx) this.ctx.suspend(); },
  time() { return this.ctx.currentTime - this.t0; }
};

/* ---------------------------------------------------------------- pictures used on shelves */
function thumb(kind, id, w, h) {
  const s = sheet(w, h, 2), c = s.c;
  if (kind === 'sound') {
    c.fillStyle = '#262b5c'; c.fillRect(0, 0, w, h);
    const n = Math.max(9, Math.floor(w / 9)), g = w * .8 / n; c.fillStyle = '#aeb6ff';
    for (let i = 0; i < n; i++) { const a = AMP[Math.floor(i / n * N + id * 9) % N] * h * .7; rr(c, w * .1 + i * g + g * .2, h / 2 - a / 2, g * .6, a, 9); c.fill(); }
  } else if (kind === 'photos') {
    c.fillStyle = '#20232f'; c.fillRect(0, 0, w, h);
    [[(id + 1) % 5, .07], [id, -.045]].forEach(([k, a], i) => {
      const pw = w * .68, ph = h * .72; c.save(); c.translate(w * (i ? .47 : .56), h * .5); c.rotate(a);
      c.fillStyle = '#fff'; c.fillRect(-pw / 2, -ph / 2, pw, ph); const b = h * .035; scene(c, k, -pw / 2 + b, -ph / 2 + b, pw - 2 * b, ph - 2 * b, .4); c.restore();
    });
  } else {
    scene(c, id, 0, 0, w, h, id === 0 ? .42 : .06);
    disc(c, 'rgba(10,10,14,.78)', w / 2, h / 2, h * .17);
    poly(c, '#fff', [[w / 2 - h * .05, h / 2 - h * .075], [w / 2 - h * .05, h / 2 + h * .075], [w / 2 + h * .085, h / 2]]);
  }
  return s;
}

/* ---------------------------------------------------------------- the thread */
const KINDS = ['link', 'film', 'sound', 'photos', 'shelf'];
class Thread {
  constructor(canvas, o = {}) {
    this.cv = canvas; this.c = canvas.getContext('2d'); this.o = o;
    this.kind = 'link'; this.t = 0; this.since = 0; this.sceneId = 0; this.turn = 0; this.fo = 0; this.fv = 0;
    this.tiles = []; this.bulge = -99; this.bulgeA = 0; this.tm = {};
    this.cells = Array.from({ length: N }, (_, i) => ({ i, ch: '', kind: 'link', delay: 0, next: null, x: 0, y: 0, w: 8, h: 20, a: 0, s: 0,
      vx: 0, vy: 0, vw: 0, vh: 0, va: 0, vs: 0, age: 0, m: { link: 1, film: 0, sound: 0, photos: 0 } }));
    this.nx = new Float32Array(N); this.ny = new Float32Array(N); this.px = new Float32Array(N); this.py = new Float32Array(N); this.na = new Float32Array(N);
    this.setText(o.text || '');
    new ResizeObserver(() => this.resize()).observe(canvas);
    this.resize(); this.pointer();
  }
  setText(s) {
    const a = [...s]; this.text = a.length > N ? a.slice(0, N - 1).concat('…') : a;
    this.cells.forEach((c, i) => c.ch = this.text[i] || '');
    if (this.W) this.measure();
  }
  resize() {
    const r = this.cv.getBoundingClientRect(); if (!r.width) return;
    const same = this.W === r.width && this.H === r.height; if (same) return;
    this.W = r.width; this.H = r.height; this.d = dprNow();
    this.cv.width = Math.round(this.W * this.d); this.cv.height = Math.round(this.H * this.d);
    this.sh = this.o.shelf ? (this.W < 700 ? 92 : 112) : 0;
    this.cy = (this.H - this.sh) / 2; this.ah = this.H - this.sh;
    // film
    this.Hf = Math.min(this.ah * .56, this.W * .46, 280); this.fh = this.Hf * .72; this.fw = this.fh * 1.42; this.fp = this.fw + this.fh * .07;
    this.Lf = this.W * 1.06; this.film = sheet(this.Lf + this.fp * 1.05, this.Hf, Math.min(this.d, 1.6)); this.filmKey = '';
    // photos
    this.Ph = Math.min(this.ah * .66, 330, this.W * .56); this.Pw = this.Ph * .92; this.makePhotos();
    this.measure(); this.home(0); this.reset(); this.settle(); this.draw();
  }
  makePhotos() {
    if (!this.Ph) return;
    this.photos = [0, 1, 2, 3].map(k => {
      const s = sheet(this.Pw, this.Ph, this.d), b = this.Pw * .045, id = [this.sceneId, 3, 2, 4, 0, 1].filter((v, i, a) => a.indexOf(v) === i)[k];
      s.c.fillStyle = '#fff'; s.c.fillRect(0, 0, s.w, s.h); scene(s.c, id, b, b, s.w - 2 * b, s.h - 2 * b, .36); return s;
    });
  }
  setScene(id) { this.sceneId = id; this.filmKey = ''; this.turn = 0; this.makePhotos(); }
  measure() {
    const c = this.c; c.font = '700 100px Archivo, system-ui, sans-serif';
    const ad = this.cells.map(k => k.ch ? c.measureText(k.ch).width * 1.035 + 1.5 : 0), sum = ad.reduce((a, b) => a + b, 0) || 1;
    this.R = Math.min(this.W * .14, this.ah * .24, 112);
    const want = this.W * 1.0 + TAU * this.R;
    this.fs = Math.min(want / sum * 100, this.W < 700 ? 34 : 84, this.ah * .22);
    this.len = sum * this.fs / 100; this.loop = this.len > this.W * .8 + TAU * this.R * .5;
    let s = 0; this.adv = ad.map(a => a * this.fs / 100); this.at = this.adv.map(a => { const m = s + a / 2; s += a; return m; });
  }
  /* The resting shape: the heading is given along the length, so the string never stretches. */
  home(off) {
    const L = this.len, K = 200, ds = L / K, t = this.t, la = L * .5 - TAU * this.R / 2, lb = L * .5 + TAU * this.R / 2;
    const hx = this.hx || (this.hx = new Float32Array(K + 1)), hy = this.hy || (this.hy = new Float32Array(K + 1)), ha = this.ha || (this.ha = new Float32Array(K + 1));
    let x = 0, y = 0, x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
    for (let k = 0; k <= K; k++) {
      const s = k * ds; let a = .34 * Math.sin(s / L * TAU * 1.5 + .5 + t * .55);
      if (this.loop) a -= TAU * mixv(clamp((s - la) / (lb - la)), ease(clamp((s - la) / (lb - la))), .5);
      ha[k] = a; hx[k] = x; hy[k] = y; x += Math.cos(a) * ds; y += Math.sin(a) * ds;
      x0 = Math.min(x0, hx[k]); x1 = Math.max(x1, hx[k]); y0 = Math.min(y0, hy[k]); y1 = Math.max(y1, hy[k]);
    }
    const ox = this.W / 2 - (x0 + x1) / 2, oy = this.cy - (y0 + y1) / 2;
    this.gx = this.gx || new Float32Array(N); this.gy = this.gy || new Float32Array(N); this.ga = this.ga || new Float32Array(N);
    for (let i = 0; i < N; i++) {
      const s = this.at[i] - off;
      if (s <= 0) { this.gx[i] = ox + hx[0] + Math.cos(ha[0]) * s; this.gy[i] = oy + hy[0] + Math.sin(ha[0]) * s; this.ga[i] = ha[0]; }
      else { const f = Math.min(K - .001, s / ds), k = f | 0, u = f - k; this.gx[i] = ox + mixv(hx[k], hx[k + 1], u); this.gy[i] = oy + mixv(hy[k], hy[k + 1], u); this.ga[i] = mixv(ha[k], ha[k + 1], u); }
    }
  }
  reset() { for (let i = 0; i < N; i++) { this.nx[i] = this.px[i] = this.gx[i]; this.ny[i] = this.py[i] = this.gy[i]; this.na[i] = this.ga[i]; } }
  rope() {
    const g = this.grab, pull = g ? .006 : .16;
    for (let i = 0; i < N; i++) {
      const vx = (this.nx[i] - this.px[i]) * .86, vy = (this.ny[i] - this.py[i]) * .86; this.px[i] = this.nx[i]; this.py[i] = this.ny[i];
      this.nx[i] += vx + (this.gx[i] - this.nx[i]) * pull; this.ny[i] += vy + (this.gy[i] - this.ny[i]) * pull;
    }
    for (let it = 0; it < 14; it++) {
      if (g) { this.nx[g.i] = g.x; this.ny[g.i] = g.y; }
      for (let i = 1; i < N; i++) {
        const dx = this.nx[i] - this.nx[i - 1], dy = this.ny[i] - this.ny[i - 1], L = Math.hypot(dx, dy) || .001, rest = this.at[i] ? (this.adv[i] + this.adv[i - 1]) / 2 : 0;
        const q = (L - rest) / L * .5; this.nx[i - 1] += dx * q; this.ny[i - 1] += dy * q; this.nx[i] -= dx * q; this.ny[i] -= dy * q;
      }
    }
    let last = this.ga[0];
    for (let i = 0; i < N; i++) {
      const a = Math.max(0, i - 1), b = Math.min(this.text.length - 1, i + 1); let h = b > a ? Math.atan2(this.ny[b] - this.ny[a], this.nx[b] - this.nx[a]) : last;
      const was = this.na[i]; while (h - was > Math.PI) h -= TAU; while (h - was < -Math.PI) h += TAU; this.na[i] = last = h;
    }
  }
  pose(i, kind, o) {
    const W = this.W; o.a = 0; o.s = 0;
    if (kind === 'link') { o.x = this.nx[i]; o.y = this.ny[i]; o.w = this.adv[i] || 1; o.h = this.fs * 1.2; o.a = this.na[i]; }
    else if (kind === 'film') {
      const p = this.Lf / N, x = W / 2 - this.Lf / 2 + (i + .5) * p, k = TAU * .85 / Math.max(W, 520), A = this.ah * (W < 700 ? .075 : .11);
      o.x = x; o.w = p; o.h = this.Hf; const q = x * k + this.t * .7; o.y = this.cy + Math.sin(q) * A; o.s = Math.cos(q) * A * k;
    } else if (kind === 'sound') {
      const L = Math.min(W - 32, 1180), p = L / N, u = this.playU() * N, near = Math.exp(-Math.pow((i - u) / 2.2, 2)), b = Math.exp(-Math.pow((i - this.bulge) / 3, 2)) * this.bulgeA;
      o.x = W / 2 - L / 2 + (i + .5) * p; o.y = this.cy; o.w = p * .56; o.h = Math.max(o.w, this.ah * .62 * AMP[i] * (1 + .3 * near + .7 * b) + this.ah * .1 * b);
    } else if (kind === 'photos') {
      const g = i / (N / 4) | 0, z = (g + this.turn) % 4, u = (i % (N / 4) + .5) / (N / 4) - .5, step = Math.min(this.Pw * .82, (W - this.Pw - 36) / 3);
      const r = [-.13, .05, -.045, .1][z], cx = W / 2 + (z - 1.5) * step, cy = this.cy + [.03, -.035, .035, -.02][z] * this.ah;
      o.w = this.Pw / (N / 4); o.h = this.Ph; o.a = r; o.x = cx + Math.cos(r) * u * this.Pw; o.y = cy + Math.sin(r) * u * this.Pw;
    } else { const s = this.slot(this.tiles.length); o.x = s.x + (i + .5) / N * s.w; o.y = s.y + s.h / 2; o.w = s.w / N; o.h = s.h; }
    return o;
  }
  slot(j) {
    const m = this.W < 760 ? 16 : Math.max(32, (this.W - 1180) / 2 + 32), h = this.sh - 26, w = h * 1.2, max = Math.floor((this.W - 2 * m + 12) / (w + 12));
    const drop = Math.max(0, this.tiles.length + (this.kind === 'shelf' ? 1 : 0) - max); return { x: m + (j - drop) * (w + 12), y: this.H - h - 5, w, h, m };
  }
  playU() { return audio.on && audio.src && this.o.audio ? audio.time() / LOOP % 1 : (this.t / LOOP) % 1; }
  go(kind, from = N / 2) {
    if (kind === this.kind) return;
    const was = this.kind; this.kind = kind; this.since = 0; this.grab = null;
    if (kind === 'photos') this.turn = 0;
    if (kind === 'sound') this.bulgeA = 0;
    if (kind === 'link') { this.off = this.len * 1.15; this.home(this.off); this.reset(); }
    if (RM) { this.settle(); this.draw(); return; }
    const force = was === 'link' ? 1 : kind === 'shelf' ? 0 : .45;
    for (const c of this.cells) {
      c.next = kind; c.delay = kind === 'shelf' ? 0 : kind === 'link' ? 0 : Math.abs(c.i - from) * (was === 'link' ? .013 : .007); c.kick = force;
      if (kind === 'link') { c.kind = 'link'; c.next = null; c.age = 9; this.pose(c.i, 'link', c); c.vx = c.vy = c.vw = c.vh = c.va = c.vs = 0; c.m = { link: 1, film: 0, sound: 0, photos: 0 }; }
    }
  }
  settle() {
    if (this.kind === 'shelf') return;
    if (this.kind === 'link') { this.off = 0; this.home(0); this.reset(); }
    for (const c of this.cells) { c.kind = this.kind; c.next = null; c.age = 9; this.pose(c.i, c.kind, c); c.vx = c.vy = c.vw = c.vh = c.va = c.vs = 0; for (const k in c.m) c.m[k] = k === c.kind ? 1 : 0; }
  }
  step(dt) {
    if (!this.W) return;
    this.t += dt; this.since += dt;
    if (this.kind === 'link' || this.cells.some(c => c.kind === 'link')) {
      if (this.off > .5) this.off *= Math.exp(-dt * 3.4); else this.off = 0;
      this.home(this.off || 0); if (this.off) this.reset(); else this.rope();
    }
    if (!this.dragFilm) { this.fv += (this.fp * .32 - this.fv) * Math.min(1, dt * 2.4); this.fo += this.fv * dt; }
    if (!this.touching) this.bulgeA *= Math.exp(-dt * 5);
    const T = this.tmp || (this.tmp = {}), h = dt / 2;
    for (const c of this.cells) {
      if (c.next && (c.delay -= dt) <= 0) {
        c.kind = c.next; c.next = null; c.age = 0; const f = c.kick;
        c.vx += (Math.random() - .5) * 1100 * f; c.vy += (Math.random() - .62) * 1100 * f; c.va += (Math.random() - .5) * 16 * f;
      }
      c.age += dt; this.pose(c.i, c.kind, T);
      const K = c.kind === 'link' ? 900 : c.kind === 'shelf' ? 150 : mixv(70, 300, clamp(c.age / .9)), D = 2 * Math.sqrt(K) * (c.kind === 'link' ? 1 : .82);
      for (let n = 0; n < 2; n++) for (const [p, v] of PV) { c[v] += ((T[p] - c[p]) * K - c[v] * D) * h; c[p] += c[v] * h; }
      const r = 1 - Math.exp(-dt * 9); for (const k in c.m) if (c.kind !== 'shelf') c.m[k] += ((k === c.kind ? 1 : 0) - c.m[k]) * r;
    }
    for (let j = 0; j < this.tiles.length; j++) { const s = this.slot(j), q = this.tiles[j]; q.x += (s.x - q.x) * Math.min(1, dt * 10); q.in = Math.min(1, q.in + dt * 5); }
    this.draw();
  }
  paintFilm() {
    const base = Math.floor(this.fo / this.fp), key = base + ':' + Math.floor(this.t * 12) + ':' + this.sceneId; if (key === this.filmKey) return; this.filmKey = key;
    const { c, w, h } = this.film; c.clearRect(0, 0, w, h); c.fillStyle = '#23262f'; c.fillRect(0, 0, w, h);
    const y = (h - this.fh) / 2;
    for (let k = 0; k * this.fp < w; k++) scene(c, this.sceneId, k * this.fp + (this.fp - this.fw) / 2, y, this.fw, this.fh, (base + k) * .085 + .1 + Math.floor(this.t * 12) / 12 * .03);
    const pp = this.fp / 8, hw = pp * .5, hh = y * .5; c.globalCompositeOperation = 'destination-out'; c.fillStyle = '#000';
    for (let x = pp * .25; x < w; x += pp) { rr(c, x, (y - hh) / 2, hw, hh, 3); c.fill(); rr(c, x, h - (y + hh) / 2, hw, hh, 3); c.fill(); }
    c.globalCompositeOperation = 'source-over';
  }
  draw() {
    const c = this.c, d = this.d, F = this.film; if (!F) return;
    c.setTransform(d, 0, 0, d, 0, 0); c.clearRect(0, 0, this.W, this.H); c.globalAlpha = 1;
    if (this.sh) {
      const s = this.slot(0); c.fillStyle = '#666c86'; c.fillRect(s.m, this.H - 5, this.W - 2 * s.m, 3);
      for (const q of this.tiles) { if (q.x < s.m - s.w) continue; c.globalAlpha = q.in * clamp(1 + (q.x - s.m) / s.w); c.drawImage(q.img.el, q.x, s.y, s.w, s.h); } c.globalAlpha = 1;
    }
    const cs = this.cells; if (cs.some(k => k.m.film > .01)) this.paintFilm();
    // the underline is the string itself
    c.strokeStyle = ACCENT; c.lineWidth = Math.max(2, this.fs * .075); c.lineCap = 'round'; const n = this.text.length;
    const o = this.fs * .3, ux = k => k.x - Math.sin(k.a) * o, uy = k => k.y + Math.cos(k.a) * o;
    for (let i = 0; i < n; i++) {
      const k = cs[i], al = k.m.link * k.m.link; if (al < .02) continue;
      const A = cs[i - 1], B = cs[i + 1], x = ux(k), y = uy(k), e = k.w / 2, first = !A, last = !B || i === n - 1; c.globalAlpha = al; c.beginPath();
      if (first) c.moveTo(x - Math.cos(k.a) * e, y - Math.sin(k.a) * e); else c.moveTo((ux(A) + x) / 2, (uy(A) + y) / 2);
      if (last) c.lineTo(x + Math.cos(k.a) * e, y + Math.sin(k.a) * e); else c.quadraticCurveTo(x, y, (ux(B) + x) / 2, (uy(B) + y) / 2); c.stroke();
    }
    c.font = `700 ${this.fs}px Archivo, system-ui, sans-serif`; c.textAlign = 'center'; c.textBaseline = 'alphabetic';
    const per = N / 4, u = this.playU() * N, off = ((this.fo % this.fp) + this.fp) % this.fp, sx = F.el.width / F.w, ph = cs[0].m.photos > .01 || cs[N - 1].m.photos > .01;
    for (let q = 0; q < N; q++) {
      let i = q; if (ph && this.kind === 'photos') { const z = q / per | 0; i = ((z - this.turn % 4 + 4) % 4) * per + q % per; }
      const k = cs[i], m = k.m, ca = Math.cos(k.a), sa = Math.sin(k.a);
      c.setTransform(d * (ca - sa * k.s), d * (sa + ca * k.s), -d * sa, d * ca, d * k.x, d * k.y);
      if (m.film > .02) { c.globalAlpha = clamp(m.film * 1.3); c.drawImage(F.el, (off + i * this.Lf / N) * sx, 0, this.Lf / N * sx, F.el.height, -k.w / 2 - .4, -k.h / 2, k.w + .8, k.h); }
      if (m.photos > .02) {
        const P = this.photos[i / per | 0], j = i % per, pw = P.el.width / per; c.globalAlpha = clamp(m.photos * 1.3);
        if (j === 0 && m.photos > .9) { c.fillStyle = 'rgba(0,0,0,.4)'; c.fillRect(-k.w / 2 - 5, -k.h / 2 + 4, 5, k.h); }
        c.drawImage(P.el, j * pw, 0, pw, P.el.height, -k.w / 2 - .3, -k.h / 2, k.w + .6, k.h);
      }
      if (m.sound > .02) { c.globalAlpha = m.sound; c.fillStyle = i <= u ? '#aeb6ff' : '#4d57bd'; const w = Math.max(1, k.w), hh = Math.max(1, k.h); rr(c, -w / 2, -hh / 2, w, hh, w / 2); c.fill(); }
      if (m.link > .02 && k.ch) { c.globalAlpha = clamp(m.link * 1.1); c.fillStyle = '#fff'; c.fillText(k.ch, 0, this.fs * .16); }
    }
    c.setTransform(d, 0, 0, d, 0, 0); c.globalAlpha = 1;
  }
  pull(i) { this.o.onPull && this.o.onPull(i); }
  pointer() {
    const cv = this.cv, at = e => { const r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
    let sx = 0, sy = 0, moved = 0, lx = 0, lt = 0;
    const near = (x, y) => { let b = -1, bd = 60 * 60; for (let i = 0; i < this.text.length; i++) { const q = (this.nx[i] - x) ** 2 + (this.ny[i] - y) ** 2; if (q < bd) { bd = q; b = i; } } return b; };
    const bar = x => { const L = Math.min(this.W - 32, 1180); this.bulge = (x - this.W / 2 + L / 2) / L * N; this.bulgeA = 1; };
    cv.addEventListener('pointerdown', e => {
      const [x, y] = at(e); sx = lx = x; sy = y; moved = 0; lt = e.timeStamp; this.touching = true;
      if (this.kind === 'link') { const i = near(x, y); if (i < 0) return; this.grab = { i, x, y }; this.o.onTouch && this.o.onTouch(); }
      else { this.o.onTouch && this.o.onTouch(); if (this.kind === 'film') this.dragFilm = true; if (this.kind === 'sound') bar(x); }
      try { cv.setPointerCapture(e.pointerId); } catch {}
    });
    cv.addEventListener('pointermove', e => {
      const [x, y] = at(e);
      if (!this.touching) { cv.style.cursor = this.kind === 'link' ? (near(x, y) >= 0 ? 'grab' : '') : this.kind === 'film' ? 'ew-resize' : 'pointer'; if (this.kind === 'sound' && !RM) bar(x); return; }
      moved = Math.max(moved, Math.hypot(x - sx, y - sy));
      if (this.grab) { this.grab.x = x; this.grab.y = y; if (Math.hypot(x - sx, y - sy) > Math.min(120, this.W * .2)) { const i = this.grab.i; this.touching = false; this.pull(i); } }
      else if (this.dragFilm) { const dx = x - lx, dt = Math.max(8, e.timeStamp - lt) / 1000; this.fo -= dx; this.fv = clamp(mixv(this.fv, -dx / dt, .5), -2400, 2400); if (RM) this.draw(); }
      else if (this.kind === 'sound') { bar(x); }
      lx = x; lt = e.timeStamp;
    });
    const end = e => {
      if (!this.touching) return; this.touching = false; this.dragFilm = false; const g = this.grab; this.grab = null;
      if (e.type === 'pointerup' && moved < 8) { if (g) this.pull(g.i); else if (this.kind === 'photos') { this.turn++; if (RM) { this.settle(); this.draw(); } } }
    };
    cv.addEventListener('pointerup', end); cv.addEventListener('pointercancel', end);
    cv.addEventListener('pointerleave', () => { if (!this.touching) this.bulgeA *= .6; });
  }
}
const PV = [['x', 'vx'], ['y', 'vy'], ['w', 'vw'], ['h', 'vh'], ['a', 'va'], ['s', 'vs']];

const SAMPLES = [
  { url: 'https://example.com/my-trip/boat-at-first-light', kind: 'film', scene: 0 },
  { url: 'https://example.com/band/practice-room-take-3', kind: 'sound', scene: 1 },
  { url: 'https://example.com/weekend/photos-from-the-hike', kind: 'photos', scene: 3 }
];

/* ---------------------------------------------------------------- one loop for the whole page */
const scenes = [];
function live(el, step) {
  const s = { on: false, step }; scenes.push(s);
  new IntersectionObserver(es => { s.on = es[es.length - 1].isIntersecting; if (s.gone && !s.on) s.gone(); wake(); }, { rootMargin: '40px' }).observe(el);
  return s;
}
let raf = 0, lastT = 0;
function wake() { if (!RM && !raf && !document.hidden && scenes.some(s => s.on)) { lastT = 0; raf = requestAnimationFrame(tick); } }
function tick(now) {
  raf = 0; const dt = lastT ? Math.min(1 / 30, (now - lastT) / 1000) : 1 / 60; lastT = now;
  for (const s of scenes) if (s.on) s.step(dt);
  if (!document.hidden && scenes.some(s => s.on)) raf = requestAnimationFrame(tick);
}
document.addEventListener('visibilitychange', () => { if (document.hidden) hush(); else wake(); });

/* ---------------------------------------------------------------- first screen */
const hero = (() => {
  const pullB = $('#hero-pull'), pauseB = $('#hero-pause'); let n = 0, paused = false, hold = 0;
  const th = new Thread($('#hero-stage'), { text: SAMPLES[0].url, onPull: i => flip(i), onTouch: () => { hold = 6; resume(); } });
  const label = () => { pullB.textContent = th.kind === 'link' ? 'Pull the link' : 'Next link'; };
  function flip(i) {
    if (th.kind === 'link') th.go(SAMPLES[n].kind, i);
    else { n = (n + 1) % 3; th.setText(SAMPLES[n].url); th.go('link'); th.setScene(SAMPLES[n].scene); if (RM) { th.settle(); th.draw(); } }
    label();
  }
  function resume() { paused = false; pauseB.setAttribute('aria-pressed', 'false'); }
  if (RM) pauseB.hidden = true; else { th.off = th.len * .8; }
  pullB.onclick = () => { resume(); hold = 4; flip(N / 2); };
  pauseB.onclick = () => { paused = !paused; pauseB.setAttribute('aria-pressed', String(paused)); };
  live(th.cv, dt => {
    if (paused) return; hold = Math.max(0, hold - dt); th.step(dt);
    if (!th.touching && !hold && th.since > (th.kind === 'link' ? 2.1 : 6)) flip(N / 2);
  });
  return th;
})();

/* ---------------------------------------------------------------- try it */
let hush = () => {};
const demo = (() => {
  const input = $('#link'), save = $('#save'), hear = $('#hear'), status = $('#status'), radios = [...document.querySelectorAll('[name=kind]')], chips = [...document.querySelectorAll('[data-sample]')];
  const WORD = { film: 'Save MP4', sound: 'Save MP3', photos: 'Save 4 photos' }; let cur = 'film', started = false, busy = false, wait = 0, id = 0;
  const th = new Thread($('#try-stage'), { text: SAMPLES[0].url, shelf: true, audio: true, onPull: i => show(cur, i) });
  const setKind = k => { cur = k; radios.forEach(r => r.checked = r.value === k); save.textContent = WORD[k]; };
  const mark = j => chips.forEach((b, i) => b.setAttribute('aria-pressed', String(i === j)));
  hush = () => { if (audio.on) audio.stop(); hear.setAttribute('aria-pressed', 'false'); hear.textContent = 'Hear it'; };
  function show(k, i) { if (busy) return; started = true; wait = 0; setKind(k); th.go(k, i); save.disabled = false; hear.hidden = k !== 'sound'; if (k !== 'sound') hush(); }
  function load(text, k, sc, auto) {
    hush(); hear.hidden = true; started = true; input.value = text; setKind(k); save.disabled = true;
    th.setText(text); if (th.kind === 'link') th.kind = ''; th.go('link'); th.setScene(sc); id = sc;
    if (RM) { if (auto) show(k); else { th.settle(); th.draw(); } } else wait = auto ? 1.1 : 0;
  }
  function pick(j, auto) { const s = SAMPLES[j]; mark(j); load(s.url, s.kind, s.scene, auto); }
  chips.forEach((b, j) => b.onclick = () => { if (!busy) pick(j, true); });
  $('#paste').onsubmit = e => {
    e.preventDefault(); if (busy) return; const v = input.value.trim(); if (!v) { input.focus(); status.textContent = 'Type a link first, or pick one of the three.'; return; }
    const j = SAMPLES.findIndex(s => s.url === v); if (j >= 0) return pick(j, true);
    mark(-1); load(v, cur, [...v].reduce((a, ch) => a + ch.codePointAt(0), 0) % 5, true); input.blur();
  };
  radios.forEach(r => r.onchange = () => { if (busy) return setKind(cur); show(r.value); });
  hear.onclick = async () => {
    if (audio.on) return hush(); hear.setAttribute('aria-pressed', 'true'); hear.textContent = 'Stop the sound';
    if (!await audio.start()) hush();
  };
  const name = () => (th.text.join('').replace(/[?#].*$/, '').split('/').filter(Boolean).pop() || 'link').slice(0, 40);
  save.onclick = () => {
    if (busy || th.kind === 'link') return; const k = cur, nm = name(), s = th.slot(0); hush(); hear.hidden = true; busy = true; save.disabled = true;
    const img = thumb(k, id, s.w, s.h), had = document.activeElement === save || document.activeElement === document.body;
    th.go('shelf');
    const land = () => {
      const p = th.slot(th.tiles.length); th.tiles.push({ img, x: p.x, in: RM ? 1 : .3 }); th.kind = 'landed'; busy = false;
      status.textContent = (k === 'film' ? nm + '.mp4 is' : k === 'sound' ? nm + '.mp3 is' : 'Four photos are') + ' on the shelf.';
      const j = SAMPLES.findIndex(q => q.url === th.text.join('')); pick((j + 1) % 3, false); if (had) $('#paste button').focus({ preventScroll: true });
    };
    RM ? land() : setTimeout(land, 620);
  };
  const s = live(th.cv, dt => {
    if (!started) { th.since > 1.1 && show('film'); }
    if (wait && (wait -= dt) <= 0) { wait = 0; show(cur); }
    th.step(dt);
  });
  s.gone = () => hush();
  mark(0); save.disabled = true; if (RM) { new IntersectionObserver(e => { if (!e[0].isIntersecting) hush(); }).observe(th.cv); show('film'); }
  return th;
})();

/* ---------------------------------------------------------------- tangle to library, led by the scroll */
(() => {
  const cv = $('#lib-stage'), c = cv.getContext('2d'), track = $('#track'), M = 34;
  const items = [
    ['example.com/trip/boat-at-dawn', 'Boat at dawn', 'film', 0], ['example.com/band/new-song-demo', 'New song, demo', 'sound', 1], ['example.com/walks/flat-mountain', 'Flat mountain', 'photos', 3],
    ['example.com/clips/lighthouse', 'Lighthouse', 'film', 1], ['example.com/radio/our-interview', 'Our interview', 'sound', 3], ['example.com/posts/dune-weekend', 'Dune weekend', 'photos', 2]
  ].map(([url, title, kind, id], j) => ({ chars: [...url].slice(0, M), title, kind, id, j, show: 1, sx: -1, sy: 0, seed: j * 1.7 + .6 }));
  const KW = { film: 'Video', sound: 'Audio', photos: 'Photos' };
  let W = 0, H = 0, d = 1, p = RM ? 1 : 0, t = 0, f = 'all', fs = 18, cols = 2, tw, thh, rowH, mx, gap = 14;
  function size() {
    const r = cv.getBoundingClientRect(); if (!r.width || (r.width === W && r.height === H)) return; W = r.width; H = r.height; d = dprNow(); cv.width = Math.round(W * d); cv.height = Math.round(H * d);
    mx = W < 760 ? 16 : Math.max(32, (W - 1180) / 2 + 32); cols = W < 700 ? 2 : 3; gap = W < 700 ? 14 : 28; const rows = 6 / cols; rowH = H / rows;
    tw = (W - 2 * mx - gap * (cols - 1)) / cols; thh = Math.max(40, Math.min(rowH - 58, tw * .66));
    c.font = '700 100px Archivo, system-ui, sans-serif';
    for (const q of items) { q.ad = q.chars.map(ch => c.measureText(ch).width / 100 * 1.04); q.sum = q.ad.reduce((a, b) => a + b, 0); q.img = thumb(q.kind, q.id, tw, thh); q.sx = -1; }
    fs = Math.min((W - 2 * mx) / Math.max(...items.map(q => q.sum)) * .94, H / 6 * .5, 46); draw(true);
  }
  function place(snap, dt) {
    let n = 0; for (const q of items) {
      const on = f === 'all' || q.kind === f, k = on ? n++ : q.j, x = mx + (k % cols) * (tw + gap), y = Math.floor(k / cols) * rowH + 4, r = snap || q.sx < 0 ? 1 : 1 - Math.exp(-dt * 9);
      if (on || q.sx < 0) { q.sx += (x - q.sx) * (q.sx < 0 ? 1 : r); q.sy = q.sx < 0 ? y : q.sy + (y - q.sy) * r; if (snap) { q.sx = x; q.sy = y; } } q.show += ((on ? 1 : 0) - q.show) * r;
    }
  }
  function draw(snap, dt = 0) {
    if (!W) return; place(snap, dt); c.setTransform(d, 0, 0, d, 0, 0); c.clearRect(0, 0, W, H);
    for (const q of items) {
      const j = q.j, un = ease(clamp((p - .05 - j * .025) / .34)), n = q.chars.length, len = q.sum * fs;
      const show = mixv(1, q.show, ease(clamp((p - .6) / .2)));
      // uncoil: the bends relax while the length stays the same
      const X = [], Y = [], A = []; let x = 0, y = 0, cx = 0, cy = 0, s = 0;
      for (let i = 0; i < n; i++) {
        const u = s / q.sum, a = (1 - un) * (q.seed * 2.1 % TAU - 3 + 3.3 * Math.sin(u * 5.4 + q.seed) + .7 * Math.sin(u * 10 + q.seed * 3) + .12 * Math.sin(t * .8 + j)), w = q.ad[i] * fs;
        X.push(x + Math.cos(a) * w / 2); Y.push(y + Math.sin(a) * w / 2); A.push(a); x += Math.cos(a) * w; y += Math.sin(a) * w; s += q.ad[i]; cx += X[i] / n; cy += Y[i] / n;
      }
      const ax = mixv(W / 2 + Math.cos(j * 2.4) * Math.min(W * .15, 230), mx + len / 2, un), ay = mixv(H * .48 + Math.sin(j * 2.4) * H * (W < 700 ? .23 : .15), H * (j + .5) / 6, un);
      const ox = ax - mixv(cx, len / 2, un), oy = ay - cy; c.strokeStyle = ACCENT; c.lineWidth = Math.max(2, fs * .09); c.lineCap = 'round'; c.font = `700 ${fs}px Archivo, system-ui, sans-serif`; c.textAlign = 'center';
      let full = 0;
      for (let i = 0; i < n; i++) {
        const g = out3(clamp((p - .47 - j * .035 - i * .0025) / .2)), w0 = q.ad[i] * fs, sw = tw / n, X1 = q.sx + (i + .5) * sw, Y1 = q.sy + thh / 2; full += g / n;
        const px = mixv(X[i] + ox, X1, g), py = mixv(Y[i] + oy, Y1, g), a = A[i] * (1 - g), w = mixv(w0, sw, g), h = mixv(fs * .1, thh, g), ca = Math.cos(a), sa = Math.sin(a);
        c.setTransform(d * ca, d * sa, -d * sa, d * ca, d * px, d * py);
        if (g > 0) { c.globalAlpha = clamp(g * 2.5) * show; const iw = q.img.el.width / n; c.drawImage(q.img.el, i * iw, 0, iw, q.img.el.height, -w / 2 - .3, -h / 2, w + .6, h); }
        if (g < .7) { c.globalAlpha = (1 - g / .7) * show; c.beginPath(); c.moveTo(-w0 / 2 - .8, fs * .3); c.lineTo(w0 / 2 + .8, fs * .3); c.stroke(); c.fillStyle = '#fff'; c.fillText(q.chars[i], 0, fs * .16); }
      }
      c.setTransform(d, 0, 0, d, 0, 0); const l = clamp((full - .85) / .15) * show;
      if (l > 0) { c.globalAlpha = l; c.textAlign = 'left'; c.fillStyle = '#fff'; c.font = '600 16px Archivo, system-ui, sans-serif'; c.fillText(q.title, q.sx, q.sy + thh + 21); c.fillStyle = '#c4c7d6'; c.font = '400 14px Archivo, system-ui, sans-serif'; c.fillText(KW[q.kind], q.sx, q.sy + thh + 39); }
    }
    c.globalAlpha = 1;
  }
  $('#filter').onclick = e => {
    const b = e.target.closest('button'); if (!b) return; f = b.dataset.f; document.querySelectorAll('#filter button').forEach(x => x.setAttribute('aria-pressed', String(x === b))); if (RM) draw(true);
  };
  new ResizeObserver(size).observe(cv); size();
  live(track, dt => { t += dt; const r = track.getBoundingClientRect(), goal = clamp(-r.top / Math.max(1, r.height - innerHeight)); p += (goal - p) * (1 - Math.exp(-dt * 11)); draw(false, dt); });
  document.fonts && document.fonts.ready.then(() => { W = 0; size(); });
})();

if (document.fonts) document.fonts.load('700 40px Archivo').then(() => { for (const th of [hero, demo]) { if (!th.W) continue; th.measure(); th.filmKey = ''; if (RM) { th.settle(); th.draw(); } else if (th.kind === 'link') { th.home(th.off || 0); th.reset(); } } }).catch(() => {});
})();

// The logo's wave, filled with work. Photos run through the upper half; in the middle each one
// turns over and becomes a piece of software. A tap sends a pulse through it.
(() => {
  const still = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const box = document.querySelector('.wave'), cv = box.querySelector('canvas'), g = cv.getContext('2d');
  if (!g) return;
  document.documentElement.classList.add('live');

  /* ---- the shape, sampled from the logo's own curve: 0 to 1 across, -1 to 1 high ---- */
  const N = 240, curve = new Float32Array(N + 1);
  {
    const bez = (a, b, c, d, t) => { const u = 1 - t; return u * u * u * a + 3 * u * u * t * b + 3 * u * t * t * c + t * t * t * d; };
    const P = [[0, 0, 19.92, 0, 32.04, 68.9, 59.74, 68.9], [59.74, 68.9, 85.28, 68.9, 98.08, 35.28, 109.41, 0]], pts = [];
    for (const p of P) for (let i = 0; i <= 200; i++) pts.push([bez(p[0], p[2], p[4], p[6], i / 200) / 218.82, bez(p[1], p[3], p[5], p[7], i / 200) / 68.9]);
    let k = 0;
    for (let i = 0; i <= N / 2; i++) { const x = i / N; while (k < pts.length - 2 && pts[k + 1][0] < x) k++; const [a, b] = [pts[k], pts[k + 1]], w = b[0] - a[0]; curve[i] = w ? a[1] + (b[1] - a[1]) * Math.min(1, Math.max(0, (x - a[0]) / w)) : b[1]; }
    // The logo's lower half is the upper one turned round.
    for (let i = 0; i <= N / 2; i++) curve[N - i] = -curve[i];
    curve[N / 2] = 0;
  }
  const at = (x) => { const f = Math.min(1, Math.max(0, x)) * N, i = Math.min(N - 1, f | 0); return curve[i] + (curve[i + 1] - curve[i]) * (f - i); };

  /* ---- the small pictures: drawn stage light on one side, bits of an app on the other ---- */
  const S = 96, make = (paint) => { const c = document.createElement('canvas'); c.width = c.height = S; const x = c.getContext('2d'); x.beginPath(); x.roundRect(0, 0, S, S, 12); x.clip(); paint(x); return c; };
  const photos = [['#1b0f3a', '#ff4fa0'], ['#06283a', '#35d6ff'], ['#3a1405', '#ff9a3c'], ['#06301c', '#00ff85'], ['#2a0a2e', '#c46bff'], ['#33240a', '#ffd84f'], ['#0a1440', '#6f8bff']].map(([back, light], n) => make((x) => {
    x.fillStyle = back; x.fillRect(0, 0, S, S); x.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 3; i++) { const from = 14 + i * 34, to = ((n * 29 + i * 43) % 110) - 6, b = x.createLinearGradient(0, 0, 0, S * .85); b.addColorStop(0, light); b.addColorStop(1, light + '00'); x.globalAlpha = .75; x.fillStyle = b; x.beginPath(); x.moveTo(from, -4); x.lineTo(to + 20, S); x.lineTo(to - 20, S); x.fill(); }
    x.globalCompositeOperation = 'source-over'; x.globalAlpha = 1; x.fillStyle = '#070707';
    for (let i = 0; i < 7; i++) { const cx = i * 16 + (n % 3) * 4, top = 66 + ((i * 7 + n * 5) % 13); x.beginPath(); x.arc(cx, top, 6.5, 0, 7); x.fill(); x.beginPath(); x.roundRect(cx - 10, top + 6, 20, 40, 8); x.fill(); if ((i + n) % 4 === 0) { x.lineWidth = 5; x.lineCap = 'round'; x.strokeStyle = '#070707'; x.beginPath(); x.moveTo(cx + 7, top + 10); x.lineTo(cx + 13, top - 17); x.stroke(); } }
  }));
  const ink = '#e9efeb', dim = '#5d6a63', green = '#00ff85', base = (x, c = '#1c2420') => { x.fillStyle = c; x.fillRect(0, 0, S, S); };
  const bar = (x, a, b, w, h, c) => { x.fillStyle = c; x.beginPath(); x.roundRect(a, b, w, h, h / 2); x.fill(); };
  const apps = [
    (x) => { base(x); [24, 44, 64].forEach((y, i) => { x.fillStyle = i ? dim : green; x.beginPath(); x.arc(20, y + 4, 6, 0, 7); x.fill(); bar(x, 34, y, [44, 34, 40][i], 8, i ? dim : ink); }); },
    (x) => { base(x); [26, 40, 34, 58].forEach((h, i) => { x.fillStyle = i === 3 ? green : dim; x.beginPath(); x.roundRect(14 + i * 18, 80 - h, 13, h, 4); x.fill(); }); },
    (x) => { base(x, green); x.strokeStyle = '#000'; x.lineWidth = 11; x.lineCap = x.lineJoin = 'round'; x.beginPath(); x.moveTo(25, 50); x.lineTo(42, 67); x.lineTo(72, 32); x.stroke(); },
    (x) => { base(x); x.fillStyle = green; x.beginPath(); x.roundRect(16, 32, 64, 34, 17); x.fill(); x.fillStyle = '#0a0a0a'; x.beginPath(); x.arc(63, 49, 12, 0, 7); x.fill(); },
    (x) => { base(x, '#e9efeb'); x.fillStyle = '#17352a'; x.beginPath(); x.roundRect(14, 22, 58, 24, 11); x.fill(); x.fillStyle = '#39b54a'; x.beginPath(); x.roundRect(30, 53, 52, 24, 11); x.fill(); },
    (x) => { base(x); x.lineWidth = 11; x.strokeStyle = dim; x.beginPath(); x.arc(48, 48, 26, 0, 7); x.stroke(); x.strokeStyle = green; x.lineCap = 'round'; x.beginPath(); x.arc(48, 48, 26, -1.57, 2.5); x.stroke(); },
    (x) => { base(x, '#39b54a'); bar(x, 16, 26, 64, 10, '#06180c'); bar(x, 16, 44, 44, 10, '#06180c'); x.fillStyle = '#fff'; x.beginPath(); x.roundRect(16, 62, 64, 16, 8); x.fill(); },
  ].map(make);

  /* ---- drawing ---- */
  let W = 0, H = 0, big = 1, up = still ? 1 : 0, speed = 0, shift = 0, last = 0, seen = true, going = false, pull = 0;
  const pulses = [];
  function size() { const r = box.getBoundingClientRect(), d = Math.min(2, devicePixelRatio || 1); W = r.width; H = r.height; cv.width = W * d; cv.height = H * d; g.setTransform(d, 0, 0, d, 0, 0); big = W / 220; if (!going) draw(performance.now()); }
  const swell = (x, t) => { let s = 0; for (const p of pulses) { const age = (t - p.t) / 1000, off = Math.abs(x - p.x) - age * .55; s += Math.exp(-off * off * 130) * Math.exp(-age * 1.7) * p.f; } return s; };
  function draw(t) {
    g.clearRect(0, 0, W, H);
    const mid = H / 2, amp = 62 * big * up, breathe = (x) => 1 + (still ? 0 : .045 * Math.sin(t / 900 + x * 7)) + swell(x, t);
    const x0 = 1 * big, w = 218 * big, flat = Math.max(1.5, 1.2 * big);
    // One outline: over the upper half, along the middle, under the lower half, and back.
    g.save(); g.beginPath();
    const steps = 110;
    for (let i = 0; i <= steps; i++) { const x = i / steps, y = Math.max(0, at(x)) * amp * breathe(x); g[i ? 'lineTo' : 'moveTo'](x0 + x * w, mid - y - flat / 2); }
    for (let i = steps; i >= 0; i--) { const x = i / steps, y = Math.min(0, at(x)) * amp * breathe(x); g.lineTo(x0 + x * w, mid - y + flat / 2); }
    g.closePath(); g.clip();
    g.fillStyle = '#39b54a'; g.fillRect(0, 0, W, H);
    // The filling walks to the right for ever. Which picture a place gets depends only on its number.
    const c = Math.max(27, 15.5 * big), gap = Math.max(2, c * .06), first = Math.floor(-shift / c) - 1, cols = Math.ceil(W / c) + 2, rows = Math.ceil(62 * big * 1.5 / c) + 1;
    for (let i = 0; i < cols; i++) {
      const n = first + i, x = n * c + shift, u = (x + c / 2 - x0) / w;
      if (u < -.05 || u > 1.05) continue;
      const turn = Math.min(1, Math.max(0, (u - .5) / .075 + .5)), app = turn > .5, open = Math.abs(turn * 2 - 1) || .02, hump = Math.abs(at(u)) * amp * 1.6 + c, s = swell(u, t);
      for (let r = 0; r < rows && r * c < hump; r++) {
        const y = app ? mid + r * c + gap / 2 : mid - (r + 1) * c + gap / 2, id = ((n * 3 + r * 2) % 7 + 7) % 7, pic = app ? apps[id % 7] : photos[id % 7], ww = (c - gap) * open;
        g.drawImage(pic, x + (c - ww) / 2, y, ww, c - gap);
        if (s > .03) { g.globalAlpha = Math.min(.55, s * 1.1); g.fillStyle = green; g.fillRect(x + (c - ww) / 2, y, ww, c - gap); g.globalAlpha = 1; }
      }
    }
    g.restore();
  }
  function frame(t) {
    if (!seen || document.hidden) { going = false; return; }
    const dt = Math.min(50, t - (last || t)) / 1000; last = t;
    // Springs up from a flat line, and lies down again as it leaves the screen.
    const want = 1 - pull * .85; speed += ((want - up) * 70 - speed * 8.5) * dt; up += speed * dt;
    shift += dt * 15 * Math.max(.6, big * .55);
    while (pulses.length && t - pulses[0].t > 3500) pulses.shift();
    draw(t); requestAnimationFrame(frame);
  }
  const start = () => { if (still || going || !seen || document.hidden) return; going = true; last = 0; requestAnimationFrame(frame); };
  const beat = (x, f = .5) => { if (still) return; pulses.push({ x, f, t: performance.now() }); if (pulses.length > 5) pulses.shift(); start(); };
  cv.addEventListener('pointerdown', (e) => { const r = cv.getBoundingClientRect(); beat((e.clientX - r.left) / r.width); });
  document.querySelectorAll('.door').forEach((a, i) => ['pointerenter', 'focus'].forEach((k) => a.addEventListener(k, () => beat(i ? .77 : .27, .35))));
  setTimeout(() => beat(0, .4), 1100);

  /* ---- the products: the name opens up, the screen turns to face you, the page takes its colour ---- */
  const grounds = document.querySelector('.grounds'), items = [...document.querySelectorAll('.product')].map((el) => {
    const i = document.createElement('i'); i.style.background = getComputedStyle(el).getPropertyValue('--tint'); grounds.append(i);
    return { el, i, name: el.querySelector('h3'), pic: el.querySelector('.shot img'), side: el.closest('.flip') ? -1 : 1, near: false, w: 0 };
  });
  let due = false;
  function place() {
    due = false;
    const v = innerHeight, top = box.getBoundingClientRect();
    pull = Math.min(1, Math.max(0, (v * .12 - top.top) / top.height));
    const spots = items.map((p) => p.el.getBoundingClientRect());
    items.forEach((p, n) => {
      const r = spots[n], d = (r.top + r.height / 2 - v / 2) / v, away = Math.abs(d);
      p.i.style.opacity = Math.max(0, Math.min(1, 1.45 - away * 1.75)).toFixed(3);
      if (still || away > 1.3) return;
      const k = Math.min(1, Math.max(0, (away - .1) / .75)), e = k * k * (3 - 2 * k), wide = Math.round(125 - e * 63);
      if (wide !== p.w) { p.w = wide; p.name.style.fontStretch = `${wide}%`; }
      p.pic.style.transform = `translate3d(0,${(d * 34).toFixed(1)}px,0) rotateX(${(Math.sign(d) * e * 24).toFixed(2)}deg) rotateY(${(p.side * -e * 26).toFixed(2)}deg) scale(${(1 - e * .14).toFixed(3)})`;
    });
  }
  const ask = () => { if (!due) { due = true; requestAnimationFrame(place); } };
  addEventListener('scroll', ask, { passive: true });
  addEventListener('resize', () => { size(); ask(); });
  new IntersectionObserver(([e]) => { seen = e.isIntersecting; start(); }, { rootMargin: '80px' }).observe(box);
  document.addEventListener('visibilitychange', start);
  size(); place(); start();
})();

'use strict';
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
const clamp = (v, a, b) => Math.min(b, Math.max(a, v)), mix = (a, b, t) => a + (b - a) * t;
const NS = 'http://www.w3.org/2000/svg';
const kgText = v => v.toFixed(1).replace('.0', '') + ' kg';
const seen = (el, fn, o) => new IntersectionObserver(es => es.forEach(e => fn(e.isIntersecting, e)), o).observe(el);

/* ---------- The lift ---------- */
(() => {
  const box = $('#lifter'), lines = [...box.querySelectorAll('h1 span')], bar = $('#bar');
  const btn = $('#rep'), how = $('#how'), say = $('#say'), kgEl = $('#kg'), pips = $$('.pips i');
  const NEED = 3, STEP = 2.5;
  let W = 0, H = 0, scales = [1, 1, 1];
  let load = 60, level = 0, reps = 0, total = 0;
  let d = 0, v = 0;            // depth of the rep: 0 standing, 1 at the bottom
  let mode = 'up';             // up | down
  let auto = false, demo = false, deep = false, downAt = 0;
  let base = 540, hop = 0, hopV = 0, last = 0, raf = 0, visible = true, scrolled = 0;

  const rod = document.createElementNS(NS, 'path'), sleeves = document.createElementNS(NS, 'path');
  bar.append(rod, sleeves);
  const SIZE = {20: [11, 45], 15: [10, 40], 10: [9, 34], 5: [8, 27], 2.5: [7, 21], 1.25: [6, 16]};
  let plates = [];
  function rack(now) {
    let rest = (load - 20) / 2, want = [];
    for (const p of [20, 15, 10, 5, 2.5, 1.25]) while (rest >= p) { want.push(p); rest -= p; }
    const on = plates.filter(p => !p.off);
    let i = 0; while (i < want.length && on[i] && on[i].w === want[i]) i++;
    on.slice(i).forEach(p => p.off = true);
    want.slice(i).forEach((w, k) => {
      const els = [0, 1].map(() => { const r = document.createElementNS(NS, 'rect'); r.setAttribute('rx', 2.5); bar.append(r); return r; });
      plates.push({w, els, x: now ? null : -70 - k * 24, off: false});
    });
  }

  // Letters: the wider and heavier they get, the flatter the line, because each line always fills its width.
  function draw() {
    const e = Math.max(d, scrolled), c = clamp(e, 0, 1), up = Math.max(0, -e), u = W / 343;
    const set = `"wdth" ${(62 + 63 * c).toFixed(1)},"wght" ${mix(base, 900, c).toFixed(0)}`;
    lines.forEach(l => l.style.fontVariationSettings = set);
    const w = lines.map((l, i) => l.getBoundingClientRect().width / scales[i]);
    const want = [W * .66, W, W], f = w.map((n, i) => want[i] / n), tall = 1 + up * .5;
    let y = H - 3 * u;
    const base3 = y - 20 * f[2], base2 = base3 - (73 * f[2] + 5 * u) * tall, base1 = base2 - (73 * f[1] + 5 * u) * tall;
    [base1, base2, base3].forEach((b, i) => {
      scales[i] = f[i];
      lines[i].style.transform = `translate(${((W - want[i]) / 2).toFixed(2)}px,${(b - 83.4 * f[i] * tall).toFixed(2)}px) scale(${f[i].toFixed(4)},${(f[i] * tall).toFixed(4)})`;
    });
    const top = base1 - 74 * f[0] * tall, by = top - 6 * u - hop * u;
    // The bar bends with its load, and most when it changes direction.
    const bend = clamp((load - 45) / 50 * 5 + v * -1.1, -7, 13) * u, inner = W * .17 - 6 * u;
    const end = by + bend;
    rod.setAttribute('d', `M${inner} ${end}Q${W / 2} ${by - bend} ${W - inner} ${end}`); rod.style.strokeWidth = 5 * u;
    sleeves.setAttribute('d', `M${4 * u} ${end + bend * .3}L${inner} ${end}M${W - 4 * u} ${end + bend * .3}L${W - inner} ${end}`); sleeves.style.strokeWidth = 8 * u;
    let at = 0;
    plates.forEach(p => {
      const [pw, r] = SIZE[p.w], goal = p.off ? -90 : inner / u - 3 - at - pw;
      if (!p.off) at += pw + .5;
      p.goal = goal; if (p.x === null) p.x = goal;
      p.els.forEach((el, s) => {
        el.setAttribute('width', pw * u); el.setAttribute('height', r * 2 * u);
        el.setAttribute('x', s ? W - (p.x + pw) * u : p.x * u); el.setAttribute('y', end + bend * .15 - r * u);
        el.style.opacity = clamp((p.x + 50) / 40, 0, 1);
      });
    });
  }

  function finish() {
    if (demo) { demo = false; return; }
    total++; reps++;
    pips.forEach((p, i) => p.classList.toggle('on', i < reps));
    if (reps >= NEED) {
      if (load < 100) { load += STEP; level++; rack(calm); }
      reps = 0; kgEl.textContent = kgText(load);
      how.textContent = load < 100 ? 'Done. Add 2.5 kg.' : 'That’s a full bar.';
      say.textContent = `All reps done. The bar is now ${kgText(load)}.`;
      setTimeout(() => { if (!reps) pips.forEach(p => p.classList.remove('on')); }, 700);
    } else {
      how.textContent = reps === 1 ? 'Good. Two more.' : 'Last one.';
      say.textContent = `Rep ${reps} of ${NEED}.`;
    }
    $('#tally').textContent = `You did ${total} ${total === 1 ? 'rep' : 'reps'} on this page. Next time, one more.`;
  }

  function tick(t) {
    raf = 0;
    const dt = clamp((t - last) / 1000, .001, .034); last = t;
    if (mode === 'down') {
      const time = (auto ? .62 : .95) + level * .05, goal = .25 + (1 - d) * 1.1;
      v += (goal / time * 1.25 - v) * Math.min(1, dt * 12); d = Math.min(1, d + v * dt);
      if (d >= .97 && !deep) { deep = true; if (!demo) how.textContent = auto ? 'And up' : 'Now let go'; }
      if (d >= 1) { v = 0; if (auto) { auto = false; mode = 'up'; } }
    } else {
      const k = 210 - Math.min(90, level * 8);
      v += (-k * d - 15 * v) * dt; d += v * dt;
      if (deep && d < .03) { deep = false; hopV = 95; finish(); }
    }
    if (hop > 0 || hopV > 0) { hopV -= 620 * dt; hop += hopV * dt; if (hop < 0) { hop = 0; hopV = hopV < -60 ? -hopV * .3 : 0; } }
    base += (540 + Math.min(240, level * 34) - base) * Math.min(1, dt * 5);
    let moving = false;
    plates.forEach(p => { p.x += ((p.goal ?? p.x) - p.x) * Math.min(1, dt * 9); if (Math.abs(p.goal - p.x) > .3) moving = true; });
    plates = plates.filter(p => { if (p.off && p.x < -60) { p.els.forEach(e => e.remove()); return false; } return true; });
    draw();
    const rest = mode === 'up' && Math.abs(d) < .002 && Math.abs(v) < .01 && !hop && hopV <= 0 && !moving && Math.abs(base - 540 - Math.min(240, level * 34)) < 1;
    if (rest) { d = v = 0; draw(); } else if (!(mode === 'down' && d >= 1 && !moving)) wake();
  }
  function wake() { if (!raf && visible && !document.hidden) { if (performance.now() - last > 100) last = performance.now(); raf = requestAnimationFrame(tick); } }

  function press() {
    if (calm) { finish(); draw(); return; }
    demo = false; auto = false; mode = 'down'; downAt = performance.now();
    if (!deep) how.textContent = 'Slowly down'; wake();
  }
  function release(cancel) {
    if (calm || mode !== 'down' || auto) return;
    if (cancel) { deep = false; mode = 'up'; how.textContent = 'Hold, then let go'; }
    else if (!deep && performance.now() - downAt < 260) auto = true;       // a tap does the whole rep
    else { mode = 'up'; if (!deep) how.textContent = 'Go all the way down'; }
    wake();
  }
  [box, btn].forEach(el => {
    el.addEventListener('pointerdown', e => { if (e.button) return; try { el.setPointerCapture(e.pointerId); } catch {} press(); });
    el.addEventListener('pointerup', () => release());
    el.addEventListener('pointercancel', () => release(true));
    el.addEventListener('contextmenu', e => e.preventDefault());
  });
  let keyed = false;
  btn.addEventListener('keydown', e => { if ((e.key === ' ' || e.key === 'Enter') ) { e.preventDefault(); if (!e.repeat) { keyed = true; press(); } } });
  btn.addEventListener('keyup', e => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); if (keyed) { keyed = false; release(); } } });
  btn.addEventListener('blur', () => { if (keyed) { keyed = false; release(true); } });
  btn.addEventListener('click', e => { if (e.detail === 0 && !e.pointerType) { press(); release(); } }); // screen readers

  function measure() {
    W = box.clientWidth; H = 0;
    const keep = [d, base, scrolled]; d = 0; base = 540; scrolled = 0;
    scales = [1, 1, 1]; lines.forEach(l => { l.style.transform = 'none'; l.style.fontVariationSettings = '"wdth" 62,"wght" 540'; });
    const f = lines.map((l, i) => (i ? W : W * .66) / l.getBoundingClientRect().width), u = W / 343;
    H = 93 * f[2] + 73 * f[1] + 74 * f[0] + 13 * u + 6 * u + 47 * u;
    box.style.height = H + 'px'; [d, base, scrolled] = keep; draw();
  }
  function start() {
    box.classList.add('live'); btn.hidden = false; if (calm) how.textContent = 'Tap to do a rep';
    rack(true); measure();
    let w = innerWidth; addEventListener('resize', () => { if (innerWidth !== w) { w = innerWidth; measure(); } });
    if (calm) return;
    seen(box, on => { visible = on; if (on) wake(); });
    document.addEventListener('visibilitychange', wake);
    addEventListener('scroll', () => {
      const s = clamp((scrollY - 20) / (box.offsetTop + H * .8), 0, 1) * .95;
      if (s !== scrolled) { scrolled = s; if (visible) wake(); }
    }, {passive: true});
    setTimeout(() => { if (!total && mode === 'up' && scrollY < 40) { demo = auto = true; mode = 'down'; wake(); } }, 350);
  }
  document.fonts.load('800 20px Archivo').then(start, start);
})();

/* ---------- The staircase ---------- */
(() => {
  const days = $$('.day'), climb = $('#climb'); let mine = false, shown = -1;
  const SAYS = {add: 'All sets hit 10: add 2.5 kg.', same: 'Same weight, aim for one more rep.'};
  const pick = i => {
    shown = i;
    days.forEach((b, k) => b.setAttribute('aria-pressed', k === i));
    $('#note-when').textContent = `After session ${i + 1}, at ${days[i].dataset.kg} kg, Rebuild says`;
    $('#note').textContent = SAYS[days[i].dataset.next];
  };
  days.forEach((b, i) => b.addEventListener('click', () => { mine = true; days.forEach(x => x.classList.remove('wait')); pick(i); }));
  if (calm) return pick(2);
  days.forEach(b => b.classList.add('wait'));
  let on = false, raf = 0;
  const step = () => {
    raf = 0; const r = climb.getBoundingClientRect();
    const p = clamp((innerHeight * .92 - r.top - r.height * .35) / (innerHeight * .5), 0, 1), n = Math.ceil(p * days.length) - 1;
    days.forEach((b, i) => b.classList.toggle('wait', !mine && i > n));
    if (!mine && n >= 0 && n !== shown) pick(n);
  };
  seen(climb, v => { on = v; if (v) step(); });
  addEventListener('scroll', () => { if (on && !raf) raf = requestAnimationFrame(step); }, {passive: true});
})();

/* ---------- The body map ---------- */
// Name, equipment, main muscles, helping muscles, cue: as they are in the app.
const MOVES = [
  ["Back squat", "Barbell", "QUADS GLUTES", "ADDUCTORS LOWER_BACK", "Brace, sit between your heels, drive up."],
  ["Bench press", "Barbell, bench", "CHEST", "UPPER_CHEST FRONT_DELTS TRICEPS", "Shoulder blades pinched, bar to lower chest."],
  ["Barbell row", "Barbell", "UPPER_BACK LATS", "REAR_DELTS BICEPS LOWER_BACK", "Hinge to ~45°, pull to your belly button."],
  ["Deadlift", "Barbell", "GLUTES HAMSTRINGS LOWER_BACK", "QUADS TRAPS FOREARMS UPPER_BACK ADDUCTORS", "Bar over mid-foot, push the floor away."],
  ["Romanian deadlift", "Barbell", "HAMSTRINGS GLUTES", "LOWER_BACK FOREARMS ADDUCTORS", "Soft knees, push hips back, feel the stretch."],
  ["Overhead press", "Barbell", "FRONT_DELTS", "SIDE_DELTS TRICEPS TRAPS UPPER_CHEST", "Squeeze glutes, press straight up, head through."],
  ["Leg press", "Machine", "QUADS", "GLUTES ADDUCTORS", "Full range, don't let your lower back lift."],
  ["Lat pulldown", "Cable", "LATS", "UPPER_BACK BICEPS", "Pull elbows down to your ribs."],
  ["Seated cable row", "Cable", "UPPER_BACK LATS", "REAR_DELTS BICEPS", "Chest tall, squeeze shoulder blades together."],
  ["Incline dumbbell press", "Dumbbells, bench", "UPPER_CHEST FRONT_DELTS", "CHEST TRICEPS", "30° bench, lower slowly to chest level."],
  ["Cable fly", "Cable", "CHEST", "UPPER_CHEST FRONT_DELTS", "Slight elbow bend, hug a big tree."],
  ["Leg curl", "Machine", "HAMSTRINGS", "CALVES", "Curl all the way, lower slowly."],
  ["Leg extension", "Machine", "QUADS", "", "Pause at the top, squeeze your quads."],
  ["Standing calf raise", "Machine", "CALVES", "SOLEUS", "Full stretch at the bottom, pause at the top."],
  ["Lateral raise", "Dumbbells", "SIDE_DELTS", "TRAPS", "Lead with elbows, stop at shoulder height."],
  ["Cable lateral raise", "Cable", "SIDE_DELTS", "", "Cable from the low pulley, raise out to the side."],
  ["Dumbbell upright row", "Dumbbells", "SIDE_DELTS", "TRAPS BICEPS", "Elbows lead, stop at chest height."],
  ["Face pull", "Cable", "REAR_DELTS", "UPPER_BACK", "Pull to your forehead, thumbs back."],
  ["Dumbbell curl", "Dumbbells", "BICEPS", "FOREARMS", "Elbows pinned to your sides."],
  ["Hammer curl", "Dumbbells", "BICEPS", "FOREARMS", "Thumbs up, no swinging."],
  ["Triceps pushdown", "Cable", "TRICEPS", "", "Elbows still, lock out fully."],
  ["Cable crunch", "Cable", "ABS", "OBLIQUES", "Curl your ribs to your hips; don't sit back."],
  ["Dumbbell shrug", "Dumbbells", "TRAPS", "FOREARMS", "Shoulders straight up to your ears, pause."],
  ["Farmer's carry", "Dumbbells", "FOREARMS TRAPS", "OBLIQUES", "Heavy dumbbells, tall posture, short quick steps."],
  ["Goblet squat", "Dumbbells", "QUADS GLUTES", "ADDUCTORS", "Hold the bell at your chest, sit deep."],
  ["Dumbbell bench press", "Dumbbells, bench", "CHEST", "UPPER_CHEST FRONT_DELTS TRICEPS", "Lower to chest level, press up and slightly in."],
  ["One-arm dumbbell row", "Dumbbells, bench", "LATS UPPER_BACK", "REAR_DELTS BICEPS", "Hand on bench, row to your hip."],
  ["Dumbbell Romanian deadlift", "Dumbbells", "HAMSTRINGS GLUTES", "LOWER_BACK FOREARMS", "Hips back, dumbbells slide down your thighs."],
  ["Bulgarian split squat", "Dumbbells, bench", "QUADS GLUTES", "ADDUCTORS", "Rear foot on bench, front knee tracks toes."],
  ["Seated dumbbell press", "Dumbbells, bench", "FRONT_DELTS", "SIDE_DELTS TRICEPS UPPER_CHEST", "Press up and slightly together."],
  ["Dumbbell pullover", "Dumbbells, bench", "LATS", "CHEST TRICEPS", "Long arms, stretch behind your head."],
  ["Overhead triceps extension", "Dumbbells", "TRICEPS", "", "Elbows point up, lower behind your head."],
  ["Hip thrust", "Dumbbells, bench", "GLUTES", "HAMSTRINGS", "Upper back on bench, squeeze at the top."],
  ["Reverse fly", "Dumbbells", "REAR_DELTS", "UPPER_BACK", "Hinge forward, open your arms wide."],
  ["Dumbbell walking lunge", "Dumbbells", "QUADS GLUTES", "ADDUCTORS HAMSTRINGS", "Long step, back knee kisses the floor."],
  ["Dumbbell calf raise", "Dumbbells", "CALVES", "SOLEUS", "Balls of your feet on a step, full range."],
  ["Dumbbell sumo squat", "Dumbbells", "ADDUCTORS GLUTES", "QUADS", "Wide stance, toes out, knees push out over your toes."],
  ["Dumbbell fly", "Dumbbells, bench", "CHEST", "UPPER_CHEST FRONT_DELTS", "Wide arc, stop when you feel the stretch."],
  ["Bodyweight squat", "No equipment", "QUADS GLUTES", "ADDUCTORS", "Arms forward, sit deep, stand tall."],
  ["Push-up", "No equipment", "CHEST", "FRONT_DELTS TRICEPS", "Body in a straight line, chest to the floor."],
  ["Inverted row (table or bar)", "No equipment", "UPPER_BACK LATS", "BICEPS REAR_DELTS", "Body straight, pull your chest to the edge."],
  ["Reverse lunge", "No equipment", "QUADS GLUTES", "ADDUCTORS", "Step back, drop the back knee, drive through the front heel."],
  ["Pike push-up", "No equipment", "FRONT_DELTS", "TRICEPS SIDE_DELTS TRAPS UPPER_CHEST", "Hips high, lower your head in front of your hands."],
  ["Single-leg glute bridge", "No equipment", "GLUTES", "HAMSTRINGS", "Drive through your heel, squeeze at the top."],
  ["Chin-up (or negatives)", "Pull-up bar", "LATS BICEPS", "UPPER_BACK FOREARMS", "Palms facing you, chin over the bar."],
  ["Close-grip push-up", "No equipment", "TRICEPS", "CHEST FRONT_DELTS", "Hands under your shoulders, elbows brush your ribs."],
  ["Plank (seconds)", "No equipment", "ABS", "OBLIQUES FRONT_DELTS", "Squeeze glutes, ribs down, breathe."],
  ["Incline push-up", "No equipment", "CHEST", "FRONT_DELTS TRICEPS", "Hands on a bench or counter; lower your chest to the edge."],
  ["Decline push-up", "No equipment", "UPPER_CHEST FRONT_DELTS", "CHEST TRICEPS", "Feet up on a bench, body straight."],
  ["Archer push-up", "No equipment", "CHEST", "TRICEPS FRONT_DELTS", "Wide hands; shift onto one arm, the other stays straight."],
  ["Pseudo-planche push-up", "No equipment", "FRONT_DELTS CHEST", "TRICEPS ABS", "Hands by your hips, lean forward past them."],
  ["One-arm push-up (incline ok)", "No equipment", "CHEST TRICEPS", "OBLIQUES FRONT_DELTS", "Feet wide, square hips; raise the hands to make it easier."],
  ["Dead hang", "Pull-up bar", "FOREARMS", "LATS", "Relaxed shoulders, full grip."],
  ["Scapular pull-up", "Pull-up bar", "LATS", "UPPER_BACK", "Arms straight; pull your shoulders down and back."],
  ["Negative pull-up", "Pull-up bar", "LATS", "BICEPS UPPER_BACK", "Jump to the top, lower over 4–5 seconds."],
  ["Pull-up", "Pull-up bar", "LATS", "BICEPS UPPER_BACK FOREARMS", "Overhand grip, drive your elbows to your hips."],
  ["Archer pull-up", "Pull-up bar", "LATS", "BICEPS UPPER_BACK", "Wide grip; pull to one hand, the other arm straightens."],
  ["Muscle-up (or transition drill)", "Pull-up bar", "LATS TRICEPS", "CHEST ABS", "Explosive pull to your chest, roll the wrists over, press out."],
  ["Bodyweight Bulgarian split squat", "Bench", "QUADS GLUTES", "ADDUCTORS", "Rear foot on a bench, slow down, drive up."],
  ["Box pistol squat", "Bench", "QUADS GLUTES", "", "One leg, sit to a bench behind you, stand without rocking."],
  ["Pistol squat", "No equipment", "QUADS GLUTES", "ADDUCTORS", "Free leg forward, sit all the way down on one leg."],
  ["Cossack squat", "No equipment", "ADDUCTORS QUADS", "GLUTES", "Wide stance, sit to one side, the other leg stays straight. Count each side."],
  ["Copenhagen plank (knee)", "Bench", "ADDUCTORS", "OBLIQUES", "Side plank with your top knee on a bench, lift the hips. Each side."],
  ["Nordic curl negative", "No equipment", "HAMSTRINGS", "GLUTES CALVES", "Heels anchored, fall forward as slowly as you can."],
  ["Single-leg calf raise", "No equipment", "CALVES", "SOLEUS", "On a step, all the way up and down."],
  ["Bench dip", "Bench", "TRICEPS", "CHEST FRONT_DELTS", "Hands on a bench behind you, elbows straight back."],
  ["Dip support hold", "Dip bars", "TRICEPS", "CHEST", "Arms locked, shoulders pushed down."],
  ["Negative dip", "Dip bars", "TRICEPS CHEST", "FRONT_DELTS", "Lower over 4 seconds, step back up."],
  ["Parallel-bar dip", "Dip bars", "TRICEPS CHEST", "FRONT_DELTS", "Slight lean, shoulders below elbows, press up."],
  ["Elevated pike push-up", "Bench", "FRONT_DELTS", "TRICEPS SIDE_DELTS TRAPS", "Feet on a bench, hips over hands."],
  ["Wall handstand hold", "No equipment", "FRONT_DELTS", "TRAPS TRICEPS", "Chest to the wall, push tall through your shoulders."],
  ["Wall handstand push-up negative", "No equipment", "FRONT_DELTS TRICEPS", "TRAPS SIDE_DELTS", "Lower your head to a cushion over 3–4 seconds."],
  ["Dead bug", "No equipment", "ABS", "", "Lower back glued down; opposite arm and leg reach out."],
  ["Hollow body hold", "No equipment", "ABS", "", "Lower back pressed down, shoulders and legs just off the floor."],
  ["Side plank (each side)", "No equipment", "OBLIQUES", "", "Hips high, body in one line."],
  ["Hanging knee raise", "Pull-up bar", "ABS", "FOREARMS", "Curl your pelvis up, no swinging."],
  ["Hanging leg raise", "Pull-up bar", "ABS", "FOREARMS OBLIQUES", "Straight legs to the bar or at least hip height."],
  ["Reverse crunch", "No equipment", "ABS", "", "Roll your hips off the floor towards your chest."],
  ["Crunch", "No equipment", "ABS", "", "Curl your ribs towards your hips, lower slowly."],
  ["Bicycle crunch", "No equipment", "OBLIQUES", "ABS", "Elbow to opposite knee, slow and controlled. Count each side."],
  ["Russian twist", "No equipment", "OBLIQUES", "ABS", "Lean back, rotate your ribs, not just your arms."],
  ["Mountain climbers", "No equipment", "ABS", "FRONT_DELTS", "Plank position, drive knees fast."],
  ["Bird dog", "No equipment", "LOWER_BACK", "GLUTES", "On all fours, reach opposite arm and leg long, pause."],
  ["Superman hold", "No equipment", "LOWER_BACK", "GLUTES UPPER_BACK", "Face down, lift arms and legs, squeeze."],
  ["Back extension", "Machine", "LOWER_BACK GLUTES", "HAMSTRINGS", "Hinge at the hips, rise to a straight line."],
  ["Tuck L-sit", "No equipment", "ABS", "TRICEPS", "Hands on the floor or parallettes, knees tucked, hips up."],
  ["One-leg L-sit", "No equipment", "ABS", "TRICEPS QUADS", "One leg straight, one tucked; swap each set."],
  ["L-sit", "No equipment", "ABS", "TRICEPS QUADS FOREARMS", "Legs straight and level, shoulders pushed down."],
  ["Ab wheel rollout (knees)", "No equipment", "ABS", "LATS OBLIQUES", "Ribs down, roll out only as far as your back stays flat."],
  ["Incline bench press", "Barbell, bench", "UPPER_CHEST FRONT_DELTS", "CHEST TRICEPS", "30° bench, bar to your upper chest."],
  ["Low-to-high cable fly", "Cable", "UPPER_CHEST", "FRONT_DELTS", "Pulleys low, sweep your hands up to chin height."],
  ["Reverse curl", "Dumbbells", "FOREARM_EXTENSORS", "BICEPS", "Palms down, elbows pinned, curl slowly."],
  ["Wrist curl", "Dumbbells", "FOREARMS", "", "Forearms on your thighs, palms up; let the dumbbell roll to your fingers, then curl."],
  ["Reverse wrist curl", "Dumbbells", "FOREARM_EXTENSORS", "", "Forearms on your thighs, palms down; lift the back of your hand."],
  ["Wall lateral raise hold", "No equipment", "SIDE_DELTS", "", "Stand side-on to a wall, arm straight down, and push the back of your wrist out into the wall as hard as you can. Each side."],
  ["Prone T-raise", "No equipment", "REAR_DELTS", "UPPER_BACK", "Face down, arms out like a T, thumbs up; lift your arms by squeezing the backs of your shoulders, pause."],
  ["Bodyweight curl (under a table)", "No equipment", "BICEPS", "FOREARMS", "Lie under a sturdy table, palms-up grip on the edge, body straight; curl yourself up by bending only your elbows."],
  ["Backpack shrug", "No equipment", "TRAPS", "FOREARMS", "Load a backpack with books or water bottles, hold it by the top handle in front of you; shoulders straight up to your ears, pause, lower slowly."],
  ["Towel wring", "No equipment", "FOREARMS FOREARM_EXTENSORS", "", "Roll up a towel, twist it as hard as you can one way, then the other. Each twist is a rep."],
  ["Lying leg raise", "No equipment", "ABS", "", "Lower back pressed down, lower straight legs slowly, stop before your back arches."],
  ["Seated calf raise", "Machine", "SOLEUS", "CALVES", "Knees bent at 90°, full stretch, pause at the top."],
  ["Seated dumbbell calf raise", "Dumbbells, bench", "SOLEUS", "", "Sit on a bench, dumbbells on your knees, balls of the feet on a plate or book."],
  ["Bent-knee calf raise", "No equipment", "SOLEUS", "CALVES", "On a step, knees bent like a quarter squat; raise and lower your heels slowly."],
  ["Tibialis raise", "No equipment", "TIBIALIS", "", "Back against a wall, heels a foot away; lift your toes as high as you can, lower slowly."],
  ["Heel walk", "No equipment", "TIBIALIS", "", "Toes up off the floor, walk on your heels, tall posture."],
  ["Lying neck curl", "No equipment", "NECK", "", "On your back, tuck your chin, then lift your head a few centimetres. Slow, no jerking."],
  ["Prone neck extension", "No equipment", "NECK", "TRAPS", "Face down, forehead off a bench edge or bed; lift your head level with your spine, lower slowly."],
  ["Side-lying neck raise", "No equipment", "NECK", "", "On your side, lift your ear towards the ceiling, slowly. Each side."]
];

(() => {
  const fig = $('#figures'), ms = $$('.m'), list = $('#moves'), cue = $('#cue'); let muscle = '';
  fig.classList.add('live');
  const paint = (main, help = []) => ms.forEach(g => {
    g.classList.toggle('main', main.includes(g.dataset.m)); g.classList.toggle('help', help.includes(g.dataset.m));
  });
  const choose = g => {
    muscle = g.dataset.m;
    ms.forEach(x => { x.setAttribute('tabindex', x === g ? 0 : -1); x.setAttribute('aria-pressed', x.dataset.m === muscle); });
    $('#muscle').textContent = g.querySelector('title').textContent;
    const all = MOVES.filter(m => m[2].split(' ').includes(muscle)).sort((a, b) => a[2].split(' ').length - b[2].split(' ').length);
    const few = all.filter((m, i) => all.findIndex(o => o[1] === m[1]) === i), show = [...few, ...all.filter(m => !few.includes(m))].slice(0, 4);
    list.replaceChildren(...show.map(m => {
      const li = document.createElement('li'), b = document.createElement('button'), s = document.createElement('small');
      b.type = 'button'; b.append(m[0], s); s.textContent = m[1]; b.setAttribute('aria-pressed', false);
      b.onclick = () => {
        list.querySelectorAll('button').forEach(o => o.setAttribute('aria-pressed', o === b));
        paint(m[2].split(' '), m[3].split(' ')); cue.textContent = m[4];
      };
      li.append(b); return li;
    }));
    cue.textContent = all.length > show.length ? `And ${all.length - show.length} more in the app. Choose a move to see which muscles help.` : 'Choose a move to see which muscles help.';
    paint([muscle]);
  };
  ms.forEach((g, i) => {
    const t = g.querySelector('title').textContent;
    g.setAttribute('role', 'button'); g.setAttribute('aria-label', t);
    g.addEventListener('click', () => choose(g));
    g.addEventListener('keydown', e => {
      const by = {ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1}[e.key];
      if (by) { e.preventDefault(); const n = ms[(i + by + ms.length) % ms.length]; choose(n); n.focus(); }
      else if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); choose(g); }
    });
  });
  // Small muscles are hard to hit with a thumb: a near miss takes the closest one.
  fig.addEventListener('click', e => {
    if (e.target.closest('.m')) return;
    let best = null, far = 26;
    ms.forEach(g => g.querySelectorAll('path').forEach(p => {
      const r = p.getBoundingClientRect(), x = Math.max(r.left - e.clientX, 0, e.clientX - r.right), y = Math.max(r.top - e.clientY, 0, e.clientY - r.bottom), n = Math.hypot(x, y);
      if (n < far) { far = n; best = g; }
    }));
    if (best) choose(best);
  });
  choose(ms.find(g => g.dataset.m === 'QUADS'));
})();

/* ---------- The plate ---------- */
(() => {
  const table = $('.table'), btns = $$('#dishes button');
  $('#dishes').hidden = false; table.classList.add('live');
  btns.forEach(b => b.addEventListener('click', () => {
    btns.forEach(o => o.setAttribute('aria-pressed', o === b));
    $$('.dish').forEach(g => g.classList.toggle('on', g.dataset.dish === b.dataset.dish));
    $('#dish-name').textContent = b.dataset.name;
  }));
  if (calm) return;
  table.classList.add('wait');
  const io = new IntersectionObserver(es => { if (es.some(e => e.isIntersecting)) { table.classList.remove('wait'); io.disconnect(); } }, {threshold: .45});
  io.observe($('.plate'));
})();

/* ---------- The scale: a smoothed trend, a tenth of the way to each new reading ---------- */
(() => {
  const days = [-0.08, 0.13, 0.78, 0.03, 0.13, 0.29, -0.37, 0.22, 0.44, 0.75, -0.41, -0.03, -0.36, 0.89, 0.72, -0.36, 1.27, 1.27, 0.77, 0.73, -0.02, -0.24, 0.66, -0.1, 0.15, 0.26, -0.07, 0.96], svg = $('#graph'), dots = $('#dots'), today = $('#today'), range = $('#kilos'), told = $('#told'), last = days.length - 1;
  const X = i => 8 + i * (338 / last), Y = kg => 108 - (kg - .35) * 38;
  const trend = a => { let t = 0; return a.map(k => t += .1 * (k - t)); };
  const before = trend(days)[last - 1];
  dots.innerHTML = days.slice(0, -1).map((k, i) => `<circle cx="${X(i).toFixed(1)}" cy="${Y(k).toFixed(1)}" r="3.4"/>`).join('');
  $('#slide').hidden = false;
  function show(off) {
    const now = before + off, a = [...days.slice(0, -1), now], t = trend(a);
    $('#trend').setAttribute('d', t.map((k, i) => (i ? 'L' : 'M') + X(i).toFixed(1) + ' ' + Y(k).toFixed(1)).join(''));
    today.setAttribute('cx', X(last)); today.setAttribute('cy', Y(now));
    const p = $('#pull'); p.setAttribute('x1', X(last)); p.setAttribute('x2', X(last)); p.setAttribute('y1', Y(now)); p.setAttribute('y2', Y(t[last]));
    const word = n => Math.abs(n) < .005 ? 'the same' : (n > 0 ? 'up ' : 'down ') + Math.abs(n).toFixed(2).replace(/\.?0+$/, '') + ' kg';
    told.textContent = `Scale: ${word(off)}. Trend: ${word(t[last] - before)}.`;
    range.setAttribute('aria-valuetext', told.textContent);
  }
  let raf = 0, touched = false;
  const set = v => { touched = true; range.value = clamp(v, -2, 2); show(+range.value); };
  range.addEventListener('input', () => { touched = true; show(+range.value); });
  today.addEventListener('pointerdown', e => { today.setPointerCapture(e.pointerId); e.preventDefault(); touched = true; });
  today.addEventListener('pointermove', e => {
    if (!today.hasPointerCapture(e.pointerId)) return;
    const r = svg.getBoundingClientRect(); set((108 - 14 - (e.clientY - r.top) * 360 / r.width) / 38 + .35 - before);
  });
  range.value = 1.2; show(1.2);
  if (calm) return;
  // Once, when it comes into view: today's reading jumps about, and the line stays put.
  const io = new IntersectionObserver(es => {
    if (!es.some(e => e.isIntersecting)) return; io.disconnect(); const t0 = performance.now();
    const go = t => { if (touched) return; const p = clamp((t - t0) / 2600, 0, 1), k = Math.sin(p * Math.PI * 3) * (1 - p) * 2 + 1.2 * p; range.value = k; show(Math.round(k * 10) / 10); if (p < 1) raf = requestAnimationFrame(go); };
    raf = requestAnimationFrame(go);
  }, {threshold: .6});
  io.observe(svg);
})();
